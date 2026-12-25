#pragma once

#include "../AxionikExpandedModel.h"

#include <array>
#include <string>
#include <string_view>

namespace abd::axionik::extended::detail {

inline uint32_t& rrCounterForImpl(
    const std::string& grp,
    std::array<std::string, 16>& rrGroupKeys,
    std::array<uint32_t, 16>& rrGroupCounters,
    uint32_t& rrCounter
) noexcept {
    if (!grp.empty()) {
        for (size_t i = 0; i < rrGroupKeys.size(); ++i) {
            if (rrGroupKeys[i] == grp) return rrGroupCounters[i];
        }
        for (size_t i = 0; i < rrGroupKeys.size(); ++i) {
            if (rrGroupKeys[i].empty()) {
                rrGroupKeys[i] = grp;
                rrGroupCounters[i] = 0;
                return rrGroupCounters[i];
            }
        }
    }
    return rrCounter;
}

inline int dispatchRegionImpl(
    const AxionikExpandedModelDoc& model,
    uint8_t note,
    int vel127,
    std::string_view triggerMode,
    std::array<std::string, 16>& rrGroupKeys,
    std::array<uint32_t, 16>& rrGroupCounters,
    uint32_t& rrCounter
) noexcept {
    auto match = [&](const AxionikRegion& r) {
        return (r.trigger == triggerMode || (triggerMode == "attack" && r.trigger.empty())) &&
               note >= r.lowKey && note <= r.highKey && vel127 >= r.lowVel && vel127 <= r.highVel;
    };
    int firstMatch = -1;
    for (size_t i = 0; i < model.regions.size(); ++i) {
        if (match(model.regions[i])) { firstMatch = static_cast<int>(i); break; }
    }
    if (firstMatch < 0) return -1;
    const std::string& grp = model.regions[static_cast<size_t>(firstMatch)].roundRobinGroup;
    std::array<int, 64> candidates{};
    size_t candidateCount = 0;
    for (size_t i = 0; i < model.regions.size() && candidateCount < candidates.size(); ++i) {
        const auto& r = model.regions[i];
        if (!match(r)) continue;
        if (grp.empty() ? !r.roundRobinGroup.empty() : r.roundRobinGroup != grp) continue;
        candidates[candidateCount++] = static_cast<int>(i);
    }
    if (candidateCount == 0) return -1;
    bool allIndexed = true;
    for (size_t ci = 0; ci < candidateCount; ++ci) {
        if (model.regions[static_cast<size_t>(candidates[ci])].roundRobinIndex == 0) { allIndexed = false; break; }
    }
    if (allIndexed && candidateCount > 1) {
        for (size_t a = 1; a < candidateCount; ++a) {
            const int key = candidates[a];
            const int keyIdx = model.regions[static_cast<size_t>(key)].roundRobinIndex;
            size_t b = a;
            while (b > 0 && model.regions[static_cast<size_t>(candidates[b - 1])].roundRobinIndex > keyIdx) {
                candidates[b] = candidates[b - 1]; --b;
            }
            candidates[b] = key;
        }
    }
    return candidates[(rrCounterForImpl(grp, rrGroupKeys, rrGroupCounters, rrCounter)++) % candidateCount];
}

inline const AxionikSpectralSurfaceNode* findNearestSurfaceNodeImpl(
    const AxionikExpandedModelDoc& model,
    int note,
    int vel127
) noexcept {
    if (!model.unifiedSurface.present || model.unifiedSurface.nodes.empty()) return nullptr;
    const auto& nodes = model.unifiedSurface.nodes;
    for (const auto& node : nodes) {
        if (note >= node.lowKey && note <= node.highKey && vel127 >= node.lowVel && vel127 <= node.highVel) return &node;
    }
    const AxionikSpectralSurfaceNode* best = &nodes[0];
    float minDistance = 1e9f;
    for (const auto& node : nodes) {
        const float kDiff = static_cast<float>(note - node.rootKey);
        const float vDiff = static_cast<float>(vel127 - node.velocityCenter) * 0.5f;
        const float d = kDiff * kDiff + vDiff * vDiff;
        if (d < minDistance) { minDistance = d; best = &node; }
    }
    return best;
}

inline const AxionikSpectralModel* resolveSpectrumForRegionImpl(
    const AxionikExpandedModelDoc& model,
    int regionIdx,
    int note,
    int vel127
) noexcept {
    if (model.unifiedSurface.present && !model.unifiedSurface.nodes.empty()) {
        const auto* node = findNearestSurfaceNodeImpl(model, note, vel127);
        if (node && !node->sampleRef.empty()) {
            auto it = model.spectralBySample.find(node->sampleRef);
            if (it != model.spectralBySample.end() && !it->second.frames.empty()) return &it->second;
        }
    }
    if (regionIdx >= 0 && static_cast<size_t>(regionIdx) < model.regions.size()) {
        const auto& ref = model.regions[static_cast<size_t>(regionIdx)].sampleRef;
        if (!ref.empty()) {
            auto it = model.spectralBySample.find(ref);
            if (it != model.spectralBySample.end() && !it->second.frames.empty()) return &it->second;
        }
    }
    return &model.spectral;
}

} // namespace abd::axionik::extended::detail
