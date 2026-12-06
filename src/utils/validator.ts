import { DEFAULT_RECIPE, type EffectRecipe } from "../types/recipe";
import { DEFAULT_APP_SETTINGS, type AppSettings } from "../types/settings";
import {
  normalizeCustomBundles,
  normalizeDisplaySettings,
  normalizeStudioExtension,
  normalizeThemeId,
  normalizeVaultLoadout,
} from "./studio-validator";

export const RECIPE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidRecipeId(id: unknown): id is string {
  return typeof id === "string" && RECIPE_ID_PATTERN.test(id);
}

function safeBool(val: unknown, fb: boolean): boolean {
  return typeof val === "boolean" ? val : fb;
}

export function validateRecipe(input: unknown): ValidationResult<EffectRecipe> {
  if (!isRecord(input)) {
    return { ok: false, errors: ["recipe must be an object"] };
  }
  const errors: string[] = [];
  if (input.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (!isValidRecipeId(input.id)) errors.push("id must match ^[a-z0-9][a-z0-9-]{0,63}$");
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length < 1 || name.length > 48) errors.push("name must be a string with length 1..48");

  let description: string | undefined;
  if (input.description !== undefined) {
    if (typeof input.description !== "string" || input.description.length > 200) {
      errors.push("description must be a string with length 0..200");
    } else {
      description = input.description;
    }
  }
  if (input.builtin !== undefined && typeof input.builtin !== "boolean") {
    errors.push("builtin must be a boolean when provided");
  }
  if (input.layers !== undefined && !isRecord(input.layers)) {
    errors.push("layers must be an object");
  }
  const studio = normalizeStudioExtension(input.studio);
  if (!studio) errors.push("studio payload must be an object");
  if (errors.length > 0 || !studio) return { ok: false, errors };

  return {
    ok: true,
    data: {
      schemaVersion: 1,
      id: input.id as string,
      name,
      ...(description !== undefined ? { description } : {}),
      ...(input.builtin !== undefined ? { builtin: input.builtin as boolean } : {}),
      layers: isRecord(input.layers) ? input.layers : {},
      studio,
    },
  };
}

export function normalizeRecipe(
  partial: Partial<EffectRecipe>,
  fallback: EffectRecipe = DEFAULT_RECIPE,
): EffectRecipe {
  const p = isRecord(partial) ? partial : {};
  const rawId = typeof p.id === "string" ? p.id.trim().toLowerCase() : "";
  const id = isValidRecipeId(rawId) ? rawId : fallback.id;
  const rawName = typeof p.name === "string" ? p.name.trim().slice(0, 48) : "";
  const name = rawName.length > 0 ? rawName : fallback.name;
  const rawDesc = typeof p.description === "string" ? p.description.slice(0, 200) : fallback.description;
  const studio = normalizeStudioExtension(p.studio) ?? { ...fallback.studio };
  return {
    schemaVersion: 1,
    id,
    name,
    ...(rawDesc !== undefined ? { description: rawDesc } : {}),
    ...(typeof p.builtin === "boolean" ? { builtin: p.builtin } : {}),
    layers: isRecord(p.layers) ? p.layers : {},
    studio,
  };
}

export function validateSettings(input: unknown): AppSettings {
  if (!isRecord(input)) return { ...DEFAULT_APP_SETTINGS };
  const activeRecipeId = isValidRecipeId(input.activeRecipeId) ? input.activeRecipeId : DEFAULT_APP_SETTINGS.activeRecipeId;
  const toggleHotkey = typeof input.toggleHotkey === "string" && input.toggleHotkey.trim()
    ? input.toggleHotkey.trim()
    : DEFAULT_APP_SETTINGS.toggleHotkey;
  const language = input.language === "en" || input.language === "zh-CN"
    ? input.language
    : (DEFAULT_APP_SETTINGS.language ?? "zh-CN");
  const uiTheme = normalizeThemeId(input.uiTheme);
  const display = normalizeDisplaySettings(input);

  return {
    schemaVersion: 1,
    activeRecipeId,
    paused: safeBool(input.paused, DEFAULT_APP_SETTINGS.paused),
    toggleHotkey,
    autoStart: safeBool(input.autoStart, DEFAULT_APP_SETTINGS.autoStart),
    pauseOnFullscreen: safeBool(input.pauseOnFullscreen, DEFAULT_APP_SETTINGS.pauseOnFullscreen),
    hideSystemCursor: safeBool(input.hideSystemCursor, DEFAULT_APP_SETTINGS.hideSystemCursor ?? false),
    staticNativeCursor: safeBool(input.staticNativeCursor, DEFAULT_APP_SETTINGS.staticNativeCursor ?? false),
    desktopSpecialOnly: safeBool(input.desktopSpecialOnly, DEFAULT_APP_SETTINGS.desktopSpecialOnly ?? true),
    officeFocusShield: safeBool(input.officeFocusShield, DEFAULT_APP_SETTINGS.officeFocusShield ?? true),
    muteSounds: safeBool(input.muteSounds, DEFAULT_APP_SETTINGS.muteSounds ?? false),
    ...display,
    language,
    uiTheme,
    vaultLoadout: normalizeVaultLoadout(input.vaultLoadout),
    customBundles: normalizeCustomBundles(input.customBundles),
  };
}
