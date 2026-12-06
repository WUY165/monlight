import type { PointerInputEvent } from "../types/events";
import type { EffectRecipe } from "../types/recipe";
import type { DirtyRect, EffectLayer } from "./layers/base-layer";

export type RendererState = "active" | "idle" | "paused";

export interface RendererClock {
  now(): number;
  requestAnimationFrame(cb: (timestamp: number) => void): number;
  cancelAnimationFrame(handle: number): void;
  setTimeout(cb: () => void, delayMs: number): number;
  clearTimeout(handle: number): void;
}

export interface CanvasSurface {
  width: number;
  height: number;
  style?: { width: string; height: string };
  getContext(contextId: "2d"): CanvasRenderingContext2D | null;
}

const MAX_DT_MS = 100;
const DEFAULT_DT_MS = 16.67;

function createDefaultClock(): RendererClock {
  return {
    now: () => performance.now(),
    requestAnimationFrame: (cb) => globalThis.requestAnimationFrame(cb),
    cancelAnimationFrame: (handle) => globalThis.cancelAnimationFrame(handle),
    setTimeout: (cb, delay) => globalThis.setTimeout(cb, delay),
    clearTimeout: (handle) => globalThis.clearTimeout(handle),
  };
}

export class CanvasRenderer {
  private readonly canvas: CanvasSurface;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly layers: EffectLayer[];
  private readonly clock: RendererClock;

  private state: RendererState = "idle";
  private rafHandle: number | null = null;
  private timerHandle: number | null = null;
  private lastFrameMs: number | null = null;
  private logicalWidth = 0;
  private logicalHeight = 0;
  private dpr = 1;
  private destroyed = false;
  private lastDirtyRect: DirtyRect | null = null;
  private forceFullClear = true;

  constructor(
    canvas: CanvasSurface,
    layers: EffectLayer[],
    clock: RendererClock = createDefaultClock(),
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Failed to acquire 2D rendering context");
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.layers = [...layers];
    this.clock = clock;
    this.logicalWidth = canvas.width;
    this.logicalHeight = canvas.height;
  }

  public setRecipe(recipe: EffectRecipe): void {
    if (this.destroyed) {
      return;
    }
    for (const layer of this.layers) {
      layer.applyRecipe?.(recipe);
    }
    this.forceFullClear = true;
    if (this.state !== "paused") {
      this.wake();
    }
  }

  public pushEvent(event: PointerInputEvent): void {
    if (this.destroyed || this.state === "paused") {
      return;
    }
    for (const layer of this.layers) {
      layer.onPointerEvent(event);
    }
    this.wake();
  }

  public setPaused(paused: boolean): void {
    if (this.destroyed) {
      return;
    }
    if (paused) {
      this.cancelScheduledFrame();
      this.state = "paused";
      for (const layer of this.layers) {
        layer.reset();
      }
      this.lastDirtyRect = null;
      this.forceFullClear = true;
      this.clearCanvas();
      return;
    }
    if (this.state === "paused") {
      this.state = "idle";
      this.wake();
    }
  }

  public resize(width: number, height: number, dpr = 1): void {
    if (this.destroyed) {
      return;
    }
    const safeWidth = Math.max(0, Math.floor(width));
    const safeHeight = Math.max(0, Math.floor(height));
    const safeDpr = Math.max(0.5, Number.isFinite(dpr) ? dpr : 1);

    this.logicalWidth = safeWidth;
    this.logicalHeight = safeHeight;
    this.dpr = safeDpr;

    this.canvas.width = Math.round(safeWidth * safeDpr);
    this.canvas.height = Math.round(safeHeight * safeDpr);
    if (this.canvas.style) {
      this.canvas.style.width = `${safeWidth}px`;
      this.canvas.style.height = `${safeHeight}px`;
    }
    this.ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
    this.lastDirtyRect = null;
    this.forceFullClear = true;

    if (this.state !== "paused") {
      this.wake();
    }
  }

  public getState(): RendererState {
    return this.state;
  }

  public getLogicalSize(): { width: number; height: number; dpr: number } {
    return {
      width: this.logicalWidth,
      height: this.logicalHeight,
      dpr: this.dpr,
    };
  }

  public destroy(): void {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    this.cancelScheduledFrame();
    for (const layer of this.layers) {
      layer.reset();
    }
    this.clearCanvas();
    this.state = "paused";
  }

  private wake(): void {
    if (this.destroyed || this.state === "paused") {
      return;
    }
    this.state = "active";
    if (this.timerHandle !== null) {
      this.clock.clearTimeout(this.timerHandle);
      this.timerHandle = null;
    }
    if (this.rafHandle === null) {
      this.rafHandle = this.clock.requestAnimationFrame(this.onFrame);
    }
  }

