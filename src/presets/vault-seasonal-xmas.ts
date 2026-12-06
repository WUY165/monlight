import type { VaultCatalogEntry } from "./vault-catalog";
import { DEFAULT_STUDIO_EXT, type SoundVoiceId, type StudioRecipeExtension, type XmasWallpaperId } from "./vault-types";

export type SeasonalSubTab = "fx" | "chars" | "games";

export const XMAS_SONGS: readonly { id: SoundVoiceId; zh: string; en: string }[] = [
  { id: "jingle", zh: "🔔 铃儿响叮当", en: "🔔 Jingle Bells" },
  { id: "merry", zh: "🎶 圣诞快乐歌", en: "🎶 Merry Xmas" },
  { id: "silent", zh: "🌙 平安夜", en: "🌙 Silent Night" },
  { id: "none", zh: "🔇 静音", en: "🔇 Mute" },
];

export const XMAS_WALLPAPERS: readonly { id: XmasWallpaperId; zh: string; en: string }[] = [
  { id: "deep", zh: "🌌 极光夜", en: "🌌 Aurora" },
  { id: "bokeh", zh: "🔥 暖冬金", en: "🔥 Bokeh" },
  { id: "void", zh: "🌠 深空", en: "🌠 Space" },
  { id: "inherit", zh: "跟随主题", en: "Theme" },
];

export const XMAS_TREE_PALETTE_NAMES: readonly { zh: string; en: string }[] = [
  { zh: "🎀 樱粉金", en: "🎀 Sakura" },
  { zh: "✨ 香槟金翠", en: "✨ Emerald" },
  { zh: "❄️ 极光蓝白", en: "❄️ Aurora" },
  { zh: "🔥 暖绯金", en: "🔥 Crimson" },
];

export function getChristmasCountdown(now = new Date()): { daysLeft: number; isChristmasDay: boolean; labelZh: string; labelEn: string } {
  const m = now.getMonth();
  const d = now.getDate();
  if (m === 11 && d === 25) {
    return { daysLeft: 0, isChristmasDay: true, labelZh: "🎄 圣诞快乐！", labelEn: "🎄 Merry Xmas!" };
  }
  const year = m === 11 && d > 25 ? now.getFullYear() + 1 : now.getFullYear();
  const target = new Date(year, 11, 25);
  const startOfDay = new Date(now.getFullYear(), m, d);
  const daysLeft = Math.max(0, Math.round((target.getTime() - startOfDay.getTime()) / 86_400_000));
  return {
    daysLeft,
    isChristmasDay: daysLeft === 0,
    labelZh: `🎄 距圣诞 ${daysLeft} 天`,
    labelEn: `🎄 ${daysLeft}d to Xmas`,
  };
}

export const XMAS_EFFECT_HEROES: readonly VaultCatalogEntry[] = [
  { id: "xmas-tree", shortZh: "璀璨圣诞星树", shortEn: "Starlit Tree", descZh: "分层翡翠松针·闪烁彩灯与金色顶星辉光", descEn: "Layered pine tree with twinkling lights & golden star", palettes: ["#10b981", "#ef4444", "#fde047", "#38bdf8"] },
  { id: "xmas-snowglobe", shortZh: "水晶雪景球", shortEn: "Snow Globe", descZh: "通透玻璃球内藏迷你圣诞树与实时旋雪", descEn: "Glass dome with glowing tree & swirling snow", palettes: ["#38bdf8", "#fde047", "#ef4444", "#a855f7"] },
  { id: "xmas-sleigh", shortZh: "驯鹿星光雪橇", shortEn: "Santa Sleigh", descZh: "红金礼橇满载礼物乘星芒漂浮巡航", descEn: "Crimson-gold sleigh gliding with gift sack", palettes: ["#ef4444", "#fde047", "#10b981", "#38bdf8"] },
  { id: "xmas-cane", shortZh: "红白拐杖糖", shortEn: "Candy Cane", descZh: "晶莹薄荷拐杖糖配翠绿冬青叶与红果", descEn: "Glossy peppermint candy cane with holly sprig", palettes: ["#ef4444", "#ffffff", "#10b981", "#fde047"] },
  { id: "xmas-bell", shortZh: "金色圣诞双铃", shortEn: "Jingle Bells", descZh: "双金铃随移动轻晃并饰红丝绒蝴蝶结", descEn: "Swinging golden bells with crimson bow", palettes: ["#fbbf24", "#ef4444", "#38bdf8", "#10b981"] },
  { id: "xmas-wreath", shortZh: "冬青星光花环", shortEn: "Holly Wreath", descZh: "旋转松针花环缀红浆果与暖金星灯", descEn: "Spinning evergreen wreath with berries & lights", palettes: ["#16a34a", "#ef4444", "#fde047", "#f43f5e"] },
];

