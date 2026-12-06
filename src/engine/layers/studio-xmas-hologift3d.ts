import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialWorld } from "./special-physics";
import {
  drawOpticalCross3D,
  spawnStardustSphereSparks,
  type SleighSpark,
} from "./studio-xmas-sleigh3d";
import {
  drawStardustButterfly,
  drawStardustPin,
  resolveTree3DMood,
  TREE3D_SNOW,
  type Tree3DMood,
} from "./studio-xmas-tree3d-data";

const CUBE_EDGES: readonly (readonly [readonly [number, number, number], readonly [number, number, number]])[] = [
  [[-1, -1, -1], [1, -1, -1]], [[1, -1, -1], [1, 1, -1]], [[1, 1, -1], [-1, 1, -1]], [[-1, 1, -1], [-1, -1, -1]],
  [[-1, -1, 1], [1, -1, 1]], [[1, -1, 1], [1, 1, 1]], [[1, 1, 1], [-1, 1, 1]], [[-1, 1, 1], [-1, -1, 1]],
  [[-1, -1, -1], [-1, -1, 1]], [[1, -1, -1], [1, -1, 1]], [[1, 1, -1], [1, 1, 1]], [[-1, 1, -1], [-1, 1, 1]],
  [[0, -1, -1], [0, 1, -1]], [[0, -1, 1], [0, 1, 1]], [[-1, -1, 0], [1, -1, 0]], [[-1, 0, -1], [1, 0, -1]], [[-1, 0, 1], [1, 0, 1]],
];

interface HoloCube {
  x: number; y: number; vx: number; vy: number; size: number;
  rx: number; ry: number; vrx: number; vry: number;
  isRoyal: boolean; ci: number; ph: number;
}
interface HoloSummon { x: number; y: number; vy: number; life: number; kind: "butterflies" | "crown" | "minitree"; col: string; }
interface HoloGiftRuntime { cubes: HoloCube[]; summons: HoloSummon[]; sparks: SleighSpark[]; seq: number; }

const RUNTIME = new WeakMap<SpecialWorld, HoloGiftRuntime>();

function getRuntime(world: SpecialWorld): HoloGiftRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = { cubes: [], summons: [], sparks: [], seq: 0 };
    RUNTIME.set(world, rt);
  }
  return rt;
}

function makeCube(idx: number, w: number, h: number, fromTop: boolean): HoloCube {
  const isRoyal = idx % 4 === 3;
  return {
    x: w * (0.14 + Math.random() * 0.72),
    y: fromTop ? -44 : h * (0.16 + Math.random() * 0.65),
    vx: (Math.random() - 0.5) * 0.35, vy: 0.42 + Math.random() * 0.45,
    size: isRoyal ? 29 : 22, rx: Math.random() * 6.28, ry: Math.random() * 6.28,
    vrx: (Math.random() - 0.5) * 0.024, vry: 0.016 + Math.random() * 0.018,
    isRoyal, ci: idx % 5, ph: Math.random() * 6.28,
  };
}

function unboxHoloCube(world: SpecialWorld, rt: HoloGiftRuntime, c: HoloCube, idx: number, w: number, h: number, mood: Tree3DMood): void {
  rt.cubes.splice(idx, 1);
  rt.seq += 1;
  world.score += c.isRoyal ? 3 : 1;
  const col = c.isRoyal ? mood.star : mood.fw[c.ci]!;
  spawnStardustSphereSparks(rt.sparks, c.x, c.y, col, "#ffffff", c.isRoyal ? 120 : 72, c.isRoyal ? 1.2 : 0.9);
  const kind = c.isRoyal ? "crown" : rt.seq % 2 === 0 ? "butterflies" : "minitree";
  rt.summons.push({ x: c.x, y: c.y, vy: -0.75, life: 1, kind, col });
  rt.cubes.push(makeCube(rt.seq + idx, w, h, true));
}

