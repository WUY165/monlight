import { hexToRgba } from "../../utils/color";
import {
  drawHitHeart,
  drawHitSnow6,
  drawHitStar4,
  drawImpactFlash,
  type HitBurst,
} from "./studio-hit-draw-utils";

export function renderBloomHitBurst(
  ctx: CanvasRenderingContext2D,
  bt: HitBurst,
  p: number,
  easeOut: number,
): boolean {
  const { x, y, a, b, power, id, seed } = bt;

  if (id === "hit-electro-arc") {
    drawImpactFlash(ctx, x, y, p, a, 24);
    ctx.strokeStyle = a;
    ctx.lineWidth = 2.0 * (1 - p);
    ctx.beginPath();
    ctx.arc(x, y, easeOut * 27 * power, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const ang = (Math.PI * 2 * i) / 8 + seed;
      const len = (10 + easeOut * 23) * power;
      const m1x = x + Math.cos(ang + 0.3) * len * 0.42;
      const m1y = y + Math.sin(ang + 0.3) * len * 0.42;
      const m2x = x + Math.cos(ang - 0.2) * len * 0.76;
      const m2y = y + Math.sin(ang - 0.2) * len * 0.76;
      const ex = x + Math.cos(ang) * len;
      const ey = y + Math.sin(ang) * len;
      ctx.strokeStyle = i % 2 === 0 ? a : b;
      ctx.lineWidth = 2.6 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(m1x, m1y);
      ctx.lineTo(m2x, m2y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(m2x, m2y);
      ctx.lineTo(m2x + Math.cos(ang + 0.7) * 7, m2y + Math.sin(ang + 0.7) * 7);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(m1x, m1y);
      ctx.lineTo(m2x, m2y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    drawHitStar4(ctx, x, y, (1 - p * 0.65) * 11, "#ffffff");
    return true;
  }

  if (id === "hit-heart-pop") {
    const hg = ctx.createRadialGradient(x, y, 2, x, y, 26 * easeOut);
    hg.addColorStop(0, hexToRgba(a, 0.22));
    hg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(x, y, 26 * easeOut, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 9; i += 1) {
      const ang = -Math.PI / 2 + (i - 4) * 0.48 + Math.sin(seed + i) * 0.2;
      const dist = easeOut * (16 + (i % 3) * 8) * power;
      const hx = x + Math.cos(ang) * dist;
      const hy = y + 4 + Math.sin(ang) * dist - p * 9;
      if (i % 3 !== 1) {
        drawHitHeart(ctx, hx, hy, (5.5 + (i % 2) * 2.0) * (1 - p * 0.25), Math.sin(p * 4 + i) * 0.25, i % 2 === 0 ? a : "#fb7185");
      } else {
        const br = 4.6 + (i % 3) * 1.4;
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.strokeStyle = b;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(hx, hy, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx - br * 0.35, hy - br * 0.35, br * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawHitStar4(ctx, x, y - 4, (1 - p * 0.5) * 8, "#fef08a");
    return true;
  }

  if (id === "hit-frost-shatter") {
    drawImpactFlash(ctx, x, y, p, a, 20);
    drawHitSnow6(ctx, x, y, (7 + easeOut * 16) * power, p * 1.2, "#ffffff");
    drawHitSnow6(ctx, x, y, (4 + easeOut * 10) * power, -p * 1.6 + 0.5, a);
    ctx.strokeStyle = a;
    ctx.lineWidth = 1.8 * (1 - p);
    ctx.beginPath();
    ctx.arc(x, y, easeOut * 29 * power, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const ang = (Math.PI * 2 * i) / 8 + seed * 0.3;
      const dist = (6 + easeOut * 25) * power;
      ctx.save();
      ctx.translate(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist);
      ctx.rotate(ang);
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(0, -2.8);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(0, 2.8);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    return true;
  }

  return false;
}
