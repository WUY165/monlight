import { resolveVariantColor } from "../../presets/vault-catalog";
import { getPetDirVfx } from "../../presets/vault-pet-dir-vfx";
import { getPetTrait } from "../../presets/vault-pet-traits";
import type { StudioRecipeExtension } from "../../presets/vault-types";
import type { PointerButton } from "../../types/events";
import { renderPetRunner, type PetAfterimage, type PetDirState, type PetEffectDot } from "./studio-pets";

export class PetRunnerState {
  public renderX = 0;
  public renderY = 0;
  public facing = 1;
  public dirState: PetDirState = "idle";
  public jump = 0;
  public spinRad = 0;
  public spinVel = 0;
  public brakeRad = 0;
  public idleTickMs = 0;
  public stepCooldownMs = 0;
  public fx: PetEffectDot[] = [];
  public afterimages: PetAfterimage[] = [];

  public onMove(
    x: number,
    y: number,
    vx: number,
    vy: number,
    speed: number,
    firstPos: boolean,
    studio: StudioRecipeExtension,
  ): void {
    if (firstPos) {
      this.renderX = x;
      this.renderY = y;
    }
    if (Math.abs(vx) > 0.35) this.facing = vx >= 0 ? 1 : -1;
    this.dirState = speed < 1.2 ? "idle" : Math.abs(vy) > Math.abs(vx) * 1.15 ? (vy < 0 ? "up" : "down") : "horiz";

    const pid = studio.petId ?? "p-calico-cat";
    const trait = getPetTrait(pid);
    const dv = getPetDirVfx(pid);
    const style = studio.petTrailStyle ?? "paws";

    if (style !== "none" && speed > 2.2 && this.stepCooldownMs <= 0) {
      this.stepCooldownMs = speed > 10 ? 34 : 52;
      if (speed > 9 && trait.afterimage && this.afterimages.length < 5) {
        this.afterimages.push({ x: this.renderX, y: this.renderY, facing: this.facing, alpha: 1 });
      }
      if (this.fx.length < 36) {
        const moveMode = this.dirState === "idle" ? "horiz" : this.dirState;
        const baseKind = dv[moveMode];
        const dropKind = style === "sparkles" && baseKind === "paw" ? "star" : baseKind;
        const emitCol = this.fx.length % 2 === 0 ? dv.c1 : dv.c2;
        const vxPart = moveMode === "horiz" ? -this.facing * 0.032 : (Math.random() - 0.5) * 0.018;
        const vyPart = moveMode === "up" ? 0.036 : moveMode === "down" ? -0.028 : dropKind === "paw" ? 0 : -0.02;
        this.fx.push({
          kind: dropKind,
          x: x + (Math.random() - 0.5) * 8,
          y: moveMode === "up" ? y + 15 : moveMode === "down" ? y - 10 : y + 13,
          vx: vxPart,
          vy: vyPart,
          ang: Math.atan2(vy, vx) + (dropKind === "paw" ? Math.PI * 0.5 : 0),
          life: 1,
          color: dropKind === "paw" ? "#fda4af" : emitCol,
        });
      }
    }
  }

  public onDown(x: number, y: number, button: PointerButton, studio: StudioRecipeExtension): void {
    const isRight = button === "right";
    this.jump = isRight ? 0.72 : 1;
    if (isRight) this.spinVel = 0.24 * this.facing;
    if (!(studio.petClickReaction ?? true)) return;

    const pid = studio.petId ?? "p-calico-cat";
    const trait = getPetTrait(pid);
    const col = resolveVariantColor(pid, studio.colorVariantIdx);
    const count = isRight ? 4 : 3;
    for (let i = 0; i < count; i += 1) {
      const kind = i === 0 ? trait.drop : i % 2 === 0 ? "heart" : "star";
      this.fx.push({
        kind,
        x: x + (i - 1) * 10,
        y: y - 10,
        vx: (i - 1) * 0.032,
        vy: -0.065 - i * 0.012,
        ang: (i - 1) * 0.35,
        life: 1,
        color: kind === "paw" ? "#fda4af" : col,
      });
    }
    this.fx = this.fx.filter((d) => d.kind !== "bubble");
    this.fx.push({
      kind: "bubble",
      x: x + this.facing * 8,
      y: y - 28,
      vx: 0,
      vy: -0.018,
      ang: 0,
      life: 1,
      color: col,
      text: trait.clickWords[isRight ? 1 : 0],
    });
  }

  public onWheel(deltaY: number): void {
    const dir = deltaY >= 0 ? 1 : -1;
    this.spinVel = Math.max(-0.55, Math.min(0.55, this.spinVel + dir * 0.32));
  }

