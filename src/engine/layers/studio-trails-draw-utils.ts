import type { TrailSample } from "./studio-trails";

export interface TrailNormal {
  nx: number;
  ny: number;
  tx: number;
  ty: number;
  ang: number;
}

export function trailNormal(pts: readonly TrailSample[], i: number): TrailNormal {
  const p = pts[i]!;
  const prev = pts[Math.max(0, i - 1)]!;
  const dx = p.x - prev.x;
  const dy = p.y - prev.y;
  const len = Math.hypot(dx, dy) || 1;
  return { nx: -dy / len, ny: dx / len, tx: dx / len, ty: dy / len, ang: Math.atan2(dy, dx) };
}

export function spacedIndices(pts: readonly TrailSample[], minGapPx: number, startIdx = 2): number[] {
  const res: number[] = [];
  let lx = -9999;
  let ly = -9999;
  for (let i = startIdx; i < pts.length; i += 1) {
    const p = pts[i]!;
    if (lx < -9000 || Math.hypot(p.x - lx, p.y - ly) >= minGapPx) {
      res.push(i);
      lx = p.x;
      ly = p.y;
    }
  }
  return res;
}

export function drawStar4(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  if (r <= 0.4) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
  ctx.restore();
}

export function drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  if (r <= 0.4) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.62, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSakura5(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  col: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  for (let k = 0; k < 5; k += 1) {
    ctx.save();
    ctx.rotate((k * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-r * 0.46, -r * 0.82, -r * 0.16, -r);
    ctx.lineTo(0, -r * 0.72);
    ctx.lineTo(r * 0.16, -r);
    ctx.quadraticCurveTo(r * 0.46, -r * 0.82, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.7, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSnowflake6(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sz: number,
  rot: number,
  col: string,
  alpha: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.15;
  for (let k = 0; k < 3; k += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-sz, 0);
    ctx.lineTo(sz, 0);
    ctx.moveTo(sz * 0.55, -sz * 0.26);
    ctx.lineTo(sz * 0.86, 0);
    ctx.lineTo(sz * 0.55, sz * 0.26);
    ctx.moveTo(-sz * 0.55, -sz * 0.26);
    ctx.lineTo(-sz * 0.86, 0);
    ctx.lineTo(-sz * 0.55, sz * 0.26);
    ctx.stroke();
  }
  ctx.restore();
}

export function strokeCurve(ctx: CanvasRenderingContext2D, pts: readonly TrailSample[]): void {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i]!;
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
}
