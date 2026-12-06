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

interface GlobeSnow {
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  sz: number; glow: boolean; ci: number; ph: number;
}
interface GlobeRuntime {
  tiltX: number; tiltY: number; vTiltX: number; vTiltY: number;
  blizzard: number; globeRot: number; spinVel: number; shakeSoundCd: number;
  snow: GlobeSnow[]; bfs: { x: number; y: number; ang: number; c1: string; life: number }[];
  sparks: SleighSpark[];
}

function buildGlobeStatic() {
  const rnd = makeXmasRng(20261231);
  const tree = Array.from({ length: 980 }, (_, i) => {
    const u = 1 - Math.sqrt(rnd());
    const cone = Math.pow(1 - u, 1.08) * (0.85 + 0.22 * Math.pow(1 - ((u * 5.5) % 1), 1.5));
    const ang = u * Math.PI * 10 + (i % 5) * 1.256 + (rnd() - 0.5) * 0.6;
    const r = cone * (rnd() < 0.75 ? 0.9 + rnd() * 0.12 : 0.25 + rnd() * 0.65);
    return { u, r, ang, sz: 0.55 + rnd() * 0.88, glow: i % 11 === 0, ci: i % 5, ph: rnd() * 6.28 };
  });
  const rim = Array.from({ length: 460 }, (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 460); const th = Math.PI * (1 + Math.sqrt(5)) * i;
    return { x: Math.sin(phi) * Math.cos(th), y: Math.cos(phi), z: Math.sin(phi) * Math.sin(th), sz: 0.55 + rnd() * 0.7 };
  });
  return { tree, rim };
}

const GLOBE_STATIC = buildGlobeStatic();
const RUNTIME = new WeakMap<SpecialWorld, GlobeRuntime>();

function createGlobeSnow(): GlobeSnow[] {
  const rnd = makeXmasRng(88481225);
  return Array.from({ length: 820 }, (_, i) => {
    const d = Math.cbrt(rnd()) * 0.93; const phi = Math.acos(2 * rnd() - 1); const th = rnd() * Math.PI * 2;
    return {
      x: d * Math.sin(phi) * Math.cos(th), y: d * Math.cos(phi), z: d * Math.sin(phi) * Math.sin(th),
      vx: 0, vy: 0.002 + rnd() * 0.004, vz: 0, sz: 0.55 + rnd() * 1.0, glow: i % 9 === 0, ci: i % 4, ph: rnd() * 6.28,
    };
  });
}

function getRuntime(world: SpecialWorld): GlobeRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = { tiltX: 0, tiltY: 0, vTiltX: 0, vTiltY: 0, blizzard: 0.35, globeRot: 0, spinVel: 0, shakeSoundCd: 0, snow: createGlobeSnow(), bfs: [], sparks: [] };
    RUNTIME.set(world, rt);
  }
  return rt;
}

export function resetXmasGlobe3D(world: SpecialWorld, w: number, h: number): void {
  const rt = getRuntime(world);
  rt.blizzard = 0.65; rt.bfs = []; rt.sparks = []; rt.snow = createGlobeSnow();
  world.entities = [{ x: w * 0.5, y: h * 0.5, vx: 0, vy: 0, r: 1, color: "#f472b6", connected: true, seedsLeft: 1, phase: 0 }];
}

export function onDownXmasGlobe3D(world: SpecialWorld, x: number, y: number, w: number, h: number, accent: string): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  rt.blizzard = Math.min(1.5, rt.blizzard + 0.45);
  spawnStardustSphereSparks(rt.sparks, x, y, mood.bf[1]!, mood.star, 80, 0.9);
  if (rt.bfs.length < 8) rt.bfs.push({ x: clamp(x - w * 0.5, -110, 110), y: clamp(y - h * 0.48, -90, 110), ang: Math.random() * 6.28, c1: mood.bf[rt.bfs.length % 4]!, life: 1 });
  world.score += 1;
}

export function onWheelXmasGlobe3D(world: SpecialWorld, deltaY: number): void {
  const rt = getRuntime(world);
  rt.spinVel = clamp(rt.spinVel + (deltaY >= 0 ? 0.022 : -0.022), -0.07, 0.07);
}

