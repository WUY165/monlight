import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialWorld } from "./special-physics";
import {
  draw3DGargantua,
  drawOpticalCross3D,
  makeXmasRng,
  renderDeepStarfield3D,
  renderShockRings3D,
  renderStardustSparks,
  resolvePlaygroundMood,
  spawnStardustSphereSparks,
  stepShockRings3D,
  stepStardustSparks,
  type PlaygroundStardustMood,
  type ShockRing3D,
  type SleighSpark,
} from "./special-stardust-core";
import { drawStardustButterfly, drawStardustPin } from "./studio-xmas-tree3d-data";

const COSMOS_IDS = new Set(["firework-spark", "blackhole-disk", "flock-herd", "gravity-sand"]);
export function isStardustCosmosId(id: string): boolean {
  return COSMOS_IDS.has(id);
}

interface FwShell { x: number; y: number; tx: number; ty: number; c1: string; c2: string; trail: { x: number; y: number }[]; }
interface SandGrain { x: number; y: number; vx: number; vy: number; z: number; sz: number; glint: boolean; ci: number; ph: number; }

interface CosmosRuntime {
  shells: FwShell[]; sparks: SleighSpark[]; rings: ShockRing3D[]; lastAutoFw: number;
  bhX: number; bhY: number; bhSpin: number; bhTilt: number; streamerTrails: { x: number; y: number }[][];
  sand: SandGrain[]; sandInit: boolean; pointerDown: boolean; chargeMs: number;
}

const RUNTIME = new WeakMap<SpecialWorld, CosmosRuntime>();

function getRuntime(world: SpecialWorld, w: number, h: number): CosmosRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = {
      shells: [], sparks: [], rings: [], lastAutoFw: 0,
      bhX: w * 0.5, bhY: h * 0.5, bhSpin: 0, bhTilt: 0.28, streamerTrails: [],
      sand: [], sandInit: false, pointerDown: false, chargeMs: 0,
    };
    RUNTIME.set(world, rt);
  }
  return rt;
}

function ensureSandField(rt: CosmosRuntime, w: number, h: number): void {
  if (rt.sandInit && rt.sand.length > 0) return;
  const rnd = makeXmasRng(20267777);
  rt.sand = Array.from({ length: 1220 }, (_, i) => ({
    x: rnd() * w, y: rnd() * h, vx: (rnd() - 0.5) * 0.45, vy: (rnd() - 0.5) * 0.45,
    z: rnd(), sz: 0.52 + rnd() * 0.95, glint: i % 14 === 0, ci: i % 5, ph: rnd() * 6.28,
  }));
  rt.sandInit = true;
}

function launchShell(rt: CosmosRuntime, x: number, y: number, tx: number, ty: number, mood: PlaygroundStardustMood): void {
  if (rt.shells.length >= 6) return;
  const i = Math.floor(Math.random() * 4);
  rt.shells.push({ x, y, tx, ty, c1: mood.tones[i]!, c2: mood.tones[(i + 1) % 5]!, trail: [] });
}

export function resetStardustCosmos(world: SpecialWorld, specialId: string, w: number, h: number): void {
  const rt = getRuntime(world, w, h);
  rt.shells = []; rt.sparks = []; rt.rings = []; rt.streamerTrails = [];
  rt.bhX = w * 0.5; rt.bhY = h * 0.5; rt.bhTilt = 0.28; rt.pointerDown = false; rt.chargeMs = 0;
  if (specialId === "gravity-sand") { rt.sandInit = false; ensureSandField(rt, w, h); }
}

export function onDownStardustCosmos(world: SpecialWorld, x: number, y: number, specialId: string, w: number, h: number, accent: string): boolean {
  if (!isStardustCosmosId(specialId)) return false;
  const rt = getRuntime(world, w, h);
  const mood = resolvePlaygroundMood(accent);
  if (specialId === "firework-spark") {
    for (const ox of [-36, 0, 36]) launchShell(rt, x + ox * 0.5, h * 0.92, clamp(x + ox, 40, w - 40), Math.max(48, y - Math.abs(ox) * 0.4), mood);
    world.score += 1;
    return true;
  }
  if (specialId === "gravity-sand") {
    rt.pointerDown = true; rt.chargeMs = 0;
    rt.rings.push({ x, y, r: 8, maxR: 72, life: 1, col: mood.star, tilt: 0.85 });
    return true;
  }
  rt.rings.push({ x, y, r: 10, maxR: 130, life: 1, col: mood.primary, tilt: 0.45 });
  spawnStardustSphereSparks(rt.sparks, x, y, mood.primary, mood.star, 64, 0.95);
  return false;
}

