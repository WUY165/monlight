import { getConstellationDef } from "../../presets/vault-constellations";
import { clamp } from "../../utils/math";
import type { ConstellationCrest, SpecialWorld } from "./special-physics";
import { drawConstellationSilhouette } from "./special-constellation-silhouettes";
import {
  drawOpticalCross3D,
  makeXmasRng,
  renderDeepStarfield3D,
  resolvePlaygroundMood,
} from "./special-stardust-core";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

const ARMILLARY_GRAINS = (() => {
  const rnd = makeXmasRng(20261717);
  return Array.from({ length: 840 }, (_, i) => ({
    ring: i % 3,
    a: (i / 280) * Math.PI * 2,
    sz: 0.58 + rnd() * 0.88,
    glow: i % 10 === 0,
    ph: rnd() * 6.28,
  }));
})();

const EDGE_SPARKS = (() => {
  const rnd = makeXmasRng(20261818);
  return Array.from({ length: 140 }, (_, i) => ({
    edgeSlot: i,
    u: rnd(),
    spd: 0.18 + rnd() * 0.28,
    jitter: (rnd() - 0.5) * 3.6,
    sz: 0.65 + rnd() * 0.72,
  }));
})();

function draw3DArmillaryAstrolabe(
  ctx: CanvasRenderingContext2D,
  radius: number,
  timeSec: number,
  c1: string,
  c2: string,
  alpha: number,
): void {
  const fov = 520;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const g of ARMILLARY_GRAINS) {
    const rad = radius * (1 - g.ring * 0.14);
    const tiltX = timeSec * (0.52 + g.ring * 0.28) + g.ring * 1.05;
    const tiltY = timeSec * (0.38 - g.ring * 0.26);
    const x0 = Math.cos(g.a + timeSec * 0.35) * rad;
    const y0 = Math.sin(g.a + timeSec * 0.35) * rad;
    const y1 = y0 * Math.cos(tiltX);
    const z1 = y0 * Math.sin(tiltX);
    const x2 = x0 * Math.cos(tiltY) + z1 * Math.sin(tiltY);
    const z2 = -x0 * Math.sin(tiltY) + z1 * Math.cos(tiltY);
    const sc = fov / (fov + z2 + 140);
    const col = g.ring === 0 ? "#fde047" : g.ring === 1 ? c1 : c2;
    const tw = alpha * (0.55 + 0.45 * Math.sin(timeSec * 4 + g.ph));
    if (g.glow) drawStardustPin(ctx, x2 * sc, y1 * sc, g.sz * 3.4 * sc, col, tw * 0.82);
    else {
      ctx.fillStyle = col;
      ctx.globalAlpha = tw * 0.88;
      ctx.beginPath();
      ctx.arc(x2 * sc, y1 * sc, g.sz * sc, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStyleCCrest(ctx: CanvasRenderingContext2D, crest: ConstellationCrest, timeSec: number): void {
  const def = getConstellationDef(crest.constellationId);
  const progress = 1 - crest.life / crest.maxLife;
  const fadeIn = Math.min(1, progress / 0.14);
  const fadeOut = Math.min(1, (1 - progress) / 0.24);
  const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
  const scaleGrow = crest.isGiant ? 0.86 + Math.min(1, progress * 3) * 0.14 : 0.8 + Math.min(1, progress * 4) * 0.2;
  const rad = crest.radius * scaleGrow;

  ctx.save();
  ctx.translate(crest.x, crest.y);
  drawStardustPin(ctx, 0, 0, rad * 1.18, def.c1, alpha * 0.36);
  draw3DArmillaryAstrolabe(ctx, rad, timeSec, def.c1, def.c2, alpha);
  ctx.globalAlpha = alpha;
  drawConstellationSilhouette(ctx, def.shape, rad, def.c1, def.c2, timeSec);
  drawOpticalCross3D(ctx, 0, 0, Math.max(14, rad * 0.18), "#fde047", alpha * 0.85);
  ctx.restore();
}

export function renderConstellationStage(
  ctx: CanvasRenderingContext2D,
  world: SpecialWorld,
  timeSec: number,
  w = 960,
  h = 540,
  elemScale = 1,
): void {
  const def = getConstellationDef(world.constellationId);
  const scMul = clamp(elemScale, 0.6, 1.6);
  const ents = world.entities;
  const edges = world.constellationEdges;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  renderDeepStarfield3D(ctx, w, h, timeSec, resolvePlaygroundMood(def.c1));

  if (world.constellationPhase !== "giant-c") {
    // 1) Stardust Constellation Edges: delicate guide grains when unlit, Kintsugi stardust river when lit!
    for (const [a, b] of edges) {
      const ea = ents[a];
      const eb = ents[b];
      if (!ea || !eb) continue;
      const bothLit = ea.connected && eb.connected;
      const steps = bothLit ? 22 : 10;
      for (let k = 1; k < steps; k += 1) {
        const u = k / steps;
        ctx.fillStyle = bothLit ? (k % 3 === 0 ? "#ffffff" : "#fde047") : def.c2;
        ctx.globalAlpha = bothLit ? 0.55 : 0.18;
        ctx.beginPath();
        ctx.arc(ea.x + (eb.x - ea.x) * u, ea.y + (eb.y - ea.y) * u, (bothLit ? 0.9 : 0.65) * scMul, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (edges.length > 0) {
      for (const es of EDGE_SPARKS) {
        const [ia, ib] = edges[es.edgeSlot % edges.length]!;
        const ea = ents[ia];
        const eb = ents[ib];
        if (!ea || !eb || !(ea.connected && eb.connected)) continue;
        const u = (es.u + timeSec * es.spd) % 1;
        const px = ea.x + (eb.x - ea.x) * u;
        const py = ea.y + (eb.y - ea.y) * u + Math.sin(u * 12 + timeSec * 5) * es.jitter;
        drawStardustPin(ctx, px, py, es.sz * 3.1 * scMul, "#fde047", 0.82);
      }
    }

    // 2) Star Nodes: 3D spinning stardust guide-rings & optical diffraction stars!
    ents.forEach((s, idx) => {
      if (world.constellationPhase === "afterglow" && s.connected) {
        const pulse = 1 + 0.35 * Math.sin(timeSec * 6 + idx);
        drawOpticalCross3D(ctx, s.x, s.y, 16 * pulse * scMul, idx % 2 === 0 ? "#fde047" : def.c1, 0.95);
        for (let k = 0; k < 12; k += 1) {
          const a = (k / 12) * Math.PI * 2 + timeSec * 1.8;
          const rr = (8 + ((timeSec * 14 + idx * 4) % 16)) * scMul;
          ctx.fillStyle = def.c2;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.arc(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr, 0.9 * scMul, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (s.connected) {
        drawOpticalCross3D(ctx, s.x, s.y, (15 + Math.sin(timeSec * 5 + idx) * 2.5) * scMul, "#fde047", 0.96);
      } else {
        for (let k = 0; k < 12; k += 1) {
          const a = (k / 12) * Math.PI * 2 + timeSec * 1.5 + idx;
          ctx.fillStyle = def.c2;
          ctx.globalAlpha = 0.52;
          ctx.beginPath();
          ctx.arc(s.x + Math.cos(a) * 10 * scMul, s.y + Math.sin(a) * 4.5 * scMul, 0.82 * scMul, 0, Math.PI * 2);
          ctx.fill();
        }
        drawOpticalCross3D(ctx, s.x, s.y, 8.5 * scMul, def.c1, 0.68);
      }
    });
  }
  ctx.restore();

  for (const crest of world.constellationCrests) {
    drawStyleCCrest(ctx, crest, timeSec);
  }
}
