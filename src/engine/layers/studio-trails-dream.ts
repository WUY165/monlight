import { hexToRgba } from "../../utils/color";
import { drawDiamondFacet, drawOpticalStarburst, drawTaperedRibbon } from "./studio-bloom";
import type { TrailSample } from "./studio-trails";
import { drawStar4, spacedIndices, trailNormal } from "./studio-trails-draw-utils";

export function renderDreamStyleTrail(
  ctx: CanvasRenderingContext2D,
  trailId: string,
  pts: readonly TrailSample[],
  timeSec: number,
  accentHex: string,
  ws = 1,
): boolean {
  const n = pts.length;

  if (trailId === "t-firefly-moss") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.28);
      ctx.lineWidth = Math.sin(r * Math.PI) * 5 + 0.8;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1]!.x, pts[i - 1]!.y);
      ctx.lineTo(pts[i]!.x, pts[i]!.y);
      ctx.stroke();
    }
    for (const i of spacedIndices(pts, 14, 2)) {
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const off = Math.sin(timeSec * 2.8 + i * 1.4) * 11;
      const fx = p.x + nx * off;
      const fy = p.y + ny * off - (1 - r) * 5;
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 7 + i * 1.7);
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.55 * pulse);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fx - Math.cos(timeSec * 2 + i) * 7, fy - Math.sin(timeSec * 2 + i) * 4);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      const fg = ctx.createRadialGradient(fx, fy, 0.4, fx, fy, 8);
      fg.addColorStop(0, `rgba(254,249,195,${r * pulse})`);
      fg.addColorStop(0.45, hexToRgba(accentHex, r * 0.45 * pulse));
      fg.addColorStop(1, "rgba(52,211,153,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath();
      ctx.arc(fx, fy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }

  if (trailId === "t-phoenix-ribbon") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p0 = pts[i - 1]!;
      const p1 = pts[i]!;
      const { nx, ny, tx, ty } = trailNormal(pts, i);
      const w = Math.sin(r * Math.PI) * 9 + 1.2;
      ctx.strokeStyle = `rgba(239,68,68,${r * 0.72})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      const fw = Math.sin(i * 0.45 - timeSec * 8) * 3.5;
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.85);
      ctx.lineWidth = w * 0.55;
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * fw, p0.y + ny * fw);
      ctx.lineTo(p1.x + nx * fw, p1.y + ny * fw);
      ctx.stroke();
      ctx.strokeStyle = `rgba(254,240,138,${r * 0.95})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p0.x - nx * fw * 0.5, p0.y - ny * fw * 0.5);
      ctx.lineTo(p1.x - nx * fw * 0.5, p1.y - ny * fw * 0.5);
      ctx.stroke();
      if (i % 4 === 0 && r > 0.2) {
        ctx.strokeStyle = `rgba(251,146,60,${r * 0.8})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(p1.x - tx * 6 + nx * 8, p1.y - ty * 6 + ny * 8, p1.x - tx * 12 + nx * 10, p1.y - ty * 12 + ny * 10);
        ctx.stroke();
      }
      if (i % 3 === 0) drawStar4(ctx, p1.x + nx * Math.sin(i * 5) * 9, p1.y - 6, 2.5 * r, "#fde047");
    }
    drawOpticalStarburst(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 8.0 * ws, timeSec * 2.4, "#fef08a", 0.95);
    return true;
  }

  if (trailId === "t-nebula-dust") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p = pts[i]!;
      const curtH = (12 + Math.sin(timeSec * 3 + i * 0.35) * 7) * Math.sin(r * Math.PI);
      const ag = ctx.createLinearGradient(p.x, p.y - curtH, p.x, p.y + curtH * 0.5);
      ag.addColorStop(0, "rgba(168,85,247,0)");
      ag.addColorStop(0.35, `rgba(168,85,247,${r * 0.34})`);
      ag.addColorStop(0.68, hexToRgba(accentHex, r * 0.45));
      ag.addColorStop(1, hexToRgba(accentHex, 0));
      ctx.strokeStyle = ag;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - curtH);
      ctx.lineTo(p.x, p.y + curtH * 0.5);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.8);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1]!.x, pts[i - 1]!.y + 2);
      ctx.lineTo(p.x, p.y + 2);
      ctx.stroke();
      if (i % 4 === 0) drawStar4(ctx, p.x + Math.sin(i * 4) * 8, p.y - curtH * 0.4, 3.0 * r, "#ffffff");
    }
    return true;
  }

  if (trailId === "t-butterfly-trail") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.35);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1]!.x, pts[i - 1]!.y);
      ctx.lineTo(pts[i]!.x, pts[i]!.y);
      ctx.stroke();
    }
    const spots = spacedIndices(pts, 26, 2);
    for (let idx = 0; idx < spots.length; idx += 1) {
      const i = spots[idx]!;
      const r = i / n;
      const p = pts[i]!;
      const { ang, nx, ny } = trailNormal(pts, i);
      const off = (idx % 2 === 0 ? 1 : -1) * 7;
      const fl = 0.35 + Math.abs(Math.sin(timeSec * 9 + idx)) * 0.65;
      ctx.save();
      ctx.translate(p.x + nx * off, p.y + ny * off - (1 - r) * 5);
      ctx.rotate(ang + 0.25);
      ctx.scale(1, fl);
      ctx.fillStyle = idx % 2 === 0 ? accentHex : "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(-1.5, -3.8, 4.4, 2.8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(-1.5, 3.8, 4.4, 2.8, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.ellipse(-3.5, -2.0, 2.4, 1.5, -0.2, 0, Math.PI * 2);
      ctx.ellipse(-3.5, 2.0, 2.4, 1.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0);
      ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  if (trailId === "t-gold-foil") {
    drawTaperedRibbon(ctx, pts, 8.8 * ws, "rgba(30,41,59,0.84)", 0.92, 1.22);
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p0 = pts[i - 1]!;
      const p1 = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const kv = Math.sin(i * 0.9) * 1.8;
      ctx.strokeStyle = hexToRgba(accentHex, r);
      ctx.lineWidth = 1.5 * ws;
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * kv, p0.y + ny * kv);
      ctx.lineTo(p1.x + nx * kv, p1.y + ny * kv);
      ctx.stroke();
      if (i % 3 === 0) {
        drawDiamondFacet(
          ctx,
          p1.x + Math.sin(i * 5) * 9,
          p1.y + Math.cos(i * 4) * 8,
          (1.6 + r * 1.1) * ws,
          (2.5 + r * 1.5) * ws,
          i + timeSec * 1.8,
          "#fef9c3",
          "#fde047",
          "#d97706",
        );
      }
    }
    drawOpticalStarburst(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 6.8 * ws, timeSec * 2, "#fef08a", 0.92);
    return true;
  }

  if (trailId === "t-music-score") {
    for (let s = -2; s <= 2; s += 1) {
      ctx.strokeStyle = s === 0 ? hexToRgba(accentHex, 0.55) : "rgba(192,132,252,0.32)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const p = pts[i]!;
        const { nx, ny } = trailNormal(pts, i);
        if (i === 0) ctx.moveTo(p.x + nx * s * 2.5, p.y + ny * s * 2.5);
        else ctx.lineTo(p.x + nx * s * 2.5, p.y + ny * s * 2.5);
      }
      ctx.stroke();
    }
    ctx.font = "bold 13px system-ui";
    const spots = spacedIndices(pts, 22, 2);
    for (let idx = 0; idx < spots.length; idx += 1) {
      const i = spots[idx]!;
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const bob = Math.sin(timeSec * 4 + idx) * 4;
      ctx.globalAlpha = r;
      ctx.fillStyle = idx % 2 === 0 ? "#fde047" : accentHex;
      ctx.fillText(idx % 2 === 0 ? "♪" : "♫", p.x + nx * (4 + bob) - 4, p.y + ny * (4 + bob));
    }
    return true;
  }

  return false;
}
