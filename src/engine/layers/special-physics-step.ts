import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialEntity, SpecialWorld } from "./special-physics";

export function triggerSpecialClick(
  world: SpecialWorld,
  px: number,
  py: number,
  specialId: string,
  color: string,
  w: number,
  h: number,
): void {
  if (specialId === "firework-spark") {
    [-18, 0, 18].forEach((ox, idx) => {
      world.subParticles.push({
        kind: "rocket", side: 0, x: px + ox, y: py, vx: ox * 0.002, vy: -0.26 - idx * 0.02,
        rot: 0, vrot: 0, targetY: Math.max(36, py - 95 - idx * 14), life: 1, color: idx === 1 ? "#fde047" : color,
      });
    });
    return;
  }
  if (specialId === "magnet-vortex" || specialId === "blackhole-disk" || specialId === "gravity-sand") {
    const col = specialId === "blackhole-disk" ? "#c084fc" : "#fde047";
    world.addRing(px, py, col);
    for (const e of world.entities) {
      const dx = px - e.x;
      const dy = py - e.y;
      const d = Math.hypot(dx, dy) || 1;
      e.vx += (dx / d) * 0.24 - (dy / d) * 0.08;
      e.vy += (dy / d) * 0.24 + (dx / d) * 0.08;
    }
    return;
  }
  if (specialId === "blade-slash") {
    world.subParticles.push({ kind: "xslash", side: 0, x: px, y: py, vx: 0, vy: 0, rot: 0, vrot: 0, targetY: 0, life: 1, color: "#22d3ee" });
    for (let i = world.entities.length - 1; i >= 0; i -= 1) {
      const e = world.entities[i]!;
      if (Math.hypot(e.x - px, e.y - py) < 110) {
        [-1, 1].forEach((side) => world.subParticles.push({
          kind: "half-leaf", side, x: e.x, y: e.y, vx: side * 0.12, vy: -0.05, rot: 0, vrot: side * 0.09, targetY: 0, life: 1, color: "#34d399",
        }));
        world.entities.splice(i, 1);
        world.score += 1;
      }
    }
    return;
  }
  if (specialId === "bubble-pop" || specialId === "flower-bloom") {
    world.addBurst(px, py, color, 14);
    world.addRing(px, py, color);
    if (specialId === "flower-bloom") {
      for (let k = 0; k < 6; k += 1) {
        const a = (Math.PI * 2 * k) / 6;
        world.subParticles.push({
          kind: "flower-petal", side: 1, x: px, y: py, vx: Math.cos(a) * 0.09, vy: Math.sin(a) * 0.09,
          rot: a, vrot: 0.05, targetY: 0, life: 1, color,
        });
      }
    }
    return;
  }
  if (specialId === "angler-hook") {
    world.hookBob.vx = (px - world.hookBob.x) * 0.28;
    world.hookBob.vy = (py + 28 - world.hookBob.y) * 0.28;
    world.addRing(world.hookBob.x, world.hookBob.y, "#38bdf8");
    return;
  }
  if (specialId === "storm-cloud") {
    const src = world.entities[0] ?? { x: px, y: Math.max(24, py - 120) };
    world.subParticles.push({ kind: "bolt", side: 0, x: src.x, y: src.y + 8, vx: px, vy: py, rot: 0, vrot: 0, targetY: 0, life: 1, color: "#fde047" });
    world.addBurst(px, py, "#38bdf8", 12);
    return;
  }
  if (specialId === "flock-herd") {
    world.addRing(px, py, "#a855f7");
    for (const e of world.entities) {
      const gx = w * 0.5 - e.x;
      const gy = h * 0.5 - e.y;
      const gd = Math.hypot(gx, gy) || 1;
      if (Math.hypot(e.x - px, e.y - py) < 160) {
        e.vx += (gx / gd) * 0.14;
        e.vy += (gy / gd) * 0.14;
      }
    }
    return;
  }
  world.addBurst(px, py, color, 12);
  world.addRing(px, py, color);
}

