import { SOUND_VOICES } from "../engine/sound-fx";
import { findVaultEntry, QUICK_PALETTES } from "../presets/vault-catalog";
import { CONSTELLATION_CATALOG } from "../presets/vault-constellations";
import { getVaultSvg } from "../presets/vault-svgs";
import type { SoundVoiceId, StudioMode, StudioRecipeExtension } from "../presets/vault-types";
import { MAX_LOADOUT_SLOTS, type AppLanguage, type VaultLoadout } from "../types/settings";
import { buildFootTuneBox, buildHeadTuneBox } from "./studio-left-sliders";

const MINUTE_STEPS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 300, 360, 420, 480];

export function formatRefreshMinutes(m: number, isEn: boolean): string {
  if (m < 60) return isEn ? `${m}m` : `${m} 分钟`;
  const h = (m / 60).toFixed(m % 60 === 0 ? 0 : 1);
  return isEn ? `${h}h` : `${h} 小时`;
}

export type LeftFootTab = "trails" | "hits" | "sound";

export interface LeftPanelCallbacks {
  lang(): AppLanguage;
  isLight?: () => boolean;
  footTab?: LeftFootTab;
  onFootTabChange?: (tab: LeftFootTab) => void;
  getLoadout(): VaultLoadout;
  getStudio(): StudioRecipeExtension;
  onPickItem(cat: StudioMode, id: string): void;
  onPickTrail(id: string): void;
  onPickHit?: (id: string) => void;
  onToggleHitOpt?: (hold: boolean, wheel: boolean) => void;
  onPickSound?: (voice: SoundVoiceId) => void;
  onSoundVolume?: (volume: number) => void;
  onTestSound?: () => void;
  onPickColor(idx: number): void;
  getOpacity?: () => number;
  onTuneStudio?: (patch: Partial<StudioRecipeExtension>, commit: boolean) => void;
  onTuneOpacity?: (opacity: number, commit: boolean) => void;
  onSpecialChange(count: number, minutes: number, motion: "dynamic" | "static"): void;
  onConstellationChange?(constellationId: string): void;
  onPetChange?(trailStyle: "paws" | "sparkles" | "none", clickReaction: boolean, scale: number): void;
  onOpenVaultFor(tab: "trails" | "hits"): void;
}

