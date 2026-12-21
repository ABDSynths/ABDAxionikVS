// ─────────────────────────────────────────────────────────
// ABDAxionikVS — Navbar.ts (fachada)
// Integrates with ABDShared's SynthNavBar (desktop menu bar + HUD slots).
// Coordina los submódulos de src/ui/parts/navbar/*.
// ─────────────────────────────────────────────────────────

export type { NavbarCallbacks } from './parts/navbar/navbar-state.js';
export type { NavbarCtx } from './parts/navbar/navbar-state.js';
export {
  createNavbarCtx,
} from './parts/navbar/navbar-state.js';
export { buildMenuDefinition } from './parts/navbar/navbar-menus.js';
export { buildNavbarHtml } from './parts/navbar/navbar-html.js';
export { wireNavbar } from './parts/navbar/navbar-wiring.js';
export { dispatchAction, updateActiveValues } from './parts/navbar/navbar-actions.js';

import { createNavbarCtx } from './parts/navbar/navbar-state.js';
import { wireNavbar } from './parts/navbar/navbar-wiring.js';

export class AxionikNavbar {
  private readonly ctx: NavbarCtx;

  constructor(container: HTMLElement, callbacks: NavbarCallbacks) {
    this.ctx = createNavbarCtx(container, callbacks);
    wireNavbar(this.ctx);
  }

  public toggleMatrix(): void {
    this.ctx.callbacks.onToggleMatrix();
  }

  public setModelName(resynator: 1 | 2, name: string): void {
    if (resynator === 1 && this.ctx.r1ModelNameEl) {
      this.ctx.r1ModelNameEl.textContent = name;
    } else if (resynator === 2 && this.ctx.r2ModelNameEl) {
      this.ctx.r2ModelNameEl.textContent = name;
    }
  }

  public setVoices(voices: number): void {
    if (this.ctx.activeVoicesEl) {
      this.ctx.activeVoicesEl.textContent = `${voices} / 12`;
    }
  }

  public toggleNuke(): void {
    this.ctx.callbacks.onToggleNuke?.();
  }

  public setNukeActive(active: boolean): void {
    setButtonActive(this.ctx, 'btn-nav-nuke', active);
  }

  public toggleMidiLearn(): void {
    this.ctx.callbacks.onToggleMidiLearn?.();
  }

  public setHardwareDumpsUnread(count: number): void {
    const badge = this.ctx.container.querySelector('#nav-sysex-badge') as HTMLElement | null;
    if (!badge) return;
    if (count > 0) {
      badge.hidden = false;
      badge.textContent = count > 99 ? '99+' : String(count);
    } else {
      badge.hidden = true;
      badge.textContent = '';
    }
  }

  public toggleHardwareDumps(): void {
    this.ctx.callbacks.onToggleHardwareDumps?.();
  }

  public toggleCalibration(): void {
    this.ctx.callbacks.onToggleCalibration?.();
  }

  public setMidiLearnState(isLearning: boolean, mappingCount: number, remainingSeconds: number = 0): void {
    const btn = this.ctx.container.querySelector('#btn-nav-midi') as HTMLElement | null;
    if (btn) {
      btn.classList.toggle('is-learning', isLearning);
      btn.classList.toggle('has-mappings', mappingCount > 0);
      btn.classList.toggle('btn-primary', isLearning);
      btn.classList.toggle('btn-secondary', !isLearning);
      if (isLearning && remainingSeconds > 0) {
        btn.innerHTML = `${CONTROL_ICONS.clock || CONTROL_ICONS.midiDin} <span>MIDI (${remainingSeconds}s)</span>`;
      } else {
        btn.innerHTML = `${CONTROL_ICONS.midiDin} <span>MIDI</span>`;
      }
      btn.title = isLearning && remainingSeconds > 0
        ? `Waiting for MIDI controller (${remainingSeconds}s remaining) — Click to open or press Esc to cancel`
        : mappingCount > 0
          ? `MIDI Learn & CC/NRPN Mapping Matrix (${mappingCount} active) (Ctrl+L)`
          : 'MIDI Learn & CC/NRPN Mapping Matrix (Ctrl+L)';
    }
  }

  public toggleMfx(): void {
    this.ctx.callbacks.onToggleMfx();
  }

  public toggleBank(): void {
    this.ctx.callbacks.onToggleBank();
  }

  public destroy(): void {
    if (this.ctx.unsubscribeLocale) {
      this.ctx.unsubscribeLocale();
      this.ctx.unsubscribeLocale = null;
    }
    if (this.ctx.navBarInstance) {
      this.ctx.navBarInstance.destroy?.();
      this.ctx.navBarInstance = null;
    }
  }

  public setPresetName(name: string): void {
    if (this.ctx.presetNameEl) {
      this.ctx.presetNameEl.textContent = name;
    }
  }

  public getPresetName(): string {
    return this.ctx.presetNameEl?.textContent?.trim() || '000 InitSound';
  }

  public setCpuLoad(percent: number): void {
    if (this.ctx.cpuLoadEl) {
      this.ctx.cpuLoadEl.textContent = `${percent.toFixed(1)} %`;
    }
  }

  public setTheme(theme: string): void {
    this.ctx.currentTheme = theme;
    updateActiveValues(this.ctx);
  }

  public setZoom(zoom: number): void {
    this.ctx.currentZoom = zoom;
    updateActiveValues(this.ctx);
  }

  public setEngineMode(
    mode: 'classic' | 'plus' | 'expanded',
    compileTarget?: 'classic' | 'plus' | 'expanded'
  ): void {
    if (compileTarget) {
      this.ctx.compileTargetMode = compileTarget;
    }
    this.ctx.currentEngineMode = mode;

    const group = this.ctx.container.querySelector('#nav-engine-mode-group') as HTMLElement | null;
    if (group) {
      group.style.display = this.ctx.compileTargetMode === 'expanded' ? '' : 'none';
    }
    const updateBtn = (btnId: string, active: boolean) => {
      const btn = this.ctx.container.querySelector(`#${btnId}`) as HTMLElement | null;
      if (btn) {
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    };
    updateBtn('btn-mode-classic', mode === 'classic');
    updateBtn('btn-mode-plus', mode === 'plus');
    updateBtn('btn-mode-extended', mode === 'expanded');
  }

  public getEngineMode(): 'classic' | 'plus' | 'expanded' {
    return this.ctx.currentEngineMode;
  }
}

import { CONTROL_ICONS } from '@abdsynths/shared/components';
