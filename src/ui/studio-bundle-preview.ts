import { SpecialWorld } from "../engine/layers/special-physics";
import { renderSpecialWorld } from "../engine/layers/special-render";
import { renderDynamicCompanion, renderStaticVectorCursor } from "../engine/layers/studio-cursors";
import { StudioHitFxEngine } from "../engine/layers/studio-hit-fx";
import { renderPetRunner, type PetEffectDot } from "../engine/layers/studio-pets";
import { renderStudioTrail, type TrailSample } from "../engine/layers/studio-trails";
import { bundleHeadId, type PresetBundle } from "../presets/vault-bundles";
import { resolveVariantColor } from "../presets/vault-catalog";

export interface BundleCardPreviewItem {
  bundle: PresetBundle;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  phase: number;
  hover: boolean;
  lastHitAt: number;
  hitFx: StudioHitFxEngine;
  specialWorld: SpecialWorld;
  fxDots: PetEffectDot[];
}

export function createBundlePreviewItem(bundle: PresetBundle, canvas: HTMLCanvasElement): BundleCardPreviewItem {
  return {
    bundle,
    canvas,
    ctx: canvas.getContext("2d")!,
    w: 220,
    h: 70,
    phase: Math.random() * 6,
    hover: false,
    lastHitAt: -1.2 + Math.random() * 0.8,
    hitFx: new StudioHitFxEngine(),
    specialWorld: new SpecialWorld(),
    fxDots: [],
  };
}

export function renderBundlePreviewFrame(item: BundleCardPreviewItem, dtMs: number): void {
  const { ctx, w, h, bundle } = item;
  const s = bundle.studio;
  const speedMul = item.hover ? 1.85 : 1.0;
  item.phase += dtMs * 0.001 * speedMul;
  const headId = bundleHeadId(s);
  const headCol = resolveVariantColor(headId, s.colorVariantIdx);

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  if (s.mode === "special") {
    if (item.specialWorld.entities.length === 0) {
      item.specialWorld.reset(6, s.specialId, w, h, s.constellationId);
    }
    const px = w * 0.5 + Math.cos(item.phase * 1.45) * (w * 0.28);
    const py = h * 0.5 + Math.sin(item.phase * 2.2) * (h * 0.24);
    if (item.phase - item.lastHitAt > 1.9) {
      item.lastHitAt = item.phase;
      item.specialWorld.onDown(px, py, s.specialId, headCol, w, h);
    }
    item.specialWorld.step(dtMs * speedMul, item.phase, s.specialId, 6, 15, s.specialMotion, px, py, 3, 2, 8, w, h, s.constellationId);
    renderSpecialWorld(ctx, item.specialWorld, s.specialId, item.phase, px, py, 3, 2, w, h, headCol);
    ctx.restore();
    return;
  }

  const hx = w * 0.72 + Math.cos(item.phase * 1.6) * 14;
  const hy = h * 0.5 + Math.sin(item.phase * 2.5) * 9;
  const hitId = s.hitEffectId ?? "hit-ripple";

  if (s.trailId !== "none" && s.mode !== "pet") {
    const pts: TrailSample[] = [];
    for (let i = 0; i <= 14; i += 1) {
      const p = i / 14;
      pts.push({
        x: 16 + (hx - 16) * p,
        y: h * 0.56 + Math.sin(p * 4.5 - item.phase * 3.8) * (10 * (1 - p * 0.45)) + (hy - h * 0.56) * p,
        speed: 14,
      });
    }
    const trailCol = resolveVariantColor(s.trailId, s.colorVariantIdx);
    renderStudioTrail(ctx, s.trailId, pts, item.phase, true, trailCol, 15);
  }

  if (hitId !== "none") {
    if (item.phase - item.lastHitAt > 1.7) {
      item.lastHitAt = item.phase;
      item.hitFx.onDown(hx, hy, "left", hitId, s.colorVariantIdx);
      item.hitFx.onUp(hx, hy, hitId, false, s.colorVariantIdx);
    }
    item.hitFx.update(dtMs * speedMul);
    item.hitFx.render(ctx, item.phase, hitId, false, s.colorVariantIdx);
  }

  if (s.mode === "pet") {
    const px = w * 0.52 + Math.cos(item.phase * 1.2) * (w * 0.24);
    const facing = Math.sin(item.phase * 1.2) >= 0 ? -1 : 1;
    if (Math.random() < 0.16 && item.fxDots.length < 10) {
      item.fxDots.push({
        kind: (s.petTrailStyle ?? "paws") === "sparkles" ? "star" : "paw",
        x: px - facing * 12,
        y: h * 0.62 + (Math.random() - 0.5) * 6,
        vx: -facing * 0.025,
        vy: -0.008,
        ang: 0,
        life: 0.9,
        color: headCol,
      });
    }
    for (let i = item.fxDots.length - 1; i >= 0; i -= 1) {
      const d = item.fxDots[i]!;
      d.x += d.vx * dtMs; d.y += d.vy * dtMs; d.life -= dtMs * 0.0012;
      if (d.life <= 0) item.fxDots.splice(i, 1);
    }
    ctx.translate(px, h * 0.56);
    ctx.scale(0.9, 0.9);
    renderPetRunner(ctx, headId, 0, 0, item.phase, true, 14, facing, 0, headCol, item.fxDots, 0.9);
  } else {
    ctx.translate(hx, hy);
    ctx.scale(0.95, 0.95);
    if (s.mode === "dynamic") {
      renderDynamicCompanion(ctx, headId, 0, 0, Math.cos(item.phase * 2) * 8, Math.sin(item.phase * 2) * 4, item.phase, true, headCol);
    } else {
      renderStaticVectorCursor(ctx, headId, 0, 0, headCol);
    }
  }
  ctx.restore();
}

