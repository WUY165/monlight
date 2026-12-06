export interface HitBurst {
  id: string;
  x: number;
  y: number;
  a: string;
  b: string;
  right: boolean;
  power: number;
  ageSec: number;
  durSec: number;
  seed: number;
}

export interface HitWheelParticle {
  kind: "petal" | "dot";
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  life: number;
  decay: number;
  color: string;
}

export function drawHitStar4(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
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

export function drawHitSakura5(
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
  ctx.arc(0, 0, Math.max(0.7, r * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHitHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, col: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.4);
  ctx.bezierCurveTo(-s * 1.15, -s * 0.3, -s * 0.68, -s * 1.18, 0, -s * 0.48);
  ctx.bezierCurveTo(s * 0.68, -s * 1.18, s * 1.15, -s * 0.3, 0, s * 0.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.beginPath();
  ctx.ellipse(-s * 0.34, -s * 0.5, s * 0.18, s * 0.11, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHitSnow6(ctx: CanvasRenderingContext2D, x: number, y: number, sz: number, rot: number, col: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.3;
  for (let k = 0; k < 3; k += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-sz, 0);
    ctx.lineTo(sz, 0);
    ctx.moveTo(sz * 0.52, -sz * 0.28);
    ctx.lineTo(sz * 0.85, 0);
    ctx.lineTo(sz * 0.52, sz * 0.28);
    ctx.moveTo(-sz * 0.52, -sz * 0.28);
    ctx.lineTo(-sz * 0.85, 0);
    ctx.lineTo(-sz * 0.52, sz * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawImpactFlash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  p: number,
  col: string,
  rMax = 22,
): void {
  if (p > 0.22) return;
  const fp = 1 - p / 0.22;
  const r = Math.max(1, rMax * fp);
  const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.45, col);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
