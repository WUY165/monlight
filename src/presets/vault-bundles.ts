import type { EffectRecipe } from "../types/recipe";
import { findVaultEntry, getCatalogByCategory } from "./vault-catalog";
import type { SoundVoiceId, StudioMode, StudioRecipeExtension, StudioTheme } from "./vault-types";

export interface PresetBundle {
  id: string;
  nameZh: string;
  nameEn: string;
  theme: StudioTheme;
  accent: string;
  glowDark: string;
  glowLight: string;
  suggestedPolarity: "light" | "dark";
  studio: StudioRecipeExtension;
  isCustom?: boolean;
}

export const BUILTIN_BUNDLES: readonly PresetBundle[] = [
  {
    id: "bundle-fu", nameZh: "岁岁添福", nameEn: "Lucky Fu", theme: "guofeng", accent: "#ef4444",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(239,68,68,0.28), transparent 66%), linear-gradient(135deg,#1f1020,#17132b)",
    glowLight: "linear-gradient(135deg,#fff1f2 0%, #fef3c7 100%)", suggestedPolarity: "light",
    studio: { mode: "static", staticId: "spring-couplet", dynamicId: "d-ink-carp", trailId: "t-spring-couplet", specialId: "firework-spark", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-woodfish", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "woodfish", soundVolume: 0.32 },
  },
  {
    id: "bundle-bamboo", nameZh: "剑影翠竹", nameEn: "Jade Blade", theme: "guofeng", accent: "#10b981",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(16,185,129,0.26), transparent 66%), linear-gradient(135deg,#0c1e22,#0f172a)",
    glowLight: "linear-gradient(135deg,#ecfdf5 0%, #cffafe 100%)", suggestedPolarity: "light",
    studio: { mode: "static", staticId: "jade-sword", dynamicId: "d-ink-carp", trailId: "t-bamboo-leaf", specialId: "blade-slash", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-sword-slash", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "bamboo", soundVolume: 0.3 },
  },
  {
    id: "bundle-phoenix", nameZh: "赤凰涅槃", nameEn: "Flame Phoenix", theme: "guofeng", accent: "#f97316",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(249,115,22,0.3), transparent 66%), linear-gradient(135deg,#27120c,#150f1d)",
    glowLight: "linear-gradient(135deg,#fff7ed 0%, #fee2e2 100%)", suggestedPolarity: "dark",
    studio: { mode: "dynamic", staticId: "spring-couplet", dynamicId: "d-plume-phoenix", trailId: "t-phoenix-ribbon", specialId: "firework-spark", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-phoenix-flare", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "bamboo", soundVolume: 0.3 },
  },
  {
    id: "bundle-volt", nameZh: "霓虹赛博斩", nameEn: "Cyber Katana", theme: "electric", accent: "#22d3ee",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(34,211,238,0.28), transparent 66%), linear-gradient(135deg,#0b1730,#090d1e)",
    glowLight: "linear-gradient(135deg,#ecfeff 0%, #fef9c3 100%)", suggestedPolarity: "dark",
    studio: { mode: "static", staticId: "cyber-katana", dynamicId: "d-plasma-orb", trailId: "t-cross-laser", specialId: "cursor-bumper", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-electro-arc", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "zap", soundVolume: 0.28 },
  },
  {
    id: "bundle-mecha", nameZh: "四维机甲魂", nameEn: "4D Mecha", theme: "electric", accent: "#8b5cf6",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(139,92,246,0.28), transparent 66%), linear-gradient(135deg,#13142e,#0a1024)",
    glowLight: "linear-gradient(135deg,#f5f3ff 0%, #e0f2fe 100%)", suggestedPolarity: "dark",
    studio: { mode: "dynamic", staticId: "mech-cursor", dynamicId: "d-cyber-cube", trailId: "t-cyber-matrix", specialId: "mecha-funnels", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-pulse-gear", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "switch", soundVolume: 0.3 },
  },
  {
    id: "bundle-sakura", nameZh: "绯樱舞蝶", nameEn: "Sakura Whirl", theme: "hanami", accent: "#ec4899",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(236,72,153,0.28), transparent 66%), linear-gradient(135deg,#24102c,#140c24)",
    glowLight: "linear-gradient(135deg,#fdf2f8 0%, #fef3c7 100%)", suggestedPolarity: "light",
    studio: { mode: "dynamic", staticId: "sakura-branch", dynamicId: "d-sakura-whirl", trailId: "t-sakura-silk", specialId: "flower-bloom", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-sakura-gold", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "chime", soundVolume: 0.28 },
  },
  {
    id: "bundle-cosmos", nameZh: "浑仪超新星", nameEn: "Lunar Nova", theme: "cosmos", accent: "#a855f7",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(168,85,247,0.3), transparent 66%), linear-gradient(135deg,#191036,#070b1c)",
    glowLight: "linear-gradient(135deg,#faf5ff 0%, #e0e7ff 100%)", suggestedPolarity: "dark",
    studio: { mode: "dynamic", staticId: "astral-compass", dynamicId: "d-moon-eclipse", trailId: "t-meteor-dust", specialId: "constellation", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", constellationId: "scorpio", hitEffectId: "hit-supernova", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "chime", soundVolume: 0.3 },
  },
  {
    id: "bundle-frost", nameZh: "极光破浪帆", nameEn: "Surfing Frost", theme: "frost", accent: "#38bdf8",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(56,189,248,0.26), transparent 66%), linear-gradient(135deg,#0b1f3a,#070e20)",
    glowLight: "linear-gradient(135deg,#e0f2fe 0%, #fae8ff 100%)", suggestedPolarity: "light",
    studio: { mode: "dynamic", staticId: "frost-crystal", dynamicId: "d-paper-boat", trailId: "t-air-wake", specialId: "koi-pond", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-frost-shatter", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "water", soundVolume: 0.3 },
  },
  {
    id: "bundle-pet-cat", nameZh: "甜心萌猫喵", nameEn: "Calico Mascot", theme: "hanami", accent: "#fb923c",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(251,146,60,0.28), transparent 66%), linear-gradient(135deg,#251624,#121329)",
    glowLight: "linear-gradient(135deg,#fff7ed 0%, #fdf2f8 100%)", suggestedPolarity: "light",
    studio: { mode: "pet", staticId: "cat-paw-ptr", dynamicId: "d-fairy", petId: "p-calico-cat", petTrailStyle: "paws", petClickReaction: true, petScale: 1.05, trailId: "t-sakura-silk", specialId: "cat-mouse", colorVariantIdx: 0, specialCount: 6, specialRefreshMinutes: 15, specialMotion: "dynamic", hitEffectId: "hit-paw-stamp", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "bubble", soundVolume: 0.3 },
  },
  {
    id: "bundle-sp-star", nameZh: "十二星图奇境", nameEn: "Zodiac Crest", theme: "cosmos", accent: "#fde047",
    glowDark: "radial-gradient(circle at 75% 50%, rgba(253,224,71,0.26), transparent 66%), linear-gradient(135deg,#181234,#050816)",
    glowLight: "linear-gradient(135deg,#fefce8 0%, #ede9fe 100%)", suggestedPolarity: "dark",
    studio: { mode: "special", staticId: "crescent-wand", dynamicId: "d-galaxy-spiral", trailId: "t-nebula-dust", specialId: "constellation", colorVariantIdx: 0, specialCount: 10, specialRefreshMinutes: 15, specialMotion: "dynamic", constellationId: "scorpio", hitEffectId: "hit-rune-stamp", holdChargeEnabled: true, wheelTrailEnabled: true, soundVoice: "chime", soundVolume: 0.3 },
  },
];

const THEME_VOICES: Record<StudioTheme, SoundVoiceId> = {
  guofeng: "bamboo", electric: "zap", cosmos: "chime", frost: "water", hanami: "chime", sylvan: "bubble",
};

export function rollCohesiveBundle(cur: StudioRecipeExtension): PresetBundle {
  const themes: StudioTheme[] = ["guofeng", "electric", "cosmos", "frost", "hanami", "sylvan"];
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]!;
  const th = pick(themes);
  const byTh = (cat: "static" | "dynamic" | "pet" | "trails" | "hits") => {
    const list = getCatalogByCategory(cat).filter((x) => x.theme === th);
    return list.length > 0 ? list : getCatalogByCategory(cat);
  };
  const spList = getCatalogByCategory("special").filter((x) => x.id !== "stealth-invisible" && x.id !== "cursor-bumper");
  const modeRoll = Math.random();
  const mode: StudioMode = modeRoll < 0.34 ? "static" : modeRoll < 0.72 ? "dynamic" : modeRoll < 0.88 ? "pet" : "special";
  const st = pick(byTh("static"));
  const dy = pick(byTh("dynamic"));
  const pt = pick(byTh("pet"));
  const sp = pick(spList);
  const tr = pick(byTh("trails"));
  const ht = pick(byTh("hits"));
  const headEntry = mode === "dynamic" ? dy : mode === "pet" ? pt : mode === "special" ? sp : st;
  return {
    id: `blind-${Date.now()}`,
    nameZh: `🎲 盲盒 · ${headEntry.shortZh}`,
    nameEn: `🎲 Roll · ${headEntry.shortEn}`,
    theme: th,
    accent: headEntry.palettes[0],
    glowDark: BUILTIN_BUNDLES.find((b) => b.theme === th)?.glowDark ?? BUILTIN_BUNDLES[0]!.glowDark,
    glowLight: BUILTIN_BUNDLES.find((b) => b.theme === th)?.glowLight ?? BUILTIN_BUNDLES[0]!.glowLight,
    suggestedPolarity: th === "hanami" || th === "guofeng" || th === "frost" ? "light" : "dark",
    studio: {
      ...cur,
      mode,
      staticId: st.id,
      dynamicId: dy.id,
      petId: pt.id,
      specialId: sp.id,
      trailId: tr.id,
      hitEffectId: ht.id,
      soundVoice: THEME_VOICES[th],
      colorVariantIdx: Math.floor(Math.random() * 4),
    },
  };
}

export function bundleHeadId(s: StudioRecipeExtension): string {
  return s.mode === "dynamic" ? s.dynamicId : s.mode === "pet" ? (s.petId ?? "p-calico-cat") : s.mode === "special" ? s.specialId : s.staticId;
}

export function describeBundleParts(s: StudioRecipeExtension, isEn: boolean): string {
  const head = findVaultEntry(bundleHeadId(s));
  const headTxt = head ? (isEn ? head.shortEn : head.shortZh) : bundleHeadId(s);
  if (s.mode === "pet") {
    const petSub = (s.petTrailStyle ?? "paws") === "sparkles" ? (isEn ? "Star Sparkles" : "星辉爪印") : (isEn ? "Paw Prints" : "萌爪脚印");
    const hit = (s.hitEffectId ?? "hit-ripple") === "none" ? null : findVaultEntry(s.hitEffectId ?? "hit-ripple");
    return [headTxt, petSub, hit ? (isEn ? hit.shortEn : hit.shortZh) : (isEn ? "Cute Hop" : "萌宠互动")].join(" · ");
  }
  const trail = s.trailId === "none" ? null : findVaultEntry(s.trailId);
  const hit = (s.hitEffectId ?? "hit-ripple") === "none" ? null : findVaultEntry(s.hitEffectId ?? "hit-ripple");
  return [
    headTxt,
    trail ? (isEn ? trail.shortEn : trail.shortZh) : (isEn ? "No Trail" : "无尾羽"),
    hit ? (isEn ? hit.shortEn : hit.shortZh) : (isEn ? "No Hit" : "无点击"),
  ].join(" · ");
}

export function bundleToRecipe(b: PresetBundle): EffectRecipe {
  return {
    schemaVersion: 1,
    id: b.id,
    name: b.nameZh,
    description: `${b.nameEn} · ${describeBundleParts(b.studio, true)}`,
    builtin: true,
    layers: {},
    studio: { ...b.studio },
  };
}

export const BUILTIN_RECIPES: readonly EffectRecipe[] = BUILTIN_BUNDLES.map(bundleToRecipe);
const BUILTIN_MAP = new Map<string, EffectRecipe>(BUILTIN_RECIPES.map((r) => [r.id, r]));

export function getBuiltinRecipeById(id: string): EffectRecipe | undefined {
  return BUILTIN_MAP.get(id);
}

export function getDefaultBuiltinRecipe(): EffectRecipe {
  return BUILTIN_MAP.get("bundle-cosmos") ?? BUILTIN_RECIPES[0]!;
}
