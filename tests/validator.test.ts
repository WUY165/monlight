import { describe, expect, it } from "vitest";
import { DEFAULT_STUDIO_EXT } from "../src/presets/vault-types";
import {
  BUILTIN_RECIPE_IDS,
  DEFAULT_RECIPE,
  isBuiltinRecipeId,
} from "../src/types/recipe";
import { DEFAULT_APP_SETTINGS } from "../src/types/settings";
import {
  isValidRecipeId,
  normalizeRecipe,
  validateRecipe,
  validateSettings,
} from "../src/utils/validator";

describe("recipe id & builtin whitelist", () => {
  it("recognizes all 10 builtin bundle ids", () => {
    expect(BUILTIN_RECIPE_IDS).toHaveLength(10);
    for (const id of BUILTIN_RECIPE_IDS) {
      expect(isBuiltinRecipeId(id)).toBe(true);
      expect(isValidRecipeId(id)).toBe(true);
    }
    expect(isBuiltinRecipeId("custom-one")).toBe(false);
  });

  it("rejects path traversal and illegal characters in recipe ids", () => {
    expect(isValidRecipeId("../secret")).toBe(false);
    expect(isValidRecipeId("foo/bar")).toBe(false);
    expect(isValidRecipeId("foo\\bar")).toBe(false);
    expect(isValidRecipeId("UpperCase")).toBe(false);
    expect(isValidRecipeId("-starts-with-dash")).toBe(false);
    expect(isValidRecipeId("")).toBe(false);
    expect(isValidRecipeId("a".repeat(65))).toBe(false);
    expect(isValidRecipeId("my-custom-01")).toBe(true);
  });
});

describe("validateRecipe", () => {
  it("accepts a valid complete studio recipe", () => {
    const res = validateRecipe({
      ...DEFAULT_RECIPE,
      id: "my-custom-studio",
      name: "My Custom Studio",
      studio: { ...DEFAULT_RECIPE.studio, colorVariantIdx: 2 },
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.studio.colorVariantIdx).toBe(2);
      expect(res.data.id).toBe("my-custom-studio");
    }
  });

  it("rejects out-of-range id, invalid schemaVersion, and missing studio", () => {
    const res = validateRecipe({
      schemaVersion: 2,
      id: "../bad",
      name: "",
      layers: "invalid",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes("schemaVersion"))).toBe(true);
      expect(res.errors.some((e) => e.includes("id"))).toBe(true);
      expect(res.errors.some((e) => e.includes("name"))).toBe(true);
      expect(res.errors.some((e) => e.includes("layers"))).toBe(true);
      expect(res.errors.some((e) => e.includes("studio"))).toBe(true);
    }
  });

  it("rejects non-object inputs", () => {
    expect(validateRecipe(null).ok).toBe(false);
    expect(validateRecipe([]).ok).toBe(false);
  });
});

describe("normalizeRecipe & validateSettings", () => {
  it("clamps partial studio recipes into valid defaults", () => {
    const normalized = normalizeRecipe({
      id: "INVALID/../ID",
      name: "  Custom Glow  ",
      layers: {},
      studio: {
        ...DEFAULT_RECIPE.studio,
        mode: "special",
        specialCount: 99,
        specialRefreshMinutes: 9999,
        colorVariantIdx: 7,
      },
    });
    expect(normalized.id).toBe(DEFAULT_RECIPE.id);
    expect(normalized.name).toBe("Custom Glow");
    expect(normalized.studio.specialCount).toBe(20);
    expect(normalized.studio.specialRefreshMinutes).toBe(480);
    expect(normalized.studio.colorVariantIdx).toBe(3);
    expect(validateRecipe(normalized).ok).toBe(true);
  });

  it("guards against malformed non-string/non-number/non-object inputs without throwing", () => {
    const malformed = {
      id: 999,
      name: ["not", "a", "string"],
      description: 42,
      builtin: "yes",
      layers: ["bad"],
      studio: {
        mode: 123,
        staticId: 999,
        specialCount: "huge",
        soundEnabled: "yes",
      },
    } as unknown as Partial<typeof DEFAULT_RECIPE>;

    const normalized = normalizeRecipe(malformed);
    expect(validateRecipe(normalized).ok).toBe(true);
    expect(normalized.studio.mode).toBe(DEFAULT_STUDIO_EXT.mode);
    expect(normalized.studio.specialCount).toBe(DEFAULT_STUDIO_EXT.specialCount);
  });

  it("sanitizes invalid settings back to safe defaults and migrates removed themes", () => {
    expect(validateSettings(null)).toEqual(DEFAULT_APP_SETTINGS);
    const cleaned = validateSettings({
      activeRecipeId: "../evil",
      paused: true,
      toggleHotkey: "  Ctrl+Shift+M ",
      autoStart: "yes",
      pauseOnFullscreen: false,
      uiTheme: "sakura",
    });
    expect(cleaned.activeRecipeId).toBe(DEFAULT_APP_SETTINGS.activeRecipeId);
    expect(cleaned.paused).toBe(true);
    expect(cleaned.toggleHotkey).toBe("Ctrl+Shift+M");
    expect(cleaned.autoStart).toBe(false);
    expect(cleaned.hideSystemCursor).toBe(false);
    expect(cleaned.staticNativeCursor).toBe(false);
    expect(cleaned.desktopSpecialOnly).toBe(true);
    expect(cleaned.pauseOnFullscreen).toBe(false);
    expect(cleaned.uiTheme).toBe("aurora");
    expect(validateSettings({ uiTheme: "light" }).uiTheme).toBe("pearl");

    const explicitFlags = validateSettings({ hideSystemCursor: true, staticNativeCursor: true, desktopSpecialOnly: false });
    expect(explicitFlags.hideSystemCursor).toBe(true);
    expect(explicitFlags.staticNativeCursor).toBe(true);
    expect(explicitFlags.desktopSpecialOnly).toBe(false);

    const displayClamped = validateSettings({ effectScale: 5, effectOpacity: 0.01, showHotspotPinpoint: true });
    expect(displayClamped.effectScale).toBe(2);
    expect(displayClamped.effectOpacity).toBe(0.2);
    expect(displayClamped.showHotspotPinpoint).toBe(true);
    expect(validateSettings({}).showHotspotPinpoint).toBe(false);

    const tuned = normalizeRecipe({
      studio: { ...DEFAULT_STUDIO_EXT, headScale: 9, trailScale: 0.1, trailLength: 4, hitScale: 0.2 },
    });
    expect(tuned.studio.headScale).toBe(2);
    expect(tuned.studio.trailScale).toBe(0.4);
    expect(tuned.studio.trailLength).toBe(1.8);
    expect(tuned.studio.hitScale).toBe(0.5);
  });
});
