import { describe, expect, it } from "vitest";
import { SpecialWorld } from "../src/engine/layers/special-physics";
import { renderSpecialWorld } from "../src/engine/layers/special-render";
import { renderDynamicCompanion } from "../src/engine/layers/studio-cursors";
import { StudioHitFxEngine } from "../src/engine/layers/studio-hit-fx";
import { renderPetRunner } from "../src/engine/layers/studio-pets";
import { renderStudioTrail } from "../src/engine/layers/studio-trails";
import { AmbientSnowOverlay } from "../src/engine/layers/studio-xmas-snow";
import { findVaultEntry } from "../src/presets/vault-catalog";
import { getPetTrait } from "../src/presets/vault-pet-traits";
import {
  ALL_XMAS_ENTRIES,
  getChristmasCountdown,
  isSeasonalXmasStudio,
  patchStudioForSeasonalTab,
  rollXmasBlindBox,
  XMAS_CHARACTERS,
  XMAS_EFFECT_HEROES,
  XMAS_GAMES,
  XMAS_HITS,
  XMAS_SUITES,
  XMAS_TRAILS,
} from "../src/presets/vault-seasonal-xmas";
import { DEFAULT_STUDIO_EXT } from "../src/presets/vault-types";
import { collectAllVaultItems, collectSeasonalXmasItems } from "../src/ui/studio-vault-preview";
import { normalizeStudioExtension } from "../src/utils/studio-validator";

