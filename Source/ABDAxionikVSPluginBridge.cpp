#include "ABDAxionikVSPluginAdapter.h"
#include "Generated/ParameterRegistry.gen.h"

#include <choc/text/choc_JSON.h>

#include <algorithm>
#include <sstream>
#include <string>
#include <string_view>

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
} // namespace

namespace abd::axionik::Plugin
{

std::string ABDAxionikVSPluginAdapter::handleCustomBridgeCall(std::string_view method, std::string_view argsJson)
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

std::string ABDAxionikVSPluginAdapter::getTelemetryJson() const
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

std::string ABDAxionikVSPluginAdapter::buildPresetLoadedJson(std::string_view name) const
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

} // namespace abd::axionik::Plugin
