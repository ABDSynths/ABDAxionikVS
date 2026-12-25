#pragma once

#include "PluginWrapper/IPluginEngine.h"
#include "PluginWrapper/SpscQueue.h"
#include "DSP/DspEngineFacade.h"
#include "DSP/FlatParamStore.h"

#include <cstdint>
#include <string>
#include <string_view>

namespace abd::axionik::Plugin
{

class ABDAxionikVSPluginAdapter final : public abd::plugin::IPluginEngine
{
public:
    ABDAxionikVSPluginAdapter();
    ~ABDAxionikVSPluginAdapter() override = default;

    // --- ISoundEngine ---
    void prepare(double sr, int maxBlockSize) noexcept override;
    void reset() noexcept override;

    const char* getEngineTypeId() const noexcept override { return "abdaxionikvs"; }
    const char* getEngineDisplayName() const noexcept override { return "ABDAxionikVS"; }
    bool supportsDrumMode() const noexcept override { return false; }

    const abd::engines::EngineControlInputDescriptor* getControlInputDescriptors(std::size_t& outCount) const noexcept override;
    void setControlInputs(const float*, std::size_t) noexcept override {}
    void clearControlInputs() noexcept override {}
    void setTransportContext(const abd::engines::EngineTransportContext&) noexcept override {}

    void noteOn(int midiNote, float velocity01, float accent01) noexcept override;
    void noteOff(int midiNote) noexcept override;
    void allNotesOff() noexcept override;
    void setSustainPedal(bool down) noexcept override;
    void handleRawMidi(const std::uint8_t* data, std::size_t size) noexcept override;
    bool renderBlock(float* outL, float* outR, int numSamples) noexcept override;

    // --- IPluginEngine ---
    std::size_t getParamCount() const noexcept override;
    const abd::plugin::ParamDescriptor* getParamDescriptors() const noexcept override;
    float getParamByIndex(std::uint32_t index) const noexcept override;
    void setParamByIndex(std::uint32_t index, float plainValue) noexcept override;
    bool setParamByKey(std::string_view key, float plainValue) noexcept override;
    bool getParamByKey(std::string_view key, float& outValue) const noexcept override;

    std::string serializeStateJson() const override;
    bool deserializeStateJson(std::string_view jsonText) override;

    std::string handleCustomBridgeCall(std::string_view method, std::string_view argsJson) override;
    std::string getTelemetryJson() const override;

private:
    std::string buildPresetLoadedJson(std::string_view name) const;

    abd::axionik::FlatParamStore store;
    abd::axionik::DspEngineFacade engine;
    abd::plugin::SpscQueue<abd::synth::MidiEvent, 1024> midiQueue;
    double sampleRate { 44100.0 };
    int blockSize { 512 };
};

} // namespace abd::axionik::Plugin