export const XMAS_CHARACTERS: readonly VaultCatalogEntry[] = [
  { id: "xmas-pet-santa", shortZh: "奔跑圣诞老人", shortEn: "Running Santa", descZh: "红白绒边圣诞帽+雪白长胡须+满袋礼盒奔跑洒星", descEn: "Jolly Santa sprinting with his gift sack", palettes: ["#dc2626", "#fde047", "#10b981", "#38bdf8"] },
  { id: "xmas-pet-reindeer", shortZh: "红鼻四足驯鹿", shortEn: "Rudolph Deer", descZh: "四足奔跑小驯鹿·发光红鼻头与鹿角金铃铛", descEn: "4-legged Rudolph with glowing ruby nose & bells", palettes: ["#d97706", "#ef4444", "#fde047", "#10b981"] },
  { id: "xmas-pet-cat", shortZh: "圣诞帽三花猫", shortEn: "Santa Calico", descZh: "四足奔跑三花萌猫戴绒球圣诞帽与红披风", descEn: "4-legged Calico Cat wearing plush Santa hat", palettes: ["#fb923c", "#dc2626", "#fde047", "#38bdf8"] },
  { id: "xmas-pet-snowman", shortZh: "弹跳小雪人", shortEn: "Bouncy Snowman", descZh: "高礼帽冬青叶+胡萝卜鼻+飘扬红围巾欢快弹跳", descEn: "Cheerful hopping snowman with top hat & scarf", palettes: ["#e0f2fe", "#ef4444", "#f97316", "#fde047"] },
  { id: "xmas-pet-ginger", shortZh: "奔跑姜饼人", shortEn: "Gingerbread", descZh: "焦糖饼干配雪白糖霜波浪花边与彩豆纽扣", descEn: "Iced gingerbread runner with candy buttons", palettes: ["#b45309", "#ef4444", "#10b981", "#fde047"] },
  { id: "xmas-pet-elf", shortZh: "礼物小精灵", shortEn: "Gift Elf", descZh: "绿尖帽金铃铛与精灵耳·手捧发光礼盒轻跃", descEn: "Festive green-hat elf carrying a glowing gift", palettes: ["#10b981", "#ef4444", "#fde047", "#38bdf8"] },
];

export const XMAS_GAMES: readonly VaultCatalogEntry[] = [
  { id: "xmas-play-lights", shortZh: "星沙蝴蝶3D巨树", shortEn: "3D Stardust Tree", descZh: "极细 3D 发光星沙常驻圣诞树·6只星沙蝴蝶环舞·左键3D烟花·滚轮变速", descEn: "Permanent 3D stardust Christmas tree with 6 sparkling butterflies & fireworks", palettes: ["#f472b6", "#10b981", "#38bdf8", "#dc2626"] },
  { id: "xmas-play-sleigh", shortZh: "星沙驯鹿极光巡航", shortEn: "3D Aurora Sleigh", descZh: "真 3D 铰接弧线优雅转身·星沙驯鹿雪橇穿极光集星愿灯并召唤8蝶伴飞", descEn: "3D articulated stardust reindeer sleigh gliding with graceful U-turns & escort butterflies", palettes: ["#f472b6", "#10b981", "#38bdf8", "#dc2626"] },
  { id: "xmas-play-globe", shortZh: "3D水晶球暴风雪", shortEn: "3D Snow Globe", descZh: "摇晃鼠标倾斜 3D 琉璃水晶球掀起千粒钻石暴风雪·点击球内冰晶化蝶", descEn: "Shake cursor to swirl 3D crystal snow-globe blizzard & summon butterflies", palettes: ["#f472b6", "#10b981", "#38bdf8", "#dc2626"] },
  { id: "xmas-play-ribbon", shortZh: "指尖绘星轨八音盒", shortEn: "3D Star Ribbon", descZh: "滑过 3D 冰晶雪花铃奏响八音盒·按住左键空中画发光星轨、松手全线化蝶绽放", descEn: "Chime 3D crystal bells & hold-drag stardust ribbons that bloom into butterflies", palettes: ["#f472b6", "#10b981", "#38bdf8", "#dc2626"] },
  { id: "xmas-play-hologift", shortZh: "3D全息星尘礼盒", shortEn: "3D Holo Gifts", descZh: "旋转 3D 全息星尘礼盒立方体·拆盒召唤星沙蝶群与迷你3D星树·滚轮引力旋涡", descEn: "Unbox rotating 3D holographic stardust gift cubes to summon butterflies & mini trees", palettes: ["#f472b6", "#10b981", "#38bdf8", "#dc2626"] },
  { id: "xmas-play-gifts", shortZh: "接礼盒惊喜大战", shortEn: "Gift Catcher", descZh: "漫天飘落缎带礼盒与皇家金礼盒，鼠标滑过拆箱爆糖果星芒", descEn: "Catch falling Christmas gifts & royal golden gifts", palettes: ["#ef4444", "#fde047", "#10b981", "#f472b6"] },
  { id: "xmas-play-snow", shortZh: "瑞雪堆雪人奇境", shortEn: "Snowman Storm", descZh: "点击轮换冒出 3 款穿搭雪人·滚轮卷起极光冰蓝雪花漩涡", descEn: "Click to pop 3-outfit snowmen & scroll for aurora snow vortex", palettes: ["#38bdf8", "#e0f2fe", "#ef4444", "#fde047"] },
];

