// ============================================================================
// ABDAxionikVS — DspEngineFacadeLoaders.cpp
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
namespace {
[[nodiscard]] std::string readFileText(const std::filesystem::path& path) {
  std::ifstream ifs(path, std::ios::in | std::ios::binary);
  if (!ifs.is_open()) return {};
  std::ostringstream oss;
  oss << ifs.rdbuf();
  return oss.str();
}
} // namespace

bool DspEngineFacade::loadExpandedModelFromJson(
    int slot,
    std::string_view jsonText,
    extended::AxionikExpandedPreflightReport* outReport) {
  if (slot < 0 || slot > 1) return false;
  const size_t s = static_cast<size_t>(slot);

  extended::AxionikExpandedModelDoc parsedDoc;
  extended::AxionikExpandedPreflightReport report =
      extended::preflightExpandedModelForAxionik(jsonText, engineProfile_, &parsedDoc);
  lastExpandedReports_[s] = report;
  if (outReport != nullptr) {
    *outReport = report;
  }

  if (!report.ok) {
    // Bloqueo estricto: jamás cargar parcialmente en silencio cuando ok == false
    expandedSynths_[s].clearModel();
    return false;
  }

  extended::applyExpandedPreflightAdaptations(parsedDoc, engineProfile_);
  voicePool_.reset();
  expandedSynths_[s].prepare(sampleRate_, maxBlockSize_);
  expandedSynths_[s].loadModel(parsedDoc);
  blockRenderer_.reset();
  antiPopRemaining_ = antiPopTotalSamples_;
  return true;
}

bool DspEngineFacade::loadExpandedModelFromLegacyNmModelJson(
    int slot,
    std::string_view nmmodelJson,
    std::string_view extendedMapJson,
    extended::AxionikExpandedPreflightReport* outReport) {
  if (slot < 0 || slot > 1) return false;
  const size_t s = static_cast<size_t>(slot);

  extended::AxionikExpandedModelDoc fallbackDoc;
  if (!extended::parseLegacyNmModelV1Json(nmmodelJson, extendedMapJson, fallbackDoc)) {
    extended::AxionikExpandedPreflightReport errReport;
    errReport.ok = false;
    errReport.errors.push_back(
        "invalid-json: Fallback v1 model.nmmodel inválido o sin espectros utilizables.");
    lastExpandedReports_[s] = errReport;
    if (outReport != nullptr) *outReport = errReport;
    expandedSynths_[s].clearModel();
    return false;
  }

  // Serializar un sobre mínimo v2.0.0 para validar capacidades y targetMode con preflightExpandedModelForAxionik
  std::ostringstream minJson;
  minJson << "{\"schemaVersion\":\"2.0.0\","
          << "\"identity\":{\"slug\":\"legacy-nmmodel-v1\",\"expandedName\":\"" << fallbackDoc.identity.expandedName
          << "\",\"modelName\":\"" << fallbackDoc.identity.modelName
          << "\",\"engineMin\":\"expanded\",\"requiredCaps\":[]},"
          << "\"spectral\":{\"partialCount\":" << fallbackDoc.spectral.partialCount
          << ",\"frameCount\":" << fallbackDoc.spectral.frameCount
          << ",\"frames\":[{\"amps\":[0.5]}]},"
          << "\"regions\":[{\"id\":\"r0\",\"sampleRef\":\"s0\",\"lowKey\":0,\"highKey\":127,\"rootKey\":60,\"lowVel\":1,\"highVel\":127}],"
          << "\"articulation\":{\"ampEnv\":{\"delay\":0,\"attack\":0.01,\"hold\":0,\"decay\":0.1,\"sustain\":1,\"release\":0.1},\"filters\":[],\"fxChain\":[]},"
          << "\"resynators\":[{\"id\":\"r1\",\"version\":2,\"model\":\"resonator-hd\"}],"
          << "\"analysis\":{},\"classic\":{\"modelName\":\"FALLBACK\",\"mapScriptRef\":\"04_classic_enhanced/map.script\",\"scapeSphereRefs\":[]}}";

  extended::AxionikExpandedPreflightReport report =
      extended::preflightExpandedModelForAxionik(minJson.str(), engineProfile_, nullptr);
  report.usedLegacyNmModelFallback = true;
  report.warnings.push_back(
      "legacy-nmmodel-v1-fallback: Cargado desde respaldo espectral v1 (05_extended_model/model.nmmodel).");
  lastExpandedReports_[s] = report;
  if (outReport != nullptr) {
    *outReport = report;
  }

  if (!report.ok) {
    expandedSynths_[s].clearModel();
    return false;
  }

  extended::applyExpandedPreflightAdaptations(fallbackDoc, engineProfile_);
  voicePool_.reset();
  expandedSynths_[s].prepare(sampleRate_, maxBlockSize_);
  expandedSynths_[s].loadModel(fallbackDoc);
  blockRenderer_.reset();
  antiPopRemaining_ = antiPopTotalSamples_;
  return true;
}

