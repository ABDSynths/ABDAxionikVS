#pragma once

#include "ExpandedJsonParser.h"
#include "ExpandedModelTypes.h"

#include <algorithm>
#include <vector>

namespace abd::axionik::extended::detail {

inline void parseFloatVec(const JsonVal* arr, std::vector<float>& out) {
    out.clear();
    if (!arr || !arr->isArray()) return;
    out.reserve(arr->arrVal.size());
    for (const auto& item : arr->arrVal) {
        if (item.isNumber()) out.push_back(static_cast<float>(item.numVal));
    }
}

inline AxionikSpectralFrame parseSpectralFrameNode(const JsonVal& jf) {
    AxionikSpectralFrame f;
    parseFloatVec(jf.find("amps"), f.amps);
    if (f.amps.empty()) parseFloatVec(jf.find("amplitudes"), f.amps);
    parseFloatVec(jf.find("offsets"), f.offsets);
    if (f.offsets.empty()) parseFloatVec(jf.find("frequencyOffsets"), f.offsets);
    f.f0Hz = static_cast<float>(jf.getNumber("f0Hz", 220.0));
    f.formantShiftSt = static_cast<float>(jf.getNumber("formantShiftSt", 0.0));
    f.weight = static_cast<float>(jf.getNumber("weight", 1.0));
    f.timeSec = static_cast<float>(jf.getNumber("timeSec", 0.0));
    parseFloatVec(jf.find("phases"), f.phases);
    parseFloatVec(jf.find("bandwidths"), f.bandwidths);
    parseFloatVec(jf.find("residualBandsDb"), f.residualBandsDb);
    parseFloatVec(jf.find("formantEnvelopeDb"), f.formantEnvelopeDb);
    if (const auto* sq = jf.find("spatialQuad"); sq && sq->isArray() && sq->arrVal.size() >= 4) {
        for (size_t i = 0; i < 4; ++i) {
            f.spatialQuad[i] = static_cast<float>(sq->arrVal[i].numVal);
        }
    }
    return f;
}

inline bool parseSpectralModelNode(const JsonVal& js, AxionikSpectralModel& out) {
    const auto* pCount = js.find("partialCount");
    const auto* fCount = js.find("frameCount");
    const auto* frames = js.find("frames");
    if (!pCount || !pCount->isNumber() || !fCount || !fCount->isNumber() || !frames || !frames->isArray()) {
        return false;
    }
    out.partialCount = static_cast<size_t>(std::max(0.0, pCount->numVal));
    out.frameCount = static_cast<size_t>(std::max(0.0, fCount->numVal));
    out.frameSpanHz = static_cast<float>(js.getNumber("frameSpanHz", 20000.0));
    out.gridFixed = js.getBool("gridFixed", true);
    out.barkBandCount = static_cast<size_t>(std::max(1.0, js.getNumber("barkBandCount", 24.0)));
    parseFloatVec(js.find("pitchTrackHz"), out.pitchTrackHz);
    parseFloatVec(js.find("formantProfileSt"), out.formantProfileSt);
    out.frames.clear();
    out.frames.reserve(frames->arrVal.size());
    for (const auto& jf : frames->arrVal) {
        if (!jf.isObject()) continue;
        out.frames.push_back(parseSpectralFrameNode(jf));
    }
    return true;
}

inline AxionikHybridTransient parseHybridTransientNode(const JsonVal* jt) {
    AxionikHybridTransient ht;
    if (!jt || !jt->isObject()) return ht;
    ht.enabled = true;
    ht.durationMs = static_cast<float>(jt->getNumber("durationMs", 24.0));
    ht.crossfadeMs = static_cast<float>(jt->getNumber("crossfadeMs", 6.0));
    ht.gainDb = static_cast<float>(jt->getNumber("gainDb", 0.0));
    ht.onsetFrame = static_cast<size_t>(std::max(0.0, jt->getNumber("onsetFrame", 0.0)));
    ht.spliceFrameIndex = static_cast<size_t>(std::max(0.0, jt->getNumber("spliceFrameIndex", 0.0)));
    return ht;
}

inline AxionikDahdsr parseDahdsrNode(const JsonVal* je, const AxionikDahdsr& fallback = {}) {
    AxionikDahdsr env = fallback;
    if (!je || !je->isObject()) return env;
    env.delay   = static_cast<float>(je->getNumber("delay",   je->getNumber("delaySec",   env.delay)));
    env.attack  = static_cast<float>(je->getNumber("attack",  je->getNumber("attackSec",  env.attack)));
    env.hold    = static_cast<float>(je->getNumber("hold",    je->getNumber("holdSec",    env.hold)));
    env.decay   = static_cast<float>(je->getNumber("decay",   je->getNumber("decaySec",   env.decay)));
    env.sustain = static_cast<float>(je->getNumber("sustain", je->getNumber("sustainLevel", env.sustain)));
    env.release = static_cast<float>(je->getNumber("release", je->getNumber("releaseSec", env.release)));
    return env;
}

} // namespace abd::axionik::extended::detail
