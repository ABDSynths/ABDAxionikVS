#include "PluginWrapper/IPluginEngine.h"
#include "PluginWrapper/SpscQueue.h"
#include <choc/text/choc_JSON.h>

#include "DSP/DspEngineFacade.h"
#include "DSP/FlatParamStore.h"
#include "Generated/ParameterRegistry.gen.h"

#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <memory>
#include <sstream>
#include <string>
#include <string_view>
#include <vector>

namespace
{
std::string jsonEscape(std::string_view s)
{
    std::string out;
    out.reserve(s.size() + 8);
    for (char c : s)
    {
        switch (c)
        {
            case '"':  out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n";  break;
            case '\r': out += "\\r";  break;
            case '\t': out += "\\t";  break;
            default:   out += c;      break;
        }
    }
    return out;
}

const std::vector<abd::plugin::ParamDescriptor>& buildAxionikDescriptors()
{
    static const std::vector<abd::plugin::ParamDescriptor> descs = []()
    {
        std::vector<abd::plugin::ParamDescriptor> v;
        v.reserve(abd::axionik::kNumTotalParameters);
        for (std::size_t i = 0; i < abd::axionik::kNumTotalParameters; ++i)
        {
            const auto& m = abd::axionik::kParameterDescriptors[i];
            std::uint32_t flags = abd::plugin::kParamAutomatable;
            if (m.isDiscrete)
                flags |= abd::plugin::kParamStepped;
            v.push_back(abd::plugin::ParamDescriptor{
                static_cast<std::uint32_t>(i),
                m.key.data(),
                m.key.data(),
                m.group.data(),
                m.min,
                m.max,
                m.defaultValue,
                flags
            });
        }
        return v;
    }();
    return descs;
}
} // namespace

namespace abd::axionik::Plugin
{

class ABDAxionikVSPluginAdapter final : public abd::plugin::IPluginEngine
{
public:
    ABDAxionikVSPluginAdapter()
    {
        engine.bindFlatParamStore(&store, true);
    }

    ~ABDAxionikVSPluginAdapter() override = default;

    // --- ISoundEngine ---
    void prepare(double sr, int maxBlockSize) noexcept override
    {
        sampleRate = sr > 0.0 ? sr : 44100.0;
        blockSize = maxBlockSize > 0 ? maxBlockSize : 512;
        engine.prepare(sampleRate, static_cast<std::size_t>(blockSize));
        engine.bindFlatParamStore(&store, true);
    }

    void reset() noexcept override
    {
        engine.setPitchBend(0.0f);
        engine.reset();
    }

    const char* getEngineTypeId() const noexcept override { return "abdaxionikvs"; }
    const char* getEngineDisplayName() const noexcept override { return "ABDAxionikVS"; }
    bool supportsDrumMode() const noexcept override { return false; }

    const abd::engines::EngineControlInputDescriptor* getControlInputDescriptors(std::size_t& outCount) const noexcept override
    {
        outCount = 0;
        return nullptr;
    }

    void setControlInputs(const float*, std::size_t) noexcept override {}
    void clearControlInputs() noexcept override {}

    void setTransportContext(const abd::engines::EngineTransportContext& /*ctx*/) noexcept override
    {
        // PluginWrapper passes a fresh zeroed EngineTransportContext on every audio block
        // (host tempo only); Pitch Bend arrives via handleRawMidi / UI bridge and must persist.
    }

    void noteOn(int midiNote, float velocity01, float /*accent01*/) noexcept override
    {
        midiQueue.push(abd::synth::MidiEvent::noteOn(1, std::clamp(midiNote, 0, 127), std::clamp(velocity01, 0.0f, 1.0f)));
    }

    void noteOff(int midiNote) noexcept override
    {
        midiQueue.push(abd::synth::MidiEvent::noteOff(1, std::clamp(midiNote, 0, 127), 0.0f));
    }

    void allNotesOff() noexcept override
    {
        engine.allNotesOff();
    }

    void setSustainPedal(bool down) noexcept override
    {
        abd::synth::MidiEvent ev{};
        ev.data[0] = 0xB0u;
        ev.data[1] = 64u;
        ev.data[2] = down ? 127u : 0u;
        ev.size = 3;
        midiQueue.push(ev);
    }

    void handleRawMidi(const std::uint8_t* data, std::size_t size) noexcept override
    {
        if (data == nullptr || size == 0) return;
        abd::synth::MidiEvent ev{};
        const std::size_t n = std::min<std::size_t>(size, 3);
        std::memcpy(ev.data, data, n);
        ev.size = static_cast<std::uint8_t>(n);
        ev.samplePosition = 0;
        midiQueue.push(ev);
    }

