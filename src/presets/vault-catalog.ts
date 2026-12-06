import { MAX_LOADOUT_SLOTS, type VaultLoadout } from "../types/settings";
import { ALL_XMAS_ENTRIES } from "./vault-seasonal-xmas";
import { HIT_VAULT } from "./vault-hits";
import { PET_VAULT } from "./vault-pet-catalog";
import { STATIC_VAULT } from "./vault-static-catalog";
import type { StudioTheme } from "./vault-types";

export { HIT_VAULT, PET_VAULT, STATIC_VAULT };

export interface VaultCatalogEntry {
  id: string;
  shortZh: string;
  shortEn: string;
  theme?: StudioTheme;
  descZh: string;
  descEn: string;
  palettes: [string, string, string, string];
}

export const THEME_LABELS: Record<StudioTheme, { zh: string; en: string; badge: string }> = {
  guofeng: { zh: "🎋 东方墨韵", en: "Ink & Bamboo", badge: "🎋墨韵" },
  electric: { zh: "⚡ 雷霆激光", en: "Volt & Laser", badge: "⚡雷霆" },
  cosmos: { zh: "🌌 星穹秘境", en: "Cosmos", badge: "🌌星穹" },
  frost: { zh: "❄️ 霜雪极寒", en: "Frost", badge: "❄️极寒" },
  hanami: { zh: "🌸 浮生花月", en: "Hanami", badge: "🌸花月" },
  sylvan: { zh: "🌿 森野灵境", en: "Sylvan", badge: "🌿森野" },
};

export const QUICK_PALETTES: readonly [string, string, string, string][] = [
  ["#22d3ee", "#ef4444", "#fde047", "#a855f7"],
  ["#34d399", "#38bdf8", "#f472b6", "#f59e0b"],
  ["#e2e8f0", "#f97316", "#2dd4bf", "#c084fc"],
  ["#fde047", "#60a5fa", "#fb7185", "#818cf8"],
];

