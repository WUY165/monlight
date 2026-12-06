import { hexToRgba } from "../../utils/color";
import { drawHitStar4, drawImpactFlash, type HitBurst } from "./studio-hit-draw-utils";

export function renderExtraHitBurst(
  ctx: CanvasRenderingContext2D,
  bt: HitBurst,
  p: number,
  easeOut: number,
  fade: number,
): void {
  const { x, y, a, b, power, id, seed } = bt;

  if (id === "hit-rune-stamp") {
    const rad = (11 + easeOut * 22) * power;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p * 1.4);
    ctx.strokeStyle = a;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = b;
    ctx.lineWidth = 1.2;
    for (let t0 = 0; t0 < 2; t0 += 1) {
      ctx.beginPath();
      for (let k = 0; k <= 3; k += 1) {
        const ang = (k * Math.PI * 2) / 3 + t0 * (Math.PI / 3);
        const px = Math.cos(ang) * rad * 0.8;
        const py = Math.sin(ang) * rad * 0.8;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.rotate(-p * 3.0);
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 1.0;
    const s = rad * 0.38;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    for (let k = 0; k < 12; k += 1) {
      const ang = (k * Math.PI * 2) / 12;
      ctx.strokeStyle = a;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * rad * 0.85, Math.sin(ang) * rad * 0.85);
      ctx.lineTo(Math.cos(ang) * rad * 0.99, Math.sin(ang) * rad * 0.99);
      ctx.stroke();
    }
    ctx.restore();
    drawHitStar4(ctx, x, y, (1 - p * 0.35) * 8, b);
    return;
  }

  if (id === "hit-firefly-burst") {
    const eg = ctx.createRadialGradient(x, y, 2, x, y, 26 * easeOut);
    eg.addColorStop(0, hexToRgba(a, 0.25));
    eg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(x, y, 26 * easeOut, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 11; i += 1) {
      const ang = (Math.PI * 2 * i) / 11 + seed + Math.sin(p * 4 + i) * 0.38;
      const dist = easeOut * (14 + (i % 3) * 9) * power;
      const fx = x + Math.cos(ang) * dist;
      const fy = y + Math.sin(ang) * dist - p * 6;
      const p0 = Math.max(0, easeOut - 0.22) * (14 + (i % 3) * 9) * power;
      ctx.strokeStyle = `rgba(190,242,100,${fade * 0.65})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * p0, y + Math.sin(ang) * p0 - p * 4);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, 7);
      fg.addColorStop(0, "#fef9c3");
      fg.addColorStop(0.5, hexToRgba(a, 0.5));
      fg.addColorStop(1, "rgba(52,211,153,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (id === "hit-sword-slash") {
    drawImpactFlash(ctx, x, y, p, a, 24);
    for (const [rot, col] of [[-0.65, a], [0.55, b]] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot + seed * 0.15);
      ctx.strokeStyle = col;
      ctx.lineWidth = 6 * (1 - p);
      ctx.beginPath();
      ctx.arc(0, 12, (16 + easeOut * 16) * power, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2 * (1 - p * 0.4);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 8; i += 1) {
      const ang = (Math.PI * 2 * i) / 8 + seed;
      drawHitStar4(ctx, x + Math.cos(ang) * easeOut * 31 * power, y + Math.sin(ang) * easeOut * 31 * power, 3.8 * (1 - p), i % 2 ? b : "#ffffff");
    }
    return;
  }

  if (id === "hit-supernova") {
    drawImpactFlash(ctx, x, y, p, b, 26);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35 + p * 0.45);
    ctx.strokeStyle = b;
    ctx.lineWidth = 3.2 * (1 - p);
    ctx.beginPath();
    ctx.ellipse(0, 0, (12 + easeOut * 25) * power, (4 + easeOut * 8) * power, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = a;
    ctx.lineWidth = 1.4 * (1 - p);
    ctx.beginPath();
    ctx.ellipse(0, 0, (15 + easeOut * 29) * power, (5 + easeOut * 10) * power, 0, Math.PI * 0.1, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();
    drawHitStar4(ctx, x, y, (18 - p * 6) * power, a);
    drawHitStar4(ctx, x, y, (13 - p * 4) * power, "#ffffff");
    for (let i = 0; i < 10; i += 1) {
      const ang = (Math.PI * 2 * i) / 10 + p * 2.5;
      drawHitStar4(ctx, x + Math.cos(ang) * easeOut * 29 * power, y + Math.sin(ang) * easeOut * 29 * power, 3.4 * (1 - p), i % 2 === 0 ? a : b);
    }
    return;
  }

  if (id === "hit-phoenix-flare") {
    drawImpactFlash(ctx, x, y, p, b, 22);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(x, y + 6);
      ctx.scale(dir, 1);
      for (const [m, lw, col] of [[1, 4.5, "#ef4444"], [0.76, 3.0, a], [0.55, 1.8, b]] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw * (1 - p * 0.5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(15 * easeOut * m, -26 * easeOut * m, 30 * easeOut * m * power, -11 * easeOut * m);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < 10; i += 1) {
      const ang = -Math.PI / 2 + (i - 4.5) * 0.34;
      drawHitStar4(ctx, x + Math.cos(ang) * easeOut * 25, y + Math.sin(ang) * easeOut * 31, 3.4 * (1 - p), i % 2 ? b : a);
    }
    return;
  }

  if (id === "hit-prism-shatter") {
    // Upgraded #14 Jewel Prism Shatter: chromatic separated rings + 6 rainbow light rays + 3D multi-faceted diamonds
    drawImpactFlash(ctx, x, y, p, "#ffffff", 22);
    ctx.strokeStyle = "rgba(56,189,248,0.6)";
    ctx.lineWidth = 2.0 * (1 - p);
    ctx.beginPath();
    ctx.arc(x - 1.5, y, easeOut * 28 * power, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(244,114,182,0.6)";
    ctx.beginPath();
    ctx.arc(x + 1.5, y, easeOut * 29 * power, 0, Math.PI * 2);
    ctx.stroke();
    for (let r0 = 0; r0 < 6; r0 += 1) {
      const ang = (Math.PI * 2 * r0) / 6 + seed * 0.25;
      ctx.strokeStyle = `hsla(${(r0 * 60 + p * 120) % 360},95%,75%,${fade * 0.55})`;
      ctx.lineWidth = 2.4 * (1 - p * 0.6);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * 4, y + Math.sin(ang) * 4);
      ctx.lineTo(x + Math.cos(ang) * (10 + easeOut * 26) * power, y + Math.sin(ang) * (10 + easeOut * 26) * power);
      ctx.stroke();
    }
    for (let i = 0; i < 10; i += 1) {
      const ang = (Math.PI * 2 * i) / 10 + seed;
      const dist = easeOut * (12 + (i % 3) * 9) * power;
      const hue = (i * 36 + p * 160) % 360;
      ctx.save();
      ctx.translate(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist);
      ctx.rotate(p * 4.5 + i);
      ctx.fillStyle = `hsla(${hue},95%,72%,${fade * 0.9})`;
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(4.2, 0);
      ctx.lineTo(0, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `hsla(${(hue + 35) % 360},90%,48%,${fade * 0.85})`;
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(-4.2, 0);
      ctx.lineTo(0, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (id === "hit-music-pop") {
    const rad = (10 + easeOut * 16) * power;
    ctx.strokeStyle = a;
    ctx.lineWidth = 1.4 * (1 - p);
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 16; k += 1) {
      const ang = (k * Math.PI * 2) / 16 + p;
      const bh = (2.5 + Math.abs(Math.sin(p * 9 + k * 0.8)) * 7) * (1 - p * 0.5);
      ctx.strokeStyle = k % 2 === 0 ? a : b;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
      ctx.lineTo(x + Math.cos(ang) * (rad + bh), y + Math.sin(ang) * (rad + bh));
      ctx.stroke();
    }
    ctx.font = "bold 13px system-ui";
    ctx.textAlign = "center";
    for (let i = 0; i < 6; i += 1) {
      const ang = -Math.PI / 2 + (i - 2.5) * 0.52;
      const d = easeOut * (22 + (i % 2) * 7) * power;
      ctx.fillStyle = i % 2 === 0 ? b : a;
      ctx.fillText(i % 2 === 0 ? "♪" : "♫", x + Math.cos(ang) * d, y + Math.sin(ang) * d - p * 6);
    }
    return;
  }

  // hit-paw-stamp or fallback
  const sc = (0.72 + Math.sin(Math.min(1, p * 2.8) * Math.PI * 0.5) * 0.38) * power;
  ctx.strokeStyle = a;
  ctx.lineWidth = 1.6 * (1 - p);
  ctx.beginPath();
  ctx.arc(x, y, easeOut * 28 * power, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y + 1);
  ctx.scale(sc, sc);
  ctx.fillStyle = a;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, 4.5, 8.6, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const [tx, ty] of [[-9, -2.5], [-3.3, -7.8], [3.3, -7.8], [9, -2.5]] as const) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, 2.8, 3.6, tx * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.arc(tx - 0.7, ty - 1, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = a;
  }
  ctx.restore();
  for (let i = 0; i < 5; i += 1) {
    const ang = -Math.PI / 2 + (i - 2) * 0.7;
    drawHitStar4(ctx, x + Math.cos(ang) * easeOut * 27, y + Math.sin(ang) * easeOut * 27, 3.8 * (1 - p), b);
  }
}
