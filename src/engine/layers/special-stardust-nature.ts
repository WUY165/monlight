import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialWorld } from "./special-physics";
import {
  drawOpticalCross3D,
  makeXmasRng,
  renderDeepStarfield3D,
  renderShockRings3D,
  renderStardustSparks,
  resolvePlaygroundMood,
  spawnStardustSphereSparks,
  stepShockRings3D,
  stepStardustSparks,
  type ShockRing3D,
  type SleighSpark,
} from "./special-stardust-core";
import { normAng3D } from "./studio-xmas-sleigh3d-data";
import { drawStardustButterfly, drawStardustPin } from "./studio-xmas-tree3d-data";

export function isStardustNatureId(id: string): boolean {
  return id === "koi-pond" || id === "flower-bloom";
}

interface KoiAgent { x: number; y: number; ang: number; spd: number; spine: { x: number; y: number; a: number }[]; ci: number; ph: number; }
interface LotusNode { x: number; y: number; r: number; glow: number; ph: number; }
interface BlossomNode { x: number; y: number; r: number; rx: number; ry: number; vrx: number; vry: number; ci: number; cd: number; }
interface FreeBf { x: number; y: number; vx: number; vy: number; c1: string; ph: number; life: number; }

interface NatureRuntime {
  kois: KoiAgent[]; lotuses: LotusNode[]; blossoms: BlossomNode[];
  bfs: FreeBf[]; sparks: SleighSpark[]; rings: ShockRing3D[]; initMode: string;
}

const SAKURA_3D = (() => {
  const rnd = makeXmasRng(20260505);
  const pts: { x: number; y: number; z: number; stamen: boolean; sz: number; glint: boolean }[] = [];
  for (let p = 0; p < 5; p += 1) {
    const baseA = (p * Math.PI * 2) / 5;
    for (let i = 0; i < 28; i += 1) {
      const u = i / 27; const v = (rnd() - 0.5) * 2;
      const notch = 1 - 0.22 * Math.exp(-Math.pow(v * 3.5, 2)) * Math.pow(u, 3);
      const r = u * notch * Math.sin(Math.acos(Math.min(0.99, Math.abs(v) * 0.72)));
      const ang = baseA + v * 0.48 * Math.sqrt(u);
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r, z: Math.pow(u, 1.6) * 0.42, stamen: false, sz: 0.65 + rnd() * 0.72, glint: i % 8 === 0 });
    }
    pts.push({ x: Math.cos(baseA) * 0.26, y: Math.sin(baseA) * 0.26, z: 0.22, stamen: true, sz: 1.05, glint: true });
  }
  return pts;
})();

const RUNTIME = new WeakMap<SpecialWorld, NatureRuntime>();

function getRuntime(world: SpecialWorld): NatureRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = { kois: [], lotuses: [], blossoms: [], bfs: [], sparks: [], rings: [], initMode: "" };
    RUNTIME.set(world, rt);
  }
  return rt;
}

export function resetStardustNature(world: SpecialWorld, specialId: string, count: number, w: number, h: number): void {
  const rt = getRuntime(world);
  rt.sparks = []; rt.rings = []; rt.bfs = []; rt.initMode = specialId;
  if (specialId === "koi-pond") {
    const nKoi = clamp(Math.round(count * 0.6), 4, 8);
    rt.kois = Array.from({ length: nKoi }, (_, i) => {
      const x = w * (0.18 + (i * 0.16) % 0.68); const y = h * (0.26 + (i % 3) * 0.22); const ang = (i * 1.3) % 6.28;
      return { x, y, ang, spd: 2.2 + (i % 3) * 0.32, spine: Array.from({ length: 16 }, (_, k) => ({ x: x - Math.cos(ang) * k * 5.2, y: y - Math.sin(ang) * k * 5.2, a: ang })), ci: i % 5, ph: i * 1.4 };
    });
    rt.lotuses = Array.from({ length: 4 }, (_, i) => ({ x: w * (0.16 + i * 0.23), y: h * (0.22 + (i % 2) * 0.54), r: 21, glow: 0, ph: i * 1.7 }));
  } else {
    const nBlossom = clamp(Math.round(count), 6, 14);
    rt.blossoms = Array.from({ length: nBlossom }, (_, i) => ({
      x: w * (0.12 + Math.random() * 0.76), y: h * (0.16 + Math.random() * 0.68), r: 26 + (i % 3) * 4,
      rx: Math.random() * 6.28, ry: Math.random() * 6.28, vrx: 0.012 + (i % 3) * 0.004, vry: 0.015 + (i % 2) * 0.005, ci: i % 5, cd: 0,
    }));
  }
}