export function resetXmasHoloGift3D(world: SpecialWorld, count: number, w: number, h: number): void {
  const rt = getRuntime(world);
  const target = clamp(Math.round(count), 4, 14);
  rt.cubes = Array.from({ length: target }, (_, i) => makeCube(i, w, h, false));
  rt.summons = []; rt.sparks = []; rt.seq = target;
  world.entities = [{ x: w * 0.5, y: h * 0.5, vx: 0, vy: 0, r: 1, color: "#f472b6", connected: true, seedsLeft: 1, phase: 0 }];
}

export function onDownXmasHoloGift3D(world: SpecialWorld, x: number, y: number, w: number, h: number, accent: string): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  let hit = false;
  for (let i = rt.cubes.length - 1; i >= 0; i -= 1) {
    if (Math.hypot(rt.cubes[i]!.x - x, rt.cubes[i]!.y - y) < 110) {
      unboxHoloCube(world, rt, rt.cubes[i]!, i, w, h, mood); hit = true;
    }
  }
  if (!hit) spawnStardustSphereSparks(rt.sparks, x, y, mood.fw[0]!, mood.star, 70, 0.9);
}

export function onWheelXmasHoloGift3D(world: SpecialWorld, x: number, y: number, deltaY: number): void {
  const rt = getRuntime(world);
  const sign = deltaY >= 0 ? 1 : -1;
  for (const c of rt.cubes) {
    const dx = x - c.x; const dy = y - c.y; const d = Math.hypot(dx, dy) || 1;
    c.vx += (dx / d) * 1.4 - (dy / d) * 1.8 * sign;
    c.vy += ((dy / d) * 1.4 + (dx / d) * 1.8 * sign) * 0.5;
  }
}

export function stepXmasHoloGift3D(
  world: SpecialWorld, dtMs: number, t: number, maxCount: number, motion: SpecialMotion,
  px: number, py: number, w: number, h: number, accent: string,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  const target = clamp(Math.round(maxCount), 4, 14);
  while (rt.cubes.length < target) rt.cubes.push(makeCube(++rt.seq, w, h, true));
  while (rt.cubes.length > target + 2) rt.cubes.pop();

  for (let i = rt.cubes.length - 1; i >= 0; i -= 1) {
    const c = rt.cubes[i]!;
    if (motion === "dynamic") {
      c.y += c.vy * f; c.x += (c.vx + Math.sin(t * 1.5 + c.ph) * 0.35) * f;
      c.rx += c.vrx * f; c.ry += c.vry * f; c.vx *= Math.pow(0.98, f);
      if (c.y > h + 48) { c.y = -44; c.x = w * (0.14 + Math.random() * 0.72); }
    }
    if (px > -999 && Math.hypot(px - c.x, py - c.y) < c.size * 1.35 + 18) {
      unboxHoloCube(world, rt, c, i, w, h, mood);
    }
  }
  for (let i = rt.summons.length - 1; i >= 0; i -= 1) {
    const sm = rt.summons[i]!; sm.y += sm.vy * f; sm.life -= 0.0085 * f;
    if (sm.life <= 0) rt.summons.splice(i, 1);
  }
  for (let i = rt.sparks.length - 1; i >= 0; i -= 1) {
    const s = rt.sparks[i]!; s.x += s.vx * f; s.y += s.vy * f;
    s.vx *= Math.pow(0.974, f); s.vy = s.vy * Math.pow(0.974, f) + 0.03 * f; s.life -= 0.015 * f;
    if (s.life <= 0) rt.sparks.splice(i, 1);
  }
}

