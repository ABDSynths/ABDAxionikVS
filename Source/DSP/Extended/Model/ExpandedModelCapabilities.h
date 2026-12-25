#pragma once

#include <array>
#include <cstddef>
#include <cstdint>
#include <string>
#include <string_view>
#include <vector>

#ifndef AXIONIK_TARGET_MODEL
#define AXIONIK_TARGET_MODEL 2
#endif

namespace abd::axionik::extended {

inline constexpr std::string_view kAxionikExpandedSchemaVersion = "2.0.0";
inline constexpr std::string_view kExpandedModelV2CapsuleRelPath = "05_extended_model/axionik-expanded.json";
inline constexpr std::string_view kLegacyNmModelV1CapsuleRelPath = "05_extended_model/model.nmmodel";
inline constexpr std::string_view kExtendedMapCapsuleRelPath     = "05_extended_model/extended_map.json";

enum class AxionikCanonicalMode : uint8_t {
    Classic  = 0,
    Plus     = 1,
    Expanded = 2
};

enum class AxionikSpatialOutputMode : uint8_t {
    PseudoSurroundStereo = 0,
    DiscreteQuad         = 1
};

inline constexpr std::string_view canonicalModeToString(AxionikCanonicalMode m) noexcept {
    switch (m) {
        case AxionikCanonicalMode::Classic:  return "classic";
        case AxionikCanonicalMode::Plus:     return "plus";
        case AxionikCanonicalMode::Expanded: return "expanded";
    }
    return "classic";
}

inline bool parseEngineGeneration(std::string_view gen, AxionikCanonicalMode& outCanonical, int& outRank) noexcept {
    if (gen == "classic") {
        outCanonical = AxionikCanonicalMode::Classic;
        outRank = 0;
        return true;
    }
    if (gen == "plus" || gen == "classic-enhanced") {
        outCanonical = AxionikCanonicalMode::Plus;
        outRank = 1;
        return true;
    }
    if (gen == "expanded" || gen == "expanded-v1") {
        outCanonical = AxionikCanonicalMode::Expanded;
        outRank = 2;
        return true;
    }
    return false;
}

inline bool isKnownEngineCap(std::string_view cap) noexcept {
    static constexpr std::array<std::string_view, 10> kCaps = {
        "hd-spectral",
        "formant-pitch-split",
        "morph-2d",
        "morph-3d",
        "latent-ref",
        "surround",
        "hybrid-transient",
        "filter-v2",
        "fx-v2",
        "ai-provenance"
    };
    for (auto c : kCaps) {
        if (c == cap) return true;
    }
    return false;
}

struct AxionikEngineCapabilityProfile {
    std::string generation{"expanded"};
    std::vector<std::string> caps{};
    size_t maxPartials{1024};
    size_t maxFrames{256};
    AxionikSpatialOutputMode spatialOutputMode{AxionikSpatialOutputMode::PseudoSurroundStereo};

    static AxionikEngineCapabilityProfile makeClassic() {
        return AxionikEngineCapabilityProfile{
            "classic",
            {},
            64,
            16,
            AxionikSpatialOutputMode::PseudoSurroundStereo
        };
    }

    static AxionikEngineCapabilityProfile makePlus() {
        return AxionikEngineCapabilityProfile{
            "plus",
            {"filter-v2", "fx-v2"},
            64,
            16,
            AxionikSpatialOutputMode::PseudoSurroundStereo
        };
    }

    static AxionikEngineCapabilityProfile makeExpanded(
        AxionikSpatialOutputMode spatial = AxionikSpatialOutputMode::PseudoSurroundStereo
    ) {
        return AxionikEngineCapabilityProfile{
            "expanded",
            {
                "hd-spectral",
                "formant-pitch-split",
                "morph-2d",
                "morph-3d",
                "latent-ref",
                "surround",
                "hybrid-transient",
                "filter-v2",
                "fx-v2",
                "ai-provenance"
            },
            1024,
            256,
            spatial
        };
    }

    static AxionikEngineCapabilityProfile makeForCompileTarget() {
#if AXIONIK_TARGET_MODEL == 0
        return makeClassic();
#elif AXIONIK_TARGET_MODEL == 1
        return makePlus();
#else
        return makeExpanded();
#endif
    }

    [[nodiscard]] bool hasCap(std::string_view cap) const noexcept {
        for (const auto& c : caps) {
            if (c == cap) return true;
        }
        return false;
    }
};

struct AxionikExpandedPreflightReport {
    bool ok{false};
    std::string schemaVersion{"unknown"};
    std::string engineMin{"unknown"};
    std::vector<std::string> requiredCaps{};
    std::vector<std::string> missingCaps{};
    std::vector<std::string> errors{};
    std::vector<std::string> warnings{};
    std::vector<std::string> adaptations{};
    bool usedLegacyNmModelFallback{false};
    bool spatialDownmixApplied{false};
};

} // namespace abd::axionik::extended
