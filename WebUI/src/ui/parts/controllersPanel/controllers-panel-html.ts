// ABDAxionikVS — src/ui/parts/controllersPanel/controllers-panel-html.ts
// Generación de HTML del ControllersPanel.

export function buildControllersPanelHtml(): string {
  return `
    <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08));">
      <span class="stick-label">CONTROLLERS</span>
      <div class="panel-actions" style="display: flex; align-items: center; gap: 4px;">
        <button type="button" class="btn btn-xs btn-outline" id="btn-edit-controllers" title="Edit Controllers Assignment & Modulation Matrix (Ctrl+M)">Edit</button>
        <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-bottom" title="Colapsar / Descolapsar fila">▾</button>
      </div>
    </div>

    <div class="panel-body controllers-body" data-collapse-body style="flex: 1; display: flex; flex-direction: column;">
      <div class="controllers-grid" style="display: flex; align-items: center; justify-content: space-around; gap: 8px; padding: 4px; flex: 1;">

        <!-- 1. Control 1 Performance Stick (Pitch X / Mod Y) -->
        <div class="controller-stick-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
          <div id="ctrl1-stick-mount" style="display: flex; align-items: center; justify-content: center;"></div>
          <div class="hud-pill ctrl-dest-tag" id="ctrl1-dest-label" style="font-size: 8.5px; padding: 2px 6px; text-align: center; max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-accent); font-weight: 600; border-radius: 3px;" title="Control 1 Assignment">▲ Cutoff</div>
        </div>

        <!-- 2. Control 2 (Wheel + LedLadder a su derecha) -->
        <div class="controller-wheel-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
          <div class="shaper-wheel-bezel" style="display: flex; flex-direction: row; align-items: center; gap: 6px;">
            <div id="ctrl2-wheel-mount"></div>
            <div id="ctrl2-led-ladder-mount" style="display: flex; align-items: center;"></div>
          </div>
          <div class="hud-pill ctrl-dest-tag" id="ctrl2-dest-label" style="font-size: 8.5px; padding: 2px 6px; text-align: center; max-width: 82px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-accent); font-weight: 600; border-radius: 3px;" title="Control 2 Assignment">LFO Depth</div>
        </div>

        <!-- 3. Control 3 (Wheel + LedLadder exactamente idéntico a Control 2) -->
        <div class="controller-wheel-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
          <div class="shaper-wheel-bezel" style="display: flex; flex-direction: row; align-items: center; gap: 6px;">
            <div id="ctrl3-wheel-mount"></div>
            <div id="ctrl3-led-ladder-mount" style="display: flex; align-items: center;"></div>
          </div>
          <div class="hud-pill ctrl-dest-tag" id="ctrl3-dest-label" style="font-size: 8.5px; padding: 2px 6px; text-align: center; max-width: 82px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-accent); font-weight: 600; border-radius: 3px;" title="Control 3 Assignment">Control 3</div>
        </div>

        <!-- 4. Aftertouch (Tira de LEDs indicadora independiente LedLadder de ABDShared) -->
        <div class="controller-wheel-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
          <div class="shaper-wheel-bezel" id="at-led-bezel" style="display: flex; flex-direction: column; align-items: center; justify-content: space-between; user-select: none;" title="Aftertouch Level Indicator (Channel Pressure)">
            <div class="abd-wheel-label">AT</div>
            <div id="at-led-ladder-mount" style="display: flex; align-items: center;"></div>
          </div>
          <div class="hud-pill ctrl-dest-tag" id="at-dest-label" style="font-size: 8.5px; padding: 2px 6px; text-align: center; max-width: 72px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-accent); font-weight: 600; border-radius: 3px;" title="Aftertouch Assignment">Filter Cutoff</div>
        </div>

        <!-- 5. Pedal / Foot CC 04 (Tira de LEDs independiente LedLadder de ABDShared) -->
        <div class="controller-wheel-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
          <div class="shaper-wheel-bezel" id="pedal-led-bezel" style="display: flex; flex-direction: column; align-items: center; justify-content: space-between; cursor: pointer; user-select: none;" title="Pedal Level (Foot CC 04 / Sustain) — Click & drag vertically to test">
            <div class="abd-wheel-label">PEDAL</div>
            <div id="pedal-led-ladder-mount" style="display: flex; align-items: center;"></div>
          </div>
          <div class="hud-pill ctrl-dest-tag" id="pedal-dest-label" style="font-size: 8.5px; padding: 2px 6px; text-align: center; max-width: 72px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-accent); font-weight: 600; border-radius: 3px;" title="Pedal / Foot Assignment">R2 Volume</div>
        </div>

      </div>
    </div>
  `;
}
