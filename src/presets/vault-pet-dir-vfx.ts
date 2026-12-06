import type { PetDotKind } from "../engine/layers/studio-pets-fx";

export interface PetDirVfxProfile {
  horiz: PetDotKind;
  up: PetDotKind;
  down: PetDotKind;
  idle: PetDotKind;
  c1: string;
  c2: string;
}

const DEFAULT_DIR_VFX: PetDirVfxProfile = {
  horiz: "paw",
  up: "ring",
  down: "dust",
  idle: "heart",
  c1: "#f472b6",
  c2: "#38bdf8",
};

const DIR_VFX_MAP: Record<string, PetDirVfxProfile> = {
  "p-calico-cat": { horiz: "paw", up: "star", down: "dust", idle: "heart", c1: "#f472b6", c2: "#fb923c" },
  "p-black-cat": { horiz: "rune", up: "star", down: "star", idle: "rune", c1: "#c084fc", c2: "#fde047" },
  "p-orange-cat": { horiz: "paw", up: "dust", down: "dust", idle: "steam", c1: "#fb923c", c2: "#cbd5e1" },
  "p-ragdoll-cat": { horiz: "star", up: "feather", down: "chute", idle: "heart", c1: "#bae6fd", c2: "#ffffff" },
  "p-cow-cat": { horiz: "paw", up: "spark", down: "dust", idle: "star", c1: "#22c55e", c2: "#ffffff" },
  "p-siamese-cat": { horiz: "wind", up: "wind", down: "cone", idle: "steam", c1: "#f59e0b", c2: "#fde68a" },
  "p-british-cat": { horiz: "dust", up: "dust", down: "dust", idle: "zzz", c1: "#94a3b8", c2: "#e0f2fe" },
  "p-shiba": { horiz: "paw", up: "dust", down: "dust", idle: "heart", c1: "#f59e0b", c2: "#fbcfe8" },
  "p-bunny": { horiz: "petal", up: "dust", down: "chute", idle: "heart", c1: "#f97316", c2: "#f472b6" },
  "p-panda": { horiz: "bamboo", up: "dust", down: "dust", idle: "bamboo", c1: "#22c55e", c2: "#86efac" },
  "p-nine-fox": { horiz: "flame", up: "rune", down: "flame", idle: "flame", c1: "#f97316", c2: "#f43f5e" },
  "p-panda-hero": { horiz: "slash", up: "wind", down: "chute", idle: "bamboo", c1: "#ef4444", c2: "#22c55e" },
  "p-maid": { horiz: "heart", up: "ring", down: "chute", idle: "steam", c1: "#f472b6", c2: "#e0f2fe" },
  "p-witch": { horiz: "star", up: "rune", down: "cone", idle: "star", c1: "#fde047", c2: "#a855f7" },
  "p-neko": { horiz: "paw", up: "note", down: "slash", idle: "heart", c1: "#f472b6", c2: "#38bdf8" },
  "p-idol": { horiz: "note", up: "ring", down: "star", idle: "note", c1: "#ec4899", c2: "#fde047" },
  "p-sailor": { horiz: "petal", up: "wind", down: "chute", idle: "petal", c1: "#fbcfe8", c2: "#38bdf8" },
  "p-goth": { horiz: "petal", up: "rune", down: "chute", idle: "petal", c1: "#f43f5e", c2: "#c084fc" },
  "p-beargirl": { horiz: "star", up: "dust", down: "dust", idle: "zzz", c1: "#fde047", c2: "#bae6fd" },
  "p-cheer": { horiz: "spark", up: "ring", down: "spark", idle: "spark", c1: "#fde047", c2: "#ef4444" },
  "p-fairy-girl": { horiz: "bamboo", up: "rune", down: "petal", idle: "petal", c1: "#34d399", c2: "#f472b6" },
  "p-knight": { horiz: "wind", up: "dust", down: "cone", idle: "spark", c1: "#e2e8f0", c2: "#ef4444" },
  "p-ninja": { horiz: "wind", up: "dust", down: "cone", idle: "bamboo", c1: "#ef4444", c2: "#cbd5e1" },
  "p-astro": { horiz: "flame", up: "flame", down: "water", idle: "star", c1: "#38bdf8", c2: "#fde047" },
  "p-devil": { horiz: "flame", up: "rune", down: "cone", idle: "heart", c1: "#f43f5e", c2: "#a855f7" },
  "p-angel": { horiz: "feather", up: "ring", down: "chute", idle: "rune", c1: "#ffffff", c2: "#fde047" },
  "p-skater": { horiz: "spark", up: "ring", down: "wind", idle: "spark", c1: "#22d3ee", c2: "#f472b6" },
  "p-swords": { horiz: "slash", up: "rune", down: "cone", idle: "star", c1: "#38bdf8", c2: "#34d399" },
  "p-wealth": { horiz: "coin", up: "coin", down: "coin", idle: "coin", c1: "#fde047", c2: "#ef4444" },
  "p-lion-kid": { horiz: "spark", up: "ring", down: "dust", idle: "spark", c1: "#ef4444", c2: "#fde047" },
  "p-slime": { horiz: "water", up: "water", down: "dust", idle: "water", c1: "#38bdf8", c2: "#e0f2fe" },
  "p-ghost": { horiz: "star", up: "rune", down: "chute", idle: "star", c1: "#38bdf8", c2: "#a855f7" },
  "p-capybara": { horiz: "water", up: "water", down: "dust", idle: "steam", c1: "#f97316", c2: "#bae6fd" },
  "p-corgi": { horiz: "heart", up: "dust", down: "dust", idle: "heart", c1: "#f472b6", c2: "#f59e0b" },
  "p-dragon-kid": { horiz: "flame", up: "flame", down: "flame", idle: "spark", c1: "#fb923c", c2: "#fde047" },
  "p-penguin": { horiz: "star", up: "feather", down: "chute", idle: "star", c1: "#bae6fd", c2: "#38bdf8" },
  "p-frog": { horiz: "water", up: "ring", down: "chute", idle: "water", c1: "#22c55e", c2: "#38bdf8" },
  "p-alpaca": { horiz: "dust", up: "dust", down: "chute", idle: "heart", c1: "#fff1f2", c2: "#f472b6" },
  "p-mecha-bot": { horiz: "flame", up: "flame", down: "ring", idle: "rune", c1: "#22d3ee", c2: "#fde047" },
  "p-melon-shiba": { horiz: "spark", up: "dust", down: "dust", idle: "steam", c1: "#fbbf24", c2: "#fde68a" },
};

export function getPetDirVfx(id: string): PetDirVfxProfile {
  return DIR_VFX_MAP[id] ?? DEFAULT_DIR_VFX;
}
