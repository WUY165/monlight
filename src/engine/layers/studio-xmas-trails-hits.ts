import { hexToRgba } from "../../utils/color";
import { drawGlowStamp, drawSparkle4, drawTaperedRibbon } from "./studio-bloom";
import { safeLinearGrad } from "./studio-cursors-draw-utils";
import type { HitBurst } from "./studio-hit-draw-utils";
import { safeRoundRect } from "./studio-pets-draw-utils";
import type { TrailSample } from "./studio-trails";
import { drawXmasHollySprig, drawXmasSatinBow, drawXmasSnowflake, drawXmasStar5, drawXmasTreeSprite } from "./studio-xmas-fx-shapes";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export function renderXmasTrail(
  ctx: CanvasRenderingContext2D,
  trailId: string,
  pts: readonly TrailSample[],
  t: number,
  accent: string,
  ws: number,
): boolean {
  const n = pts.length;
  const tail = pts[0]!;
  const head = pts[n - 1]!;

  if (trailId === "t-xmas-snow") {
    const iceG = safeLinearGrad(ctx, tail.x, tail.y, head.x, head.y, [[0, "rgba(56,189,248,0)"], [0.55, hexToRgba(accent, 0.45)], [1, "#e0f2fe"]], accent);
    drawTaperedRibbon(ctx, pts, 11 * ws, iceG, 0.58, 1.25);
    drawTaperedRibbon(ctx, pts, 3.2 * ws, "#ffffff", 0.85, 1.25);
    for (let i = 1; i < n; i += 2) {
      const r = i / n;
      const p = pts[i]!;
      const ox = Math.sin(t * 2.4 + i * 1.1) * 7 * ws;
      const oy = (1 - r) * 11 * ws;
      if (i % 4 === 1) {
        drawXmasSnowflake(ctx, p.x + ox, p.y + oy, (3.4 + (i % 3) * 1.5) * r * ws, t * 2.2 + i, "#e0f2fe");
      } else {
        drawStardustPin(ctx, p.x - ox * 0.6, p.y + oy * 0.5, 5.2 * r * ws, "#bae6fd", 0.78 * r);
      }
    }
    return true;
  }

  if (trailId === "t-xmas-lights") {
    ctx.strokeStyle = "rgba(253,224,71,0.52)";
    ctx.lineWidth = 1.45 * ws;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    const cols = ["#ef4444", "#fde047", "#10b981", "#38bdf8", "#f472b6"] as const;
    for (let i = 2; i < n; i += 3) {
      const r = i / n;
      const p = pts[i]!;
      const col = cols[i % cols.length]!;
      const side = (i % 2 ? 4.8 : -4.8) * ws;
      const bx = p.x;
      const by = p.y + side;
      ctx.fillStyle = "#78350f";
      ctx.fillRect(bx - 1.2 * ws, p.y + side * 0.35 - 1 * ws, 2.4 * ws, 2.0 * ws);
      drawStardustPin(ctx, bx, by, 10 * r * ws, col, 0.72 * r);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(bx, by, 2.2 * r * ws, 3.1 * r * ws, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(bx - 0.6 * r * ws, by - 0.9 * r * ws, 0.8 * r * ws, 0, Math.PI * 2); ctx.fill();
    }
    return true;
  }

  if (trailId === "t-xmas-ribbon") {
    const redG = safeLinearGrad(ctx, tail.x, tail.y, head.x, head.y, [[0, "rgba(185,28,28,0)"], [0.5, "rgba(220,38,38,0.88)"], [1, "#f43f5e"]], "#ef4444");
    const goldG = safeLinearGrad(ctx, tail.x, tail.y, head.x, head.y, [[0, "rgba(251,191,36,0)"], [0.55, "rgba(253,224,71,0.94)"], [1, "#fffbeb"]], "#fde047");
    drawTaperedRibbon(ctx, pts, 13 * ws, goldG, 0.9, 1.25);
    drawTaperedRibbon(ctx, pts, 9.2 * ws, redG, 0.92, 1.25);
    drawTaperedRibbon(ctx, pts, 2.2 * ws, goldG, 0.96, 1.25);
    for (let i = 3; i < n; i += 4) {
      const r = i / n;
      drawSparkle4(ctx, pts[i]!.x, pts[i]!.y - 5 * ws, 3.4 * r * ws, "#fef08a");
    }
    drawXmasStar5(ctx, head.x, head.y, 6.6 * ws, "#fef08a");
    return true;
  }

  if (trailId === "t-xmas-holly") {
    const greenG = safeLinearGrad(ctx, tail.x, tail.y, head.x, head.y, [[0, "rgba(16,185,129,0)"], [0.7, "rgba(16,185,129,0.34)"], [1, "rgba(110,231,183,0.65)"]], "#10b981");
    drawTaperedRibbon(ctx, pts, 6.5 * ws, greenG, 0.55, 1.3);
    for (let i = 2; i < n; i += 3) {
      const r = i / n;
      const p = pts[i]!;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(i * 0.9 + t * 0.8);
      ctx.globalAlpha = r;
      drawXmasHollySprig(ctx, 0, 0, 0.72 * r * ws);
      ctx.restore();
      if (i % 2 === 0) drawStardustPin(ctx, p.x + 5 * ws, p.y - 4 * ws, 4.5 * r * ws, "#ffffff", 0.7 * r);
    }
    return true;
  }
  return false;
}

export function renderXmasHitBurst(ctx: CanvasRenderingContext2D, bt: HitBurst, p: number, easeOut: number, fade: number): boolean {
  const { id, x, y, power, seed } = bt;
  if (!id.startsWith("hit-xmas-")) return false;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(power, power);
  ctx.globalAlpha = fade;

  if (id === "hit-xmas-gift") {
    // 3D popping satin gift box + flying ribboned lid + star & candy confetti fountain!
    drawGlowStamp(ctx, 0, -4, 26 * easeOut, "#fbbf24", 0.42 * fade, true);
    ctx.fillStyle = "#dc2626"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1;
    ctx.beginPath(); safeRoundRect(ctx, -8.5, -2, 17, 12, 2.4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.fillRect(-2, -2, 4, 12);
    ctx.save();
    ctx.translate(easeOut * 4, -5 - easeOut * 17);
    ctx.rotate(easeOut * 0.75);
    ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#fde047";
    ctx.beginPath(); safeRoundRect(ctx, -10, -3.5, 20, 4.6, 1.8); ctx.fill(); ctx.stroke();
    drawXmasSatinBow(ctx, 0, -4.2, 0.58, "#fef08a", "#f59e0b");
    ctx.restore();
    const cols = ["#fde047", "#34d399", "#38bdf8", "#f43f5e", "#fbcfe8"] as const;
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2 + seed;
      const d = easeOut * (24 + (k % 3) * 12);
      const sx = Math.cos(a) * d;
      const sy = Math.sin(a) * d - easeOut * 9;
      if (k % 3 === 0) drawSparkle4(ctx, sx, sy, 4.2 * (1 - p * 0.35), "#ffffff");
      else drawXmasStar5(ctx, sx, sy, 3.8 * (1 - p * 0.4), cols[k % cols.length]!);
    }
  } else if (id === "hit-xmas-snow") {
    drawGlowStamp(ctx, 0, 0, 32 * easeOut, "#38bdf8", 0.48 * fade, true);
    ctx.strokeStyle = "rgba(186,230,253,0.72)";
    ctx.lineWidth = 1.6 * (1 - p * 0.6);
    ctx.beginPath(); ctx.arc(0, 0, easeOut * 30, 0, Math.PI * 2); ctx.stroke();
    drawXmasSnowflake(ctx, 0, 0, 9 + easeOut * 25, p * 1.5, "#f0f9ff");
    drawXmasSnowflake(ctx, 0, 0, 5 + easeOut * 14, -p * 2.1, "#7dd3fc");
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 + seed;
      const d = easeOut * 34;
      drawSparkle4(ctx, Math.cos(a) * d, Math.sin(a) * d, 3.2 * fade, "#e0f2fe");
    }
  } else if (id === "hit-xmas-tree") {
    ctx.strokeStyle = "rgba(253,224,71,0.55)";
    ctx.lineWidth = 1.5 * fade;
    ctx.beginPath(); ctx.ellipse(0, 10, easeOut * 24, easeOut * 7, 0, 0, Math.PI * 2); ctx.stroke();
    drawXmasTreeSprite(ctx, 0, 6 - easeOut * 11, 0.45 + easeOut * 0.68, p * 5, 1);
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 + seed;
      drawXmasStar5(ctx, Math.cos(a) * easeOut * 28, -14 + Math.sin(a) * easeOut * 18, 3.4 * fade, k % 2 ? "#fef08a" : "#6ee7b7");
    }
  } else {
    drawGlowStamp(ctx, 0, 0, 28 * easeOut, "#fbbf24", 0.44 * fade, true);
    for (const [rad, col, lw] of [[36, "#fde047", 2.4], [24, "#ef4444", 1.6], [14, "#fef08a", 1.2]] as const) {
      ctx.strokeStyle = col; ctx.lineWidth = lw * (1 - p * 0.55);
      ctx.beginPath(); ctx.arc(0, 0, easeOut * rad, 0, Math.PI * 2); ctx.stroke();
    }
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2 + seed;
      drawSparkle4(ctx, Math.cos(a) * easeOut * 30, Math.sin(a) * easeOut * 30, 3.6 * fade, "#fef08a");
    }
    ctx.font = "bold 12px serif"; ctx.fillStyle = "#fef08a";
    ctx.fillText("♪", easeOut * 22, -easeOut * 18);
    ctx.fillText("♫", -easeOut * 24, -easeOut * 14);
  }
  ctx.restore();
  return true;
}
