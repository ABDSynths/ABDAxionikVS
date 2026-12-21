/**
 * @file axionikUnifiedBankModal.ts
 * @brief Función openAxionikUnifiedBankModal: monta UnifiedBankModal con scopeModels
 *        de la familia Hartmann Neuron y metadatos reales de hartmann_neuron.json.
 * Strictly < 200 lines.
 */

import { openWorkspaceBackupModal, UnifiedBankModal } from '@abdsynths/shared/components/BankManager/index.js';
import { createWorkspaceStorageDriver } from '@abdsynths/shared/utils/BanksStorage/index.js';
import { createWorkspaceBackup, inspectBackupRestorePlan, applyWorkspaceBackup } from '@abdsynths/bank-manager-workspace';
import { createAxionikWorkspaceDriver } from './axionikWorkspaceDriver.js';

const HARTMANN_NEURON_MODEL_IDS = ['hartmann_neuron'];
const HARTMANN_NEURON_MODEL_NAMES = ['Hartmann Neuron / NeuronVS'];

export function openAxionikUnifiedBankModal({ modelId = 'hartmann_neuron', locale = 'es', onClose } = {}) {
  const storageDriver = createWorkspaceStorageDriver({});
  const wsDriver = createAxionikWorkspaceDriver({ driver: storageDriver });
  const modelCatalog = HARTMANN_NEURON_MODEL_IDS.map((mid, i) => ({
    modelId: mid,
    modelName: HARTMANN_NEURON_MODEL_NAMES[i],
    brand: 'Hartmann',
  }));

  const modal = new UnifiedBankModal({
    modelId,
    locale,
    badge: 'AXIONIK',
    title: 'ABDAxionikVS — BANK MANAGER',
    size: 'xl',
    mode: 'modal',
    closedby: 'any',
    closeLabel: locale === 'es' ? 'Cerrar' : 'Close',
    scopeModels: HARTMANN_NEURON_MODEL_IDS,
    modelCatalog,
    banks: [],
    onLoadSlot: () => false,
    onLoadBank: () => false,
    onOpenBackup: () => openWorkspaceBackupModal({
      banks: [],
      scopeModels: HARTMANN_NEURON_MODEL_IDS,
      models: modelCatalog,
      locale,
      onCreateBackup: ({ selectedModels }) => createWorkspaceBackup({ driver: storageDriver, scopeModels: HARTMANN_NEURON_MODEL_IDS, selectedModels }),
      onInspectBackupPlan: (backupBytes) => inspectBackupRestorePlan({ driver: storageDriver, backupBytes, scopeModels: HARTMANN_NEURON_MODEL_IDS }),
      onApplyBackup: ({ backupBytes, selectedRelPaths, conflictStrategy }) => applyWorkspaceBackup({ driver: storageDriver, backupBytes, selectedRelPaths, conflictStrategy, scopeModels: HARTMANN_NEURON_MODEL_IDS }),
      onRestored: async () => {
        const b = await wsDriver.listBanks(HARTMANN_NEURON_MODEL_IDS);
        modal.setWorkspaceData({ banks: b });
      },
    }),
    onClose: () => { onClose?.(); },
  });

  wsDriver.listBanks(HARTMANN_NEURON_MODEL_IDS).then((b) => modal.setWorkspaceData({ banks: b })).catch(() => modal.setWorkspaceData({ banks: [] }));

  modal.open();

  return {
    modal,
    close: () => modal.close(),
  };
}
