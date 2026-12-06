import { SpecialWorld } from "../engine/layers/special-physics";
import { renderSpecialWorld } from "../engine/layers/special-render";
import { renderDynamicCompanion, renderStaticVectorCursor } from "../engine/layers/studio-cursors";
import { StudioHitFxEngine } from "../engine/layers/studio-hit-fx";
import { renderPetRunner, type PetEffectDot } from "../engine/layers/studio-pets";
import { renderStudioTrail, type TrailSample } from "../engine/layers/studio-trails";
import { AnimeSurfWake } from "../engine/layers/studio-boat-wake";
import { BUILTIN_BUNDLES, type PresetBundle } from "../presets/vault-bundles";
import { DYNAMIC_VAULT, HIT_VAULT, PET_VAULT, SPECIAL_VAULT, STATIC_VAULT, TRAIL_VAULT, type VaultCatalogEntry } from "../presets/vault-catalog";
import { XMAS_CHARACTERS, XMAS_EFFECT_HEROES, XMAS_GAMES, XMAS_HITS, XMAS_TRAILS } from "../presets/vault-seasonal-xmas";

export type VaultPreviewCategory = "static" | "dynamic" | "pet" | "trails" | "hits" | "special" | "bundles";

export interface VaultPreviewItem {
  idxNo: string;
  cat: VaultPreviewCategory;
  id: string;
  nameZh: string;
  badge: string;
  descZh: string;
  palettes: readonly string[];
}

export interface VaultPreviewState {
  motion: "idle" | "walk" | "run";
  zoom: number;
  jump: number;
  spinRad: number;
  lastAutoTick: number;
  hitFx: StudioHitFxEngine;
  wake: AnimeSurfWake;
  specialWorld: SpecialWorld;
  fxDots: PetEffectDot[];
}

function mapVaultEntries(cat: VaultPreviewCategory, entries: readonly VaultCatalogEntry[]): VaultPreviewItem[] {
  return entries.map((e, i) => ({
    idxNo: `#${i + 1}`,
    cat,
    id: e.id,
    nameZh: e.shortZh,
    badge: e.theme ?? "",
    descZh: e.descZh,
    palettes: e.palettes,
  }));
}

export function collectAllVaultItems(customBundles: readonly PresetBundle[] = []): VaultPreviewItem[] {
  const bundles = [...BUILTIN_BUNDLES, ...customBundles].map((b, i): VaultPreviewItem => ({
    idxNo: `#${i + 1}`,
    cat: "bundles",
    id: b.id,
    nameZh: b.nameZh,
    badge: b.suggestedPolarity,
    descZh: b.nameEn,
    palettes: [b.accent],
  }));
  return [
    ...mapVaultEntries("static", STATIC_VAULT),
    ...mapVaultEntries("dynamic", DYNAMIC_VAULT),
    ...mapVaultEntries("pet", PET_VAULT),
    ...mapVaultEntries("trails", TRAIL_VAULT),
    ...mapVaultEntries("hits", HIT_VAULT),
    ...mapVaultEntries("special", SPECIAL_VAULT),
    ...bundles,
  ];
}

export function collectSeasonalXmasItems(): VaultPreviewItem[] {
  return [
    ...mapVaultEntries("dynamic", XMAS_EFFECT_HEROES),
    ...mapVaultEntries("pet", XMAS_CHARACTERS),
    ...mapVaultEntries("special", XMAS_GAMES),
    ...mapVaultEntries("trails", XMAS_TRAILS),
    ...mapVaultEntries("hits", XMAS_HITS),
  ];
}

export function makeDefaultInspectorState(motion: "idle" | "walk" | "run" = "walk", zoom = 1.3): VaultPreviewState {
  return {
    motion,
    zoom,
    jump: 0,
    spinRad: 0,
    lastAutoTick: -2,
    hitFx: new StudioHitFxEngine(),
    wake: new AnimeSurfWake(),
    specialWorld: new SpecialWorld(),
    fxDots: [],
  };
}

export function stepDevStateFx(state: VaultPreviewState, dtMs: number): void {
  state.jump = Math.max(0, state.jump - dtMs * 0.0032);
  state.spinRad *= 0.9;
  state.hitFx.update(dtMs);
  state.wake.update(dtMs);
  for (let i = state.fxDots.length - 1; i >= 0; i -= 1) {
    const d = state.fxDots[i]!;
    d.x += d.vx * dtMs;
    d.y += d.vy * dtMs;
    d.life -= dtMs * 0.0014;
    if (d.life <= 0) state.fxDots.splice(i, 1);
  }
}

export function renderDevItemPreview(
  ctx: CanvasRenderingContext2D,
  w: number,
  artH: number,
  item: VaultPreviewItem,
  state: VaultPreviewState,
  simTime: number,
  dtMs: number,
): void {
  const col = item.palettes[0] ?? "#38bdf8";
  const cx = w * 0.5;
  const cy = artH * 0.54;
  const moving = state.motion !== "idle";
  const vx = moving ? Math.cos(simTime * 2.1) * 8 : 0;
  const vy = moving ? Math.sin(simTime * 4.2) * 3 : 0;

  if (item.cat === "static") {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(state.zoom, state.zoom);
    renderStaticVectorCursor(ctx, item.id, 0, 0, col); ctx.restore();
  } else if (item.cat === "dynamic") {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(state.zoom, state.zoom);
    renderDynamicCompanion(ctx, item.id, 0, 0, vx, vy, simTime, moving, col); ctx.restore();
  } else if (item.cat === "pet") {
    const facing: 1 | -1 = vx < -0.5 ? -1 : 1;
    renderPetRunner(ctx, item.id, cx, cy + 6, simTime, moving, Math.hypot(vx, vy), facing, state.jump, col, state.fxDots, state.zoom * 0.88, { spinRad: state.spinRad });
  } else if (item.cat === "trails") {
    if (item.id === "t-air-wake") {
      const px = cx + Math.cos(simTime * 2.2) * (w * 0.28);
      const py = cy + Math.sin(simTime * 4.4) * (artH * 0.2);
      state.wake.onMove(px, py, -Math.sin(simTime * 2.2) * 6, Math.cos(simTime * 4.4) * 4, 8);
      state.wake.render(ctx, col);
      return;
    }
    const pts: TrailSample[] = [];
    for (let i = 0; i < 18; i += 1) {
      const u = simTime * 2.2 - (17 - i) * 0.085;
      pts.push({ x: cx + Math.cos(u) * (w * 0.3), y: cy + Math.sin(u * 2) * (artH * 0.22), speed: 12 });
    }
    renderStudioTrail(ctx, item.id, pts, simTime, true, col, 12, state.zoom * 0.9);
  } else if (item.cat === "hits") {
    if (simTime - state.lastAutoTick > 1.35) {
      state.lastAutoTick = simTime;
      state.hitFx.onDown(cx, cy, "left", item.id, 0);
    }
    state.hitFx.render(ctx, simTime, item.id, true, 0, state.zoom * 0.92);
  } else if (item.cat === "special") {
    if (state.specialWorld.entities.length === 0) state.specialWorld.reset(5, item.id, w, artH, "scorpio");
    const px = cx + Math.cos(simTime * 1.6) * (w * 0.24);
    const py = cy + Math.sin(simTime * 2.4) * (artH * 0.2);
    state.specialWorld.step(dtMs, simTime, item.id, 5, 15, "dynamic", px, py, vx, vy, 8, w, artH, "scorpio", col);
    renderSpecialWorld(ctx, state.specialWorld, item.id, simTime, px, py, vx, vy, w, artH, col, 0.92);
  }
}
