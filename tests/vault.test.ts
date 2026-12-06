import { describe, expect, it } from "vitest";
import {
  DYNAMIC_VAULT,
  HIT_VAULT,
  PET_VAULT,
  resolveVariantColor,
  SPECIAL_VAULT,
  STATIC_VAULT,
  toggleLoadoutSlot,
  TRAIL_VAULT,
} from "../src/presets/vault-catalog";
import { getItemSubCat, TAB_SUBCATS } from "../src/presets/vault-subcats";
import { getPetTrait } from "../src/presets/vault-pet-traits";
import { getVaultSvg } from "../src/presets/vault-svgs";
import { renderStudioTrail } from "../src/engine/layers/studio-trails";
import { AnimeSurfWake } from "../src/engine/layers/studio-boat-wake";
import { PetRunnerState } from "../src/engine/layers/studio-pet-state";
import { renderPetRunner } from "../src/engine/layers/studio-pets";
import { renderDynamicCompanion, renderStaticVectorCursor } from "../src/engine/layers/studio-cursors";
import { StudioHitFxEngine } from "../src/engine/layers/studio-hit-fx";
import { SpecialWorld } from "../src/engine/layers/special-physics";
import { BUILTIN_BUNDLES, BUILTIN_RECIPES, getDefaultBuiltinRecipe, rollCohesiveBundle } from "../src/presets/vault-bundles";
import { renderBundlePreviewFrame } from "../src/ui/studio-bundle-preview";
import { createVaultLiveJob, renderVaultLiveFrame, resolveVaultCardZoom, triggerVaultJobHover } from "../src/ui/studio-vault-live";
import { collectAllVaultItems } from "../src/ui/studio-vault-preview";
import { DEFAULT_STUDIO_EXT } from "../src/presets/vault-types";
import { DEFAULT_VAULT_LOADOUT, MAX_LOADOUT_SLOTS } from "../src/types/settings";
import { normalizeStudioExtension, normalizeVaultLoadout } from "../src/utils/studio-validator";
import { validateRecipe } from "../src/utils/validator";

