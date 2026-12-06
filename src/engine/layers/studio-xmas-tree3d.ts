import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialWorld } from "./special-physics";
import { safeLinearGrad } from "./studio-cursors-draw-utils";
import {
  drawStardustButterfly,
  drawStardustPin,
  resolveTree3DMood,
  TREE3D_BUTTERFLIES,
  TREE3D_PARTICLES,
  TREE3D_SNOW,
  tree3DRadius,
  type Tree3DMood,
} from "./studio-xmas-tree3d-data";

interface FwRocket { x: number; y: number; tx: number; ty: number; c1: string; c2: string; }
interface FwSpark { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; sz: number; glint: boolean; col: string; }
interface Meteor { x: number; y: number; vx: number; vy: number; life: number; col: string; }
interface DustDot { x: number; y: number; vx: number; vy: number; life: number; sz: number; col: string; }
interface Wisp { u: number; ang0: number; trail: { x: number; y: number; col: string }[]; }

interface Tree3DRuntime {
  rotAngle: number; spinBoost: number; assemble: number; breathTide: number;
  lastTideAt: number; lastFwAt: number; lastMeteorAt: number;
  rockets: FwRocket[]; sparks: FwSpark[]; meteors: Meteor[]; meteorDust: DustDot[];
  floorRings: { r: number; life: number }[]; bfDust: DustDot[][]; wisps: Wisp[];
}

const RUNTIME = new WeakMap<SpecialWorld, Tree3DRuntime>();

function getRuntime(world: SpecialWorld): Tree3DRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = {
      rotAngle: 0, spinBoost: 0, assemble: 1, breathTide: -1, lastTideAt: 0, lastFwAt: 0, lastMeteorAt: 0,
      rockets: [], sparks: [], meteors: [], meteorDust: [], floorRings: [],
      bfDust: TREE3D_BUTTERFLIES.map(() => []),
      wisps: [0, 1, 2].map((i) => ({ u: i / 3, ang0: (i * Math.PI * 2) / 3, trail: [] })),
    };
    RUNTIME.set(world, rt);
  }
  return rt;
}

function launchFirework(rt: Tree3DRuntime, w: number, h: number, mood: Tree3DMood, tx?: number, ty?: number): void {
  const fx = tx ?? (Math.random() < 0.5 ? w * (0.12 + Math.random() * 0.21) : w * (0.67 + Math.random() * 0.21));
  const fy = ty ?? h * (0.12 + Math.random() * 0.28);
  rt.rockets.push({
    x: fx + (Math.random() - 0.5) * 28, y: h + 8, tx: fx, ty: fy,
    c1: mood.fw[Math.floor(Math.random() * mood.fw.length)]!,
    c2: mood.fw[Math.floor(Math.random() * mood.fw.length)]!,
  });
}

function explodeFirework(rt: Tree3DRuntime, x: number, y: number, c1: string, c2: string): void {
  const n = 76;
  for (let i = 0; i < n; i += 1) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const spd = (1.7 + Math.random() * 2.5) * (i % 3 === 0 ? 1.15 : 0.76);
    rt.sparks.push({
      x, y, vx: Math.sin(phi) * Math.cos(theta) * spd, vy: Math.cos(phi) * spd * 0.9 - 0.35,
      life: 0.88 + Math.random() * 0.5, maxLife: 1.38, sz: 0.75 + Math.random() * 1.05,
      glint: i % 5 === 0, col: i % 3 === 0 ? "#ffffff" : i % 2 ? c1 : c2,
    });
  }
  if (rt.sparks.length > 360) rt.sparks.splice(0, rt.sparks.length - 360);
}

export function resetXmasTree3D(world: SpecialWorld, w: number, h: number): void {
  const rt = getRuntime(world);
  rt.assemble = 0; rt.breathTide = 0;
  rt.rockets = []; rt.sparks = []; rt.meteors = []; rt.meteorDust = [];
  rt.floorRings = [{ r: 0.14, life: 1 }];
  rt.bfDust = TREE3D_BUTTERFLIES.map(() => []);
  world.entities = [{ x: w * 0.5, y: h * 0.5, vx: 0, vy: 0, r: 1, color: "#f472b6", connected: true, seedsLeft: 1, phase: 0 }];
}

export function onDownXmasTree3D(world: SpecialWorld, x: number, y: number, w: number, h: number, accent: string): void {
  const rt = getRuntime(world);
  launchFirework(rt, w, h, resolveTree3DMood(accent), x, y);
  rt.breathTide = 0;
  rt.floorRings.push({ r: 0.14, life: 1 });
}

