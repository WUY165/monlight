import { StudioLayer } from "../engine/layers/studio-layer";
import { playMouseSound } from "../engine/sound-fx";
import type { EffectRecipe } from "../types/recipe";

export interface StagePreviewHandle {
  setRecipe(recipe: EffectRecipe): void;
  setLightMode(isLight: boolean): void;
  setPaused(paused: boolean): void;
  setWindowHidden(hidden: boolean): void;
  setDisplayOptions(opts: { scale?: number; opacity?: number; showPinpoint?: boolean; muted?: boolean }): void;
  respawnSpecial(): void;
  destroy(): void;
}

const PRISM_DUST = ["6, 182, 212", "168, 85, 247", "236, 72, 153", "245, 158, 11"];

export function mountStagePreview(canvas: HTMLCanvasElement): StagePreviewHandle {
  const ctx = canvas.getContext("2d");
  const layer = new StudioLayer();
  let width = 520;
  let height = 380;
  let rafId = 0;
  let destroyed = false;
  let lastNow = performance.now();
  let pointerInside = false;
  let activeRecipe: EffectRecipe | null = null;
  let isSpecialMode = false;
  let isLightMode = false;
  let stagePaused = false;
  let stageMuted = false;
  let windowHidden = false;
  let leftDownAt = 0;
  let downX = 0;
  let downY = 0;
  let lastSpecialScore = 0;

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    width = Math.max(260, rect.width || 520);
    height = Math.max(200, rect.height || 380);
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    pointerInside = true;
    if (leftDownAt > 0 && Math.hypot(x - downX, y - downY) > 12) leftDownAt = 0;
    layer.onPointerEvent({ kind: "move", x, y, timestampMs: e.timeStamp });
  };
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const button = e.button === 2 ? "right" : e.button === 1 ? "middle" : "left";
    if (button === "left") { leftDownAt = performance.now(); downX = x; downY = y; }
    const st = activeRecipe?.studio;
    if (!stageMuted && st && (st.mode === "pet" || st.mode === "special" || (st.hitEffectId ?? "hit-ripple") !== "none")) {
      playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, button === "right" ? "right" : "left", st);
    }
    layer.onPointerEvent({ kind: "down", x, y, button, timestampMs: e.timeStamp });
  };
  const onUp = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const button = e.button === 2 ? "right" : e.button === 1 ? "middle" : "left";
    const st = activeRecipe?.studio;
    if (button === "left" && leftDownAt > 0) {
      const held = performance.now() - leftDownAt;
      leftDownAt = 0;
      if (!stageMuted && st && !isSpecialMode && held >= 220 && (st.holdChargeEnabled ?? true) && (st.hitEffectId ?? "hit-ripple") !== "none") {
        playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, "charge", st);
      }
    }
    layer.onPointerEvent({ kind: "up", x: e.clientX - r.left, y: e.clientY - r.top, button, timestampMs: e.timeStamp });
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const st = activeRecipe?.studio;
    if (!stageMuted && st && (st.mode === "pet" || st.mode === "special") && (st.wheelTrailEnabled ?? true)) {
      playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, "wheel", st);
    }
    layer.onPointerEvent({ kind: "wheel", x: e.clientX - r.left, y: e.clientY - r.top, deltaY: e.deltaY, timestampMs: e.timeStamp });
  };
  const onContext = (e: MouseEvent) => e.preventDefault();
  const onLeave = () => {
    pointerInside = false;
  };

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("contextmenu", onContext);
  window.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  window.addEventListener("resize", resize);
  resize();

  const scheduleTick = () => {
    if (!destroyed && !windowHidden && !canvas.ownerDocument.hidden && rafId === 0) {
      resize();
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const tick = (now: number) => {
    rafId = 0;
    if (destroyed || windowHidden || canvas.ownerDocument.hidden) return;
    const dt = Math.min(50, Math.max(4, now - lastNow));
    lastNow = now;

    if (!pointerInside) {
      const t = now * 0.001;
      if (isSpecialMode) {
        // Gentle edge-avoiding orbit so playground entities stay intact until user hovers in
        const a = t * 0.85;
        const x = width * 0.5 + Math.cos(a) * (width * 0.14);
        const y = height * 0.5 + Math.sin(a * 2) * (height * 0.11);
        layer.onPointerEvent({ kind: "move", x, y, timestampMs: now });
      } else {
        const cycle = t % 5.0;
        if (cycle < 3.1) {
          const a = cycle * 2.1;
          const x = width * 0.5 + Math.cos(a) * (width * 0.28);
          const y = height * 0.5 + Math.sin(a * 2) * (height * 0.22);
          layer.onPointerEvent({ kind: "move", x, y, timestampMs: now });
        }
      }
    }

    layer.update(dt);
    if (isSpecialMode && layer.specialWorld.score !== lastSpecialScore) {
      lastSpecialScore = layer.specialWorld.score;
      const st = activeRecipe?.studio;
      if (st && !stagePaused && !stageMuted) playMouseSound(st.soundVoice ?? "auto", st.soundVolume ?? 0.3, "special", st);
    }
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
      // Soft ambient breathing starlight / prism dust
      const timeSec = now * 0.001;
      for (let i = 0; i < 18; i += 1) {
        const sx = ((i * 137 + 41) % 97) * 0.01 * width;
        const sy = ((i * 89 + 23) % 93) * 0.01 * height;
        const rgb = isLightMode ? PRISM_DUST[i % PRISM_DUST.length]! : "186, 230, 253";
        const alpha = (isLightMode ? 0.14 : 0.08) + 0.12 * Math.abs(Math.sin(timeSec * 0.9 + i));
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 2) + (isLightMode ? 1.1 : 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
      layer.render(ctx);
    }
    rafId = requestAnimationFrame(tick);
  };
  const onVisChange = () => scheduleTick();
  canvas.ownerDocument.addEventListener("visibilitychange", onVisChange);
  scheduleTick();

  return {
    setRecipe(recipe: EffectRecipe) {
      activeRecipe = recipe;
      isSpecialMode = recipe.studio?.mode === "special";
      layer.applyRecipe(recipe);
      scheduleTick();
    },
    setLightMode(isLight: boolean) {
      isLightMode = isLight;
    },
    setPaused(nextPaused: boolean) {
      stagePaused = nextPaused;
    },
    setWindowHidden(nextHidden: boolean) {
      windowHidden = nextHidden;
      if (windowHidden && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      else scheduleTick();
    },
    setDisplayOptions(opts: { scale?: number; opacity?: number; showPinpoint?: boolean; muted?: boolean }) {
      if (typeof opts.opacity === "number" && Number.isFinite(opts.opacity)) {
        canvas.style.opacity = String(Math.max(0.2, Math.min(1, opts.opacity)));
      }
      if (typeof opts.muted === "boolean") stageMuted = opts.muted;
      layer.setDisplayOptions({ scale: opts.scale, showPinpoint: opts.showPinpoint });
    },
    respawnSpecial() {
      if (activeRecipe) layer.forceRespawnSpecial();
    },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.ownerDocument.removeEventListener("visibilitychange", onVisChange);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("contextmenu", onContext);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
    },
  };
}