describe("06 季限星树 (Christmas Seasonal Suite)", () => {
  it("isolates 27 pure-Christmas entries without mutating the 165 regular Vault catalog", () => {
    expect(XMAS_EFFECT_HEROES).toHaveLength(6);
    expect(XMAS_CHARACTERS).toHaveLength(6);
    expect(XMAS_GAMES).toHaveLength(7);
    expect(XMAS_TRAILS).toHaveLength(4);
    expect(XMAS_HITS).toHaveLength(4);
    expect(ALL_XMAS_ENTRIES).toHaveLength(27);

    expect(collectAllVaultItems([])).toHaveLength(165);
    expect(collectSeasonalXmasItems()).toHaveLength(27);

    for (const item of ALL_XMAS_ENTRIES) {
      expect(findVaultEntry(item.id)?.id).toBe(item.id);
    }
  });

  it("patches studio cleanly across fx/chars/games and preserves jingle voice", () => {
    const fx = patchStudioForSeasonalTab(DEFAULT_STUDIO_EXT, "fx");
    expect(fx.mode).toBe("dynamic");
    expect(fx.dynamicId).toBe("xmas-tree");
    expect(fx.trailId).toBe("t-xmas-snow");
    expect(fx.hitEffectId).toBe("hit-xmas-gift");
    expect(fx.soundVoice).toBe("jingle");
    expect(isSeasonalXmasStudio(fx)).toBe(true);

    const chars = patchStudioForSeasonalTab(fx, "chars");
    expect(chars.mode).toBe("pet");
    expect(chars.petId).toBe("xmas-pet-reindeer");
    expect(isSeasonalXmasStudio(chars)).toBe(true);

    const games = patchStudioForSeasonalTab(chars, "games");
    expect(games.mode).toBe("special");
    expect(games.specialId).toBe("xmas-play-lights");
    expect(isSeasonalXmasStudio(games)).toBe(true);

    const validated = normalizeStudioExtension({ ...fx, soundVoice: "merry", xmasSnowLevel: 3, xmasWallpaper: "bokeh" });
    expect(validated?.soundVoice).toBe("merry");
    expect(validated?.xmasSnowLevel).toBe(3);
    expect(validated?.xmasWallpaper).toBe("bokeh");
    expect(normalizeStudioExtension({ ...fx, soundVoice: "silent" })?.soundVoice).toBe("silent");

    const xmasDay = getChristmasCountdown(new Date(2026, 11, 25));
    expect(xmasDay.isChristmasDay).toBe(true);
    expect(xmasDay.daysLeft).toBe(0);
    const eve = getChristmasCountdown(new Date(2026, 11, 24));
    expect(eve.isChristmasDay).toBe(false);
    expect(eve.daysLeft).toBe(1);
  });

  it("renders all Christmas heroes, trails, hits, characters, and interactive desktop games", () => {
    const noop = () => {};
    const grad = { addColorStop: noop };
    const ctx = {
      save: noop, restore: noop, translate: noop, scale: noop, rotate: noop, clip: noop,
      beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
      quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop,
      fill: noop, stroke: noop, fillRect: noop, strokeRect: noop, fillText: noop,
      setLineDash: noop, createRadialGradient: () => grad, createLinearGradient: () => grad,
      fillStyle: "", strokeStyle: "", lineWidth: 1, lineCap: "round", lineJoin: "round",
      globalCompositeOperation: "source-over", globalAlpha: 1, font: "", textAlign: "center",
    } as unknown as CanvasRenderingContext2D;

    for (const hero of XMAS_EFFECT_HEROES) {
      expect(() => renderDynamicCompanion(ctx, hero.id, 100, 100, 6, 2, 1.4, true, hero.palettes[0])).not.toThrow();
    }

    const pts = [
      { x: 20, y: 20, speed: 6 },
      { x: 50, y: 34, speed: 12 },
      { x: 90, y: 48, speed: 16 },
      { x: 130, y: 40, speed: 14 },
    ];
    for (const tr of XMAS_TRAILS) {
      expect(() => renderStudioTrail(ctx, tr.id, pts, 1.8, true, tr.palettes[0], 14, 1.2)).not.toThrow();
    }

    const hitFx = new StudioHitFxEngine();
    for (const hit of XMAS_HITS) {
      hitFx.onDown(80, 80, "left", hit.id, 0);
      hitFx.update(120);
      expect(() => hitFx.render(ctx, 0.8, hit.id, true, 0, 1.1)).not.toThrow();
    }

    for (const ch of XMAS_CHARACTERS) {
      const trait = getPetTrait(ch.id);
      expect(trait.clickWords[0].length).toBeGreaterThan(0);
      expect(() => renderPetRunner(ctx, ch.id, 120, 120, 2.2, true, 14, 1, 0.4, ch.palettes[0], [], 1.15)).not.toThrow();
    }

    for (const game of XMAS_GAMES) {
      const world = new SpecialWorld();
      world.reset(7, game.id, 800, 500);
      expect(world.entities.length).toBeGreaterThan(0);
      for (const col of game.palettes) {
        world.onDown(320, 240, game.id, col, 800, 500);
        world.step(16, 1.2, game.id, 7, 15, "dynamic", 360, 250, 18, 12, 22, 800, 500, "scorpio", col);
        world.onUp(game.id, col);
        world.onWheel(320, 240, 120, game.id, col, 800, 500);
        expect(() => renderSpecialWorld(ctx, world, game.id, 1.2, 360, 250, 18, 12, 800, 500, col, 1.25)).not.toThrow();
      }
    }

    const snow = new AmbientSnowOverlay();
    expect(snow.isActive()).toBe(false);
    snow.setLevel(2);
    expect(snow.isActive()).toBe(true);
    snow.update(16);
    expect(() => snow.render(ctx, 800, 500, 1.5)).not.toThrow();
  });

  it("supports 4 curated Christmas suites, pure-Christmas blind box rolls, 3 snowman outfits, and rare golden gifts", () => {
    expect(XMAS_SUITES).toHaveLength(4);
    for (const suite of XMAS_SUITES) {
      const merged = { ...DEFAULT_STUDIO_EXT, ...suite.patch };
      expect(isSeasonalXmasStudio(merged)).toBe(true);
    }

    for (let i = 0; i < 9; i += 1) {
      const rolled = rollXmasBlindBox(DEFAULT_STUDIO_EXT);
      expect(isSeasonalXmasStudio(rolled.next)).toBe(true);
      expect(rolled.labelZh).toContain("盲盒");
      expect(rolled.labelEn).toContain("Box");
    }

    // Verify 3 distinct snowman outfits cycle cleanly & wheel swirl works
    const snowWorld = new SpecialWorld();
    snowWorld.reset(6, "xmas-play-snow", 800, 500);
    snowWorld.onDown(200, 220, "xmas-play-snow", "#38bdf8", 800, 500);
    snowWorld.onDown(320, 220, "xmas-play-snow", "#38bdf8", 800, 500);
    snowWorld.onDown(440, 220, "xmas-play-snow", "#38bdf8", 800, 500);
    const outfits = snowWorld.entities.filter((e) => e.connected).map((e) => e.seedsLeft);
    expect(outfits).toEqual([0, 1, 2]);
    const ringsBefore = snowWorld.subParticles.length;
    snowWorld.onWheel(300, 250, 120, "xmas-play-snow", "#38bdf8");
    expect(snowWorld.subParticles.length).toBeGreaterThan(ringsBefore);

    // Verify rare Golden Royal Gift (+3 score) exists in Gift Catcher
    const giftWorld = new SpecialWorld();
    giftWorld.reset(8, "xmas-play-gifts", 800, 500);
    const rare = giftWorld.entities.find((e) => e.seedsLeft === 3);
    expect(rare).toBeDefined();
    const scoreBefore = giftWorld.score;
    giftWorld.step(16, 1.0, "xmas-play-gifts", 8, 15, "dynamic", rare!.x, rare!.y, 0, 0, 0, 800, 500, "scorpio", "#fde047");
    expect(giftWorld.score).toBeGreaterThanOrEqual(scoreBefore + 3);
  });
});
