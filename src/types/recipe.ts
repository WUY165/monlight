import { DEFAULT_STUDIO_EXT, type StudioRecipeExtension } from "../presets/vault-types";

export const BUILTIN_RECIPE_IDS = [
  "bundle-fu",
  "bundle-bamboo",
  "bundle-phoenix",
  "bundle-volt",
  "bundle-mecha",
  "bundle-sakura",
  "bundle-cosmos",
  "bundle-frost",
  "bundle-pet-cat",
  "bundle-sp-star",
] as const;

export type BuiltinRecipeId = (typeof BUILTIN_RECIPE_IDS)[number];

export function isBuiltinRecipeId(id: string): id is BuiltinRecipeId {
  return (BUILTIN_RECIPE_IDS as readonly string[]).includes(id);
}

export interface EffectRecipe {
  schemaVersion: 1;
  id: string;
  name: string;
  description?: string;
  builtin?: boolean;
  layers: Record<string, unknown>;
  studio: StudioRecipeExtension;
}

export const DEFAULT_RECIPE: EffectRecipe = {
  schemaVersion: 1,
  id: "bundle-cosmos",
  name: "浑仪超新星",
  description: "Lunar Nova · Astral Compass + Moon Eclipse + Meteor Dust",
  builtin: true,
  layers: {},
  studio: {
    ...DEFAULT_STUDIO_EXT,
    mode: "dynamic",
    staticId: "astral-compass",
    dynamicId: "d-moon-eclipse",
    trailId: "t-meteor-dust",
    specialId: "constellation",
    constellationId: "scorpio",
    hitEffectId: "hit-supernova",
    soundVoice: "chime",
    soundVolume: 0.3,
  },
};
