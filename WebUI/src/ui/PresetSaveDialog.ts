/**
 * ABDAxionikVS — PresetSaveDialog.ts
 * Canonical WebFrame createModalDialog for naming & categorizing presets (.axpreset).
 * Strictly < 190 lines.
 */

import { createModalDialog, type ModalDialogInstance } from '@abdsynths/shared/components';
import {
  CATEGORY_32_PALETTE,
  STANDARD_CATEGORY_NAMES,
  getCategoryColorSlot,
  setCategoryColorSlot,
} from './presetCategories.js';

const MAX_PRESET_NAME_LENGTH = 64;

export interface PresetSaveDialogOptions {
  currentPresetName: string;
  defaultCategory?: string;
  existingCategories?: string[];
  onSave: (name: string, category: string, author: string, colorSlot?: number, embedModel?: boolean) => void;
  isExtendedMode?: boolean;
  onCancel?: () => void;
}

export class PresetSaveDialog {
  private shell: ModalDialogInstance | null = null;
  private options: PresetSaveDialogOptions;
  private selectedColorSlot = 0;

  constructor(options: PresetSaveDialogOptions) {
    this.options = options;
  }

  public open(): void {
    if (this.shell) return;

    let defaultName = this.options.currentPresetName.trim().replace(/^\d{3}\s+/, '');
    if (!defaultName.toLowerCase().endsWith('copy')) defaultName = `${defaultName} Copy`;
    defaultName = defaultName.slice(0, MAX_PRESET_NAME_LENGTH);

    const catSet = new Set<string>(STANDARD_CATEGORY_NAMES);
    this.options.existingCategories?.forEach((c) => {
      if (c && c !== 'all' && c !== 'All') catSet.add(c);
    });

    const initialCategory = this.options.defaultCategory || 'General';
    this.selectedColorSlot = getCategoryColorSlot(initialCategory);

    this.shell = createModalDialog({
      id: 'axionik-preset-save-dialog',
      badge: 'PRESET',
      title: 'SAVE PRESET (.AXPRESET)',
      subtitle: 'Name, Category & Color Slot',
      className: 'axionik-preset-save-dialog',
      width: 'min(440px, 94vw)',
      modal: true,
      backdropClose: true,
      closeOnEsc: true,
      closeLabel: 'Cancel (Esc)',
      onClose: () => {
        const s = this.shell;
        this.shell = null;
        s?.destroy();
        this.options.onCancel?.();
      },
    });

    const colorSwatchesHtml = CATEGORY_32_PALETTE.map((slotDef) => {
      const isSel = slotDef.slot === this.selectedColorSlot;
      return `<button type="button" class="preset-color-swatch ${isSel ? 'is-active' : ''}" data-color-slot="${slotDef.slot}" title="${slotDef.slot}: ${slotDef.name}" style="width:20px;height:20px;border-radius:4px;border:${isSel ? '2px solid var(--color-text-main)' : '1px solid var(--color-panel-border)'};background:${slotDef.hex};cursor:pointer;padding:0;transform:${isSel ? 'scale(1.15)' : 'scale(1)'};transition:transform 0.15s ease;"></button>`;
    }).join('');

    const categoryOptionsHtml = [
      ...Array.from(catSet).map((cat) => `<option value="${cat}" ${cat === initialCategory ? 'selected' : ''}>${cat}</option>`),
      '<option value="__custom__">- Custom (Nueva Categoría) -</option>',
    ].join('');

    this.shell.body.innerHTML = `
      <div class="ax-save-body" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-direction:column;gap:4px;">
          <label style="font-size:11px;color:var(--color-text-dim);">Preset Name</label>
          <input type="text" id="preset-name-input" maxlength="${MAX_PRESET_NAME_LENGTH}" value="${defaultName.replace(/"/g, '&quot;')}" style="background:var(--color-panel-surface);border:1px solid var(--color-panel-border);color:var(--color-text-main);padding:6px 10px;border-radius:4px;font-size:12px;outline:none;" />
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <label style="font-size:11px;color:var(--color-text-dim);">Category</label>
          <select id="preset-category-select" style="background:var(--color-panel-surface);border:1px solid var(--color-panel-border);color:var(--color-text-main);padding:6px 10px;border-radius:4px;font-size:12px;outline:none;cursor:pointer;">${categoryOptionsHtml}</select>
          <input type="text" id="preset-category-custom-input" placeholder="Nombre de nueva categoría..." style="display:none;margin-top:4px;background:var(--color-panel-surface);border:1px solid var(--color-accent);color:var(--color-text-main);padding:6px 10px;border-radius:4px;font-size:12px;outline:none;" />
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label style="font-size:11px;color:var(--color-text-dim);">Category Color (32 slots)</label>
            <span id="preset-color-label" style="font-size:10px;color:${CATEGORY_32_PALETTE[this.selectedColorSlot]?.hex || 'var(--color-accent)'};font-weight:700;">${CATEGORY_32_PALETTE[this.selectedColorSlot]?.name || ''}</span>
          </div>
          <div id="preset-color-palette" style="display:grid;grid-template-columns:repeat(16,1fr);gap:4px;padding:6px;background:var(--color-panel-surface);border-radius:4px;border:1px solid var(--color-panel-border-dim);">${colorSwatchesHtml}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <label style="font-size:11px;color:var(--color-text-dim);">Author</label>
          <input type="text" id="preset-author-input" value="User" style="background:var(--color-panel-surface);border:1px solid var(--color-panel-border);color:var(--color-text-main);padding:6px 10px;border-radius:4px;font-size:12px;outline:none;" />
        </div>
        <label for="preset-embed-models" style="display:flex;align-items:center;gap:8px;font-size:11px;cursor:pointer;user-select:none;color:var(--color-text-main);">
          <input type="checkbox" id="preset-embed-models" style="cursor:pointer;accent-color:var(--color-accent);" />
          <span>Embeber modelos v2 (Preset autosuficiente para compartir / ABDNeuModMkr)</span>
        </label>
        <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid var(--color-panel-border-dim);">
          <button type="button" class="btn btn-sm btn-outline btn-cancel-modal">Cancel</button>
          <button type="button" class="btn btn-sm btn-primary btn-confirm-save">Save &amp; Export</button>
        </div>
      </div>`;

    this.bindEvents();
    this.shell.open();
    const nameInput = this.shell.body.querySelector<HTMLInputElement>('#preset-name-input');
    setTimeout(() => { nameInput?.focus(); nameInput?.select(); }, 30);
  }