export function stepXmasGlobe3D(
  world: SpecialWorld, dtMs: number, t: number, motion: SpecialMotion, pvx: number, pvy: number,
): void {
  const rt = getRuntime(world);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  stepStardustSparks(rt.sparks, f);
  const mag = Math.hypot(pvx, pvy);
  rt.shakeSoundCd = Math.max(0, rt.shakeSoundCd - dtMs);
  if (mag > 12) {
    rt.vTiltX += pvx * 0.0016; rt.vTiltY += pvy * 0.0016;
    rt.blizzard = Math.min(1.5, rt.blizzard + mag * 0.005);
    for (const s of rt.snow) {
      s.vx += pvx * 0.00024 + (Math.random() - 0.5) * 0.006;
      s.vy += -Math.abs(pvx) * 0.00015 + pvy * 0.00016 + (Math.random() - 0.5) * 0.006;
      s.vz += (Math.random() - 0.5) * 0.008;
    }
    if (mag > 32 && rt.shakeSoundCd <= 0) { rt.shakeSoundCd = 240; world.score += 1; }
  }
  rt.vTiltX = (rt.vTiltX - rt.tiltX * 0.085) * 0.90;
  rt.vTiltY = (rt.vTiltY - rt.tiltY * 0.085) * 0.90;
  rt.tiltX = clamp(rt.tiltX + rt.vTiltX * f, -0.36, 0.36);
  rt.tiltY = clamp(rt.tiltY + rt.vTiltY * f, -0.26, 0.26);
  rt.blizzard = Math.max(0.18, rt.blizzard * Math.pow(0.992, f));
  rt.spinVel *= Math.pow(0.96, f);
  if (motion === "dynamic") rt.globeRot += (0.007 + rt.spinVel + rt.blizzard * 0.008) * f;

  const swirl = 0.012 + rt.blizzard * 0.032;
  for (const s of rt.snow) {
    if (motion !== "dynamic") continue;
    s.vx = (s.vx - s.z * swirl * 0.08) * 0.985; s.vz = (s.vz + s.x * swirl * 0.08) * 0.985;
    s.vy = (s.vy + 0.00022 - rt.blizzard * 0.00018 * Math.sin(t * 3 + s.ph)) * 0.99;
    s.x += s.vx * f; s.y += s.vy * f; s.z += s.vz * f;
    const dist = Math.hypot(s.x, s.y, s.z);
    if (s.y > 0.72) {
      s.y = -0.78 - Math.random() * 0.15; const r2 = Math.sqrt(Math.random()) * 0.6; const a2 = Math.random() * 6.28;
      s.x = Math.cos(a2) * r2; s.z = Math.sin(a2) * r2; s.vy = 0.002 + Math.random() * 0.003;
    } else if (dist > 0.95) {
      const nx = s.x / dist; const ny = s.y / dist; const nz = s.z / dist;
      s.x = nx * 0.94; s.y = ny * 0.94; s.z = nz * 0.94;
      const dot = s.vx * nx + s.vy * ny + s.vz * nz;
      s.vx -= 1.7 * dot * nx; s.vy -= 1.7 * dot * ny; s.vz -= 1.7 * dot * nz;
    }
  }
  for (let i = rt.bfs.length - 1; i >= 0; i -= 1) {
    const bf = rt.bfs[i]!; bf.ang += 0.028 * f; bf.y -= 0.35 * f; bf.life -= 0.005 * f;
    if (bf.life <= 0) rt.bfs.splice(i, 1);
  }
}

