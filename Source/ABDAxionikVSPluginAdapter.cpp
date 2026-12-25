#include "ABDAxionikVSPluginAdapter.h"
#include "Generated/ParameterRegistry.gen.h"

#include <choc/text/choc_JSON.h>

#include <algorithm>
#include <array>
#include <cstring>
#include <memory>
#include <sstream>

namespace
{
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

ABDAxionikVSPluginAdapter::ABDAxionikVSPluginAdapter()
{
    engine.bindFlatParamStore(&store, true);
}

void ABDAxionikVSPluginAdapter::prepare(double sr, int maxBlockSize) noexcept
{
    sampleRate = sr > 0.0 ? sr : 44100.0;
    blockSize = maxBlockSize > 0 ? maxBlockSize : 512;
    engine.prepare(sampleRate, static_cast<std::size_t>(blockSize));
    engine.bindFlatParamStore(&store, true);
}

void ABDAxionikVSPluginAdapter::reset() noexcept
{
    engine.setPitchBend(0.0f);
    engine.reset();
}

const abd::engines::EngineControlInputDescriptor* ABDAxionikVSPluginAdapter::getControlInputDescriptors(std::size_t& outCount) const noexcept
{
    outCount = 0;
    return nullptr;
}

void ABDAxionikVSPluginAdapter::noteOn(int midiNote, float velocity01, float /*accent01*/) noexcept
{
    midiQueue.push(abd::synth::MidiEvent::noteOn(1, std::clamp(midiNote, 0, 127), std::clamp(velocity01, 0.0f, 1.0f)));
}

void ABDAxionikVSPluginAdapter::noteOff(int midiNote) noexcept
{
    midiQueue.push(abd::synth::MidiEvent::noteOff(1, std::clamp(midiNote, 0, 127), 0.0f));
}

void ABDAxionikVSPluginAdapter::allNotesOff() noexcept
{
    engine.allNotesOff();
}

void ABDAxionikVSPluginAdapter::setSustainPedal(bool down) noexcept
{
    abd::synth::MidiEvent ev{};
    ev.data[0] = 0xB0u;
    ev.data[1] = 64u;
    ev.data[2] = down ? 127u : 0u;
    ev.size = 3;
    midiQueue.push(ev);
}

void ABDAxionikVSPluginAdapter::handleRawMidi(const std::uint8_t* data, std::size_t size) noexcept
{
    if (data == nullptr || size == 0) return;
    abd::synth::MidiEvent ev{};
    const std::size_t n = std::min<std::size_t>(size, 3);
    std::memcpy(ev.data, data, n);
    ev.size = static_cast<std::uint8_t>(n);
    ev.samplePosition = 0;
    midiQueue.push(ev);
}

bool ABDAxionikVSPluginAdapter::renderBlock(float* outL, float* outR, int numSamples) noexcept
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

std::size_t ABDAxionikVSPluginAdapter::getParamCount() const noexcept
{
    return abd::axionik::kNumTotalParameters;
}

const abd::plugin::ParamDescriptor* ABDAxionikVSPluginAdapter::getParamDescriptors() const noexcept
{
    return buildAxionikDescriptors().data();
}

float ABDAxionikVSPluginAdapter::getParamByIndex(std::uint32_t index) const noexcept
{
    return index < abd::axionik::kNumTotalParameters ? store.getRaw(index) : 0.0f;
}

void ABDAxionikVSPluginAdapter::setParamByIndex(std::uint32_t index, float plainValue) noexcept
{
    if (index >= abd::axionik::kNumTotalParameters) return;
    store.setRaw(index, plainValue);
    engine.setParam(index, plainValue);
}

bool ABDAxionikVSPluginAdapter::setParamByKey(std::string_view key, float plainValue) noexcept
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

bool ABDAxionikVSPluginAdapter::getParamByKey(std::string_view key, float& outValue) const noexcept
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

std::string ABDAxionikVSPluginAdapter::serializeStateJson() const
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

bool ABDAxionikVSPluginAdapter::deserializeStateJson(std::string_view jsonText)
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
