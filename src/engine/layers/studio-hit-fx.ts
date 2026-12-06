import { findVaultEntry } from "../../presets/vault-catalog";
import type { PointerButton } from "../../types/events";
import { drawGlowStamp, drawOpticalStarburst } from "./studio-bloom";
import type { HitBurst, HitWheelParticle } from "./studio-hit-draw-utils";
import { renderBloomHitBurst } from "./studio-hit-render-bloom";
import { renderCoreHitBurst } from "./studio-hit-render-core";
import { renderExtraHitBurst } from "./studio-hit-render-extra";
import { renderXmasHitBurst } from "./studio-xmas-fx";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export class StudioHitFxEngine {
  private bursts: HitBurst[] = [];
  private wheelDots: HitWheelParticle[] = [];
  private holding = false;
  private holdElapsedMs = 0;
  private downX = 0;
  private downY = 0;
  private holdX = 0;
  private holdY = 0;

  public onDown(x: number, y: number, button: PointerButton, hitId: string, colorIdx: number): void {
    if (button === "left") {
      this.holding = true;
      this.holdElapsedMs = 0;
      this.downX = x;
      this.downY = y;
      this.holdX = x;
      this.holdY = y;
    }
    this.spawnBurst(x, y, hitId, button === "right", 1, colorIdx);
  }

  public onMove(x: number, y: number): void {
    this.holdX = x;
    this.holdY = y;
    if (this.holding && Math.hypot(x - this.downX, y - this.downY) > 12) {
      this.holding = false;
      this.holdElapsedMs = 0;
    }
  }

  public onUp(x: number, y: number, hitId: string, holdEnabled: boolean, colorIdx: number): void {
    if (!this.holding) return;
    const held = this.holdElapsedMs;
    this.holding = false;
    this.holdElapsedMs = 0;
    if (holdEnabled && held >= 220) {
      const power = Math.min(2.1, 1.25 + (held - 220) / 650);
      this.spawnBurst(x, y, hitId, false, power, colorIdx);
    }
  }

  public onWheel(x: number, y: number, deltaY: number, hitId: string, wheelEnabled: boolean, colorIdx: number): void {
    if (!wheelEnabled || deltaY === 0) return;
    const dir = deltaY < 0 ? -1 : 1;
    const entry = findVaultEntry(hitId === "none" ? "hit-ripple" : hitId);
    const colA = entry?.palettes[colorIdx % 4] ?? "#22d3ee";
    const colB = entry?.palettes[(colorIdx + 1) % 4] ?? "#f472b6";
    for (let i = 0; i < 5; i += 1) {
      this.wheelDots.push({
        kind: dir > 0 && (hitId === "hit-sakura-gold" || hitId === "hit-heart-pop") ? "petal" : "dot",
        x: x + (Math.random() - 0.5) * 18,
        y,
        vx: (Math.random() - 0.5) * 0.08,
        vy: dir * (0.11 + Math.random() * 0.14),
        radius: 1.6 + Math.random() * 1.1,
        angle: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.0022,
        color: i % 2 === 0 ? colA : colB,
      });
    }
    if (this.wheelDots.length > 72) this.wheelDots.splice(0, this.wheelDots.length - 72);
  }

  private spawnBurst(x: number, y: number, hitId: string, right: boolean, power: number, colorIdx: number): void {
    if (hitId === "none") return;
    const entry = findVaultEntry(hitId);
    const pIdx = right ? (colorIdx + 1) % 4 : colorIdx % 4;
    const a = entry?.palettes[pIdx] ?? "#22d3ee";
    const b = entry?.palettes[(pIdx + 1) % 4] ?? "#e879f9";
    this.bursts.push({ id: hitId, x, y, a, b, right, power, ageSec: 0, durSec: 0.96, seed: Math.random() * 10 });
    if (this.bursts.length > 28) this.bursts.shift();
  }

  public update(dtMs: number): void {
    if (this.holding) this.holdElapsedMs += dtMs;
    const dtSec = dtMs * 0.001;
    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      const bt = this.bursts[i]!;
      bt.ageSec += dtSec;
      if (bt.ageSec >= bt.durSec) this.bursts.splice(i, 1);
    }
    for (let i = this.wheelDots.length - 1; i >= 0; i -= 1) {
      const d = this.wheelDots[i]!;
      d.life -= dtMs * d.decay;
      if (d.life <= 0) {
        this.wheelDots.splice(i, 1);
        continue;
      }
      d.x += d.vx * dtMs;
      d.y += d.vy * dtMs;
      if (d.kind === "petal") d.angle += dtMs * 0.005;
    }
  }

  public render(ctx: CanvasRenderingContext2D, elapsedSec: number, hitId: string, holdEnabled: boolean, colorIdx: number, scale = 1): void {
    if (this.holding && holdEnabled && this.holdElapsedMs >= 110) {
      const pct = Math.min(1, (this.holdElapsedMs - 110) / 760);
      const entry = findVaultEntry(hitId === "none" ? "hit-ripple" : hitId);
      const colA = entry?.palettes[colorIdx % 4] ?? "#22d3ee";
      const colB = entry?.palettes[(colorIdx + 1) % 4] ?? "#e879f9";
      const r = 13 + pct * 11;
      drawGlowStamp(ctx, this.holdX, this.holdY, r * 1.4 * scale, pct > 0.7 ? colB : colA, 0.25 + pct * 0.25, true);
      ctx.save();
      ctx.translate(this.holdX, this.holdY);
      if (scale !== 1) ctx.scale(scale, scale);
      ctx.strokeStyle = pct > 0.7 ? colB : colA;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.arc(0, 0, r, elapsedSec * 5.2, elapsedSec * 5.2 + Math.PI * (0.5 + pct * 1.35));
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.74, -elapsedSec * 4.0, -elapsedSec * 4.0 + Math.PI * (0.4 + pct * 1.1));
      ctx.stroke();
      for (let i = 0; i < 6; i += 1) {
        const a = elapsedSec * 4.5 + (i * Math.PI) / 3;
        drawStardustPin(ctx, Math.cos(a) * r, Math.sin(a) * r, 0.85 + pct * 0.35, i % 2 === 0 ? "#ffffff" : "#fef08a", 0.92);
      }
      ctx.restore();
    }

    for (const bt of this.bursts) {
      const p = Math.min(1, bt.ageSec / bt.durSec);
      const easeOut = 1 - Math.pow(1 - p, 3.4);
      const fade = p < 0.68 ? 1 : Math.max(0, (1 - p) / 0.32);
      ctx.save();
      if (scale !== 1) {
        ctx.translate(bt.x, bt.y);
        ctx.scale(scale, scale);
        ctx.translate(-bt.x, -bt.y);
      }
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (p < 0.26) {
        const flashA = (1 - p / 0.26) * 0.56;
        drawGlowStamp(ctx, bt.x, bt.y, (16 + easeOut * 22) * bt.power, bt.a, flashA, true);
        drawOpticalStarburst(ctx, bt.x, bt.y, (12 - p * 22) * bt.power, bt.seed, "#ffffff", flashA * 1.5);
      }
      for (let k = 0; k < 10; k += 1) {
        const ang = (k * Math.PI * 2) / 10 + bt.seed * 0.6 + p * 0.35;
        const dist = easeOut * (18 + (k % 3) * 11) * bt.power;
        drawStardustPin(
          ctx,
          bt.x + Math.cos(ang) * dist,
          bt.y + Math.sin(ang) * dist,
          (0.65 + (k % 2) * 0.38) * (1 - p * 0.45),
          k % 3 === 0 ? "#ffffff" : k % 2 === 0 ? bt.a : bt.b,
          fade * 0.9,
        );
      }
      ctx.globalAlpha = fade;
      if (!renderXmasHitBurst(ctx, bt, p, easeOut, fade) && !renderCoreHitBurst(ctx, bt, p, easeOut, fade) && !renderBloomHitBurst(ctx, bt, p, easeOut)) {
        renderExtraHitBurst(ctx, bt, p, easeOut, fade);
      }
      ctx.restore();
    }

    for (const d of this.wheelDots) {
      if (d.kind === "petal") {
        ctx.save();
        ctx.globalAlpha = Math.max(0, d.life);
        ctx.translate(d.x, d.y);
        if (scale !== 1) ctx.scale(scale, scale);
        ctx.rotate(d.angle);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-2.4, -3.8, -0.8, -5.0);
        ctx.lineTo(0, -3.5);
        ctx.lineTo(0.8, -5.0);
        ctx.quadraticCurveTo(2.4, -3.8, 0, 0);
        ctx.fill();
        ctx.restore();
      } else {
        drawStardustPin(ctx, d.x, d.y, d.radius * 0.55 * scale * (0.45 + d.life * 0.55), d.color, Math.max(0, d.life));
      }
    }
  }

  public isIdle(): boolean {
    return !this.holding && this.bursts.length === 0 && this.wheelDots.length === 0;
  }

  public reset(): void {
    this.holding = false;
    this.holdElapsedMs = 0;
    this.bursts = [];
    this.wheelDots = [];
  }
}
