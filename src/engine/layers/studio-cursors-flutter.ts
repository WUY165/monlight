import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst } from "./studio-bloom";
import { safeLinearGrad } from "./studio-cursors-draw-utils";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

function glow(ctx: CanvasRenderingContext2D, color: string, blur = 10): void {
  drawGlowStamp(ctx, 0, 0, blur * 2.1, color, 0.34, true);
}

function drawGracefulButterfly(
  ctx: CanvasRenderingContext2D,
  t: number,
  sc: number,
  c1: string,
  c2: string,
  isMoving: boolean,
): void {
  ctx.save();
  ctx.scale(sc, sc);
  const fl = 0.44 + Math.abs(Math.sin(t * (isMoving ? 14 : 6.5))) * 0.56;
  for (const s of [-1, 1] as const) {
    ctx.save();
    ctx.scale(s * fl, 1);
    ctx.fillStyle = safeLinearGrad(ctx, 0, -14, 18, 12, [[0, "#ffffff"], [0.42, c1], [0.82, c2], [1, "#38bdf8"]], c1);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(0, -1); ctx.bezierCurveTo(15.5, -18.5, 22.5, -4, 3, 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(13.5, 4, 12.5, 14.5, 2, 8.2); ctx.fill(); ctx.stroke();
    drawStardustPin(ctx, 10.2, -5.2, 1.15, "#fef08a", 0.95);
    drawStardustPin(ctx, 7.2, 6.2, 0.85, "#ffffff", 0.85);
    ctx.restore();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -6.2); ctx.lineTo(0, 6.2); ctx.stroke();
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(0, -5.8); ctx.quadraticCurveTo(-3, -10, -5, -10.5); ctx.moveTo(0, -5.8); ctx.quadraticCurveTo(3, -10, 5, -10.5); ctx.stroke();
  ctx.restore();
}

export function renderButterflyAndRose(
  ctx: CanvasRenderingContext2D,
  id: string,
  timeSec: number,
  isMoving: boolean,
  color: string,
): boolean {
  if (id === "d-fairy") {
    glow(ctx, color, 10);
    const orbit = timeSec * (isMoving ? 4.8 : 2.2);
    ctx.save();
    ctx.translate(Math.cos(orbit) * 9, Math.sin(orbit) * 5 - 3);
    ctx.rotate(0.2);
    drawGracefulButterfly(ctx, timeSec, 1.02, color, "#f472b6", isMoving);
    ctx.restore();
    ctx.save();
    ctx.translate(-Math.cos(orbit) * 13, -Math.sin(orbit) * 6 + 6);
    ctx.rotate(-0.25);
    drawGracefulButterfly(ctx, timeSec + 1.2, 0.68, "#fde047", "#a855f7", isMoving);
    ctx.restore();
    return true;
  }

  if (id === "d-crystal-butterfly") {
    glow(ctx, color, 11);
    const fl = 0.52 + Math.sin(timeSec * (isMoving ? 14 : 6)) * 0.38;
    ctx.translate(0, Math.sin(timeSec * 3.8) * 3);
    for (const s of [-1, 1] as const) {
      ctx.save();
      ctx.scale(s * fl, 1);
      ctx.fillStyle = safeLinearGrad(ctx, 0, -14, 20, 2, [[0, "#ffffff"], [0.5, "#bae6fd"], [1, color]], "#bae6fd");
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.95;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14.5, -14.5); ctx.lineTo(20.5, -2); ctx.lineTo(5, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14.5, -14.5); ctx.moveTo(5, 3); ctx.lineTo(20.5, -2); ctx.stroke();
      ctx.fillStyle = safeLinearGrad(ctx, 0, 3, 16, 14, [[0, "#e0f2fe"], [0.6, color], [1, "#6366f1"]], color);
      ctx.beginPath(); ctx.moveTo(5, 3); ctx.lineTo(16.5, 8.2); ctx.lineTo(8.2, 14.5); ctx.lineTo(0, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawStardustPin(ctx, 13.5, -5.5, 1.05, "#ffffff", 0.95);
      ctx.restore();
    }
    drawDiamondFacet(ctx, 0, 1, 2.6, 7.2, 0, "#ffffff", "#bae6fd", color);
    drawOpticalStarburst(ctx, 0, -6.5, 4.4, timeSec, "#ffffff", 0.92);
    return true;
  }

  if (id === "d-butterfly-fan") {
    glow(ctx, color, 9);
    const open = 0.74 + Math.sin(timeSec * (isMoving ? 9 : 4)) * 0.22;
    ctx.fillStyle = safeLinearGrad(ctx, -18, -8, 18, 10, [[0, "#ffffff"], [0.45, `${color}cc`], [1, "#fde047"]], color);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 12, 22, -Math.PI * (0.5 + 0.36 * open), -Math.PI * (0.5 - 0.36 * open));
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(2.4, 17, 0.2, 21.5); ctx.stroke();
    drawGracefulButterfly(ctx, timeSec, 0.66, "#fde047", color, isMoving);
    return true;
  }

  if (id === "d-maid") {
    glow(ctx, color, 11);
    ctx.rotate(Math.sin(timeSec * (isMoving ? 5 : 2)) * 0.14);
    for (let layer = 3; layer >= 1; layer -= 1) {
      for (let k = 0; k < 5; k += 1) {
        const a = (k * Math.PI * 2) / 5 + layer * 0.42 + timeSec * (isMoving ? 1.4 : 0.45);
        const r = layer * 4.5;
        const cTop = layer === 3 ? "#1e3a8a" : layer === 2 ? color : "#e0f2fe";
        const cRim = layer === 1 ? "#ffffff" : "#bae6fd";
        ctx.fillStyle = safeLinearGrad(ctx, 0, 0, Math.cos(a) * r, Math.sin(a) * r, [[0, cTop], [1, cRim]], color);
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54, r * 0.66, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    drawOpticalStarburst(ctx, 0, 0, 5.4, timeSec * 1.5, "#ffffff", 0.95);
    for (let i = 0; i < 4; i += 1) {
      const a = timeSec * 2.4 + (i * Math.PI) / 2;
      drawStardustPin(ctx, Math.cos(a) * 18.5, Math.sin(a) * 18.5, 1.05, i % 2 === 0 ? "#ffffff" : "#bae6fd", 0.92);
    }
    return true;
  }

  return false;
}