export function renderLeftPanel(
  leftTitle: HTMLElement,
  slotBtn: HTMLElement,
  tileGrid: HTMLElement,
  leftFoot: HTMLElement,
  cat: StudioMode,
  cb: LeftPanelCallbacks,
): void {
  const doc = tileGrid.ownerDocument;
  const isEn = cb.lang() === "en";
  const studio = cb.getStudio();
  const loadout = cb.getLoadout();
  const ids = (loadout[cat] ?? []).slice(0, MAX_LOADOUT_SLOTS);
  const activeId = cat === "static"
    ? studio.staticId
    : cat === "dynamic"
      ? studio.dynamicId
      : cat === "pet"
        ? (studio.petId ?? "p-calico-cat")
        : studio.specialId;

  const headMain = cat === "static"
    ? (isEn ? "1. Static" : "1. 静影指针")
    : cat === "dynamic"
      ? (isEn ? "2. Companions" : "2. 灵动伴侣")
      : cat === "pet"
        ? (isEn ? "3. Mascots" : "3. 萌宠小人")
        : (isEn ? "4. Playground" : "4. 桌面奇境");
  leftTitle.textContent = headMain;
  slotBtn.textContent = isEn ? `Vault ${ids.length}/${MAX_LOADOUT_SLOTS}` : `图鉴 ${ids.length}/${MAX_LOADOUT_SLOTS}`;

  const topZone = tileGrid.parentElement;
  if (topZone) {
    topZone.querySelector(".ml-seasonal-tabs")?.remove();
    topZone.querySelector(".ml-xmas-suites-host")?.remove();
    topZone.querySelector(".ml-head-tune-host")?.remove();
    const tuneBox = buildHeadTuneBox(doc, isEn, cat, studio, cb.getOpacity?.() ?? 1, cb.onTuneStudio, cb.onTuneOpacity);
    tuneBox.classList.add("ml-head-tune-host");
    topZone.insertBefore(tuneBox, tileGrid);
  }

  tileGrid.replaceChildren();
  const lightMode = cb.isLight?.() ?? false;
  ids.forEach((id, idx) => {
    const entry = findVaultEntry(id);
    const label = entry ? (isEn ? entry.shortEn : entry.shortZh) : id;
    const btn = doc.createElement("button");
    btn.className = id === activeId ? "ml-tile ml-tile-active" : "ml-tile";
    btn.innerHTML = `<div class="ml-tile-icon ml-pad-${idx % 6}">${getVaultSvg(id, lightMode)}</div><span class="ml-tile-label">${label}</span>`;
    btn.addEventListener("click", () => cb.onPickItem(cat, id));
    tileGrid.appendChild(btn);
  });

  leftFoot.replaceChildren();
  if (cat === "special") {
    const idx = Math.max(0, MINUTE_STEPS.indexOf(studio.specialRefreshMinutes));
    const isConst = studio.specialId === "constellation";
    const curConst = studio.constellationId ?? "scorpio";
    const constOpts = CONSTELLATION_CATALOG.map((c) =>
      `<option value="${c.id}" ${c.id === curConst ? "selected" : ""}>${isEn ? c.nameEn : c.nameZh} (${c.pts.length}★)</option>`,
    ).join("");
    leftFoot.innerHTML = `
      ${isConst ? `<div class="ml-sp-row"><span>${isEn ? "Star Map (Full)" : "定制星座 (全星数)"}</span><select id="ml-sp-const" class="ml-pill">${constOpts}</select></div>` : `<div class="ml-sp-row"><span>${isEn ? "Count (Max 20)" : "数量 (上限20)"}</span><input id="ml-sp-cnt" type="range" min="1" max="20" value="${studio.specialCount}" class="ml-range-sm" /><b>${studio.specialCount}</b></div>`}
      <div class="ml-sp-row"><span>${isEn ? "Refresh (1m~8h)" : "刷新 (1分~8h)"}</span><input id="ml-sp-min" type="range" min="0" max="${MINUTE_STEPS.length - 1}" value="${idx}" class="ml-range-sm" /><b>${formatRefreshMinutes(studio.specialRefreshMinutes, isEn)}</b></div>
      <div class="ml-sp-row"><span>${isEn ? "Target Motion" : "目标状态 (无后尾)"}</span><div class="ml-inline"><button id="ml-m-dyn" class="ml-pill ${studio.specialMotion === "dynamic" ? "ml-pill-active" : ""}">${isEn ? "Dynamic" : "动态"}</button><button id="ml-m-sta" class="ml-pill ${studio.specialMotion === "static" ? "ml-pill-active" : ""}">${isEn ? "Static" : "静态"}</button></div></div>
    `;
    leftFoot.appendChild(buildFootTuneBox(doc, isEn, "special", studio, cb.onTuneStudio));
    leftFoot.querySelector("#ml-sp-const")?.addEventListener("change", (e) => {
      cb.onConstellationChange?.((e.target as HTMLSelectElement).value);
    });
    leftFoot.querySelector("#ml-sp-cnt")?.addEventListener("input", (e) => {
      cb.onSpecialChange(Number((e.target as HTMLInputElement).value), studio.specialRefreshMinutes, studio.specialMotion);
    });
    leftFoot.querySelector("#ml-sp-min")?.addEventListener("input", (e) => {
      const m = MINUTE_STEPS[Number((e.target as HTMLInputElement).value)] ?? 15;
      cb.onSpecialChange(studio.specialCount, m, studio.specialMotion);
    });
    leftFoot.querySelector("#ml-m-dyn")?.addEventListener("click", () => cb.onSpecialChange(studio.specialCount, studio.specialRefreshMinutes, "dynamic"));
    leftFoot.querySelector("#ml-m-sta")?.addEventListener("click", () => cb.onSpecialChange(studio.specialCount, studio.specialRefreshMinutes, "static"));
    return;
  }

  if (cat === "pet") {
    const colorBar = doc.createElement("div");
    colorBar.className = "ml-color-bar";
    const colorLbl = doc.createElement("span");
    colorLbl.textContent = isEn ? "🎨 Quick Palette" : "🎨 快捷配色";
    const dotsWrap = doc.createElement("div");
    dotsWrap.className = "ml-dots-row";
    (findVaultEntry(activeId)?.palettes ?? QUICK_PALETTES[0]!).forEach((hex, idx) => {
      const dotBtn = doc.createElement("button");
      dotBtn.className = studio.colorVariantIdx === idx ? "ml-color-dot ml-color-dot-active" : "ml-color-dot";
      dotBtn.style.background = hex;
      dotBtn.addEventListener("click", () => cb.onPickColor(idx));
      dotsWrap.appendChild(dotBtn);
    });
    colorBar.append(colorLbl, dotsWrap);
    const pStyle = studio.petTrailStyle ?? "paws";
    const pReact = studio.petClickReaction ?? true;
    const pScale = studio.headScale ?? studio.petScale ?? 1;
    const petBox = doc.createElement("div");
    petBox.className = "ml-left-foot";
    petBox.innerHTML = `
      <div class="ml-sp-row"><span>${isEn ? "Runner Steps" : "专属步迹"}</span><div class="ml-inline"><button id="ml-pt-paw" class="ml-pill ${pStyle === "paws" ? "ml-pill-active" : ""}">${isEn ? "🐾Paws" : "🐾爪印"}</button><button id="ml-pt-spk" class="ml-pill ${pStyle === "sparkles" ? "ml-pill-active" : ""}">${isEn ? "✨Stars" : "✨星韵"}</button><button id="ml-pt-non" class="ml-pill ${pStyle === "none" ? "ml-pill-active" : ""}">${isEn ? "Off" : "无"}</button></div></div>
      <div class="ml-sp-row"><span>${isEn ? "Click Mood" : "点击萌动"}</span><div class="ml-inline"><button id="ml-pr-on" class="ml-pill ${pReact ? "ml-pill-active" : ""}">${isEn ? "💖Jump+FX" : "💖跃起气泡"}</button><button id="ml-pr-off" class="ml-pill ${!pReact ? "ml-pill-active" : ""}">${isEn ? "Hop" : "仅跃起"}</button><button id="ml-ps-test" class="ml-pill">${isEn ? "🔔Hear" : "🔔试声"}</button></div></div>
    `;
    petBox.appendChild(buildFootTuneBox(doc, isEn, "pet", studio, cb.onTuneStudio));
    petBox.querySelector("#ml-pt-paw")?.addEventListener("click", () => cb.onPetChange?.("paws", pReact, pScale));
    petBox.querySelector("#ml-pt-spk")?.addEventListener("click", () => cb.onPetChange?.("sparkles", pReact, pScale));
    petBox.querySelector("#ml-pt-non")?.addEventListener("click", () => cb.onPetChange?.("none", pReact, pScale));
    petBox.querySelector("#ml-pr-on")?.addEventListener("click", () => cb.onPetChange?.(pStyle, true, pScale));
    petBox.querySelector("#ml-pr-off")?.addEventListener("click", () => cb.onPetChange?.(pStyle, false, pScale));
    petBox.querySelector("#ml-ps-test")?.addEventListener("click", () => cb.onTestSound?.());
    leftFoot.append(colorBar, petBox);
    return;
  }

  const footTab = cb.footTab ?? "trails";
  const colorBar = doc.createElement("div");
  colorBar.className = "ml-color-bar";
  const colorLbl = doc.createElement("span");
  colorLbl.textContent = isEn ? "🎨 Quick Palette" : "🎨 快捷配色";
  const dotsWrap = doc.createElement("div");
  dotsWrap.className = "ml-dots-row";
  const colors = findVaultEntry(activeId)?.palettes ?? QUICK_PALETTES[0]!;
  colors.forEach((hex, idx) => {
    const dotBtn = doc.createElement("button");
    dotBtn.className = studio.colorVariantIdx === idx ? "ml-color-dot ml-color-dot-active" : "ml-color-dot";
    dotBtn.style.background = hex;
    dotBtn.title = isEn ? "Quick color" : "快捷换色";
    dotBtn.addEventListener("click", () => cb.onPickColor(idx));
    dotsWrap.appendChild(dotBtn);
  });
  colorBar.append(colorLbl, dotsWrap);

  const tabWrap = doc.createElement("div");
  tabWrap.className = "ml-dock-tabs ml-dock-tabs-full";
  const makeDockTab = (id: LeftFootTab, txt: string) => {
    const b = doc.createElement("button");
    b.className = footTab === id ? "ml-dock-tab ml-dock-tab-active" : "ml-dock-tab";
    b.textContent = txt;
    b.addEventListener("click", () => cb.onFootTabChange?.(id));
    return b;
  };
  tabWrap.append(
    makeDockTab("trails", isEn ? "🌈 Trails" : "🌈 尾羽"),
    makeDockTab("hits", isEn ? "💥 Hit" : "💥 打击"),
    makeDockTab("sound", isEn ? "🔊 Sound" : "🔊 音效"),
  );

  const subGrid = doc.createElement("div");
  subGrid.className = footTab === "sound" ? "ml-trail-grid ml-sound-grid" : "ml-trail-grid";
  if (footTab === "sound") {
    const curVoice = studio.soundVoice ?? "auto";
    for (const sv of SOUND_VOICES) {
      const sb = doc.createElement("button");
      sb.className = curVoice === sv.id ? "ml-trail-btn ml-trail-btn-active" : "ml-trail-btn";
      sb.textContent = isEn ? sv.en : sv.zh;
      sb.addEventListener("click", () => cb.onPickSound?.(sv.id));
      subGrid.appendChild(sb);
    }
    const volPct = Math.round((studio.soundVolume ?? 0.3) * 100);
    const volRow = doc.createElement("div");
    volRow.className = "ml-sp-row";
    volRow.innerHTML = `<span>${isEn ? "Vol" : "音量"} <b>${volPct}%</b></span><input id="ml-svol" type="range" min="0" max="100" value="${volPct}" class="ml-range-sm"/><button id="ml-stest" class="ml-pill">${isEn ? "🔔 Test" : "🔔 试听"}</button>`;
    volRow.querySelector("#ml-svol")?.addEventListener("input", (e) => {
      cb.onSoundVolume?.(Number((e.target as HTMLInputElement).value) / 100);
    });
    volRow.querySelector("#ml-stest")?.addEventListener("click", () => cb.onTestSound?.());
    leftFoot.append(colorBar, tabWrap, subGrid, volRow);
    return;
  }

  const isHits = footTab === "hits";
  const curSubId = isHits ? (studio.hitEffectId ?? "hit-ripple") : studio.trailId;
  const subList = (isHits ? loadout.hits : loadout.trails).slice(0, MAX_LOADOUT_SLOTS);

  for (const sid of subList) {
    const entry = findVaultEntry(sid);
    const sb = doc.createElement("button");
    sb.className = curSubId === sid ? "ml-trail-btn ml-trail-btn-active" : "ml-trail-btn";
    sb.textContent = entry ? (isEn ? entry.shortEn : entry.shortZh) : sid;
    sb.addEventListener("click", () => (isHits ? cb.onPickHit?.(sid) : cb.onPickTrail(sid)));
    subGrid.appendChild(sb);
  }

  const subTune = buildFootTuneBox(doc, isEn, isHits ? "hits" : "trails", studio, cb.onTuneStudio);
  leftFoot.append(colorBar, tabWrap, subTune, subGrid);
  if (isHits) {
    const optRow = doc.createElement("div");
    optRow.className = "ml-hit-opts";
    const holdOn = studio.holdChargeEnabled ?? true;
    const wheelOn = studio.wheelTrailEnabled ?? true;
    optRow.innerHTML = `
      <label class="ml-inline"><input id="ml-h-chg" type="checkbox" ${holdOn ? "checked" : ""}/><span>${isEn ? "🧲 Hold Ring" : "🧲 长按蓄力"}</span></label>
      <label class="ml-inline"><input id="ml-h-whl" type="checkbox" ${wheelOn ? "checked" : ""}/><span>${isEn ? "🌀 Wheel FX" : "🌀 滚轮粒子"}</span></label>
    `;
    const c1 = optRow.querySelector("#ml-h-chg") as HTMLInputElement;
    const c2 = optRow.querySelector("#ml-h-whl") as HTMLInputElement;
    c1.addEventListener("change", () => cb.onToggleHitOpt?.(c1.checked, c2.checked));
    c2.addEventListener("change", () => cb.onToggleHitOpt?.(c1.checked, c2.checked));
    leftFoot.appendChild(optRow);
  }

  const footRow = doc.createElement("div");
  footRow.className = "ml-slot-foot-row";
  const noneBtn = doc.createElement("button");
  noneBtn.className = curSubId === "none" ? "ml-pill ml-pill-active ml-none-pill" : "ml-pill ml-none-pill";
  noneBtn.textContent = isHits ? (isEn ? "🚫 No Hit" : "🚫 无点击") : (isEn ? "🚫 No Trail" : "🚫 无后尾");
  noneBtn.addEventListener("click", () => (isHits ? cb.onPickHit?.("none") : cb.onPickTrail("none")));
  const moreBtn = doc.createElement("button");
  moreBtn.className = "ml-slot-link";
  moreBtn.textContent = isHits
    ? `${loadout.hits.length}/${MAX_LOADOUT_SLOTS} · ${isEn ? "More Hit FX →" : "更多打击 →"}`
    : `${loadout.trails.length}/${MAX_LOADOUT_SLOTS} · ${isEn ? "Trails →" : "更多尾羽 →"}`;
  moreBtn.addEventListener("click", () => cb.onOpenVaultFor(isHits ? "hits" : "trails"));
  footRow.append(noneBtn, moreBtn);
  leftFoot.appendChild(footRow);
}
