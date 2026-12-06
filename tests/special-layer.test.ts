import { describe, expect, it, vi } from "vitest";
import { StudioLayer } from "../src/engine/layers/studio-layer";
import { SpecialWorld } from "../src/engine/layers/special-physics";
import { getConstellationDef } from "../src/presets/vault-constellations";
import { DEFAULT_STUDIO_EXT } from "../src/presets/vault-types";
import { DEFAULT_RECIPE } from "../src/types/recipe";

function mockCtx() {
  const grad = { addColorStop: vi.fn() };
  return {
    canvas: { width: 800, height: 600 },
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    clearRect: vi.fn(),
    setLineDash: vi.fn(),
    createRadialGradient: vi.fn(() => grad),
    createLinearGradient: vi.fn(() => grad),
    getTransform: vi.fn(() => ({ a: 1, d: 1 })),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    globalAlpha: 1,
    font: "",
    textAlign: "center",
    fillText: vi.fn(),
    globalCompositeOperation: "source-over",
  } as unknown as CanvasRenderingContext2D;
}

describe("StudioLayer & 18 Special Modes", () => {
  it("releases held interaction when switching modes, hides pinpoint by default, and uses tiered idle sleep", () => {
    const layer = new StudioLayer();
    const ctx = mockCtx();
    const recipe = (mode: "static" | "pet" | "dynamic" | "special", specialMotion: "dynamic" | "static" = "dynamic") => ({
      ...DEFAULT_RECIPE,
      studio: { ...DEFAULT_STUDIO_EXT, mode, specialMotion, trailId: "none" },
    });
    layer.applyRecipe(recipe("static"));
    layer.onPointerEvent({ kind: "down", x: 10, y: 10, button: "left", timestampMs: 0 });
    layer.applyRecipe(recipe("pet"));
    layer.onPointerEvent({ kind: "move", x: 10, y: 10, timestampMs: 1 });
    layer.onPointerEvent({ kind: "up", x: 10, y: 10, button: "left", timestampMs: 2 });
    for (let i = 0; i < 31; i += 1) layer.update(100);
    expect(layer.idleFrameIntervalMs()).toBe(84);
    expect(layer.isIdle()).toBe(false);

    // Click while stationary wakes from gentle idle
    layer.onPointerEvent({ kind: "down", x: 10, y: 10, button: "left", timestampMs: 3200 });
    expect(layer.idleFrameIntervalMs()).toBeNull();

    // After 30s without input and transient fx settled, deep sleep stops rAF (0fps)
    for (let i = 0; i < 160; i += 1) layer.update(200);
    expect(layer.isIdle()).toBe(true);
    expect(layer.idleFrameIntervalMs()).toBeNull();

    // Pinpoint hidden by default in dynamic mode, enabled via display options
    layer.applyRecipe(recipe("dynamic"));
    layer.onPointerEvent({ kind: "move", x: 50, y: 60, timestampMs: 1 });
    const beforeDefault = (ctx.arc as ReturnType<typeof vi.fn>).mock.calls.length;
    layer.render(ctx);
    const arcsPerDefaultRender = (ctx.arc as ReturnType<typeof vi.fn>).mock.calls.length - beforeDefault;
    layer.setDisplayOptions({ showPinpoint: true, scale: 1.25 });
    const beforePinpoint = (ctx.arc as ReturnType<typeof vi.fn>).mock.calls.length;
    layer.render(ctx);
    const arcsPerPinpointRender = (ctx.arc as ReturnType<typeof vi.fn>).mock.calls.length - beforePinpoint;
    expect(arcsPerPinpointRender).toBe(arcsPerDefaultRender + 1);
    expect(ctx.scale).toHaveBeenCalledWith(1.25, 1.25);

    // Static special playground settles directly into 0fps sleep after 3s once transient bursts clear
    layer.applyRecipe(recipe("special", "static"));
    for (let i = 0; i < 35; i += 1) layer.update(100);
    expect(layer.isIdle()).toBe(true);

    layer.applyRecipe(recipe("static"));
    expect(layer.isIdle()).toBe(true);
  });
  it("respects 'none' trailId (right not to have a trail) in static & dynamic modes", () => {
    const layer = new StudioLayer();
    layer.applyRecipe({
      ...DEFAULT_RECIPE,
      studio: { ...DEFAULT_STUDIO_EXT, mode: "static", trailId: "none" },
    });
    layer.onPointerEvent({ kind: "move", x: 100, y: 100, timestampMs: 10 });
    layer.onPointerEvent({ kind: "move", x: 140, y: 130, timestampMs: 26 });
    layer.update(16);
    const ctx = mockCtx();
    layer.render(ctx);
    expect(ctx.bezierCurveTo).not.toHaveBeenCalled();
  });

  it("caps special entities at 20, handles all 18 modes + click/wheel, and triggers full constellation Style C lifecycle", () => {
    const modes = [
      "firework-spark", "magnet-vortex", "blackhole-disk", "bubble-pop",
      "blade-slash", "cat-mouse", "agar-orb", "constellation",
      "flock-herd", "angler-hook", "cursor-bumper", "mecha-funnels",
      "stealth-invisible", "koi-pond", "storm-cloud", "flower-bloom",
      "rhythm-orbs", "gravity-sand",
    ] as const;

    const world = new SpecialWorld();
    world.reset(99, "cat-mouse", 800, 600);
    expect(world.entities).toHaveLength(20);

    const scorpioDef = getConstellationDef("scorpio");
    world.reset(2, "constellation", 800, 600, "scorpio");
    expect(world.entities).toHaveLength(scorpioDef.pts.length);
    for (const star of world.entities) {
      star.connected = true;
    }
    world.step(16, 1, "constellation", 2, 15, "dynamic", 400, 300, 0, 0, 0, 800, 600, "scorpio");
    expect(world.constellationPhase).toBe("giant-c");
    expect(world.constellationCrests.some((c) => c.isGiant)).toBe(true);

    world.step(4300, 5.3, "constellation", 2, 15, "dynamic", 400, 300, 0, 0, 0, 800, 600, "scorpio");
    expect(world.constellationPhase).toBe("afterglow");

    world.onDown(220, 180, "constellation", "#fde047", 800, 600);
    expect(world.constellationCrests.some((c) => !c.isGiant)).toBe(true);

    const ctx = mockCtx();
    for (const specialId of modes) {
      const layer = new StudioLayer();
      layer.applyRecipe({
        ...DEFAULT_RECIPE,
        studio: {
          ...DEFAULT_STUDIO_EXT,
          mode: "special",
          specialId,
          specialCount: 5,
          specialRefreshMinutes: 15,
          specialMotion: "dynamic",
          constellationId: "dragon",
        },
      });
      layer.onPointerEvent({ kind: "move", x: 200, y: 200, timestampMs: 10 });
      layer.onPointerEvent({ kind: "move", x: 230, y: 220, timestampMs: 26 });
      layer.onPointerEvent({ kind: "down", x: 230, y: 220, button: "left", timestampMs: 32 });
      layer.onPointerEvent({ kind: "wheel", x: 230, y: 220, deltaY: 120, timestampMs: 40 });
      layer.update(16);
      layer.onPointerEvent({ kind: "up", x: 230, y: 220, button: "left", timestampMs: 56 });
      layer.update(16);
      layer.render(ctx);
      expect(layer.isIdle()).toBe(false);
    }
  });

  it("renders 3D optical diamond-stardust remastered playground modes including supernova charge & giant 3D astrolabe", () => {
    const ctx = mockCtx();
    const stardustModes = [
      "firework-spark",
      "blackhole-disk",
      "flock-herd",
      "gravity-sand",
      "koi-pond",
      "flower-bloom",
      "constellation",
    ] as const;

    for (let mIdx = 0; mIdx < stardustModes.length; mIdx += 1) {
      const specialId = stardustModes[mIdx]!;
      const layer = new StudioLayer();
      layer.setDisplayOptions({ showPinpoint: false, scale: 1.2 });
      layer.applyRecipe({
        ...DEFAULT_RECIPE,
        studio: {
          ...DEFAULT_STUDIO_EXT,
          mode: "special",
          specialId,
          specialCount: 8,
          specialMotion: "dynamic",
          constellationId: "phoenix",
          colorVariantIdx: mIdx % 4,
        },
      });
      layer.onPointerEvent({ kind: "move", x: 360, y: 260, timestampMs: 10 });
      layer.onPointerEvent({ kind: "down", x: 380, y: 280, button: "left", timestampMs: 20 });
      for (let stepIdx = 0; stepIdx < 8; stepIdx += 1) {
        layer.onPointerEvent({
          kind: "move",
          x: 380 + stepIdx * 12,
          y: 280 - stepIdx * 6,
          timestampMs: 30 + stepIdx * 16,
        });
        layer.update(16);
        layer.render(ctx);
      }
      layer.onPointerEvent({ kind: "wheel", x: 420, y: 250, deltaY: -120, timestampMs: 180 });
      layer.onPointerEvent({ kind: "up", x: 420, y: 250, button: "left", timestampMs: 200 });
      for (let stepIdx = 0; stepIdx < 6; stepIdx += 1) {
        layer.update(24);
        layer.render(ctx);
      }
    }
    expect((ctx.arc as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(200);
  });
});