export const DYNAMIC_VAULT: readonly VaultCatalogEntry[] = [
  { id: "d-ink-carp", shortZh: "水墨双鲤", shortEn: "Ink Carp", theme: "guofeng", descZh: "静止太极环游 · 移动双鲤飞跃", descEn: "Idle orbit · Moving swim", palettes: ["#ef4444", "#22d3ee", "#facc15", "#e2e8f0"] },
  { id: "d-dragon", shortZh: "太极墨龙", shortEn: "Ink Dragon", theme: "guofeng", descZh: "静止盘旋吐珠 · 移动8节蜿蜒", descEn: "Coiled pearl · Serpentine", palettes: ["#34d399", "#ef4444", "#fde047", "#38bdf8"] },
  { id: "d-plasma-orb", shortZh: "球状闪电", shortEn: "Plasma Orb", theme: "electric", descZh: "静止电环脉动 · 移动超频放电", descEn: "Pulse ring · Arc surge", palettes: ["#38bdf8", "#fde047", "#c084fc", "#f43f5e"] },
  { id: "d-mecha", shortZh: "激光浮游炮", shortEn: "Funnel Bit", theme: "electric", descZh: "静止三翼展开 · 移动折拢推进", descEn: "Tri-wing hover · Jet dash", palettes: ["#22d3ee", "#f43f5e", "#fde047", "#a855f7"] },
  { id: "d-yinyang", shortZh: "星穹双仪", shortEn: "Twin Orbit", theme: "cosmos", descZh: "静止星仪自转 · 移动螺旋追逐", descEn: "Spinning rings · Chase", palettes: ["#22d3ee", "#e879f9", "#f59e0b", "#34d399"] },
  { id: "d-snow-sprite", shortZh: "冰晶雪灵", shortEn: "Snow Sprite", theme: "frost", descZh: "静止凝霜浮游 · 移动冰旋风", descEn: "Hover frost · Ice swirl", palettes: ["#bae6fd", "#38bdf8", "#c084fc", "#ffffff"] },
  { id: "d-fairy", shortZh: "霓彩双生蝶", shortEn: "Twin Morpho", theme: "hanami", descZh: "主从两只霓彩凤蝶环绕轻舞 · 非人偶纯蝶灵", descEn: "Twin iridescent morpho butterflies dancing", palettes: ["#22d3ee", "#f472b6", "#fde047", "#a78bfa"] },
  { id: "d-crystal-butterfly", shortZh: "琉璃水晶蝶", shortEn: "Prism Morpho", theme: "frost", descZh: "多面宝石切割玻璃蝶翼 · 折射冰蓝棱光", descEn: "Faceted stained-glass crystal butterfly", palettes: ["#e879f9", "#38bdf8", "#a855f7", "#fde047"] },
  { id: "d-butterfly-fan", shortZh: "蝶翼鎏金扇", shortEn: "Morpho Fan", theme: "guofeng", descZh: "随风开合的国风蝶羽鎏金折扇与红穗", descEn: "Gold-trimmed butterfly silk fan", palettes: ["#f472b6", "#fde047", "#38bdf8", "#ef4444"] },
  { id: "d-maid", shortZh: "青蓝冰玫瑰", shortEn: "Azure Rose", theme: "hanami", descZh: "层叠绽放青蓝冰玫瑰 · 绕花飘浮冰晶星屑", descEn: "Cascading azure ice rose & frost sparks", palettes: ["#3b82f6", "#38bdf8", "#f472b6", "#c084fc"] },
  { id: "d-jelly", shortZh: "深海光水母", shortEn: "Jellyfish", theme: "cosmos", descZh: "静止伞盖呼吸 · 移动喷水滑行", descEn: "Bell pulse · Jet glide", palettes: ["#38bdf8", "#e879f9", "#2dd4bf", "#fde047"] },
  { id: "d-firefly", shortZh: "提灯萤灵", shortEn: "Firefly", theme: "sylvan", descZh: "静止微光呼吸 · 移动振翅撒萤", descEn: "Soft glow · Wing sparks", palettes: ["#bef264", "#34d399", "#fde047", "#38bdf8"] },
  { id: "d-paper-boat", shortZh: "破浪小纸船", shortEn: "Surf Boat", theme: "frost", descZh: "静止水波轻晃 · 移动迎风扬帆破浪", descEn: "Idle wave bob · Moving sail surf", palettes: ["#38bdf8", "#f43f5e", "#fde047", "#e0f2fe"] },
  { id: "d-phoenix", shortZh: "焚天金凤", shortEn: "Sun Phoenix", theme: "guofeng", descZh: "对称展翼锯齿炎羽 + 三叉鎏金火尾翎", descEn: "Swept fiery phoenix gliding with three plumes", palettes: ["#f97316", "#fde047", "#ef4444", "#fb923c"] },
  { id: "d-plume-phoenix", shortZh: "霓裳火凰", shortEn: "Plume Phoenix", theme: "guofeng", descZh: "扇形六枚火焰刀羽 + 四尾蓝金眼斑彩翎", descEn: "Arched blade-feather phoenix with eyespot plumes", palettes: ["#ef4444", "#fde047", "#f97316", "#38bdf8"] },
  { id: "d-crane-flock", shortZh: "松云丹顶鹤", shortEn: "Red Cranes", theme: "guofeng", descZh: "墨云绕轨 · 双鹤呈∞字优雅伴飞", descEn: "Paired red-crowned cranes circling in figure-8", palettes: ["#e2e8f0", "#ef4444", "#38bdf8", "#f59e0b"] },
  { id: "d-lotus-lantern", shortZh: "琉璃净莲灯", shortEn: "Crystal Lotus", theme: "hanami", descZh: "双层水波翠叶 + 九瓣渐层琉璃与暖光蕊", descEn: "Rippling crystal lotus with golden stamens", palettes: ["#f472b6", "#fbcfe8", "#34d399", "#fde047"] },
  { id: "d-jade-ring", shortZh: "翠玉盘长佩", shortEn: "Jade Pendant", theme: "guofeng", descZh: "编织中国盘长结 + 金丝镶边翡翠环与摇曳流苏", descEn: "Filigree emerald jade disc & silk tassels", palettes: ["#10b981", "#ef4444", "#fde047", "#34d399"] },
  { id: "d-sakura-whirl", shortZh: "落樱花吹雪", shortEn: "Sakura Whirl", theme: "hanami", descZh: "中心旋落五瓣樱 + 八片 3D 倾角旋风花瓣", descEn: "Swirling 3D sakura petals & vortex blossom", palettes: ["#f472b6", "#fbcfe8", "#fde047", "#ffffff"] },
  { id: "d-dandelion-wisp", shortZh: "风语蒲公英", shortEn: "Dandelion", theme: "sylvan", descZh: "18辐柔光绒球 + 随风散落小伞冠毛", descEn: "Luminous dandelion globe with drifting seeds", palettes: ["#bae6fd", "#34d399", "#fde047", "#ffffff"] },
  { id: "d-aurora-moth", shortZh: "幻彩月神蛾", shortEn: "Luna Moth", theme: "sylvan", descZh: "渐变极光大翅 + 弯月眼斑与长尾须", descEn: "Iridescent Luna moth with crescent eyespots", palettes: ["#2dd4bf", "#818cf8", "#fde047", "#a7f3d0"] },
  { id: "d-maple-wind", shortZh: "秋山霜红枫", shortEn: "Autumn Maple", theme: "guofeng", descZh: "7裂深锯齿秋枫 + 金色叶脉伴风翻飞", descEn: "Serrated crimson-gold maple leaf tumbling", palettes: ["#ef4444", "#f97316", "#fde047", "#fca5a5"] },
  { id: "d-galaxy-spiral", shortZh: "双臂星云河", shortEn: "Spiral Galaxy", theme: "cosmos", descZh: "倾斜星云核心 + 双对数旋臂多色繁星", descEn: "Tilted barred spiral galaxy with twin star arms", palettes: ["#38bdf8", "#e879f9", "#fde047", "#ffffff"] },
  { id: "d-crystal-orbit", shortZh: "辉光圣晶阵", shortEn: "Crystal Array", theme: "cosmos", descZh: "四面明暗折射晶核 + 四向连线浮游子晶", descEn: "Faceted spire crystal linked to four shards", palettes: ["#c084fc", "#38bdf8", "#f472b6", "#ffffff"] },
  { id: "d-moon-eclipse", shortZh: "浑仪四相月", shortEn: "Lunar Astrolabe", theme: "cosmos", descZh: "双倾角星仪日冕核心 + 四相月轮公转", descEn: "Armillary brass rings orbiting total eclipse", palettes: ["#fde047", "#38bdf8", "#c084fc", "#ffffff"] },
  { id: "d-arcane-circle", shortZh: "星轨八芒阵", shortEn: "Arcane Seal", theme: "electric", descZh: "24刻度外环 + 六芒与八芒圣法阵逆向旋动", descEn: "Counter-rotating hexagram & octagram runes", palettes: ["#a855f7", "#fde047", "#38bdf8", "#ffffff"] },
  { id: "d-manta-ray", shortZh: "深海荧光鳐", shortEn: "Manta Ray", theme: "frost", descZh: "多段波浪长翼滑翔 + 荧光头鳍与细鞭尾", descEn: "Bioluminescent manta gliding smoothly", palettes: ["#38bdf8", "#0284c7", "#e0f2fe", "#7dd3fc"] },
  { id: "d-bubbles-ribbon", shortZh: "莫比虹彩泡", shortEn: "Mobius Bubbles", theme: "hanami", descZh: "三色莫比 ∞ 光带 + 高光虹彩肥皂泡", descEn: "Iridescent figure-8 ribbon & specular bubbles", palettes: ["#f472b6", "#38bdf8", "#fde047", "#ffffff"] },
  { id: "d-cyber-cube", shortZh: "四维超立方", shortEn: "4D Tesseract", theme: "electric", descZh: "真 4D 立体投影内外嵌套超立方体持续翻转", descEn: "True 4D-projected inside-out tesseract", palettes: ["#22d3ee", "#f472b6", "#c084fc", "#fde047"] },
  { id: "d-music-wave", shortZh: "谐波双音环", shortEn: "Harmonic Ring", theme: "electric", descZh: "24柱双色环形均衡器 + 矢量双八分音符", descEn: "Circular 24-bar audio ring & beamed notes", palettes: ["#34d399", "#38bdf8", "#fde047", "#f472b6"] },
];

