import type { SpecialWorld } from "./special-physics";
import { renderConstellationStage } from "./special-constellation-render";
import { renderSpecialCursorHead, renderSpecialMicroTrail } from "./special-render-cursors";
import { renderAnglerScene, renderSpecialEntities } from "./special-render-entities";
import { renderMechaFunnelFunnels } from "./special-render-funnels";
import { drawOpticalCross3D } from "./special-stardust-core";
import { renderStardustCosmos } from "./special-stardust-cosmos";
import { renderStardustNature } from "./special-stardust-nature";
import { renderXmasGame } from "./studio-xmas-games";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export function renderSpecialWorld(
  ctx: CanvasRenderingContext2D,
  world: SpecialWorld,
  specialId: string,
  timeSec: number,
  px: number,
  py: number,
  pvx: number,
  pvy: number,
  w: number,
  h: number,
  accentColor: string,
  elemScale = 1,
): void {
  if (renderXmasGame(ctx, world, specialId, timeSec, px, py, w, h, accentColor, elemScale)) return;
  if (renderStardustCosmos(ctx, world, specialId, timeSec, px, py, w, h, accentColor, elemScale)) return;
  if (renderStardustNature(ctx, world, specialId, timeSec, px, py, w, h, accentColor, elemScale)) return;

  if (specialId === "stealth-invisible") {
    for (const b of world.bursts) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.globalAlpha = Math.max(0, b.life * 0.4);
      ctx.beginPath(); ctx.arc(b.x, b.y, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (specialId === "constellation") {
    renderConstellationStage(ctx, world, timeSec, w, h, elemScale);
  }

  renderSpecialMicroTrail(ctx, world.trail, specialId, timeSec, accentColor);

  // Shimmering 3D Stardust Sub-Particles (Rings, Lightning Bolts, Crescent Slashes)
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const sp of world.subParticles) {
    const life = Math.max(0, sp.life);
    if (sp.kind === "bolt") {
      const mx = (sp.x + sp.vx) * 0.5 + Math.sin(timeSec * 28) * 10;
      const my = (sp.y + sp.vy) * 0.5;
      ctx.strokeStyle = sp.color; ctx.globalAlpha = life; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(mx, my); ctx.lineTo(sp.vx, sp.vy); ctx.stroke();
      drawOpticalCross3D(ctx, sp.vx, sp.vy, 11 * life, "#ffffff", life);
      continue;
    }
    if (sp.kind === "xslash") {
      for (const r0 of [-0.65, 0.55]) {
        ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(r0);
        const rad = (1 - life) * 26 + 12;
        for (let k = 0; k < 16; k += 1) {
          const a = Math.PI * (1.18 + (k / 15) * 0.64);
          ctx.fillStyle = k % 3 === 0 ? "#ffffff" : "#22d3ee"; ctx.globalAlpha = life * 0.9;
          ctx.beginPath(); ctx.arc(Math.cos(a) * rad, 12 + Math.sin(a) * rad, 1.15, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      continue;
    }
    if (sp.kind === "ring") {
      const rad = (1 - life) * 32 + 6;
      for (let k = 0; k < 28; k += 1) {
        const a = (k / 28) * Math.PI * 2 + timeSec * 0.8;
        ctx.fillStyle = k % 4 === 0 ? "#ffffff" : sp.color; ctx.globalAlpha = life * 0.82;
        ctx.beginPath(); ctx.arc(sp.x + Math.cos(a) * rad, sp.y + Math.sin(a) * rad, 0.95, 0, Math.PI * 2); ctx.fill();
      }
      continue;
    }
    ctx.save();
    ctx.translate(sp.x, sp.y); ctx.rotate(sp.rot); ctx.globalAlpha = life;
    if (sp.kind === "half-leaf") {
      ctx.fillStyle = "rgba(52,211,153,0.78)"; ctx.strokeStyle = "#86efac"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, -6.5 * sp.side, 9, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      drawStardustPin(ctx, 0, 0, 6.5 * life, sp.color, life);
    }
    ctx.restore();
  }

  for (const b of world.bursts) {
    const life = Math.max(0, b.life);
    drawStardustPin(ctx, b.x, b.y, (5.2 * life + 1.5) * elemScale, b.color, life * 0.88);
  }
  ctx.restore();

  if (specialId === "angler-hook") {
    renderAnglerScene(ctx, world, px, py, timeSec, elemScale);
  } else if (specialId !== "constellation") {
    renderSpecialEntities(ctx, world.entities, specialId, world.playerRadius, timeSec, elemScale);
  }

  if (specialId === "mecha-funnels") {
    renderMechaFunnelFunnels(ctx, world.entities, px, py, timeSec, accentColor);
  }

  renderSpecialCursorHead(ctx, specialId, world.playerRadius, timeSec, px, py, pvx, pvy, accentColor);
}
