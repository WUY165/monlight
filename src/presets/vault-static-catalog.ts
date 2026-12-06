import type { VaultCatalogEntry } from "./vault-catalog";

export const STATIC_VAULT: readonly VaultCatalogEntry[] = [
  // Existing 13 (High-Craft Upgraded)
  { id: "bamboo-twig", shortZh: "翠竹青锋", shortEn: "Bamboo", theme: "guofeng", descZh: "双节玉竹枝干 · 叶脉露珠凝翠", descEn: "Layered jade bamboo sprig with dew", palettes: ["#22c55e", "#2dd4bf", "#facc15", "#e2e8f0"] },
  { id: "ink-brush", shortZh: "水墨狼毫", shortEn: "Ink Brush", theme: "guofeng", descZh: "青花笔管金箍 · 朱砂墨韵锋尖", descEn: "Porcelain brush with cinnabar tip", palettes: ["#e2e8f0", "#ef4444", "#38bdf8", "#facc15"] },
  { id: "spring-couplet", shortZh: "新春福贴", shortEn: "Fu Charm", theme: "guofeng", descZh: "鎏金护角锦缎正福印 · 红流苏", descEn: "Gilded Fu seal with red tassel", palettes: ["#dc2626", "#f59e0b", "#ec4899", "#22d3ee"] },
  { id: "cyber-lantern", shortZh: "霓虹宫灯", shortEn: "Lantern", theme: "guofeng", descZh: "六棱金冠宫灯 · 双色电核发光", descEn: "Hexagonal neon palace lantern", palettes: ["#f87171", "#facc15", "#22d3ee", "#c084fc"] },
  { id: "paper-fan", shortZh: "青花折扇", shortEn: "Silk Fan", theme: "guofeng", descZh: "云纹锦扇 · 金丝扇骨与玉坠穗", descEn: "Gilded folding fan & tassel", palettes: ["#38bdf8", "#f472b6", "#34d399", "#fde047"] },
  { id: "tesla-coil", shortZh: "磁暴线圈", shortEn: "Tesla", theme: "electric", descZh: "三层超导环 · 顶核等离子电弧", descEn: "Tri-ring plasma Tesla tower", palettes: ["#38bdf8", "#fde047", "#c084fc", "#2dd4bf"] },
  { id: "bolt-blade", shortZh: "超导雷刃", shortEn: "Volt Blade", theme: "electric", descZh: "双面晶光雷刃 · 镶嵌白金电核", descEn: "Faceted lightning core blade", palettes: ["#22d3ee", "#fde047", "#f43f5e", "#a855f7"] },
  { id: "laser-prism", shortZh: "激光棱镜", shortEn: "Prism", theme: "electric", descZh: "3D光影切面玻璃 · 七彩光谱色散", descEn: "3D crystal prism with rainbow beam", palettes: ["#e2e8f0", "#f43f5e", "#22d3ee", "#fde047"] },
  { id: "eclipse-ring", shortZh: "日冕星环", shortEn: "Eclipse", theme: "cosmos", descZh: "黑金炽热日冕 · 双行星交错光环", descEn: "Solar eclipse with dual orbital rings", palettes: ["#f59e0b", "#38bdf8", "#c084fc", "#f43f5e"] },
  { id: "quantum-glass", shortZh: "量子沙漏", shortEn: "Hourglass", theme: "cosmos", descZh: "鎏金支架晶透沙漏 · 发光流沙粒", descEn: "Gilded quantum hourglass & glowing sand", palettes: ["#c084fc", "#22d3ee", "#fde047", "#f472b6"] },
  { id: "frost-crystal", shortZh: "极地冰晶", shortEn: "Frost", theme: "frost", descZh: "双色冰棱六角霜花 · 钻晶星芒尖端", descEn: "Diamond-tipped hexagonal frost crystal", palettes: ["#7dd3fc", "#e0f2fe", "#818cf8", "#2dd4bf"] },
  { id: "origami", shortZh: "折纸千鹤", shortEn: "Origami", theme: "hanami", descZh: "立体渐变双翼千纸鹤 · 折痕高光线", descEn: "Folded dual-wing paper crane", palettes: ["#f472b6", "#38bdf8", "#fde047", "#e2e8f0"] },
  { id: "clover-dew", shortZh: "森野四叶", shortEn: "Clover", theme: "sylvan", descZh: "四瓣心形翡翠叶脉 · 晶莹晨露反光", descEn: "Heart-petal four-leaf clover with dew", palettes: ["#34d399", "#a3e635", "#38bdf8", "#f472b6"] },

  // New 15 High-Craft Additions
  { id: "jade-sword", shortZh: "青霜仙剑", shortEn: "Jade Sword", theme: "guofeng", descZh: "双面寒芒玉刃 · 盘龙金护手与红穗", descEn: "Frosted jade immortals flying sword", palettes: ["#38bdf8", "#2dd4bf", "#fde047", "#f43f5e"] },
  { id: "gilded-bell", shortZh: "祈福御守铃", shortEn: "Fortune Bell", theme: "guofeng", descZh: "大红绳结金铜神铃 · 祈愿短册", descEn: "Crimson-knot gilded shrine bell", palettes: ["#f43f5e", "#fde047", "#fb923c", "#38bdf8"] },
  { id: "cloud-ruyi", shortZh: "祥云玉如意", shortEn: "Jade Ruyi", theme: "guofeng", descZh: "渐变翡翠卷云镶金边 · 嵌红宝珠", descEn: "Emerald cloud-scroll auspicious Ruyi", palettes: ["#34d399", "#fde047", "#38bdf8", "#f43f5e"] },
  { id: "cyber-katana", shortZh: "霓虹武士刃", shortEn: "Neon Katana", theme: "electric", descZh: "弧光双色霓虹刃 · 六角刀镡菱格柄", descEn: "Curved neon plasma katana", palettes: ["#22d3ee", "#f43f5e", "#a855f7", "#fde047"] },
  { id: "aim-reticle", shortZh: "战术瞄准镜", shortEn: "Aim Reticle", theme: "electric", descZh: "双环刻度分划板 · L形四角锁定框", descEn: "Tactical precision crosshair sight", palettes: ["#f43f5e", "#22d3ee", "#fde047", "#34d399"] },
  { id: "mech-cursor", shortZh: "机动机甲矢", shortEn: "Mech Arrow", theme: "electric", descZh: "多层分体装甲矢 · 发光核心与尾焰", descEn: "Armored mecha pointer with thruster glow", palettes: ["#38bdf8", "#f59e0b", "#a855f7", "#22c55e"] },
  { id: "pixel-sword", shortZh: "像素勇者剑", shortEn: "Pixel Blade", theme: "electric", descZh: "11级复古像素圣剑 · 金护手镶红宝", descEn: "Retro pixel hero enchanted sword", palettes: ["#a855f7", "#38bdf8", "#fde047", "#f43f5e"] },
  { id: "crescent-wand", shortZh: "星月魔法杖", shortEn: "Moon Wand", theme: "cosmos", descZh: "立体渐变金弯月 · 镶嵌星芒魔石", descEn: "Crescent moon & starlight magic wand", palettes: ["#fde047", "#f472b6", "#c084fc", "#38bdf8"] },
  { id: "astral-compass", shortZh: "星盘罗盘针", shortEn: "Star Compass", theme: "cosmos", descZh: "八角鎏金星盘 · 半明半暗立体双针", descEn: "Gilded zodiac astrolabe compass", palettes: ["#f59e0b", "#38bdf8", "#c084fc", "#e2e8f0"] },
  { id: "crystal-shard", shortZh: "圣晶棱锥针", shortEn: "Gem Shard", theme: "cosmos", descZh: "四面明暗切割圣晶 · 棱边高光折芒", descEn: "Four-facet cut floating crystal shard", palettes: ["#c084fc", "#38bdf8", "#f472b6", "#34d399"] },
  { id: "aurora-feather", shortZh: "极光神羽笔", shortEn: "Aurora Quill", theme: "frost", descZh: "渐变虹彩分叉羽绒 · 发光白金羽轴", descEn: "Iridescent aurora notched quill", palettes: ["#2dd4bf", "#818cf8", "#f472b6", "#fde047"] },
  { id: "cat-paw-ptr", shortZh: "粉嫩猫爪印", shortEn: "Kitty Paw", theme: "hanami", descZh: "奶白软毛轮廓 · 心形反光粉肉垫", descEn: "Plush kitty paw with heart pad", palettes: ["#f472b6", "#fb923c", "#38bdf8", "#c084fc"] },
  { id: "butterfly-pin", shortZh: "琉璃凤蝶簪", shortEn: "Butterfly Pin", theme: "hanami", descZh: "双层渐变彩釉蝶翼 · 斜插金发簪", descEn: "Stained-glass butterfly hairpin", palettes: ["#e879f9", "#38bdf8", "#f472b6", "#fde047"] },
  { id: "sakura-branch", shortZh: "一枝垂樱", shortEn: "Sakura Branch", theme: "hanami", descZh: "古褐花枝 · 三朵V形缺刻重瓣樱花", descEn: "Notched five-petal cherry blossoms", palettes: ["#fb7185", "#f472b6", "#fde047", "#c084fc"] },
  { id: "candy-star", shortZh: "糖果星星糖", shortEn: "Star Candy", theme: "sylvan", descZh: "晶透玻璃糖纸 · 描白胖星果味糖", descEn: "Cellophane-wrapped glazed star candy", palettes: ["#fde047", "#38bdf8", "#f472b6", "#34d399"] },
];
