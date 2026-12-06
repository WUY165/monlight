import { resolveVariantColor } from "../../presets/vault-catalog";
import type { StudioRecipeExtension } from "../../presets/vault-types";
import type { PointerInputEvent } from "../../types/events";
import type { EffectRecipe } from "../../types/recipe";
import type { DirtyRect, EffectLayer } from "./base-layer";
import { SpecialWorld } from "./special-physics";
import { renderSpecialWorld } from "./special-render";
import { renderDynamicCompanion, renderStaticVectorCursor } from "./studio-cursors";
import { StudioHitFxEngine } from "./studio-hit-fx";
import { computeCompanionOffset, computeStudioDirtyRect } from "./studio-layer-bounds";
import { renderStudioTrail, type TrailSample } from "./studio-trails";
import { AnimeSurfWake } from "./studio-boat-wake";
import { PetRunnerState } from "./studio-pet-state";
import { AmbientSnowOverlay } from "./studio-xmas-snow";

export class StudioLayer implements EffectLayer {
  public readonly id = "studio";
  private studio: StudioRecipeExtension | null = null;
  private hasPosition = false;
  private px = 0;
  private py = 0;
  private vx = 0;
  private vy = 0;
  private speed = 0;
  private sinceMoveMs = 500;
  private sinceInputMs = 500;
  private elapsedMs = 0;
  private effectScale = 1;
  private showPinpoint = false;
  private showSystemArrow = true;
  private staticNativeActive = false;
  private focusShield = false;
  private inAppWindow = false;
  private lastHitX = 0;
  private lastHitY = 0;
  private trailPts: TrailSample[] = [];
  private readonly hitFx = new StudioHitFxEngine();
  private readonly waterField = new AnimeSurfWake();
  public readonly specialWorld = new SpecialWorld();
  private surfaceW = 960;
  private surfaceH = 540;
  public readonly petState = new PetRunnerState();
  private readonly ambientSnow = new AmbientSnowOverlay();

  public setDisplayOptions(opts: { scale?: number; showPinpoint?: boolean; showSystemArrow?: boolean; staticNativeActive?: boolean; focusShield?: boolean }): void {
    if (typeof opts.scale === "number" && Number.isFinite(opts.scale)) this.effectScale = Math.max(0.5, Math.min(2.0, opts.scale));
    if (typeof opts.showPinpoint === "boolean") this.showPinpoint = opts.showPinpoint;
    if (typeof opts.showSystemArrow === "boolean") this.showSystemArrow = opts.showSystemArrow;
    if (typeof opts.staticNativeActive === "boolean") this.staticNativeActive = opts.staticNativeActive;
    if (typeof opts.focusShield === "boolean") this.focusShield = opts.focusShield;
  }

  public applyRecipe(recipe: EffectRecipe): void {
    const prevMode = this.studio?.mode;
    const prevSpecial = this.studio?.specialId;
    this.studio = recipe.studio ? { ...recipe.studio } : null;
    if (!this.studio) { this.reset(); return; }
    this.ambientSnow.setLevel(this.studio.mode === "special" ? 0 : (this.studio.xmasSnowLevel ?? 0));
    if (this.studio.trailId !== "t-air-wake" || this.studio.mode === "special") this.waterField.reset();
    if (this.studio.trailId === "none") this.trailPts = [];
    if (prevMode && prevMode !== this.studio.mode) { this.hitFx.reset(); this.trailPts = []; this.waterField.reset(); this.petState.reset(); }
    this.sinceInputMs = 0;
    if (this.studio.mode === "special") {
      this.trailPts = [];
      if (prevMode !== "special" || prevSpecial !== this.studio.specialId || this.specialWorld.entities.length === 0) {
        this.specialWorld.reset(this.studio.specialCount, this.studio.specialId, this.surfaceW, this.surfaceH, this.studio.constellationId);
      }
    }
  }

