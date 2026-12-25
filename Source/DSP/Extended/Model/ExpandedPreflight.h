#pragma once

#include "ExpandedModelCapabilities.h"
#include "ExpandedPreflightHelpers.h"
#include "ExpandedPreflightAdapt.h"

#include <algorithm>
#include <string>
#include <string_view>
#include <vector>

namespace abd::axionik::extended {

inline std::vector<std::string> deriveImpliedCaps(const AxionikExpandedModelDoc& doc) {
    std::vector<std::string> caps;
    size_t maxPartials = doc.spectral.partialCount;
    for (const auto& kv : doc.spectralBySample) maxPartials = std::max(maxPartials, kv.second.partialCount);
    if (maxPartials > 64) caps.emplace_back("hd-spectral");

    if (!doc.spectral.pitchTrackHz.empty() || !doc.spectral.formantProfileSt.empty()) {
        caps.emplace_back("formant-pitch-split");
    }
    if (doc.hasMorphSpace && doc.morphDims == 2) caps.emplace_back("morph-2d");
    if (doc.hasMorphSpace && doc.morphDims == 3) caps.emplace_back("morph-3d");
    if (doc.hasLatentRef) caps.emplace_back("latent-ref");

    int maxChannels = 1;
    bool hasHybridTransient = false;
    for (const auto& r : doc.regions) {
        maxChannels = std::max(maxChannels, r.channels);
        if (r.hybridTransient.enabled) hasHybridTransient = true;
    }
    if (maxChannels > 2) caps.emplace_back("surround");

    for (const auto& c : doc.identity.requiredCaps) {
        if (c == "hybrid-transient") hasHybridTransient = true;
    }
    if (hasHybridTransient) caps.emplace_back("hybrid-transient");

    for (const auto& f : doc.articulation.filters) {
        if (f.type != "legacy-neuron") {
            caps.emplace_back("filter-v2");
            break;
        }
    }
    if (!doc.articulation.fxChain.empty()) caps.emplace_back("fx-v2");
    if (doc.aiStepCount > 0) caps.emplace_back("ai-provenance");
    return caps;
}

inline void evaluatePreflightRules(
    const AxionikExpandedModelDoc& doc,
    const AxionikEngineCapabilityProfile& engine,
    AxionikCanonicalMode modelMode,
    int needRank,
    AxionikExpandedPreflightReport& report
) {
    report.schemaVersion = doc.schemaVersion;
    report.engineMin = doc.identity.engineMin;
    report.requiredCaps = doc.identity.requiredCaps;

    AxionikCanonicalMode haveMode = AxionikCanonicalMode::Classic;
    int haveRank = -1;
    if (!parseEngineGeneration(engine.generation, haveMode, haveRank)) {
        report.errors.push_back("unknown-engine: generation '" + engine.generation + "' is not a known Axionik engine");
    } else {
        if (haveRank < needRank) {
            report.errors.push_back("engine-too-old: document requires '" + doc.identity.engineMin + "' but engine is '" + engine.generation + "'");
        }
        if (haveMode != modelMode) {
            std::string cEng(canonicalModeToString(haveMode));
            std::string cMod(canonicalModeToString(modelMode));
            report.errors.push_back("mode-format-mismatch: Resynator/mode '" + cEng + "' only accepts '" + cEng + "' format models and rejects '" + cMod + "' models");
        }
    }

    for (const auto& req : doc.identity.requiredCaps) {
        if (!engine.hasCap(req)) report.missingCaps.push_back(req);
    }
    if (!report.missingCaps.empty()) {
        std::string joined;
        for (size_t i = 0; i < report.missingCaps.size(); ++i) {
            if (i > 0) joined += ", ";
            joined += report.missingCaps[i];
        }
        report.errors.push_back("missing-caps: engine lacks [" + joined + "]");
    }

    for (const auto& cap : deriveImpliedCaps(doc)) {
        if (std::find(doc.identity.requiredCaps.begin(), doc.identity.requiredCaps.end(), cap) == doc.identity.requiredCaps.end()) {
            report.warnings.push_back("caps-incomplete: document uses '" + cap + "' content but does not declare it in requiredCaps");
        }
    }

    for (const auto& res : doc.resynators) {
        if (res.model != "resonator-hd" && res.model != "resonator-classic") {
            report.warnings.push_back("unknown-resynator: '" + res.id + "' model '" + res.model + "' has no local implementation");
            report.adaptations.push_back("skip resynator '" + res.id + "' (unknown model '" + res.model + "')");
        }
    }
    for (const auto& f : doc.articulation.filters) {
        if (f.type != "legacy-neuron" && !f.bypass) {
            report.adaptations.push_back("bypass filter '" + f.id + "' of unknown type '" + f.type + "' when the engine cannot render it");
        }
    }
    for (const auto& fx : doc.articulation.fxChain) {
        report.adaptations.push_back("bypass FX '" + fx.id + "' of type '" + fx.type + "' when the engine cannot render it");
    }

    if (engine.maxPartials > 0 && doc.spectral.partialCount > engine.maxPartials) {
        report.warnings.push_back("hd-truncation: document has " + std::to_string(doc.spectral.partialCount) + " partials but engine renders " + std::to_string(engine.maxPartials));
        report.adaptations.push_back("truncate spectrum to " + std::to_string(engine.maxPartials) + " partials (lossy: keep lowest partials)");
    }
    if (engine.maxFrames > 0 && doc.spectral.frameCount > engine.maxFrames) {
        report.warnings.push_back("frame-truncation: document has " + std::to_string(doc.spectral.frameCount) + " frames but engine renders " + std::to_string(engine.maxFrames));
        report.adaptations.push_back("truncate spectrum to " + std::to_string(engine.maxFrames) + " frames (lossy: keep earliest frames)");
    }

    int docMaxChannels = 1;
    for (const auto& r : doc.regions) docMaxChannels = std::max(docMaxChannels, r.channels);
    if (docMaxChannels > 2 && engine.spatialOutputMode == AxionikSpatialOutputMode::PseudoSurroundStereo) {
        report.adaptations.push_back("spatial-downmix: render " + std::to_string(docMaxChannels) + ".0 Scape/Sphere via stereo Pseudo-Surround downmixer");
        report.spatialDownmixApplied = true;
    }

    report.ok = report.errors.empty();
}

inline AxionikExpandedPreflightReport preflightExpandedModelForAxionik(
    std::string_view jsonText,
    const AxionikEngineCapabilityProfile& engine,
    AxionikExpandedModelDoc* outParsedDoc = nullptr
) {
    AxionikExpandedPreflightReport report;
    detail::JsonVal root;
    detail::JsonParser parser(jsonText);
    if (!parser.parseRoot(root)) {
        report.ok = false;
        report.errors.emplace_back("invalid-json: the document is not parseable JSON");
        return report;
    }

    auto failGuard = [&]() {
        report.ok = false;
        report.errors.emplace_back("not-expanded-model: document fails the v2 structural guard");
        return report;
    };

    if (!root.isObject()) return failGuard();
    const auto* schemaVer = root.find("schemaVersion");
    const auto* identObj  = root.find("identity");
    const auto* specObj   = root.find("spectral");
    const auto* artObj    = root.find("articulation");
    const auto* anaObj    = root.find("analysis");
    const auto* clsObj    = root.find("classic");
    const auto* regArr    = root.find("regions");
    const auto* resArr    = root.find("resynators");

    if (!schemaVer || !schemaVer->isString() || schemaVer->strVal != kAxionikExpandedSchemaVersion ||
        !identObj || !identObj->isObject() || !specObj || !specObj->isObject() ||
        !artObj || !artObj->isObject() || !anaObj || !anaObj->isObject() ||
        !clsObj || !clsObj->isObject() || !regArr || !regArr->isArray() || !resArr || !resArr->isArray()) {
        return failGuard();
    }

    AxionikExpandedModelDoc doc;
    doc.schemaVersion = schemaVer->strVal;
    if (!detail::parseSpectralModelNode(*specObj, doc.spectral)) return failGuard();

    const auto* slugVal = identObj->find("slug");
    const auto* expName = identObj->find("expandedName");
    const auto* modName = identObj->find("modelName");
    const auto* engMin  = identObj->find("engineMin");
    const auto* reqCaps = identObj->find("requiredCaps");
    if (!slugVal || !slugVal->isString() || !expName || !expName->isString() ||
        !modName || !modName->isString() || !engMin || !engMin->isString() || !reqCaps || !reqCaps->isArray()) {
        return failGuard();
    }

    AxionikCanonicalMode modelMode = AxionikCanonicalMode::Expanded;
    int needRank = -1;
    if (!parseEngineGeneration(engMin->strVal, modelMode, needRank)) return failGuard();

    for (const auto& rc : reqCaps->arrVal) {
        if (!rc.isString() || !isKnownEngineCap(rc.strVal)) return failGuard();
        doc.identity.requiredCaps.push_back(rc.strVal);
    }

    doc.identity.slug = slugVal->strVal;
    doc.identity.expandedName = expName->strVal;
    doc.identity.modelName = modName->strVal;
    doc.identity.engineMin = engMin->strVal;
    doc.identity.classicSlot = static_cast<int>(identObj->getNumber("classicSlot", 0.0));
    doc.classicFallbackModelName = clsObj->getString("modelName", doc.identity.modelName);

    if (const auto* bySample = root.find("spectralBySample"); bySample && bySample->isObject()) {
        for (const auto& kv : bySample->objVal) {
            if (!kv.second.isObject()) continue;
            AxionikSpectralModel sampleSpec;
            if (detail::parseSpectralModelNode(kv.second, sampleSpec)) doc.spectralBySample[kv.first] = std::move(sampleSpec);
        }
    }
    detail::parseUnifiedSurfaceNode(root.find("unifiedSurface"), doc.unifiedSurface);
    if (const auto* ms = root.find("morphSpace"); ms && ms->isObject()) {
        doc.hasMorphSpace = true;
        doc.morphDims = static_cast<int>(ms->getNumber("dims", 2.0));
        if (const auto* lr = ms->find("latentRef"); lr && lr->isObject()) doc.hasLatentRef = true;
    }
    detail::parseRegionsArray(regArr, doc.regions);
    detail::parseArticulationAndResynators(artObj, resArr, doc.articulation, doc.resynators);
    if (const auto* aiArr = root.find("aiChain"); aiArr && aiArr->isArray()) doc.aiStepCount = aiArr->arrVal.size();

    evaluatePreflightRules(doc, engine, modelMode, needRank, report);
    if (outParsedDoc) *outParsedDoc = std::move(doc);
    return report;
}

} // namespace abd::axionik::extended
