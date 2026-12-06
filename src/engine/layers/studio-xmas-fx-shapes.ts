import { drawGlowStamp, drawSparkle4 } from "./studio-bloom";
import { safeLinearGrad } from "./studio-cursors-draw-utils";
import { safeRoundRect } from "./studio-pets-draw-utils";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export function drawXmasStar5(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.43;
    const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawXmasSnowflake(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, col: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(0.85, r * 0.16);
  ctx.lineCap = "round";
  for (let k = 0; k < 6; k += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    ctx.moveTo(-r * 0.3, -r * 0.52); ctx.lineTo(0, -r * 0.78); ctx.lineTo(r * 0.3, -r * 0.52);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawXmasHollySprig(ctx: CanvasRenderingContext2D, x: number, y: number, sc = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  for (const s of [-1, 1] as const) {
    ctx.save();
    ctx.rotate(s * 0.42);
    ctx.fillStyle = safeLinearGrad(ctx, 0, -2, s * 8, 2, [[0, "#22c55e"], [1, "#15803d"]], "#16a34a");
    ctx.strokeStyle = "#064e3b";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 4, -4.2, s * 8.5, -0.6);
    ctx.quadraticCurveTo(s * 4.2, 3.8, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(187,247,208,0.65)";
    ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 6.8, -0.4); ctx.stroke();
    ctx.restore();
  }
  for (const [bx, by] of [[-1.6, 0.8], [1.6, 0.8], [0, -1.2]] as const) {
    ctx.fillStyle = "#ef4444";
    ctx.beginPath(); ctx.arc(bx, by, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(bx - 0.6, by - 0.6, 0.65, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawXmasSatinBow(ctx: CanvasRenderingContext2D, x: number, y: number, sc: number, colHi: string, colMid: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.strokeStyle = colMid;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-1.5, 1.5); ctx.quadraticCurveTo(-5, 8.5, -7.8, 13.5);
  ctx.moveTo(1.5, 1.5); ctx.quadraticCurveTo(5, 8.5, 7.8, 13.5);
  ctx.stroke();
  for (const s of [-1, 1] as const) {
    ctx.fillStyle = safeLinearGrad(ctx, 0, -5, s * 11, 5, [[0, colMid], [0.5, colHi], [1, colMid]], colHi);
    ctx.strokeStyle = "rgba(254,240,138,0.72)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 5.5, -8, s * 13.5, -5, s * 10.8, 1.5);
    ctx.bezierCurveTo(s * 9, 5.8, s * 3.5, 3.5, 0, 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#fef08a";
  ctx.beginPath(); ctx.arc(0, 0.4, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawXmasTreeSprite(ctx: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, lit = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  if (lit > 0.2) drawGlowStamp(ctx, 0, -3, 30, "#fbbf24", 0.3 * lit, true);

  ctx.fillStyle = "rgba(224,242,254,0.34)";
  ctx.beginPath(); ctx.ellipse(0, 16.5, 12.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#78350f";
  ctx.beginPath(); safeRoundRect(ctx, -3.2, 11, 6.4, 6.5, 1.5); ctx.fill();

  const tiers: readonly [number, number, number, string, string][] = [
    [16.2, 12.5, -1.5, "#065f46", "#10b981"],
    [13.0, 5.5, -8.5, "#047857", "#34d399"],
    [9.8, -1.5, -14.8, "#059669", "#6ee7b7"],
    [6.6, -7.8, -19.2, "#10b981", "#a7f3d0"],
  ];
  for (const [hw, yb, yt, cDark, cLight] of tiers) {
    ctx.fillStyle = safeLinearGrad(ctx, -hw, yt, hw, yb, [[0, cLight], [0.55, cDark], [1, "#064e3b"]], cLight);
    ctx.strokeStyle = "#064e3b";
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(0, yt);
    ctx.quadraticCurveTo(hw * 0.65, (yt + yb) * 0.52, hw, yb);
    ctx.quadraticCurveTo(hw * 0.5, yb + 2.8, 0, yb + 1.2);
    ctx.quadraticCurveTo(-hw * 0.5, yb + 2.8, -hw, yb);
    ctx.quadraticCurveTo(-hw * 0.65, (yt + yb) * 0.52, 0, yt);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(240,253,244,0.72)";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-hw + 1.2, yb - 0.3);
    ctx.quadraticCurveTo(0, yb + 2.6, hw - 1.2, yb - 0.3);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(254,240,138,0.9)";
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(-4.8, -8.5); ctx.quadraticCurveTo(0.5, -5.2, 5.8, -6.8);
  ctx.moveTo(-8.2, -1.2); ctx.quadraticCurveTo(0, 2.8, 8.8, -0.5);
  ctx.moveTo(-11.8, 6.2); ctx.quadraticCurveTo(0, 10.6, 12.2, 5.8);
  ctx.stroke();

  const bulbs: readonly [number, number, string][] = [
    [-3.2, -9.2, "#f43f5e"], [3.8, -8.0, "#38bdf8"], [-6.2, -1.8, "#fde047"], [0.5, 0.2, "#f472b6"],
    [6.8, -1.2, "#a855f7"], [-9.5, 6.2, "#38bdf8"], [-1.8, 8.0, "#fbbf24"], [5.2, 7.6, "#ef4444"], [10.4, 5.8, "#34d399"],
  ];
  bulbs.forEach(([bx, by, col], i) => {
    const on = lit * (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * 5.2 + i * 1.3)));
    if (on > 0.25) drawStardustPin(ctx, bx, by, 5.2 * on, col, 0.72 * on);
    ctx.fillStyle = on > 0.25 ? col : "#334155";
    ctx.beginPath(); ctx.arc(bx, by, 1.85, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(bx - 0.55, by - 0.55, 0.6, 0, Math.PI * 2); ctx.fill();
  });

  drawGlowStamp(ctx, 0, -21, 13 * (0.7 + lit * 0.35), "#fde047", 0.75 * lit, true);
  drawSparkle4(ctx, 0, -21, 8.2, "#ffffff");
  drawXmasStar5(ctx, 0, -21, 5.8, lit > 0.3 ? "#fef08a" : "#94a3b8");
  if (lit > 0.6) {
    drawSparkle4(ctx, Math.cos(t * 2.6) * 14, -4 + Math.sin(t * 2.6) * 8, 2.8, "#fef08a");
  }
  ctx.restore();
}