    bool renderBlock(float* outL, float* outR, int numSamples) noexcept override
    {
        if (outL == nullptr || outR == nullptr || numSamples <= 0)
            return false;

        std::fill_n(outL, numSamples, 0.0f);
        std::fill_n(outR, numSamples, 0.0f);

        std::array<abd::synth::MidiEvent, 128> batch{};
        int count = 0;
        while (count < 128 && midiQueue.pop(batch[static_cast<std::size_t>(count)]))
            ++count;

        float* channels[2] = { outL, outR };
        abd::synth::AudioBlockView view(channels, 2, numSamples);
        engine.processBlock(view, batch.data(), count);
        return true;
    }

    // --- IPluginEngine ---
    std::size_t getParamCount() const noexcept override
    {
        return abd::axionik::kNumTotalParameters;
    }

    const abd::plugin::ParamDescriptor* getParamDescriptors() const noexcept override
    {
        return buildAxionikDescriptors().data();
    }

    float getParamByIndex(std::uint32_t index) const noexcept override
    {
        return index < abd::axionik::kNumTotalParameters ? store.getRaw(index) : 0.0f;
    }

    void setParamByIndex(std::uint32_t index, float plainValue) noexcept override
    {
        if (index >= abd::axionik::kNumTotalParameters) return;
        store.setRaw(index, plainValue);
        engine.setParam(index, plainValue);
    }

    bool setParamByKey(std::string_view key, float plainValue) noexcept override
    {
        for (std::size_t i = 0; i < abd::axionik::kNumTotalParameters; ++i)
        {
            if (abd::axionik::kParameterDescriptors[i].key == key)
            {
                setParamByIndex(static_cast<std::uint32_t>(i), plainValue);
                return true;
            }
        }
        return false;
    }

    bool getParamByKey(std::string_view key, float& outValue) const noexcept override
    {
        for (std::size_t i = 0; i < abd::axionik::kNumTotalParameters; ++i)
        {
            if (abd::axionik::kParameterDescriptors[i].key == key)
            {
                outValue = getParamByIndex(static_cast<std::uint32_t>(i));
                return true;
            }
        }
        return false;
    }

    std::string serializeStateJson() const override
    {
        std::ostringstream os;
        os << "{\"values\":[";
        for (std::size_t i = 0; i < abd::axionik::kNumTotalParameters; ++i)
        {
            if (i > 0) os << ',';
            os << store.getRaw(static_cast<std::uint32_t>(i));
        }
        os << "]}";
        return os.str();
    }

    bool deserializeStateJson(std::string_view jsonText) override
    {
        try
        {
            const auto root = choc::json::parse(jsonText);
            if (!root.isObject()) return false;
            if (root.hasObjectMember("values") && root["values"].isArray())
            {
                const auto arr = root["values"];
                const auto n = std::min<std::uint32_t>(static_cast<std::uint32_t>(abd::axionik::kNumTotalParameters), arr.size());
                for (std::uint32_t i = 0; i < n; ++i)
                {
                    const float v = static_cast<float>(arr[i].getWithDefault<double>(abd::axionik::kParameterDescriptors[i].defaultValue));
                    setParamByIndex(i, v);
                }
            }
            return true;
        }
        catch (...)
        {
            return false;
        }
    }

