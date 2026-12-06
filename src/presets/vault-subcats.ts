import type { VaultTab } from "../ui/studio-vault";
import type { PresetBundle } from "./vault-bundles";

export interface VaultSubCatDef {
  id: string;
  zh: string;
  en: string;
  badgeZh: string;
  badgeEn: string;
}

export const TAB_SUBCATS: Record<Exclude<VaultTab, "custom">, readonly VaultSubCatDef[]> = {
  bundles: [
    { id: "all", zh: "全部套餐", en: "All", badgeZh: "🎁套装", badgeEn: "Mix" },
    { id: "guofeng", zh: "🎋 国风禅意", en: "Ink & Zen", badgeZh: "🎋国风", badgeEn: "Zen" },
    { id: "electric", zh: "⚡ 雷霆机甲", en: "Cyber", badgeZh: "⚡机甲", badgeEn: "Cyber" },
    { id: "cosmos", zh: "🌌 星穹极寒", en: "Cosmos", badgeZh: "🌌星冰", badgeEn: "Space" },
    { id: "hanami", zh: "🌸 浮生花月", en: "Hanami", badgeZh: "🌸花月", badgeEn: "Bloom" },
    { id: "play", zh: "🐾 萌宠奇境", en: "Pet & Play", badgeZh: "🐾互动", badgeEn: "Play" },
    { id: "custom", zh: "⭐ 我的收藏", en: "Saved", badgeZh: "⭐自存", badgeEn: "Saved" },
  ],
  static: [
    { id: "all", zh: "全部静影", en: "All", badgeZh: "静影", badgeEn: "Static" },
    { id: "craft", zh: "🏮 东方器物", en: "Craft", badgeZh: "🏮器物", badgeEn: "Craft" },
    { id: "beam", zh: "⚡ 电磁锋刃", en: "Beam", badgeZh: "⚡锋刃", badgeEn: "Beam" },
    { id: "crystal", zh: "💎 几何星晶", en: "Crystal", badgeZh: "💎星晶", badgeEn: "Gem" },
    { id: "nature", zh: "🍀 花语森叶", en: "Nature", badgeZh: "🍀自然", badgeEn: "Leaf" },
  ],
  dynamic: [
    { id: "all", zh: "全部灵动", en: "All", badgeZh: "灵动", badgeEn: "Live" },
    { id: "beast", zh: "🐉 东方灵兽", en: "Beasts", badgeZh: "🐉灵兽", badgeEn: "Beast" },
    { id: "tech", zh: "🛸 机甲星能", en: "Tech", badgeZh: "🛸机甲", badgeEn: "Tech" },
    { id: "sprite", zh: "🧚 萌灵仙姬", en: "Sprites", badgeZh: "🧚仙姬", badgeEn: "Fairy" },
    { id: "aqua", zh: "🌊 霜雪水波", en: "Aqua", badgeZh: "🌊水雪", badgeEn: "Aqua" },
  ],
  pet: [
    { id: "all", zh: "全部萌宠", en: "All", badgeZh: "萌宠", badgeEn: "Pet" },
    { id: "cats", zh: "🐱 喵星猫咪", en: "Cats", badgeZh: "🐱猫咪", badgeEn: "Cat" },
    { id: "animals", zh: "🐾 动物伙伴", en: "Animals", badgeZh: "🐾动物", badgeEn: "Animal" },
    { id: "girls", zh: "🎀 二次元少女", en: "Anime Girls", badgeZh: "🎀少女", badgeEn: "Girl" },
    { id: "fantasy", zh: "⚡ 奇幻酷侠", en: "Heroes", badgeZh: "⚡奇幻", badgeEn: "Hero" },
    { id: "whimsy", zh: "🏮 国风奇想", en: "Guofeng", badgeZh: "🏮奇想", badgeEn: "Whim" },
  ],
  trails: [
    { id: "all", zh: "全部尾羽", en: "All", badgeZh: "尾羽", badgeEn: "Trail" },
    { id: "ink", zh: "🎋 国风墨竹", en: "Sumi", badgeZh: "🎋墨竹", badgeEn: "Ink" },
    { id: "wave", zh: "🌊 水波弦音", en: "Wave", badgeZh: "🌊波弦", badgeEn: "Wave" },
    { id: "laser", zh: "⚡ 激光电弧", en: "Laser", badgeZh: "⚡电弧", badgeEn: "Bolt" },
    { id: "cosmic", zh: "🌌 星轨螺旋", en: "Cosmic", badgeZh: "🌌星轨", badgeEn: "Star" },
    { id: "petal", zh: "🌸 花雪泡泡", en: "Floral", badgeZh: "🌸花雪", badgeEn: "Petal" },
  ],
  hits: [
    { id: "all", zh: "全部打击", en: "All", badgeZh: "打击", badgeEn: "Hit" },
    { id: "inkfx", zh: "🌊 墨韵功德", en: "Ink & Zen", badgeZh: "🌊墨韵", badgeEn: "Zen" },
    { id: "voltfx", zh: "⚡ 电弧脉冲", en: "Volt", badgeZh: "⚡脉冲", badgeEn: "Volt" },
    { id: "bloomfx", zh: "🌸 甜心花雪", en: "Bloom", badgeZh: "🌸花雪", badgeEn: "Sweet" },
    { id: "runefx", zh: "✨ 法阵流萤", en: "Arcane", badgeZh: "✨法阵", badgeEn: "Rune" },
  ],
  special: [
    { id: "all", zh: "全部奇境", en: "All", badgeZh: "奇境", badgeEn: "Play" },
    { id: "visual", zh: "🎆 绚丽视觉", en: "Visual", badgeZh: "🎆视觉", badgeEn: "Visual" },
    { id: "physics", zh: "🧲 物理引力", en: "Physics", badgeZh: "🧲物理", badgeEn: "Phys" },
    { id: "arcade", zh: "🎮 互动玩法", en: "Arcade", badgeZh: "🎮玩法", badgeEn: "Game" },
    { id: "utility", zh: "👻 光标工具", en: "Tools", badgeZh: "👻工具", badgeEn: "Tool" },
  ],
};

