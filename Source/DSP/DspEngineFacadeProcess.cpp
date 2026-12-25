// ============================================================================
// ABDAxionikVS — DspEngineFacadeProcess.cpp
// ============================================================================

#include "DspEngineFacade.h"
#include "AxionikParamIndices.h"
#include "Generated/MidiMapping.gen.h"
#include "NeuronTranslatorCurves.h"
#include <algorithm>
#include <chrono>
#include <cmath>
#include <fstream>
#include <sstream>

namespace abd::axionik {
void DspEngineFacade::applyAntiPop(float *leftChannel, float *rightChannel,
                                   size_t numSamples) {
  if (antiPopRemaining_ == 0 || leftChannel == nullptr)
    return;

  size_t fadeSamples = std::min(numSamples, antiPopRemaining_);
  for (size_t i = 0; i < fadeSamples; ++i) {
    float gain = 1.0f - (static_cast<float>(antiPopRemaining_) /
                         static_cast<float>(antiPopTotalSamples_));
    leftChannel[i] *= gain;
    if (rightChannel != nullptr && rightChannel != leftChannel) {
      rightChannel[i] *= gain;
    }
    --antiPopRemaining_;
  }
}

void DspEngineFacade::updatePeaksAndTelemetry(const float *leftChannel,
                                              const float *rightChannel,
                                              size_t numSamples,
                                              float instantLoad) {
  float maxL = 0.0f;
  float maxR = 0.0f;
  for (size_t i = 0; i < numSamples; ++i) {
    float al = std::abs(leftChannel[i]);
    if (al > maxL)
      maxL = al;
    if (rightChannel != nullptr) {
      float ar = std::abs(rightChannel[i]);
      if (ar > maxR)
        maxR = ar;
    }
  }
  peakL_ = maxL;
  peakR_ = (rightChannel != nullptr) ? maxR : maxL;
  activeVoices_ = voicePool_.getActiveVoiceCount() +
                  expandedSynths_[0].getActiveVoiceCount() +
                  expandedSynths_[1].getActiveVoiceCount();

  // Real measured CPU load smoothed with 1-pole IIR filter
  cpuUsage_ = cpuUsage_ * 0.9f + instantLoad * 0.1f;
}

void DspEngineFacade::process(float *leftChannel, float *rightChannel,
                              size_t numSamples) {
  if (leftChannel == nullptr || numSamples == 0)
    return;

#ifndef __EMSCRIPTEN__
  auto startTime = std::chrono::steady_clock::now();
#endif

  // 1. Process recorded vector stick automation
  processVectorSticks(numSamples);

  // 2. Fetch parameters (dual-path precedence: bridge effective slots > store)
  const float *p = bridge_ ? bridge_->getEffectiveSlots() : nullptr;

  // 3. Modulation & Pitch
  float globalLfoSignal = updateModulationAndPitch(p, numSamples);

  // 4. Resynator Layers & Envelopes
  updateResynatorLayers(p, globalLfoSignal);
  updateExpandedResynators(p);
  updateEnvelopes(p);

  // 5. Silver Rack & Master FX routing
  auto renderParams = updateSilverAndMasterFx(p, globalLfoSignal);

  // 6. Block render (classic voicePool + Fase B Expanded Synthesizers injected before Blender/Slicer/Silver/MasterFX)
  blockRenderer_.process(leftChannel, rightChannel, numSamples, voicePool_,
                         renderParams.blenderNorm, renderParams.blenderType,
                         renderParams.slicerType, renderParams.slicerDepth,
                         renderParams.slicerRateHz, renderParams.slicerWave,
                         renderParams.filterType, renderParams.cutoffHz,
                         renderParams.resonance, renderParams.filterEnvDepth,
                         renderParams.filterKeyTrack,
                         renderParams.filterVelDepth, masterVolume_);

  // 7. Sample-accurate anti-pop fade
  applyAntiPop(leftChannel, rightChannel, numSamples);

  // AXVS.2: Inyector de tono diagnóstico 440 Hz
  auto diagPoint = diagTonePoint_.load(std::memory_order_relaxed);
  if (diagPoint != DiagnosticTonePoint::Disabled) {
    float f = diagToneFreq_.load(std::memory_order_relaxed);
    float lvl = diagToneLevel_.load(std::memory_order_relaxed);
    constexpr auto kDiagTwoPi = static_cast<abd::synth::PhaseReal>(2.0 * 3.14159265358979323846);
    auto phaseInc = static_cast<abd::synth::PhaseReal>(
        (2.0 * 3.14159265358979323846 * static_cast<double>(f)) / static_cast<double>(sampleRate_));
    for (size_t i = 0; i < numSamples; ++i) {
      float s = static_cast<float>(std::sin(diagTonePhase_)) * lvl;
      diagTonePhase_ += phaseInc;
      if (diagTonePhase_ >= kDiagTwoPi) {
        diagTonePhase_ -= kDiagTwoPi;
      }
      if (diagPoint == DiagnosticTonePoint::PostMaster) {
        leftChannel[i] = s;
        if (rightChannel) rightChannel[i] = s;
      } else {
        leftChannel[i] += s;
        if (rightChannel) rightChannel[i] += s;
      }
    }
  }

#ifndef ABDAXIONIKVS_DISABLE_SCOPE
  // AXVS.3: Derivador ScopeTap para osciloscopio
  if (scopeTapMaster_.isActive()) {
    scopeTapMaster_.writeStereo(leftChannel, rightChannel, numSamples);
  }
#endif

  // 8. Performance telemetry
#ifndef __EMSCRIPTEN__
  auto endTime = std::chrono::steady_clock::now();
  float elapsedSec = std::chrono::duration<float>(endTime - startTime).count();
  float blockSec =
      static_cast<float>(numSamples) / static_cast<float>(sampleRate_);
  float instantLoad = (blockSec > 0.0f) ? (elapsedSec / blockSec) : 0.0f;
#else
  float instantLoad = static_cast<float>(voicePool_.getActiveVoiceCount()) * 0.015f;
#endif

  updatePeaksAndTelemetry(leftChannel, rightChannel, numSamples, instantLoad);
}

void DspEngineFacade::setDiagnosticTone(int point, float freqHz, float level) noexcept {
  diagTonePoint_.store(static_cast<DiagnosticTonePoint>(point), std::memory_order_relaxed);
  diagToneFreq_.store(freqHz, std::memory_order_relaxed);
  diagToneLevel_.store(level, std::memory_order_relaxed);
}

int DspEngineFacade::getDiagnosticTonePoint() const noexcept {
  return static_cast<int>(diagTonePoint_.load(std::memory_order_relaxed));
}

Telemetry DspEngineFacade::getTelemetry() const noexcept {
  Telemetry t;
  t.cpuUsage = cpuUsage_;
  t.activeVoices = activeVoices_;
  t.peakL = peakL_;
  t.peakR = peakR_;
  return t;
}

void DspEngineFacade::bindFlatParamStore(FlatParamStore* store, bool syncImmediately) {
  boundFlatStore_ = store;
  if (boundFlatStore_ != nullptr) {
    if (syncImmediately) {
      boundFlatStore_->applyTo(store_, true);
    }
    for (uint32_t i = 0; i < kNumTotalParameters; ++i) {
      flatStoreLastApplied_[i] = boundFlatStore_->getRaw(i);
    }
  }
}

void DspEngineFacade::processBlock(abd::synth::AudioBlockView audio,
                                   const abd::synth::MidiEvent* midiEvents,
                                   int numMidiEvents) {
  if (boundFlatStore_ != nullptr) {
    boundFlatStore_->syncChangedTo(store_, flatStoreLastApplied_);
  }

  const int totalSamples = audio.getNumSamples();
  float* left = audio.getWritePointer(0);
  if (totalSamples <= 0 || left == nullptr) {
    return;
  }
  float* right = (audio.getNumChannels() > 1) ? audio.getWritePointer(1) : nullptr;

  auto dispatchMidi = [this](const abd::synth::MidiEvent& ev) {
    if (ev.isNoteOn()) {
      noteOn(static_cast<uint8_t>(ev.getNoteNumber()), ev.getFloatVelocity());
    } else if (ev.isNoteOff()) {
      noteOff(static_cast<uint8_t>(ev.getNoteNumber()));
    } else if (ev.isAllNotesOff() || ev.isAllSoundOff()) {
      allNotesOff();
    } else if (ev.isPitchWheel()) {
      const int val14 = ev.getPitchWheelValue();
      setPitchBend(static_cast<float>(val14 - 8192) / 8192.0f);
    } else if (ev.isChannelPressure()) {
      setModulationSource(0, static_cast<float>(ev.getChannelPressureValue()) / 127.0f);
    } else if (ev.isController()) {
      const int ccNum = ev.getControllerNumber();
      const float ccNorm = static_cast<float>(ev.getControllerValue()) / 127.0f;
      if (ccNum == kMidiCCModulation) {
        setModulationSource(1, ccNorm);
      } else if (ccNum == kMidiCCBreath) {
        setModulationSource(2, ccNorm);
      } else if (ccNum == kMidiCCCO3) {
        setModulationSource(3, ccNorm);
      } else if (ccNum == kMidiCCFoot) {
        setModulationSource(4, ccNorm);
      } else if (ccNum == 64) {
        setSustainPedal(ccNorm >= 0.5f);
      } else if (ccNum == 67) {
        handleFootSwitch(ccNorm >= 0.5f);
      } else if (ccNum == kMidiCCExpression) {
        setModulationSource(5, ccNorm);
      } else if (ccNum == kMidiCCR1ScapeX) {
        setParamNormalized(52, ccNorm);
      } else if (ccNum == kMidiCCR1ScapeY) {
        setParamNormalized(53, ccNorm);
      } else if (ccNum == kMidiCCR1SphereX) {
        setParamNormalized(42, ccNorm);
      } else if (ccNum == kMidiCCR1SphereY) {
        setParamNormalized(43, ccNorm);
      } else if (ccNum == kMidiCCR2ScapeX) {
        setParamNormalized(132, ccNorm);
      } else if (ccNum == kMidiCCR2ScapeY) {
        setParamNormalized(133, ccNorm);
      } else if (ccNum == kMidiCCR2SphereX) {
        setParamNormalized(122, ccNorm);
      } else if (ccNum == kMidiCCR2SphereY) {
        setParamNormalized(123, ccNorm);
      } else if (ccNum == kMidiCCBlender) {
        setParamNormalized(262, ccNorm);
      } else if (ccNum == kMidiCCFilterReso) {
        setParamNormalized(275, ccNorm);
      } else if (ccNum == kMidiCCFilterCutoff) {
        setParamNormalized(274, ccNorm);
      }
    }
  };

  int cursor = 0;
  if (midiEvents != nullptr && numMidiEvents > 0) {
    for (int i = 0; i < numMidiEvents; ++i) {
      const auto& ev = midiEvents[i];
      const int evPos = std::clamp(ev.samplePosition, cursor, totalSamples);
      if (evPos > cursor) {
        process(left + cursor, right ? (right + cursor) : (left + cursor),
                static_cast<size_t>(evPos - cursor));
        cursor = evPos;
      }
      dispatchMidi(ev);
    }
  }

  if (cursor < totalSamples) {
    process(left + cursor, right ? (right + cursor) : (left + cursor),
            static_cast<size_t>(totalSamples - cursor));
  }
}

} // namespace abd::axionik
