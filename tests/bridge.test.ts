import { describe, expect, it, vi } from "vitest";
import { BrowserPlatformBridge, TauriPlatformBridge } from "../src/bridge/tauri-bridge";
import { BUILTIN_RECIPES } from "../src/presets/vault-bundles";
import { DEFAULT_RECIPE, type EffectRecipe } from "../src/types/recipe";
import { DEFAULT_APP_SETTINGS } from "../src/types/settings";
import { resolveNativeCursorMetrics } from "../src/ui/native-static-cursor";
import { createOverlaySettingsSync } from "../src/ui/overlay-display";
import { createVaultLiveJob, mountVaultLiveLoop } from "../src/ui/studio-vault-live";
import { STATIC_VAULT } from "../src/presets/vault-catalog";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, val: string) => {
      map.set(key, val);
    },
  };
}

describe("BrowserPlatformBridge", () => {
  it("lists builtin recipes, saves/deletes custom recipes, and blocks builtin mutation", async () => {
    const bridge = new BrowserPlatformBridge(createMemoryStorage());
    const initial = await bridge.listRecipes();
    expect(initial).toHaveLength(BUILTIN_RECIPES.length);

    await expect(bridge.saveRecipe(DEFAULT_RECIPE)).rejects.toMatchObject({
      code: "MON_1004_BUILTIN_READONLY",
    });
    await expect(bridge.deleteRecipe("bundle-cosmos")).rejects.toMatchObject({
      code: "MON_1004_BUILTIN_READONLY",
    });

    const custom: EffectRecipe = {
      ...structuredClone(DEFAULT_RECIPE),
      id: "my-custom-glow",
      name: "My Custom Glow",
      builtin: false,
    };
    const saved = await bridge.saveRecipe(custom);
    expect(saved.id).toBe("my-custom-glow");
    expect(await bridge.listRecipes()).toHaveLength(BUILTIN_RECIPES.length + 1);

    await bridge.setActiveRecipe("my-custom-glow");
    expect((await bridge.getAppState()).activeRecipeId).toBe("my-custom-glow");

    await bridge.deleteRecipe("my-custom-glow");
    expect((await bridge.getAppState()).activeRecipeId).toBe("bundle-cosmos");
  });

  it("supports live previewRecipe and rolls back to active persisted recipe on previewRecipe(null)", async () => {
    const bridge = new BrowserPlatformBridge(createMemoryStorage());
    const onRecipe = vi.fn();
    const unsub = bridge.onRecipeUpdated(onRecipe);

    const draft: EffectRecipe = {
      ...structuredClone(DEFAULT_RECIPE),
      id: "draft-preview",
      name: "Draft Preview",
      builtin: false,
    };
    await bridge.previewRecipe(draft);
    expect(onRecipe).toHaveBeenLastCalledWith(expect.objectContaining({ id: "draft-preview" }));

    await bridge.previewRecipe(null);
    expect(onRecipe).toHaveBeenLastCalledWith(expect.objectContaining({ id: "bundle-cosmos" }));
    unsub();
  });

  it("toggles pause state and emits app://state-changed", async () => {
    const bridge = new BrowserPlatformBridge(createMemoryStorage());
    const onState = vi.fn();
    bridge.onStateChanged(onState);

    const st1 = await bridge.togglePause();
    expect(st1.paused).toBe(true);
    expect(st1.reason).toBe("user");
    expect(onState).toHaveBeenCalledWith(st1);

    const st2 = await bridge.togglePause();
    expect(st2.paused).toBe(false);
    expect(st2.reason).toBe("none");
  });

  it("normalizes recipes, validates saveSettings, and invokes close_composer / overlay_ready in TauriPlatformBridge", async () => {
    const invoke = vi.fn(async (cmd: string) => {
      if (cmd === "list_recipes") {
        return [{ schemaVersion: 1, id: "custom-partial", name: "disk", layers: {}, studio: { specialCount: 99 } }];
      }
      if (cmd === "overlay_ready") {
        return { x: 0, y: 0, width: 1920, height: 1080, scaleFactor: 1.25 };
      }
      if (cmd === "get_system_cursor_size") {
        return 64;
      }
      return undefined;
    });
    const listen = vi.fn(async () => () => {});
    const tauriBridge = new TauriPlatformBridge({ core: { invoke }, event: { listen } } as never);

    const all = await tauriBridge.listRecipes();
    expect(all).toHaveLength(BUILTIN_RECIPES.length + 1);
    const custom = all[all.length - 1];
    expect(custom?.id).toBe("custom-partial");
    expect(custom?.studio.specialCount).toBe(20);

    await expect(
      tauriBridge.saveSettings({
        schemaVersion: 1,
        activeRecipeId: "bundle-cosmos",
        paused: false,
        toggleHotkey: "   ",
        autoStart: false,
        pauseOnFullscreen: true,
      }),
    ).rejects.toMatchObject({ code: "MON_1002_INVALID_SETTINGS" });

    const bounds = await tauriBridge.notifyOverlayReady();
    expect(bounds?.scaleFactor).toBe(1.25);
    expect(await tauriBridge.getSystemCursorSize()).toBe(64);
    await tauriBridge.closeComposer();
    expect(invoke).toHaveBeenCalledWith("close_composer");
  });

  it("computes DPI-sharp native cursor metrics and caches overlay settings across recipe previews", async () => {
    expect(resolveNativeCursorMetrics(32, 1, 1)).toEqual({ canvasSize: 48, hotspot: 24, drawScale: 1 });
    expect(resolveNativeCursorMetrics(64, 2, 1)).toEqual({ canvasSize: 96, hotspot: 48, drawScale: 2 });
    const clamped = resolveNativeCursorMetrics(96, 2.5, 1.4);
    expect(clamped.canvasSize).toBeLessThanOrEqual(112);
    expect(clamped.canvasSize % 2).toBe(0);
    expect(clamped.hotspot).toBe(clamped.canvasSize / 2);

    const getSettings = vi.fn(async () => ({ ...DEFAULT_APP_SETTINGS, effectOpacity: 0.85 }));
    const mockBridge = { isTauri: false, getSettings } as unknown as BrowserPlatformBridge;
    const canvas = { style: { opacity: "1" } } as unknown as HTMLCanvasElement;
    const sync = createOverlaySettingsSync(mockBridge, canvas, [], () => DEFAULT_RECIPE, () => false);

    sync.refresh();
    await Promise.resolve();
    await Promise.resolve();
    expect(getSettings).toHaveBeenCalledTimes(1);
    expect(canvas.style.opacity).toBe("0.85");

    canvas.style.opacity = "1";
    sync.syncCached();
    sync.syncCached();
    expect(getSettings).toHaveBeenCalledTimes(1);
    expect(canvas.style.opacity).toBe("0.85");
    expect(sync.isMuted()).toBe(false);

    const mutedSync = createOverlaySettingsSync(
      { isTauri: false, getSettings: vi.fn(async () => ({ ...DEFAULT_APP_SETTINGS, muteSounds: true })) } as unknown as BrowserPlatformBridge,
      canvas,
      [],
    );
    mutedSync.refresh();
    await Promise.resolve();
    await Promise.resolve();
    expect(mutedSync.isMuted()).toBe(true);
  });

  it("persists muteSounds and pauses vault live loop when hidden without per-frame layout thrashing", async () => {
    const bridge = new BrowserPlatformBridge(createMemoryStorage());
    const saved = await bridge.saveSettings({ ...DEFAULT_APP_SETTINGS, muteSounds: true, officeFocusShield: false });
    expect(saved.muteSounds).toBe(true);
    expect(saved.officeFocusShield).toBe(false);
    expect((await bridge.getSettings()).muteSounds).toBe(true);
    expect((await bridge.getSettings()).officeFocusShield).toBe(false);

    const rafHolder: { cb: ((now: number) => void) | null } = { cb: null };
    const rafSpy = vi.fn((cb: (now: number) => void) => {
      rafHolder.cb = cb;
      return 7;
    });
    const cafSpy = vi.fn();
    const origRaf = globalThis.requestAnimationFrame;
    const origCaf = globalThis.cancelAnimationFrame;
    globalThis.requestAnimationFrame = rafSpy as unknown as typeof requestAnimationFrame;
    globalThis.cancelAnimationFrame = cafSpy as unknown as typeof cancelAnimationFrame;
    try {
      const getRect = vi.fn(() => ({ width: 160, height: 120 }));
      const noop = () => {};
      const mockCtx = {
        clearRect: noop, save: noop, restore: noop, translate: noop, rotate: noop, scale: noop,
        beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, quadraticCurveTo: noop,
        bezierCurveTo: noop, arc: noop, ellipse: noop, fill: noop, stroke: noop, fillRect: noop,
        setTransform: noop, createLinearGradient: () => ({ addColorStop: noop }),
        createRadialGradient: () => ({ addColorStop: noop }),
      };
      const fakeCanvas = { width: 0, height: 0, getBoundingClientRect: getRect, getContext: () => mockCtx } as unknown as HTMLCanvasElement;
      const fakeDoc = { hidden: false, defaultView: null, addEventListener: noop, removeEventListener: noop };
      const fakeGrid = { isConnected: true, ownerDocument: fakeDoc } as unknown as HTMLElement;
      const job = createVaultLiveJob("static", STATIC_VAULT[0]!, {} as HTMLElement, fakeCanvas, 0);
      const handle = mountVaultLiveLoop(fakeGrid, [job]);

      rafHolder.cb?.(100);
      rafHolder.cb?.(200);
      rafHolder.cb?.(300);
      expect(getRect).toHaveBeenCalledTimes(1);

      handle.setWindowHidden(true);
      expect(cafSpy).toHaveBeenCalledWith(7);
      const callsBefore = rafSpy.mock.calls.length;
      rafHolder.cb?.(400);
      expect(rafSpy.mock.calls.length).toBe(callsBefore);
      handle.stop();
    } finally {
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCaf;
    }
  });
});
