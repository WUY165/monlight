import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialWorld } from "./special-physics";
import {
  drawOpticalCross3D,
  normAng3D,
  projectPose3D,
  renderAmbientSnow3D,
  renderStardustSparks,
  sampleSpine3D,
  SLEIGH_STATIC,
  spawnStardustSphereSparks,
  stepStardustSparks,
  type Pose3D,
  type SleighSpark,
} from "./studio-xmas-sleigh3d-data";
import {
  drawStardustButterfly,
  drawStardustPin,
  resolveTree3DMood,
  type Tree3DMood,
} from "./studio-xmas-tree3d-data";

export { drawOpticalCross3D, spawnStardustSphereSparks, type SleighSpark };

interface WishOrb { x: number; y: number; vx: number; r: number; ci: number; ph: number; }
interface WakeDot { x: number; y: number; vx: number; vy: number; life: number; sz: number; col: string; }

interface SleighRuntime {
  x: number; y: number; heading: number; speed: number;
  yaw: number; targetYaw: number; yawSweepSign: number; pitch: number; bank: number;
  warp: number; starsLit: number; escorts: number;
  spine: Pose3D[]; wake: WakeDot[]; orbs: WishOrb[];
  skyStars: { x: number; y: number; col: string }[]; sparks: SleighSpark[];
}

const RUNTIME = new WeakMap<SpecialWorld, SleighRuntime>();

function getRuntime(world: SpecialWorld, w: number, h: number): SleighRuntime {
  let rt = RUNTIME.get(world);
  if (!rt) {
    rt = {
      x: w * 0.42, y: h * 0.44, heading: 0, speed: 3.8, yaw: 0, targetYaw: 0, yawSweepSign: 1, pitch: 0, bank: 0,
      warp: 0, starsLit: 0, escorts: 2, spine: [], wake: [], orbs: [], skyStars: [], sparks: [],
    };
    RUNTIME.set(world, rt);
  }
  return rt;
}

export function resetXmasSleigh3D(world: SpecialWorld, w: number, h: number): void {
  const rt = getRuntime(world, w, h);
  rt.x = w * 0.42; rt.y = h * 0.44; rt.heading = 0; rt.speed = 3.8;
  rt.yaw = 0; rt.targetYaw = 0; rt.pitch = 0; rt.bank = 0; rt.warp = 0; rt.starsLit = 0; rt.escorts = 2;
  rt.spine = Array.from({ length: 140 }, (_, k) => ({ x: rt.x - k * 3, y: rt.y, yaw: 0, pitch: 0, bank: 0 }));
  rt.wake = []; rt.skyStars = []; rt.sparks = [];
  rt.orbs = Array.from({ length: 5 }, (_, i) => ({ x: w * (0.18 + i * 0.16), y: h * (0.2 + ((i * 0.17) % 0.44)), vx: -0.5, r: 22 + (i % 3) * 3, ci: i % 5, ph: i * 1.3 }));
  world.entities = [{ x: w * 0.5, y: h * 0.5, vx: 0, vy: 0, r: 1, color: "#f472b6", connected: true, seedsLeft: 1, phase: 0 }];
}

export function onDownXmasSleigh3D(world: SpecialWorld, x: number, y: number, w: number, h: number, accent: string): void {
  const rt = getRuntime(world, w, h);
  const mood: Tree3DMood = resolveTree3DMood(accent);
  spawnStardustSphereSparks(rt.sparks, x, y, mood.fw[0]!, mood.star, 92, 1.15);
  for (const o of rt.orbs) {
    if (Math.hypot(o.x - x, o.y - y) < 155) {
      spawnStardustSphereSparks(rt.sparks, o.x, o.y, mood.fw[1]!, "#ffffff", 60, 0.9);
      rt.starsLit += 1; rt.escorts = Math.min(8, 2 + Math.floor(rt.starsLit / 2));
      world.score += 1;
      o.x = w * (0.12 + Math.random() * 0.76); o.y = h * (0.18 + Math.random() * 0.48);
    }
  }
}

export function onWheelXmasSleigh3D(world: SpecialWorld, w: number, h: number): void {
  getRuntime(world, w, h).warp = Math.min(1.5, getRuntime(world, w, h).warp + 0.45);
}

