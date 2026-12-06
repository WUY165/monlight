import { playXmasPhrase } from "../engine/sound-fx";
import {
  rollXmasBlindBox,
  XMAS_SONGS,
  XMAS_SUITES,
  XMAS_WALLPAPERS,
  type SeasonalSubTab,
  type XmasSuitePreset,
} from "../presets/vault-seasonal-xmas";
import type { SoundVoiceId, StudioRecipeExtension, XmasSnowLevel } from "../presets/vault-types";

let blindBoxBanner: { text: string; until: number } | null = null;

export function getActiveBlindBoxBanner(): string | null {
  if (!blindBoxBanner) return null;
  if (Date.now() > blindBoxBanner.until) {
    blindBoxBanner = null;
    return null;
  }
  return blindBoxBanner.text;
}

function isSuiteActive(studio: StudioRecipeExtension, s: XmasSuitePreset): boolean {
  if (s.patch.mode && studio.mode !== s.patch.mode) return false;
  if (s.patch.specialId && studio.specialId !== s.patch.specialId) return false;
  if (s.patch.dynamicId && studio.dynamicId !== s.patch.dynamicId) return false;
  if (s.patch.petId && studio.petId !== s.patch.petId) return false;
  return true;
}

export function buildXmasSuitesBar(
  doc: Document,
  isEn: boolean,
  studio: StudioRecipeExtension,
  onApplySuite: (sub: SeasonalSubTab, patch: Partial<StudioRecipeExtension>) => void,
): HTMLDivElement {
  const wrap = doc.createElement("div");
  wrap.className = "ml-xmas-suites ml-xmas-suites-host";
  for (const suite of XMAS_SUITES) {
    const b = doc.createElement("button");
    b.className = isSuiteActive(studio, suite) ? "ml-xmas-suite-btn ml-xmas-suite-active" : "ml-xmas-suite-btn";
    b.textContent = isEn ? suite.en : suite.zh;
    b.title = isEn ? `Apply ${suite.en} Christmas suite` : `一键应用「${suite.zh}」圣诞套装`;
    b.addEventListener("click", () => {
      blindBoxBanner = null;
      const v = suite.patch.soundVoice;
      if (v && v !== "none") playXmasPhrase(v, Math.max(0.28, studio.soundVolume ?? 0.3));
      onApplySuite(suite.sub, suite.patch);
    });
    wrap.appendChild(b);
  }
  const blind = doc.createElement("button");
  blind.className = "ml-xmas-suite-btn ml-xmas-blind-btn";
  blind.textContent = isEn ? "🎲 Box" : "🎲 盲盒";
  blind.title = isEn ? "Unbox a random pure-Christmas combination!" : "随机拆开一套纯圣诞惊喜盲盒搭配";
  blind.addEventListener("click", () => {
    const res = rollXmasBlindBox(studio);
    blindBoxBanner = { text: isEn ? res.labelEn : res.labelZh, until: Date.now() + 2600 };
    if (res.next.soundVoice && res.next.soundVoice !== "none") {
      playXmasPhrase(res.next.soundVoice, Math.max(0.32, studio.soundVolume ?? 0.32));
    }
    onApplySuite(res.sub, res.next);
  });
  wrap.appendChild(blind);
  return wrap;
}

export function buildAtmosphereStrip(
  doc: Document,
  isEn: boolean,
  studio: StudioRecipeExtension,
  showSnow: boolean,
  onPatch: (p: Partial<StudioRecipeExtension>) => void,
): HTMLDivElement {
  const wrap = doc.createElement("div");
  wrap.className = "ml-xmas-strip";
  if (showSnow) {
    const snowRow = doc.createElement("div");
    snowRow.className = "ml-sp-row";
    const lbl = doc.createElement("span");
    lbl.textContent = isEn ? "❄️ Ambient Snow" : "❄️ 轻飘雪";
    const pills = doc.createElement("div");
    pills.className = "ml-xmas-pill-row";
    const cur = studio.xmasSnowLevel ?? 0;
    const labels = isEn ? ["Off", "Soft", "Mid", "Lush"] : ["关", "微雪", "中雪", "纷雪"];
    ([0, 1, 2, 3] as readonly XmasSnowLevel[]).forEach((lv) => {
      const b = doc.createElement("button");
      b.className = cur === lv ? "ml-pill ml-pill-active ml-xmas-mini-pill" : "ml-pill ml-xmas-mini-pill";
      b.textContent = labels[lv]!;
      b.addEventListener("click", () => onPatch({ xmasSnowLevel: lv }));
      pills.appendChild(b);
    });
    snowRow.append(lbl, pills);
    wrap.appendChild(snowRow);
  }
  const wpRow = doc.createElement("div");
  wpRow.className = "ml-sp-row";
  const wpLbl = doc.createElement("span");
  wpLbl.textContent = isEn ? "🖼️ Stage BG" : "🖼️ 圣诞壁纸";
  const wpPills = doc.createElement("div");
  wpPills.className = "ml-xmas-pill-row";
  const curWp = studio.xmasWallpaper ?? "deep";
  for (const wp of XMAS_WALLPAPERS) {
    const b = doc.createElement("button");
    b.className = curWp === wp.id ? "ml-pill ml-pill-active ml-xmas-mini-pill" : "ml-pill ml-xmas-mini-pill";
    b.textContent = isEn ? wp.en : wp.zh;
    b.addEventListener("click", () => onPatch({ xmasWallpaper: wp.id }));
    wpPills.appendChild(b);
  }
  wpRow.append(wpLbl, wpPills);
  wrap.appendChild(wpRow);
  return wrap;
}

export function buildSongBar(
  doc: Document,
  isEn: boolean,
  studio: StudioRecipeExtension,
  onPickSound?: (v: SoundVoiceId) => void,
): HTMLDivElement {
  const row = doc.createElement("div");
  row.className = "ml-sp-row";
  const lbl = doc.createElement("span");
  lbl.textContent = isEn ? "🎵 Melody" : "🎵 八音盒";
  const right = doc.createElement("div");
  right.className = "ml-inline";
  const sel = doc.createElement("select");
  sel.className = "ml-pill ml-xmas-sel";
  const cur = studio.soundVoice ?? "jingle";
  for (const s of XMAS_SONGS) {
    const o = doc.createElement("option");
    o.value = s.id;
    o.textContent = isEn ? s.en : s.zh;
    o.selected = cur === s.id;
    sel.appendChild(o);
  }
  sel.addEventListener("change", () => {
    const next = sel.value as SoundVoiceId;
    onPickSound?.(next);
    if (next !== "none") playXmasPhrase(next, studio.soundVolume ?? 0.3);
  });
  const playBtn = doc.createElement("button");
  playBtn.className = "ml-pill ml-xmas-mini-pill";
  playBtn.textContent = isEn ? "▶" : "▶ 试奏";
  playBtn.addEventListener("click", () => playXmasPhrase(studio.soundVoice ?? "jingle", studio.soundVolume ?? 0.3));
  right.append(sel, playBtn);
  row.append(lbl, right);
  return row;
}
