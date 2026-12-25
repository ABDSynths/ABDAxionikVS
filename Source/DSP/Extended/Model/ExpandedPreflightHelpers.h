#pragma once

#include "ExpandedNodeParsers.h"

#include <algorithm>

namespace abd::axionik::extended::detail {

inline void parseUnifiedSurfaceNode(const JsonVal* surf, AxionikUnifiedSpectralSurface& out) {
    if (!surf || !surf->isObject()) return;
    out.present = true;
    out.topology = surf->getString("topology", "melodic_surface");
    out.resolutionTier = surf->getString("resolutionTier", "hd");
    out.pitchMonotonicityScore = static_cast<float>(surf->getNumber("pitchMonotonicityScore", 1.0));
    out.adjacentFormantSimilarity = static_cast<float>(surf->getNumber("adjacentFormantSimilarity", 0.9));
    out.partialCount = static_cast<size_t>(std::max(1.0, surf->getNumber("partialCount", 64.0)));
    out.frameCount = static_cast<size_t>(std::max(1.0, surf->getNumber("frameCount", 16.0)));
    out.canonicalAttackPeakFrame = static_cast<size_t>(std::max(0.0, surf->getNumber("canonicalAttackPeakFrame", 1.0)));
    out.canonicalSustainStartFrame = static_cast<size_t>(std::max(0.0, surf->getNumber("canonicalSustainStartFrame", 2.0)));
    parseFloatVec(surf->find("globalBodyFormantDb"), out.globalBodyFormantDb);

    if (const auto* ts = surf->find("tempoSync"); ts && ts->isObject()) {
        out.tempoSync.enabled = ts->getBool("enabled", false);
        out.tempoSync.sourceBpm = static_cast<float>(ts->getNumber("sourceBpm", 120.0));
        out.tempoSync.targetBpm = static_cast<float>(ts->getNumber("targetBpm", out.tempoSync.sourceBpm));
        out.tempoSync.barCount = static_cast<int>(std::max(1.0, ts->getNumber("barCount", 1.0)));
        out.tempoSync.grooveMode = ts->getString("grooveMode", "free");
    }

    if (const auto* nodesArr = surf->find("nodes"); nodesArr && nodesArr->isArray()) {
        for (const auto& jn : nodesArr->arrVal) {
            if (!jn.isObject()) continue;
            AxionikSpectralSurfaceNode node;
            node.id = jn.getString("id", "node");
            node.sampleRef = jn.getString("sampleRef", "");
            node.rootKey = static_cast<int>(jn.getNumber("rootKey", 60.0));
            node.lowKey = static_cast<int>(jn.getNumber("lowKey", 0.0));
            node.highKey = static_cast<int>(jn.getNumber("highKey", 127.0));
            node.velocityCenter = static_cast<int>(jn.getNumber("velocityCenter", 100.0));
            node.lowVel = static_cast<int>(jn.getNumber("lowVel", 1.0));
            node.highVel = static_cast<int>(jn.getNumber("highVel", 127.0));
            node.measuredF0Hz = static_cast<float>(jn.getNumber("measuredF0Hz", 261.63));
            node.harmonicity = static_cast<float>(jn.getNumber("harmonicity", 0.9));
            node.timbreCoherenceScore = static_cast<float>(jn.getNumber("timbreCoherenceScore", 1.0));
            node.isTimbralOutlier = jn.getBool("isTimbralOutlier", false);
            node.attackPeakFrame = static_cast<size_t>(std::max(0.0, jn.getNumber("attackPeakFrame", 1.0)));
            node.sustainStartFrame = static_cast<size_t>(std::max(0.0, jn.getNumber("sustainStartFrame", 2.0)));
            node.sustainEndFrame = static_cast<size_t>(std::max(0.0, jn.getNumber("sustainEndFrame", 15.0)));
            node.loopingOrbit = (jn.getString("sustainBehavior", "looping_orbit") == "looping_orbit");
            node.hfDampingDbPerSec = static_cast<float>(jn.getNumber("hfDampingDbPerSec", 3.0));
            if (const auto* jm = jn.find("modulation"); jm && jm->isObject()) {
                node.modulation.modulationRateHz = static_cast<float>(jm->getNumber("modulationRateHz", 0.0));
                node.modulation.modulationDepth = static_cast<float>(jm->getNumber("modulationDepth", 0.0));
                node.modulation.oddEvenModDepth = static_cast<float>(jm->getNumber("oddEvenModDepth", 0.0));
                node.modulation.estimatedDetuneCents = static_cast<float>(jm->getNumber("estimatedDetuneCents", 0.0));
            }
            node.hybridTransient = parseHybridTransientNode(jn.find("hybridTransient"));
            if (const auto* nFrames = jn.find("frames"); nFrames && nFrames->isArray()) {
                for (const auto& nf : nFrames->arrVal) {
                    if (nf.isObject()) node.frames.push_back(parseSpectralFrameNode(nf));
                }
            }
            out.nodes.push_back(std::move(node));
        }
    }
}

inline void parseRegionsArray(const JsonVal* regArr, std::vector<AxionikRegion>& out) {
    if (!regArr || !regArr->isArray()) return;
    for (const auto& jr : regArr->arrVal) {
        if (!jr.isObject()) continue;
        AxionikRegion reg;
        reg.id = jr.getString("id", "reg");
        reg.sampleRef = jr.getString("sampleRef", "");
        reg.lowKey = static_cast<int>(jr.getNumber("lowKey", 0.0));
        reg.highKey = static_cast<int>(jr.getNumber("highKey", 127.0));
        reg.rootKey = static_cast<int>(jr.getNumber("rootKey", 60.0));
        reg.lowVel = static_cast<int>(jr.getNumber("lowVel", 1.0));
        reg.highVel = static_cast<int>(jr.getNumber("highVel", 127.0));
        reg.detuneCents = static_cast<float>(jr.getNumber("detuneCents", 0.0));
        reg.volumeDb = static_cast<float>(jr.getNumber("volumeDb", 0.0));
        reg.pan = static_cast<float>(jr.getNumber("pan", 0.0));
        reg.pitchKeytrack = static_cast<float>(jr.getNumber("pitchKeytrack", 100.0));
        reg.trigger = jr.getString("trigger", "attack");
        reg.keyFadeIn = static_cast<int>(jr.getNumber("keyFadeIn", 0.0));
        reg.keyFadeOut = static_cast<int>(jr.getNumber("keyFadeOut", 0.0));
        reg.velFadeIn = static_cast<int>(jr.getNumber("velFadeIn", 0.0));
        reg.velFadeOut = static_cast<int>(jr.getNumber("velFadeOut", 0.0));
        reg.fadeCurve = jr.getString("fadeCurve", "equal-power");
        reg.roundRobinGroup = jr.getString("roundRobinGroup", "");
        reg.roundRobinIndex = static_cast<int>(jr.getNumber("roundRobinIndex", 0.0));
        reg.muteGroup = static_cast<int>(std::max(0.0, jr.getNumber("muteGroup", 0.0)));
        reg.channels = static_cast<int>(std::max(1.0, jr.getNumber("channels", 2.0)));
        reg.sampleRate = static_cast<float>(std::max(8000.0, jr.getNumber("sampleRate", 44100.0)));
        if (const auto* jl = jr.find("loop"); jl && jl->isObject()) {
            reg.loopMode = jl->getString("mode", "no_loop");
            reg.loopStartFrame = static_cast<size_t>(std::max(0.0, jl->getNumber("startFrame", 0.0)));
            reg.loopEndFrame = static_cast<size_t>(std::max(0.0, jl->getNumber("endFrame", 0.0)));
            reg.loopCrossfadeMs = static_cast<float>(jl->getNumber("crossfadeMs", 0.0));
        }
        reg.hybridTransient = parseHybridTransientNode(jr.find("hybridTransient"));
        if (const auto* jae = jr.find("ampEnv"); jae && jae->isObject()) {
            reg.hasAmpEnvOverride = true;
            reg.ampEnvOverride = parseDahdsrNode(jae);
        }
        out.push_back(std::move(reg));
    }
}

inline void parseArticulationAndResynators(
    const JsonVal* artObj,
    const JsonVal* resArr,
    AxionikArticulation& outArt,
    std::vector<AxionikResynatorV2>& outRes
) {
    outArt.ampEnv = parseDahdsrNode(artObj->find("ampEnv"));
    outArt.polyphony = static_cast<int>(std::max(1.0, artObj->getNumber("polyphony", 16.0)));
    outArt.voiceMode = artObj->getString("voiceMode", "poly");
    outArt.glideTimeSec = static_cast<float>(artObj->getNumber("glideTimeSec", 0.0));
    if (const auto* fltArr = artObj->find("filters"); fltArr && fltArr->isArray()) {
        for (const auto& jf : fltArr->arrVal) {
            if (!jf.isObject()) continue;
            AxionikFilterBlock fb;
            fb.id = jf.getString("id", "filter");
            fb.type = jf.getString("type", "legacy-neuron");
            fb.cutoffHz = static_cast<float>(jf.getNumber("cutoffHz", 8000.0));
            fb.resonance = static_cast<float>(jf.getNumber("resonance", 0.15));
            fb.keytrack = static_cast<float>(jf.getNumber("keytrack", 0.0));
            fb.bypass = jf.getBool("bypass", false);
            outArt.filters.push_back(std::move(fb));
        }
    }
    if (const auto* fxArr = artObj->find("fxChain"); fxArr && fxArr->isArray()) {
        for (const auto& jx : fxArr->arrVal) {
            if (!jx.isObject()) continue;
            AxionikFxBlock xb;
            xb.id = jx.getString("id", "fx");
            xb.type = jx.getString("type", "chorus-v2");
            xb.bypass = jx.getBool("bypass", false);
            xb.mix = static_cast<float>(jx.getNumber("mix", 0.25));
            outArt.fxChain.push_back(std::move(xb));
        }
    }
    for (const auto& jres : resArr->arrVal) {
        if (!jres.isObject()) continue;
        AxionikResynatorV2 rv;
        rv.id = jres.getString("id", "r1");
        rv.version = static_cast<int>(jres.getNumber("version", 2.0));
        rv.model = jres.getString("model", "resonator-hd");
        if (const auto* jsh = jres.find("shapers"); jsh && jsh->isObject()) {
            rv.shapers.inharmonicityB = static_cast<float>(jsh->getNumber("inharmonicityB", 0.0));
            rv.shapers.parity = static_cast<float>(jsh->getNumber("parity", 0.0));
            rv.shapers.entropyRoughness = static_cast<float>(jsh->getNumber("entropyRoughness", 0.0));
            rv.shapers.spectralShiftHz = static_cast<float>(jsh->getNumber("spectralShiftHz", 0.0));
            rv.shapers.hfRollOffDbPerOct = static_cast<float>(jsh->getNumber("hfRollOffDbPerOct", -6.0));
            rv.shapers.formantShiftSt = static_cast<float>(jsh->getNumber("formantShiftSt", 0.0));
            rv.shapers.formantPreserve = static_cast<float>(jsh->getNumber("formantPreserve", 0.85));
            rv.shapers.residualMix = static_cast<float>(jsh->getNumber("residualMix", 0.15));
            rv.shapers.spatialSpread = static_cast<float>(jsh->getNumber("spatialSpread", 0.5));
        }
        outRes.push_back(std::move(rv));
    }
}

} // namespace abd::axionik::extended::detail
