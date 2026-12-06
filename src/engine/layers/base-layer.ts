import type { PointerInputEvent } from "../../types/events";
import type { EffectRecipe } from "../../types/recipe";

export interface DirtyRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EffectLayer {
  readonly id: string;
  applyRecipe?(recipe: EffectRecipe): void;
  onPointerEvent(event: PointerInputEvent): void;
  update(dtMs: number, nowMs: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  isIdle(): boolean;
  idleFrameIntervalMs?(): number | null;
  getDirtyRect?(): DirtyRect | null;
  hasVisibleContent(): boolean;
  reset(): void;
}