export function onWheelXmasTree3D(world: SpecialWorld, deltaY: number): void {
  const rt = getRuntime(world);
  rt.spinBoost = clamp(rt.spinBoost + (deltaY >= 0 ? 0.018 : -0.018), -0.08, 0.08);
}

export function stepXmasTree3D(
  world: SpecialWorld, dtMs: number, timeSec: number, motion: SpecialMotion, w: number, h: number, accent: string,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  rt.spinBoost *= Math.pow(0.96, f);
  rt.rotAngle += ((motion === "dynamic" ? 0.0052 : 0.0012) + rt.spinBoost) * f;
  if (rt.assemble < 1) rt.assemble = Math.min(1, rt.assemble + 0.012 * f);

  if (motion === "dynamic") {
    if (timeSec - rt.lastTideAt > 4.6) { rt.lastTideAt = timeSec; rt.breathTide = 0; rt.floorRings.push({ r: 0.14, life: 1 }); }
    if (timeSec - rt.lastFwAt > 3.2 && rt.rockets.length < 3) { rt.lastFwAt = timeSec; launchFirework(rt, w, h, mood); }
    if (timeSec - rt.lastMeteorAt > 3.8 && rt.meteors.length < 2) {
      rt.lastMeteorAt = timeSec;
      rt.meteors.push({ x: w * (0.2 + Math.random() * 0.7), y: h * (0.04 + Math.random() * 0.18), vx: -5.2 - Math.random() * 2.4, vy: 2.2 + Math.random() * 1.1, life: 1, col: mood.star });
    }
  }
  if (rt.breathTide >= 0) { rt.breathTide += 0.015 * f; if (rt.breathTide > 1.25) rt.breathTide = -1; }

  for (let i = rt.meteors.length - 1; i >= 0; i -= 1) {
    const m = rt.meteors[i]!;
    m.x += m.vx * f; m.y += m.vy * f; m.life -= 0.022 * f;
    rt.meteorDust.push({ x: m.x, y: m.y, vx: -m.vx * 0.09, vy: -m.vy * 0.09, life: 0.72, sz: 0.8 + Math.random() * 0.8, col: m.col });
    if (m.life <= 0) rt.meteors.splice(i, 1);
  }
  for (let i = rt.rockets.length - 1; i >= 0; i -= 1) {
    const rk = rt.rockets[i]!;
    rk.x += (rk.tx - rk.x) * 0.06 * f; rk.y += ((rk.ty - rk.y) * 0.08 - 1.7) * f;
    rt.meteorDust.push({ x: rk.x, y: rk.y, vx: (Math.random() - 0.5) * 0.4, vy: 0.5, life: 0.45, sz: 0.95, col: rk.c1 });
    if (rk.y <= rk.ty + 10) { explodeFirework(rt, rk.x, rk.y, rk.c1, rk.c2); rt.rockets.splice(i, 1); }
  }
  for (let i = rt.meteorDust.length - 1; i >= 0; i -= 1) {
    const d = rt.meteorDust[i]!; d.x += d.vx * f; d.y += d.vy * f; d.life -= 0.026 * f;
    if (d.life <= 0) rt.meteorDust.splice(i, 1);
  }
  for (let i = rt.floorRings.length - 1; i >= 0; i -= 1) {
    const rg = rt.floorRings[i]!; rg.r += 0.017 * f; rg.life -= 0.011 * f;
    if (rg.life <= 0) rt.floorRings.splice(i, 1);
  }
  for (let i = rt.sparks.length - 1; i >= 0; i -= 1) {
    const s = rt.sparks[i]!; s.x += s.vx * f; s.y += s.vy * f;
    s.vx *= Math.pow(0.974, f); s.vy = s.vy * Math.pow(0.974, f) + 0.034 * f; s.life -= 0.015 * f;
    if (s.life <= 0) rt.sparks.splice(i, 1);
  }
}