export function onDownStardustNature(world: SpecialWorld, x: number, y: number, specialId: string, w: number, h: number, accent: string): boolean {
  if (!isStardustNatureId(specialId)) return false;
  const rt = getRuntime(world);
  const mood = resolvePlaygroundMood(accent);
  if (specialId === "koi-pond") {
    rt.rings.push({ x, y, r: 8, maxR: 155, life: 1.15, col: mood.star, tilt: 0.78 });
    rt.rings.push({ x, y, r: 4, maxR: 98, life: 1, col: mood.primary, tilt: 0.78 });
    spawnStardustSphereSparks(rt.sparks, x, y, mood.star, mood.primary, 48, 0.8);
    for (const lt of rt.lotuses) lt.glow = 1;
    world.score += 1;
    return true;
  }
  for (let i = 0; i < Math.min(3, rt.blossoms.length); i += 1) {
    const b = rt.blossoms[i]!;
    spawnStardustSphereSparks(rt.sparks, b.x, b.y, mood.tones[b.ci]!, mood.star, 54, 0.9);
    b.x = w * (0.12 + Math.random() * 0.76); b.y = h * (0.16 + Math.random() * 0.68);
  }
  rt.rings.push({ x, y, r: 8, maxR: 120, life: 1, col: mood.primary, tilt: 0.9 });
  if (rt.bfs.length < 8) rt.bfs.push({ x, y, vx: (Math.random() - 0.5) * 1.4, vy: -0.9, c1: mood.primary, ph: Math.random() * 6, life: 1.1 });
  world.score += 1;
  return true;
}