export function stepXmasSleigh3D(
  world: SpecialWorld, dtMs: number, t: number, motion: SpecialMotion, px: number, py: number, w: number, h: number, accent: string,
): void {
  const rt = getRuntime(world, w, h);
  const mood = resolveTree3DMood(accent);
  const f = clamp(dtMs / 16.67, 0.25, 2.5);
  rt.warp *= Math.pow(0.96, f);

  const hasPtr = px > -999 && py > -999;
  const tx = hasPtr ? px : w * 0.5 + Math.sin(t * 0.72) * (w * 0.31);
  const ty = hasPtr ? clamp(py, h * 0.14, h * 0.76) : h * 0.43 + Math.sin(t * 1.44) * (h * 0.17);

  if (motion === "dynamic") {
    const dx = tx - rt.x; const dy = ty - rt.y; const dist = Math.hypot(dx, dy);
    const desired = dist > 8 ? Math.atan2(dy, dx) : rt.heading;
    let dHead = normAng3D(desired - rt.heading);
    if (Math.abs(dHead) > 2.35) dHead = (dy >= 0 ? 1 : -1) * Math.abs(dHead);
    const maxTurn = (0.062 + rt.warp * 0.015) * f;
    const turn = clamp(dHead * 0.16 * f, -maxTurn, maxTurn);
    rt.heading = normAng3D(rt.heading + turn);
    const targetSpd = (hasPtr ? clamp(dist * 0.072, Math.abs(dHead) > 0.7 ? 3.8 : 1.1, 9.2) : 4.2) + rt.warp * 3.8;
    rt.speed += (targetSpd - rt.speed) * 0.09 * f;

    const vx = Math.cos(rt.heading) * rt.speed * f;
    const vy = Math.sin(rt.heading) * rt.speed * f;
    rt.x = clamp(rt.x + vx, 48, w - 48);
    rt.y = clamp(rt.y + vy, 54, h * 0.78);

    if (vx > 0.45 && rt.targetYaw !== 0) { rt.yawSweepSign = vy >= 0 ? -1 : 1; rt.targetYaw = 0; }
    else if (vx < -0.45 && rt.targetYaw !== Math.PI) { rt.yawSweepSign = vy >= 0 ? 1 : -1; rt.targetYaw = Math.PI; }
    let dyaw = normAng3D(rt.targetYaw - rt.yaw);
    if (Math.abs(dyaw) > 2.6) dyaw = rt.yawSweepSign * Math.abs(dyaw);
    const yawStep = clamp(dyaw * 0.14 * f, -0.088 * f, 0.088 * f);
    rt.yaw = normAng3D(rt.yaw + yawStep);
    rt.pitch += (clamp(vy * 0.052, -0.32, 0.32) - rt.pitch) * 0.14 * f;
    rt.bank += (clamp(turn * 5.2 + yawStep * 2.4, -0.38, 0.38) - rt.bank) * 0.12 * f;

    const head = rt.spine[0];
    if (!head || Math.hypot(rt.x - head.x, rt.y - head.y) >= 2.2) {
      rt.spine.unshift({ x: rt.x, y: rt.y, yaw: rt.yaw, pitch: rt.pitch, bank: rt.bank });
      if (rt.spine.length > 180) rt.spine.pop();
    } else { head.x = rt.x; head.y = rt.y; head.yaw = rt.yaw; head.pitch = rt.pitch; head.bank = rt.bank; }

    for (const hg of SLEIGH_STATIC.hills) hg.x = ((hg.x - 0.0009 * (0.45 + vx * 0.18) * (0.4 + hg.z)) % 1 + 1) % 1;
  }

  const sleighPose = sampleSpine3D(rt.spine, 68);
  for (let s = 0; s < 2; s += 1) {
    const ang = t * 9 + s * Math.PI;
    const [tailX, tailY] = projectPose3D(-34, 8 + Math.sin(ang) * 7, Math.cos(ang) * 9, sleighPose, 1.05);
    rt.wake.push({ x: tailX, y: tailY, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, life: 1, sz: 0.72 + Math.random() * 0.85, col: s === 0 ? mood.star : mood.body[0]! });
  }
  if (rt.wake.length > 180) rt.wake.splice(0, rt.wake.length - 180);
  for (let i = rt.wake.length - 1; i >= 0; i -= 1) {
    const wk = rt.wake[i]!; wk.x += wk.vx * f; wk.y += wk.vy * f; wk.life -= 0.016 * f;
    if (wk.life <= 0) rt.wake.splice(i, 1);
  }

  for (const o of rt.orbs) {
    if (motion === "dynamic") {
      o.x += (o.vx - rt.warp * 1.4) * f;
      if (o.x < -36) { o.x = w + 32; o.y = h * (0.18 + Math.random() * 0.48); }
    }
    const oy = o.y + Math.sin(t * 2.2 + o.ph) * 14;
    if (Math.hypot(o.x - rt.x, oy - rt.y) < o.r + 38 || Math.hypot(o.x - sleighPose.x, oy - sleighPose.y) < o.r + 42) {
      const col = mood.fw[o.ci]!;
      spawnStardustSphereSparks(rt.sparks, o.x, oy, col, mood.star, 74, 0.95);
      if (rt.skyStars.length < 22) rt.skyStars.push({ x: w * (0.08 + Math.random() * 0.84), y: h * (0.07 + Math.random() * 0.22), col });
      rt.starsLit += 1; rt.escorts = Math.min(8, 2 + Math.floor(rt.starsLit / 2));
      world.score += 1;
      o.x = w * (0.12 + Math.random() * 0.78); o.y = h * (0.18 + Math.random() * 0.48);
    }
  }
  stepStardustSparks(rt.sparks, f);
}

