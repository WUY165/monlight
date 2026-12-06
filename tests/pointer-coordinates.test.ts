import { describe, expect, it } from "vitest";
import { StudioLayer } from "../src/engine/layers/studio-layer";
import { getDefaultBuiltinRecipe } from "../src/presets/vault-bundles";
import { mapPointerToViewport, resolveOverlayViewportSize } from "../src/ui/pointer-coordinates";

describe("overlay pointer coordinates", () => {
  const pointer = { kind: "move" as const, x: 500, y: 300, timestampMs: 1 };

  it("keeps an aligned 200% DPI pointer at the same CSS position", () => {
    const bounds = { x: -1920, y: -200, width: 3840, height: 2160, scaleFactor: 2 };
    expect(mapPointerToViewport(pointer, bounds, 1920, 1080)).toMatchObject({ x: 500, y: 300 });
  });

  it("uses the actual overlay viewport when its scale differs from WebView DPR", () => {
    const bounds = { x: -1920, y: -200, width: 3840, height: 2160, scaleFactor: 2 };
    expect(mapPointerToViewport(pointer, bounds, 2560, 1440)).toMatchObject({
      x: 666.6666666666666,
      y: 400,
    });
  });

  it("ignores stale 800x600 WebView2 startup dimensions on 2560x1600 @ 200% DPI", () => {
    const bounds = { x: 0, y: 0, width: 2560, height: 1600, scaleFactor: 2 };
    const size = resolveOverlayViewportSize(bounds, 800, 600, 2);
    expect(size).toEqual({ width: 1280, height: 800 });
    expect(mapPointerToViewport({ kind: "move", x: 640, y: 400, timestampMs: 2 }, bounds, size.width, size.height))
      .toMatchObject({ x: 640, y: 400 });
  });

  it("does not halve clicks when WebView2 renders the 200% overlay at DPR 1", () => {
    const bounds = { x: 0, y: 0, width: 2560, height: 1600, scaleFactor: 2 };
    const size = resolveOverlayViewportSize(bounds, 2560, 1600, 1);
    expect(size).toEqual({ width: 2560, height: 1600 });
    // Physical click (1600, 1000) arrives from Rust as logical (800, 500); at DPR 1 the
    // overlay's CSS pixels are physical pixels, so it must land back at (1600, 1000).
    expect(mapPointerToViewport({ kind: "down", x: 800, y: 500, timestampMs: 3 }, bounds, size.width, size.height))
      .toMatchObject({ x: 1600, y: 1000 });
  });

  it("clears ghost head position and residual trail samples on leave", () => {
    const layer = new StudioLayer();
    layer.applyRecipe(getDefaultBuiltinRecipe());
    layer.onPointerEvent({ kind: "move", x: 300, y: 200, timestampMs: 1 });
    layer.onPointerEvent({ kind: "move", x: 340, y: 220, timestampMs: 2 });
    expect(layer.hasVisibleContent()).toBe(true);
    layer.onPointerEvent({ kind: "leave", x: -1, y: -1, timestampMs: 3 });
    expect(layer.hasVisibleContent()).toBe(false);
    expect(layer.isIdle()).toBe(true);
  });
});
