import type { UiThemeId } from "../types/settings";

export interface UiThemeMeta {
  id: UiThemeId;
  group: "light" | "dark";
  zh: string;
  en: string;
  swatch: string;
}

export const UI_THEMES: readonly UiThemeMeta[] = [
  { id: "pearl", group: "light", zh: "珍珠极光白", en: "Pearl Aurora", swatch: "linear-gradient(135deg,#cffafe,#f5d0fe,#fef08a)" },
  { id: "prismwhite", group: "light", zh: "霓虹幻彩白", en: "Prism Candy", swatch: "linear-gradient(135deg,#06b6d4,#8b5cf6,#ec4899)" },
  { id: "aurora", group: "dark", zh: "极光星云", en: "Aurora", swatch: "linear-gradient(135deg,#0b132b,#22d3ee,#a855f7)" },
  { id: "starfield", group: "dark", zh: "深空繁星", en: "Starfield", swatch: "linear-gradient(135deg,#050814,#172554,#38bdf8)" },
];

export function isLightTheme(themeId?: UiThemeId): boolean {
  return themeId === "pearl" || themeId === "prismwhite";
}

export const MOONLIGHT_BUTTERFLY_DARK_SVG = `<svg viewBox="0 0 32 32" class="ml-logo-svg" aria-hidden="true">
  <defs><linearGradient id="mlWingD" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#e879f9"/></linearGradient></defs>
  <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="#0d152c" stroke="#38bdf8" stroke-width="1.2"/>
  <path d="M13 7A9 9 0 1 0 24.5 20.5A7 7 0 1 1 13 7Z" fill="#fde047" opacity="0.92"/>
  <path d="M17.5 15C12.5 9 8 13 14 17C10 20 13 24 17.5 18.5C22 24 25 20 21 17C27 13 22.5 9 17.5 15Z" fill="url(#mlWingD)" stroke="#fff" stroke-width="0.9"/>
  <circle cx="24" cy="9" r="1.2" fill="#67e8f9"/>
</svg>`;

export const MOONLIGHT_BUTTERFLY_LIGHT_SVG = `<svg viewBox="0 0 32 32" class="ml-logo-svg" aria-hidden="true">
  <defs><linearGradient id="mlWingL" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="55%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs>
  <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="#ffffff" stroke="#a855f7" stroke-width="1.3"/>
  <path d="M13 7A9 9 0 1 0 24.5 20.5A7 7 0 1 1 13 7Z" fill="#f59e0b" opacity="0.95"/>
  <path d="M17.5 15C12.5 9 8 13 14 17C10 20 13 24 17.5 18.5C22 24 25 20 21 17C27 13 22.5 9 17.5 15Z" fill="url(#mlWingL)" stroke="#4c1d95" stroke-width="0.85"/>
  <circle cx="24" cy="9" r="1.3" fill="#06b6d4"/>
</svg>`;

export const MOONLIGHT_BUTTERFLY_LOGO_SVG = MOONLIGHT_BUTTERFLY_DARK_SVG;

export function applyStudioAppearance(
  shellEl: HTMLElement,
  themeId: UiThemeId,
): void {
  const isLight = isLightTheme(themeId);
  shellEl.dataset.theme = themeId;
  shellEl.dataset.polarity = isLight ? "light" : "dark";
}