export const TRAIL_VAULT: readonly VaultCatalogEntry[] = [
  { id: "t-ink-wash", shortZh: "泼墨飞白", shortEn: "Sumi Ink", theme: "guofeng", descZh: "宣纸湿晕 + 飞白split笔锋 + 朱砂篆印", descEn: "Calligraphy dry-brush, ink bleed & seal", palettes: ["#e2e8f0", "#94a3b8", "#f87171", "#38bdf8"] },
  { id: "t-bamboo-leaf", shortZh: "竹叶清风", shortEn: "Bamboo Wind", theme: "guofeng", descZh: "翠竹风丝 + 双叶竹枝伴风飘落", descEn: "Twin green bamboo leaves drifting", palettes: ["#22c55e", "#2dd4bf", "#fde047", "#e2e8f0"] },
  { id: "t-spring-couplet", shortZh: "锦绣瑞灯", shortEn: "Silk Lantern", theme: "guofeng", descZh: "金红双股织锦缎 + 宫灯金穗流苏", descEn: "Braided red-gold silk with hanging lanterns", palettes: ["#ef4444", "#f59e0b", "#ec4899", "#fde047"] },
  { id: "t2", shortZh: "裂空电弧", shortEn: "Volt Arc", theme: "electric", descZh: "紫青双极雷束 + 分叉闪电链", descEn: "Twin-pole jagged forked lightning", palettes: ["#38bdf8", "#fde047", "#c084fc", "#f43f5e"] },
  { id: "t-cross-laser", shortZh: "超导激光", shortEn: "Laser Blade", theme: "electric", descZh: "高对比三层光子刃 + 马赫激波尾翼", descEn: "Chromatic photonic laser blade & flares", palettes: ["#f43f5e", "#22d3ee", "#fde047", "#a855f7"] },
  { id: "t-railgun", shortZh: "电磁炮环", shortEn: "Railgun", theme: "electric", descZh: "双平行导轨离子束 + 3D分段加速环", descEn: "Dual magnetic rails & 3D rings", palettes: ["#60a5fa", "#fde047", "#22d3ee", "#f472b6"] },
  { id: "t12", shortZh: "琉璃声浪", shortEn: "Glass EQ", theme: "electric", descZh: "纯净对称声波音柱 + 悬浮峰值点", descEn: "Clean symmetric stereo spectrum bars", palettes: ["#22d3ee", "#38bdf8", "#34d399", "#a855f7"] },
  { id: "t-meteor-dust", shortZh: "曜尾彗星", shortEn: "Comet Tail", theme: "cosmos", descZh: "离子金尘双尾 + 炽白彗核与星芒", descEn: "Dual ion-gold comet tail & bright coma", palettes: ["#c084fc", "#38bdf8", "#fde047", "#ffffff"] },
  { id: "t5", shortZh: "棱镜光缎", shortEn: "Prism Satin", theme: "cosmos", descZh: "流变宽窄虹彩丝带 + 菱形色散辉芒", descEn: "Flowing rainbow prism ribbon & glints", palettes: ["#38bdf8", "#f43f5e", "#34d399", "#c084fc"] },
  { id: "t8", shortZh: "紫晶虚空", shortEn: "Void Rift", theme: "cosmos", descZh: "暗紫深渊裂隙 + 旋转紫晶碎片环", descEn: "Amethyst void rift with crystal shards", palettes: ["#a855f7", "#e879f9", "#38bdf8", "#f43f5e"] },
  { id: "t16", shortZh: "液态白金", shortEn: "Liquid Silver", theme: "cosmos", descZh: "镜面银白流线剑影 + 流金镶边高光", descEn: "Sleek liquid platinum blade & gold edge", palettes: ["#ffffff", "#38bdf8", "#fde047", "#f472b6"] },
  { id: "t-frost-flake", shortZh: "霜雪凝华", shortEn: "Snowflakes", theme: "frost", descZh: "冰蓝寒雾流带 + 错落六角分枝冰晶", descEn: "Frost mist & spaced crystalline snowflakes", palettes: ["#bae6fd", "#38bdf8", "#c4b5fd", "#ffffff"] },
  { id: "t-string-wave", shortZh: "古琴五弦", shortEn: "Guqin Chords", theme: "guofeng", descZh: "五条古琴丝弦宫商长波 + 泛音金珠", descEn: "Calm 5-string Guqin harmonic waves", palettes: ["#38bdf8", "#fde047", "#34d399", "#a855f7"] },
  { id: "t-air-wake", shortZh: "破浪水痕", shortEn: "Surf Wake", theme: "frost", descZh: "二次元人字白浪 + 小卷浪尖 + 蹦跳水花闪星", descEn: "Anime V-wake foam, wave curls & splash stars", palettes: ["#38bdf8", "#22d3ee", "#a855f7", "#34d399"] },
  { id: "t-sakura-silk", shortZh: "樱花飘落", shortEn: "Sakura Drift", theme: "hanami", descZh: "柔粉风丝 + 五瓣整樱与随风落花瓣", descEn: "Full 5-petal blossoms & drifting petals", palettes: ["#f472b6", "#fbcfe8", "#fde047", "#c084fc"] },
  { id: "t15", shortZh: "幻梦泡泡", shortEn: "Dream Bubbles", theme: "hanami", descZh: "霞光柔雾 + 错落七彩双高光琉璃泡", descEn: "Iridescent mist, stars & glossy bubbles", palettes: ["#38bdf8", "#e879f9", "#34d399", "#fde047"] },
  { id: "t-firefly-moss", shortZh: "森野飞萤", shortEn: "Fireflies", theme: "sylvan", descZh: "翡翠森林微雾 + 弧形流光尾飞萤", descEn: "Glowing forest fireflies with flight trails", palettes: ["#bef264", "#34d399", "#fde047", "#38bdf8"] },
  { id: "t-phoenix-ribbon", shortZh: "赤凰炎绸", shortEn: "Phoenix Silk", theme: "guofeng", descZh: "金红凤翎流丝缎 + 火焰须与金烬", descEn: "Crimson-gold phoenix ribbon & feather wisps", palettes: ["#f97316", "#ef4444", "#fde047", "#fb7185"] },
  { id: "t-nebula-dust", shortZh: "极光光幕", shortEn: "Aurora Veil", theme: "cosmos", descZh: "青紫竖向垂帘北极光 + 璀璨星砾", descEn: "Shimmering vertical aurora curtains & stars", palettes: ["#2dd4bf", "#a855f7", "#38bdf8", "#ffffff"] },
  { id: "t-butterfly-trail", shortZh: "幻蝶引路", shortEn: "Morpho Trail", theme: "hanami", descZh: "柔光引导丝线 + 双翅轻舞凤蝶", descEn: "Dancing dual-wing morpho butterflies", palettes: ["#e879f9", "#38bdf8", "#f472b6", "#fde047"] },
  { id: "t-cyber-matrix", shortZh: "矩阵量子", shortEn: "Quantum Bits", theme: "electric", descZh: "赛博双轨脉冲 + 错落量子数字块", descEn: "Dual cyber rails & staggered quantum bits", palettes: ["#22d3ee", "#a855f7", "#34d399", "#f43f5e"] },
  { id: "t-gold-foil", shortZh: "金缮流箔", shortEn: "Kintsugi Ink", theme: "guofeng", descZh: "深墨阔笔带 + 蜿蜒金缮金脉与金箔", descEn: "Sumi ink stroke veined with 24K gold foil", palettes: ["#fde047", "#f59e0b", "#e2e8f0", "#ef4444"] },
  { id: "t-music-score", shortZh: "五线漫游", shortEn: "Stave Notes", theme: "hanami", descZh: "顺滑流线五线谱 + 浮光跳跃音符", descEn: "Flowing musical stave with glowing notes", palettes: ["#f472b6", "#fde047", "#38bdf8", "#c084fc"] },
];