export function stepStardustNature(
  world: SpecialWorld, dtMs: number, t: number, specialId: string, count: number, motion: SpecialMotion,
  px: number, py: number, pvx: number, pvy: number, w: number, h: number, accent: string,
): void {
  if (!isStardustNatureId(specialId)) return;
  const rt = getRuntime(world);
  if (rt.initMode !== specialId) resetStardustNature(world, specialId, count, w, h);
  const mood = resolvePlaygroundMood(accent);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  stepStardustSparks(rt.sparks, f);
  stepShockRings3D(rt.rings, f);

  if (specialId === "koi-pond") {
    const tx = px > -999 ? px : w * 0.5 + Math.cos(t * 0.65) * (w * 0.24);
    const ty = py > -999 ? py : h * 0.5 + Math.sin(t * 0.95) * (h * 0.2);
    if (px > -999 && Math.hypot(pvx, pvy) > 3.5 && rt.rings.length < 10 && Math.random() < 0.3) {
      rt.rings.push({ x: px, y: py, r: 6, maxR: 78, life: 0.9, col: mood.tones[2]!, tilt: 0.78 });
    }
    for (const lt of rt.lotuses) lt.glow = Math.max(0, lt.glow - 0.015 * f);
    if (motion === "dynamic") {
      rt.kois.forEach((k, ki) => {
        const oa = t * 1.1 + ki * 1.256;
        const dA = normAng3D(Math.atan2(ty + Math.sin(oa) * 44 - k.y, tx + Math.cos(oa) * 58 - k.x) - k.ang);
        k.ang = normAng3D(k.ang + clamp(dA * 0.12, -0.055, 0.055) * f + Math.sin(t * 5.5 + k.ph) * 0.022 * f);
        k.x = clamp(k.x + Math.cos(k.ang) * k.spd * f, 20, w - 20);
        k.y = clamp(k.y + Math.sin(k.ang) * k.spd * f, 20, h - 20);
        k.spine[0] = { x: k.x, y: k.y, a: k.ang };
        for (let s = 1; s < k.spine.length; s += 1) {
          const prev = k.spine[s - 1]!; const cur = k.spine[s]!;
          const segA = Math.atan2(prev.y - cur.y, prev.x - cur.x) + Math.sin(t * 8.5 - s * 0.45 + k.ph) * (s * 0.018);
          const len = s < 10 ? 4.8 : 5.5;
          cur.x = prev.x - Math.cos(segA) * len; cur.y = prev.y - Math.sin(segA) * len; cur.a = segA;
        }
      });
    }
    return;
  }

  for (const b of rt.blossoms) {
    if (b.cd > 0) { b.cd = Math.max(0, b.cd - 0.016 * f); continue; }
    if (motion === "dynamic") { b.rx += b.vrx * f; b.ry += b.vry * f; }
    if (px > -999 && Math.hypot(px - b.x, py - b.y) < b.r + 22) {
      b.cd = 1.6;
      const col = mood.tones[b.ci]!;
      spawnStardustSphereSparks(rt.sparks, b.x, b.y, col, mood.star, 64, 0.9);
      if (rt.bfs.length < 8) rt.bfs.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 1.4 + pvx * 0.05, vy: -0.75 - Math.random() * 0.7, c1: col, ph: b.ci, life: 1.15 });
      b.x = w * (0.12 + Math.random() * 0.76); b.y = h * (0.16 + Math.random() * 0.68);
      world.score += 1;
    }
  }
  for (let i = rt.bfs.length - 1; i >= 0; i -= 1) {
    const bf = rt.bfs[i]!; bf.x += (bf.vx + Math.sin(t * 2 + bf.ph) * 0.45) * f; bf.y += bf.vy * f; bf.life -= 0.006 * f;
    if (bf.life <= 0) rt.bfs.splice(i, 1);
  }
}

