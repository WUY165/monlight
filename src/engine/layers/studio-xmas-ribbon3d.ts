import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialWorld } from "./special-physics";
import {
  drawOpticalCross3D,
  makeXmasRng,
  renderAmbientSnow3D,
  renderStardustSparks,
  spawnStardustSphereSparks,
  stepStardustSparks,
  type SleighSpark,
} from "./studio-xmas-sleigh3d-data";
import { drawStardustButterfly, drawStardustPin, resolveTree3DMood } from "./studio-xmas-tree3d-data";

interface CrystalBell { baseA: number; r: number; ci: number; cd: number; }
interface RibbonComet { x: number; y: number; col: string; trail: { x: number; y: number }[]; }
interface FreeBf { x: number; y: number; vx: number; vy: number; c1: string; ph: number; life: number; }

interface RibbonRuntime {
  wreathSpin: number; wreathEnergy: number; pointerDown: boolean;
  bells: CrystalBell[]; comets: RibbonComet[]; drawn: { x: number; y: number; ci: number }[];
  freeBfs: FreeBf[]; sparks: SleighSpark[];
}

const WREATH_STATIC = (() => {
  const rnd = makeXmasRng(20261228);
  return Array.from({ length: 1180 }, (_, i) => {
    const a = (i / 1180) * Math.PI * 2;
    return { a, petal: 1 + 0.22 * Math.cos(a * 8), torusA: rnd() * Math.PI * 2, rTube: 0.08 + rnd() * 0.09, sz: 0.55 + rnd() * 0.9, glow: i % 12 === 0, ci: i % 5, ph: rnd() * 6.28 };
  });
})();

const RUNTIME = new WeakMap<SpecialWorld, RibbonRuntime>();

function getRuntime(world: SpecialWorld): RibbonRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = {
      wreathSpin: 0, wreathEnergy: 0.28, pointerDown: false,
      bells: Array.from({ length: 6 }, (_, i) => ({ baseA: (i / 6) * Math.PI * 2, r: 23, ci: i % 5, cd: 0 })),
      comets: [], drawn: [], freeBfs: [], sparks: [],
    };
    RUNTIME.set(world, rt);
  }
  return rt;
}

export function resetXmasRibbon3D(world: SpecialWorld, w: number, h: number): void {
  const rt = getRuntime(world);
  rt.wreathEnergy = 0.3; rt.pointerDown = false; rt.comets = []; rt.drawn = []; rt.freeBfs = []; rt.sparks = [];
  rt.bells = Array.from({ length: 6 }, (_, i) => ({ baseA: (i / 6) * Math.PI * 2, r: 23, ci: i % 5, cd: 0 }));
  world.entities = [{ x: w * 0.5, y: h * 0.5, vx: 0, vy: 0, r: 1, color: "#f472b6", connected: true, seedsLeft: 1, phase: 0 }];
}

export function onDownXmasRibbon3D(world: SpecialWorld, x: number, y: number): void {
  const rt = getRuntime(world);
  rt.pointerDown = true;
  rt.drawn = [{ x, y, ci: 0 }];
}

export function onUpXmasRibbon3D(world: SpecialWorld, accent: string): void {
  const rt = getRuntime(world);
  rt.pointerDown = false;
  if (rt.drawn.length === 0) return;
  const mood = resolveTree3DMood(accent);
  for (let i = 0; i < rt.drawn.length; i += 3) {
    const p = rt.drawn[i]!;
    spawnStardustSphereSparks(rt.sparks, p.x, p.y, mood.fw[i % 5]!, mood.star, 34, 0.85);
    if (i % 9 === 0 && rt.freeBfs.length < 12) {
      rt.freeBfs.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 1.6, vy: -0.9 - Math.random() * 1.1, c1: mood.bf[i % 4]!, ph: i, life: 1 });
    }
  }
  rt.drawn = [];
  world.score += 1;
}

export function onWheelXmasRibbon3D(world: SpecialWorld, deltaY: number): void {
  getRuntime(world).wreathSpin += deltaY >= 0 ? 0.14 : -0.14;
}

export function stepXmasRibbon3D(
  world: SpecialWorld, dtMs: number, t: number, motion: SpecialMotion, px: number, py: number, w: number, h: number, accent: string,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  stepStardustSparks(rt.sparks, f);
  const cx = w * 0.5; const cy = h * 0.5;
  if (motion === "dynamic") rt.wreathSpin += 0.0045 * f;
  rt.wreathEnergy = Math.max(0.24, rt.wreathEnergy * Math.pow(0.996, f));
  const rx = Math.min(w * 0.38, 340); const ry = Math.min(h * 0.36, 220);

  for (const b of rt.bells) {
    if (b.cd > 0) { b.cd = Math.max(0, b.cd - 0.016 * f); continue; }
    const a = b.baseA + t * 0.22;
    const bx = cx + Math.cos(a) * rx; const by = cy + Math.sin(a) * ry;
    if (px > -999 && Math.hypot(px - bx, py - by) < b.r + 22) {
      b.cd = 1.6; rt.wreathEnergy = Math.min(1.25, rt.wreathEnergy + 0.28);
      const col = mood.fw[b.ci]!;
      spawnStardustSphereSparks(rt.sparks, bx, by, col, mood.star, 78, 0.95);
      rt.comets.push({ x: bx, y: by, col, trail: [] });
      world.score += 1;
    }
  }
  for (let i = rt.comets.length - 1; i >= 0; i -= 1) {
    const c = rt.comets[i]!;
    c.x += (cx - c.x) * 0.09 * f; c.y += (cy - c.y) * 0.09 * f;
    c.trail.push({ x: c.x, y: c.y }); if (c.trail.length > 16) c.trail.shift();
    if (Math.hypot(cx - c.x, cy - c.y) < 14) {
      spawnStardustSphereSparks(rt.sparks, cx, cy, c.col, "#ffffff", 48, 0.8);
      rt.comets.splice(i, 1);
    }
  }
  if (rt.pointerDown && px > -999) {
    const last = rt.drawn[rt.drawn.length - 1];
    if (!last || Math.hypot(px - last.x, py - last.y) > 8) {
      rt.drawn.push({ x: px, y: py, ci: rt.drawn.length % 5 });
      if (rt.drawn.length % 5 === 1) world.score += 1;
      if (rt.drawn.length > 88) rt.drawn.shift();
    }
  }
  for (let i = rt.freeBfs.length - 1; i >= 0; i -= 1) {
    const bf = rt.freeBfs[i]!; bf.x += bf.vx * f; bf.y += bf.vy * f; bf.vy -= 0.012 * f; bf.life -= 0.007 * f;
    if (bf.life <= 0) rt.freeBfs.splice(i, 1);
  }
}

