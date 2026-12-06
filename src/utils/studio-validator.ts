import { BUILTIN_BUNDLES, type PresetBundle } from "../presets/vault-bundles";
import {
  DEFAULT_STUDIO_EXT,
  type SoundVoiceId,
  type SpecialMotion,
  type StudioMode,
  type StudioRecipeExtension,
  type StudioTheme,
  type XmasSnowLevel,
  type XmasWallpaperId,
} from "../presets/vault-types";
import { DEFAULT_VAULT_LOADOUT, MAX_LOADOUT_SLOTS, type UiThemeId, type VaultLoadout } from "../types/settings";
import { clamp } from "./math";

const SOUND_VOICES: readonly SoundVoiceId[] = ["auto", "woodfish", "water", "switch", "bamboo", "chime", "bubble", "zap", "jingle", "merry", "silent", "none"];
const XMAS_WALLPAPERS: readonly XmasWallpaperId[] = ["inherit", "deep", "bokeh", "void"];
const UI_THEME_IDS: readonly UiThemeId[] = ["aurora", "starfield", "pearl", "prismwhite"];
const VALID_THEMES: readonly StudioTheme[] = ["guofeng", "electric", "cosmos", "frost", "hanami", "sylvan"];

function isRec(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function normalizeThemeId(raw: unknown): UiThemeId {
  if (raw === "light") return "pearl";
  return UI_THEME_IDS.includes(raw as UiThemeId) ? (raw as UiThemeId) : "aurora";
}

export function normalizeDisplaySettings(raw: Record<string, unknown>) {
  const effectScale = typeof raw.effectScale === "number" && Number.isFinite(raw.effectScale)
    ? Math.round(clamp(raw.effectScale, 0.5, 2.0) * 100) / 100
    : 1;
  const effectOpacity = typeof raw.effectOpacity === "number" && Number.isFinite(raw.effectOpacity)
    ? Math.round(clamp(raw.effectOpacity, 0.2, 1) * 100) / 100
    : 1;
  const showHotspotPinpoint = typeof raw.showHotspotPinpoint === "boolean" ? raw.showHotspotPinpoint : false;
  return { effectScale, effectOpacity, showHotspotPinpoint };
}

export function normalizeStudioExtension(raw: unknown): StudioRecipeExtension | undefined {
  if (!isRec(raw)) return undefined;
  const mode: StudioMode = raw.mode === "dynamic" || raw.mode === "pet" || raw.mode === "special" ? raw.mode : "static";
  const motion: SpecialMotion = raw.specialMotion === "static" ? "static" : "dynamic";
  const rawSpecial = typeof raw.specialId === "string" && raw.specialId.trim() ? raw.specialId.trim() : DEFAULT_STUDIO_EXT.specialId;
  const specialId = rawSpecial === "pinball" ? "cursor-bumper" : rawSpecial === "dandelion" ? "flower-bloom" : rawSpecial;
  return {
    mode,
    staticId: typeof raw.staticId === "string" && raw.staticId.trim() ? raw.staticId.trim() : DEFAULT_STUDIO_EXT.staticId,
    dynamicId: typeof raw.dynamicId === "string" && raw.dynamicId.trim() ? raw.dynamicId.trim() : DEFAULT_STUDIO_EXT.dynamicId,
    petId: typeof raw.petId === "string" && raw.petId.trim() ? raw.petId.trim() : DEFAULT_STUDIO_EXT.petId,
    petTrailStyle: raw.petTrailStyle === "sparkles" || raw.petTrailStyle === "none" ? raw.petTrailStyle : "paws",
    petClickReaction: typeof raw.petClickReaction === "boolean" ? raw.petClickReaction : true,
    petScale: typeof raw.petScale === "number" && Number.isFinite(raw.petScale) ? clamp(raw.petScale, 0.75, 1.4) : 1,
    trailId: typeof raw.trailId === "string" && raw.trailId.trim() ? raw.trailId.trim() : DEFAULT_STUDIO_EXT.trailId,
    specialId,
    colorVariantIdx: typeof raw.colorVariantIdx === "number" && Number.isFinite(raw.colorVariantIdx)
      ? Math.round(clamp(raw.colorVariantIdx, 0, 3))
      : 0,
    specialCount: typeof raw.specialCount === "number" && Number.isFinite(raw.specialCount)
      ? Math.round(clamp(raw.specialCount, 1, 20))
      : DEFAULT_STUDIO_EXT.specialCount,
    specialRefreshMinutes: typeof raw.specialRefreshMinutes === "number" && Number.isFinite(raw.specialRefreshMinutes)
      ? Math.round(clamp(raw.specialRefreshMinutes, 1, 480))
      : DEFAULT_STUDIO_EXT.specialRefreshMinutes,
    specialMotion: motion,
    constellationId: typeof raw.constellationId === "string" && raw.constellationId.trim() ? raw.constellationId.trim() : DEFAULT_STUDIO_EXT.constellationId,
    hitEffectId: typeof raw.hitEffectId === "string" && raw.hitEffectId.trim() ? raw.hitEffectId.trim() : DEFAULT_STUDIO_EXT.hitEffectId,
    holdChargeEnabled: typeof raw.holdChargeEnabled === "boolean" ? raw.holdChargeEnabled : true,
    wheelTrailEnabled: typeof raw.wheelTrailEnabled === "boolean" ? raw.wheelTrailEnabled : true,
    soundVoice: SOUND_VOICES.includes(raw.soundVoice as SoundVoiceId) ? (raw.soundVoice as SoundVoiceId) : "auto",
    soundVolume: typeof raw.soundVolume === "number" && Number.isFinite(raw.soundVolume) ? clamp(raw.soundVolume, 0, 1) : 0.3,
    headScale: typeof raw.headScale === "number" && Number.isFinite(raw.headScale) ? Math.round(clamp(raw.headScale, 0.5, 2.0) * 100) / 100 : 1,
    trailScale: typeof raw.trailScale === "number" && Number.isFinite(raw.trailScale) ? Math.round(clamp(raw.trailScale, 0.4, 2.0) * 100) / 100 : 1,
    trailLength: typeof raw.trailLength === "number" && Number.isFinite(raw.trailLength) ? Math.round(clamp(raw.trailLength, 0.5, 1.8) * 100) / 100 : 1,
    hitScale: typeof raw.hitScale === "number" && Number.isFinite(raw.hitScale) ? Math.round(clamp(raw.hitScale, 0.5, 2.2) * 100) / 100 : 1,
    xmasSnowLevel: typeof raw.xmasSnowLevel === "number" && Number.isFinite(raw.xmasSnowLevel)
      ? (Math.round(clamp(raw.xmasSnowLevel, 0, 3)) as XmasSnowLevel)
      : 0,
    xmasWallpaper: XMAS_WALLPAPERS.includes(raw.xmasWallpaper as XmasWallpaperId) ? (raw.xmasWallpaper as XmasWallpaperId) : "deep",
  };
}

function sanitizeSlotList(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return [...fallback];
  const deduped = Array.from(new Set(raw.filter((x): x is string => typeof x === "string" && x.trim().length > 0)));
  if (deduped.length === 0) return [...fallback];
  return deduped.slice(0, MAX_LOADOUT_SLOTS);
}

export function normalizeVaultLoadout(raw: unknown): VaultLoadout {
  if (!isRec(raw)) {
    return {
      static: [...DEFAULT_VAULT_LOADOUT.static],
      dynamic: [...DEFAULT_VAULT_LOADOUT.dynamic],
      pet: [...DEFAULT_VAULT_LOADOUT.pet],
      trails: [...DEFAULT_VAULT_LOADOUT.trails],
      hits: [...DEFAULT_VAULT_LOADOUT.hits],
      special: [...DEFAULT_VAULT_LOADOUT.special],
    };
  }
  return {
    static: sanitizeSlotList(raw.static, DEFAULT_VAULT_LOADOUT.static),
    dynamic: sanitizeSlotList(raw.dynamic, DEFAULT_VAULT_LOADOUT.dynamic),
    pet: sanitizeSlotList(raw.pet, DEFAULT_VAULT_LOADOUT.pet),
    trails: sanitizeSlotList(raw.trails, DEFAULT_VAULT_LOADOUT.trails),
    hits: sanitizeSlotList(raw.hits, DEFAULT_VAULT_LOADOUT.hits),
    special: sanitizeSlotList(raw.special, DEFAULT_VAULT_LOADOUT.special),
  };
}

export function normalizeCustomBundles(raw: unknown): PresetBundle[] {
  if (!Array.isArray(raw)) return [];
  const out: PresetBundle[] = [];
  for (const item of raw) {
    if (!isRec(item) || typeof item.id !== "string" || !item.id.trim()) continue;
    const studio = normalizeStudioExtension(item.studio);
    if (!studio) continue;
    const theme = VALID_THEMES.includes(item.theme as StudioTheme) ? (item.theme as StudioTheme) : "cosmos";
    const ref = BUILTIN_BUNDLES.find((b) => b.theme === theme) ?? BUILTIN_BUNDLES[0]!;
    out.push({
      id: item.id.trim().slice(0, 64),
      nameZh: typeof item.nameZh === "string" && item.nameZh.trim() ? item.nameZh.trim().slice(0, 24) : "我的搭配",
      nameEn: typeof item.nameEn === "string" && item.nameEn.trim() ? item.nameEn.trim().slice(0, 24) : "My Bundle",
      theme,
      accent: typeof item.accent === "string" ? item.accent : ref.accent,
      glowDark: typeof item.glowDark === "string" ? item.glowDark : ref.glowDark,
      glowLight: typeof item.glowLight === "string" ? item.glowLight : ref.glowLight,
      suggestedPolarity: item.suggestedPolarity === "light" ? "light" : "dark",
      studio,
      isCustom: true,
    });
  }
  return out.slice(0, 24);
}
