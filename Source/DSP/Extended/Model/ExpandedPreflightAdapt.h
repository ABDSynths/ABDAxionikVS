#pragma once

#include "ExpandedModelCapabilities.h"
#include "ExpandedPreflightHelpers.h"

#include <algorithm>
#include <string>
#include <string_view>

namespace abd::axionik::extended {

inline void applyExpandedPreflightAdaptations(
    AxionikExpandedModelDoc& doc,
    const AxionikEngineCapabilityProfile& engine
) {
    auto truncateSpec = [&](AxionikSpectralModel& sm) {
        if (engine.maxFrames > 0 && sm.frameCount > engine.maxFrames) {
            sm.frameCount = engine.maxFrames;
            if (sm.frames.size() > engine.maxFrames) sm.frames.resize(engine.maxFrames);
        }
        if (engine.maxPartials > 0 && sm.partialCount > engine.maxPartials) {
            sm.partialCount = engine.maxPartials;
            for (auto& fr : sm.frames) {
                if (fr.amps.size() > engine.maxPartials) fr.amps.resize(engine.maxPartials);
                if (fr.offsets.size() > engine.maxPartials) fr.offsets.resize(engine.maxPartials);
                if (fr.phases.size() > engine.maxPartials) fr.phases.resize(engine.maxPartials);
                if (fr.bandwidths.size() > engine.maxPartials) fr.bandwidths.resize(engine.maxPartials);
            }
        }
    };

    truncateSpec(doc.spectral);
    for (auto& kv : doc.spectralBySample) truncateSpec(kv.second);
    if (doc.unifiedSurface.present) {
        if (engine.maxPartials > 0 && doc.unifiedSurface.partialCount > engine.maxPartials) doc.unifiedSurface.partialCount = engine.maxPartials;
        if (engine.maxFrames > 0 && doc.unifiedSurface.frameCount > engine.maxFrames) doc.unifiedSurface.frameCount = engine.maxFrames;
        for (auto& node : doc.unifiedSurface.nodes) {
            if (engine.maxFrames > 0 && node.frames.size() > engine.maxFrames) node.frames.resize(engine.maxFrames);
            if (engine.maxPartials > 0) {
                for (auto& fr : node.frames) {
                    if (fr.amps.size() > engine.maxPartials) fr.amps.resize(engine.maxPartials);
                    if (fr.offsets.size() > engine.maxPartials) fr.offsets.resize(engine.maxPartials);
                    if (fr.phases.size() > engine.maxPartials) fr.phases.resize(engine.maxPartials);
                    if (fr.bandwidths.size() > engine.maxPartials) fr.bandwidths.resize(engine.maxPartials);
                }
            }
        }
    }

    for (auto& res : doc.resynators) {
        if (res.model != "resonator-hd" && res.model != "resonator-classic") res.skippedByAdaptation = true;
    }
    for (auto& f : doc.articulation.filters) {
        const bool ok = f.type == "legacy-neuron" ||
            (engine.hasCap("filter-v2") && (f.type == "ladder-v2" || f.type == "svf-v2" || f.type == "comb-v2" || f.type == "formant-v2"));
        if (!ok) f.bypass = true;
    }
    for (auto& fx : doc.articulation.fxChain) {
        const bool ok = engine.hasCap("fx-v2") &&
            (fx.type == "chorus-v2" || fx.type == "reverb-fdn-v2" || fx.type == "delay-v2" || fx.type == "shimmer-v2");
        if (!ok) fx.bypass = true;
    }
}

inline bool parseLegacyNmModelV1Json(
    std::string_view nmmodelJson,
    std::string_view extendedMapJson,
    AxionikExpandedModelDoc& outDoc
) {
    detail::JsonVal root;
    detail::JsonParser parser(nmmodelJson);
    if (!parser.parseRoot(root) || !root.isObject()) return false;
    const auto* framesArr = root.find("frames");
    if (!framesArr || !framesArr->isArray() || framesArr->arrVal.empty()) return false;

    outDoc = AxionikExpandedModelDoc{};
    outDoc.schemaVersion = "2.0.0";
    outDoc.identity.modelName = root.getString("name", "NMMODEL_V1");
    outDoc.identity.expandedName = root.getString("expandedName", outDoc.identity.modelName);
    outDoc.identity.slug = "legacy-nmmodel-v1";
    outDoc.identity.engineMin = "expanded";
    outDoc.spectral.partialCount = 64;
    outDoc.spectral.frameCount = framesArr->arrVal.size();
    outDoc.spectral.frames.reserve(framesArr->arrVal.size());

    for (const auto& jf : framesArr->arrVal) {
        if (!jf.isObject()) continue;
        auto frame = detail::parseSpectralFrameNode(jf);
        if (frame.amps.size() > outDoc.spectral.partialCount) outDoc.spectral.partialCount = frame.amps.size();
        outDoc.spectral.frames.push_back(std::move(frame));
    }
    if (outDoc.spectral.frames.empty()) return false;

    if (!extendedMapJson.empty()) {
        detail::JsonVal mapRoot;
        detail::JsonParser mapParser(extendedMapJson);
        if (mapParser.parseRoot(mapRoot) && mapRoot.isObject()) {
            if (const auto* regs = mapRoot.find("regions"); regs && regs->isArray()) {
                for (const auto& jr : regs->arrVal) {
                    if (!jr.isObject()) continue;
                    AxionikRegion r;
                    r.id = jr.getString("id", "reg_v1");
                    r.sampleRef = jr.getString("sampleName", "");
                    r.lowKey = static_cast<int>(jr.getNumber("lowKey", 0.0));
                    r.highKey = static_cast<int>(jr.getNumber("highKey", 127.0));
                    r.rootKey = static_cast<int>(jr.getNumber("rootKey", 60.0));
                    r.lowVel = static_cast<int>(jr.getNumber("lowVel", 1.0));
                    r.highVel = static_cast<int>(jr.getNumber("highVel", 127.0));
                    outDoc.regions.push_back(std::move(r));
                }
            }
        }
    }

    if (outDoc.regions.empty()) {
        AxionikRegion defReg;
        defReg.id = "default_v1";
        outDoc.regions.push_back(std::move(defReg));
    }

    AxionikResynatorV2 r1;
    r1.id = "r1";
    r1.model = "resonator-hd";
    outDoc.resynators.push_back(std::move(r1));
    return true;
}

} // namespace abd::axionik::extended
