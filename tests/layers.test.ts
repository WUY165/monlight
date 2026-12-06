import { describe, expect, it, vi } from "vitest";
import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst, drawStardustCrown, drawTaperedRibbon } from "../src/engine/layers/studio-bloom";
import { safeLinearGrad, safeRadialGrad } from "../src/engine/layers/studio-cursors-draw-utils";
import { linGrad, radGrad } from "../src/engine/layers/studio-cursors-static";
import { StudioHitFxEngine } from "../src/engine/layers/studio-hit-fx";
import { StudioLayer } from "../src/engine/layers/studio-layer";
import { computeCompanionOffset } from "../src/engine/layers/studio-layer-bounds";
import { DEFAULT_STUDIO_EXT } from "../src/presets/vault-types";
import { DEFAULT_RECIPE, type EffectRecipe } from "../src/types/recipe";

function createMockCtx(): CanvasRenderingContext2D {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return {
    canvas: { width: 960, height: 540 },
    getTransform: () => ({ a: 1, d: 1 }),
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    setLineDash: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    fillRect: noop,
    strokeRect: noop,
    fillText: noop,
    fill: noop,
    stroke: noop,
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    fillStyle: "#ffffff",
    strokeStyle: "#38bdf8",
    lineWidth: 1,
    lineCap: "round",
    lineJoin: "round",
    globalCompositeOperation: "source-over",
    globalAlpha: 1,
    font: "12px sans-serif",
    textAlign: "center",
  } as unknown as CanvasRenderingContext2D;
}

function makeRecipe(patch: Partial<EffectRecipe["studio"]>): EffectRecipe {
  return {
    ...DEFAULT_RECIPE,
    id: "test-studio",
    name: "Test Studio",
    studio: { ...DEFAULT_STUDIO_EXT, ...patch },
  };
}