export function mountBundlesPreviewLoop(
  grid: HTMLElement,
  items: BundleCardPreviewItem[],
  getActiveId?: () => string,
): () => void {
  let rafId = 0;
  let stopped = false;
  const lastRenderByItem = new Map<BundleCardPreviewItem, number>();
  const visibleItems = new Set<BundleCardPreviewItem>(
    typeof IntersectionObserver === "undefined" ? items : [],
  );
  const itemByEl = new Map<Element, BundleCardPreviewItem>();
  const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const it = itemByEl.get(entry.target);
          if (!it) continue;
          if (entry.isIntersecting) visibleItems.add(it);
          else visibleItems.delete(it);
        }
      },
      { root: null, rootMargin: "48px 0px" },
    );
    for (const it of items) {
      const target = it.canvas.parentElement ?? it.canvas;
      itemByEl.set(target, it);
      observer.observe(target);
    }
  }

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    observer?.disconnect();
    observer = null;
  };

  const syncItemSize = (it: BundleCardPreviewItem) => {
    const rect = it.canvas.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      it.w = Math.round(rect.width);
      it.h = Math.round(rect.height);
      const tw = Math.round(it.w * dpr);
      const th = Math.round(it.h * dpr);
      if (it.canvas.width !== tw || it.canvas.height !== th) {
        it.canvas.width = tw;
        it.canvas.height = th;
      }
      it.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  const tick = (now: number) => {
    if (stopped || !grid.isConnected) {
      cleanup();
      return;
    }
    const activeId = getActiveId?.() ?? "";
    for (const it of items) {
      if (!visibleItems.has(it)) continue;
      const isHot = !getActiveId || it.hover || it.bundle.id === activeId;
      const minInterval = isHot ? 16 : 42;
      const prevMs = lastRenderByItem.get(it) ?? 0;
      if (prevMs > 0 && now - prevMs < minInterval) continue;
      const dtMs = prevMs > 0 ? Math.min(60, Math.max(8, now - prevMs)) : 16;
      lastRenderByItem.set(it, now);
      syncItemSize(it);

      const rawH = it.h;
      if (rawH > 96) {
        it.ctx.save();
        it.ctx.clearRect(0, 0, it.w, rawH);
        it.ctx.translate(0, 6);
        it.h = Math.max(66, rawH - 36);
        renderBundlePreviewFrame(it, dtMs);
        it.ctx.restore();
      } else {
        renderBundlePreviewFrame(it, dtMs);
      }
      it.h = rawH;
    }
    rafId = requestAnimationFrame(tick);
  };

  if (typeof requestAnimationFrame === "function") {
    rafId = requestAnimationFrame(tick);
  }
  return cleanup;
}
