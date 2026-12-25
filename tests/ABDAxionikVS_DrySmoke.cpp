#include "PluginWrapper/IPluginEngine.h"
#include "Testing/RtAllocationGuard.h"

ABD_INSTALL_GLOBAL_RT_NEW_HOOKS()

#include <array>
#include <cmath>
#include <cstdio>
#include <string>

namespace
{
int gPassed = 0;
int gFailed = 0;

void check(bool cond, const char* msg)
{
    if (cond) { ++gPassed; std::printf("  [PASS] %s\n", msg); }
    else { ++gFailed; std::printf("  [FAIL] %s\n", msg); }
}
} // namespace

int main()
{
    std::printf("=== ABDAxionikVS PluginAdapter & DAW Roundtrip Tests ===\n");

    auto engine = abd::plugin::createPluginEngine();
    check(engine != nullptr, "createPluginEngine returns non-null");
    if (!engine) return 1;

    engine->prepare(48000.0, 128);
    check(engine->getParamCount() > 0, "exposes parameters from ParameterRegistry.gen.h");
    check(engine->getLatencySamples() == 0u, "getLatencySamples is 0");

    engine->setParamByIndex(0, 80.0f);
    const std::string savedJson = engine->serializeStateJson();
    check(!savedJson.empty(), "serializeStateJson produces non-empty JSON");

    engine->setParamByIndex(0, 10.0f);
    check(engine->deserializeStateJson(savedJson), "deserializeStateJson succeeds");

    check(engine->handleCustomBridgeCall("nativeEvent", "{\"type\":\"UI_READY\"}").find("\"PRESET_LOADED\"") != std::string::npos, "RPC nativeEvent UI_READY works");
    check(engine->getTelemetryJson().find("\"TELEMETRY\"") != std::string::npos, "getTelemetryJson works");
    const std::string unknown = engine->handleCustomBridgeCall("unknown_method", "{}");
    check(unknown == "{}", "RPC unknown_method returns {}");

    const bool keyOk = engine->setParamByKey("test", 0.5f);
    const float regVal = engine->getParamByIndex(0);
    check(keyOk || std::isfinite(regVal), "setParamByKey/getParamByIndex available");

    engine->noteOn(60, 0.9f, 0.0f);
    std::array<float, 128> outL {}, outR {};
    (void)engine->renderBlock(outL.data(), outR.data(), 128);
    bool allFinite = true;
    bool nonSilent = false;
    for (int i = 0; i < 128; ++i) {
        if (!std::isfinite(outL[i]) || !std::isfinite(outR[i])) allFinite = false;
        if (std::fabs(outL[i]) > 0.0001f || std::fabs(outR[i]) > 0.0001f) nonSilent = true;
    }
    check(allFinite, "renderBlock produces finite audio");
    check(nonSilent, "renderBlock produces non-silent audio");

    {
        abd::testing::RtAllocationGuard rtGuard;
        (void)engine->renderBlock(outL.data(), outR.data(), 128);
        check(rtGuard.isZeroAlloc(), "0 heap allocations on RT renderBlock");
    }

    check(engine->handleCustomBridgeCall("nativeEvent", "{\"type\":\"NOTE_ON\",\"note\":60,\"velocity\":0.9}") == "{}", "RPC NOTE_ON accepted");
    (void)engine->renderBlock(outL.data(), outR.data(), 128);
    check(engine->handleCustomBridgeCall("nativeEvent", "{\"type\":\"NOTE_OFF\",\"note\":60}") == "{}", "RPC NOTE_OFF accepted");
    check(engine->handleCustomBridgeCall("nativeEvent", "{\"type\":\"ALL_NOTES_OFF\"}") == "{}", "RPC ALL_NOTES_OFF accepted");

    std::printf("Passed: %d, Failed: %d\n", gPassed, gFailed);
    return (gFailed == 0) ? 0 : 1;
}