export const XMAS_TRAILS: readonly VaultCatalogEntry[] = [
  { id: "t-xmas-snow", shortZh: "漫天飘雪绒", shortEn: "Snowflake Silk", descZh: "冰蓝渐细流光丝带伴旋转六瓣雪花飘散", descEn: "Icy silk ribbon with drifting snowflakes", palettes: ["#38bdf8", "#e0f2fe", "#fde047", "#f472b6"] },
  { id: "t-xmas-lights", shortZh: "圣诞彩灯串", shortEn: "Fairy Bulbs", descZh: "暖金丝线串联红绿金蓝发光圣诞小灯泡", descEn: "Warm wire strung with glowing fairy bulbs", palettes: ["#fde047", "#ef4444", "#10b981", "#38bdf8"] },
  { id: "t-xmas-ribbon", shortZh: "红金礼缎带", shortEn: "Gift Ribbon", descZh: "红金双色渐细礼盒丝带与星屑尾韵", descEn: "Tapered crimson-gold gift ribbon & star dust", palettes: ["#dc2626", "#fbbf24", "#10b981", "#f43f5e"] },
  { id: "t-xmas-holly", shortZh: "冬青松枝雪", shortEn: "Holly & Snow", descZh: "翠绿冬青双叶、绯红浆果与轻雪微尘", descEn: "Evergreen holly leaves, red berries & snow", palettes: ["#16a34a", "#ef4444", "#fde047", "#e0f2fe"] },
];

export const XMAS_HITS: readonly VaultCatalogEntry[] = [
  { id: "hit-xmas-gift", shortZh: "礼盒炸开惊喜", shortEn: "Gift Box Pop", descZh: "点击弹开红金礼盒盖炸出彩带星星与糖果", descEn: "Popping gift box bursting stars & confetti", palettes: ["#ef4444", "#fde047", "#10b981", "#38bdf8"] },
  { id: "hit-xmas-snow", shortZh: "冰晶雪花绽放", shortEn: "Frost Bloom", descZh: "六瓣大雪花旋转绽放配冰蓝辉光闪", descEn: "Spinning crystalline snowflake burst", palettes: ["#38bdf8", "#e0f2fe", "#a855f7", "#fde047"] },
  { id: "hit-xmas-tree", shortZh: "迷你圣诞树冒出", shortEn: "Mini Tree Pop", descZh: "点击处瞬间长出闪亮小圣诞树并迸发金星", descEn: "Miniature lit Christmas tree pops up with stars", palettes: ["#10b981", "#fde047", "#ef4444", "#38bdf8"] },
  { id: "hit-xmas-bell", shortZh: "金铃音波星环", shortEn: "Bell Chime Ring", descZh: "红金双声波光环与跃动圣诞音符星芒", descEn: "Golden chime shockwaves & musical notes", palettes: ["#fbbf24", "#ef4444", "#38bdf8", "#10b981"] },
];

