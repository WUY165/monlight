import type { PlatformBridge } from "../bridge/tauri-bridge";
import type { EffectLayer } from "../engine/layers/base-layer";
import type { StudioLayer } from "../engine/layers/studio-layer";
import type { EffectRecipe } from "../types/recipe";
import type { AppSettings } from "../types/settings";
import { syncNativeStaticCursor } from "./native-static-cursor";

export function applyOverlayDisplaySettings(
  canvas: HTMLCanvasElement,
  layers: readonly EffectLayer[],
  s: AppSettings,
): void {
  const opacity = typeof s.effectOpacity === "number" && Number.isFinite(s.effectOpacity)
    ? Math.max(0.2, Math.min(1, s.effectOpacity))
    : 1;
  canvas.style.opacity = String(opacity);
  const showArrow = !(s.hideSystemCursor ?? false);
  const studioLayer = layers.find((l) => l.id === "studio") as StudioLayer | undefined;
  studioLayer?.setDisplayOptions({
    scale: s.effectScale ?? 1,
    showPinpoint: s.showHotspotPinpoint ?? false,
    showSystemArrow: showArrow,
    staticNativeActive: Boolean(s.staticNativeCursor && showArrow),
    focusShield: s.officeFocusShield ?? true,
  });
}

export interface OverlaySettingsSync {
  refresh(onAfterSync?: () => void): void;
  syncCached(): void;
  isMuted(): boolean;
  isFocusShield(): boolean;
}

export function createOverlaySettingsSync(
  bridge: PlatformBridge,
  canvas: HTMLCanvasElement,
  layers: readonly EffectLayer[],
  getRecipe?: () => EffectRecipe,
  isPaused?: () => boolean,
): OverlaySettingsSync {
  let cachedSettings: AppSettings | null = null;
  let inFlight = false;

  const applyWithSettings = (s: AppSettings): void => {
    applyOverlayDisplaySettings(canvas, layers, s);
    if (getRecipe) syncNativeStaticCursor(bridge, getRecipe(), s, isPaused?.() ?? false);
  };

  const refresh = (onAfterSync?: () => void): void => {
    inFlight = true;
    void bridge.getSettings().then((s) => {
      cachedSettings = s;
      applyWithSettings(s);
      onAfterSync?.();
    }).catch(() => {}).finally(() => {
      inFlight = false;
    });
  };

  return {
    refresh,
    syncCached(): void {
      if (cachedSettings) {
        applyWithSettings(cachedSettings);
        return;
      }
      if (!inFlight) refresh();
    },
    isMuted(): boolean {
      return Boolean(cachedSettings?.muteSounds);
    },
    isFocusShield(): boolean {
      return cachedSettings?.officeFocusShield ?? true;
    },
  };
}

export function syncOverlaySettingsFromBridge(
  bridge: PlatformBridge,
  canvas: HTMLCanvasElement,
  layers: readonly EffectLayer[],
  getRecipe?: () => EffectRecipe,
  isPaused?: () => boolean,
  onAfterSync?: () => void,
): void {
  createOverlaySettingsSync(bridge, canvas, layers, getRecipe, isPaused).refresh(onAfterSync);
}