export function renderXmasHoloGift3D(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, t: number,
  px: number, py: number, w: number, h: number, accent: string, elemScale = 1,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const scMul = clamp(elemScale, 0.6, 1.6);
  const fov = 480;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const a of TREE3D_SNOW) {
    const ax = ((a.x * w + Math.sin(t * 0.7 + a.ph) * 24) % w + w) % w;
    const ay = ((a.y * h + t * 24 * a.vy) % h + h) % h;
    ctx.fillStyle = mood.floor[a.ci]!; ctx.globalAlpha = (0.22 + 0.36 * a.z) * (0.55 + 0.45 * Math.sin(t * 2.6 + a.ph));
    ctx.beginPath(); ctx.arc(ax, ay, a.sz, 0, Math.PI * 2); ctx.fill();
  }

  for (const c of rt.cubes) {
    const cxR = Math.cos(c.rx); const sxR = Math.sin(c.rx); const cyR = Math.cos(c.ry); const syR = Math.sin(c.ry);
    const sz = c.size * scMul;
    const col = c.isRoyal ? mood.star : mood.body[c.ci]!;
    const proj = (vx: number, vy: number, vz: number): [number, number, number] => {
      const y1 = vy * cxR - vz * sxR; const z1 = vy * sxR + vz * cxR;
      const x2 = vx * cyR + z1 * syR; const z2 = -vx * syR + z1 * cyR;
      const sc = fov / (fov + z2 * sz + 120);
      return [c.x + x2 * sz * sc, c.y + y1 * sz * sc, sc];
    };
    CUBE_EDGES.forEach(([a, b], eIdx) => {
      const isRib = eIdx >= 12; const steps = isRib ? 8 : 10;
      for (let k = 0; k <= steps; k += 1) {
        const f = k / steps;
        const [qx, qy, sc] = proj(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
        const pCol = isRib ? mood.star : k === 0 || k === steps ? "#ffffff" : col;
        if ((k === 0 || k === steps) && !isRib) drawStardustPin(ctx, qx, qy, 3.2 * sc, pCol, 0.72);
        else { ctx.fillStyle = pCol; ctx.globalAlpha = isRib ? 0.92 : 0.78; ctx.beginPath(); ctx.arc(qx, qy, (isRib ? 0.95 : 0.78) * sc, 0, Math.PI * 2); ctx.fill(); }
      }
    });
    for (const s of [-1, 1] as const) {
      for (let k = 0; k <= 9; k += 1) {
        const a = (k / 9) * Math.PI;
        const [qx, qy, sc] = proj(s * Math.sin(a) * 0.75, -1 - Math.sin(a) * 0.55, Math.cos(a) * 0.25);
        ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.88;
        ctx.beginPath(); ctx.arc(qx, qy, 0.85 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }
    const [topX, topY] = proj(0, -1.05, 0);
    drawOpticalCross3D(ctx, topX, topY, (c.isRoyal ? 17 : 11) * scMul, mood.star, c.isRoyal ? 0.95 : 0.72);
  }

  for (const sm of rt.summons) {
    const al = Math.min(1, sm.life * 1.5);
    if (sm.kind === "butterflies" || sm.kind === "crown") {
      const cnt = sm.kind === "crown" ? 4 : 2;
      for (let k = 0; k < cnt; k += 1) {
        drawStardustButterfly(ctx, sm.x + Math.cos(t * 4 + k * 2.1) * (22 + (1 - sm.life) * 30), sm.y + Math.sin(t * 3 + k) * 11, 0.72 * scMul, t, sm.col, "#ffffff", k * 1.7, Math.cos(t * 4 + k) >= 0 ? 1 : -1, al);
      }
    } else {
      for (let k = 0; k < 85; k += 1) {
        const u = k / 84; const r = (1 - u) * 22 * scMul; const a = u * 18 + t * 5;
        ctx.fillStyle = k % 4 === 0 ? "#ffffff" : sm.col; ctx.globalAlpha = al * 0.88;
        ctx.beginPath(); ctx.arc(sm.x + Math.cos(a) * r, sm.y + 18 - u * 44 * scMul, 0.9, 0, Math.PI * 2); ctx.fill();
      }
      drawOpticalCross3D(ctx, sm.x, sm.y - 28 * scMul, 13 * scMul, mood.star, al);
    }
  }
  for (const spk of rt.sparks) {
    const ratio = spk.life / spk.maxLife;
    if (spk.glint) drawStardustPin(ctx, spk.x, spk.y, spk.sz * 3.8 * Math.max(0.25, ratio), spk.col, Math.min(1, ratio));
    else { ctx.fillStyle = spk.col; ctx.globalAlpha = Math.min(1, ratio * 1.1); ctx.beginPath(); ctx.arc(spk.x, spk.y, spk.sz * Math.max(0.3, ratio), 0, Math.PI * 2); ctx.fill(); }
  }
  if (px > -999) drawOpticalCross3D(ctx, px, py, 14 * scMul, mood.star, 0.92);
  ctx.restore();
}
