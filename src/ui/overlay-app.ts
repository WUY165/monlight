import type { PlatformBridge, Unsubscribe } from "../bridge/tauri-bridge";
import { StudioLayer } from "../engine/layers/studio-layer";
import { CanvasRenderer } from "../engine/renderer";
import { playMouseSound } from "../engine/sound-fx";
import {
  BUILTIN_RECIPES,
  getBuiltinRecipeById,
  getDefaultBuiltinRecipe,
} from "../presets/vault-bundles";
import type { PointerButton, PointerInputEvent, VirtualDesktopBounds } from "../types/events";
import type { EffectRecipe } from "../types/recipe";
import { createOverlaySettingsSync } from "./overlay-display";
import { mapPointerToViewport, resolveOverlayViewportSize } from "./pointer-coordinates";

export interface OverlayAppHandle {
  setRecipe(recipe: EffectRecipe): void;
  setPaused(paused: boolean): void;
  pushEvent(event: PointerInputEvent): void;
  destroy(): void;
}

function mapDomButton(button: number): PointerButton {
  return button === 2 ? "right" : button === 1 ? "middle" : "left";
}

export function createEffectLayers(recipe: EffectRecipe) {
  const studioLayer = new StudioLayer();
  studioLayer.applyRecipe(recipe);
  return [studioLayer];
}