export function onUpStardustCosmos(world: SpecialWorld, specialId: string, w: number, h: number, accent: string): boolean {
  if (specialId !== "gravity-sand") return false;
  const rt = getRuntime(world, w, h);
  if (!rt.pointerDown) return true;
  const pwr = clamp(rt.chargeMs / 750, 0.25, 1.3);
  rt.pointerDown = false; rt.chargeMs = 0;
  const mood = resolvePlaygroundMood(accent);
  rt.rings.push({ x: rt.bhX, y: rt.bhY, r: 10, maxR: 120 + pwr * 110, life: 1, col: mood.star, tilt: 0.9 });
  spawnStardustSphereSparks(rt.sparks, rt.bhX, rt.bhY, mood.primary, mood.star, Math.round(68 + pwr * 48), 1.0 + pwr * 0.35);
  for (const p of rt.sand) {
    const dx = p.x - rt.bhX; const dy = p.y - rt.bhY; const d = Math.hypot(dx, dy) || 1;
    if (d < 240) { const push = (1 - d / 240) * (3.2 + pwr * 4.8); p.vx += (dx / d) * push; p.vy += (dy / d) * push; }
  }
  world.score += 1;
  return true;
}

export function onWheelStardustCosmos(world: SpecialWorld, x: number, y: number, deltaY: number, specialId: string, w: number, h: number, accent: string): boolean {
  if (!isStardustCosmosId(specialId)) return false;
  const rt = getRuntime(world, w, h);
  const sign = deltaY >= 0 ? 1 : -1;
  const mood = resolvePlaygroundMood(accent);
  if (specialId === "firework-spark") { launchShell(rt, x, h * 0.9, x, Math.max(54, y - 60), mood); return true; }
  if (specialId === "gravity-sand") {
    ensureSandField(rt, w, h);
    for (const p of rt.sand) {
      const dx = p.x - x; const dy = p.y - y; const d = Math.hypot(dx, dy) || 1;
      if (d < 260) { const k = (1 - d / 260) * 2.8 * sign; p.vx += (-dy / d) * k; p.vy += (dx / d) * k; }
    }
    rt.rings.push({ x, y, r: 12, maxR: 135, life: 1, col: mood.secondary, tilt: 0.85 });
    return true;
  }
  rt.bhTilt = clamp(rt.bhTilt + sign * 0.05, 0.1, 0.65);
  rt.bhSpin += sign * 0.35;
  return false;
}

