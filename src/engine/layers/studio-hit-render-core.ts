import { hexToRgba } from "../../utils/color";
import { drawDiamondFacet } from "./studio-bloom";
import {
  drawHitSakura5,
  drawHitStar4,
  drawImpactFlash,
  type HitBurst,
} from "./studio-hit-draw-utils";

export function renderCoreHitBurst(
  ctx: CanvasRenderingContext2D,
  bt: HitBurst,
  p: number,
  easeOut: number,
  fade: number,
): boolean {
  const { x, y, a, b, power, id, seed } = bt;

  if (id === "hit-ripple") {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 28 * easeOut * power);
    g.addColorStop(0, hexToRgba(a, 0.22));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 28 * easeOut * power, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 3; k += 1) {
      const kp = Math.max(0, (p - k * 0.13) / (1 - k * 0.13));
      if (kp <= 0) continue;
      const ke = 1 - Math.pow(1 - kp, 2.8);
      const rx = ke * (38 - k * 6) * power;
      ctx.globalAlpha = (1 - kp) * 0.92;
      ctx.strokeStyle = k === 1 ? b : a;
      ctx.lineWidth = (2.8 - k * 0.6) * (1 - kp * 0.5);
      ctx.beginPath();
      ctx.ellipse(x, y + 3, rx, rx * 0.66, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = fade;
    for (let i = 0; i < 8; i += 1) {
      const ang = (Math.PI * 2 * i) / 8 + seed;
      const dist = easeOut * (16 + (i % 2) * 12) * power;
      const arcY = -Math.sin(Math.min(1, p * 1.25) * Math.PI) * (10 + (i % 3) * 4);
      ctx.fillStyle = i % 2 === 0 ? "#e0f2fe" : a;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * dist, y + 3 + Math.sin(ang) * dist * 0.55 + arcY, 2.1 * (1 - p * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }

  if (id === "hit-ink-splash") {
    ctx.fillStyle = a;
    ctx.globalAlpha = fade * 0.34;
    ctx.beginPath();
    for (let i = 0; i <= 28; i += 1) {
      const ang = (i / 28) * Math.PI * 2;
      const rad = (8 + Math.sin(ang * 5 + seed) * 3 + Math.cos(ang * 9) * 2) * Math.min(1, easeOut * 1.6) * power;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.fill();
    ctx.globalAlpha = fade;
    for (let i = 0; i < 12; i += 1) {
      const ang = (Math.PI * 2 * i) / 12 + Math.sin(i * 3 + seed) * 0.28;
      const d1 = easeOut * (18 + (i % 4) * 7) * power;
      ctx.strokeStyle = a;
      ctx.lineWidth = (3.2 - (i % 3) * 0.7) * (1 - p * 0.65);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * 4, y + Math.sin(ang) * 4);
      ctx.lineTo(x + Math.cos(ang) * d1, y + Math.sin(ang) * d1);
      ctx.stroke();
      ctx.fillStyle = i % 5 === 0 ? b : a;
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * (d1 + 3.5), y + Math.sin(ang) * (d1 + 3.5), 1.6 * (1 - p * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x + 14, y - 10);
    ctx.rotate(-0.14);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-6, -6, 12, 12);
    ctx.strokeStyle = "#fef2f2";
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-3.8, -3.8, 7.6, 7.6);
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(0, 3.5);
    ctx.moveTo(-3.5, 0);
    ctx.lineTo(3.5, 0);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (id === "hit-sakura-gold") {
    const w = ctx.createRadialGradient(x, y, 2, x, y, 28 * easeOut);
    w.addColorStop(0, hexToRgba(a, 0.22));
    w.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = w;
    ctx.beginPath();
    ctx.arc(x, y, 28 * easeOut, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(251,207,232,0.6)";
    ctx.lineWidth = 2.2 * (1 - p);
    ctx.beginPath();
    ctx.arc(x, y, easeOut * 31 * power, p * 2, p * 2 + Math.PI * 1.45);
    ctx.stroke();
    for (let i = 0; i < 10; i += 1) {
      const ang = (Math.PI * 2 * i) / 10 + p * 0.9 + seed * 0.4;
      const dist = easeOut * (13 + (i % 3) * 9) * power;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist + p * 9;
      if (i % 3 === 0) {
        drawHitSakura5(ctx, px, py, (4.8 + (i % 2) * 1.6) * (1 - p * 0.3), p * 3 + i, "#fbcfe8");
      } else if (i % 3 === 1) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p * 4 + i);
        ctx.fillStyle = a;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-3, -5, -1, -6.5);
        ctx.lineTo(0, -4.5);
        ctx.lineTo(1, -6.5);
        ctx.quadraticCurveTo(3, -5, 0, 0);
        ctx.fill();
        ctx.restore();
      } else {
        drawDiamondFacet(ctx, px, py, 1.9, 3.0, p * 6 + i, "#fef9c3", b, "#d97706");
      }
    }
    return true;
  }

  if (id === "hit-pulse-gear") {
    drawImpactFlash(ctx, x, y, p, a, 18);
    const rad = (10 + easeOut * 22) * power;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p * 2.4);
    ctx.strokeStyle = a;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 12; k += 1) {
      const a0 = (k * Math.PI * 2) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * rad * 0.72, Math.sin(a0) * rad * 0.72);
      ctx.lineTo(Math.cos(a0) * rad * 0.96, Math.sin(a0) * rad * 0.96);
      ctx.stroke();
    }
    ctx.rotate(-p * 4.5);
    ctx.strokeStyle = b;
    ctx.lineWidth = 2.0;
    for (let k = 0; k < 4; k += 1) {
      const a0 = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 1.12, a0 + 0.18, a0 + Math.PI / 2 - 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * rad * 1.16, Math.sin(a0) * rad * 1.16);
      ctx.lineTo(Math.cos(a0) * rad * 1.34, Math.sin(a0) * rad * 1.34);
      ctx.stroke();
    }
    ctx.restore();
    drawHitStar4(ctx, x, y, (1 - p * 0.6) * 10 * power, "#ffffff");
    return true;
  }

  if (id === "hit-woodfish") {
    const bounce = p < 0.2 ? 1 - Math.sin((p / 0.2) * Math.PI) * 0.24 : 1;
    for (const delay of [0, 0.14]) {
      const kp = Math.max(0, (p - delay) / (1 - delay));
      if (kp > 0) {
        ctx.strokeStyle = delay === 0 ? a : b;
        ctx.lineWidth = 2.0 * (1 - kp);
        ctx.beginPath();
        ctx.arc(x, y + 8, (1 - Math.pow(1 - kp, 3)) * 31 * power, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(x, y + 9);
    ctx.scale(bounce, 2 - bounce);
    const wg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 13);
    wg.addColorStop(0, "#fef08a");
    wg.addColorStop(0.55, "#f59e0b");
    wg.addColorStop(1, "#b45309");
    ctx.fillStyle = wg;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11.5, 8.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#451a03";
    ctx.fillRect(-6, -1.2, 8.5, 2.4);
    ctx.beginPath();
    ctx.arc(4, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const mAng = p < 0.15 ? -0.15 + (p / 0.15) * 0.35 : 0.2 - Math.min(1, (p - 0.15) * 2.5) * 0.55;
    ctx.save();
    ctx.translate(x + 15, y - 3);
    ctx.rotate(mAng);
    ctx.strokeStyle = "#fcd34d";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, 6);
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-11, 6.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    const txt = power > 1.25 ? "功德 +9 ✨" : bt.right ? "福气 +1" : "功德 +1";
    if ("strokeText" in ctx) {
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 3.0;
      ctx.strokeText(txt, x, y - 8 - p * 25);
    }
    ctx.fillStyle = a;
    ctx.fillText(txt, x, y - 8 - p * 25);
    return true;
  }

  return false;
}
