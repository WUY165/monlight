import type { SpecialEntity } from "./special-physics";
import { drawFighterJet, drawSpStar4 } from "./special-render-utils";

export function renderMechaMonster(ctx: CanvasRenderingContext2D, r: number, seedsLeft = 8): void {
  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = "#fda4af";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cute cyber devil-horns + glowingvisor + HP arc
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.moveTo(-5, -r + 1);
  ctx.lineTo(-8, -r - 4);
  ctx.lineTo(-2, -r + 0.5);
  ctx.moveTo(5, -r + 1);
  ctx.lineTo(8, -r - 4);
  ctx.lineTo(2, -r + 0.5);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(-3.8, -2, 2.5, 2.4);
  ctx.fillRect(1.3, -2, 2.5, 2.4);
  const hpPct = Math.max(0.15, Math.min(1, seedsLeft / 8));
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r + 3.2, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * hpPct);
  ctx.stroke();
}

export function renderMechaFunnelFunnels(
  ctx: CanvasRenderingContext2D,
  entities: readonly SpecialEntity[],
  px: number,
  py: number,
  timeSec: number,
  accentColor: string,
): void {
  const orbitR = 28;
  for (let k = 0; k < 3; k += 1) {
    const a = timeSec * 2.5 + (k * Math.PI * 2) / 3;
    const fx = px + Math.cos(a) * orbitR;
    const fy = py + Math.sin(a) * orbitR;
    const target = entities[k % Math.max(1, entities.length)];
    const dist = target ? Math.hypot(target.x - px, target.y - py) : 999;

    if (target && dist < 175) {
      ctx.save();
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      drawSpStar4(ctx, target.x, target.y, 5.5, "#fde047");
      ctx.restore();
    }

    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(target && dist < 175 ? Math.atan2(target.y - fy, target.x - fx) : a + Math.PI * 0.5);
    drawFighterJet(ctx, k === 0 ? accentColor : "#e879f9");
    ctx.restore();
  }
}