export function mountOverlayApp(
  container: HTMLElement,
  options: { sandboxMode: boolean; initialRecipe?: EffectRecipe; bridge?: PlatformBridge },
): OverlayAppHandle {
  const initialRecipe = options.initialRecipe ?? getDefaultBuiltinRecipe();
  const doc = container.ownerDocument;
  const win = doc.defaultView ?? window;

  doc.documentElement.style.margin = "0";
  doc.documentElement.style.padding = "0";
  doc.body.style.margin = "0";
  doc.body.style.padding = "0";
  doc.body.style.overflow = "hidden";
  if (options.sandboxMode) {
    doc.documentElement.style.height = "100%";
    doc.body.style.height = "100%";
  }
  doc.body.style.background = options.sandboxMode
    ? "radial-gradient(circle at 20% 20%, #111827 0%, #05070e 100%)"
    : "transparent";

  const canvas = doc.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.pointerEvents = "none";
  canvas.style.display = "block";
  canvas.style.zIndex = "1";
  container.appendChild(canvas);

  let hud: HTMLDivElement | null = null;
  if (options.sandboxMode) {
    hud = doc.createElement("div");
    hud.className = "monlight-hud";
    container.appendChild(hud);
  }

  const layers = createEffectLayers(initialRecipe);
  const renderer = new CanvasRenderer(canvas, layers);
  let activeRecipe = initialRecipe;
  let paused = false;
  let hasHostBounds = false;
  const recipeCache = new Map<string, EffectRecipe>(BUILTIN_RECIPES.map((r) => [r.id, r]));

  const applyToRenderer = (recipe: EffectRecipe) => {
    renderer.setRecipe(recipe);
  };

  const updateHud = () => {
    if (!hud) return;
    const status = paused ? "PAUSED" : "ACTIVE";
    hud.textContent = `Monlight v1.0.1 · ${activeRecipe.name} [${status}] · Keys 1-9/0: Bundle · Space: Pause`;
  };

  let activeBounds: VirtualDesktopBounds | null = null;
  const applyBounds = (bounds: VirtualDesktopBounds) => {
    hasHostBounds = true;
    activeBounds = bounds;
    const winDpr = win.devicePixelRatio || bounds.scaleFactor || 1;
    const renderDpr = options.sandboxMode ? winDpr : Math.min(winDpr, 1.5);
    const { width, height } = resolveOverlayViewportSize(bounds, win.innerWidth, win.innerHeight, win.devicePixelRatio);
    renderer.resize(width, height, renderDpr);
  };

  const applyActiveById = async (id: string) => {
    const builtin = getBuiltinRecipeById(id);
    if (builtin) {
      activeRecipe = structuredClone(builtin);
      applyToRenderer(activeRecipe);
      updateHud();
      return;
    }
    if (options.bridge) {
      const all = await options.bridge.listRecipes();
      recipeCache.clear();
      for (const r of all) recipeCache.set(r.id, r);
    }
    const found = recipeCache.get(id) ?? getDefaultBuiltinRecipe();
    activeRecipe = structuredClone(found);
    applyToRenderer(activeRecipe);
    updateHud();
  };

  const isTauriOverlay = !options.sandboxMode && Boolean(options.bridge?.isTauri);
  const syncSize = () => {
    if (hasHostBounds && !options.sandboxMode) return;
    const winDpr = win.devicePixelRatio || 1;
    renderer.resize(win.innerWidth, win.innerHeight, options.sandboxMode ? winDpr : Math.min(winDpr, 1.5));
  };
  syncSize();
  applyToRenderer(activeRecipe);
  updateHud();

  let holdDownMs = 0;
  let downX = 0;
  let downY = 0;
  let lastSpecialScore = 0;
  let lastPointer: PointerInputEvent | null = null;
  let isMuted = () => false;
  let isFocusShield = () => true;
  const studioLayerRef = layers[0];
  const dispatchPointer = (ev: PointerInputEvent) => {
    // Self-heal if WebView2 silently changed its CSS viewport / DPR (sleep, display change).
    if (activeBounds && !options.sandboxMode
      && resolveOverlayViewportSize(activeBounds, win.innerWidth, win.innerHeight, win.devicePixelRatio).width !== renderer.getLogicalSize().width) {
      applyBounds(activeBounds);
    }
    const logical = renderer.getLogicalSize();
    const mapped = !options.sandboxMode && activeBounds && ev.kind !== "leave"
      ? mapPointerToViewport(ev, activeBounds, logical.width, logical.height)
      : ev;
    lastPointer = mapped;
    renderer.pushEvent(mapped);
    const st = activeRecipe.studio;
    if (paused || !st) return;
    if (mapped.kind === "move" && holdDownMs > 0 && Math.hypot(mapped.x - downX, mapped.y - downY) > 12) {
      holdDownMs = 0;
    }
    if (isMuted() || (isFocusShield() && mapped.onDesktop === false)) return;
    if (st.mode === "special") {
      const curScore = studioLayerRef?.specialWorld.score ?? 0;
      const scored = curScore !== lastSpecialScore;
      lastSpecialScore = curScore;
      if (st.specialId !== "stealth-invisible" && (scored || mapped.kind === "down" || mapped.kind === "wheel")) {
        playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, mapped.kind === "wheel" ? "wheel" : "special", st);
      }
      return;
    }
    if (mapped.kind === "down") {
      if (mapped.button === "left") {
        holdDownMs = performance.now();
        downX = mapped.x;
        downY = mapped.y;
      }
      if (st.mode === "pet" || (st.hitEffectId ?? "hit-ripple") !== "none") {
        playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, mapped.button === "right" ? "right" : "left", st);
      }
    } else if (mapped.kind === "up" && mapped.button === "left" && holdDownMs > 0) {
      const held = performance.now() - holdDownMs;
      holdDownMs = 0;
      if (held >= 220 && (st.holdChargeEnabled ?? true) && (st.hitEffectId ?? "hit-ripple") !== "none") {
        playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, "charge", st);
      }
    } else if (ev.kind === "wheel" && st.mode === "pet" && (st.wheelTrailEnabled ?? true)) {
      playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, "wheel", st);
    }
  };

  const unsubs: Unsubscribe[] = [];
  if (options.bridge) {
    const bridge = options.bridge;
    const settingsSync = createOverlaySettingsSync(bridge, canvas, layers, () => activeRecipe, () => paused);
    isMuted = () => settingsSync.isMuted();
    isFocusShield = () => settingsSync.isFocusShield();
    unsubs.push(
      bridge.onPointerEvent((ev) => dispatchPointer(ev)),
      bridge.onRecipeUpdated((recipe) => {
        activeRecipe = recipe;
        applyToRenderer(recipe);
        updateHud();
        settingsSync.syncCached();
      }),
      bridge.onStateChanged((state) => {
        const wasPaused = paused;
        paused = state.paused;
        renderer.setPaused(paused);
        if (wasPaused && !paused && lastPointer) renderer.pushEvent(lastPointer);
        void applyActiveById(state.activeRecipeId).then(() => {
          settingsSync.refresh(() => applyToRenderer(activeRecipe));
        });
      }),
      bridge.onDisplayBoundsChanged((bounds) => {
        applyBounds(bounds);
      }),
    );

    void Promise.all([bridge.listRecipes(), bridge.getAppState()]).then(async ([all, state]) => {
      for (const r of all) recipeCache.set(r.id, r);
      paused = state.paused;
      renderer.setPaused(paused);
      await applyActiveById(state.activeRecipeId);
      settingsSync.refresh(() => applyToRenderer(activeRecipe));
      if (!options.sandboxMode) {
        const bounds = await bridge.notifyOverlayReady();
        if (bounds) applyBounds(bounds);
      }
    });
  }

  const onResize = () => {
    if (isTauriOverlay && activeBounds) applyBounds(activeBounds);
    else if (!isTauriOverlay) syncSize();
  };
  const onPointerMove = (e: PointerEvent) => dispatchPointer({ kind: "move", x: e.clientX, y: e.clientY, timestampMs: e.timeStamp });
  const onPointerDown = (e: PointerEvent) => dispatchPointer({ kind: "down", x: e.clientX, y: e.clientY, button: mapDomButton(e.button), timestampMs: e.timeStamp });
  const onPointerUp = (e: PointerEvent) => dispatchPointer({ kind: "up", x: e.clientX, y: e.clientY, button: mapDomButton(e.button), timestampMs: e.timeStamp });
  const onWheel = (e: WheelEvent) => dispatchPointer({ kind: "wheel", x: e.clientX, y: e.clientY, deltaY: e.deltaY, timestampMs: e.timeStamp });
  const onKeyDown = (e: KeyboardEvent) => {
    if (!options.sandboxMode) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key >= "0" && e.key <= "9") {
      const idx = e.key === "0" ? 9 : Number(e.key) - 1;
      const preset = BUILTIN_RECIPES[idx];
      if (preset) {
        activeRecipe = preset;
        renderer.setRecipe(preset);
        updateHud();
        void options.bridge?.setActiveRecipe(preset.id);
      }
    } else if (e.code === "Space") {
      e.preventDefault();
      if (options.bridge) {
        void options.bridge.togglePause();
      } else {
        paused = !paused;
        renderer.setPaused(paused);
        updateHud();
      }
    }
  };

  win.addEventListener("resize", onResize);
  if (options.sandboxMode) {
    win.addEventListener("pointermove", onPointerMove);
    win.addEventListener("pointerdown", onPointerDown);
    win.addEventListener("pointerup", onPointerUp);
    win.addEventListener("wheel", onWheel, { passive: true });
    win.addEventListener("keydown", onKeyDown);
  }

  return {
    setRecipe(recipe: EffectRecipe) {
      activeRecipe = recipe;
      renderer.setRecipe(recipe);
      updateHud();
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
      renderer.setPaused(nextPaused);
      updateHud();
    },
    pushEvent(event: PointerInputEvent) {
      renderer.pushEvent(event);
    },
    destroy() {
      for (const unsub of unsubs) unsub();
      win.removeEventListener("resize", onResize);
      if (options.sandboxMode) {
        win.removeEventListener("pointermove", onPointerMove);
        win.removeEventListener("pointerdown", onPointerDown);
        win.removeEventListener("pointerup", onPointerUp);
        win.removeEventListener("wheel", onWheel);
        win.removeEventListener("keydown", onKeyDown);
      }
      renderer.destroy();
      canvas.remove();
      hud?.remove();
    },
  };
}
