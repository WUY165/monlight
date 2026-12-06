import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst, drawStardustCrown } from "./studio-bloom";
import { renderAstralCompanion } from "./studio-cursors-astral";
import { safeLinearGrad, safeRadialGrad } from "./studio-cursors-draw-utils";
import {
  renderFireflySpiritV2,
  renderInkDragonV2,
  renderPaperBoatCompanion,
  renderPlasmaAndAstrolabe,
} from "./studio-cursors-extra";
import { renderButterflyAndRose } from "./studio-cursors-flutter";
import { renderMythicCompanion } from "./studio-cursors-mythic";
import { renderStaticVectorCursor } from "./studio-cursors-static";
import { renderXmasHero } from "./studio-xmas-fx";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export { renderStaticVectorCursor };

function glow(ctx: CanvasRenderingContext2D, color: string, blur = 10): void {
  drawGlowStamp(ctx, 0, 0, blur * 2.1, color, 0.34, true);
}

export function renderDynamicCompanion(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  vx: number,
  vy: number,
  timeSec: number,
  isMoving: boolean,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);

  if (renderXmasHero(ctx, id, timeSec, isMoving, color)) {
    ctx.restore();
    return;
  }

  drawStardustCrown(ctx, 0, 0, 19.5, 8.2, Math.sin(timeSec * 0.65) * 0.36, timeSec, isMoving ? 6 : 4, color, "#fef08a");

  if (id === "d-paper-boat") {
    renderPaperBoatCompanion(ctx, vx, vy, timeSec, isMoving, color);
  } else if (id === "d-dragon") {
    renderInkDragonV2(ctx, timeSec, isMoving, color);
  } else if (id === "d-plasma-orb" || id === "d-yinyang") {
    renderPlasmaAndAstrolabe(ctx, id, timeSec, isMoving, color);
  } else if (id === "d-firefly") {
    renderFireflySpiritV2(ctx, timeSec, color);
  } else if (id === "d-ink-carp") {
    glow(ctx, color, 10);
    ctx.strokeStyle = "rgba(186,230,253,0.34)";
    ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.arc(0, 0, isMoving ? 11.5 : 14.5, 0, Math.PI * 2); ctx.stroke();
    const spd = isMoving ? 8.2 : 3.0;
    const cols = [
      { body: "#ffffff", mid: "#bae6fd", fin: "rgba(224,242,254,0.82)", eye: "#0284c7" },
      { body: "#fef08a", mid: color, fin: "rgba(251,113,133,0.82)", eye: "#be123c" },
    ];
    cols.forEach((c, idx) => {
      const a = timeSec * spd + idx * Math.PI;
      const r = isMoving ? 10.5 : 13.5;
      const wag = Math.sin(timeSec * 10.5 + idx * Math.PI) * 3.8;
      ctx.save();
      ctx.translate(Math.cos(a) * r, Math.sin(a) * r);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = c.fin;
      ctx.beginPath();
      ctx.moveTo(-4.8, 0); ctx.quadraticCurveTo(-10.5, -5.2 + wag, -15, -4.2 + wag);
      ctx.quadraticCurveTo(-9.5, 0, -15, 4.2 + wag); ctx.quadraticCurveTo(-10.5, 5.2 + wag, -4.8, 0);
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(1.2, -4.4, 3.4, 1.45, -0.52, 0, Math.PI * 2); ctx.ellipse(1.2, 4.4, 3.4, 1.45, 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = safeLinearGrad(ctx, 7.5, 0, -6.5, 0, [[0, c.body], [0.55, c.mid], [1, c.fin]], c.mid);
      ctx.beginPath(); ctx.moveTo(7.6, 0); ctx.bezierCurveTo(4.8, -4.2, -2, -3.5, -6.2, wag * 0.2); ctx.bezierCurveTo(-2, 3.5, 4.8, 4.2, 7.6, 0); ctx.fill();
      ctx.fillStyle = c.eye;
      ctx.beginPath(); ctx.arc(4.8, -1.6, 0.75, 0, Math.PI * 2); ctx.arc(4.8, 1.6, 0.75, 0, Math.PI * 2); ctx.fill();
      drawStardustPin(ctx, -15, wag, 0.95, "#ffffff", 0.9);
      ctx.restore();
    });
  } else if (id === "d-mecha") {
    glow(ctx, color, 10);
    ctx.save(); ctx.rotate(timeSec * 1.8);
    ctx.strokeStyle = "rgba(56,189,248,0.52)"; ctx.setLineDash?.([4, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash?.([]); ctx.restore();
    const beamFlash = 0.4 + Math.abs(Math.sin(timeSec * 9)) * 0.52;
    for (let k = 0; k < 3; k += 1) {
      const a = timeSec * (isMoving ? 4.2 : 1.9) + (k * Math.PI * 2) / 3;
      const r = isMoving ? 13.5 : 15.5;
      const fx = Math.cos(a) * r;
      const fy = Math.sin(a) * r;
      ctx.strokeStyle = `rgba(103,232,249,${beamFlash})`; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(0, 0); ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(a + Math.PI);
      drawGlowStamp(ctx, -6.5, 0, 6.5, "#fde047", 0.5, true);
      ctx.fillStyle = "#0f172a"; ctx.strokeStyle = k === 0 ? color : "#e879f9"; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(8.5, 0); ctx.lineTo(-4.2, -5.2); ctx.lineTo(-1.8, 0); ctx.lineTo(-4.2, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(6.5, 0); ctx.lineTo(0, -1.8); ctx.lineTo(0, 1.8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    drawDiamondFacet(ctx, 0, 0, 3.2, 3.2, timeSec * 2, "#fef08a", color, "#0284c7");
    drawOpticalStarburst(ctx, 0, 0, 5.5, timeSec, "#ffffff", 0.9);
  } else if (id === "d-jelly") {
    glow(ctx, color, 11);
    ctx.rotate(isMoving ? Math.atan2(vy, vx) + Math.PI * 0.5 : Math.sin(timeSec * 3.2) * 0.14);
    const pulse = isMoving ? 9.8 + Math.sin(timeSec * 14) * 2 : 11.8 + Math.sin(timeSec * 4.5) * 2;
    for (let k = -2; k <= 2; k += 1) {
      ctx.strokeStyle = k % 2 === 0 ? "#f0abfc" : color;
      ctx.lineWidth = k === 0 ? 1.7 : 1.05;
      const w1 = Math.sin(timeSec * 6.2 + k) * 5.2;
      const ex = k * 3.5 + w1 * 0.55;
      ctx.beginPath(); ctx.moveTo(k * 3.4, 0); ctx.bezierCurveTo(k * 4 + w1, 8, k * 3 - w1, 14, ex, 19.5); ctx.stroke();
      drawStardustPin(ctx, ex, 19.5, 0.85, "#fef08a", 0.9);
    }
    ctx.fillStyle = safeRadialGrad(ctx, 0, -4, 1, 0, 0, pulse, [[0, "rgba(255,255,255,0.92)"], [0.5, `${color}bb`], [1, "rgba(192,132,252,0.35)"]], `${color}aa`);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, pulse, Math.PI, 0);
    ctx.quadraticCurveTo(pulse * 0.5, 2.4, 0, 0.5); ctx.quadraticCurveTo(-pulse * 0.5, 2.4, -pulse, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.ellipse(-pulse * 0.36, -pulse * 0.48, 2.4, 1.1, -0.5, 0, Math.PI * 2); ctx.fill();
  } else if (renderButterflyAndRose(ctx, id, timeSec, isMoving, color)) {
    // Handled by butterfly & blooming rose renderer
  } else if (renderMythicCompanion(ctx, id, vx, vy, timeSec, isMoving, color)) {
    // Handled by mythic beasts & floral companions
  } else if (renderAstralCompanion(ctx, id, vx, timeSec, isMoving, color)) {
    // Handled by astral, arcane & 4D cyber companions
  } else if (id === "d-snow-sprite") {
    renderStaticVectorCursor(ctx, "frost-crystal", 0, 0, color);
    ctx.rotate(timeSec * (isMoving ? 5.2 : 2.0));
    for (let k = 0; k < 4; k += 1) {
      const a = (k * Math.PI) / 2;
      drawOpticalStarburst(ctx, Math.cos(a) * 18.5, Math.sin(a) * 18.5, 3.8, a, "#e0f2fe", 0.88);
    }
  }
  ctx.restore();
}