function draw3DCrystalFlake(ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, rot: number, col: string, alpha: number): void {
  for (let arm = 0; arm < 6; arm += 1) {
    const a = rot + (arm * Math.PI) / 3; const ca = Math.cos(a); const sa = Math.sin(a);
    for (let k = 1; k <= 8; k += 1) {
      const d = (k / 8) * rad;
      ctx.fillStyle = k % 3 === 0 ? "#ffffff" : col; ctx.globalAlpha = alpha * (1 - k * 0.04);
      ctx.beginPath(); ctx.arc(x + ca * d, y + sa * d, k === 8 ? 1.15 : 0.8, 0, Math.PI * 2); ctx.fill();
      if (k === 5 || k === 7) {
        for (const s of [-1, 1] as const) {
          const ba = a + s * 0.58;
          ctx.beginPath(); ctx.arc(x + ca * d + Math.cos(ba) * rad * 0.26, y + sa * d + Math.sin(ba) * rad * 0.26, 0.75, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }
  drawOpticalCross3D(ctx, x, y, rad * 0.62, col, alpha * 0.88);
}

export function renderXmasRibbon3D(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, t: number, px: number, py: number, w: number, h: number, accent: string, elemScale = 1,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const scMul = clamp(elemScale, 0.6, 1.6);
  const cx = w * 0.5; const cy = h * 0.5; const R = Math.min(w, h) * 0.23 * Math.min(1.25, scMul); const fov = 520;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  renderAmbientSnow3D(ctx, w, h, t, mood);
  for (const g of WREATH_STATIC) {
    const a = g.a + rt.wreathSpin; const tubeR = R * g.rTube;
    const rad = R * g.petal + Math.cos(g.torusA + t * 1.8) * tubeR;
    const rx = Math.cos(a) * rad; const ry = Math.sin(a) * rad; const rz = Math.sin(g.torusA + t * 1.8) * tubeR * 2.2;
    const sc = fov / (fov + rz + 120); const col = mood.body[g.ci]!;
    const tw = (0.4 + rt.wreathEnergy * 0.75) * (0.6 + 0.4 * Math.sin(t * 4 + g.ph));
    if (g.glow) drawStardustPin(ctx, cx + rx * sc, cy + ry * sc, g.sz * 3.4 * sc, col, Math.min(1, tw * 0.85));
    else { ctx.fillStyle = col; ctx.globalAlpha = Math.min(1, tw); ctx.beginPath(); ctx.arc(cx + rx * sc, cy + ry * sc, g.sz * sc, 0, Math.PI * 2); ctx.fill(); }
  }
  drawOpticalCross3D(ctx, cx, cy, 22 * (0.6 + rt.wreathEnergy * 0.6), mood.star, 0.82);
  const rxB = Math.min(w * 0.38, 340); const ryB = Math.min(h * 0.36, 220);
  rt.bells.forEach((b, i) => {
    if (b.cd > 0) return;
    const a = b.baseA + t * 0.22;
    draw3DCrystalFlake(ctx, cx + Math.cos(a) * rxB, cy + Math.sin(a) * ryB, b.r * scMul, t * 0.9 + i, mood.fw[b.ci]!, 0.92);
  });
  for (const c of rt.comets) {
    c.trail.forEach((tp, j) => {
      const f = j / c.trail.length; ctx.fillStyle = c.col; ctx.globalAlpha = f * 0.8;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, 0.7 + f * 1.4, 0, Math.PI * 2); ctx.fill();
    });
    drawOpticalCross3D(ctx, c.x, c.y, 12, "#ffffff", 0.9);
  }
  rt.drawn.forEach((p, i) => {
    const col = mood.body[p.ci]!;
    for (let k = 0; k < 4; k += 1) {
      ctx.fillStyle = k === 0 ? "#ffffff" : col; ctx.globalAlpha = 0.88;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(t * 5 + i + k * 1.5) * 5, p.y + Math.sin(t * 5 + i + k * 1.5) * 5, 0.95, 0, Math.PI * 2); ctx.fill();
    }
    if (i % 5 === 0) drawOpticalCross3D(ctx, p.x, p.y, 12, mood.star, 0.85);
  });
  for (const bf of rt.freeBfs) drawStardustButterfly(ctx, bf.x, bf.y, 0.72 * scMul, t, bf.c1, mood.star, bf.ph, bf.vx >= 0 ? 1 : -1, Math.min(1, bf.life * 1.6));
  renderStardustSparks(ctx, rt.sparks);
  if (px > -999) draw3DCrystalFlake(ctx, px, py, 14 * scMul, -t * 1.5, "#ffffff", 0.94);
  ctx.restore();
}