  private bindEvents(): void {
    const body = this.shell?.body;
    if (!body) return;
    const nameInput = body.querySelector<HTMLInputElement>('#preset-name-input');
    const catSelect = body.querySelector<HTMLSelectElement>('#preset-category-select');
    const catCustomInput = body.querySelector<HTMLInputElement>('#preset-category-custom-input');
    const authorInput = body.querySelector<HTMLInputElement>('#preset-author-input');
    const colorLabel = body.querySelector<HTMLElement>('#preset-color-label');
    const colorPalette = body.querySelector<HTMLElement>('#preset-color-palette');

    const updateColorSelection = (slot: number) => {
      this.selectedColorSlot = slot;
      const def = CATEGORY_32_PALETTE[slot];
      if (colorLabel && def) { colorLabel.textContent = `${slot}: ${def.name}`; colorLabel.style.color = def.hex; }
      colorPalette?.querySelectorAll<HTMLElement>('.preset-color-swatch').forEach((btn) => {
        const isActive = parseInt(btn.getAttribute('data-color-slot') || '-1', 10) === slot;
        btn.style.border = isActive ? '2px solid var(--color-text-main)' : '1px solid var(--color-panel-border)';
        btn.style.transform = isActive ? 'scale(1.15)' : 'scale(1)';
      });
    };

    catSelect?.addEventListener('change', () => {
      const val = catSelect.value;
      if (val === '__custom__') {
        if (catCustomInput) { catCustomInput.style.display = 'block'; catCustomInput.focus(); }
      } else {
        if (catCustomInput) catCustomInput.style.display = 'none';
        updateColorSelection(getCategoryColorSlot(val));
      }
    });
    catCustomInput?.addEventListener('input', () => {
      const v = catCustomInput.value.trim();
      if (v) updateColorSelection(getCategoryColorSlot(v));
    });
    colorPalette?.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement)?.closest<HTMLElement>('.preset-color-swatch');
      if (target) updateColorSelection(parseInt(target.getAttribute('data-color-slot') || '0', 10));
    });

    const handleSave = () => {
      const name = nameInput?.value.trim() || 'Untitled Preset';
      let category = catSelect?.value || 'General';
      if (category === '__custom__') category = catCustomInput?.value.trim() || 'Custom';
      const author = authorInput?.value.trim() || 'User';
      const embedModel = body.querySelector<HTMLInputElement>('#preset-embed-models')?.checked ?? false;
      setCategoryColorSlot(category, this.selectedColorSlot);
      this.options.onSave(name, category, author, this.selectedColorSlot, embedModel);
      this.close();
    };

    body.querySelector('.btn-confirm-save')?.addEventListener('click', handleSave);
    body.querySelector('.btn-cancel-modal')?.addEventListener('click', () => this.close());
    this.shell?.dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target !== catCustomInput) { e.preventDefault(); handleSave(); }
    });
  }

  public close(): void {
    this.shell?.close();
  }
}
