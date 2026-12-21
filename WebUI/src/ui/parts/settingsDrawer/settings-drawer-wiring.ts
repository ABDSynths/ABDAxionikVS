// ABDAxionikVS — src/ui/parts/settingsDrawer/settings-drawer-wiring.ts
// Cableado de eventos y montaje de knobs del SettingsDrawer.

import { Knob } from '@abdsynths/shared/components';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { gestureFor } from '../../../ui/paramGesture.js';
import { t, setLocale, type Locale } from '../../../i18n/index.js';
import { bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';

export function wireSettingsDrawer(
  root: HTMLElement,
  options: {
    onClose: () => void;
    onConfigureFolder: (bank?: 'neuron' | 'axionik') => void;
    onSelectTheme: (theme: string) => void;
    onZoom: (zoom: number) => void;
  },
  curVoices: number,
  curPan: number,
  curPanKt: number,
  curPbRange: number,
): void {
  root.querySelector('#btn-close-settings-drawer')?.addEventListener('click', () => {
    options.onClose();
  });

  root.querySelector('#btn-settings-config-folder')?.addEventListener('click', () => {
    options.onConfigureFolder('neuron');
  });

  root.querySelector('#btn-settings-config-axionik-folder')?.addEventListener('click', () => {
    options.onConfigureFolder('axionik');
  });

  const oracleBtn = root.querySelector('#btn-settings-oracle-clip') as HTMLButtonElement | null;
  oracleBtn?.addEventListener('click', () => {
    const current = WebBridge.getUIState<boolean>('oracleClipMode', false);
    const next = !current;
    WebBridge.setOracleClipMode(next);
    if (oracleBtn) {
      oracleBtn.textContent = next ? t('settings.oracleModeLegacy') : t('settings.oracleModeModern');
      oracleBtn.classList.toggle('btn-primary', next);
      oracleBtn.classList.toggle('active', next);
      oracleBtn.classList.toggle('btn-outline', !next);
    }
  });

  const langContainer = root.querySelector('#settings-lang-chips') as HTMLElement | null;
  if (langContainer) {
    bindPillSelector(langContainer, (val) => {
      if (val === 'en' || val === 'es') {
        setLocale(val as Locale);
      }
    }, 'data-lang');
  }

  const themeContainer = root.querySelector('#settings-theme-chips') as HTMLElement | null;
  if (themeContainer) {
    bindPillSelector(themeContainer, (val) => {
      options.onSelectTheme(val);
    }, 'data-theme');
  }

  const zoomContainer = root.querySelector('#settings-zoom-chips') as HTMLElement | null;
  if (zoomContainer) {
    bindPillSelector(zoomContainer, (val) => {
      const zoomVal = parseFloat(val);
      if (!isNaN(zoomVal)) {
        options.onZoom(zoomVal);
      }
    }, 'data-zoom');
  }

  const footswitchContainer = root.querySelector('#settings-footswitch-chips') as HTMLElement | null;
  if (footswitchContainer) {
    bindPillSelector(footswitchContainer, (val) => {
      const dest = parseInt(val, 10);
      if (!isNaN(dest)) {
        WebBridge.setParam(ParamIdx.FootSwitchDest, dest);
      }
    }, 'data-dest');
  }

  setTimeout(() => {
    const voicesMount = root.querySelector('#settings-voices-m') as HTMLElement | null;
    const voicesVal = root.querySelector('#settings-voices-val') as HTMLElement | null;
    if (voicesMount) {
      voicesMount.setAttribute('data-param-index', String(ParamIdx.SoundNumVoices));
      const normInit = (curVoices - 1) / (12 - 1);
      new Knob(voicesMount, {
        size: 40,
        value: normInit,
        label: 'VOICES',
        ...gestureFor(ParamIdx.SoundNumVoices),
        onChange: (normVal: number) => {
          const v = Math.round(1 + normVal * (12 - 1));
          if (voicesVal) voicesVal.textContent = String(v);
          WebBridge.setParam(ParamIdx.SoundNumVoices, v);
        },
      });
    }

    const panMount = root.querySelector('#settings-pan-m') as HTMLElement | null;
    const panVal = root.querySelector('#settings-pan-val') as HTMLElement | null;
    if (panMount) {
      panMount.setAttribute('data-param-index', String(ParamIdx.SoundPan));
      const normInit = (curPan + 64) / 127.0;
      new Knob(panMount, {
        size: 40,
        value: normInit,
        bipolar: true,
        label: 'PAN',
        ...gestureFor(ParamIdx.SoundPan),
        onChange: (normVal: number) => {
          const v = Math.round(-64 + normVal * 127.0);
          if (panVal) panVal.textContent = (v > 0 ? `+${v}` : String(v));
          WebBridge.setParam(ParamIdx.SoundPan, v);
        },
      });
    }

    const panKtMount = root.querySelector('#settings-pankt-m') as HTMLElement | null;
    const panKtVal = root.querySelector('#settings-pankt-val') as HTMLElement | null;
    if (panKtMount) {
      panKtMount.setAttribute('data-param-index', String(ParamIdx.SoundPanKeyTrack));
      const normInit = (curPanKt + 64) / 127.0;
      new Knob(panKtMount, {
        size: 40,
        value: normInit,
        bipolar: true,
        label: 'KEYTRACK',
        ...gestureFor(ParamIdx.SoundPanKeyTrack),
        onChange: (normVal: number) => {
          const v = Math.round(-64 + normVal * 127.0);
          if (panKtVal) panKtVal.textContent = (v > 0 ? `+${v}` : String(v));
          WebBridge.setParam(ParamIdx.SoundPanKeyTrack, v);
        },
      });
    }

    const pbMount = root.querySelector('#settings-pb-m') as HTMLElement | null;
    const pbVal = root.querySelector('#settings-pb-val') as HTMLElement | null;
    if (pbMount) {
      pbMount.setAttribute('data-param-index', String(ParamIdx.PitchBendRange));
      const normInit = curPbRange / 12.0;
      new Knob(pbMount, {
        size: 40,
        value: normInit,
        label: 'PITCH BEND',
        ...gestureFor(ParamIdx.PitchBendRange),
        onChange: (normVal: number) => {
          const v = Math.round(normVal * 12.0);
          if (pbVal) pbVal.textContent = `${v} st`;
          WebBridge.setParam(ParamIdx.PitchBendRange, v);
        },
      });
    }
  }, 0);
}