export function stepSpecialEntity(
  world: SpecialWorld,
  e: SpecialEntity,
  dtMs: number,
  timeSec: number,
  factor: number,
  specialId: string,
  motion: SpecialMotion,
  px: number,
  py: number,
  pvx: number,
  pvy: number,
  pSpeed: number,
  w: number,
  h: number,
): boolean {
  const dx = e.x - px;
  const dy = e.y - py;
  const dist = Math.hypot(dx, dy);

  if (specialId === "constellation") {
    if (world.constellationPhase === "connecting" && !e.connected && dist < 32) {
      e.connected = true;
      world.addBurst(e.x, e.y, "#fde047", 8);
      world.addRing(e.x, e.y, e.color);
      world.score += 1;
    }
    return false;
  }
  if (specialId === "blade-slash") {
    if (motion === "dynamic") {
      e.y += 0.03 * dtMs;
      if (e.y > h - 20) e.y = 24;
    }
    if (dist < 26 && pSpeed > 1.8) {
      const sa = Math.atan2(pvy, pvx);
      [-1, 1].forEach((side) => world.subParticles.push({
        kind: "half-leaf", side, x: e.x, y: e.y, vx: Math.cos(sa + side * 1.1) * 0.14,
        vy: Math.sin(sa + side * 1.1) * 0.14, rot: sa, vrot: side * 0.08, targetY: 0, life: 1, color: "#34d399",
      }));
      world.addRing(e.x, e.y, "#22d3ee");
      return true;
    }
    return false;
  }
  if (specialId === "firework-spark") {
    if (dist < 22) {
      world.subParticles.push({ kind: "rocket", side: 0, x: e.x, y: e.y, vx: 0, vy: -0.26, rot: 0, vrot: 0, targetY: Math.max(40, e.y - 95), life: 1, color: e.color });
      return true;
    }
    return false;
  }
  if (specialId === "magnet-vortex" || specialId === "blackhole-disk") {
    if (motion === "dynamic" && dist < 165 && dist > 12) {
      const sw = specialId === "blackhole-disk" ? 0.03 : 0.018;
      e.vx += ((-dx / dist) * 0.023 + (-dy / dist) * sw) * factor;
      e.vy += ((-dy / dist) * 0.023 + (dx / dist) * sw) * factor;
    }
    e.vx *= 0.95; e.vy *= 0.95; e.x += e.vx * dtMs; e.y += e.vy * dtMs;
    if (dist < 17) {
      const col = specialId === "blackhole-disk" ? "#c084fc" : "#fde047";
      world.addBurst(e.x, e.y, col, 10);
      world.addRing(e.x, e.y, col);
      return true;
    }
    return false;
  }
  if (specialId === "bubble-pop") {
    if (motion === "dynamic") { e.y += e.vy * dtMs; e.x += Math.sin(timeSec * 2 + e.phase) * 0.03 * dtMs; if (e.y < 14) e.y = h - 18; }
    if (dist < e.r + 14) { world.addBurst(e.x, e.y, e.color, 12); world.addRing(e.x, e.y, e.color); return true; }
    return false;
  }
  if (specialId === "flock-herd") {
    if (dist < 90 && dist > 1) { e.vx += (dx / dist) * 0.024 * factor; e.vy += (dy / dist) * 0.024 * factor; }
    const gx = w * 0.5 - e.x;
    const gy = h * 0.5 - e.y;
    const gd = Math.hypot(gx, gy) || 1;
    if (gd < 85) { e.vx += ((gx / gd) - (gy / gd) * 0.85) * 0.005 * factor; e.vy += ((gy / gd) + (gx / gd) * 0.85) * 0.005 * factor; }
    e.vx *= 0.94; e.vy *= 0.94; e.x = clamp(e.x + e.vx * dtMs, 24, w - 24); e.y = clamp(e.y + e.vy * dtMs, 24, h - 24);
    if (gd < 24) { world.addBurst(e.x, e.y, "#c084fc", 12); world.addRing(w * 0.5, h * 0.5, "#fde047"); return true; }
    return false;
  }
  if (specialId === "cursor-bumper") {
    if ((px <= 18 || px >= w - 18 || py <= 18 || py >= h - 18) && world.bursts.length < 18) {
      world.addBurst(clamp(px, 8, w - 8), clamp(py, 8, h - 8), "#f43f5e", 8);
    }
    if (dist < 24 && dist > 0.5) {
      e.vx = (dx / dist) * 0.35 + pvx * 0.025; e.vy = (dy / dist) * 0.35 + pvy * 0.025;
      world.addBurst(e.x, e.y, "#fde047", 10); world.addRing(e.x, e.y, e.color); world.score += 1;
    }
    e.x += e.vx * dtMs; e.y += e.vy * dtMs;
    if (e.x < 18 || e.x > w - 18) { e.vx *= -1; e.x = clamp(e.x, 18, w - 18); world.addRing(e.x, e.y, "#22d3ee"); }
    if (e.y < 18 || e.y > h - 18) { e.vy *= -1; e.y = clamp(e.y, 18, h - 18); world.addRing(e.x, e.y, "#f43f5e"); }
    return false;
  }
  if (specialId === "stealth-invisible") return false;
  if (specialId === "mecha-funnels") {
    if (motion === "dynamic") {
      e.x += e.vx * dtMs * 0.75; e.y += e.vy * dtMs * 0.75;
      if (e.x < 24 || e.x > w - 24) e.vx *= -1;
      if (e.y < 24 || e.y > h - 24) e.vy *= -1;
    }
    if (dist < 175) {
      e.seedsLeft -= dtMs > 12 ? 1 : 0;
      if (e.seedsLeft <= 0) { world.addBurst(e.x, e.y, "#22d3ee", 12); world.addRing(e.x, e.y, "#f43f5e"); return true; }
    }
    return false;
  }
  if (specialId === "angler-hook") {
    if (motion === "dynamic") { e.x += e.vx * dtMs; if (e.x < 24 || e.x > w - 24) e.vx *= -1; }
    if (Math.hypot(e.x - world.hookBob.x, e.y - world.hookBob.y) < 22) { world.addBurst(e.x, e.y, "#38bdf8", 12); world.addRing(e.x, e.y, "#fde047"); return true; }
    return false;
  }
  if (specialId === "agar-orb") {
    if (motion === "dynamic") { e.x += e.vx * dtMs * 0.7; e.y += e.vy * dtMs * 0.7; if (e.x < 24 || e.x > w - 24) e.vx *= -1; if (e.y < 24 || e.y > h - 24) e.vy *= -1; }
    if (dist < world.playerRadius + e.r) {
      if (e.r <= world.playerRadius) { world.addBurst(e.x, e.y, "#34d399", 10); world.addRing(px, py, "#34d399"); world.playerRadius = world.playerRadius >= 30 ? 15 : world.playerRadius + 2; return true; }
      e.vx = (dx / (dist || 1)) * 0.14; e.vy = (dy / (dist || 1)) * 0.14;
    }
    return false;
  }
  if (specialId === "koi-pond") {
    if (motion === "dynamic") {
      const aTo = Math.atan2(py - e.y, px - e.x) + Math.sin(timeSec * 2 + e.phase) * 0.65;
      e.vx += Math.cos(aTo) * 0.005 * factor; e.vy += Math.sin(aTo) * 0.005 * factor;
      const sp = Math.hypot(e.vx, e.vy);
      if (sp > 0.09) { e.vx *= 0.09 / sp; e.vy *= 0.09 / sp; }
      e.x = clamp(e.x + e.vx * dtMs, 20, w - 20); e.y = clamp(e.y + e.vy * dtMs, 20, h - 20);
    }
    return false;
  }
  if (specialId === "storm-cloud") {
    if (motion === "dynamic") e.x = clamp(e.x + Math.sin(timeSec * 0.8 + e.phase) * 0.02 * dtMs, 24, w - 24);
    if (dist < 95 && world.subParticles.length < 18 && e.seedsLeft > 0) {
      e.seedsLeft -= 1;
      world.subParticles.push({ kind: "bolt", side: 0, x: e.x, y: e.y + 6, vx: px, vy: py, rot: 0, vrot: 0, targetY: 0, life: 1, color: "#fde047" });
      world.addBurst(px, py, "#38bdf8", 6);
      return e.seedsLeft <= 0;
    }
    return false;
  }
  if (specialId === "flower-bloom" || specialId === "rhythm-orbs") {
    if (dist < 26 && !e.connected) {
      e.connected = true; world.addRing(e.x, e.y, e.color); world.addBurst(e.x, e.y, "#fde047", 8);
      if (specialId === "flower-bloom") {
        for (let k = 0; k < 3; k += 1) {
          world.subParticles.push({ kind: "flower-petal", side: 1, x: e.x, y: e.y, vx: (Math.random() - 0.5) * 0.08, vy: -0.04, rot: k, vrot: 0.04, targetY: 0, life: 1, color: e.color });
        }
      }
      return true;
    }
    return false;
  }
  if (specialId === "gravity-sand") {
    if (dist < 140 && dist > 6) { e.vx += (-dx / dist * 0.015 - dy / dist * 0.028) * factor; e.vy += (-dy / dist * 0.015 + dx / dist * 0.028) * factor; }
    e.vx *= 0.94; e.vy *= 0.94; e.x = (e.x + e.vx * dtMs + w) % w; e.y = (e.y + e.vy * dtMs + h) % h;
    return false;
  }
  if (motion === "dynamic") {
    if (dist < 85 && pSpeed > 2.2) { e.vx += (dx / (dist || 1)) * 0.025 * factor; e.vy += (dy / (dist || 1)) * 0.025 * factor; }
    e.x += e.vx * dtMs; e.y += e.vy * dtMs;
    if (e.x < 24 || e.x > w - 24) e.vx *= -1;
    if (e.y < 24 || e.y > h - 24) e.vy *= -1;
  }
  if (dist < 22) { world.addBurst(e.x, e.y, "#22d3ee", 12); return true; }
  return false;
}