  public forceRespawnSpecial(): void {
    if (!this.studio || this.studio.mode !== "special") return;
    this.specialWorld.reset(this.studio.specialCount, this.studio.specialId, this.surfaceW, this.surfaceH, this.studio.constellationId);
  }

  private headOffsetScale(): number {
    return this.effectScale * (this.studio?.headScale ?? 1);
  }

  public onPointerEvent(event: PointerInputEvent): void {
    if (!this.studio) return;
    if (event.kind === "leave") {
      this.hasPosition = false; this.px = -9999; this.py = -9999; this.vx = 0; this.vy = 0;
      this.speed = 0; this.sinceMoveMs = 500; this.inAppWindow = false; this.trailPts = []; this.waterField.reset();
      return;
    }
    if (typeof event.onDesktop === "boolean") this.inAppWindow = !event.onDesktop;
    this.sinceInputMs = 0;
    const off = computeCompanionOffset(this.studio, this.showSystemArrow, this.staticNativeActive, this.headOffsetScale());
    const tx = event.x + off.x;
    const ty = event.y + off.y;
    if (event.kind === "move") {
      const dx = this.hasPosition ? event.x - this.px : 0;
      const dy = this.hasPosition ? event.y - this.py : 0;
      const firstPos = !this.hasPosition;
      this.vx = dx; this.vy = dy; this.speed = Math.hypot(dx, dy);
      this.px = event.x; this.py = event.y; this.hasPosition = true; this.sinceMoveMs = 0;
      if (this.studio.mode === "pet") this.petState.onMove(tx, ty, dx, dy, this.speed, firstPos, this.studio);
      else if (this.studio.mode !== "special") {
        if (this.studio.trailId === "t-air-wake") this.waterField.onMove(tx, ty, dx, dy, this.speed);
        else if (this.studio.trailId !== "none") {
          const maxPts = Math.max(10, Math.round(26 * (this.studio.trailLength ?? 1)));
          this.trailPts.push({ x: tx, y: ty, speed: this.speed });
          while (this.trailPts.length > maxPts) this.trailPts.shift();
        }
        this.hitFx.onMove(event.x, event.y);
      }
      return;
    }
    if (event.kind === "down") {
      this.px = event.x; this.py = event.y;
      if (!this.hasPosition && this.studio.mode === "pet") { this.petState.renderX = tx; this.petState.renderY = ty; }
      this.hasPosition = true;
      this.lastHitX = this.studio.mode === "pet" ? tx : event.x;
      this.lastHitY = this.studio.mode === "pet" ? ty : event.y;
    }
    if (this.studio.mode === "pet") {
      if (event.kind === "down") this.petState.onDown(tx, ty, event.button ?? "left", this.studio);
      else if (event.kind === "wheel") this.petState.onWheel(event.deltaY ?? 0);
    } else if (this.studio.mode === "special") {
      const col = resolveVariantColor(this.studio.specialId, this.studio.colorVariantIdx);
      if (event.kind === "down") this.specialWorld.onDown(event.x, event.y, this.studio.specialId, col, this.surfaceW, this.surfaceH);
      else if (event.kind === "up") this.specialWorld.onUp(this.studio.specialId, col, this.surfaceW, this.surfaceH);
      else if (event.kind === "wheel") this.specialWorld.onWheel(event.x, event.y, event.deltaY ?? 0, this.studio.specialId, col, this.surfaceW, this.surfaceH);
    } else {
      const hitId = this.studio.hitEffectId ?? "hit-ripple";
      if (event.kind === "down") {
        if (this.studio.trailId === "t-air-wake") this.waterField.onSplash(tx, ty);
        this.hitFx.onDown(event.x, event.y, event.button ?? "left", hitId, this.studio.colorVariantIdx);
      } else if (event.kind === "up") {
        this.hitFx.onUp(event.x, event.y, hitId, this.studio.holdChargeEnabled ?? true, this.studio.colorVariantIdx);
      } else if (event.kind === "wheel" && !(this.focusShield && this.inAppWindow)) {
        this.lastHitX = event.x; this.lastHitY = event.y;
        this.hitFx.onWheel(event.x, event.y, event.deltaY ?? 0, hitId, this.studio.wheelTrailEnabled ?? true, this.studio.colorVariantIdx);
      }
    }
  }

