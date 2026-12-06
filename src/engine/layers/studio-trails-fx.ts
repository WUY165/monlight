import { hexToRgba } from "../../utils/color";
import { drawDiamondFacet, drawOpticalStarburst, drawTaperedRibbon } from "./studio-bloom";
import type { TrailSample } from "./studio-trails";
import {
  drawDiamond,
  drawSakura5,
  drawSnowflake6,
  drawStar4,
  spacedIndices,
  strokeCurve,
  trailNormal,
} from "./studio-trails-draw-utils";
import { renderDreamStyleTrail } from "./studio-trails-dream";

export function renderParticleStyleTrail(
  ctx: CanvasRenderingContext2D,
  trailId: string,
  pts: readonly TrailSample[],
  timeSec: number,
  accentHex: string,
  ws = 1,
): boolean {
  const n = pts.length;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (trailId === "t-ink-wash") {
    for (let i = 2; i < n; i += 2) {
      const r = i / n;
      const p = pts[i]!;
      const rad = Math.sin(r * Math.PI) * 11 + 2;
      const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, rad);
      g.addColorStop(0, hexToRgba(accentHex, r * 0.22));
      g.addColorStop(1, hexToRgba(accentHex, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    const bristles: readonly [number, number, number, number][] = [
      [-2.8, 1.3, 0.42, 4],
      [-1.1, 2.2, 0.72, 7],
      [0, 4.4, 0.96, 1],
      [1.6, 1.7, 0.6, 5],
      [3.1, 1.0, 0.38, 3],
    ];
    for (const [off, wBase, al, mod] of bristles) {
      for (let i = 1; i < n; i += 1) {
        const r = i / n;
        if (mod > 1 && (i + Math.round(off * 3)) % mod === 0) continue;
        const { nx, ny } = trailNormal(pts, i);
        const pn = trailNormal(pts, i - 1);
        const bell = Math.pow(r, 0.65) * Math.sin(Math.min(1, r * 1.15) * Math.PI * 0.85);
        ctx.strokeStyle = hexToRgba(accentHex, r * al);
        ctx.lineWidth = Math.max(0.45, bell * wBase);
        ctx.beginPath();
        ctx.moveTo(pts[i - 1]!.x + pn.nx * off, pts[i - 1]!.y + pn.ny * off);
        ctx.lineTo(pts[i]!.x + nx * off, pts[i]!.y + ny * off);
        ctx.stroke();
      }
    }
    for (const i of spacedIndices(pts, 18, 3)) {
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const sp = Math.sin(i * 4.3) * 8.5;
      ctx.fillStyle = hexToRgba(accentHex, r * 0.75);
      ctx.beginPath();
      ctx.arc(p.x + nx * sp, p.y + ny * sp, 1.1, 0, Math.PI * 2);
      ctx.fill();
      if (i % 2 === 0) {
        drawDiamondFacet(ctx, p.x - nx * 5.5, p.y - ny * 5.5, 2.1 * r + 0.6, 2.1 * r + 0.6, Math.PI / 4, "#fca5a5", "#ef4444", "#991b1b");
      }
    }
    return true;
  }

  if (trailId === "t-bamboo-leaf") {
    ctx.strokeStyle = hexToRgba(accentHex, 0.6);
    ctx.lineWidth = 2.0;
    strokeCurve(ctx, pts);
    for (const i of spacedIndices(pts, 20, 3)) {
      const r = i / n;
      const p = pts[i]!;
      ctx.save();
      ctx.translate(p.x + Math.sin(timeSec * 3 + i) * 4, p.y + (1 - r) * 9);
      ctx.rotate(Math.sin(timeSec * 2 + i) * 0.6);
      ctx.globalAlpha = r;
      for (const ang of [-0.35, 0.25]) {
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = ang < 0 ? accentHex : "#86efac";
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.quadraticCurveTo(0, -3.5, 7, 0);
        ctx.quadraticCurveTo(0, 3.5, -7, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    return true;
  }

  if (trailId === "t-spring-couplet") {
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p0 = pts[i - 1]!;
      const p1 = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const wave = Math.sin(i * 0.55 - timeSec * 6) * 2.2 * Math.sin(r * Math.PI);
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.95);
      ctx.lineWidth = Math.sin(r * Math.PI) * 6.5 + 1.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(253,224,71,${r * 0.88})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * wave, p0.y + ny * wave);
      ctx.lineTo(p1.x + nx * wave, p1.y + ny * wave);
      ctx.stroke();
    }
    for (const i of spacedIndices(pts, 28, 3)) {
      const r = i / n;
      const p = pts[i]!;
      const lx = p.x;
      const ly = p.y + 8;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(lx, ly - 3);
      ctx.stroke();
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.ellipse(lx, ly + 1, 3.6, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(lx - 2.2, ly - 4, 4.4, 1.4);
      ctx.fillRect(lx - 2.0, ly + 5, 4.0, 1.3);
      ctx.strokeStyle = "rgba(253,224,71,0.85)";
      ctx.lineWidth = 0.7;
      for (const tx of [-1.4, 0, 1.4]) {
        ctx.beginPath();
        ctx.moveTo(lx + tx, ly + 6.3);
        ctx.lineTo(lx + tx * 1.4 + Math.sin(timeSec * 5 + i) * 1.5, ly + 11.5);
        ctx.stroke();
      }
      drawStar4(ctx, p.x + Math.sin(i * 4) * 7, p.y - 4, 2.2 * r, "#fef08a");
    }
    return true;
  }

  if (trailId === "t-frost-flake") {
    drawTaperedRibbon(ctx, pts, 9.5 * ws, hexToRgba(accentHex, 0.34), 0.9, 1.25);
    drawTaperedRibbon(ctx, pts, 2.0 * ws, "rgba(240,249,255,0.88)", 0.95, 1.2);
    const spots = spacedIndices(pts, 22, 2);
    for (let idx = 0; idx < spots.length; idx += 1) {
      const i = spots[idx]!;
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const off = (idx % 2 === 0 ? -1 : 1) * (5 + (1 - r) * 6);
      const sz = (4.2 + (idx % 2 === 0 ? 3.2 : 1.4) * r) * ws;
      drawSnowflake6(ctx, p.x + nx * off * 0.5, p.y + (1 - r) * 8 + ny * off * 0.4, sz, timeSec * 0.9 + idx, idx % 2 === 0 ? "#ffffff" : accentHex, 0.25 + r * 0.75);
      drawDiamond(ctx, p.x - nx * 7, p.y - ny * 7, 2.4 * r * ws, accentHex);
    }
    drawOpticalStarburst(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 6.2 * ws, timeSec * 1.6, "#ffffff", 0.9);
    return true;
  }

  if (trailId === "t-sakura-silk") {
    drawTaperedRibbon(ctx, pts, 5.2 * ws, hexToRgba(accentHex, 0.42), 0.92, 1.2);
    drawTaperedRibbon(ctx, pts, 1.4 * ws, "#ffffff", 0.85, 1.2);
    const spots = spacedIndices(pts, 20, 2);
    for (let idx = 0; idx < spots.length; idx += 1) {
      const i = spots[idx]!;
      const r = i / n;
      const p = pts[i]!;
      const { nx } = trailNormal(pts, i);
      const sway = Math.sin(timeSec * 2.4 + idx) * 7;
      const drop = (1 - r) * 13;
      ctx.save();
      ctx.globalAlpha = 0.25 + r * 0.75;
      if (idx % 2 === 0) {
        drawSakura5(ctx, p.x + nx * 4 + sway * 0.4, p.y + drop * 0.5, 5.2 * r + 2.2, timeSec * 1.1 + idx, "#fbcfe8");
      } else {
        ctx.translate(p.x - nx * 6 - sway * 0.7, p.y + drop);
        ctx.rotate(timeSec * 2.0 + idx);
        ctx.fillStyle = accentHex;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-3.2, -5.2, -1.2, -6.8);
        ctx.lineTo(0, -4.8);
        ctx.lineTo(1.2, -6.8);
        ctx.quadraticCurveTo(3.2, -5.2, 0, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    return true;
  }

  return renderDreamStyleTrail(ctx, trailId, pts, timeSec, accentHex, ws);
}