const ITEM_SUBCAT_MAP: Record<string, string> = {
  // Static -> craft / beam / crystal / nature
  "bamboo-twig": "craft", "ink-brush": "craft", "spring-couplet": "craft", "cyber-lantern": "craft", "paper-fan": "craft",
  "jade-sword": "craft", "gilded-bell": "craft", "cloud-ruyi": "craft",
  "tesla-coil": "beam", "bolt-blade": "beam", "laser-prism": "beam",
  "cyber-katana": "beam", "aim-reticle": "beam", "mech-cursor": "beam", "pixel-sword": "beam",
  "eclipse-ring": "crystal", "quantum-glass": "crystal", "frost-crystal": "crystal",
  "crescent-wand": "crystal", "astral-compass": "crystal", "crystal-shard": "crystal", "aurora-feather": "crystal",
  "origami": "nature", "clover-dew": "nature",
  "cat-paw-ptr": "nature", "butterfly-pin": "nature", "sakura-branch": "nature", "candy-star": "nature",
  // Dynamic -> beast / tech / sprite / aqua
  "d-ink-carp": "beast", "d-dragon": "beast", "d-phoenix": "beast", "d-plume-phoenix": "beast", "d-crane-flock": "beast", "d-jade-ring": "beast",
  "d-plasma-orb": "tech", "d-mecha": "tech", "d-yinyang": "tech", "d-galaxy-spiral": "tech", "d-crystal-orbit": "tech", "d-moon-eclipse": "tech", "d-arcane-circle": "tech", "d-cyber-cube": "tech", "d-music-wave": "tech",
  "d-fairy": "sprite", "d-crystal-butterfly": "sprite", "d-butterfly-fan": "sprite", "d-maid": "sprite", "d-firefly": "sprite", "d-lotus-lantern": "sprite", "d-sakura-whirl": "sprite", "d-aurora-moth": "sprite",
  "d-snow-sprite": "aqua", "d-jelly": "aqua", "d-paper-boat": "aqua", "d-dandelion-wisp": "aqua", "d-maple-wind": "aqua", "d-manta-ray": "aqua", "d-bubbles-ribbon": "aqua",
  // Pets -> cats / animals / girls / fantasy / whimsy
  "p-calico-cat": "cats", "p-black-cat": "cats", "p-orange-cat": "cats", "p-ragdoll-cat": "cats",
  "p-cow-cat": "cats", "p-siamese-cat": "cats", "p-british-cat": "cats",
  "p-shiba": "animals", "p-bunny": "animals", "p-panda": "animals", "p-nine-fox": "animals",
  "p-capybara": "animals", "p-corgi": "animals", "p-dragon-kid": "animals", "p-penguin": "animals",
  "p-frog": "animals", "p-alpaca": "animals", "p-melon-shiba": "animals",
  "p-maid": "girls", "p-witch": "girls", "p-neko": "girls", "p-idol": "girls", "p-sailor": "girls",
  "p-goth": "girls", "p-beargirl": "girls", "p-cheer": "girls", "p-fairy-girl": "girls",
  "p-knight": "fantasy", "p-ninja": "fantasy", "p-astro": "fantasy", "p-devil": "fantasy", "p-angel": "fantasy", "p-skater": "fantasy", "p-mecha-bot": "fantasy",
  "p-swords": "whimsy", "p-panda-hero": "whimsy", "p-wealth": "whimsy", "p-lion-kid": "whimsy", "p-slime": "whimsy", "p-ghost": "whimsy",
  // Trails -> ink / wave / laser / cosmic / petal
  "t-ink-wash": "ink", "t-bamboo-leaf": "ink", "t-spring-couplet": "ink", "t-gold-foil": "ink", "t-phoenix-ribbon": "ink",
  "t-air-wake": "wave", "t-string-wave": "wave", "t12": "wave", "t-music-score": "wave",
  "t2": "laser", "t-cross-laser": "laser", "t-railgun": "laser", "t16": "laser", "t5": "laser", "t-cyber-matrix": "laser",
  "t-meteor-dust": "cosmic", "t8": "cosmic", "t-nebula-dust": "cosmic",
  "t-sakura-silk": "petal", "t15": "petal", "t-frost-flake": "petal", "t-firefly-moss": "petal", "t-butterfly-trail": "petal",
  // Hits -> inkfx / voltfx / bloomfx / runefx
  "hit-ripple": "inkfx", "hit-ink-splash": "inkfx", "hit-woodfish": "inkfx", "hit-sword-slash": "inkfx",
  "hit-electro-arc": "voltfx", "hit-pulse-gear": "voltfx", "hit-prism-shatter": "voltfx",
  "hit-sakura-gold": "bloomfx", "hit-heart-pop": "bloomfx", "hit-frost-shatter": "bloomfx", "hit-music-pop": "bloomfx", "hit-paw-stamp": "bloomfx",
  "hit-rune-stamp": "runefx", "hit-firefly-burst": "runefx", "hit-supernova": "runefx", "hit-phoenix-flare": "runefx",
  // Special -> visual / physics / arcade / utility
  "firework-spark": "visual", "bubble-pop": "visual", "constellation": "visual", "koi-pond": "visual", "flower-bloom": "visual",
  "magnet-vortex": "physics", "blackhole-disk": "physics", "agar-orb": "physics", "cursor-bumper": "physics", "gravity-sand": "physics",
  "blade-slash": "arcade", "cat-mouse": "arcade", "flock-herd": "arcade", "angler-hook": "arcade", "mecha-funnels": "arcade", "storm-cloud": "arcade", "rhythm-orbs": "arcade",
  "stealth-invisible": "utility",
};

export function getItemSubCat(id: string): string {
  return ITEM_SUBCAT_MAP[id] ?? "all";
}

export function getBundleSubCat(bundle: PresetBundle): string {
  if (bundle.isCustom) return "custom";
  if (bundle.theme === "frost") return "cosmos";
  if (bundle.theme === "sylvan") return "hanami";
  return bundle.theme;
}

export function getSubCatBadge(tab: Exclude<VaultTab, "custom">, itemId: string, isEn: boolean): string {
  const subId = getItemSubCat(itemId);
  const found = TAB_SUBCATS[tab].find((s) => s.id === subId);
  return found ? (isEn ? found.badgeEn : found.badgeZh) : "";
}
