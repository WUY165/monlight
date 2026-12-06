export type PetVoiceArchetype = "cat" | "dog" | "jelly" | "girl" | "martial" | "cyber" | "festive" | "spirit";
export type PetDropKind = "paw" | "bamboo" | "coin" | "spark" | "petal" | "water" | "star" | "feather" | "heart";

export interface PetTraitProfile {
  archetype: PetVoiceArchetype;
  drop: PetDropKind;
  idleWords: readonly [string, string];
  clickWords: readonly [string, string];
  afterimage?: boolean;
}

const PET_TRAITS: Record<string, PetTraitProfile> = {
  // Cats
  "p-calico-cat": { archetype: "cat", drop: "paw", idleWords: ["喵~", "舔爪"], clickWords: ["喵呜♥", "咕噜~"] },
  "p-black-cat": { archetype: "cat", drop: "star", idleWords: ["盯…", "喵☆"], clickWords: ["咻喵!", "魔法~"], afterimage: true },
  "p-orange-cat": { archetype: "cat", drop: "paw", idleWords: ["zzZ", "小鱼干"], clickWords: ["叮当!", "喵~" ] },
  "p-ragdoll-cat": { archetype: "cat", drop: "heart", idleWords: ["咪~", "歪头"], clickWords: ["贴贴♥", "喵呜~"] },
  "p-cow-cat": { archetype: "cat", drop: "paw", idleWords: ["皮一下", "喵!"], clickWords: ["冲鸭!", "拆家~"] },
  "p-siamese-cat": { archetype: "cat", drop: "paw", idleWords: ["傲娇", "哼~"], clickWords: ["咪嗷!", "盯住"] },
  "p-british-cat": { archetype: "cat", drop: "heart", idleWords: ["踩奶…", "暖乎"], clickWords: ["呼噜~", "圆滚!"] },
  // Animals
  "p-shiba": { archetype: "dog", drop: "paw", idleWords: ["汪~", "哈啊"], clickWords: ["汪汪!", "摸头♥"] },
  "p-bunny": { archetype: "jelly", drop: "petal", idleWords: ["耸鼻", "🥕~"], clickWords: ["蹦哒!", "贴贴♪"] },
  "p-panda": { archetype: "martial", drop: "bamboo", idleWords: ["嚼竹~", "滚~"], clickWords: ["竹叶!", "萌滚!"] },
  "p-nine-fox": { archetype: "dog", drop: "spark", idleWords: ["灵鸣~", "摇尾"], clickWords: ["狐火!", "嘻~" ], afterimage: true },
  // Anime Girls
  "p-maid": { archetype: "girl", drop: "heart", idleWords: ["主人♪", "请茶"], clickWords: ["收到♥", "元气!"] },
  "p-witch": { archetype: "girl", drop: "star", idleWords: ["星象", "✨~"], clickWords: ["施法!", "Piupiu~"] },
  "p-neko": { archetype: "cat", drop: "heart", idleWords: ["nya♪", "摇尾"], clickWords: ["喵拳!", "嘿嘿♥"] },
  "p-idol": { archetype: "girl", drop: "star", idleWords: ["La~♪", "打Call"], clickWords: ["C位!", "Kira★"] },
  "p-sailor": { archetype: "girl", drop: "petal", idleWords: ["下课?", "微风"], clickWords: ["出发!", "元气♪"] },
  "p-goth": { archetype: "girl", drop: "feather", idleWords: ["优雅", "茶会"], clickWords: ["行礼✦", "哼哼~"] },
  "p-beargirl": { archetype: "girl", drop: "heart", idleWords: ["困…", "抱抱"], clickWords: ["晚安?", "软乎~"] },
  "p-cheer": { archetype: "girl", drop: "star", idleWords: ["冲啊!", "Go♪"], clickWords: ["加油!", "必胜★"] },
  "p-fairy-girl": { archetype: "girl", drop: "petal", idleWords: ["花香", "🌸~"], clickWords: ["绽放!", "飞舞♪"] },
  // Fantasy & Cyber
  "p-knight": { archetype: "martial", drop: "spark", idleWords: ["戒备", "🛡️"], clickWords: ["守护!", "冲锋!"] },
  "p-ninja": { archetype: "martial", drop: "spark", idleWords: ["结印", "风…"], clickWords: ["咻!", "分身术!"], afterimage: true },
  "p-astro": { archetype: "cyber", drop: "water", idleWords: ["失重", "O₂…"], clickWords: ["起飞!", "哔卟★"] },
  "p-devil": { archetype: "cyber", drop: "heart", idleWords: ["淘气", "嘻~"], clickWords: ["捉弄!", "啾♥"], afterimage: true },
  "p-angel": { archetype: "girl", drop: "feather", idleWords: ["祝福", "😇"], clickWords: ["圣光✦", "治愈~"], afterimage: true },
  "p-skater": { archetype: "cyber", drop: "spark", idleWords: ["Cool", "溜了"], clickWords: ["起跳!", "Ollie!"], afterimage: true },
  // Guofeng & Whimsy
  "p-swords": { archetype: "martial", drop: "spark", idleWords: ["御剑", "清风"], clickWords: ["剑来!", "破风!"], afterimage: true },
  "p-panda-hero": { archetype: "martial", drop: "bamboo", idleWords: ["侠客", "🎋"], clickWords: ["喝哈!", "看招!"], afterimage: true },
  "p-wealth": { archetype: "festive", drop: "coin", idleWords: ["招财", "元宝"], clickWords: ["发财!", "福+1!"] },
  "p-lion-kid": { archetype: "festive", drop: "coin", idleWords: ["咚锵", "吉!"], clickWords: ["旺财!", "醒狮!"] },
  "p-slime": { archetype: "jelly", drop: "water", idleWords: ["咕叽", "晃…"], clickWords: ["啾咚!", "Q弹~"] },
  "p-ghost": { archetype: "spirit", drop: "star", idleWords: ["飘~", "怕怕"], clickWords: ["boo~", "吓到没"] },
  // Bonus New Mascots (8)
  "p-capybara": { archetype: "jelly", drop: "water", idleWords: ["♨️~", "稳住"], clickWords: ["顶橘子", "佛系♥"] },
  "p-corgi": { archetype: "dog", drop: "heart", idleWords: ["摇臀", "汪~"], clickWords: ["蹦哒!", "贴贴♥"] },
  "p-dragon-kid": { archetype: "martial", drop: "spark", idleWords: ["嗷呜", "喷火~"], clickWords: ["龙焰!", "冲呀!"], afterimage: true },
  "p-penguin": { archetype: "jelly", drop: "feather", idleWords: ["摇晃~", "滑滑"], clickWords: ["啪嗒!", "冰舞♪"] },
  "p-frog": { archetype: "jelly", drop: "water", idleWords: ["呱~", "撑伞"], clickWords: ["呱呱!", "跳水!"] },
  "p-alpaca": { archetype: "dog", drop: "heart", idleWords: ["软绵~", "嚼…"], clickWords: ["贴贴!", "云朵♥"] },
  "p-mecha-bot": { archetype: "cyber", drop: "spark", idleWords: ["^_^", "待机中"], clickWords: ["^o^!", "充能★"], afterimage: true },
  "p-melon-shiba": { archetype: "dog", drop: "paw", idleWords: ["真香~", "酥脆"], clickWords: ["咬一口!", "汪♥"] },
  // Christmas Seasonal Characters (06 季限星树)
  "xmas-pet-santa": { archetype: "festive", drop: "star", idleWords: ["Ho Ho~", "圣诞快乐"], clickWords: ["送礼啦!", "Merry★"], afterimage: true },
  "xmas-pet-reindeer": { archetype: "festive", drop: "spark", idleWords: ["红鼻亮~", "铃儿响"], clickWords: ["出发!", "叮当♪"], afterimage: true },
  "xmas-pet-cat": { archetype: "cat", drop: "star", idleWords: ["圣诞喵~", "帽帽暖"], clickWords: ["喵呜★", "礼物鱼!"] },
  "xmas-pet-snowman": { archetype: "jelly", drop: "star", idleWords: ["下雪啦", "冰凉~"], clickWords: ["弹跳!", "堆雪人❄"] },
  "xmas-pet-ginger": { archetype: "festive", drop: "heart", idleWords: ["姜饼香~", "脆脆的"], clickWords: ["别吃我!", "甜滋滋♥"] },
  "xmas-pet-elf": { archetype: "girl", drop: "spark", idleWords: ["打包中", "惊喜~"], clickWords: ["礼物+1!", "叮铃★"], afterimage: true },
};

const DEFAULT_TRAIT: PetTraitProfile = {
  archetype: "cat",
  drop: "paw",
  idleWords: ["~", "♪"],
  clickWords: ["♥", "☆"],
};

export function getPetTrait(id: string): PetTraitProfile {
  return PET_TRAITS[id] ?? DEFAULT_TRAIT;
}