describe("StudioLayer lifecycle, rendering & tiered idle sleep", () => {
  it("handles static mode move/click trails and returns to idle quickly", () => {
    const layer = new StudioLayer();
    const ctx = createMockCtx();
    layer.applyRecipe(makeRecipe({ mode: "static", staticId: "needle", trailId: "t-starlight", hitEffectId: "hit-ripple" }));
    expect(layer.hasVisibleContent()).toBe(false);

    layer.onPointerEvent({ kind: "move", x: 100, y: 100, timestampMs: 1 });
    layer.onPointerEvent({ kind: "move", x: 140, y: 120, timestampMs: 2 });
    layer.onPointerEvent({ kind: "down", x: 140, y: 120, button: "left", timestampMs: 3 });
    layer.onPointerEvent({ kind: "up", x: 140, y: 120, button: "left", timestampMs: 4 });
    expect(layer.hasVisibleContent()).toBe(true);
    expect(layer.isIdle()).toBe(false);

    layer.update(16);
    expect(() => layer.render(ctx)).not.toThrow();

    for (let i = 0; i < 120; i += 1) {
      layer.update(50);
    }
    expect(layer.isIdle()).toBe(true);
    layer.reset();
    expect(layer.hasVisibleContent()).toBe(false);
  });

  it("throttles dynamic companion to 12fps after 3s idle and sleeps after 30s", () => {
    const layer = new StudioLayer();
    const ctx = createMockCtx();
    layer.applyRecipe(makeRecipe({ mode: "dynamic", dynamicId: "orbit-atom", trailId: "none" }));
    layer.setDisplayOptions({ scale: 1.35, showPinpoint: true });
    layer.onPointerEvent({ kind: "move", x: 240, y: 180, timestampMs: 1 });
    layer.update(16);
    expect(() => layer.render(ctx)).not.toThrow();
    expect(layer.idleFrameIntervalMs()).toBeNull();
    expect(layer.isIdle()).toBe(false);

    for (let i = 0; i < 40; i += 1) {
      layer.update(100);
    }
    expect(layer.isIdle()).toBe(false);
    expect(layer.idleFrameIntervalMs()).toBe(84);

    for (let i = 0; i < 30; i += 1) {
      layer.update(1000);
    }
    expect(layer.isIdle()).toBe(true);

    layer.onPointerEvent({ kind: "move", x: 260, y: 190, timestampMs: 99 });
    expect(layer.idleFrameIntervalMs()).toBeNull();
    expect(layer.isIdle()).toBe(false);
  });

  it("drives pet and special modes cleanly across move/click/wheel and resets", () => {
    const layer = new StudioLayer();
    const ctx = createMockCtx();

    layer.applyRecipe(makeRecipe({ mode: "pet", petId: "p-calico-cat", trailId: "none" }));
    layer.setDisplayOptions({ scale: 0.5, showPinpoint: true });
    layer.onPointerEvent({ kind: "move", x: 100, y: 100, timestampMs: 1 });
    layer.onPointerEvent({ kind: "down", x: 100, y: 100, button: "left", timestampMs: 2 });
    layer.onPointerEvent({ kind: "wheel", x: 100, y: 100, deltaY: 120, timestampMs: 3 });
    layer.update(16);
    expect(() => layer.render(ctx)).not.toThrow();
    layer.reset();
    expect(layer.hasVisibleContent()).toBe(false);

    layer.applyRecipe(makeRecipe({ mode: "special", specialId: "constellation", specialCount: 8, specialMotion: "static" }));
    layer.onPointerEvent({ kind: "move", x: 300, y: 200, timestampMs: 4 });
    layer.onPointerEvent({ kind: "down", x: 300, y: 200, button: "left", timestampMs: 5 });
    layer.update(16);
    expect(() => layer.render(ctx)).not.toThrow();
    expect(layer.hasVisibleContent()).toBe(true);
    expect(layer.getDirtyRect()).toBeNull();
    layer.onPointerEvent({ kind: "leave", x: -1, y: -1, timestampMs: 6 });
    expect(() => layer.render(ctx)).not.toThrow();
    layer.forceRespawnSpecial();
  });

  it("computes companion offsets and tight dirty rects", () => {
    const layer = new StudioLayer();
    const dyn = { ...DEFAULT_STUDIO_EXT, mode: "dynamic" as const };
    expect(computeCompanionOffset(dyn, true, false, 1)).toEqual({ x: 0, y: 0, hideStaticSprite: false });
    expect(computeCompanionOffset(dyn, false, false, 1)).toEqual({ x: 0, y: 0, hideStaticSprite: false });

    const pet = { ...DEFAULT_STUDIO_EXT, mode: "pet" as const };
    expect(computeCompanionOffset(pet, true, false, 1)).toEqual({ x: 18, y: 18, hideStaticSprite: false });
    expect(computeCompanionOffset(pet, false, false, 1)).toEqual({ x: 0, y: 0, hideStaticSprite: false });

    const st = { ...DEFAULT_STUDIO_EXT, mode: "static" as const };
    expect(computeCompanionOffset(st, true, true, 1)).toEqual({ x: 0, y: 0, hideStaticSprite: true });
    expect(computeCompanionOffset(st, true, false, 1)).toEqual({ x: 0, y: 0, hideStaticSprite: false });

    layer.applyRecipe(makeRecipe({ mode: "dynamic", trailId: "none" }));
    layer.onPointerEvent({ kind: "move", x: 400, y: 300, timestampMs: 1 });
    const rect = layer.getDirtyRect();
    expect(rect).not.toBeNull();
    expect(rect!.w).toBeLessThan(300);
    expect(rect!.h).toBeLessThan(300);
  });

  it("caches repeated linear and radial gradients per canvas context", () => {
    const createLinearGradient = vi.fn(() => ({ addColorStop: vi.fn() }));
    const createRadialGradient = vi.fn(() => ({ addColorStop: vi.fn() }));
    const ctx = { createLinearGradient, createRadialGradient } as unknown as CanvasRenderingContext2D;

    const g1 = safeLinearGrad(ctx, 0, 0, 10, 10, [[0, "#fff"], [1, "#000"]], "#fff");
    const g2 = linGrad(ctx, 0, 0, 10, 10, [[0, "#fff"], [1, "#000"]], "#fff");
    expect(g1).toBe(g2);
    expect(createLinearGradient).toHaveBeenCalledTimes(1);

    const r1 = safeRadialGrad(ctx, 0, 0, 1, 0, 0, 8, [[0, "#fff"], [1, "#22d3ee"]], "#22d3ee");
    const r2 = radGrad(ctx, 0, 0, 1, 0, 0, 8, [[0, "#fff"], [1, "#22d3ee"]], "#22d3ee");
    expect(r1).toBe(r2);
    expect(createRadialGradient).toHaveBeenCalledTimes(1);

    expect(safeLinearGrad({} as CanvasRenderingContext2D, 0, 0, 1, 1, [[0, "#fff"]], "#abc")).toBe("#abc");
  });

  it("renders tapered ribbons, expands dirty rects for 2x tuning, and handles headless bloom safely", () => {
    const ctx = createMockCtx();
    const pts = [{ x: 10, y: 10 }, { x: 40, y: 20 }, { x: 80, y: 35 }];
    expect(() => drawTaperedRibbon(ctx, pts, 12, "#22d3ee", 0.85)).not.toThrow();
    expect(() => drawGlowStamp(ctx, 40, 20, 24, "#a855f7", 0.45, true)).not.toThrow();

    const layer = new StudioLayer();
    layer.applyRecipe(makeRecipe({ mode: "dynamic", trailId: "t-meteor-dust", headScale: 2, trailScale: 2, hitScale: 2.2 }));
    layer.onPointerEvent({ kind: "move", x: 300, y: 200, timestampMs: 1 });
    layer.onPointerEvent({ kind: "down", x: 300, y: 200, button: "left", timestampMs: 2 });
    const rect = layer.getDirtyRect();
    expect(rect).not.toBeNull();
    expect(rect!.w).toBeGreaterThan(500);
    expect(() => layer.render(ctx)).not.toThrow();
  });

  it("renders optical starbursts, faceted diamonds, stardust crowns, and cancels hold-charge on text-selection drag", () => {
    const ctx = createMockCtx();
    expect(() => drawOpticalStarburst(ctx, 50, 50, 8, 0.4, "#fde047", 0.9)).not.toThrow();
    expect(() => drawDiamondFacet(ctx, 50, 50, 4, 7, 0.2, "#ffffff", "#38bdf8", "#1e3a8a")).not.toThrow();
    expect(() => drawStardustCrown(ctx, 50, 50, 18, 8, 0.3, 1.5, 6, "#f472b6", "#fde047")).not.toThrow();

    const hitFx = new StudioHitFxEngine();
    hitFx.onDown(100, 100, "left", "hit-ripple", 0);
    hitFx.update(300);
    // Dragging > 12px (text selection) cancels hold-charge
    hitFx.onMove(130, 105);
    hitFx.onUp(130, 105, "hit-ripple", true, 0);
    for (let i = 0; i < 25; i += 1) hitFx.update(50);
    expect(hitFx.isIdle()).toBe(true);

    // Smart Office Focus Shield skips wheel particles inside app windows (onDesktop: false)
    const shielded = new StudioLayer();
    shielded.applyRecipe(makeRecipe({ mode: "static", trailId: "none", hitEffectId: "hit-ripple", wheelTrailEnabled: true }));
    shielded.setDisplayOptions({ focusShield: true });
    shielded.onPointerEvent({ kind: "move", x: 200, y: 200, timestampMs: 1, onDesktop: false });
    shielded.onPointerEvent({ kind: "wheel", x: 200, y: 200, deltaY: 120, timestampMs: 2, onDesktop: false });
    expect(shielded.isIdle()).toBe(true);

    shielded.onPointerEvent({ kind: "wheel", x: 200, y: 200, deltaY: 120, timestampMs: 3, onDesktop: true });
    expect(shielded.isIdle()).toBe(false);
  });
});