  public update(
    dtMs: number,
    px: number,
    py: number,
    speed: number,
    sinceMoveMs: number,
    elapsedMs: number,
    hasPos: boolean,
    studio: StudioRecipeExtension,
  ): void {
    const lerp = 1 - Math.exp(-dtMs * 0.075);
    const dxLag = px - this.renderX;
    const dyLag = py - this.renderY;
    this.renderX += dxLag * lerp;
    this.renderY += dyLag * lerp;
    const remDist = Math.hypot(px - this.renderX, py - this.renderY);
    if (remDist > 20) {
      this.renderX = px - ((px - this.renderX) / remDist) * 20;
      this.renderY = py - ((py - this.renderY) / remDist) * 20;
    }

    const targetBrake = speed < 2.2 && Math.abs(dxLag) > 1.2 ? Math.max(-0.18, Math.min(0.18, -dxLag * 0.03)) : 0;
    this.brakeRad += (targetBrake - this.brakeRad) * Math.min(1, dtMs * 0.02);

    this.spinRad += this.spinVel * (dtMs / 16);
    this.spinVel *= Math.exp(-dtMs * 0.012);
    if (Math.abs(this.spinVel) < 0.015) {
      this.spinVel = 0;
      const targetAngle = Math.round(this.spinRad / (Math.PI * 2)) * Math.PI * 2;
      this.spinRad += (targetAngle - this.spinRad) * Math.min(1, dtMs * 0.018);
      if (Math.abs(targetAngle - this.spinRad) < 0.01) this.spinRad = 0;
    }

    if (this.jump > 0) this.jump = Math.max(0, this.jump - dtMs * 0.003);
    if (this.stepCooldownMs > 0) this.stepCooldownMs = Math.max(0, this.stepCooldownMs - dtMs);

    for (let i = this.fx.length - 1; i >= 0; i -= 1) {
      const d = this.fx[i]!;
      const decay = d.kind === "bubble" ? 0.00095 : d.kind === "paw" ? 0.0014 : 0.002;
      d.life -= dtMs * decay;
      d.x += d.vx * dtMs;
      d.y += d.vy * dtMs;
      if (d.life <= 0) this.fx.splice(i, 1);
    }

    for (let i = this.afterimages.length - 1; i >= 0; i -= 1) {
      this.afterimages[i]!.alpha -= dtMs * 0.0045;
      if (this.afterimages[i]!.alpha <= 0) this.afterimages.splice(i, 1);
    }

    if (hasPos && sinceMoveMs > 1800 && sinceMoveMs < 28000) {
      this.dirState = "idle";
      this.idleTickMs += dtMs;
      const pid = studio.petId ?? "p-calico-cat";
      const trait = getPetTrait(pid);
      const dv = getPetDirVfx(pid);
      const col = resolveVariantColor(pid, studio.colorVariantIdx);
      const interval = sinceMoveMs > 11000 ? 2100 : 1700;
      if (this.idleTickMs >= interval && this.fx.length < 24) {
        this.idleTickMs = 0;
        const doze = sinceMoveMs > 11000;
        const hasBubble = this.fx.some((d) => d.kind === "bubble");
        if (!hasBubble && (studio.petClickReaction ?? true) && Math.sin(elapsedMs * 0.002) > 0.25) {
          this.fx.push({
            kind: "bubble",
            x: this.renderX + this.facing * 8,
            y: this.renderY - 26,
            vx: 0,
            vy: -0.014,
            ang: 0,
            life: 1,
            color: col,
            text: trait.idleWords[doze ? 1 : 0],
          });
        } else {
          this.fx.push({
            kind: doze ? "zzz" : dv.idle,
            x: this.renderX + (Math.random() - 0.5) * 12,
            y: this.renderY - 15,
            vx: (Math.random() - 0.5) * 0.012,
            vy: -0.024,
            ang: 0,
            life: 1,
            color: this.fx.length % 2 === 0 ? dv.c1 : dv.c2,
          });
        }
      }
    } else {
      if (sinceMoveMs > 180) this.dirState = "idle";
      this.idleTickMs = 0;
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    timeSec: number,
    speed: number,
    sinceMoveMs: number,
    isMoving: boolean,
    px: number,
    py: number,
    studio: StudioRecipeExtension,
    effectScale = 1,
  ): void {
    const pid = studio.petId ?? "p-calico-cat";
    const color = resolveVariantColor(pid, studio.colorVariantIdx);
    const idleStage: 0 | 1 | 2 = sinceMoveMs >= 11000 ? 2 : sinceMoveMs >= 3200 ? 1 : 0;
    renderPetRunner(
      ctx,
      pid,
      this.renderX || px,
      this.renderY || py,
      timeSec,
      isMoving,
      speed,
      this.facing,
      this.jump,
      color,
      this.fx,
      (studio.headScale ?? studio.petScale ?? 1) * effectScale,
      {
        spinRad: this.spinRad,
        brakeRad: this.brakeRad,
        idleStage,
        afterimages: this.afterimages,
        dirState: isMoving ? this.dirState : "idle",
        fxScale: (studio.trailScale ?? 1) * effectScale,
      },
    );
  }

  public reset(): void {
    this.fx = [];
    this.afterimages = [];
    this.dirState = "idle";
    this.jump = 0;
    this.spinRad = 0;
    this.spinVel = 0;
    this.brakeRad = 0;
    this.idleTickMs = 0;
  }
}
