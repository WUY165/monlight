import { getConstellationDef } from "../../presets/vault-constellations";
import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import { stepConstellationLifecycle, stepSpecialEntity, triggerSpecialClick } from "./special-physics-step";
import { onDownStardustCosmos, onUpStardustCosmos, onWheelStardustCosmos, resetStardustCosmos, stepStardustCosmos } from "./special-stardust-cosmos";
import { isStardustNatureId, onDownStardustNature, resetStardustNature, stepStardustNature } from "./special-stardust-nature";
import { isXmasSpecialId, onDownXmasGame, onUpXmasGame, onWheelXmasGame, resetXmasGame, stepXmasGame } from "./studio-xmas-games";

export interface SpecialEntity {
  x: number; y: number; vx: number; vy: number; r: number;
  color: string; connected: boolean; seedsLeft: number; phase: number;
}

export interface SubParticle {
  kind: "rocket" | "half-leaf" | "ring" | "bolt" | "flower-petal" | "xslash";
  x: number; y: number; vx: number; vy: number; rot: number; vrot: number;
  side: number; targetY: number; life: number; color: string;
}

export interface BurstDot {
  x: number; y: number; vx: number; vy: number; life: number; color: string;
}

export interface ConstellationCrest {
  x: number; y: number; radius: number; life: number; maxLife: number; isGiant: boolean; constellationId: string;
}

const PALETTE = ["#22d3ee", "#f472b6", "#fde047", "#34d399", "#c084fc"];

export class SpecialWorld {
  public entities: SpecialEntity[] = [];
  public subParticles: SubParticle[] = [];
  public bursts: BurstDot[] = [];
  public trail: { x: number; y: number }[] = [];
  public constellationCrests: ConstellationCrest[] = [];
  public constellationId = "scorpio";
  public constellationEdges: readonly (readonly [number, number])[] = [];
  public constellationPhase: "connecting" | "giant-c" | "afterglow" = "connecting";
  public constellationPhaseMs = 0;
  public playerRadius = 15;
  public score = 0;
  public hookBob = { x: 240, y: 200, vx: 0, vy: 0 };
  private lastSpawnElapsedMs = 0;
  private seededIdx = 0;
  private graceMs = 0;

  public reset(count: number, specialId: string, w: number, h: number, constellationId = this.constellationId): void {
    this.entities = [];
    this.subParticles = [];
    this.bursts = [];
    this.trail = [];
    this.constellationCrests = [];
    this.constellationId = constellationId;
    this.constellationPhase = "connecting";
    this.constellationPhaseMs = 0;
    this.playerRadius = 15;
    this.lastSpawnElapsedMs = 0;
    this.graceMs = 360;
    if (resetXmasGame(this, specialId, count, w, h)) return;
    resetStardustCosmos(this, specialId, w, h);
    if (isStardustNatureId(specialId)) resetStardustNature(this, specialId, count, w, h);

    if (specialId === "constellation") {
      const def = getConstellationDef(constellationId);
      const padX = Math.max(48, w * 0.14);
      const padY = Math.max(40, h * 0.14);
      const spanW = Math.max(120, w - padX * 2);
      const spanH = Math.max(90, h - padY * 2);
      this.constellationEdges = def.edges;
      this.entities = def.pts.map(([nx, ny], i) => ({
        x: padX + nx * spanW,
        y: padY + ny * spanH,
        vx: 0,
        vy: 0,
        r: i % 3 === 0 ? 5.2 : 4.2,
        color: i % 2 === 0 ? def.c2 : "#fde047",
        connected: false,
        seedsLeft: i,
        phase: i * 0.85,
      }));
      return;
    }

    this.constellationEdges = [];
    const base = specialId === "gravity-sand" ? Math.max(count, 16) : count;
    const targetCount = Math.round(clamp(base, 1, 20));
    for (let i = 0; i < targetCount; i += 1) this.spawnOne(specialId, w, h);
  }