export const ALL_XMAS_ENTRIES: readonly VaultCatalogEntry[] = [
  ...XMAS_EFFECT_HEROES,
  ...XMAS_CHARACTERS,
  ...XMAS_GAMES,
  ...XMAS_TRAILS,
  ...XMAS_HITS,
];

const XMAS_ICONS: Record<string, string> = {
  "xmas-tree": "🎄", "xmas-snowglobe": "🔮", "xmas-sleigh": "🛷", "xmas-cane": "🍬", "xmas-bell": "🔔", "xmas-wreath": "🌿",
  "xmas-pet-santa": "🎅", "xmas-pet-reindeer": "🦌", "xmas-pet-cat": "🐱", "xmas-pet-snowman": "⛄", "xmas-pet-ginger": "🍪", "xmas-pet-elf": "🧝",
  "xmas-play-lights": "🌌", "xmas-play-sleigh": "🦌", "xmas-play-globe": "🔮", "xmas-play-ribbon": "❄️", "xmas-play-hologift": "🎀",
  "xmas-play-gifts": "🎁", "xmas-play-snow": "⛄",
};

export function isXmas3DStardustGame(id?: string): boolean {
  return id === "xmas-play-lights" || id === "xmas-play-sleigh" || id === "xmas-play-globe" || id === "xmas-play-ribbon" || id === "xmas-play-hologift";
}

export function getXmasIcon(id: string): string {
  return XMAS_ICONS[id] ?? "🎄";
}

export function isXmasId(id?: string): boolean {
  return Boolean(id && (id.startsWith("xmas-") || id.startsWith("t-xmas-") || id.startsWith("hit-xmas-")));
}

export function isSeasonalXmasStudio(studio: StudioRecipeExtension): boolean {
  if (studio.mode === "dynamic") return isXmasId(studio.dynamicId);
  if (studio.mode === "pet") return isXmasId(studio.petId);
  if (studio.mode === "special") return isXmasId(studio.specialId);
  return isXmasId(studio.staticId);
}

export function patchStudioForSeasonalTab(cur: StudioRecipeExtension, sub: SeasonalSubTab): StudioRecipeExtension {
  const baseTrail = isXmasId(cur.trailId) || cur.trailId === "none" ? cur.trailId : "t-xmas-snow";
  const baseHit = isXmasId(cur.hitEffectId) || cur.hitEffectId === "none" ? (cur.hitEffectId ?? "hit-xmas-gift") : "hit-xmas-gift";
  const voice: SoundVoiceId = cur.soundVoice === "none" || cur.soundVoice === "merry" || cur.soundVoice === "silent" ? cur.soundVoice : "jingle";
  const snowLevel = cur.xmasSnowLevel ?? 1;
  const wp = cur.xmasWallpaper ?? "deep";
  if (sub === "chars") {
    return {
      ...DEFAULT_STUDIO_EXT,
      ...cur,
      mode: "pet",
      petId: isXmasId(cur.petId) ? cur.petId : "xmas-pet-reindeer",
      petTrailStyle: cur.petTrailStyle ?? "sparkles",
      soundVoice: voice,
      xmasSnowLevel: snowLevel,
      xmasWallpaper: wp,
    };
  }
  if (sub === "games") {
    return {
      ...DEFAULT_STUDIO_EXT,
      ...cur,
      mode: "special",
      specialId: isXmasId(cur.specialId) ? cur.specialId : "xmas-play-lights",
      specialCount: Math.max(5, cur.specialCount || 7),
      soundVoice: voice,
      xmasSnowLevel: snowLevel,
      xmasWallpaper: wp,
    };
  }
  return {
    ...DEFAULT_STUDIO_EXT,
    ...cur,
    mode: "dynamic",
    dynamicId: isXmasId(cur.dynamicId) ? cur.dynamicId : "xmas-tree",
    trailId: baseTrail,
    hitEffectId: baseHit,
    soundVoice: voice,
    xmasSnowLevel: snowLevel,
    xmasWallpaper: wp,
  };
}

export interface XmasSuitePreset {
  id: string;
  zh: string;
  en: string;
  sub: SeasonalSubTab;
  patch: Partial<StudioRecipeExtension>;
}