export const SPECIAL_VAULT: readonly VaultCatalogEntry[] = [
  { id: "firework-spark", shortZh: "烟花点燃", shortEn: "Fireworks", descZh: "掠过火花引线升空炸出菊花双层烟火与冲击波", descEn: "Ignite rising fireworks & shockwave bloom", palettes: ["#fde047", "#ef4444", "#22d3ee", "#f472b6"] },
  { id: "magnet-vortex", shortZh: "涡流吸金", shortEn: "Magnet", descZh: "立体自转星币受强磁涡流旋绕光标爆发星芒", descEn: "Spinning gold coins swirl into cursor", palettes: ["#fde047", "#22d3ee", "#34d399", "#f472b6"] },
  { id: "blackhole-disk", shortZh: "黑洞吸积", shortEn: "Black Hole", descZh: "双倾角琥珀紫吸积盘将拖尾星砾撕入奇点", descEn: "Gargantua accretion disk & streaking shards", palettes: ["#c084fc", "#f59e0b", "#22d3ee", "#f43f5e"] },
  { id: "bubble-pop", shortZh: "戳破幻泡", shortEn: "Bubble Pop", descZh: "双高光七彩琉璃泡升腾 · 轻触炸出虹彩涟漪", descEn: "Pop dual-glint iridescent bubbles & rings", palettes: ["#38bdf8", "#f472b6", "#34d399", "#fde047"] },
  { id: "blade-slash", shortZh: "剑气断竹", shortEn: "Blade Cut", descZh: "快速挥鼠斩断叶脉翠竹并激荡月牙冲击光环", descEn: "Slice veined bamboo leaves with crescent ring", palettes: ["#34d399", "#22d3ee", "#f43f5e", "#fde047"] },
  { id: "cat-mouse", shortZh: "潜行猫鼠", shortEn: "Cat & Mouse", descZh: "慢移潜行 · 快移惊鼠冒星四逃，扑中爆星芒", descEn: "Sneak slow or chase panicked mice", palettes: ["#22d3ee", "#f472b6", "#fde047", "#34d399"] },
  { id: "agar-orb", shortZh: "星核吞噬", shortEn: "Orb Eat", descZh: "吞绿核逐级膨大爆冲击波 · 避红刺巨球", descEn: "Consume nutrient cores & emit evolution rings", palettes: ["#34d399", "#22d3ee", "#fde047", "#c084fc"] },
  { id: "constellation", shortZh: "织梦星图", shortEn: "Star Map", descZh: "自选十二星座/四象星宿·连线召唤巨大融合神像后化作炫彩星效", descEn: "Pick Zodiac/Guardians · connect stars to summon giant astrolabe crest", palettes: ["#fde047", "#38bdf8", "#f472b6", "#a855f7"] },
  { id: "flock-herd", shortZh: "引力黑洞", shortEn: "Blackhole Herd", descZh: "深空透镜黑洞视界 · 挥鼠驱赶游离星灵坠入引力漩涡", descEn: "Herd luminous wisps into volumetric blackhole horizon", palettes: ["#a855f7", "#fde047", "#67e8f9", "#f472b6"] },
  { id: "angler-hook", shortZh: "深海甩竿", shortEn: "Deep Hook", descZh: "弹性弯竹竿+浮标鱼线+银色J钩 · 垂钓摇曳纱尾灵鱼", descEn: "Bent bamboo rod & silk bobber catching veil-tail fish", palettes: ["#22d3ee", "#f472b6", "#fde047", "#34d399"] },
  { id: "cursor-bumper", shortZh: "桌面碰碰球", shortEn: "Bumper Ball", descZh: "光标碰碰球撞击光球与屏幕边缘连环爆激光波", descEn: "Bumper ball rebounds with neon shockwaves", palettes: ["#22d3ee", "#f43f5e", "#fde047", "#34d399"] },
  { id: "mecha-funnels", shortZh: "浮游炮打怪", shortEn: "Funnel Raid", descZh: "3台尾焰浮游炮巡航锁定带血条小怪双色激光击爆", descEn: "3 thruster funnels lock & laser mecha bots", palettes: ["#22d3ee", "#f43f5e", "#fde047", "#e879f9"] },
  { id: "stealth-invisible", shortZh: "幽灵隐身态", shortEn: "Stealth Hide", descZh: "隐藏系统光标图标（开启前必先弹出关闭方法确认窗）", descEn: "Hide system cursor icon (confirm exit first)", palettes: ["#94a3b8", "#38bdf8", "#a855f7", "#e2e8f0"] },
  { id: "koi-pond", shortZh: "锦鲤戏莲", shortEn: "Koi Pond", descZh: "光标泛起莲池碧波纹 · 红橙双色锦鲤循波逐游", descEn: "Colorful koi gracefully follow cursor water ripples", palettes: ["#fb7185", "#f97316", "#38bdf8", "#fde047"] },
  { id: "storm-cloud", shortZh: "雷云召电", shortEn: "Storm Cloud", descZh: "游移带电浮云靠近光标即劈落锯齿金色霹雳雷", descEn: "Drifting storm clouds arc lightning to cursor", palettes: ["#38bdf8", "#fde047", "#a855f7", "#94a3b8"] },
  { id: "flower-bloom", shortZh: "拂袖繁花", shortEn: "Petal Bloom", descZh: "轻刷盛开旋转五瓣春樱并惊起漫天落花瓣与光环", descEn: "Brush blossoms to burst rings & drifting petals", palettes: ["#f472b6", "#fbcfe8", "#fde047", "#34d399"] },
  { id: "rhythm-orbs", shortZh: "音律节拍", shortEn: "Rhythm Beats", descZh: "撞击漂浮发光音符♪♫激荡节奏同心音律波", descEn: "Touch glowing music notes for beat shockwaves", palettes: ["#fde047", "#f472b6", "#22d3ee", "#c084fc"] },
  { id: "gravity-sand", shortZh: "流沙星涡", shortEn: "Star Vortex", descZh: "高密度炫彩星沙随光标做流体旋涡优雅环流", descEn: "High-density luminous stardust swirls around cursor", palettes: ["#c084fc", "#22d3ee", "#fde047", "#f472b6"] },
];