  public spawnOne(specialId: string, w: number, h: number): void {
    if (specialId === "constellation") return;
    const sw = Math.max(240, w);
    const sh = Math.max(180, h);
    const margin = 44;
    const idx = this.seededIdx++;
    const angle = (idx * 2.39996) % (Math.PI * 2);
    const r = specialId === "agar-orb"
      ? (idx % 3 === 0 ? this.playerRadius + 7 : Math.max(6, this.playerRadius - 5))
      : specialId === "bubble-pop"
        ? 7 + (idx % 6)
        : 9;
    this.entities.push({
      x: margin + ((idx * 137) % Math.max(60, sw - margin * 2)),
      y: specialId === "bubble-pop" ? sh - 18 : margin + ((idx * 97) % Math.max(60, sh - margin * 2)),
      vx: Math.cos(angle) * 0.085,
      vy: specialId === "bubble-pop" ? -(0.04 + (idx % 4) * 0.015) : Math.sin(angle) * 0.085,
      r,
      color: PALETTE[idx % PALETTE.length]!,
      connected: false,
      seedsLeft: specialId === "mecha-funnels" ? 8 : 10,
      phase: idx * 0.9,
    });
  }

  public onDown(x: number, y: number, specialId: string, color: string, w: number, h: number): void {
    if (specialId === "stealth-invisible") return;
    if (onDownXmasGame(this, x, y, specialId, w, h, color)) return;
    if (onDownStardustCosmos(this, x, y, specialId, w, h, color)) return;
    if (onDownStardustNature(this, x, y, specialId, w, h, color)) return;
    if (specialId === "constellation") {
      const normalR = clamp(Math.min(w, h) * 0.14, 48, 88);
      this.constellationCrests.push({
        x, y, radius: normalR, life: 3600, maxLife: 3600, isGiant: false, constellationId: this.constellationId,
      });
      if (this.constellationCrests.length > 8) this.constellationCrests.shift();
      this.addBurst(x, y, "#fde047", 12);
      this.addRing(x, y, color);
      return;
    }
    triggerSpecialClick(this, x, y, specialId, color, w, h);
  }

  public onUp(specialId: string, color: string, w = 960, h = 540): void {
    if (specialId === "stealth-invisible") return;
    if (onUpXmasGame(this, specialId, color)) return;
    onUpStardustCosmos(this, specialId, w, h, color);
  }

