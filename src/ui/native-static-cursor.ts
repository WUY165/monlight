import type { PlatformBridge } from "../bridge/tauri-bridge";
import { renderStaticVectorCursor } from "../engine/layers/studio-cursors";
import { resolveVariantColor } from "../presets/vault-catalog";
import type { EffectRecipe } from "../types/recipe";
import type { AppSettings } from "../types/settings";

let lastAppliedSig = "";
let cachedCanvas: HTMLCanvasElement | null = null;
let cachedSystemCursorSize: number | null = null;

export function resolveNativeCursorMetrics(systemCursorSize: number, dpr: number, effectScale: number): {
  canvasSize: number;
  hotspot: number;
  drawScale: number;
} {
  const safeDpr = Number.isFinite(dpr) ? Math.max(1, Math.min(3, dpr)) : 1;
  const baseOs = Number.isFinite(systemCursorSize) && systemCursorSize >= 24 && systemCursorSize <= 96
    ? systemCursorSize
    : Math.round(32 * safeDpr);
  const dpiMul = Math.max(1, Math.min(2.5, baseOs / 32));
  const rawPx = Math.round(48 * dpiMul);
  const canvasSize = Math.min(112, Math.max(48, rawPx % 2 === 0 ? rawPx : rawPx + 1));
  const userScale = Number.isFinite(effectScale) ? Math.max(0.75, Math.min(1.35, effectScale)) : 1;
  return {
    canvasSize,
    hotspot: Math.floor(canvasSize / 2),
    drawScale: dpiMul * userScale,
  };
}

function renderAndPushCursor(
  bridge: PlatformBridge,
  staticId: string,
  colorVariantIdx: number,
  effectScale: number,
  osCursorSize: number,
): void {
  if (!bridge.applyCustomStaticCursor || typeof document === "undefined") return;
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const { canvasSize, hotspot, drawScale } = resolveNativeCursorMetrics(osCursorSize, dpr, effectScale);
  const sig = `${staticId}:${colorVariantIdx}:${canvasSize}:${drawScale.toFixed(2)}`;
  if (sig === lastAppliedSig) return;
  lastAppliedSig = sig;

  if (!cachedCanvas) cachedCanvas = document.createElement("canvas");
  if (cachedCanvas.width !== canvasSize || cachedCanvas.height !== canvasSize) {
    cachedCanvas.width = canvasSize;
    cachedCanvas.height = canvasSize;
  }
  const ctx = cachedCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  const col = resolveVariantColor(staticId, colorVariantIdx);
  ctx.clearRect(0, 0, canvasSize, canvasSize);
  ctx.save();
  ctx.translate(hotspot, hotspot);
  ctx.scale(drawScale, drawScale);
  renderStaticVectorCursor(ctx, staticId, 0, 0, col);
  ctx.restore();

  const rgba = Array.from(ctx.getImageData(0, 0, canvasSize, canvasSize).data);
  void bridge.applyCustomStaticCursor(canvasSize, canvasSize, hotspot, hotspot, rgba);
}

export function syncNativeStaticCursor(
  bridge: PlatformBridge,
  recipe: EffectRecipe,
  settings: AppSettings,
  paused: boolean,
): void {
  if (!bridge.isTauri || !bridge.applyCustomStaticCursor) return;
  const st = recipe.studio;
  const shouldApply = Boolean(
    !paused
      && !(settings.hideSystemCursor ?? false)
      && settings.staticNativeCursor
      && st
      && st.mode === "static",
  );
  if (!shouldApply || !st) {
    if (lastAppliedSig !== "") {
      lastAppliedSig = "";
      void bridge.applyCustomStaticCursor(0, 0, 0, 0, []);
    }
    return;
  }

  const scale = (settings.effectScale ?? 1) * (st.headScale ?? 1);
  if (cachedSystemCursorSize !== null) {
    renderAndPushCursor(bridge, st.staticId, st.colorVariantIdx, scale, cachedSystemCursorSize);
    return;
  }
  if (bridge.getSystemCursorSize) {
    void bridge.getSystemCursorSize().then((sz) => {
      cachedSystemCursorSize = sz;
      renderAndPushCursor(bridge, st.staticId, st.colorVariantIdx, scale, sz);
    }).catch(() => {
      cachedSystemCursorSize = 32;
      renderAndPushCursor(bridge, st.staticId, st.colorVariantIdx, scale, 32);
    });
  } else {
    cachedSystemCursorSize = 32;
    renderAndPushCursor(bridge, st.staticId, st.colorVariantIdx, scale, 32);
  }
}