    std::string handleCustomBridgeCall(std::string_view method, std::string_view argsJson) override
    {
        if (method != "nativeEvent")
            return "{}";

        try
        {
            const auto msg = choc::json::parse(argsJson);
            if (!msg.isObject()) return "{}";
            const auto type = std::string(msg["type"].getWithDefault<std::string_view>(""));

            if (type == "UI_READY" || type == "SCAN_BANK" || type == "REFRESH_BANK")
            {
                const auto activeMode = engine.getEngineMode();
                const auto compileMode = abd::axionik::DspEngineFacade::getCompileTargetMode();
                return "{\"events\":["
                    + buildPresetLoadedJson("Init") + ","
                    + "{\"type\":\"ENGINE_MODE_CHANGED\",\"mode\":\"" + jsonEscape(activeMode)
                    + "\",\"compileTargetMode\":\"" + jsonEscape(compileMode) + "\",\"ok\":true}"
                    + "]}";
            }

            if (type == "PARAM_SET")
            {
                const int idx = msg["index"].getWithDefault<int>(-1);
                const float val = static_cast<float>(msg["value"].getWithDefault<double>(0.0));
                if (idx >= 0 && idx < static_cast<int>(abd::axionik::kNumTotalParameters))
                    setParamByIndex(static_cast<std::uint32_t>(idx), val);
                return "{}";
            }

            if (type == "NOTE_ON")
            {
                const int note = std::clamp(msg["note"].getWithDefault<int>(60), 0, 127);
                const float vel = std::clamp(static_cast<float>(msg["velocity"].getWithDefault<double>(0.8)), 0.0f, 1.0f);
                noteOn(note, vel, 0.0f);
                return "{}";
            }

            if (type == "NOTE_OFF")
            {
                const int note = std::clamp(msg["note"].getWithDefault<int>(60), 0, 127);
                noteOff(note);
                return "{}";
            }

            if (type == "ALL_NOTES_OFF")
            {
                allNotesOff();
                return "{}";
            }

            if (type == "PITCH_BEND")
            {
                engine.setPitchBend(static_cast<float>(msg["value"].getWithDefault<double>(0.0)));
                return "{}";
            }

            if (type == "LOAD_PRESET_SLOT")
            {
                const int slot = msg["slot"].getWithDefault<int>(0);
                if (engine.loadPresetBySlot(slot))
                    return buildPresetLoadedJson("Preset " + std::to_string(slot));
                return "{}";
            }

            if (type == "LOAD_MODEL_SLOT")
            {
                const int slot = msg["slot"].getWithDefault<int>(0);
                const int modelIdx = msg["modelIndex"].getWithDefault<int>(0);
                engine.loadModelBySlot(slot, modelIdx);
                return "{}";
            }

            if (type == "INIT_PRESET")
            {
                for (std::size_t i = 0; i < abd::axionik::kNumTotalParameters; ++i)
                    setParamByIndex(static_cast<std::uint32_t>(i), abd::axionik::kParameterDescriptors[i].defaultValue);
                return buildPresetLoadedJson("Init");
            }

            if (type == "SET_ENGINE_MODE")
            {
                const auto mode = std::string(msg["mode"].getWithDefault<std::string_view>("expanded"));
                const bool ok = engine.setEngineMode(mode);
                const auto activeMode = engine.getEngineMode();
                const auto compileMode = abd::axionik::DspEngineFacade::getCompileTargetMode();
                return "{\"type\":\"ENGINE_MODE_CHANGED\",\"mode\":\"" + jsonEscape(activeMode)
                    + "\",\"compileTargetMode\":\"" + jsonEscape(compileMode) + "\",\"ok\":" + (ok ? "true" : "false") + "}";
            }
        }
        catch (...)
        {
        }
        return "{}";
    }

    std::string getTelemetryJson() const override
    {
        const auto t = engine.getTelemetry();
        std::ostringstream os;
        os << "{\"type\":\"TELEMETRY\""
           << ",\"cpuUsage\":" << t.cpuUsage
           << ",\"activeVoices\":" << t.activeVoices
           << ",\"peakL\":" << t.peakL
           << ",\"peakR\":" << t.peakR << '}';
        return os.str();
    }

private:
    std::string buildPresetLoadedJson(std::string_view name) const
    {
        std::ostringstream os;
        os << "{\"type\":\"PRESET_LOADED\",\"name\":\"" << jsonEscape(name)
           << "\",\"r1Model\":" << engine.getCurrentPreset().r1ModelIndex
           << ",\"r2Model\":" << engine.getCurrentPreset().r2ModelIndex
           << ",\"values\":[";
        for (std::size_t i = 0; i < abd::axionik::kNumTotalParameters; ++i)
        {
            if (i > 0) os << ',';
            os << store.getRaw(static_cast<std::uint32_t>(i));
        }
        os << "]}";
        return os.str();
    }

    abd::axionik::FlatParamStore store;
    abd::axionik::DspEngineFacade engine;
    abd::plugin::SpscQueue<abd::synth::MidiEvent, 1024> midiQueue;
    double sampleRate { 44100.0 };
    int blockSize { 512 };
};

} // namespace abd::axionik::Plugin

namespace abd::plugin
{

const PluginDescriptor& getPluginDescriptor()
{
    static const PluginDescriptor desc {
        "com.abdsynths.abdaxionikvs",
        "ABDAxionikVS",
        "ABD Synths",
        "https://abdsynths.com",
        "1.0.0",
        "ABDAxionikVS Neural Spectral Vector Synthesizer",
        'AXVS',
        1280,
        820,
        true,
        true
    };
    return desc;
}

std::unique_ptr<IPluginEngine> createPluginEngine()
{
    return std::make_unique<abd::axionik::Plugin::ABDAxionikVSPluginAdapter>();
}

} // namespace abd::plugin
