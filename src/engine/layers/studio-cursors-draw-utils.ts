import { drawGlowStamp, drawOpticalStarburst, drawSparkle4 } from "./studio-bloom";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

const MAX_GRAD_CACHE = 160;
const gradCacheByCtx = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasGradient>>();

function getCtxGradCache(ctx: CanvasRenderingContext2D): Map<string, CanvasGradient> {
  let cache = gradCacheByCtx.get(ctx);
  if (!cache) {
    cache = new Map<string, CanvasGradient>();
    gradCacheByCtx.set(ctx, cache);
  }
  return cache;
}

function storeCtxGrad(cache: Map<string, CanvasGradient>, key: string, grad: CanvasGradient): CanvasGradient {
  if (cache.size >= MAX_GRAD_CACHE) {
    const oldest = cache.keys().next();
    if (!oldest.done) cache.delete(oldest.value);
  }
  cache.set(key, grad);
  return grad;
}

function buildStopsKey(stops: readonly [number, string][]): string {
  let key = "";
  for (let i = 0; i < stops.length; i += 1) {
    const s = stops[i];
    if (s) key += `${s[0]}:${s[1]};`;
  }
  return key;
}

export function setGlow(ctx: CanvasRenderingContext2D, color: string, blur = 10): void {
  drawGlowStamp(ctx, 0, 0, blur * 2.15, color, 0.34, true);
}

export function safeLinearGrad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly [number, string][],
  fallback: string,
): string | CanvasGradient {
  if (typeof ctx.createLinearGradient !== "function") return fallback;
  const cache = getCtxGradCache(ctx);
  const key = `L|${x0},${y0},${x1},${y1}|${buildStopsKey(stops)}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, col] of stops) g.addColorStop(offset, col);
  return storeCtxGrad(cache, key, g);
}

export function safeRadialGrad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: readonly [number, string][],
  fallback: string,
): string | CanvasGradient {
  if (typeof ctx.createRadialGradient !== "function") return fallback;
  const cache = getCtxGradCache(ctx);
  const key = `R|${x0},${y0},${r0},${x1},${y1},${r1}|${buildStopsKey(stops)}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [offset, col] of stops) g.addColorStop(offset, col);
  return storeCtxGrad(cache, key, g);
}

export function drawStar4(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  drawSparkle4(ctx, x, y, r, col);
  if (r >= 4) drawOpticalStarburst(ctx, x, y, r * 0.92, 0, col, 0.72);
}

export function drawPhoenixEmbers(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i += 1) {
    const p = (t * 0.92 + i * 0.143) % 1;
    const ex = -6 - p * 26;
    const ey = Math.sin(p * 8.5 + i * 1.3) * (6.5 + (i % 2) * 2.5);
    const col = i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#fde047" : "#fb923c";
    drawStardustPin(ctx, ex, ey, (1.18 - p * 0.55), col, (1 - p) * 0.95);
    if (i % 3 === 0 && p < 0.55) {
      drawOpticalStarburst(ctx, ex, ey, 3.2 * (1 - p), t * 2 + i, "#fde047", (1 - p) * 0.7);
    }
  }
  ctx.restore();
}
