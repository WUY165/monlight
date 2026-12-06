import { renderStaticVectorCursor } from "../engine/layers/studio-cursors";
import type { VaultCatalogEntry } from "../presets/vault-catalog";
import type { VaultLoadout } from "../types/settings";
import {
  makeDefaultInspectorState,
  renderDevItemPreview,
  stepDevStateFx,
  type VaultPreviewItem,
  type VaultPreviewState,
} from "./studio-vault-preview";

export type VaultSingleCategory = keyof VaultLoadout;

export interface VaultCardLiveJob {
  card: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  item: VaultPreviewItem;
  state: VaultPreviewState;
  simTime: number;
  hover: boolean;
  visible: boolean;
  needsResize: boolean;
  lastRenderMs: number;
  paintedOnce: boolean;
  w: number;
  h: number;
}

export interface VaultLiveLoopHandle {
  stop(): void;
  setWindowHidden(hidden: boolean): void;
}

const IDLE_FRAME_MS = 42;
const HOVER_FRAME_MS = 16;

export function resolveVaultCardZoom(cat: VaultSingleCategory): number {
  if (cat === "pet") return 1.55;
  if (cat === "dynamic") return 1.45;
  if (cat === "static") return 1.38;
  if (cat === "hits") return 1.24;
  return 1.12;
}

export function createVaultLiveJob(
  cat: VaultSingleCategory,
  entry: VaultCatalogEntry,
  card: HTMLElement,
  canvas: HTMLCanvasElement,
  index: number,
): VaultCardLiveJob {
  const item: VaultPreviewItem = {
    idxNo: `#${index + 1}`,
    cat,
    id: entry.id,
    nameZh: entry.shortZh,
    badge: "",
    descZh: entry.descZh,
    palettes: entry.palettes,
  };
  const state = makeDefaultInspectorState(cat === "pet" ? "walk" : "run", resolveVaultCardZoom(cat));
  state.lastAutoTick = -1.2 - (index % 5) * 0.24;
  return {
    card,
    canvas,
    ctx: typeof canvas.getContext === "function" ? canvas.getContext("2d") : null,
    item,
    state,
    simTime: index * 0.67,
    hover: false,
    visible: typeof IntersectionObserver === "undefined",
    needsResize: true,
    lastRenderMs: 0,
    paintedOnce: false,
    w: 160,
    h: 122,
  };
}

export function triggerVaultJobHover(job: VaultCardLiveJob): void {
  job.hover = true;
  if (job.item.cat === "pet") {
    job.state.jump = 0.72;
  } else if (job.item.cat === "hits") {
    const artH = Math.max(54, job.h - 26);
    job.state.hitFx.onDown(job.w * 0.5, artH * 0.52, "left", job.item.id, 0);
  }
}

function renderStaticBreathingPreview(
  ctx: CanvasRenderingContext2D,
  w: number,
  artH: number,
  job: VaultCardLiveJob,
): void {
  const t = job.simTime;
  const col = job.item.palettes[0] ?? "#22d3ee";
  const cx = w * 0.5;
  const cy = artH * 0.52;
  const bobY = Math.sin(t * 2.4) * (job.hover ? 3.2 : 2.1);
  const tilt = Math.sin(t * 1.6) * (job.hover ? 0.08 : 0.045);

  ctx.clearRect(0, 0, w, artH + 26);
  ctx.save();
  ctx.globalAlpha = 0.14 + 0.07 * Math.sin(t * 2.4);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(cx, cy + bobY, 18 + Math.sin(t * 2.4) * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy + bobY);
  ctx.rotate(tilt);
  ctx.scale(job.state.zoom, job.state.zoom);
  renderStaticVectorCursor(ctx, job.item.id, 0, 0, col);
  ctx.restore();

  const cycle = (t * 0.34) % 1;
  if (cycle < 0.28) {
    const p = cycle / 0.28;
    const gx = cx - 28 + p * 56;
    ctx.save();
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.26;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 8, cy + 16);
    ctx.lineTo(gx + 8, cy - 16);
    ctx.stroke();
    ctx.restore();
  }
}