export const XMAS_SUITES: readonly XmasSuitePreset[] = [
  {
    id: "suite-stardust-tree", zh: "🌌 星蝶巨树", en: "🌌 3D Tree", sub: "games",
    patch: { mode: "special", specialId: "xmas-play-lights", colorVariantIdx: 0, specialMotion: "dynamic", xmasWallpaper: "deep", soundVoice: "silent" },
  },
  {
    id: "suite-aurora-sleigh", zh: "🦌 星沙雪橇", en: "🦌 3D Sleigh", sub: "games",
    patch: { mode: "special", specialId: "xmas-play-sleigh", colorVariantIdx: 0, specialMotion: "dynamic", xmasWallpaper: "deep", soundVoice: "jingle" },
  },
  {
    id: "suite-snowglobe", zh: "🔮 3D水晶球", en: "🔮 3D Globe", sub: "games",
    patch: { mode: "special", specialId: "xmas-play-globe", colorVariantIdx: 2, specialMotion: "dynamic", xmasWallpaper: "deep", soundVoice: "silent" },
  },
  {
    id: "suite-santa-cat", zh: "🐱 圣诞萌猫", en: "🐱 Xmas Cat", sub: "chars",
    patch: { mode: "pet", petId: "xmas-pet-cat", petTrailStyle: "paws", colorVariantIdx: 0, xmasSnowLevel: 1, xmasWallpaper: "deep", soundVoice: "jingle" },
  },
];

let blindBoxSeed = 0;
export function rollXmasBlindBox(cur: StudioRecipeExtension): { sub: SeasonalSubTab; next: StudioRecipeExtension; labelZh: string; labelEn: string } {
  blindBoxSeed = (blindBoxSeed + 1 + Math.floor(Math.random() * 97)) % 997;
  const subs: readonly SeasonalSubTab[] = ["fx", "chars", "games"];
  const sub = subs[blindBoxSeed % 3]!;
  const songs: readonly SoundVoiceId[] = ["jingle", "merry", "silent"];
  const wps: readonly XmasWallpaperId[] = ["deep", "bokeh", "void"];
  const voice = songs[blindBoxSeed % 3]!;
  const wp = wps[(blindBoxSeed >> 1) % 3]!;
  const colorIdx = Math.floor(Math.random() * 4);
  const snowLv = (1 + (blindBoxSeed % 3)) as 1 | 2 | 3;

  if (sub === "fx") {
    const hero = XMAS_EFFECT_HEROES[Math.floor(Math.random() * XMAS_EFFECT_HEROES.length)]!;
    const tr = XMAS_TRAILS[Math.floor(Math.random() * XMAS_TRAILS.length)]!;
    const hit = XMAS_HITS[Math.floor(Math.random() * XMAS_HITS.length)]!;
    return {
      sub,
      labelZh: `🎁 盲盒：${hero.shortZh} · ${tr.shortZh}`,
      labelEn: `🎁 Box: ${hero.shortEn}`,
      next: { ...DEFAULT_STUDIO_EXT, ...cur, mode: "dynamic", dynamicId: hero.id, trailId: tr.id, hitEffectId: hit.id, colorVariantIdx: colorIdx, xmasSnowLevel: snowLv, xmasWallpaper: wp, soundVoice: voice },
    };
  }
  if (sub === "chars") {
    const ch = XMAS_CHARACTERS[Math.floor(Math.random() * XMAS_CHARACTERS.length)]!;
    return {
      sub,
      labelZh: `🎁 盲盒：${ch.shortZh}`,
      labelEn: `🎁 Box: ${ch.shortEn}`,
      next: { ...DEFAULT_STUDIO_EXT, ...cur, mode: "pet", petId: ch.id, petTrailStyle: colorIdx % 2 === 0 ? "sparkles" : "paws", colorVariantIdx: colorIdx, xmasSnowLevel: snowLv, xmasWallpaper: wp, soundVoice: voice },
    };
  }
  const gm = XMAS_GAMES[Math.floor(Math.random() * XMAS_GAMES.length)]!;
  return {
    sub,
    labelZh: `🎁 盲盒：${gm.shortZh}`,
    labelEn: `🎁 Box: ${gm.shortEn}`,
    next: { ...DEFAULT_STUDIO_EXT, ...cur, mode: "special", specialId: gm.id, specialMotion: "dynamic", colorVariantIdx: colorIdx, xmasSnowLevel: snowLv, xmasWallpaper: wp, soundVoice: voice },
  };
}
