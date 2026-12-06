export const APP_VERSION = "1.0.0";

export type StudioMode = "static" | "dynamic" | "pet" | "special";
export type StudioTheme = "guofeng" | "electric" | "cosmos" | "frost" | "hanami" | "sylvan";
export type SpecialMotion = "dynamic" | "static";
export type SoundVoiceId = "auto" | "woodfish" | "water" | "switch" | "bamboo" | "chime" | "bubble" | "zap" | "jingle" | "merry" | "silent" | "none";
export type XmasSnowLevel = 0 | 1 | 2 | 3;
export type XmasWallpaperId = "inherit" | "deep" | "bokeh" | "void";

export interface StudioRecipeExtension {
  mode: StudioMode;
  staticId: string;
  dynamicId: string;
  petId?: string;
  petTrailStyle?: "paws" | "sparkles" | "none";
  petClickReaction?: boolean;
  petScale?: number;
  trailId: string;
  specialId: string;
  colorVariantIdx: number;
  specialCount: number;
  specialRefreshMinutes: number;
  specialMotion: SpecialMotion;
  constellationId?: string;
  hitEffectId?: string;
  holdChargeEnabled?: boolean;
  wheelTrailEnabled?: boolean;
  soundVoice?: SoundVoiceId;
  soundVolume?: number;
  headScale?: number;
  trailScale?: number;
  trailLength?: number;
  hitScale?: number;
  xmasSnowLevel?: XmasSnowLevel;
  xmasWallpaper?: XmasWallpaperId;
}

export const DEFAULT_STUDIO_EXT: StudioRecipeExtension = {
  mode: "static",
  staticId: "bamboo-twig",
  dynamicId: "d-ink-carp",
  petId: "p-calico-cat",
  petTrailStyle: "paws",
  petClickReaction: true,
  petScale: 1,
  trailId: "t-bamboo-leaf",
  specialId: "firework-spark",
  colorVariantIdx: 0,
  specialCount: 6,
  specialRefreshMinutes: 15,
  specialMotion: "dynamic",
  constellationId: "scorpio",
  hitEffectId: "hit-ripple",
  holdChargeEnabled: true,
  wheelTrailEnabled: true,
  soundVoice: "auto",
  soundVolume: 0.3,
  headScale: 1,
  trailScale: 1,
  trailLength: 1,
  hitScale: 1,
  xmasSnowLevel: 0,
  xmasWallpaper: "deep",
};
