import { clamp } from "../../utils/math";
import type { SpecialEntity, SpecialWorld } from "./special-physics";
import { renderMechaMonster } from "./special-render-funnels";
import { drawOpticalCross3D } from "./special-stardust-core";
import { drawStardustPin } from "./studio-xmas-tree3d-data";
import {
  drawAgarVirus,
  drawBraidedFirecracker,
  drawCartoonMouse,
  drawSpCoin,
  drawSpKoi,
  drawSpSakura5,
  drawSpStar4,
} from "./special-render-utils";

export function renderAnglerScene(
  ctx: CanvasRenderingContext2D,
  world: SpecialWorld,
  px: number,
  py: number,
  timeSec: number,
  elemScale = 1,
): void {
  const sc = clamp(elemScale, 0.6, 1.6);
  for (const e of world.entities) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale((e.vx < 0 ? -1 : 1) * sc, sc);
    const sw = Math.sin(timeSec * 7 + e.phase) * 4.2;
    const isPink = Math.round(e.phase) % 2 === 0;
    const col = isPink ? "#fb7185" : "#38bdf8";
    drawStardustPin(ctx, 0, 0, 14, col, 0.42);
    ctx.fillStyle = isPink ? "rgba(251,113,133,0.52)" : "rgba(56,189,248,0.52)";
    ctx.beginPath();
    ctx.moveTo(-7.5, 0);
    ctx.quadraticCurveTo(-16, -7.5 + sw * 0.4, -21, -4.8 + sw);
    ctx.quadraticCurveTo(-13.5, 0, -21, 4.8 + sw);
    ctx.quadraticCurveTo(-16, 7.5 + sw * 0.4, -7.5, 0);
    ctx.fill();
    const fg = ctx.createLinearGradient?.(-10, -4.5, 10, 4.5);
    if (fg) {
      fg.addColorStop(0, col); fg.addColorStop(0.6, "#fef3c7"); fg.addColorStop(1, isPink ? "#f43f5e" : "#0284c7");
      ctx.fillStyle = fg;
    } else ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(6.8, -1, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(7.1, -1.3, 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(px - 36 * sc, py - 16 * sc); ctx.quadraticCurveTo(px - 17 * sc, py - 14 * sc, px, py); ctx.stroke();
  ctx.strokeStyle = "rgba(224,242,254,0.78)"; ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.quadraticCurveTo((px + world.hookBob.x) * 0.5 - 5, (py + world.hookBob.y) * 0.5, world.hookBob.x, world.hookBob.y);
  ctx.stroke();
  drawOpticalCross3D(ctx, world.hookBob.x, world.hookBob.y + 3, 7 * sc, "#7dd3fc", 0.85);
}

export function renderSpecialEntities(
  ctx: CanvasRenderingContext2D,
  entities: readonly SpecialEntity[],
  specialId: string,
  playerRadius: number,
  timeSec: number,
  elemScale = 1,
): void {
  const sc = clamp(elemScale, 0.6, 1.6);
  for (let i = 0; i < entities.length; i += 1) {
    const e = entities[i]!;
    ctx.save();
    ctx.translate(e.x, e.y);
    if (sc !== 1) ctx.scale(sc, sc);

    if (specialId === "firework-spark") {
      drawBraidedFirecracker(ctx, timeSec, i);
    } else if (specialId === "magnet-vortex") {
      // 3D Spinning Stardust Astral Coin Ring + Golden Core!
      const spinX = 0.25 + 0.75 * Math.abs(Math.sin(timeSec * 3.8 + e.phase));
      drawStardustPin(ctx, 0, 0, 14, "#fde047", 0.55);
      for (let k = 0; k < 18; k += 1) {
        const a = (k / 18) * Math.PI * 2 + timeSec * 2;
        ctx.fillStyle = k % 3 === 0 ? "#ffffff" : "#fde047";
        ctx.globalAlpha = 0.88;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 9.5 * spinX, Math.sin(a) * 9.5, 0.92, 0, Math.PI * 2); ctx.fill();
      }
      drawSpCoin(ctx, timeSec, e.phase);
    } else if (specialId === "blade-slash") {
      drawStardustPin(ctx, 0, 0, 12, "#34d399", 0.36);
      ctx.rotate(Math.sin(timeSec * 2 + i) * 0.4);
      ctx.fillStyle = "rgba(52,211,153,0.52)"; ctx.strokeStyle = "#6ee7b7"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -6.8, 12, 0); ctx.quadraticCurveTo(0, 6.8, -12, 0); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ecfdf5"; ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(-8.5, 0); ctx.lineTo(8.5, 0); ctx.stroke();
    } else if (specialId === "bubble-pop") {
      // 3D Iridescent Stardust Rim Bubble!
      drawStardustPin(ctx, 0, 0, e.r * 1.9, e.color, 0.38);
      for (let k = 0; k < 20; k += 1) {
        const a = (k / 20) * Math.PI * 2 + timeSec * 1.4;
        ctx.fillStyle = k % 4 === 0 ? "#ffffff" : e.color;
        ctx.globalAlpha = 0.84;
        ctx.beginPath(); ctx.arc(Math.cos(a) * e.r * 1.12, Math.sin(a) * e.r * 1.12, 0.85, 0, Math.PI * 2); ctx.fill();
      }
      drawOpticalCross3D(ctx, -e.r * 0.38, -e.r * 0.38, Math.max(4.5, e.r * 0.55), "#ffffff", 0.88);
    } else if (specialId === "cat-mouse") {
      drawStardustPin(ctx, 0, 0, 11, "#fde68a", 0.3);
      drawCartoonMouse(ctx, e.vx, e.vy, i, timeSec, Math.hypot(e.vx, e.vy) > 0.14);
    } else if (specialId === "agar-orb") {
      drawStardustPin(ctx, 0, 0, e.r * 1.7, e.r > playerRadius ? "#fb7185" : "#34d399", 0.42);
      if (e.r > playerRadius) drawAgarVirus(ctx, e.r, timeSec + i);
      else {
        ctx.fillStyle = e.color; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (specialId === "mecha-funnels") {
      drawStardustPin(ctx, 0, 0, e.r * 1.8, "#f43f5e", 0.38);
      renderMechaMonster(ctx, e.r, e.seedsLeft);
    } else if (specialId === "koi-pond") {
      drawSpKoi(ctx, e.vx, e.vy, i, timeSec);
    } else if (specialId === "storm-cloud") {
      // Ionized Stardust Storm Nebula Cluster!
      drawStardustPin(ctx, 0, 0, 18, "#38bdf8", 0.45);
      for (let k = 0; k < 22; k += 1) {
        const a = (k / 22) * Math.PI * 2 + timeSec * 1.2;
        ctx.fillStyle = k % 3 === 0 ? "#fde047" : "#bae6fd";
        ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.arc(Math.cos(a) * (7 + (k % 3) * 3.2), Math.sin(a) * 4.5, 0.95, 0, Math.PI * 2); ctx.fill();
      }
      drawOpticalCross3D(ctx, 0, 2, 7.5, "#fde047", 0.85);
    } else if (specialId === "flower-bloom") {
      drawSpSakura5(ctx, 7.5, timeSec * 1.4 + i, e.color);
    } else if (specialId === "rhythm-orbs") {
      drawStardustPin(ctx, 0, 0, 15, e.color, 0.52);
      for (let k = 0; k < 14; k += 1) {
        const a = (k / 14) * Math.PI * 2 + timeSec * 2.2;
        ctx.fillStyle = k % 2 === 0 ? "#ffffff" : e.color; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 0.85, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center";
      ctx.fillText(i % 2 === 0 ? "♪" : "♫", 0, 5);
    } else {
      drawStardustPin(ctx, 0, 0, e.r * 1.9, e.color, 0.48);
      for (let k = 0; k < 16; k += 1) {
        const a = (k / 16) * Math.PI * 2 + timeSec * 2.4;
        ctx.fillStyle = k % 3 === 0 ? "#ffffff" : e.color; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(Math.cos(a) * e.r, Math.sin(a) * e.r, 0.9, 0, Math.PI * 2); ctx.fill();
      }
      drawSpStar4(ctx, 0, 0, 4.2, "#ffffff");
    }
    ctx.restore();
  }
}
