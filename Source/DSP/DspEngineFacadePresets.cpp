// ============================================================================
// ABDAxionikVS — DspEngineFacadePresets.cpp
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
bool DspEngineFacade::setEngineMode(std::string_view modeStr) noexcept {
  // Regla de variantes: solo la compilación más alta (AXIONIK_TARGET_MODEL == 2, expanded)
  // puede bajar en caliente a plus o classic; las compilaciones classic o plus quedan fijas.
#if AXIONIK_TARGET_MODEL == 0 || ABDAXIONIKVS_FX_PROFILE == 0
  if (modeStr != "classic") return false;
#elif AXIONIK_TARGET_MODEL == 1
  if (modeStr != "plus" && modeStr != "classic-enhanced") return false;
#elif ABDAXIONIKVS_FX_PROFILE == 1
  if (modeStr != "plus" && modeStr != "classic-enhanced" && modeStr != "classic") return false;
#endif

  if (modeStr == "classic") {
    engineProfile_ = extended::AxionikEngineCapabilityProfile::makeClassic();
    expandedSynths_[0].clearModel();
    expandedSynths_[1].clearModel();
    voicePool_.setUsePlusFilter(false);
    blockRenderer_.setUsePlusRack(false);
    blockRenderer_.setUseExpandedRack(false);
    voicePool_.reset();
    blockRenderer_.reset();
    antiPopRemaining_ = antiPopTotalSamples_;
    return true;
  }
  if (modeStr == "plus" || modeStr == "classic-enhanced") {
    engineProfile_ = extended::AxionikEngineCapabilityProfile::makePlus();
    expandedSynths_[0].clearModel();
    expandedSynths_[1].clearModel();
    voicePool_.setUsePlusFilter(true);
    blockRenderer_.setUsePlusRack(true);
    blockRenderer_.setUseExpandedRack(false);
    voicePool_.reset();
    blockRenderer_.reset();
    antiPopRemaining_ = antiPopTotalSamples_;
    return true;
  }
  if (modeStr == "expanded" || modeStr == "extended" || modeStr == "expanded-v1") {
    engineProfile_ = extended::AxionikEngineCapabilityProfile::makeExpanded(
        engineProfile_.spatialOutputMode);
    voicePool_.setUsePlusFilter(false);
    blockRenderer_.setUsePlusRack(false);
    blockRenderer_.setUseExpandedRack(true);
    voicePool_.reset();
    blockRenderer_.reset();
    antiPopRemaining_ = antiPopTotalSamples_;
    return true;
  }
  return false;
}

bool DspEngineFacade::loadPreset(const std::filesystem::path &soundFolder) {
  SoundPreset preset;
  if (!NeuronSound::loadSoundFolder(soundFolder, preset)) {
    return false;
  }
  return applyPreset(preset);
}

bool DspEngineFacade::loadPresetFromScript(const std::string &scriptText) {
  SoundPreset preset;
  if (!NeuronSound::parseSoundScript(scriptText, preset)) {
    return false;
  }
  return applyPreset(preset);
}

bool DspEngineFacade::applyPreset(const SoundPreset &preset) {
  // Silenciar voces activas ANTES de reemplazar modelos en bankAdapter_ (evita
  // punteros colgantes en NeuronVoice)
  voicePool_.reset();
  activeVoices_ = 0;
  currentPreset_ = preset;
  // 1. Cargar los 445 parámetros en el almacén de configuración
  // En presets v1 (SoundVersionMajor < 2), FUN_10013ea0 resta 64.0 a
  // BlenderAmount [262] sin recorte posterior
  for (size_t i = 0; i < kNumTotalParameters; ++i) {
    if (i == ParamIdx::BlenderAmount && preset.versionMajor < 2) {
      store_.setRawValueUnclamped(static_cast<uint32_t>(i), preset.values[i],
                                  false);
    } else {
      store_.setRawValue(static_cast<uint32_t>(i), preset.values[i], false);
    }
  }
  // 2. Disparar observadores y actualizar el motor
  store_.notifyAll();

  // 3. Cargar trayectorias vectoriales de joysticks si existen en el preset
  stickPlayer_.loadEvents(preset.stickEvents);

  // 4. Cargar los modelos vinculados en R1 y R2 si existen en la librería
  if (bridge_) {
    if (preset.r1ModelIndex >= 0) {
      expandedSynths_[0].clearModel();
      bankAdapter_.loadModelBySlot(0, preset.r1ModelIndex,
                                   bridge_->getEngineState());
      r1Parset_ = bankAdapter_.getModelParameterSet(0);
    }
    if (preset.r2ModelIndex >= 0) {
      expandedSynths_[1].clearModel();
      bankAdapter_.loadModelBySlot(1, preset.r2ModelIndex,
                                   bridge_->getEngineState());
      r2Parset_ = bankAdapter_.getModelParameterSet(1);
    }
  }

  // 5. Sincronizar estado de voces inmediatamente (envolventes, niveles y
  // switches del preset)
  const float *p = bridge_ ? bridge_->getEffectiveSlots() : nullptr;
  float globalLfoSignal = updateModulationAndPitch(p, 0);
  updateResynatorLayers(p, globalLfoSignal);
  updateExpandedResynators(p);
  updateEnvelopes(p);

  // 6. Recentrar Pitch Bend, limpiar colas circulares (Mac 1.56) y activar
  // rampa anti-pops de 2ms
  pitchBendWheel_ = 0.0f;
  voicePool_.updatePitchBendFactor(1.0f);
  blockRenderer_.reset();
  antiPopRemaining_ = antiPopTotalSamples_;
  return true;
}

bool DspEngineFacade::loadPresetBySlot(int slot) {
  SoundPreset preset;
  if (!bankAdapter_.loadPresetBySlot(slot, preset)) return false;
  return applyPreset(preset);
}

} // namespace abd::axionik
