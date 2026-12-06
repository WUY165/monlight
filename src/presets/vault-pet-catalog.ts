import type { VaultCatalogEntry } from "./vault-catalog";

export const PET_VAULT: readonly VaultCatalogEntry[] = [
  // Cats (7)
  { id: "p-calico-cat", shortZh: "三花小奶猫", shortEn: "Calico Cat", theme: "hanami", descZh: "原地舔爪抖耳卖萌 · 移动四爪欢快奔跑", descEn: "Idle paw wave · Running gallop", palettes: ["#fb923c", "#f472b6", "#38bdf8", "#fde047"] },
  { id: "p-black-cat", shortZh: "魔法小黑猫", shortEn: "Black Cat", theme: "cosmos", descZh: "原地震尾眨大眼 · 移动敏捷疾驰", descEn: "Idle tail swish · Agile sprint", palettes: ["#c084fc", "#fde047", "#22d3ee", "#f43f5e"] },
  { id: "p-orange-cat", shortZh: "胖橘铃铛猫", shortEn: "Tabby Cat", theme: "guofeng", descZh: "原地晃铃铛打盹 · 移动小短腿哒哒跑", descEn: "Idle bell sway · Trotting paws", palettes: ["#ef4444", "#f59e0b", "#34d399", "#38bdf8"] },
  { id: "p-ragdoll-cat", shortZh: "蓝眼布偶猫", shortEn: "Ragdoll", theme: "frost", descZh: "原地乖巧歪头 · 移动蓬尾优雅轻跑", descEn: "Idle head tilt · Graceful run", palettes: ["#f472b6", "#38bdf8", "#a855f7", "#fde047"] },
  { id: "p-cow-cat", shortZh: "奶牛斑点猫", shortEn: "Cow Cat", theme: "hanami", descZh: "黑白奶牛花纹 · 原地歪头摇尾，奔跑四蹄撒欢", descEn: "Tuxedo patch spots · Lively trot", palettes: ["#22c55e", "#38bdf8", "#f472b6", "#fde047"] },
  { id: "p-siamese-cat", shortZh: "暹罗咖啡猫", shortEn: "Siamese", theme: "guofeng", descZh: "重点色黑脸挖煤小猫 · 蓝眸警觉轻跃", descEn: "Cocoa face mask · Alert sprint", palettes: ["#38bdf8", "#f59e0b", "#c084fc", "#f43f5e"] },
  { id: "p-british-cat", shortZh: "英短蓝灰猫", shortEn: "Blue Cat", theme: "frost", descZh: "圆滚蓝灰毛球 · 原地踩奶摇晃，慢跑萌态十足", descEn: "Plush blue-grey chonk · Soft hop", palettes: ["#f59e0b", "#38bdf8", "#a855f7", "#34d399"] },

  // Animals (4)
  { id: "p-shiba", shortZh: "呆萌小柴犬", shortEn: "Shiba Inu", theme: "guofeng", descZh: "卷尾小柴柴 · 原地吐舌摇尾，跑动欢快扑跃", descEn: "Curled tail Shiba · Joyful dash", palettes: ["#f59e0b", "#ef4444", "#22c55e", "#38bdf8"] },
  { id: "p-bunny", shortZh: "长耳垂耳兔", shortEn: "Lop Bunny", theme: "hanami", descZh: "粉白软萌长耳兔 · 原地耸鼻，移动一蹦一跳", descEn: "Floppy ears bunny · Bouncy hop", palettes: ["#f472b6", "#38bdf8", "#a855f7", "#fde047"] },
  { id: "p-panda", shortZh: "圆滚小熊猫", shortEn: "Panda Cub", theme: "sylvan", descZh: "滚圆国宝滚滚 · 原地抱竹发呆，奔跑憨态滚跳", descEn: "Chubby bamboo panda · Cozy trot", palettes: ["#22c55e", "#38bdf8", "#fde047", "#f472b6"] },
  { id: "p-nine-fox", shortZh: "九尾小灵狐", shortEn: "Fox Spirit", theme: "guofeng", descZh: "多条蓬松狐尾摇曳 · 灵动踏步生风疾跑", descEn: "Fanning kitsune tails · Swift run", palettes: ["#f97316", "#f43f5e", "#fde047", "#c084fc"] },

  // Anime Girls (9)
  { id: "p-maid", shortZh: "元气小女仆", shortEn: "Maid Girl", theme: "hanami", descZh: "原地挥手眨眼 · 移动迈腿摆裙快跑", descEn: "Idle wave & blink · Running stride", palettes: ["#3b82f6", "#f472b6", "#a855f7", "#10b981"] },
  { id: "p-witch", shortZh: "星穹小魔女", shortEn: "Star Witch", theme: "cosmos", descZh: "原地眨眼挥手 · 移动披风飞扬奔跑", descEn: "Idle blink · Flowing cape run", palettes: ["#a855f7", "#fde047", "#22d3ee", "#f472b6"] },
  { id: "p-neko", shortZh: "甜酷猫耳娘", shortEn: "Neko Girl", theme: "electric", descZh: "原地摇尾眨眼 · 移动猫耳轻跃疾奔", descEn: "Idle tail wag · Brisk neko sprint", palettes: ["#f472b6", "#22d3ee", "#a855f7", "#fde047"] },
  { id: "p-idol", shortZh: "双马尾偶像", shortEn: "Twin Idol", theme: "hanami", descZh: "跳动粉色双马尾 · 舞台元气挥手与节拍轻跑", descEn: "Bouncy twintails · Stage dash", palettes: ["#ec4899", "#fde047", "#38bdf8", "#c084fc"] },
  { id: "p-sailor", shortZh: "水手服少女", shortEn: "Sailor JK", theme: "frost", descZh: "藏蓝百褶裙与领结 · 校园活力小步快跑", descEn: "Sailor collar · Energetic run", palettes: ["#38bdf8", "#ef4444", "#fde047", "#f472b6"] },
  { id: "p-goth", shortZh: "哥特小萝莉", shortEn: "Goth Loli", theme: "cosmos", descZh: "银发暗紫蕾丝裙 · 轻提裙摆优雅行礼或疾步", descEn: "Silver hair & dark lace glide", palettes: ["#c084fc", "#f43f5e", "#38bdf8", "#e2e8f0"] },
  { id: "p-beargirl", shortZh: "熊耳睡衣娘", shortEn: "Bear PJ", theme: "hanami", descZh: "暖黄小熊连帽睡衣 · 原地打哈欠，跑起来超软萌", descEn: "Cozy bear hood pajamas · Cute jog", palettes: ["#fbbf24", "#f472b6", "#38bdf8", "#34d399"] },
  { id: "p-cheer", shortZh: "元气啦啦队", shortEn: "Cheer Girl", theme: "electric", descZh: "双手挥舞金色花球 · 原地打Call，奔跑助威冲刺", descEn: "Sparkly pom-poms cheer sprint", palettes: ["#fb923c", "#fde047", "#ef4444", "#22d3ee"] },
  { id: "p-fairy-girl", shortZh: "花环小仙女", shortEn: "Floral Fairy", theme: "sylvan", descZh: "头戴鲜花环与轻盈蝶翼 · 踏风轻飘飞行", descEn: "Flower wreath & fluttering wings", palettes: ["#34d399", "#f472b6", "#fde047", "#38bdf8"] },

  // Fantasy & Cyber (6)
  { id: "p-knight", shortZh: "Q版小骑士", shortEn: "Chibi Knight", theme: "frost", descZh: "亮银头盔红羽饰 + 小圆盾 · 冲锋小短腿骑士步", descEn: "Visor helm & shield charge", palettes: ["#94a3b8", "#ef4444", "#38bdf8", "#fde047"] },
  { id: "p-ninja", shortZh: "火影忍者跑", shortEn: "Ninja Dash", theme: "electric", descZh: "双手后背前倾风遁跑姿 + 飞舞红围巾", descEn: "Naruto arms-back wind sprint", palettes: ["#ef4444", "#fde047", "#22d3ee", "#a855f7"] },
  { id: "p-astro", shortZh: "迷你宇航员", shortEn: "Astronaut", theme: "cosmos", descZh: "玻璃面罩宇航服 · 原地失重漂浮，移动太空漫步", descEn: "Zero-gravity helmet moonwalk", palettes: ["#38bdf8", "#fde047", "#c084fc", "#34d399"] },
  { id: "p-devil", shortZh: "傲娇小恶魔", shortEn: "Imp Devil", theme: "electric", descZh: "小恶魔犄角与蝙蝠小翼 · 爱心中毒尾尖顽皮飘飞", descEn: "Bat wings & cheeky imp glide", palettes: ["#f43f5e", "#c084fc", "#fde047", "#22d3ee"] },
  { id: "p-angel", shortZh: "光环小天使", shortEn: "Halo Angel", theme: "frost", descZh: "金色神圣光环与白羽小翅 · 治愈系凌空轻翔", descEn: "Glowing halo & feather flutter", palettes: ["#fde047", "#bae6fd", "#f472b6", "#34d399"] },
  { id: "p-skater", shortZh: "滑板酷少年", shortEn: "Hover Skater", theme: "electric", descZh: "脚踩霓虹悬浮滑板 · 静止摇晃炫技，移动贴地疾滑", descEn: "Neon hoverboard cool glide", palettes: ["#22d3ee", "#a855f7", "#fde047", "#f43f5e"] },

  // Guofeng & Whimsy (6)
  { id: "p-swords", shortZh: "古风小剑童", shortEn: "Swordsboy", theme: "guofeng", descZh: "原地呼吸摆手 · 移动红绸披风疾跑", descEn: "Idle breathe · Heroic sash sprint", palettes: ["#0ea5e9", "#ef4444", "#34d399", "#f59e0b"] },
  { id: "p-panda-hero", shortZh: "斗笠熊猫侠", shortEn: "Bamboo Panda", theme: "guofeng", descZh: "竹编大斗笠 + 侠客红披风 · 江湖快意踏风而行", descEn: "Straw hat martial panda", palettes: ["#f59e0b", "#ef4444", "#22c55e", "#38bdf8"] },
  { id: "p-wealth", shortZh: "喜庆小财神", shortEn: "Wealth God", theme: "guofeng", descZh: "红袍金帽捧元宝 · 摇摇晃晃招财纳福奔跑", descEn: "Golden ingot & lucky red robe", palettes: ["#ef4444", "#fde047", "#f59e0b", "#ec4899"] },
  { id: "p-lion-kid", shortZh: "吉祥舞狮娃", shortEn: "Lion Kid", theme: "guofeng", descZh: "红金醒狮头套 · 原地眨狮眼，跑动欢腾踩鼓点", descEn: "Festive lion-dance drum hop", palettes: ["#ef4444", "#fde047", "#22c55e", "#38bdf8"] },
  { id: "p-slime", shortZh: "Q弹水史莱姆", shortEn: "Water Slime", theme: "frost", descZh: "晶莹水珠史莱姆+嫩芽气泡 · 上下Q弹拉丝与水花溅射", descEn: "Sprout crystal slime · Water splash & bounce", palettes: ["#38bdf8", "#f472b6", "#34d399", "#c084fc"] },
  { id: "p-ghost", shortZh: "小幽灵布丁", shortEn: "Ghost Puff", theme: "cosmos", descZh: "斜戴星帽提蓝灯 · 待机鬼火灵珠环绕，缓降伞波", descEn: "Witch-hat lantern ghost · Soul orb aura", palettes: ["#e2e8f0", "#f472b6", "#38bdf8", "#fde047"] },

  // Bonus New Plush Mascots (8)
  { id: "p-capybara", shortZh: "佛系水豚", shortEn: "Capybara", theme: "guofeng", descZh: "头顶大橘子泡温泉 · 待机散♨️白雾，跃起溅水花", descEn: "Calm yuzu capybara · Warm hot-spring steam", palettes: ["#fb923c", "#b45309", "#38bdf8", "#22c55e"] },
  { id: "p-corgi", shortZh: "电臀柯基犬", shortEn: "Corgi", theme: "hanami", descZh: "抖抖桃心白臀 · 高频短腿冲刺桃心粉尘", descEn: "Wiggling bread-loaf Corgi · Heart dash", palettes: ["#f59e0b", "#fb7185", "#38bdf8", "#fde047"] },
  { id: "p-dragon-kid", shortZh: "迷你小奶龙", shortEn: "Baby Dragon", theme: "sylvan", descZh: "金色小角小翼 · 冲刺跃起喷出灿金小火球", descEn: "Tiny emerald dragon · Fireball dash & boost", palettes: ["#34d399", "#fb923c", "#fde047", "#38bdf8"] },
  { id: "p-penguin", shortZh: "围巾小企鹅", shortEn: "Scarf Penguin", theme: "frost", descZh: "红围巾摇摆企鹅步 · 碎冰晶星随行，轻飘缓降", descEn: "Crimson-scarf penguin · Frost sparkle glide", palettes: ["#38bdf8", "#ef4444", "#bae6fd", "#fde047"] },
  { id: "p-frog", shortZh: "荷叶大眼蛙", shortEn: "Leaf Froggie", theme: "sylvan", descZh: "举大荷叶伞吐粉舌 · 下落撑伞缓降，起跳水环", descEn: "Umbrella-leaf frog · Parachute float & ripples", palettes: ["#22c55e", "#38bdf8", "#fde047", "#f472b6"] },
  { id: "p-alpaca", shortZh: "云朵小羊驼", shortEn: "Cloud Alpaca", theme: "hanami", descZh: "蓬松棉花糖颈系蝴蝶结 · 轻柔云团与爱心随行", descEn: "Fluffy cloud alpaca · Soft puff & heart hop", palettes: ["#f472b6", "#fff1f2", "#38bdf8", "#fde047"] },
  { id: "p-mecha-bot", shortZh: "颜文字机甲", shortEn: "Emoji Bot", theme: "electric", descZh: "荧光屏(^_^/^o^/>_<)随向切换 · 双蓝焰喷射推进", descEn: "LED kaomoji mecha · Twin cyan thruster jets", palettes: ["#22d3ee", "#fde047", "#a855f7", "#f43f5e"] },
  { id: "p-melon-shiba", shortZh: "菠萝包柴", shortEn: "Melonpan Shiba", theme: "guofeng", descZh: "探头躲进格纹金酥皮菠萝包 · 散落金屑烘焙热气", descEn: "Shiba peeking from golden melonpan crust", palettes: ["#fbbf24", "#f59e0b", "#fb7185", "#38bdf8"] },
];
