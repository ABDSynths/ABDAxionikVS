#pragma once

#include <array>
#include <cstddef>
#include <string>
#include <unordered_map>
#include <vector>

namespace abd::axionik::extended {

struct AxionikIdentity {
    std::string slug{"untitled"};
    std::string expandedName{"UNTITLED"};
    std::string modelName{"UNTITLED"};
    std::string engineMin{"expanded"};
    std::vector<std::string> requiredCaps{};
    int classicSlot{0};
};

struct AxionikSpectralFrame {
    std::vector<float> amps{};
    std::vector<float> offsets{};
    float f0Hz{220.0f};
    float formantShiftSt{0.0f};
    float weight{1.0f};
    float timeSec{0.0f};
    std::vector<float> phases{};
    std::vector<float> bandwidths{};
    std::vector<float> residualBandsDb{};
    std::vector<float> formantEnvelopeDb{};
    std::array<float, 4> spatialQuad{1.0f, 1.0f, 0.5f, 0.5f};
};

struct AxionikSpectralModel {
    size_t partialCount{64};
    size_t frameCount{1};
    float frameSpanHz{20000.0f};
    bool gridFixed{true};
    std::vector<AxionikSpectralFrame> frames{};
    std::vector<float> pitchTrackHz{};
    std::vector<float> formantProfileSt{};
    size_t barkBandCount{24};
};

struct AxionikHybridTransient {
    bool enabled{false};
    float durationMs{24.0f};
    float crossfadeMs{6.0f};
    float gainDb{0.0f};
    size_t onsetFrame{0};
    size_t spliceFrameIndex{0};
};

struct AxionikSurfaceModulationProfile {
    float modulationRateHz{0.0f};
    float modulationDepth{0.0f};
    float oddEvenModDepth{0.0f};
    float estimatedDetuneCents{0.0f};
};

struct AxionikSpectralSurfaceNode {
    std::string id{"node_0"};
    std::string sampleRef{};
    int rootKey{60};
    int lowKey{0};
    int highKey{127};
    int velocityCenter{100};
    int lowVel{1};
    int highVel{127};
    float measuredF0Hz{261.63f};
    float harmonicity{0.9f};
    float timbreCoherenceScore{1.0f};
    bool isTimbralOutlier{false};
    size_t attackPeakFrame{1};
    size_t sustainStartFrame{2};
    size_t sustainEndFrame{15};
    bool loopingOrbit{true};
    float hfDampingDbPerSec{3.0f};
    AxionikSurfaceModulationProfile modulation{};
    AxionikHybridTransient hybridTransient{};
    std::vector<AxionikSpectralFrame> frames{};
};

struct AxionikSurfaceTempoSync {
    bool enabled{false};
    float sourceBpm{120.0f};
    float targetBpm{120.0f};
    int barCount{1};
    std::array<int, 2> timeSignature{4, 4};
    std::string grooveMode{"free"};
};

struct AxionikUnifiedSpectralSurface {
    bool present{false};
    std::string topology{"melodic_surface"};
    std::string resolutionTier{"hd"};
    float pitchMonotonicityScore{1.0f};
    float adjacentFormantSimilarity{0.9f};
    size_t partialCount{64};
    size_t frameCount{16};
    size_t canonicalAttackPeakFrame{1};
    size_t canonicalSustainStartFrame{2};
    std::vector<float> globalBodyFormantDb{};
    AxionikSurfaceTempoSync tempoSync{};
    std::vector<AxionikSpectralSurfaceNode> nodes{};
};

struct AxionikDahdsr {
    float delay{0.0f};
    float attack{0.01f};
    float hold{0.0f};
    float decay{0.25f};
    float sustain{0.8f};
    float release{0.35f};
};

struct AxionikFilterBlock {
    std::string id{"main-filter"};
    std::string type{"legacy-neuron"};
    float cutoffHz{8000.0f};
    float resonance{0.15f};
    float keytrack{0.0f};
    bool bypass{false};
};

struct AxionikFxBlock {
    std::string id{"fx-0"};
    std::string type{"chorus-v2"};
    bool bypass{false};
    float mix{0.25f};
};

struct AxionikRegion {
    std::string id{"reg_0"};
    std::string sampleRef{};
    int lowKey{0};
    int highKey{127};
    int rootKey{60};
    int lowVel{1};
    int highVel{127};
    float detuneCents{0.0f};
    float volumeDb{0.0f};
    float pan{0.0f};
    float pitchKeytrack{100.0f};
    std::string trigger{"attack"};
    int keyFadeIn{0};
    int keyFadeOut{0};
    int velFadeIn{0};
    int velFadeOut{0};
    std::string fadeCurve{"equal-power"};
    std::string roundRobinGroup{};
    int roundRobinIndex{0};
    int muteGroup{0};
    std::string loopMode{"no_loop"};
    size_t loopStartFrame{0};
    size_t loopEndFrame{0};
    float loopCrossfadeMs{0.0f};
    int channels{2};
    float sampleRate{44100.0f};
    AxionikHybridTransient hybridTransient{};
    bool hasAmpEnvOverride{false};
    AxionikDahdsr ampEnvOverride{};
};

struct AxionikArticulation {
    AxionikDahdsr ampEnv{};
    std::vector<AxionikFilterBlock> filters{};
    std::vector<AxionikFxBlock> fxChain{};
    int polyphony{16};
    std::string voiceMode{"poly"};
    float glideTimeSec{0.0f};
};

struct AxionikResonatorShapers {
    float inharmonicityB{0.0f};
    float parity{0.0f};
    float entropyRoughness{0.0f};
    float spectralShiftHz{0.0f};
    float hfRollOffDbPerOct{-6.0f};
    float formantShiftSt{0.0f};
    float formantPreserve{0.85f};
    float residualMix{0.15f};
    float spatialSpread{0.5f};
};

struct AxionikResynatorV2 {
    std::string id{"r1"};
    int version{2};
    std::string model{"resonator-hd"};
    AxionikResonatorShapers shapers{};
    bool skippedByAdaptation{false};
};

struct AxionikExpandedModelDoc {
    std::string schemaVersion{"2.0.0"};
    AxionikIdentity identity{};
    AxionikSpectralModel spectral{};
    std::unordered_map<std::string, AxionikSpectralModel> spectralBySample{};
    AxionikUnifiedSpectralSurface unifiedSurface{};
    bool hasMorphSpace{false};
    int morphDims{0};
    bool hasLatentRef{false};
    std::vector<AxionikRegion> regions{};
    AxionikArticulation articulation{};
    std::vector<AxionikResynatorV2> resynators{};
    size_t aiStepCount{0};
    std::string classicFallbackModelName{"UNTITLED"};
};

} // namespace abd::axionik::extended