describe("V2 Vault Catalog, 10-slot Loadout & Builtin Bundles", () => {
  it("contains rich multi-theme Static/Dynamic/Trails and 32 Pets / 14 Special modes with unique SVGs & sub-categories", () => {
    expect(STATIC_VAULT.length).toBe(28);
    expect(DYNAMIC_VAULT.length).toBeGreaterThanOrEqual(10);
    expect(PET_VAULT.length).toBe(40);
    expect(TRAIL_VAULT.length).toBe(23);
    expect(HIT_VAULT.length).toBe(16);
    expect(SPECIAL_VAULT.length).toBe(18);

    const allIds = [...STATIC_VAULT, ...DYNAMIC_VAULT, ...PET_VAULT, ...TRAIL_VAULT, ...HIT_VAULT, ...SPECIAL_VAULT].map((x) => x.id);
    const svgs = new Set(allIds.map((id) => getVaultSvg(id)));
    expect(svgs.size).toBe(allIds.length);

    const checkTabSubCats = (tab: "static" | "dynamic" | "pet" | "trails" | "hits" | "special", list: readonly { id: string }[]) => {
      const validIds = new Set(TAB_SUBCATS[tab].map((s) => s.id));
      for (const item of list) {
        const sc = getItemSubCat(item.id);
        expect(sc).not.toBe("all");
        expect(validIds.has(sc)).toBe(true);
      }
    };
    checkTabSubCats("static", STATIC_VAULT);
    checkTabSubCats("dynamic", DYNAMIC_VAULT);
    checkTabSubCats("pet", PET_VAULT);
    checkTabSubCats("trails", TRAIL_VAULT);
    checkTabSubCats("hits", HIT_VAULT);
    checkTabSubCats("special", SPECIAL_VAULT);
  });

  it("enforces max 10 slots and min 1 slot on loadout toggle", () => {
    let loadout = normalizeVaultLoadout(DEFAULT_VAULT_LOADOUT);
    expect(loadout.trails.length).toBeLessThanOrEqual(MAX_LOADOUT_SLOTS);

    // Fill up to 10 trails
    for (const item of TRAIL_VAULT) {
      if (!loadout.trails.includes(item.id) && loadout.trails.length < MAX_LOADOUT_SLOTS) {
        const res = toggleLoadoutSlot(loadout, "trails", item.id);
        expect(res.ok).toBe(true);
        if (res.ok) loadout = res.next;
      }
    }
    expect(loadout.trails.length).toBe(10);

    // 11th addition must be blocked with reason "limit"
    const extra = TRAIL_VAULT.find((x) => !loadout.trails.includes(x.id))!;
    const blocked = toggleLoadoutSlot(loadout, "trails", extra.id);
    expect(blocked).toEqual({ ok: false, reason: "limit" });

    // Removing down to 1 works, removing the last 1 is blocked
    while (loadout.static.length > 1) {
      const res = toggleLoadoutSlot(loadout, "static", loadout.static[0]!);
      if (res.ok) loadout = res.next;
    }
    expect(toggleLoadoutSlot(loadout, "static", loadout.static[0]!)).toEqual({ ok: false, reason: "min" });
  });

  it("clamps special count (1..20) and refresh timer (1..480 min) and validates builtin bundle recipes", () => {
    const clamped = normalizeStudioExtension({
      mode: "special",
      specialCount: 99,
      specialRefreshMinutes: 9999,
      colorVariantIdx: 7,
    });
    expect(clamped?.specialCount).toBe(20);
    expect(clamped?.specialRefreshMinutes).toBe(480);
    expect(clamped?.colorVariantIdx).toBe(3);

    expect(BUILTIN_RECIPES).toHaveLength(10);
    expect(getDefaultBuiltinRecipe().id).toBe("bundle-cosmos");
    for (const r of BUILTIN_RECIPES) {
      expect(validateRecipe(r).ok).toBe(true);
    }
    expect(resolveVariantColor("bamboo-twig", 1)).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("renders string-wave and air-wake vibration trails without throwing", () => {
    const noop = () => {};
    const grad = { addColorStop: noop };
    const mockCtx = {
      save: noop, restore: noop, scale: noop, translate: noop, rotate: noop,
      beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
      quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop,
      fill: noop, stroke: noop, fillRect: noop, strokeRect: noop, fillText: noop,
      createRadialGradient: () => grad, createLinearGradient: () => grad,
      strokeStyle: "", fillStyle: "", lineWidth: 1, lineCap: "round", lineJoin: "round",
      globalCompositeOperation: "source-over", globalAlpha: 1, font: "",
    } as unknown as CanvasRenderingContext2D;
    const samplePts = [
      { x: 10, y: 10, speed: 4 },
      { x: 28, y: 18, speed: 12 },
      { x: 52, y: 30, speed: 18 },
      { x: 76, y: 40, speed: 15 },
      { x: 98, y: 26, speed: 16 },
    ];
    for (const tr of TRAIL_VAULT) {
      expect(() => renderStudioTrail(mockCtx, tr.id, samplePts, 1.2, true, tr.palettes[0] ?? "#38bdf8", 15)).not.toThrow();
    }

    const wake = new AnimeSurfWake();
    expect(wake.isIdle()).toBe(true);
    wake.onMove(100, 100, 12, 6, 14);
    wake.onMove(180, 140, 16, 8, 18);
    wake.onSplash(200, 160);
    expect(wake.isIdle()).toBe(false);
    for (let i = 0; i < 90; i += 1) {
      wake.update(16);
    }

    const mockPetCtx = {
      save: noop, restore: noop, translate: noop, scale: noop, rotate: noop,
      beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
      quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop, fillRect: noop, strokeRect: noop, setLineDash: noop,
      fillText: noop, fill: noop, stroke: noop,
      fillStyle: "", strokeStyle: "", lineWidth: 1, lineCap: "round", globalAlpha: 1, font: "", textAlign: "center",
    } as unknown as CanvasRenderingContext2D;
    for (const pet of PET_VAULT) {
      const trait = getPetTrait(pet.id);
      expect(trait.idleWords[0].length).toBeGreaterThan(0);
      expect(trait.clickWords[0].length).toBeGreaterThan(0);
      expect(() => renderPetRunner(mockPetCtx, pet.id, 50, 50, 1.5, false, 0, 1, 0, "#38bdf8", [
        { kind: "heart", x: 50, y: 36, vx: 0, vy: -0.02, ang: 0, life: 0.8, color: "#f472b6" },
        { kind: "zzz", x: 54, y: 30, vx: 0.01, vy: -0.02, ang: 0, life: 0.7, color: "#38bdf8" },
        { kind: trait.drop, x: 46, y: 40, vx: 0, vy: -0.02, ang: 0.2, life: 0.8, color: "#fde047" },
        { kind: "bubble", x: 56, y: 24, vx: 0, vy: -0.01, ang: 0, life: 0.9, color: "#38bdf8", text: trait.clickWords[0] },
      ], 1.3, { spinRad: 0.5, brakeRad: 0.06, idleStage: 1, afterimages: [{ x: 42, y: 50, facing: 1, alpha: 0.7 }] })).not.toThrow();
      expect(() => renderPetRunner(mockPetCtx, pet.id, 90, 60, 2.1, true, 16, -1, 0.5, "#38bdf8", [
        { kind: "paw", x: 85, y: 75, vx: -0.02, vy: 0, ang: 0.2, life: 0.7, color: "#fda4af" },
        { kind: "star", x: 82, y: 74, vx: -0.02, vy: -0.01, ang: 0, life: 0.8, color: "#38bdf8" },
      ], 1.0)).not.toThrow();
    }

    const pState = new PetRunnerState();
    const wealthStudio = { ...DEFAULT_STUDIO_EXT, mode: "pet" as const, petId: "p-wealth" };
    pState.onMove(100, 100, 14, 0, 14, true, wealthStudio);
    expect(pState.dirState).toBe("horiz");
    pState.onMove(100, 80, 0, -14, 14, false, { ...wealthStudio, petId: "p-angel" });
    expect(pState.dirState).toBe("up");
    pState.onDown(100, 100, "right", wealthStudio);
    expect(pState.spinVel).not.toBe(0);
    expect(pState.fx.some((d) => d.kind === "coin")).toBe(true);
    expect(pState.fx.some((d) => d.kind === "bubble" && d.text === "福+1!")).toBe(true);
    pState.onWheel(120);
    pState.update(16, 100, 100, 14, 0, 500, true, wealthStudio);

    for (const st of STATIC_VAULT) {
      expect(() => renderStaticVectorCursor(mockPetCtx, st.id, 50, 50, "#38bdf8")).not.toThrow();
    }
    for (const dy of DYNAMIC_VAULT) {
      expect(() => renderDynamicCompanion(mockPetCtx, dy.id, 50, 50, 5, 1, 1.5, true, "#38bdf8")).not.toThrow();
    }

    const hitFx = new StudioHitFxEngine();
    for (const h of HIT_VAULT) {
      hitFx.onDown(60, 60, "left", h.id, 0);
      hitFx.onDown(70, 65, "right", h.id, 1);
      hitFx.update(180);
      expect(() => hitFx.render(mockCtx, 0.5, h.id, true, 0)).not.toThrow();
    }

    const allDevItems = collectAllVaultItems([]);
    expect(allDevItems.length).toBe(165);
    expect(allDevItems.filter((x) => x.cat === "pet").length).toBe(40);
    expect(allDevItems.filter((x) => x.cat === "bundles").length).toBe(10);
    expect(allDevItems.filter((x) => x.cat === "static").length).toBe(28);
    expect(allDevItems.filter((x) => x.cat === "dynamic").length).toBe(30);
    expect(allDevItems.filter((x) => x.cat === "trails").length).toBe(23);
    expect(allDevItems.filter((x) => x.cat === "hits").length).toBe(16);
    expect(allDevItems.filter((x) => x.cat === "special").length).toBe(18);

    expect(BUILTIN_BUNDLES.length).toBe(10);
    for (const bundle of BUILTIN_BUNDLES) {
      expect(() => renderBundlePreviewFrame({
        bundle,
        canvas: { width: 220, height: 70 } as unknown as HTMLCanvasElement,
        ctx: { ...mockPetCtx, clearRect: noop, canvas: { width: 220, height: 70 }, getTransform: () => ({ a: 1, d: 1 }), createRadialGradient: () => grad, createLinearGradient: () => grad } as unknown as CanvasRenderingContext2D,
        w: 220,
        h: 70,
        phase: 1.2,
        hover: true,
        lastHitAt: -2,
        hitFx: new StudioHitFxEngine(),
        specialWorld: new SpecialWorld(),
        fxDots: [],
      }, 16)).not.toThrow();
    }
    const rolled = rollCohesiveBundle(DEFAULT_STUDIO_EXT);
    expect(rolled.nameZh.length).toBeGreaterThan(2);

    expect(resolveVaultCardZoom("pet")).toBeGreaterThan(resolveVaultCardZoom("trails"));
    const liveCtx = { ...mockPetCtx, clearRect: noop, canvas: { width: 160, height: 122 }, getTransform: () => ({ a: 1, d: 1 }), createRadialGradient: () => grad, createLinearGradient: () => grad } as unknown as CanvasRenderingContext2D;
    const mockCanvas = { width: 160, height: 122, getContext: () => liveCtx } as unknown as HTMLCanvasElement;
    for (const [cat, entry] of [
      ["static", STATIC_VAULT[0]!],
      ["dynamic", DYNAMIC_VAULT[0]!],
      ["pet", PET_VAULT[0]!],
      ["trails", TRAIL_VAULT[0]!],
      ["hits", HIT_VAULT[0]!],
      ["special", SPECIAL_VAULT[0]!],
    ] as const) {
      const job = createVaultLiveJob(cat, entry, {} as HTMLElement, mockCanvas, 0);
      triggerVaultJobHover(job);
      expect(() => renderVaultLiveFrame(job, 16)).not.toThrow();
      expect(job.simTime).toBeGreaterThan(0);
    }

    expect(wake.isIdle()).toBe(true);
  });
});