bool DspEngineFacade::loadExpandedModelFolder(
    int slot,
    const std::filesystem::path& folderOrCapsulePath,
    extended::AxionikExpandedPreflightReport* outReport) {
  if (slot < 0 || slot > 1) return false;
  const size_t s = static_cast<size_t>(slot);

  // Aislamiento estricto: prohibido consumir 04_classic_enhanced/ como modelo extendido
  if (folderOrCapsulePath.filename() == "04_classic_enhanced") {
    extended::AxionikExpandedPreflightReport errReport;
    errReport.ok = false;
    errReport.errors.push_back(
        "layer-isolation-violation: 04_classic_enhanced es exclusivo de los modos classic/plus y no puede cargarse en el motor expanded.");
    lastExpandedReports_[s] = errReport;
    if (outReport != nullptr) *outReport = errReport;
    expandedSynths_[s].clearModel();
    return false;
  }

  // Si se pasa directamente el fichero JSON o .nmmodel
  if (std::filesystem::is_regular_file(folderOrCapsulePath)) {
    if (folderOrCapsulePath.filename() == "axionik-expanded.json") {
      return loadExpandedModelFromJson(slot, readFileText(folderOrCapsulePath), outReport);
    }
    if (folderOrCapsulePath.extension() == ".nmmodel") {
      const auto mapPath = folderOrCapsulePath.parent_path() / "extended_map.json";
      const std::string mapText = std::filesystem::exists(mapPath) ? readFileText(mapPath) : std::string{};
      return loadExpandedModelFromLegacyNmModelJson(slot, readFileText(folderOrCapsulePath), mapText, outReport);
    }
  }

  // Resolver subcarpeta 05_extended_model si folderOrCapsulePath es la raíz de una Time-Capsule
  const std::filesystem::path extDir =
      std::filesystem::exists(folderOrCapsulePath / "05_extended_model")
          ? (folderOrCapsulePath / "05_extended_model")
          : folderOrCapsulePath;

  // 1. Fuente primaria: 05_extended_model/axionik-expanded.json
  const std::filesystem::path primaryJsonPath = extDir / "axionik-expanded.json";
  if (std::filesystem::exists(primaryJsonPath)) {
    return loadExpandedModelFromJson(slot, readFileText(primaryJsonPath), outReport);
  }

  // 2. Respaldo espectral v1: 05_extended_model/model.nmmodel (+ extended_map.json)
  const std::filesystem::path fallbackNmPath = extDir / "model.nmmodel";
  if (std::filesystem::exists(fallbackNmPath)) {
    const std::filesystem::path mapPath = extDir / "extended_map.json";
    const std::string mapText = std::filesystem::exists(mapPath) ? readFileText(mapPath) : std::string{};
    return loadExpandedModelFromLegacyNmModelJson(slot, readFileText(fallbackNmPath), mapText, outReport);
  }

  extended::AxionikExpandedPreflightReport errReport;
  errReport.ok = false;
  errReport.errors.push_back(
      "not-expanded-model: No se encontró 05_extended_model/axionik-expanded.json ni 05_extended_model/model.nmmodel.");
  lastExpandedReports_[s] = errReport;
  if (outReport != nullptr) *outReport = errReport;
  expandedSynths_[s].clearModel();
  return false;
}