  public update(dtMs: number): void {
    if (!this.studio) return;
    this.elapsedMs += dtMs; this.sinceMoveMs += dtMs; this.sinceInputMs += dtMs;
    if (this.sinceMoveMs > 140) {
      this.speed *= 0.85;
      if (this.speed < 0.2 && this.trailPts.length > 0 && this.sinceMoveMs > 280) this.trailPts.shift();
    }
    this.hitFx.update(dtMs);
    if (this.studio.mode === "pet") {
      const off = computeCompanionOffset(this.studio, this.showSystemArrow, this.staticNativeActive, this.headOffsetScale());
      this.petState.update(dtMs, this.px + off.x, this.py + off.y, this.speed, this.sinceMoveMs, this.elapsedMs, this.hasPosition, this.studio);
    }
    if (this.studio.mode !== "special" && this.studio.trailId === "t-air-wake") this.waterField.update(dtMs);
    if (this.studio.mode !== "special") this.ambientSnow.update(dtMs);
    if (this.studio.mode === "special") {
      const col = resolveVariantColor(this.studio.specialId, this.studio.colorVariantIdx);
      this.specialWorld.step(dtMs, this.elapsedMs * 0.001, this.studio.specialId, this.studio.specialCount,
        this.studio.specialRefreshMinutes, this.studio.specialMotion, this.px, this.py, this.vx, this.vy,
        this.speed, this.surfaceW, this.surfaceH, this.studio.constellationId, col);
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.studio) return;
    const scaleX = ctx.getTransform?.().a || 1;
    const scaleY = ctx.getTransform?.().d || scaleX;
    this.surfaceW = Math.max(240, (ctx.canvas?.width ?? 960) / scaleX);
    this.surfaceH = Math.max(180, (ctx.canvas?.height ?? 540) / scaleY);
    const t = this.elapsedMs * 0.001;
    const isMoving = this.sinceMoveMs < 140 && this.speed > 1.1;

    if (this.studio.mode === "special") {
      const color = resolveVariantColor(this.studio.specialId, this.studio.colorVariantIdx);
      renderSpecialWorld(ctx, this.specialWorld, this.studio.specialId, t, this.px, this.py, this.vx, this.vy, this.surfaceW, this.surfaceH, color, this.effectScale * (this.studio.headScale ?? 1));
      return;
    }

    const s = this.effectScale;
    const headScale = s * (this.studio.headScale ?? 1);
    const trailScale = s * (this.studio.trailScale ?? 1);
    const hitScale = s * (this.studio.hitScale ?? 1) * (this.focusShield && this.inAppWindow ? 0.58 : 1);
    const off = computeCompanionOffset(this.studio, this.showSystemArrow, this.staticNativeActive, headScale);
    if (this.ambientSnow.isActive()) this.ambientSnow.render(ctx, this.surfaceW, this.surfaceH, t);
    if (this.studio.mode === "pet") {
      if (!this.hasPosition) return;
      this.petState.render(ctx, t, this.speed, this.sinceMoveMs, isMoving, this.px + off.x, this.py + off.y, this.studio, s);
      if (this.showPinpoint) this.drawHotspotPinpoint(ctx, resolveVariantColor(this.studio.petId ?? "p-calico-cat", this.studio.colorVariantIdx));
      return;
    }
    if (this.studio.trailId === "t-air-wake") {
      this.waterField.render(ctx, resolveVariantColor(this.studio.trailId, this.studio.colorVariantIdx));
    } else if (this.studio.trailId !== "none") {
      const trailColor = resolveVariantColor(this.studio.trailId, this.studio.colorVariantIdx);
      renderStudioTrail(ctx, this.studio.trailId, this.trailPts, t, isMoving, trailColor, this.speed, trailScale);
    }

    this.hitFx.render(ctx, t, this.studio.hitEffectId ?? "hit-ripple", this.studio.holdChargeEnabled ?? true, this.studio.colorVariantIdx, hitScale);
    if (!this.hasPosition) return;
    if (!off.hideStaticSprite) {
      ctx.save();
      ctx.translate(this.px + off.x, this.py + off.y);
      if (headScale !== 1) ctx.scale(headScale, headScale);
      if (this.studio.mode === "static") renderStaticVectorCursor(ctx, this.studio.staticId, 0, 0, resolveVariantColor(this.studio.staticId, this.studio.colorVariantIdx));
      else renderDynamicCompanion(ctx, this.studio.dynamicId, 0, 0, this.vx, this.vy, t, isMoving, resolveVariantColor(this.studio.dynamicId, this.studio.colorVariantIdx));
      ctx.restore();
    }
    if (this.studio.mode === "dynamic" && this.showPinpoint) {
      this.drawHotspotPinpoint(ctx, resolveVariantColor(this.studio.dynamicId, this.studio.colorVariantIdx));
    }
  }