export function stepConstellationLifecycle(world: SpecialWorld, dtMs: number, w: number, h: number): void {
  if (world.constellationPhase === "connecting") {
    if (world.entities.every((e) => e.connected)) {
      world.constellationPhase = "giant-c";
      world.constellationPhaseMs = 0;
      const cx = world.entities.reduce((s, e) => s + e.x, 0) / world.entities.length;
      const cy = world.entities.reduce((s, e) => s + e.y, 0) / world.entities.length;
      const giantR = clamp(Math.min(w, h) * 0.36, 95, 230);
      world.constellationCrests.push({
        x: cx, y: cy, radius: giantR, life: 4200, maxLife: 4200, isGiant: true, constellationId: world.constellationId,
      });
      world.addRing(cx, cy, "#fde047");
      world.score += 5;
    }
  } else if (world.constellationPhase === "giant-c") {
    world.constellationPhaseMs += dtMs;
    if (world.constellationPhaseMs >= 4200) {
      world.constellationPhase = "afterglow";
      world.constellationPhaseMs = 0;
      const colors = ["#fde047", "#38bdf8", "#f472b6", "#34d399", "#c084fc"];
      world.entities.forEach((e, idx) => {
        world.addBurst(e.x, e.y, colors[idx % colors.length]!, 10);
        world.addRing(e.x, e.y, colors[(idx + 2) % colors.length]!);
      });
    }
  } else {
    world.constellationPhaseMs += dtMs;
    if (world.constellationPhaseMs >= 4600) {
      world.constellationPhase = "connecting";
      world.constellationPhaseMs = 0;
      for (const e of world.entities) e.connected = false;
    }
  }
}