export function renderXmasGlobe3D(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, t: number, px: number, py: number, w: number, h: number, accent: string, elemScale = 1,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const scMul = clamp(elemScale, 0.6, 1.6);
  const cx = w * 0.5; const cy = h * 0.47; const R = Math.min(w, h) * 0.33 * Math.min(1.25, scMul); const fov = 540;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  renderAmbientSnow3D(ctx, w, h, t, mood);
  ctx.save();
  ctx.translate(cx + rt.tiltX * 34, cy + rt.tiltY * 20);
  ctx.rotate(rt.tiltX * 0.45);
  for (let row = 0; row < 4; row += 1) {
    const py0 = R * (0.90 + row * 0.085); const rad = R * (0.64 + row * 0.065); const cnt = 60 + row * 10;
    for (let k = 0; k < cnt; k += 1) {
      const a = (k / cnt) * Math.PI * 2 + rt.globeRot * (row % 2 ? -0.4 : 0.4);
      const rx = Math.cos(a) * rad; const rz = Math.sin(a) * rad; const sc = fov / (fov + rz + 120);
      ctx.fillStyle = k % 4 === 0 ? "#ffffff" : mood.star; ctx.globalAlpha = 0.22 + 0.55 * ((rz + rad) / (2 * rad));
      ctx.beginPath(); ctx.arc(rx * sc, py0 + rz * 0.16 * sc, 0.9 * sc, 0, Math.PI * 2); ctx.fill();
    }
  }
  const treeH = R * 1.28; const treeBaseY = R * 0.68; const treeMaxR = R * 0.54;
  for (const p of GLOBE_STATIC.tree) {
    const ang = p.ang + rt.globeRot;
    const rx = Math.cos(ang) * p.r * treeMaxR; const rz = Math.sin(ang) * p.r * treeMaxR; const sc = fov / (fov + rz + 120);
    const sx = rx * sc; const sy = treeBaseY - p.u * treeH + rz * 0.12 * sc;
    const col = mood.body[p.ci]!; const tw = 0.6 + 0.4 * Math.sin(t * 4 + p.ph);
    if (p.glow) drawStardustPin(ctx, sx, sy, p.sz * 3.4 * sc, col, 0.82 * tw);
    else { ctx.fillStyle = col; ctx.globalAlpha = 0.9 * tw; ctx.beginPath(); ctx.arc(sx, sy, p.sz * sc, 0, Math.PI * 2); ctx.fill(); }
  }
  drawOpticalCross3D(ctx, 0, treeBaseY - treeH - 6, 18, mood.star, 0.9);
  for (const s of rt.snow) {
    const sc = fov / (fov + s.z * R + 120); const sx = s.x * R * sc; const sy = s.y * R * sc;
    const col = mood.floor[s.ci]!; const al = (0.3 + 0.7 * ((s.z + 1) * 0.5)) * (0.6 + 0.4 * Math.sin(t * 5 + s.ph));
    if (s.glow && rt.blizzard > 0.35) drawStardustPin(ctx, sx, sy, s.sz * 3.2 * sc, col, al * 0.78);
    else { ctx.fillStyle = col; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(sx, sy, s.sz * sc, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const bf of rt.bfs) {
    const bx = bf.x + Math.cos(bf.ang) * 24;
    if (Math.hypot(bx, bf.y) < R * 0.88) drawStardustButterfly(ctx, bx, bf.y, 0.64, t, bf.c1, mood.star, bf.ang, Math.cos(bf.ang) >= 0 ? 1 : -1, Math.min(1, bf.life * 1.6));
  }
  const cosR = Math.cos(rt.globeRot * 0.35); const sinR = Math.sin(rt.globeRot * 0.35);
  GLOBE_STATIC.rim.forEach((g, i) => {
    if (g.y > 0.84) return;
    const rx = g.x * cosR - g.z * sinR; const rz = g.x * sinR + g.z * cosR;
    const rim = Math.pow(Math.hypot(rx, g.y), 3.2); if (rim < 0.25) return;
    const sc = fov / (fov + rz * R + 120);
    ctx.fillStyle = i % 3 === 0 ? "#ffffff" : mood.helix[1]!; ctx.globalAlpha = rim * 0.58;
    ctx.beginPath(); ctx.arc(rx * R * sc, g.y * R * sc, g.sz * sc, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = "rgba(255,255,255,0.26)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, 0, R * 0.93, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke();
  ctx.restore();
  renderStardustSparks(ctx, rt.sparks);
  if (px > -999) drawOpticalCross3D(ctx, px, py, 13 * scMul, "#ffffff", 0.88);
  ctx.restore();
}
