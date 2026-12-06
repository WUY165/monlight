import { describe, expect, it, vi } from "vitest";
import type { EffectLayer } from "../src/engine/layers/base-layer";
import {
  CanvasRenderer,
  type CanvasSurface,
  type RendererClock,
} from "../src/engine/renderer";
import { DEFAULT_RECIPE } from "../src/types/recipe";

class FakeClock implements RendererClock {
  private currentMs = 0;
  private nextId = 1;
  private pending = new Map<number, (ts: number) => void>();
  private timers = new Map<number, { at: number; cb: () => void }>();

  public now(): number {
    return this.currentMs;
  }

  public requestAnimationFrame(cb: (timestamp: number) => void): number {
    const id = this.nextId;
    this.nextId += 1;
    this.pending.set(id, cb);
    return id;
  }

  public cancelAnimationFrame(handle: number): void {
    this.pending.delete(handle);
  }

  public setTimeout(cb: () => void, delayMs: number): number {
    const id = this.nextId++;
    this.timers.set(id, { at: this.currentMs + delayMs, cb });
    return id;
  }

  public clearTimeout(handle: number): void {
    this.timers.delete(handle);
  }

  public timerCount(): number { return this.timers.size; }

  public pendingCount(): number {
    return this.pending.size;
  }

  public step(deltaMs = 16): void {
    this.currentMs += deltaMs;
    for (const [id, timer] of [...this.timers]) {
      if (timer.at <= this.currentMs) { this.timers.delete(id); timer.cb(); }
    }
    const entries = [...this.pending.entries()];
    this.pending.clear();
    for (const [, cb] of entries) {
      cb(this.currentMs);
    }
  }
}

function createMockCanvas() {
  const clearRect = vi.fn();
  const setTransform = vi.fn();
  const ctx = {
    clearRect,
    setTransform,
  } as unknown as CanvasRenderingContext2D;

  const surface: CanvasSurface = {
    width: 800,
    height: 600,
    style: { width: "", height: "" },
    getContext: () => ctx,
  };
  return { surface, clearRect, setTransform };
}

class StubLayer implements EffectLayer {
  public readonly id = "stub";
  public idle = true;
  public visible = false;
  public events = 0;
  public renders = 0;
  public resets = 0;

  public onPointerEvent(): void {
    this.events += 1;
    this.idle = false;
  }
  public update(_dtMs: number): void {
    // Controlled explicitly in tests
  }
  public render(): void {
    this.renders += 1;
  }
  public idleFrameIntervalMs?(): number | null;
  public getDirtyRect?(): { x: number; y: number; w: number; h: number } | null;
  public isIdle(): boolean {
    return this.idle;
  }
  public hasVisibleContent(): boolean {
    return this.visible;
  }
  public reset(): void {
    this.resets += 1;
    this.idle = true;
    this.visible = false;
  }
}