export function renderXmasTree3D(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, t: number, w: number, h: number, accent: string, elemScale = 1,
): void {
  const rt = getRuntime(world);
  const mood = resolveTree3DMood(accent);
  const scaleMul = clamp(elemScale, 0.5, 1.8);
  const cx = w * 0.5;
  const th = Math.min(h * 0.70 * scaleMul, h * 0.84);
  const baseY = h * 0.5 + th * 0.5;
  const maxR = Math.min(w * 0.34 * scaleMul, th * 0.44);
  const fov = 560;
  const asmEase = 1 - Math.pow(1 - rt.assemble, 3.2);
  const disperse = 1 - asmEase;
  const swirl = disperse * 5.0;
  const rot = rt.rotAngle;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (const a of TREE3D_SNOW) {
    if (a.z >= 0.5) continue;
    const ax = ((a.x * w + Math.sin(t * 0.7 + a.ph) * 20) % w + w) % w;
    const ay = ((a.y * h + (a.rising ? -1 : 1) * t * 20 * a.vy) % h + h) % h;
    ctx.fillStyle = mood.floor[a.ci]!; ctx.globalAlpha = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(t * 2.8 + a.ph));
    ctx.beginPath(); ctx.arc(ax, ay, a.sz * 0.85, 0, Math.PI * 2); ctx.fill();
  }
  for (const m of rt.meteors) drawStardustPin(ctx, m.x, m.y, 11, m.col, m.life);
  for (const rk of rt.rockets) drawStardustPin(ctx, rk.x, rk.y, 8, "#ffffff", 0.9);
  for (const d of rt.meteorDust) {
    ctx.fillStyle = d.col; ctx.globalAlpha = d.life * 0.85;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.sz * d.life, 0, Math.PI * 2); ctx.fill();
  }
  for (const rg of rt.floorRings) {
    for (let k = 0; k < 56; k += 1) {
      const a = (k / 56) * Math.PI * 2 + rot * 0.5;
      const rx = Math.cos(a) * rg.r * maxR * 1.4; const rz = Math.sin(a) * rg.r * maxR * 1.4;
      const sc = fov / (fov + rz + 140);
      ctx.fillStyle = k % 2 ? mood.star : "#ffffff"; ctx.globalAlpha = rg.life * 0.65;
      ctx.beginPath(); ctx.arc(cx + rx * sc, baseY + 6 + rz * 0.21 * sc, 1.05 * sc, 0, Math.PI * 2); ctx.fill();
    }
  }

  for (let i = 0; i < TREE3D_PARTICLES.length; i += 1) {
    const p = TREE3D_PARTICLES[i]!;
    let sx: number; let sy: number; let rz: number; let sc: number; let col: string;
    if (p.kind === "crown") {
      const crownR = Math.min(w, h) * 0.052 * Math.min(1.3, scaleMul);
      sx = cx + p.dx * crownR + p.sx0 * maxR * 1.4 * disperse;
      sy = baseY - th - 10 + p.dy * crownR + p.sy0 * th * 0.5 * disperse;
      rz = maxR * 0.6; sc = 1.05; col = i % 3 === 0 ? "#ffffff" : mood.star;
    } else {
      const spd = p.kind === "floor" ? -0.42 : p.kind === "helix" ? 1.12 : 1.0;
      const ang = p.ang + rot * spd + swirl;
      const rx = Math.cos(ang) * p.r * maxR + p.sx0 * maxR * 1.65 * disperse;
      rz = Math.sin(ang) * p.r * maxR + p.sz0 * maxR * 1.4 * disperse;
      sc = fov / (fov + rz + 140);
      sx = cx + rx * sc;
      sy = baseY - p.u * th + rz * (p.kind === "floor" ? 0.21 : 0.13) * sc + p.sy0 * th * 0.55 * disperse;
      col = p.kind === "tree" ? mood.body[p.ci]! : p.kind === "helix" ? mood.helix[p.ci]! : mood.floor[p.ci]!;
    }
    const depthNorm = clamp((rz + maxR) / Math.max(1, 2 * maxR), 0, 1);
    const depthA = p.kind === "crown" ? 1 : 0.16 + 0.84 * Math.pow(depthNorm, 1.18);
    const tw = 0.56 + 0.44 * Math.sin(t * p.twSpd + p.ph);
    const tideHit = rt.breathTide >= 0 && Math.abs(p.u - rt.breathTide) < 0.075 ? 1.75 : 1;
    const alpha = Math.min(1, depthA * tw * tideHit);
    const r = p.sz * sc * (tideHit > 1.2 ? 1.25 : 1);
    if (p.glow || tideHit > 1.3 || p.kind === "crown") drawStardustPin(ctx, sx, sy, r * (p.kind === "crown" ? 3.8 : 3.4), tideHit > 1.3 ? "#ffffff" : col, alpha * 0.78);
    else { ctx.fillStyle = col; ctx.globalAlpha = alpha * 0.9; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); }
  }

  for (let wi = 0; wi < rt.wisps.length; wi += 1) {
    const wObj = rt.wisps[wi]!;
    wObj.u = (wObj.u + 0.004) % 1;
    const ang = wObj.u * Math.PI * 10 + wObj.ang0 + rot * 1.35;
    const rad = tree3DRadius(wObj.u) * maxR * 1.12 + 10;
    const rx = Math.cos(ang) * rad; const rz = Math.sin(ang) * rad;
    const sc = fov / (fov + rz + 140);
    const sx = cx + rx * sc; const sy = baseY - wObj.u * th + rz * 0.13 * sc;
    wObj.trail.push({ x: sx, y: sy, col: mood.helix[wi % 3]! });
    if (wObj.trail.length > 18) wObj.trail.shift();
    for (let j = 0; j < wObj.trail.length; j += 1) {
      const tp = wObj.trail[j]!; const f = j / wObj.trail.length;
      ctx.fillStyle = tp.col; ctx.globalAlpha = f * 0.65;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, (0.6 + f * 1.4) * sc, 0, Math.PI * 2); ctx.fill();
    }
    drawStardustPin(ctx, sx, sy, 9.5 * sc, "#ffffff", 0.92);
  }

  const bfScaleBase = clamp(Math.min(w, h) / 560, 0.52, 1.18) * Math.min(1.25, scaleMul);
  TREE3D_BUTTERFLIES.forEach((bf, bi) => {
    const u = ((bf.u0 + t * 0.036) % 0.76) + 0.12;
    const a = bf.ang0 + t * bf.spd;
    const rad = tree3DRadius(u) * bf.rMul * maxR + 24 * bfScaleBase;
    const rx = Math.cos(a) * rad; const rz = Math.sin(a) * rad;
    const sc = fov / (fov + rz + 140);
    const sx = cx + rx * sc; const sy = baseY - u * th + Math.sin(t * 2.4 + bf.ang0) * 11;
    const depthA = 0.52 + 0.48 * clamp((rz + maxR) / Math.max(1, 2 * maxR), 0, 1);
    const col1 = mood.bf[bf.ci]!; const col2 = mood.bf[(bf.ci + 2) % 4]!;
    const dust = rt.bfDust[bi]!;
    if (dust.length < 22) dust.push({ x: sx + (Math.random() - 0.5) * 8, y: sy + (Math.random() - 0.5) * 6, vx: 0, vy: 0.24, life: 1, sz: 1.0, col: col1 });
    for (let j = dust.length - 1; j >= 0; j -= 1) {
      const d = dust[j]!; d.y += d.vy; d.life -= 0.025;
      if (d.life <= 0) { dust.splice(j, 1); continue; }
      ctx.fillStyle = d.col; ctx.globalAlpha = d.life * 0.85;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.sz * d.life, 0, Math.PI * 2); ctx.fill();
    }
    drawStardustButterfly(ctx, sx, sy, bf.sc * bfScaleBase * sc, t, col1, col2, bf.ang0, -Math.sin(a) >= 0 ? 1 : -1, depthA);
  });

  for (const spk of rt.sparks) {
    const ratio = spk.life / spk.maxLife;
    if (spk.glint) drawStardustPin(ctx, spk.x, spk.y, spk.sz * 3.8 * Math.max(0.25, ratio), spk.col, Math.min(1, ratio));
    else { ctx.fillStyle = spk.col; ctx.globalAlpha = Math.min(1, ratio * 1.1); ctx.beginPath(); ctx.arc(spk.x, spk.y, spk.sz * Math.max(0.3, ratio), 0, Math.PI * 2); ctx.fill(); }
  }

  if (asmEase > 0.45) {
    const topY = baseY - th - 10;
    const cs = (0.7 + 0.3 * asmEase) * (1 + Math.sin(t * 3) * 0.08 + (rt.breathTide > 0.85 ? 0.25 : 0)) * bfScaleBase;
    drawStardustPin(ctx, cx, topY, 38 * cs, mood.star, 0.72 * asmEase);
    ctx.save(); ctx.translate(cx, topY); ctx.globalAlpha = 0.85 * asmEase;
    for (let k = 0; k < 2; k += 1) {
      ctx.rotate(Math.PI / 2);
      const len = 34 * cs;
      ctx.fillStyle = safeLinearGrad(ctx, 0, -len, 0, len, [[0, "rgba(255,255,255,0)"], [0.47, mood.star], [0.5, "#ffffff"], [0.53, mood.star], [1, "rgba(255,255,255,0)"]], mood.star);
      ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(1.4, 0); ctx.lineTo(0, len); ctx.lineTo(-1.4, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  for (const a of TREE3D_SNOW) {
    if (a.z < 0.5) continue;
    const ax = ((a.x * w + Math.sin(t * 0.75 + a.ph) * 28) % w + w) % w;
    const ay = ((a.y * h + (a.rising ? -1 : 1) * t * 30 * a.vy) % h + h) % h;
    const al = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.6 + a.ph));
    const col = mood.floor[a.ci]!;
    if (a.sz > 1.25) drawStardustPin(ctx, ax, ay, a.sz * 3.4, col, al * 0.65);
    else { ctx.fillStyle = col; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(ax, ay, a.sz, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
