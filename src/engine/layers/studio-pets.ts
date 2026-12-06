import { drawGlowStamp, drawStardustCrown } from "./studio-bloom";
import { drawKittenRunner } from "./studio-pets-cats";
import { drawChibiHumanRunner } from "./studio-pets-chibi";
import { drawSinglePetDot, type PetAfterimage, type PetEffectDot } from "./studio-pets-fx";
import { drawWhimsyCreature } from "./studio-pets-whimsy";
import { renderXmasCharacter } from "./studio-xmas-pets";

export type { PetAfterimage, PetEffectDot };

const ANIMAL_PET_IDS = new Set([
  "p-calico-cat", "p-black-cat", "p-orange-cat", "p-ragdoll-cat",
  "p-cow-cat", "p-siamese-cat", "p-british-cat",
  "p-shiba", "p-bunny", "p-panda", "p-panda-hero", "p-nine-fox",
  "p-capybara", "p-corgi", "p-dragon-kid", "p-penguin", "p-frog", "p-alpaca", "p-melon-shiba",
]);

export type PetDirState = "idle" | "horiz" | "up" | "down";

export interface PetRenderExtra {
  spinRad?: number;
  brakeRad?: number;
  idleStage?: 0 | 1 | 2;
  afterimages?: readonly PetAfterimage[];
  dirState?: PetDirState;
  fxScale?: number;
}

export function isPetAnimal(id: string): boolean {
  return ANIMAL_PET_IDS.has(id) || id === "xmas-pet-reindeer" || id === "xmas-pet-cat";
}

function drawPetBodyById(
  ctx: CanvasRenderingContext2D,
  id: string,
  timeSec: number,
  isMoving: boolean,
  speed: number,
  facing: number,
  jumpAmt: number,
  color: string,
  dirState: PetDirState = "idle",
): void {
  if (renderXmasCharacter(ctx, id, timeSec, isMoving, speed, facing, jumpAmt, color)) {
    return;
  }
  if (id === "p-slime" || id === "p-ghost" || id === "p-mecha-bot") {
    drawWhimsyCreature(ctx, id, timeSec, isMoving, speed, facing, jumpAmt, color, dirState);
  } else if (ANIMAL_PET_IDS.has(id)) {
    drawKittenRunner(ctx, id, timeSec, isMoving, speed, facing, jumpAmt);
  } else {
    drawChibiHumanRunner(ctx, id, timeSec, isMoving, speed, facing, jumpAmt, color);
  }
}

export function renderPetRunner(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  timeSec: number,
  isMoving: boolean,
  speed: number,
  facing: number,
  jumpAmt: number,
  color: string,
  fxDots: readonly PetEffectDot[],
  scale = 1,
  extra?: PetRenderExtra,
): void {
  const fxScale = extra?.fxScale ?? 1;
  for (const d of fxDots) {
    if (d.kind === "bubble") continue;
    if (fxScale !== 1) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(fxScale, fxScale);
      ctx.translate(-d.x, -d.y);
      drawSinglePetDot(ctx, d);
      ctx.restore();
    } else {
      drawSinglePetDot(ctx, d);
    }
  }

  if (extra?.afterimages) {
    for (const im of extra.afterimages) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, im.alpha) * 0.26;
      ctx.translate(im.x, im.y);
      if (scale !== 1) ctx.scale(scale, scale);
      drawPetBodyById(ctx, id, timeSec, true, 14, im.facing, 0, color);
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(x, y);
  drawGlowStamp(ctx, 0, -2, 22 * scale, color, isMoving ? 0.24 : 0.14, true);
  if (isMoving || jumpAmt > 0.05) {
    drawStardustCrown(ctx, 0, -4, 18 * scale, 7.5 * scale, 0.18 * facing, timeSec, 5, color, "#fef08a");
  }
  const idleStage = extra?.idleStage ?? 0;
  const ds = extra?.dirState ?? "idle";
  const dirScaleY = ds === "up" ? 1.09 : ds === "down" ? 0.92 : 1;
  const stageScaleY = (!isMoving && idleStage === 2 ? 0.92 + Math.sin(timeSec * 2.2) * 0.03 : 1) * dirScaleY;
  const stageScaleX = (!isMoving && idleStage === 2 ? 1.04 : 1) / dirScaleY;
  ctx.scale(scale * stageScaleX, scale * stageScaleY);
  const dirPitch = ds === "up" ? -0.1 * facing : ds === "down" ? 0.12 * facing : 0;
  const tilt = (extra?.brakeRad ?? 0) + dirPitch + (!isMoving && idleStage === 1 ? Math.sin(timeSec * 2.8) * 0.08 : 0);
  if (tilt !== 0) ctx.rotate(tilt);
  if (extra?.spinRad) ctx.rotate(extra.spinRad);
  drawPetBodyById(ctx, id, timeSec, isMoving, speed, facing, jumpAmt, color, ds);
  ctx.restore();

  for (const d of fxDots) {
    if (d.kind === "bubble") drawSinglePetDot(ctx, d);
  }
}
