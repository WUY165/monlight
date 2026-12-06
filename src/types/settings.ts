import type { PresetBundle } from "../presets/vault-bundles";

export type AppLanguage = "zh-CN" | "en";
export type UiThemeId = "aurora" | "starfield" | "pearl" | "prismwhite";

export interface VaultLoadout {
  static: string[];
  dynamic: string[];
  pet: string[];
  trails: string[];
  hits: string[];
  special: string[];
}

export const MAX_LOADOUT_SLOTS = 10;

export const DEFAULT_VAULT_LOADOUT: VaultLoadout = {
  static: ["bamboo-twig", "ink-brush", "spring-couplet", "cyber-lantern", "jade-sword", "cyber-katana", "bolt-blade", "eclipse-ring", "crescent-wand", "sakura-branch"],
  dynamic: ["d-ink-carp", "d-dragon", "d-plasma-orb", "d-mecha", "d-fairy", "d-crystal-butterfly", "d-maid", "d-snow-sprite", "d-firefly", "d-paper-boat"],
  pet: ["p-calico-cat", "p-shiba", "p-black-cat", "p-maid", "p-orange-cat", "p-ninja", "p-ragdoll-cat", "p-nine-fox", "p-slime", "p-panda"],
  trails: ["t-ink-wash", "t-bamboo-leaf", "t-spring-couplet", "t2", "t-cross-laser", "t-meteor-dust", "t-frost-flake", "t-sakura-silk", "t-string-wave", "t-air-wake"],
  hits: ["hit-ripple", "hit-ink-splash", "hit-sakura-gold", "hit-pulse-gear", "hit-woodfish", "hit-electro-arc", "hit-heart-pop", "hit-frost-shatter"],
  special: ["firework-spark", "magnet-vortex", "blackhole-disk", "bubble-pop", "blade-slash", "cat-mouse", "mecha-funnels", "cursor-bumper", "stealth-invisible"],
};

export interface AppSettings {
  schemaVersion: 1;
  activeRecipeId: string;
  paused: boolean;
  toggleHotkey: string;
  autoStart: boolean;
  pauseOnFullscreen: boolean;
  hideSystemCursor?: boolean;
  staticNativeCursor?: boolean;
  desktopSpecialOnly?: boolean;
  officeFocusShield?: boolean;
  muteSounds?: boolean;
  effectScale?: number;
  effectOpacity?: number;
  showHotspotPinpoint?: boolean;
  language?: AppLanguage;
  uiTheme?: UiThemeId;
  vaultLoadout?: VaultLoadout;
  customBundles?: PresetBundle[];
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  schemaVersion: 1,
  activeRecipeId: "bundle-cosmos",
  paused: false,
  toggleHotkey: "Ctrl+Alt+M",
  autoStart: false,
  pauseOnFullscreen: true,
  hideSystemCursor: false,
  staticNativeCursor: false,
  desktopSpecialOnly: true,
  officeFocusShield: true,
  muteSounds: false,
  effectScale: 1,
  effectOpacity: 1,
  showHotspotPinpoint: false,
  language: "zh-CN",
  uiTheme: "aurora",
  vaultLoadout: {
    static: [...DEFAULT_VAULT_LOADOUT.static],
    dynamic: [...DEFAULT_VAULT_LOADOUT.dynamic],
    pet: [...DEFAULT_VAULT_LOADOUT.pet],
    trails: [...DEFAULT_VAULT_LOADOUT.trails],
    hits: [...DEFAULT_VAULT_LOADOUT.hits],
    special: [...DEFAULT_VAULT_LOADOUT.special],
  },
  customBundles: [],
};