export function stepStardustCosmos(
  world: SpecialWorld, dtMs: number, t: number, specialId: string, motion: SpecialMotion,
  px: number, py: number, pvx: number, pvy: number, w: number, h: number, accent: string,
): void {
  if (!isStardustCosmosId(specialId)) return;
  const rt = getRuntime(world, w, h);
  const mood = resolvePlaygroundMood(accent);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  stepStardustSparks(rt.sparks, f);
  stepShockRings3D(rt.rings, f);

  if (specialId === "firework-spark") {
    if (motion === "dynamic" && t - rt.lastAutoFw > 3.1 && rt.shells.length < 2) {
      rt.lastAutoFw = t;
      const fx = w * (0.16 + Math.random() * 0.68);
      launchShell(rt, fx, h + 6, fx + (Math.random() - 0.5) * 40, h * (0.14 + Math.random() * 0.28), mood);
    }
    for (const e of world.entities) {
      if (px > -999 && Math.hypot(e.x - px, e.y - py) < 28) {
        launchShell(rt, e.x, e.y, e.x + (Math.random() - 0.5) * 32, Math.max(46, e.y - 125), mood);
        e.x = 44 + Math.random() * Math.max(80, w - 88); e.y = 68 + Math.random() * Math.max(80, h - 120);
        world.score += 1;
      }
    }
    for (let i = rt.shells.length - 1; i >= 0; i -= 1) {
      const sh = rt.shells[i]!;
      sh.x += (sh.tx - sh.x) * 0.065 * f; sh.y += ((sh.ty - sh.y) * 0.085 - 2.1) * f;
      sh.trail.push({ x: sh.x, y: sh.y }); if (sh.trail.length > 16) sh.trail.shift();
      if (sh.y <= sh.ty + 10) {
        spawnStardustSphereSparks(rt.sparks, sh.x, sh.y, sh.c1, sh.c2, 92, 1.15);
        spawnStardustSphereSparks(rt.sparks, sh.x, sh.y, mood.star, "#ffffff", 36, 0.62);
        rt.rings.push({ x: sh.x, y: sh.y, r: 8, maxR: 84, life: 1, col: sh.c1, tilt: 0.36 });
        rt.shells.splice(i, 1);
      }
    }
    return;
  }

  if (specialId === "gravity-sand") {
    ensureSandField(rt, w, h);
    const hasPtr = px > -999;
    if (hasPtr) { rt.bhX = px; rt.bhY = py; }
    if (rt.pointerDown) rt.chargeMs = Math.min(1100, rt.chargeMs + dtMs);
    const charge = rt.pointerDown ? clamp(rt.chargeMs / 750, 0, 1.2) : 0;
    const drag = Math.pow(0.945, f);
    for (const p of rt.sand) {
      if (motion !== "dynamic") continue;
      if (hasPtr) {
        const dx = px - p.x; const dy = py - p.y; const d = Math.hypot(dx, dy) || 1;
        if (d < 190) {
          const k = (1 - d / 190) * f;
          if (rt.pointerDown) {
            p.vx += ((dx / d) * 0.34 - (dy / d) * 0.44) * k * (0.7 + charge);
            p.vy += ((dy / d) * 0.34 + (dx / d) * 0.44) * k * (0.7 + charge);
          } else {
            p.vx += (pvx * 0.028 - (dy / d) * 0.14) * k;
            p.vy += (pvy * 0.028 + (dx / d) * 0.14) * k;
          }
        }
      }
      p.vx = p.vx * drag + Math.cos(t * 0.9 + p.ph + p.y * 0.008) * 0.024 * f;
      p.vy = p.vy * drag + Math.sin(t * 0.8 + p.ph + p.x * 0.008) * 0.024 * f;
      p.x = ((p.x + p.vx * f) % w + w) % w; p.y = ((p.y + p.vy * f) % h + h) % h;
    }
    return;
  }

  const targetX = specialId === "flock-herd" ? w * 0.5 : px > -999 ? px : w * 0.5;
  const targetY = specialId === "flock-herd" ? h * 0.5 : py > -999 ? py : h * 0.5;
  rt.bhX += (targetX - rt.bhX) * 0.16 * f; rt.bhY += (targetY - rt.bhY) * 0.16 * f;
  if (motion === "dynamic") rt.bhSpin += 0.024 * f;
  while (rt.streamerTrails.length < world.entities.length) rt.streamerTrails.push([]);
  world.entities.forEach((e, idx) => {
    const tr = rt.streamerTrails[idx]!;
    tr.push({ x: e.x, y: e.y }); if (tr.length > 14) tr.shift();
    if (Math.hypot(e.x - rt.bhX, e.y - rt.bhY) < (specialId === "flock-herd" ? 28 : 20)) {
      spawnStardustSphereSparks(rt.sparks, rt.bhX, rt.bhY, mood.primary, mood.star, 28, 0.75);
      tr.length = 0;
    }
  });
}

