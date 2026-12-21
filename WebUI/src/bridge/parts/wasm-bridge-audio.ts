// ABDAxionikVS — bridge/parts/wasm-bridge-audio.ts
// Inicialización de AudioContext, WebWorklet y carga del módulo WASM.

import type { WasmBridgeCtx, WasmTelemetryPayload } from './wasm-bridge-types.js';

export function attachFirstGestureUnlock(ctx: WasmBridgeCtx): void {
  if (ctx.gestureAttached || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (typeof AudioCtx !== 'function') {
    return;
  }
  ctx.gestureAttached = true;

  const unlock = () => {
    const juce = (window as any).__JUCE__;
    const isNative = Boolean(juce?.backend || (window as any).chrome?.webview?.postMessage);
    if (isNative) {
      cleanup();
      return;
    }
    void initAudio(ctx);
    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };

  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}

export async function initAudio(ctx: WasmBridgeCtx): Promise<boolean> {
  if (ctx.isInitialized) {
    if (ctx.audioCtx && ctx.audioCtx.state === 'suspended') {
      await ctx.audioCtx.resume().catch(() => {});
    }
    return true;
  }
  if (ctx.initPromise) {
    return ctx.initPromise;
  }

  if (typeof window === 'undefined') {
    return false;
  }
  const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (typeof AudioCtx !== 'function') {
    return false;
  }

  ctx.initPromise = initAudioPipeline(ctx, AudioCtx);
  try {
    return await ctx.initPromise;
  } finally {
    ctx.initPromise = null;
  }
}

export async function fetchFirstAvailable(urls: string[]): Promise<Response> {
  let lastErr: unknown = null;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error(`Failed to fetch any of: ${urls.join(', ')}`);
}

export async function addWorkletModuleFirstAvailable(
  ctx: AudioContext,
  urls: string[],
): Promise<void> {
  let lastErr: unknown = null;
  for (const url of urls) {
    try {
      await ctx.audioWorklet.addModule(url);
      return;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error(`Failed to load worklet module from: ${urls.join(', ')}`);
}

export async function initAudioPipeline(
  ctx: WasmBridgeCtx,
  AudioCtx: typeof AudioContext,
): Promise<boolean> {
  const isDev = Boolean((import.meta as any).env?.DEV);
  try {
    ctx.audioCtx = new AudioCtx({ latencyHint: 'interactive' });
    if (ctx.audioCtx.state === 'suspended') {
      await ctx.audioCtx.resume().catch(() => {});
    }

    await addWorkletModuleFirstAvailable(ctx.audioCtx, [
      'src/wasm/axionikWorklet.js',
      'wasm/axionikWorklet.js',
      './src/wasm/axionikWorklet.js',
      './wasm/axionikWorklet.js',
    ]);

    const response = await fetchFirstAvailable([
      'src/wasm/abdaxionikvs_dsp.wasm',
      'wasm/abdaxionikvs_dsp.wasm',
      './src/wasm/abdaxionikvs_dsp.wasm',
      './wasm/abdaxionikvs_dsp.wasm',
    ]);
    const wasmBinary = await response.arrayBuffer();

    ctx.workletNode = new AudioWorkletNode(ctx.audioCtx, 'axionik-worklet-processor', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
    });

    let resolveReady!: () => void;
    let rejectReady!: (err: Error) => void;
    const readyPromise = new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timed out waiting for Axionik WASM_READY'));
      }, 10000);
      resolveReady = () => {
        clearTimeout(timeout);
        resolve();
      };
      rejectReady = (err: Error) => {
        clearTimeout(timeout);
        reject(err);
      };
    });

    ctx.workletNode.port.onmessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data) return;
      if (data.type === 'WASM_READY') {
        if (isDev) {
          console.log('[BridgeWasm] ABDAxionikVS WASM engine ready @', data.sampleRate, 'Hz');
        }
        resolveReady();
      } else if (data.type === 'WASM_ERROR') {
        rejectReady(new Error(data.error || 'WASM initialization failed'));
      } else if (data.type === 'TELEMETRY' && ctx.telemetryCallback) {
        ctx.telemetryCallback(data as WasmTelemetryPayload);
      }
    };

    ctx.workletNode.port.postMessage({
      type: 'INIT_WASM',
      binary: wasmBinary,
      sampleRate: ctx.audioCtx.sampleRate,
      debug: isDev,
    });

    ctx.masterGain = ctx.audioCtx.createGain();
    ctx.masterGain.gain.value = 1.0;
    ctx.workletNode.connect(ctx.masterGain);
    ctx.masterGain.connect(ctx.audioCtx.destination);

    await readyPromise;
    ctx.isInitialized = true;
    ctx.onReadyCallback?.();
    return true;
  } catch (err) {
    if (isDev) {
      console.warn('[BridgeWasm] WASM AudioWorklet initialization skipped or failed:', err);
    }
    ctx.isInitialized = false;
    try {
      ctx.workletNode?.disconnect();
      ctx.masterGain?.disconnect();
      await ctx.audioCtx?.close();
    } catch {
      // Ignore cleanup errors
    }
    ctx.workletNode = null;
    ctx.masterGain = null;
    ctx.audioCtx = null;
    return false;
  }
}