export function getCatalogByCategory(cat: keyof VaultLoadout): readonly VaultCatalogEntry[] {
  if (cat === "static") return STATIC_VAULT;
  if (cat === "dynamic") return DYNAMIC_VAULT;
  if (cat === "pet") return PET_VAULT;
  if (cat === "trails") return TRAIL_VAULT;
  if (cat === "hits") return HIT_VAULT;
  return SPECIAL_VAULT;
}

export function findVaultEntry(id: string): VaultCatalogEntry | undefined {
  return [...STATIC_VAULT, ...DYNAMIC_VAULT, ...PET_VAULT, ...TRAIL_VAULT, ...HIT_VAULT, ...SPECIAL_VAULT, ...ALL_XMAS_ENTRIES].find((e) => e.id === id);
}

export function resolveVariantColor(id: string, variantIdx: number): string {
  const entry = findVaultEntry(id);
  const idx = ((variantIdx % 4) + 4) % 4;
  return entry?.palettes[idx] ?? QUICK_PALETTES[idx]?.[0] ?? "#22d3ee";
}

export function toggleLoadoutSlot(
  loadout: VaultLoadout,
  category: keyof VaultLoadout,
  id: string,
): { ok: true; next: VaultLoadout } | { ok: false; reason: "limit" | "min" } {
  const cur = [...loadout[category]];
  const idx = cur.indexOf(id);
  if (idx >= 0) {
    if (cur.length <= 1) return { ok: false, reason: "min" };
    cur.splice(idx, 1);
  } else {
    if (cur.length >= MAX_LOADOUT_SLOTS) return { ok: false, reason: "limit" };
    cur.push(id);
  }
  return { ok: true, next: { ...loadout, [category]: cur } };
}