export function renderXmasSleigh3D(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, t: number, w: number, h: number, accent: string, elemScale = 1,
): void {
  const rt = getRuntime(world, w, h);
  const mood = resolveTree3DMood(accent);
  const scMul = clamp(elemScale, 0.6, 1.6);
  const deerPose: Pose3D = { x: rt.x, y: rt.y + Math.sin(t * 4.5) * 3.2, yaw: rt.yaw + Math.sin(t * 1.6) * 0.11, pitch: rt.pitch, bank: rt.bank };
  const rawSleigh = sampleSpine3D(rt.spine, 68 * scMul);
  const sleighPose: Pose3D = { x: rawSleigh.x, y: rawSleigh.y + Math.sin(t * 4.5 - 0.9) * 3.2, yaw: rawSleigh.yaw + Math.sin(t * 1.6 - 0.7) * 0.09, pitch: rawSleigh.pitch * 0.82, bank: rawSleigh.bank * 0.88 };

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  renderAmbientSnow3D(ctx, w, h, t, mood);
  for (const ag of SLEIGH_STATIC.aurora) {
    const wave = Math.sin(ag.u * 7.5 + t * 0.85 + ag.strand * 1.9) * 32 + Math.cos(ag.u * 13 - t * 0.6) * 15;
    ctx.fillStyle = ag.strand === 0 ? mood.body[ag.ci]! : mood.bf[ag.ci % 4]!;
    ctx.globalAlpha = (1 - ag.v) * 0.34 * (0.65 + 0.35 * Math.sin(t * 3 + ag.ph));
    ctx.beginPath(); ctx.arc(ag.u * w, h * (ag.strand === 0 ? 0.15 : 0.22) + wave - ag.v * 90, ag.sz, 0, Math.PI * 2); ctx.fill();
  }
  rt.skyStars.forEach((st, i) => {
    const tw = 0.7 + 0.3 * Math.sin(t * 4 + i);
    if (i > 0 && i % 4 !== 0) {
      const prev = rt.skyStars[i - 1]!;
      ctx.strokeStyle = mood.star; ctx.globalAlpha = 0.18 * tw; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(st.x, st.y); ctx.stroke();
    }
    drawOpticalCross3D(ctx, st.x, st.y, 11 * tw, st.col, 0.72 * tw);
  });
  for (const hg of SLEIGH_STATIC.hills) {
    const px = hg.x * w; const ridge = Math.sin(hg.x * Math.PI * 3.2 + hg.z * 2.5) * 26 + Math.cos(hg.x * Math.PI * 5.5) * 11;
    const py = h * 0.80 + hg.z * (h * 0.19) + ridge * (0.4 + hg.z * 0.6);
    const col = mood.floor[hg.ci]!; const al = (0.18 + hg.z * 0.6) * (0.65 + 0.35 * Math.sin(t * 2.8 + hg.ph));
    if (hg.glint) drawStardustPin(ctx, px, py, hg.sz * 3.2, col, al * 0.75);
    else { ctx.fillStyle = col; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(px, py, hg.sz * (0.65 + hg.z * 0.6), 0, Math.PI * 2); ctx.fill(); }
  }
  for (const o of rt.orbs) {
    const oy = o.y + Math.sin(t * 2.2 + o.ph) * 14; const col = mood.fw[o.ci]!; const ry = t * 1.8 + o.ph;
    for (let k = 0; k < 32; k += 1) {
      const a = (k / 32) * Math.PI * 2; const r2 = k >= 16;
      ctx.fillStyle = k % 3 === 0 ? "#ffffff" : col; ctx.globalAlpha = 0.78;
      ctx.beginPath(); ctx.arc(o.x + (r2 ? Math.cos(a) * o.r * Math.cos(ry) : Math.cos(a) * o.r), oy + (r2 ? Math.sin(a) * o.r : Math.sin(a) * o.r * 0.42), 0.95, 0, Math.PI * 2); ctx.fill();
    }
    drawOpticalCross3D(ctx, o.x, oy, 15 + Math.sin(t * 5 + o.ph) * 3, col, 0.85);
  }
  for (const wk of rt.wake) {
    ctx.fillStyle = wk.col; ctx.globalAlpha = wk.life * 0.78;
    ctx.beginPath(); ctx.arc(wk.x, wk.y, wk.sz * wk.life, 0, Math.PI * 2); ctx.fill();
  }
  SLEIGH_STATIC.sleigh.forEach((p, i) => {
    const [sx, sy, sc] = projectPose3D(p.x, p.y, p.z, sleighPose, scMul * 1.08);
    const col = p.kind === "runner" ? mood.star : p.kind === "gift" ? mood.fw[i % 5]! : mood.body[i % 5]!;
    const tw = 0.65 + 0.35 * Math.sin(t * 5 + p.ph);
    if (p.glint) drawStardustPin(ctx, sx, sy, p.sz * 3.5 * sc, col, 0.85 * tw);
    else { ctx.fillStyle = col; ctx.globalAlpha = 0.92 * tw; ctx.beginPath(); ctx.arc(sx, sy, p.sz * sc, 0, Math.PI * 2); ctx.fill(); }
  });
  const midSpine = sampleSpine3D(rt.spine, 34 * scMul);
  for (const side of [-1, 1] as const) {
    const [x0, y0] = projectPose3D(28, -3, side * 11, sleighPose, scMul * 1.08);
    const [x2, y2] = projectPose3D(-10, -1, side * 5, deerPose, scMul * 1.08);
    for (let k = 0; k <= 16; k += 1) {
      const u = k / 16; const m = 1 - u;
      ctx.fillStyle = k % 4 === 0 ? "#ffffff" : mood.star; ctx.globalAlpha = 0.82;
      ctx.beginPath(); ctx.arc(m * m * x0 + 2 * m * u * midSpine.x + u * u * x2, m * m * y0 + 2 * m * u * (midSpine.y + 8) + u * u * y2, 0.85, 0, Math.PI * 2); ctx.fill();
    }
  }
  const gallop = Math.sin(t * 10.5) * 2.6;
  for (const p of SLEIGH_STATIC.deer) {
    const [sx, sy, sc] = projectPose3D(p.x, p.y + gallop, p.z, deerPose, scMul * 1.08);
    const col = p.kind === "antler" ? mood.star : mood.helix[1]!; const tw = 0.65 + 0.35 * Math.sin(t * 5 + p.ph);
    if (p.glint) drawStardustPin(ctx, sx, sy, p.sz * 3.5 * sc, col, 0.86 * tw);
    else { ctx.fillStyle = col; ctx.globalAlpha = 0.94 * tw; ctx.beginPath(); ctx.arc(sx, sy, p.sz * sc, 0, Math.PI * 2); ctx.fill(); }
  }
  for (let leg = 0; leg < 4; leg += 1) {
    const baseX = leg < 2 ? -12 : 9; const sideZ = (leg % 2 === 0 ? -1 : 1) * 4.5; const sw = Math.sin(t * 12 + leg * 1.6) * 8.5;
    for (let k = 0; k < 7; k += 1) {
      const f = k / 6; const [lx, ly, sc] = projectPose3D(baseX + sw * f, 4 + f * 16 + gallop, sideZ, deerPose, scMul * 1.08);
      ctx.fillStyle = mood.helix[0]!; ctx.globalAlpha = 0.85 * (1 - f * 0.28);
      ctx.beginPath(); ctx.arc(lx, ly, 0.85 * sc, 0, Math.PI * 2); ctx.fill();
    }
  }
  const [noseX, noseY] = projectPose3D(28, -14 + gallop, 0, deerPose, scMul * 1.08);
  drawOpticalCross3D(ctx, noseX, noseY, (15 + Math.sin(t * 8) * 3) * scMul, "#fb7185", 0.96);
  for (let b = 0; b < rt.escorts; b += 1) {
    const node = sampleSpine3D(rt.spine, (108 + b * 27) * scMul);
    drawStardustButterfly(ctx, node.x + Math.cos(t * 3.2 + b) * 9, node.y - 14 + Math.sin(t * 3.8 + b * 1.1) * 18, 0.72 * scMul, t, mood.bf[b % 4]!, mood.bf[(b + 2) % 4]!, b * 1.3, Math.cos(node.yaw) >= 0 ? 1 : -1, 0.88);
  }
  renderStardustSparks(ctx, rt.sparks);
  ctx.restore();
}