  public onWheel(x: number, y: number, deltaY: number, specialId: string, color: string, w = 960, h = 540): void {
    if (specialId === "stealth-invisible") return;
    if (onWheelXmasGame(this, x, y, deltaY, specialId, w, h)) return;
    if (onWheelStardustCosmos(this, x, y, deltaY, specialId, w, h, color)) return;
    this.addRing(x, y, color);
    const sign = deltaY >= 0 ? 1 : -1;
    for (const e of this.entities) {
      const dx = e.x - x;
      const dy = e.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 160) {
        e.vx += (-dy / d) * 0.08 * sign;
        e.vy += (dx / d) * 0.08 * sign;
      }
    }
  }

  public step(
    dtMs: number, timeSec: number, specialId: string, maxCount: number, refreshMinutes: number,
    motion: SpecialMotion, px: number, py: number, pvx: number, pvy: number, pSpeed: number,
    w: number, h: number, constellationId = this.constellationId, accentColor = "#f472b6",
  ): void {
    if (specialId === "constellation" && constellationId !== this.constellationId) {
      this.reset(maxCount, specialId, w, h, constellationId);
    }
    if (this.graceMs > 0) this.graceMs = Math.max(0, this.graceMs - dtMs);

    if (specialId !== "stealth-invisible") {
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(px - last.x, py - last.y) >= 4) {
        this.trail.push({ x: px, y: py });
        if (this.trail.length > 16) this.trail.shift();
      }
    } else if (this.trail.length > 0) {
      this.trail = [];
    }

    if (specialId !== "constellation" && !isXmasSpecialId(specialId)) {
      const safeCount = Math.round(clamp(specialId === "gravity-sand" ? Math.max(maxCount, 16) : maxCount, 1, 20));
      const refreshMs = clamp(refreshMinutes, 1, 480) * 60_000;
      this.lastSpawnElapsedMs += dtMs;
      if (this.lastSpawnElapsedMs >= refreshMs) {
        this.lastSpawnElapsedMs = 0;
        if (this.entities.length < safeCount) this.spawnOne(specialId, w, h);
      }
      while (this.entities.length > safeCount) this.entities.pop();
    }

    const factor = clamp(dtMs / 16.67, 0.2, 2.5);
    this.hookBob.vx = (this.hookBob.vx + (px - this.hookBob.x) * 0.12 * factor) * 0.82;
    this.hookBob.vy = (this.hookBob.vy + (py + 44 - this.hookBob.y) * 0.12 * factor) * 0.82;
    this.hookBob.x += this.hookBob.vx;
    this.hookBob.y += this.hookBob.vy;

    for (let i = this.subParticles.length - 1; i >= 0; i -= 1) {
      const sp = this.subParticles[i]!;
      sp.x += sp.vx * dtMs;
      sp.y += sp.vy * dtMs;
      sp.rot += sp.vrot * factor;
      sp.life -= (sp.kind === "bolt" ? 0.0045 : sp.kind === "ring" || sp.kind === "xslash" ? 0.0028 : 0.0014) * dtMs;
      if (sp.kind === "rocket" && sp.y <= sp.targetY) {
        this.addBurst(sp.x, sp.y, sp.color, 18);
        this.addBurst(sp.x, sp.y, "#fde047", 10);
        this.addRing(sp.x, sp.y, sp.color);
        this.subParticles.splice(i, 1);
        continue;
      }
      if (sp.life <= 0) this.subParticles.splice(i, 1);
    }
    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      const b = this.bursts[i]!;
      b.x += b.vx * dtMs;
      b.y += b.vy * dtMs;
      b.life -= 0.0022 * dtMs;
      if (b.life <= 0) this.bursts.splice(i, 1);
    }
    for (let i = this.constellationCrests.length - 1; i >= 0; i -= 1) {
      const cr = this.constellationCrests[i]!;
      cr.life -= dtMs;
      if (cr.life <= 0) this.constellationCrests.splice(i, 1);
    }

    if (stepXmasGame(this, dtMs, timeSec, specialId, maxCount, motion, px, py, pvx, pvy, w, h, accentColor)) return;
    stepStardustCosmos(this, dtMs, timeSec, specialId, motion, px, py, pvx, pvy, w, h, accentColor);
    if (isStardustNatureId(specialId)) {
      stepStardustNature(this, dtMs, timeSec, specialId, maxCount, motion, px, py, pvx, pvy, w, h, accentColor);
      return;
    }

    for (let i = this.entities.length - 1; i >= 0; i -= 1) {
      const e = this.entities[i]!;
      if (this.graceMs > 0) continue;
      if (stepSpecialEntity(this, e, dtMs, timeSec, factor, specialId, motion, px, py, pvx, pvy, pSpeed, w, h)) {
        this.entities.splice(i, 1);
        this.score += 1;
      }
    }

    if (specialId === "constellation" && this.entities.length > 0) {
      stepConstellationLifecycle(this, dtMs, w, h);
    }
  }

  public addRing(x: number, y: number, color: string): void {
    if (this.subParticles.length < 40) {
      this.subParticles.push({ kind: "ring", side: 0, x, y, vx: 0, vy: 0, rot: 0, vrot: 0, targetY: 0, life: 1, color });
    }
  }

  public addBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count;
      const spd = 0.09 + (i % 3) * 0.05;
      this.bursts.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, color });
    }
  }
}
