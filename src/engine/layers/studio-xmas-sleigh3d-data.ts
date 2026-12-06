import { safeLinearGrad } from "./studio-cursors-draw-utils";
import { drawStardustPin, TREE3D_SNOW, type Tree3DMood } from "./studio-xmas-tree3d-data";

export interface SleighSpark {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; sz: number; glint: boolean; col: string;
}

export interface CloudGrain {
  x: number; y: number; z: number; sz: number; glint: boolean; kind: string; ph: number;
}

export interface Pose3D {
  x: number; y: number; yaw: number; pitch: number; bank: number;
}

export function makeXmasRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function normAng3D(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export function drawOpticalCross3D(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, col: string, alpha: number): void {
  drawStardustPin(ctx, x, y, len * 0.95, col, alpha * 0.72);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha * 0.88;
  for (let k = 0; k < 2; k += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = safeLinearGrad(ctx, 0, -len, 0, len, [[0, "rgba(255,255,255,0)"], [0.46, col], [0.5, "#ffffff"], [0.54, col], [1, "rgba(255,255,255,0)"]], col);
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(1.25, 0); ctx.lineTo(0, len); ctx.lineTo(-1.25, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function spawnStardustSphereSparks(arr: SleighSpark[], x: number, y: number, c1: string, c2: string, count = 76, speedMul = 1): void {
  for (let i = 0; i < count; i += 1) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const spd = (1.6 + Math.random() * 2.7) * speedMul * (i % 3 === 0 ? 1.15 : 0.78);
    arr.push({
      x, y, vx: Math.sin(phi) * Math.cos(theta) * spd, vy: Math.cos(phi) * spd * 0.92 - 0.3,
      life: 0.88 + Math.random() * 0.5, maxLife: 1.38, sz: 0.68 + Math.random() * 1.0,
      glint: i % 5 === 0, col: i % 3 === 0 ? "#ffffff" : i % 2 ? c1 : c2,
    });
  }
  if (arr.length > 360) arr.splice(0, arr.length - 360);
}

export function stepStardustSparks(arr: SleighSpark[], f: number): void {
  const drag = Math.pow(0.974, f);
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    const s = arr[i]!;
    s.x += s.vx * f; s.y += s.vy * f;
    s.vx *= drag; s.vy = s.vy * drag + 0.03 * f; s.life -= 0.015 * f;
    if (s.life <= 0) arr.splice(i, 1);
  }
}

export function renderAmbientSnow3D(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, mood: Tree3DMood): void {
  for (const a of TREE3D_SNOW) {
    const ax = ((a.x * w + Math.sin(t * 0.7 + a.ph) * 24) % w + w) % w;
    const ay = ((a.y * h + t * 24 * a.vy) % h + h) % h;
    ctx.fillStyle = mood.floor[a.ci]!;
    ctx.globalAlpha = (0.22 + 0.36 * a.z) * (0.55 + 0.45 * Math.sin(t * 2.6 + a.ph));
    ctx.beginPath(); ctx.arc(ax, ay, a.sz, 0, Math.PI * 2); ctx.fill();
  }
}

export function renderStardustSparks(ctx: CanvasRenderingContext2D, sparks: readonly SleighSpark[]): void {
  for (const spk of sparks) {
    const ratio = spk.life / spk.maxLife;
    if (spk.glint) drawStardustPin(ctx, spk.x, spk.y, spk.sz * 3.8 * Math.max(0.25, ratio), spk.col, Math.min(1, ratio));
    else {
      ctx.fillStyle = spk.col; ctx.globalAlpha = Math.min(1, ratio * 1.1);
      ctx.beginPath(); ctx.arc(spk.x, spk.y, spk.sz * Math.max(0.3, ratio), 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function projectPose3D(lx: number, ly: number, lz: number, p: Pose3D, scaleMul: number): [number, number, number] {
  const cp = Math.cos(p.pitch); const sp = Math.sin(p.pitch);
  const x1 = lx * cp - ly * sp; const y1 = lx * sp + ly * cp;
  const cb = Math.cos(p.bank); const sb = Math.sin(p.bank);
  const y2 = y1 * cb - lz * sb; const z2 = y1 * sb + lz * cb;
  const cy = Math.cos(p.yaw); const sy = Math.sin(p.yaw);
  const rx = x1 * cy - z2 * sy; const rz = x1 * sy + z2 * cy;
  const sc = (440 / (440 - rz * 0.85 + 140)) * scaleMul;
  return [p.x + rx * sc, p.y + y2 * sc, sc];
}

export function sampleSpine3D(sp: readonly Pose3D[], targetDist: number): Pose3D {
  if (sp.length === 0) return { x: 400, y: 260, yaw: 0, pitch: 0, bank: 0 };
  let acc = 0;
  for (let i = 0; i < sp.length - 1; i += 1) {
    const a = sp[i]!; const b = sp[i + 1]!;
    const seg = Math.hypot(b.x - a.x, b.y - a.y) || 0.001;
    if (acc + seg >= targetDist) {
      const f = (targetDist - acc) / seg;
      return {
        x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f,
        yaw: a.yaw + normAng3D(b.yaw - a.yaw) * f, pitch: a.pitch + (b.pitch - a.pitch) * f, bank: a.bank + (b.bank - a.bank) * f,
      };
    }
    acc += seg;
  }
  return sp[sp.length - 1]!;
}

function buildSleighStatic() {
  const rnd = makeXmasRng(20261224);
  const sleigh: CloudGrain[] = [];
  const deer: CloudGrain[] = [];
  const addCurve = (arr: CloudGrain[], p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number], n: number, kind: string, zSpread: number) => {
    for (let i = 0; i <= n; i += 1) {
      const t = i / n; const m = 1 - t;
      const x = m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0];
      const y = m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1];
      for (const side of [-1, 1] as const) {
        arr.push({ x: x + (rnd() - 0.5) * 2.0, y: y + (rnd() - 0.5) * 2.0, z: side * zSpread * (0.72 + rnd() * 0.28), sz: 0.68 + rnd() * 0.85, glint: i % 5 === 0, kind, ph: rnd() * 6.28 });
      }
    }
  };
  addCurve(sleigh, [-32, -8], [-22, -26], [0, 4], [28, -4], 36, "sleigh", 14);
  addCurve(sleigh, [-28, 6], [-10, 14], [14, 14], [30, 4], 32, "sleigh", 14);
  addCurve(sleigh, [-34, 18], [0, 18], [32, 18], [40, 4], 40, "runner", 15.5);
  addCurve(sleigh, [40, 4], [45, -5], [36, -10], [32, -4], 15, "runner", 15.5);
  for (let i = 0; i < 44; i += 1) sleigh.push({ x: -20 + rnd() * 22, y: -12 + rnd() * 14, z: (rnd() - 0.5) * 20, sz: 0.72 + rnd() * 0.88, glint: i % 6 === 0, kind: "gift", ph: rnd() * 6.28 });
  addCurve(deer, [-18, 2], [-7, -6], [7, -5], [16, 1], 26, "deer", 7.5);
  addCurve(deer, [-16, 6], [-5, 9], [7, 8], [14, 3], 22, "deer", 6.5);
  addCurve(deer, [10, -2], [15, -14], [20, -18], [26, -14], 18, "deer", 4.5);
  addCurve(deer, [18, -17], [13, -29], [4, -36], [-3, -40], 18, "antler", 8.5);
  addCurve(deer, [12, -28], [17, -34], [21, -38], [24, -41], 12, "antler", 7.5);
  const aurora = Array.from({ length: 680 }, (_, i) => ({ u: i / 679, v: Math.pow(rnd(), 1.35), strand: i % 2, sz: 0.55 + rnd() * 0.88, ph: rnd() * 6.28, ci: i % 5 }));
  const hills = Array.from({ length: 820 }, (_, i) => ({ x: rnd(), z: rnd(), sz: 0.55 + rnd() * 0.92, glint: i % 16 === 0, ph: rnd() * 6.28, ci: i % 4 }));
  return { sleigh, deer, aurora, hills };
}

export const SLEIGH_STATIC = buildSleighStatic();