  private cancelScheduledFrame(): void {
    if (this.rafHandle !== null) {
      this.clock.cancelAnimationFrame(this.rafHandle);
      this.rafHandle = null;
    }
    if (this.timerHandle !== null) {
      this.clock.clearTimeout(this.timerHandle);
      this.timerHandle = null;
    }
    this.lastFrameMs = null;
  }

  private clearCanvas(): void {
    this.ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  private resolveDirtyRect(): DirtyRect | null {
    if (this.forceFullClear) return null;
    if (typeof this.ctx.save !== "function" || typeof this.ctx.clip !== "function" || typeof this.ctx.restore !== "function") {
      return null;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const layer of this.layers) {
      const r = layer.getDirtyRect?.();
      if (r === undefined || r === null) return null;
      if (r.w > 0 && r.h > 0) {
        minX = Math.min(minX, r.x);
        minY = Math.min(minY, r.y);
        maxX = Math.max(maxX, r.x + r.w);
        maxY = Math.max(maxY, r.y + r.h);
      }
    }
    const cur = minX < maxX && minY < maxY ? { x: minX, y: minY, w: maxX - minX, h: maxY - minY } : null;
    return cur;
  }

  private mergeDirty(a: DirtyRect | null, b: DirtyRect | null): DirtyRect | null {
    if (!a) return b;
    if (!b) return a;
    const minX = Math.max(0, Math.min(a.x, b.x));
    const minY = Math.max(0, Math.min(a.y, b.y));
    const maxX = Math.min(this.logicalWidth, Math.max(a.x + a.w, b.x + b.w));
    const maxY = Math.min(this.logicalHeight, Math.max(a.y + a.h, b.y + b.h));
    if (maxX <= minX || maxY <= minY) return null;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  private readonly onFrame = (timestamp: number): void => {
    this.rafHandle = null;
    if (this.destroyed || this.state === "paused") {
      return;
    }
    const nowMs = Number.isFinite(timestamp) ? timestamp : this.clock.now();
    const elapsedMs = this.lastFrameMs === null ? DEFAULT_DT_MS : Math.max(0, nowMs - this.lastFrameMs);
    this.lastFrameMs = nowMs;

    // Split long idle gaps so timers advance at real speed without a large physics step.
    let remainingMs = Math.min(elapsedMs, 1000);
    while (remainingMs > 0) {
      const stepMs = Math.min(remainingMs, MAX_DT_MS);
      for (const layer of this.layers) layer.update(stepMs, nowMs);
      remainingMs -= stepMs;
    }

    const allIdle = this.layers.every((layer) => layer.isIdle());
    const anyVisible = this.layers.some((layer) => layer.hasVisibleContent());

    if (allIdle && !anyVisible) {
      this.clearCanvas();
      this.lastDirtyRect = null;
      this.forceFullClear = false;
      this.state = "idle";
      this.lastFrameMs = null;
      return;
    }

    const curDirty = this.resolveDirtyRect();
    const area = this.logicalWidth * this.logicalHeight;
    const unionDirty = curDirty !== null ? this.mergeDirty(this.lastDirtyRect, curDirty) : null;
    const useDirty = !this.forceFullClear && curDirty !== null && unionDirty !== null && unionDirty.w * unionDirty.h < area * 0.55;

    if (useDirty && unionDirty) {
      this.ctx.clearRect(unionDirty.x, unionDirty.y, unionDirty.w, unionDirty.h);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.rect(unionDirty.x, unionDirty.y, unionDirty.w, unionDirty.h);
      this.ctx.clip();
      for (const layer of this.layers) layer.render(this.ctx);
      this.ctx.restore();
      this.lastDirtyRect = curDirty;
    } else {
      this.clearCanvas();
      for (const layer of this.layers) layer.render(this.ctx);
      this.lastDirtyRect = curDirty;
    }
    this.forceFullClear = false;

    if (allIdle) {
      this.state = "idle";
      this.lastFrameMs = null;
      return;
    }

    this.state = "active";
    const busy = this.layers.filter((layer) => !layer.isIdle());
    const intervals = busy.map((layer) => layer.idleFrameIntervalMs?.() ?? 0);
    const minInterval = intervals.length > 0 ? Math.min(...intervals) : 0;
    if (minInterval >= 40) {
      this.timerHandle = this.clock.setTimeout(() => {
        this.timerHandle = null;
        this.rafHandle = this.clock.requestAnimationFrame(this.onFrame);
      }, minInterval);
    } else {
      this.rafHandle = this.clock.requestAnimationFrame(this.onFrame);
    }
  };
}
