import { hexToRgba } from "../../utils/color";
import { drawGlowStamp, drawOpticalStarburst, drawTaperedRibbon } from "./studio-bloom";
import { renderCosmicTrail } from "./studio-trails-cosmic";
import { drawStar4, spacedIndices, strokeCurve, trailNormal } from "./studio-trails-draw-utils";
import { renderParticleStyleTrail } from "./studio-trails-fx";
import { renderXmasTrail } from "./studio-xmas-fx";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export interface TrailSample {
  x: number;
  y: number;
  speed?: number;
}

export function renderStudioTrail(
  ctx: CanvasRenderingContext2D,
  trailId: string,
  pts: readonly TrailSample[],
  timeSec: number,
  isMoving: boolean,
  accentHex: string,
  moveSpeed = 0,
  widthScale = 1,
): void {
  if (trailId === "none" || pts.length < 3) return;
  const n = pts.length;
  const ws = Math.max(0.4, Math.min(2.2, widthScale));
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (renderXmasTrail(ctx, trailId, pts, timeSec, accentHex, ws)) {
    ctx.restore();
    return;
  }

  for (let i = 2; i < n; i += 3) {
    const r = i / n;
    const p = pts[i]!;
    const { nx, ny } = trailNormal(pts, i);
    const drift = Math.sin(timeSec * 3.8 + i * 1.9) * 5.2 * (1 - r * 0.35) * ws;
    drawStardustPin(ctx, p.x + nx * drift, p.y + ny * drift, (0.55 + r * 0.45) * ws, i % 2 === 0 ? "#ffffff" : accentHex, r * 0.72);
  }

  if (renderParticleStyleTrail(ctx, trailId, pts, timeSec, accentHex, ws)) {
    ctx.restore();
    return;
  }

  if (trailId === "t-string-wave") {
    const idleK = isMoving ? 1 : 0.25;
    const cols = [
      hexToRgba(accentHex, 0.45),
      hexToRgba(accentHex, 0.72),
      "#fde047",
      hexToRgba(accentHex, 0.72),
      hexToRgba(accentHex, 0.45),
    ];
    for (let s = 0; s < 5; s += 1) {
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const r = i / Math.max(1, n - 1);
        const p = pts[i]!;
        const { nx, ny } = trailNormal(pts, i);
        const env = Math.sin(r * Math.PI);
        const pluck = Math.sin(timeSec * 4.5 - i * 0.16 + s * 0.7) * 4.2 * env * idleK;
        const spread = (s - 2) * (2.6 + env * 1.4) + pluck;
        const px = p.x + nx * spread;
        const py = p.y + ny * spread;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = cols[s]!;
      ctx.lineWidth = s === 2 ? 1.6 : 0.95;
      ctx.stroke();
    }
    for (const i of spacedIndices(pts, 26, 3)) {
      drawOpticalStarburst(ctx, pts[i]!.x, pts[i]!.y, 3.8 * ws, timeSec * 2 + i, "#fef08a", 0.88);
    }
    ctx.restore();
    return;
  }

  if (trailId === "t-air-wake") {
    for (let i = 2; i < n; i += 2) {
      const r = i / n;
      const p = pts[i]!;
      const prev = pts[i - 1]!;
      const ang = Math.atan2(p.y - prev.y, p.x - prev.x);
      const vib = Math.sin(timeSec * 36 + i * 1.9) * 1.3 * r;
      const spdScale = Math.min(1.5, 0.65 + ((p.speed ?? moveSpeed) || 6) * 0.03);
      const rad = ((1 - r) * 18 + 6) * spdScale;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.74);
      ctx.lineWidth = Math.max(0.9, 2.2 * r);
      ctx.beginPath();
      ctx.ellipse(-(1 - r) * 5, 0, Math.max(2, rad * 0.52 + vib), Math.max(2, rad + vib), 0, Math.PI * 0.48, Math.PI * 1.52);
      ctx.stroke();
      ctx.restore();
    }
    drawStar4(ctx, pts[n - 2]!.x, pts[n - 2]!.y - 6, 3.8, "#fef08a");
    ctx.restore();
    return;
  }

  if (trailId === "t2") {
    ctx.globalCompositeOperation = "lighter";
    const layers: readonly [string, number, number, number][] = [
      ["rgba(168,85,247,0.55)", 4.6, 22, 7.5],
      [hexToRgba(accentHex, 0.85), 2.2, 29, 5.5],
      ["#ffffff", 1.1, 35, 3.2],
    ];
    for (const [colBolt, lw, freq, amp] of layers) {
      ctx.strokeStyle = colBolt;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const { nx, ny } = trailNormal(pts, i);
        const j = i < n - 1 ? Math.sin(timeSec * freq + i * 7.3) * amp * Math.sin((i / n) * Math.PI) : 0;
        const px = pts[i]!.x + nx * j;
        const py = pts[i]!.y + ny * j;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (const i of spacedIndices(pts, 22, 3)) {
      if (i >= n - 2) continue;
      const p = pts[i]!;
      const a1 = Math.sin(timeSec * 24 + i * 3.1) * 1.3;
      const mx = p.x + Math.cos(a1) * 8;
      const my = p.y + Math.sin(a1) * 8;
      const ex = mx + Math.cos(a1 + (i % 2 ? 0.65 : -0.65)) * 7;
      const ey = my + Math.sin(a1 + (i % 2 ? 0.65 : -0.65)) * 7;
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex, ey, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawOpticalStarburst(ctx, pts[n - 1]!.x, pts[n - 1]!.y, 7.2 * ws, timeSec * 3, "#bae6fd", 0.95);
  } else if (trailId === "t-cross-laser") {
    const head = pts[n - 1]!;
    const tail = pts[0]!;
    drawGlowStamp(ctx, head.x, head.y, 24 * ws, accentHex, 0.44, true);
    ctx.globalCompositeOperation = "lighter";
    const laserFill = typeof ctx.createLinearGradient === "function"
      ? (() => {
        const g = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        g.addColorStop(0, hexToRgba(accentHex, 0));
        g.addColorStop(0.55, hexToRgba(accentHex, 0.62));
        g.addColorStop(0.9, "rgba(34,211,238,0.92)");
        g.addColorStop(1, "#ffffff");
        return g;
      })()
      : accentHex;
    drawTaperedRibbon(ctx, pts, 11 * ws, laserFill, 0.46, 1.25);
    drawTaperedRibbon(ctx, pts, 4.4 * ws, laserFill, 0.92, 1.25);
    drawTaperedRibbon(ctx, pts, 1.8 * ws, "#ffffff", 0.96, 1.25);
    for (const k of [n - 2, n - 5]) {
      if (k < 2) continue;
      const p = pts[k]!;
      const { tx, ty, nx, ny } = trailNormal(pts, k);
      const sp = (k === n - 2 ? 9 : 6) * ws;
      ctx.strokeStyle = "rgba(253,164,175,0.85)";
      ctx.lineWidth = 1.2 * ws;
      ctx.beginPath();
      ctx.moveTo(p.x - tx * sp + nx * sp, p.y - ty * sp + ny * sp);
      ctx.lineTo(p.x, p.y);
      ctx.lineTo(p.x - tx * sp - nx * sp, p.y - ty * sp - ny * sp);
      ctx.stroke();
    }
    drawOpticalStarburst(ctx, head.x, head.y, 8.8 * ws, timeSec * 2, "#ffffff", 0.96);
  } else if (trailId === "t-railgun") {
    ctx.globalCompositeOperation = "lighter";
    for (const side of [-3.5, 3.5]) {
      ctx.strokeStyle = hexToRgba(accentHex, 0.6);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const { nx, ny } = trailNormal(pts, i);
        const px = pts[i]!.x + nx * side;
        const py = pts[i]!.y + ny * side;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.0;
    strokeCurve(ctx, pts);
    for (const i of spacedIndices(pts, 20, 2)) {
      const r = i / n;
      const p = pts[i]!;
      const { ang } = trailNormal(pts, i);
      const ry = 13 * (0.65 + r * 0.35);
      const spin = timeSec * 5 + i;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.5, ry, 0, spin, spin + Math.PI * 1.45);
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.2, ry * 0.72, 0, -spin, -spin + Math.PI * 1.2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (trailId === "t12") {
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = hexToRgba(accentHex, 0.45);
    ctx.lineWidth = 1.2;
    strokeCurve(ctx, pts);
    for (let i = 1; i < n; i += 1) {
      const r = i / n;
      const p = pts[i]!;
      const { nx, ny } = trailNormal(pts, i);
      const h = (2.2 + Math.pow(Math.abs(Math.sin(timeSec * 7.5 + i * 0.55)), 1.4) * 10.5) * r;
      ctx.strokeStyle = hexToRgba(accentHex, r * 0.85);
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(p.x - nx * h, p.y - ny * h);
      ctx.lineTo(p.x + nx * h, p.y + ny * h);
      ctx.stroke();
      if (h > 5) {
        ctx.fillStyle = `rgba(224,242,254,${r})`;
        ctx.beginPath();
        ctx.arc(p.x + nx * (h + 2.5), p.y + ny * (h + 2.5), 1.0, 0, Math.PI * 2);
        ctx.arc(p.x - nx * (h + 2.5), p.y - ny * (h + 2.5), 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    renderCosmicTrail(ctx, trailId, pts, timeSec, accentHex, ws);
  }

  ctx.restore();
}