  public getDirtyRect(): DirtyRect | null {
    const off = computeCompanionOffset(this.studio, this.showSystemArrow, this.staticNativeActive, this.headOffsetScale());
    return computeStudioDirtyRect(this.studio, this.hasPosition, this.px, this.py, off.x, off.y,
      this.effectScale, this.trailPts, this.petState, !this.waterField.isIdle() || this.ambientSnow.isActive(),
      { active: !this.hitFx.isIdle(), x: this.lastHitX, y: this.lastHitY });
  }

  private drawHotspotPinpoint(ctx: CanvasRenderingContext2D, color: string): void {
    ctx.save(); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = color; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(this.px, this.py, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  private hasTransientAnimation(): boolean {
    if (!this.hitFx.isIdle() || this.trailPts.length > 0 || !this.waterField.isIdle()) return true;
    if (this.studio?.mode === "pet") {
      const off = computeCompanionOffset(this.studio, this.showSystemArrow, this.staticNativeActive, this.headOffsetScale());
      const chasing = this.hasPosition && Math.hypot(this.px + off.x - this.petState.renderX, this.py + off.y - this.petState.renderY) > 1.5;
      return chasing || this.petState.jump > 0 || Math.abs(this.petState.spinVel) > 0.015 || this.petState.fx.length > 0 || this.petState.afterimages.length > 0;
    }
    if (this.studio?.mode === "special") {
      const giant = this.studio.specialId === "constellation" && this.studio.specialMotion === "static" && this.specialWorld.constellationPhase === "giant-c";
      return giant || this.specialWorld.subParticles.length > 0 || this.specialWorld.bursts.length > 0;
    }
    return false;
  }

  public isIdle(): boolean {
    if (!this.studio) return true;
    if (this.hasTransientAnimation()) return false;
    if (!this.hasPosition && this.studio.mode !== "special" && !this.ambientSnow.isActive()) return true;
    if (this.studio.mode === "static" && !this.ambientSnow.isActive()) return true;
    if (this.studio.mode === "special" && this.studio.specialMotion === "static") return this.sinceInputMs > 3000;
    return this.sinceInputMs > 30000;
  }

  public idleFrameIntervalMs(): number | null {
    if (!this.studio || this.isIdle() || this.sinceInputMs <= 3000 || this.hasTransientAnimation()) return null;
    return this.studio.mode === "dynamic" || this.studio.mode === "pet" || this.studio.mode === "special" ? 84 : null;
  }

  public hasVisibleContent(): boolean {
    return Boolean(this.studio && (this.hasPosition || !this.waterField.isIdle() || this.ambientSnow.isActive()
      || (this.studio.mode === "special" && this.specialWorld.entities.length > 0)));
  }

  public reset(): void {
    this.hasPosition = false; this.trailPts = []; this.hitFx.reset();
    this.waterField.reset(); this.petState.reset(); this.ambientSnow.setLevel(0); this.speed = 0; this.sinceInputMs = 500;
  }
}