export function renderVaultLiveFrame(job: VaultCardLiveJob, dtMs: number): void {
  const ctx = job.ctx;
  if (!ctx) return;
  const speedMul = job.hover ? 1.35 : 1.0;
  job.simTime += dtMs * 0.001 * speedMul;
  const artH = Math.max(54, job.h - 26);

  if (job.item.cat === "static") {
    renderStaticBreathingPreview(ctx, job.w, artH, job);
    return;
  }
  ctx.clearRect(0, 0, job.w, job.h);
  stepDevStateFx(job.state, dtMs * speedMul);
  renderDevItemPreview(ctx, job.w, artH, job.item, job.state, job.simTime, dtMs * speedMul);
}

export function mountVaultLiveLoop(grid: HTMLElement, jobs: VaultCardLiveJob[]): VaultLiveLoopHandle {
  let rafId = 0;
  let stopped = false;
  let windowHidden = false;
  const doc = grid.ownerDocument;
  const win = doc.defaultView;
  const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
  const jobByCard = new Map<Element, VaultCardLiveJob>(jobs.map((j) => [j.card, j]));

  const markAllResize = () => {
    for (const j of jobs) j.needsResize = true;
  };

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const job = jobByCard.get(entry.target);
          if (job) {
            job.visible = entry.isIntersecting;
            if (entry.isIntersecting && !job.paintedOnce) job.needsResize = true;
          }
        }
      },
      { root: null, rootMargin: "48px 0px" },
    );
    for (const j of jobs) observer.observe(j.card);
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(markAllResize);
    resizeObserver.observe(grid);
  } else {
    win?.addEventListener("resize", markAllResize);
  }

  const scheduleTick = () => {
    if (stopped || windowHidden || doc.hidden || !grid.isConnected || rafId !== 0) return;
    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(tick);
    }
  };

  const onVisChange = () => {
    if (doc.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      scheduleTick();
    }
  };
  doc.addEventListener("visibilitychange", onVisChange);

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    rafId = 0;
    observer?.disconnect();
    observer = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    win?.removeEventListener("resize", markAllResize);
    doc.removeEventListener("visibilitychange", onVisChange);
  };

  const syncJobSize = (job: VaultCardLiveJob): boolean => {
    if (!job.needsResize && job.paintedOnce) return true;
    const rect = job.canvas.getBoundingClientRect();
    if (rect.width <= 10 || rect.height <= 10) return job.paintedOnce;
    job.w = Math.round(rect.width);
    job.h = Math.round(rect.height);
    const tw = Math.round(job.w * dpr);
    const th = Math.round(job.h * dpr);
    if (job.canvas.width !== tw || job.canvas.height !== th) {
      job.canvas.width = tw;
      job.canvas.height = th;
    }
    job.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    job.needsResize = false;
    return true;
  };

  const tick = (now: number) => {
    rafId = 0;
    if (stopped || !grid.isConnected) {
      stop();
      return;
    }
    if (windowHidden || doc.hidden) return;
    for (const job of jobs) {
      if (!job.visible || !job.ctx) continue;
      const minInterval = job.hover ? HOVER_FRAME_MS : IDLE_FRAME_MS;
      if (job.paintedOnce && now - job.lastRenderMs < minInterval) continue;
      if (!syncJobSize(job)) continue;
      const dtMs = job.lastRenderMs > 0 ? Math.min(60, Math.max(8, now - job.lastRenderMs)) : 16;
      job.lastRenderMs = now;
      job.paintedOnce = true;
      renderVaultLiveFrame(job, dtMs);
    }
    scheduleTick();
  };

  scheduleTick();
  return {
    stop,
    setWindowHidden(hidden: boolean) {
      windowHidden = hidden;
      if (hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!hidden) {
        markAllResize();
        scheduleTick();
      }
    },
  };
}