describe("CanvasRenderer three-state sleep machine", () => {
  it("drops to 4fps, catches up elapsed time, and wakes on pointer input", () => {
    const clock = new FakeClock();
    const { surface } = createMockCanvas();
    const layer = new StubLayer();
    let elapsed = 0;
    layer.idle = false;
    layer.idleFrameIntervalMs = () => elapsed > 3000 ? 250 : null;
    layer.update = (dt) => { elapsed += dt; };
    const renderer = new CanvasRenderer(surface, [layer], clock);
    renderer.setRecipe(DEFAULT_RECIPE);
    for (let i = 0; i < 190; i++) clock.step(16);
    expect(clock.timerCount()).toBe(1);
    expect(clock.pendingCount()).toBe(0);
    const before = elapsed;
    clock.step(250);
    expect(elapsed - before).toBeGreaterThanOrEqual(250);
    expect(clock.timerCount()).toBe(1);
    layer.idleFrameIntervalMs = () => 84;
    clock.step(84);
    expect(clock.timerCount()).toBe(1);
    renderer.pushEvent({ kind: "move", x: 2, y: 3, timestampMs: 0 });
    expect(clock.timerCount()).toBe(0);
    expect(clock.pendingCount()).toBe(1);
    renderer.destroy();
  });
  it("clears canvas and stops rAF when all layers become idle with no static content", () => {
    const clock = new FakeClock();
    const { surface, clearRect } = createMockCanvas();
    const layer = new StubLayer();
    const renderer = new CanvasRenderer(surface, [layer], clock);

    renderer.pushEvent({ kind: "move", x: 10, y: 20, timestampMs: 10 });
    expect(renderer.getState()).toBe("active");
    expect(clock.pendingCount()).toBe(1);

    clock.step(16);
    expect(layer.renders).toBe(1);
    expect(clock.pendingCount()).toBe(1);

    layer.idle = true;
    layer.visible = false;
    clock.step(16);

    expect(renderer.getState()).toBe("idle");
    expect(clock.pendingCount()).toBe(0);
    expect(layer.renders).toBe(1);
    expect(clearRect).toHaveBeenCalledTimes(2);
  });

  it("renders final static frame and preserves canvas when idle layer has visible content", () => {
    const clock = new FakeClock();
    const { surface, clearRect } = createMockCanvas();
    const layer = new StubLayer();
    const renderer = new CanvasRenderer(surface, [layer], clock);

    renderer.pushEvent({ kind: "move", x: 100, y: 120, timestampMs: 10 });
    layer.idle = true;
    layer.visible = true;
    clock.step(16);

    expect(renderer.getState()).toBe("idle");
    expect(clock.pendingCount()).toBe(0);
    expect(layer.renders).toBe(1);
    expect(clearRect).toHaveBeenCalledTimes(1);

    // Wakes up immediately on next event
    renderer.pushEvent({ kind: "move", x: 120, y: 140, timestampMs: 40 });
    expect(renderer.getState()).toBe("active");
    expect(clock.pendingCount()).toBe(1);
  });

  it("clears immediately on pause, drops incoming events, and wakes on resume/recipe", () => {
    const clock = new FakeClock();
    const { surface, clearRect, setTransform } = createMockCanvas();
    const layer = new StubLayer();
    const renderer = new CanvasRenderer(surface, [layer], clock);

    renderer.resize(1920, 1080, 1.5);
    expect(surface.width).toBe(2880);
    expect(surface.height).toBe(1620);
    expect(setTransform).toHaveBeenCalledWith(1.5, 0, 0, 1.5, 0, 0);

    renderer.setPaused(true);
    expect(renderer.getState()).toBe("paused");
    expect(clock.pendingCount()).toBe(0);
    expect(layer.resets).toBe(1);
    expect(clearRect).toHaveBeenCalled();

    renderer.pushEvent({ kind: "down", x: 10, y: 10, button: "left", timestampMs: 50 });
    expect(layer.events).toBe(0);

    renderer.setPaused(false);
    expect(renderer.getState()).toBe("active");
    expect(clock.pendingCount()).toBe(1);

    renderer.setRecipe(DEFAULT_RECIPE);
    renderer.destroy();
    expect(renderer.getState()).toBe("paused");
    expect(clock.pendingCount()).toBe(0);
  });

  it("uses tight dirty-rect clearing when layers expose getDirtyRect and clip is supported", () => {
    const clock = new FakeClock();
    const clearRect = vi.fn();
    const rect = vi.fn();
    const clip = vi.fn();
    const noop = vi.fn();
    const ctx = {
      clearRect,
      setTransform: noop,
      save: noop,
      beginPath: noop,
      rect,
      clip,
      restore: noop,
    } as unknown as CanvasRenderingContext2D;
    const surface: CanvasSurface = { width: 1600, height: 1000, style: { width: "", height: "" }, getContext: () => ctx };
    const layer = new StubLayer();
    layer.getDirtyRect = () => ({ x: 100, y: 120, w: 180, h: 180 });
    const renderer = new CanvasRenderer(surface, [layer], clock);
    renderer.resize(1600, 1000, 1);
    clock.step(16); // forceFullClear frame
    clearRect.mockClear();

    layer.visible = true;
    renderer.pushEvent({ kind: "move", x: 190, y: 210, timestampMs: 20 });
    clock.step(16);
    expect(clearRect).toHaveBeenCalledWith(100, 120, 180, 180);
    expect(rect).toHaveBeenCalledWith(100, 120, 180, 180);
    expect(clip).toHaveBeenCalledTimes(1);
  });
});