export function renderStardustNature(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, specialId: string, t: number,
  px: number, py: number, w: number, h: number, accent: string, elemScale = 1,
): boolean {
  if (!isStardustNatureId(specialId)) return false;
  const rt = getRuntime(world);
  const mood = resolvePlaygroundMood(accent);
  const scMul = clamp(elemScale, 0.6, 1.6);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  renderDeepStarfield3D(ctx, w, h, t, mood);
  renderShockRings3D(ctx, rt.rings, t);

  if (specialId === "koi-pond") {
    for (const lt of rt.lotuses) {
      for (let p = 0; p < 8; p += 1) {
        const a = (p / 8) * 6.28 + t * 0.25 + lt.ph;
        for (let k = 1; k <= 6; k += 1) {
          const rad = (k / 6) * lt.r * scMul;
          ctx.fillStyle = k > 4 ? "#ffffff" : mood.tones[2]!; ctx.globalAlpha = 0.42 + lt.glow * 0.45;
          ctx.beginPath(); ctx.arc(lt.x + Math.cos(a) * rad, lt.y + Math.sin(a) * rad * 0.82, 0.85 * scMul, 0, Math.PI * 2); ctx.fill();
        }
      }
      drawOpticalCross3D(ctx, lt.x, lt.y, (10 + lt.glow * 9) * scMul, mood.star, 0.82 + lt.glow * 0.18);
    }
    rt.kois.forEach((k, ki) => {
      const colBody = ki % 2 === 0 ? mood.primary : mood.tones[(ki + 1) % 4]!;
      k.spine.forEach((nd, s) => {
        const nx = -Math.sin(nd.a); const ny = Math.cos(nd.a);
        if (s < 10) {
          const hw = Math.sin((s / 10) * Math.PI * 0.88 + 0.25) * 8.8 * scMul;
          for (let m = -3; m <= 3; m += 1) {
            const px0 = nd.x + nx * hw * (m / 3); const py0 = nd.y + ny * hw * (m / 3);
            const isRim = Math.abs(m) === 3; const c = Math.abs(m) <= 1 && s < 4 ? "#ffffff" : colBody;
            if (isRim && s % 2 === 0) drawStardustPin(ctx, px0, py0, 2.7 * scMul, c, 0.72);
            else { ctx.fillStyle = c; ctx.globalAlpha = isRim ? 0.9 : 0.66; ctx.beginPath(); ctx.arc(px0, py0, (isRim ? 0.95 : 0.78) * scMul, 0, Math.PI * 2); ctx.fill(); }
          }
          if (s === 3) {
            for (const side of [-1, 1] as const) {
              for (let fn = 1; fn <= 7; fn += 1) {
                const fa = nd.a + Math.PI * 0.72 * side + Math.sin(t * 6 + fn * 0.3) * 0.15;
                ctx.fillStyle = fn > 4 ? "#ffffff" : mood.star; ctx.globalAlpha = (1 - fn / 9) * 0.8;
                ctx.beginPath(); ctx.arc(nd.x + (Math.cos(fa) * fn * 2.6 + nx * side * 5.5) * scMul, nd.y + (Math.sin(fa) * fn * 2.6 + ny * side * 5.5) * scMul, 0.85 * scMul, 0, Math.PI * 2); ctx.fill();
              }
            }
          }
        } else {
          const spread = (s - 9) * 2.5 * scMul; const fl = Math.sin(t * 9 - s * 0.6 + k.ph) * 3.2 * scMul;
          for (const side of [-1, 0, 1] as const) {
            ctx.fillStyle = side === 0 ? colBody : s % 2 === 0 ? "#ffffff" : mood.star;
            ctx.globalAlpha = (1 - (s - 10) / 7) * 0.85;
            ctx.beginPath(); ctx.arc(nd.x + nx * (side * spread + fl), nd.y + ny * (side * spread + fl), 0.88 * scMul, 0, Math.PI * 2); ctx.fill();
          }
        }
      });
      drawStardustPin(ctx, k.x, k.y, 6.2 * scMul, "#ffffff", 0.74);
    });
  } else {
    const fov = 460;
    for (const b of rt.blossoms) {
      if (b.cd > 0) continue;
      const cxR = Math.cos(b.rx); const sxR = Math.sin(b.rx); const cyR = Math.cos(b.ry); const syR = Math.sin(b.ry);
      const rad = b.r * scMul; const col = mood.tones[b.ci]!;
      for (const p of SAKURA_3D) {
        const y1 = p.y * cxR - p.z * sxR; const z1 = p.y * sxR + p.z * cxR;
        const x2 = p.x * cyR + z1 * syR; const z2 = -p.x * syR + z1 * cyR;
        const sc = fov / (fov + z2 * rad + 120);
        const px0 = b.x + x2 * rad * sc; const py0 = b.y + y1 * rad * sc; const pCol = p.stamen ? mood.star : col;
        if (p.glint) drawStardustPin(ctx, px0, py0, p.sz * 3.3 * sc, pCol, 0.84);
        else { ctx.fillStyle = pCol; ctx.globalAlpha = 0.86; ctx.beginPath(); ctx.arc(px0, py0, p.sz * sc, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    for (const bf of rt.bfs) drawStardustButterfly(ctx, bf.x, bf.y, 0.72 * scMul, t, bf.c1, mood.star, bf.ph, bf.vx >= 0 ? 1 : -1, Math.min(1, bf.life * 1.4));
  }
  renderStardustSparks(ctx, rt.sparks);
  if (px > -999) drawOpticalCross3D(ctx, px, py, 13 * scMul, mood.star, 0.9);
  ctx.restore();
  return true;
}
