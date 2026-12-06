import type { AppLanguage } from "../types/settings";

export const I18N = {
  "zh-CN": {
    openCrafterFab: "✦ 打开特效工坊",
    hideCrafterFab: "✕ 收起特效工坊",
  },
  en: {
    openCrafterFab: "✦ Open Studio",
    hideCrafterFab: "✕ Hide Studio",
  },
} as const;

export function getTexts(lang: AppLanguage = "zh-CN") {
  return I18N[lang];
}