export function renderStardustCosmos(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, specialId: string, t: number,
  px: number, py: number, w: number, h: number, accent: string, elemScale = 1,
): boolean {
  if (!isStardustCosmosId(specialId)) return false;
  const rt = getRuntime(world, w, h);
  const mood = resolvePlaygroundMood(accent);
  const scMul = clamp(elemScale, 0.6, 1.6);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  renderDeepStarfield3D(ctx, w, h, t, mood);

  if (specialId === "firework-spark") {
    world.entities.forEach((e, idx) => {
      const ry = t * 2.2 + idx; const rad = 11 * scMul;
      for (let k = 0; k < 20; k += 1) {
        const a = (k / 20) * Math.PI * 2; const r2 = k >= 10;
        ctx.fillStyle = k % 3 === 0 ? "#ffffff" : mood.tones[idx % 4]!; ctx.globalAlpha = 0.84;
        ctx.beginPath(); ctx.arc(e.x + (r2 ? Math.cos(a) * rad * Math.cos(ry) : Math.cos(a) * rad), e.y + (r2 ? Math.sin(a) * rad : Math.sin(a) * rad * 0.45), 0.9 * scMul, 0, Math.PI * 2); ctx.fill();
      }
      drawOpticalCross3D(ctx, e.x, e.y + rad + 3, (5.5 + Math.abs(Math.sin(t * 14 + idx)) * 3.5) * scMul, mood.star, 0.9);
    });
    for (const sh of rt.shells) {
      sh.trail.forEach((tp, j) => {
        const f = j / sh.trail.length; ctx.fillStyle = sh.c1; ctx.globalAlpha = f * 0.8;
        ctx.beginPath(); ctx.arc(tp.x, tp.y, (0.6 + f * 1.3) * scMul, 0, Math.PI * 2); ctx.fill();
      });
      drawStardustPin(ctx, sh.x, sh.y, 9 * scMul, "#ffffff", 0.92);
    }
    renderShockRings3D(ctx, rt.rings, t); renderStardustSparks(ctx, rt.sparks);
    if (px > -999) drawOpticalCross3D(ctx, px, py, 14 * scMul, mood.star, 0.92);
    ctx.restore();
    return true;
  }

  if (specialId === "gravity-sand") {
    ensureSandField(rt, w, h);
    const charge = rt.pointerDown ? clamp(rt.chargeMs / 750, 0, 1.2) : 0;
    for (const p of rt.sand) {
      const col = mood.tones[p.ci]!; const tw = (0.35 + 0.65 * p.z) * (0.6 + 0.4 * Math.sin(t * 4.2 + p.ph));
      const sz = p.sz * (0.75 + p.z * 0.5) * scMul;
      if (p.glint) drawStardustPin(ctx, p.x, p.y, sz * 3.3, col, tw * 0.82);
      else { ctx.fillStyle = col; ctx.globalAlpha = tw * 0.92; ctx.beginPath(); ctx.arc(p.x, p.y, sz, 0, Math.PI * 2); ctx.fill(); }
    }
    renderShockRings3D(ctx, rt.rings, t); renderStardustSparks(ctx, rt.sparks);
    if (px > -999) {
      if (rt.pointerDown) drawStardustPin(ctx, px, py, (22 + charge * 24) * scMul, mood.primary, 0.78);
      drawOpticalCross3D(ctx, px, py, (13 + charge * 8) * scMul, "#ffffff", 0.94);
    }
    ctx.restore();
    return true;
  }

  const rh = (specialId === "flock-herd" ? 26 : 18) * scMul;
  world.entities.forEach((e, idx) => {
    rt.streamerTrails[idx]?.forEach((tp, j, arr) => {
      const f = j / arr.length; ctx.fillStyle = mood.tones[idx % 4]!; ctx.globalAlpha = f * 0.72;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, (0.55 + f * 1.1) * scMul, 0, Math.PI * 2); ctx.fill();
    });
    if (specialId === "flock-herd") drawStardustButterfly(ctx, e.x, e.y, 0.58 * scMul, t, mood.tones[idx % 4]!, mood.star, e.phase, e.vx >= 0 ? 1 : -1, 0.9);
    else drawOpticalCross3D(ctx, e.x, e.y, 9.5 * scMul, mood.tones[idx % 4]!, 0.88);
  });
  draw3DGargantua(ctx, rt.bhX, rt.bhY, rh, rt.bhSpin, rt.bhTilt, t, mood);
  renderShockRings3D(ctx, rt.rings, t); renderStardustSparks(ctx, rt.sparks);
  if (specialId === "flock-herd" && px > -999) drawOpticalCross3D(ctx, px, py, 14 * scMul, mood.star, 0.92);
  ctx.restore();
  return true;
}
