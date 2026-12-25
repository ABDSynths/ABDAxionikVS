// ============================================================================
// ABDAxionikVS — NeuronBankAdapter.h
// Adaptador de modelos y bancos hacia las tablas del motor de audio (FUN_100440d0)
// Orquesta los dos resonadores (R1 = slot 0, R2 = slot 1) y sus 128 zonas MIDI
// ============================================================================

#pragma once

#include <cstdint>
#include <filesystem>
#include <memory>
#include <sstream>
#include <string>
#include <unordered_map>
#include "NeuronModel.h"
#include "State/NeuronSound.h"
#include "State/SndDatStore.h"
#include "Translator.h"

namespace abd::axionik {

class NeuronBankAdapter {
public:
    NeuronBankAdapter();

    /// Busca automáticamente la carpeta AxionikDB (modelos Resynator v2 / Time-Capsules)
    std::filesystem::path discoverAxionikDbPath();
    void setAxionikDbPath(const std::filesystem::path& path);

    [[nodiscard]] const std::filesystem::path& getAxionikDbPath() const noexcept {
        return cachedAxionikDbPath_;
    }

    /// Resuelve la carpeta de un modelo de AxionikDB por su slug (búsqueda directa y recursiva)
    [[nodiscard]] std::filesystem::path resolveAxionikModelFolder(const std::string& slug);

    /// Busca automáticamente la carpeta NeuronDB en rutas estándar y locales
    std::filesystem::path discoverNeuronDbPath();

    /// Permite asignar o sobrescribir la ruta de la librería NeuronDB
    void setNeuronDbPath(const std::filesystem::path& path);

    [[nodiscard]] const std::filesystem::path& getNeuronDbPath() const noexcept {
        return cachedNeuronDbPath_;
    }

    static std::string escapeJson(const std::string& in);

    /// Escanea los directorios Models/ y Sounds/ de NeuronDB y devuelve un JSON para WebUI
    std::string scanCatalogJson();

    /// Carga un modelo por número de slot (000..511) buscando en la librería NeuronDB (con fallback sintético en WASM/sin disco)
    bool loadModelBySlot(int resynatorSlot, int modelSlotNumber, uint32_t* engineState);

    /// Genera e instala un modelo neuronal sintético en memoria (usado en WASM o cuando no existe NeuronDB en disco)
    bool loadEmbeddedSyntheticModel(int slot, int modelSlotNumber, uint32_t* engineState);

    /// Carga un preset de sonido (.sound) por número de slot (000..999)
    bool loadPresetBySlot(int presetSlotNumber, SoundPreset& outPreset);

    /// Genera un preset sintético con datos diferenciados para WASM / sin disco
    bool loadEmbeddedSyntheticPreset(int presetSlotNumber, SoundPreset& outPreset);

    /// Inicializa el estado del motor con el preset 000 InitSound y el modelo 511 (sinew)
    void initDefaultModelsAndPresets(uint32_t* engineState, SndDatStore& store);

    /// Carga un modelo en el resonador R1 (slot 0) o R2 (slot 1)
    bool loadModel(int slot, const std::filesystem::path& modelFolder, uint32_t* engineState);

    /// Retorna el algoritmo Parset (0..9) del modelo cargado en R1 (slot 0) o R2 (slot 1)
    [[nodiscard]] int getModelParameterSet(int slot) const noexcept {
        if (slot == 0 && r1Model_) return r1Model_->getParameterSet();
        if (slot == 1 && r2Model_) return r2Model_->getParameterSet();
        return 0;
    }

    /// Vuelca las 128 entradas de zona de un modelo sobre la tabla del motor (FUN_100440d0)
    void applyModelToEngine(int slot, const NeuronModel& model, uint32_t* engineState);

    /// Implementación directa de FUN_100440d0 (escritura de los 40 bytes de la tecla)
    static void writeEngineZoneEntry(
        uint32_t* engineState,
        int slot,
        int key,
        int rootKey,
        uintptr_t scapeLo,
        uintptr_t scapeHi,
        uintptr_t sphereLo,
        uintptr_t sphereHi,
        int detune,
        uint32_t volumeGainRawBits
    );

    [[nodiscard]] const NeuronModel* getModel(int slot) const noexcept {
        return (slot == 0) ? r1Model_.get() : r2Model_.get();
    }

    [[nodiscard]] const ModelZoneRecord& getZone(int slot, uint8_t key) const noexcept;

private:
    static std::string extractSimpleJsonField(const std::string& json, const std::string& key);
    static int extractSimpleJsonIntField(const std::string& json, const std::string& key, int fallback);
    void appendAxionikModelsJson(std::ostringstream& ss);

    std::filesystem::path cachedNeuronDbPath_;
    std::filesystem::path cachedAxionikDbPath_;
    std::unordered_map<std::string, std::filesystem::path> axionikCanonicalIndex_;
    bool axionikCanonicalIndexBuilt_{false};
    std::unique_ptr<NeuronModel> r1Model_;
    std::unique_ptr<NeuronModel> r2Model_;
};

} // namespace abd::axionik
