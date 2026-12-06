import { hexToRgba } from "../../utils/color";
import type { TrailSample } from "./studio-trails";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

const MAX_GLOW_STAMPS = 72;
const glowStampCache = new Map<string, HTMLCanvasElement>();
let ribbonCap = 128;
let ribbonLeftX = new Float32Array(ribbonCap);
let ribbonLeftY = new Float32Array(ribbonCap);
let ribbonRightX = new Float32Array(ribbonCap);
let ribbonRightY = new Float32Array(ribbonCap);

function ensureRibbonCapacity(n: number): void {
  if (n <= ribbonCap) return;
  ribbonCap = Math.max(n, ribbonCap * 2);
  ribbonLeftX = new Float32Array(ribbonCap);
  ribbonLeftY = new Float32Array(ribbonCap);
  ribbonRightX = new Float32Array(ribbonCap);
  ribbonRightY = new Float32Array(ribbonCap);
}

function getGlowStamp(hex: string, coreAlpha: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const key = `${hex}|${coreAlpha.toFixed(2)}`;
  const cached = glowStampCache.get(key);
  if (cached) return cached;

  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 64;
  const gctx = cv.getContext("2d");
  if (!gctx || typeof gctx.createRadialGradient !== "function") return null;

  const g = gctx.createRadialGradient(32, 32, 0.6, 32, 32, 31);
  g.addColorStop(0, `rgba(255,255,255,${coreAlpha})`);
  g.addColorStop(0.18, hexToRgba(hex, 0.88));
  g.addColorStop(0.48, hexToRgba(hex, 0.34));
  g.addColorStop(0.78, hexToRgba(hex, 0.08));
  g.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, 64, 64);

  if (glowStampCache.size >= MAX_GLOW_STAMPS) {
    const oldest = glowStampCache.keys().next();
    if (!oldest.done) glowStampCache.delete(oldest.value);
  }
  glowStampCache.set(key, cv);
  return cv;
}

/**
 * Zero-shadowBlur pre-baked optical bloom stamp (single GPU drawImage).
 */
export function drawGlowStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  hex: string,
  alpha = 0.42,
  additive = true,
): void {
  if (radius <= 0.5 || alpha <= 0.01 || typeof ctx.drawImage !== "function") return;
  const stamp = getGlowStamp(hex, additive ? 0.88 : 0.48);
  if (!stamp) return;
  ctx.save();
  if (additive) ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(stamp, x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/**
 * Variable-width smoothed silk ribbon polygon eliminating polyline beading & sharp kinks.
 */
export function drawTaperedRibbon(
  ctx: CanvasRenderingContext2D,
  pts: readonly TrailSample[],
  maxWidth: number,
  fillStyle: string | CanvasGradient,
  alpha = 1,
  power = 1.32,
): void {
  const n = pts.length;
  if (n < 3 || maxWidth <= 0.2) return;
  ensureRibbonCapacity(n);

  for (let i = 0; i < n; i += 1) {
    const p = pts[i]!;
    const prev = pts[Math.max(0, i - 1)]!;
    const next = pts[Math.min(n - 1, i + 1)]!;
    const sx = i > 0 && i < n - 1 ? (prev.x + p.x * 2 + next.x) * 0.25 : p.x;
    const sy = i > 0 && i < n - 1 ? (prev.y + p.y * 2 + next.y) * 0.25 : p.y;
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const r = i / (n - 1);
    const half = Math.pow(r, power) * maxWidth * 0.5;
    ribbonLeftX[i] = sx + nx * half;
    ribbonLeftY[i] = sy + ny * half;
    ribbonRightX[i] = sx - nx * half;
    ribbonRightY[i] = sy - ny * half;
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(ribbonLeftX[0]!, ribbonLeftY[0]!);
  for (let i = 1; i < n; i += 1) ctx.lineTo(ribbonLeftX[i]!, ribbonLeftY[i]!);
  for (let i = n - 1; i >= 0; i -= 1) ctx.lineTo(ribbonRightX[i]!, ribbonRightY[i]!);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSparkle4(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
): void {
  if (r <= 0.3) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.45, r * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Hair-thin 8-ray optical diamond lens flare + stardust pin core (zero shadowBlur).
 */
export function drawOpticalStarburst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string,
  alpha = 0.9,
): void {
  if (r <= 0.4 || alpha <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.55, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
  ctx.moveTo(0, -r); ctx.lineTo(0, r);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(0.42, r * 0.09);
  const d = r * 0.48;
  ctx.beginPath();
  ctx.moveTo(-d, -d); ctx.lineTo(d, d);
  ctx.moveTo(-d, d); ctx.lineTo(d, -d);
  ctx.stroke();
  ctx.restore();
  drawStardustPin(ctx, x, y, Math.max(0.65, r * 0.18), color, alpha);
}

/**
 * Jewelry-cut 4-facet diamond crystal with specular table highlight.
 */
export function drawDiamondFacet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  hiCol: string,
  midCol: string,
  deepCol: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const facets: readonly [[number, number], [number, number], string][] = [
    [[0, -ry], [-rx, 0], "#ffffff"],
    [[0, -ry], [rx, 0], hiCol],
    [[0, ry], [-rx, 0], midCol],
    [[0, ry], [rx, 0], deepCol],
  ];
  for (const [[ax, ay], [bx, by], col] of facets) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(ax, ay); ctx.lineTo(bx, by); ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.82)";
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(0, -ry); ctx.lineTo(rx, 0); ctx.lineTo(0, ry); ctx.lineTo(-rx, 0); ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * 3D perspective orbiting diamond-stardust micro-grain crown for companions & pets.
 */
export function drawStardustCrown(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  tilt: number,
  timeSec: number,
  count: number,
  c1: string,
  c2 = "#fde047",
): void {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  for (let i = 0; i < count; i += 1) {
    const a = timeSec * (1.85 + (i % 3) * 0.35) + (i * Math.PI * 2) / count;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    const depth = 0.68 + (Math.sin(a) + 1) * 0.28;
    const px = x + lx * ct - ly * st;
    const py = y + lx * st + ly * ct;
    const tw = 0.42 + 0.52 * Math.abs(Math.sin(timeSec * 5.4 + i * 1.9));
    drawStardustPin(ctx, px, py, (0.58 + (i % 2) * 0.32) * depth, i % 2 === 0 ? c1 : c2, tw);
  }
  ctx.restore();
}
