import { hexToRgba } from "../../utils/color";
import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst, drawTaperedRibbon } from "./studio-bloom";
import type { TrailSample } from "./studio-trails";
import { drawDiamond, drawStar4, spacedIndices, trailNormal } from "./studio-trails-draw-utils";

export function renderCosmicTrail(
  ctx: CanvasRenderingContext2D,
  trailId: string,
  pts: readonly TrailSample[],
  timeSec: number,
  accentHex: string,
  widthScale = 1,
): void {
  const n = pts.length;
  const ws = Math.max(0.4, Math.min(2.2, widthScale));

  if (trailId === "t15") {
    for (let i = 2; i < n; i += 2) {
      const r = i / n;
      const p = pts[i]!;
      const hg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 17);
      hg.addColorStop(0, i % 4 === 0 ? `rgba(232,121,249,${r * 0.28})` : hexToRgba(accentHex, r * 0.28));
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
      ctx.fill();
    }
    const spots = spacedIndices(pts, 20, 2);
    for (let idx = 0; idx < spots.length; idx += 1) {
      const i = spots[idx]!;
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const drift = (idx % 2 === 0 ? 1 : -1) * (5 + (1 - r) * 8);
      const bx = p.x + nx * drift + Math.sin(timeSec * 2.2 + idx) * 3;
      const by = p.y + ny * drift - (1 - r) * 8;
      const br = 3.2 + ((idx * 3) % 4) * 0.9 * (0.6 + r * 0.5);
      const bg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, br * 0.1, bx, by, br);
      bg.addColorStop(0, "rgba(255,255,255,0.22)");
      bg.addColorStop(0.7, "rgba(232,121,249,0.08)");
      bg.addColorStop(1, idx % 2 === 0 ? hexToRgba(accentHex, 0.55) : "rgba(244,114,182,0.55)");
      ctx.fillStyle = bg;
      ctx.strokeStyle = idx % 2 === 0 ? hexToRgba(accentHex, 0.85) : "rgba(240,171,252,0.85)";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.arc(bx - br * 0.36, by - br * 0.36, Math.max(0.8, br * 0.24), 0, Math.PI * 2);
      ctx.fill();
      if (idx % 2 === 0) drawStar4(ctx, p.x - nx * 8, p.y - ny * 8, 3.8 * r, "#fef08a");
    }
    return;
  }

  ctx.globalCompositeOperation = "lighter";

  if (trailId === "t-meteor-dust") {
    const head = pts[n - 1]!;
    const tail = pts[0]!;
    drawGlowStamp(ctx, head.x, head.y, 26 * ws, accentHex, 0.45, true);
    const fill = typeof ctx.createLinearGradient === "function"
      ? (() => {
        const g = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        g.addColorStop(0, hexToRgba(accentHex, 0));
        g.addColorStop(0.55, hexToRgba(accentHex, 0.72));
        g.addColorStop(0.88, "rgba(125,211,252,0.92)");
        g.addColorStop(1, "#ffffff");
        return g;
      })()
      : accentHex;
    drawTaperedRibbon(ctx, pts, 13 * ws, fill, 0.42, 1.32);
    drawTaperedRibbon(ctx, pts, 5.8 * ws, fill, 0.92, 1.32);
    drawTaperedRibbon(ctx, pts, 2.2 * ws, "#ffffff", 0.95, 1.32);
    for (let i = 3; i < n - 1; i += 3) {
      const r = i / n;
      const p = pts[i]!;
      const ox = Math.sin(timeSec * 2.4 + i * 1.7) * 7.5 * (1 - r * 0.35) * ws;
      const oy = Math.cos(timeSec * 2.1 + i * 1.3) * 7.5 * (1 - r * 0.35) * ws;
      drawStar4(ctx, p.x + ox, p.y + oy, (2.6 * r + 0.7) * ws, i % 6 === 0 ? "#fde047" : "#e0f2fe");
    }
    drawOpticalStarburst(ctx, head.x, head.y, 9.6 * ws, timeSec * 2, "#ffffff", 0.96);
  } else if (trailId === "t5") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p0 = pts[i - 1]!;
      const p1 = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const w = Math.sin(r * Math.PI) * 9.5 + 1.5;
      const hue = (i * 11 - timeSec * 140) % 360;
      ctx.strokeStyle = `hsla(${(hue + 320) % 360},95%,68%,${r * 0.5})`;
      ctx.lineWidth = w * 0.45;
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * (w * 0.35), p0.y + ny * (w * 0.35));
      ctx.lineTo(p1.x + nx * (w * 0.35), p1.y + ny * (w * 0.35));
      ctx.stroke();
      ctx.strokeStyle = `hsla(${hue},95%,65%,${r * 0.85})`;
      ctx.lineWidth = w * 0.65;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${r * 0.85})`;
      ctx.lineWidth = Math.max(0.8, w * 0.22);
      ctx.beginPath();
      ctx.moveTo(p0.x - nx * 1.2, p0.y - ny * 1.2);
      ctx.lineTo(p1.x - nx * 1.2, p1.y - ny * 1.2);
      ctx.stroke();
      if (i % 4 === 0) drawDiamond(ctx, p1.x + nx * Math.sin(i * 4) * 6, p1.y + ny * Math.sin(i * 4) * 6, 3.5 * r, `hsla(${(hue + 50) % 360},95%,78%,0.95)`);
    }
    drawStar4(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 6.5, "#ffffff");
  } else if (trailId === "t8") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p0 = pts[i - 1]!;
      const p1 = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const w = Math.sin(r * Math.PI) * 9 + 1;
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.35);
      ctx.lineWidth = w * 1.4;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(232,121,249,${r * 0.8})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * w * 0.45, p0.y + ny * w * 0.45);
      ctx.lineTo(p1.x + nx * w * 0.45, p1.y + ny * w * 0.45);
      ctx.stroke();
    }
    for (const i of spacedIndices(pts, 20, 2)) {
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const ox = p.x + nx * Math.sin(timeSec * 3 + i) * 10;
      const oy = p.y + ny * Math.sin(timeSec * 3 + i) * 10;
      drawDiamond(ctx, ox, oy, 4.6 * r + 1.4, i % 2 === 0 ? accentHex : "#f472b6");
      drawDiamond(ctx, ox, oy, 2.0 * r + 0.5, "#ffffff");
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(timeSec * 1.8 + i);
      ctx.strokeStyle = `rgba(192,132,252,${r * 0.55})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 * (1 - r * 0.3), 4.2, 0, 0, Math.PI * 1.3);
      ctx.stroke();
      ctx.restore();
    }
    drawStar4(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 7.5, "#e879f9");
  } else if (trailId === "t16") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p0 = pts[i - 1]!;
      const p1 = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const bladeW = Math.pow(r, 0.7) * Math.sin(Math.min(1, r * 1.1) * Math.PI * 0.9) * 8.5 + 0.8;
      ctx.strokeStyle = `rgba(125,211,252,${r * 0.45})`;
      ctx.lineWidth = bladeW * 1.35;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.95);
      ctx.lineWidth = bladeW * 0.62;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(253,224,71,${r * 0.72})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(p0.x - nx * bladeW * 0.42, p0.y - ny * bladeW * 0.42);
      ctx.lineTo(p1.x - nx * bladeW * 0.42, p1.y - ny * bladeW * 0.42);
      ctx.stroke();
      if (i % 5 === 0) drawDiamond(ctx, p1.x + nx * 7, p1.y + ny * 7, 3.0 * r, "#ffffff");
    }
    drawStar4(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 9, "#ffffff");
  } else {
    drawTaperedRibbon(ctx, pts, 7.5 * ws, hexToRgba(accentHex, 0.32), 0.9, 1.3);
    for (const [off, col, lw] of [[-2.5, hexToRgba(accentHex, 0.72), 1.2], [2.5, "rgba(192,132,252,0.62)", 1.0]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw * ws;
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const { nx, ny } = trailNormal(pts, i);
        if (i === 0) ctx.moveTo(pts[i]!.x + nx * off, pts[i]!.y + ny * off);
        else ctx.lineTo(pts[i]!.x + nx * off, pts[i]!.y + ny * off);
      }
      ctx.stroke();
    }
    for (let i = 2; i < n; i += 3) {
      const r = i / n;
      const p = pts[i]!;
      const { ang, nx, ny } = trailNormal(pts, i);
      const d = Math.sin(i * 3.7 + timeSec * 6) * 8.5;
      drawDiamondFacet(ctx, p.x + nx * d, p.y + ny * d, (1.4 + r * 1.4) * ws, (2.6 + r * 2.2) * ws, ang + Math.PI / 2, "#ffffff", accentHex, "#7e22ce");
    }
    drawOpticalStarburst(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 7.4 * ws, timeSec * 2.5, "#ffffff", 0.94);
  }
}