bool DspEngineFacade::loadModel(int slot,
                                const std::filesystem::path &modelFolder) {
  if (!bridge_ || slot < 0 || slot > 1)
    return false;

  const bool isExplicitExtendedDir =
      (modelFolder.filename() == "05_extended_model") ||
      (modelFolder.filename() == "axionik-expanded.json") ||
      (modelFolder.extension() == ".nmmodel") ||
      std::filesystem::exists(modelFolder / "axionik-expanded.json") ||
      std::filesystem::exists(modelFolder / "model.nmmodel");

  const bool hasCapsuleExtendedDir =
      std::filesystem::exists(modelFolder / "05_extended_model" / "axionik-expanded.json") ||
      std::filesystem::exists(modelFolder / "05_extended_model" / "model.nmmodel");

  const bool isExpandedMode =
      (engineProfile_.generation == "expanded" || engineProfile_.generation == "expanded-v1");

  if (isExplicitExtendedDir || (hasCapsuleExtendedDir && isExpandedMode)) {
    return loadExpandedModelFolder(slot, modelFolder, nullptr);
  }

  expandedSynths_[static_cast<size_t>(slot)].clearModel();
  voicePool_.reset();
  activeVoices_ = 0;

  // En modo classic / plus sobre una Time-Capsule, enrutar exclusivamente a 04_classic_enhanced o 02_legacy_original
  std::filesystem::path effectiveClassicFolder = modelFolder;
  if (!std::filesystem::exists(modelFolder / "Model.dat") &&
      !std::filesystem::exists(modelFolder / "model.dat")) {
    if (std::filesystem::exists(modelFolder / "04_classic_enhanced")) {
      effectiveClassicFolder = modelFolder / "04_classic_enhanced";
    } else if (std::filesystem::exists(modelFolder / "02_legacy_original")) {
      effectiveClassicFolder = modelFolder / "02_legacy_original";
    }
  }

  bool ok =
      bankAdapter_.loadModel(slot, effectiveClassicFolder, bridge_->getEngineState());
  if (ok) {
    if (slot == 0) {
      r1Parset_ = bankAdapter_.getModelParameterSet(0);
    } else if (slot == 1) {
      r2Parset_ = bankAdapter_.getModelParameterSet(1);
    }
    // Corrección Mac 1.56 (Stephan Bernsee): limpieza de estados y rampa
    // anti-pops de 2ms
    blockRenderer_.reset();
    antiPopRemaining_ = antiPopTotalSamples_;
  }
  return ok;
}

bool DspEngineFacade::loadModelBySlot(int slot, int modelIndex) {
  if (!bridge_) return false;
  if (slot >= 0 && slot < 2) expandedSynths_[static_cast<size_t>(slot)].clearModel();
  voicePool_.reset();
  activeVoices_ = 0;
  bool ok = bankAdapter_.loadModelBySlot(slot, modelIndex, bridge_->getEngineState());
  if (ok) {
    if (slot == 0) {
      currentPreset_.r1ModelIndex = modelIndex;
      r1Parset_ = bankAdapter_.getModelParameterSet(0);
    } else if (slot == 1) {
      currentPreset_.r2ModelIndex = modelIndex;
      r2Parset_ = bankAdapter_.getModelParameterSet(1);
    }
    blockRenderer_.reset();
    antiPopRemaining_ = antiPopTotalSamples_;
  }
  return ok;
}

bool DspEngineFacade::loadExpandedModelBySlug(
    int slot, const std::string& slug, extended::AxionikExpandedPreflightReport* outReport) {
  auto folder = bankAdapter_.resolveAxionikModelFolder(slug);
  if (folder.empty()) return false;
  return loadExpandedModelFolder(slot, folder, outReport);
}

bool DspEngineFacade::hasExpandedModelLoaded(int slot) const noexcept {
  return slot >= 0 && slot <= 1 && expandedSynths_[static_cast<size_t>(slot)].hasLoadedModel();
}

const extended::AxionikExpandedModelDoc* DspEngineFacade::getExpandedModelDoc(int slot) const noexcept {
  if (slot < 0 || slot > 1 || !expandedSynths_[static_cast<size_t>(slot)].hasLoadedModel()) return nullptr;
  return &expandedSynths_[static_cast<size_t>(slot)].getLoadedModel();
}

extended::AxionikResonatorShapers DspEngineFacade::getActiveResonatorShapers(int slot) const noexcept {
  if (slot < 0 || slot > 1 || !expandedSynths_[static_cast<size_t>(slot)].hasLoadedModel()) {
    return extended::AxionikResonatorShapers{};
  }
  return expandedSynths_[static_cast<size_t>(slot)].getActiveShapers();
}

bool DspEngineFacade::setActiveResonatorShapers(
    int slot, const extended::AxionikResonatorShapers& shapers) noexcept {
  if (slot < 0 || slot > 1 || !expandedSynths_[static_cast<size_t>(slot)].hasLoadedModel()) return false;
  return expandedSynths_[static_cast<size_t>(slot)].setActiveShapers(shapers);
}

int DspEngineFacade::getExpandedVoiceRegionIndex(int slot, size_t voiceIdx) const noexcept {
  if (slot < 0 || slot > 1) return -1;
  return expandedSynths_[static_cast<size_t>(slot)].getVoiceRegionIndex(voiceIdx);
}

bool DspEngineFacade::isExpandedVoiceReleasing(int slot, size_t voiceIdx) const noexcept {
  if (slot < 0 || slot > 1) return false;
  return expandedSynths_[static_cast<size_t>(slot)].isVoiceReleasing(voiceIdx);
}

} // namespace abd::axionik
