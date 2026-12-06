import { playXmasPhrase } from "../engine/sound-fx";
import { findVaultEntry, QUICK_PALETTES } from "../presets/vault-catalog";
import {
  getChristmasCountdown,
  getXmasIcon,
  isXmas3DStardustGame,
  XMAS_CHARACTERS,
  XMAS_EFFECT_HEROES,
  XMAS_GAMES,
  XMAS_HITS,
  XMAS_SONGS,
  XMAS_TRAILS,
  XMAS_TREE_PALETTE_NAMES,
  type SeasonalSubTab,
} from "../presets/vault-seasonal-xmas";
import type { StudioMode, StudioRecipeExtension } from "../presets/vault-types";
import type { LeftFootTab, LeftPanelCallbacks } from "./studio-left";
import { buildFootTuneBox, buildHeadTuneBox } from "./studio-left-sliders";
import { buildAtmosphereStrip, buildSongBar, buildXmasSuitesBar, getActiveBlindBoxBanner } from "./studio-seasonal-widgets";

export interface SeasonalPanelCallbacks extends LeftPanelCallbacks {
  seasonalSub: SeasonalSubTab;
  onSeasonalSubChange(sub: SeasonalSubTab): void;
  onPatchStudio(patch: Partial<StudioRecipeExtension>): void;
  onApplySuite(sub: SeasonalSubTab, patch: Partial<StudioRecipeExtension>): void;
}

export function renderSeasonalLeftPanel(
  leftTitle: HTMLElement,
  tileGrid: HTMLElement,
  leftFoot: HTMLElement,
  cb: SeasonalPanelCallbacks,
): void {
  const doc = tileGrid.ownerDocument;
  const isEn = cb.lang() === "en";
  const studio = cb.getStudio();
  const sub = cb.seasonalSub;
  const modeCat: StudioMode = sub === "chars" ? "pet" : sub === "games" ? "special" : "dynamic";
  const cd = getChristmasCountdown();
  const activeBanner = getActiveBlindBoxBanner();

  leftTitle.replaceChildren();
  const titleTxt = doc.createTextNode(isEn ? "🎄 6. Xmas Tree " : "🎄 6. 季限星树 ");
  const eggBtn = doc.createElement("button");
  eggBtn.className = cd.isChristmasDay || activeBanner ? "ml-xmas-badge ml-xmas-egg-live" : "ml-xmas-badge ml-xmas-egg-btn";
  eggBtn.textContent = activeBanner ?? (isEn ? cd.labelEn : cd.labelZh);
  eggBtn.title = isEn ? "Click for Christmas chime!" : "点击触发圣诞八音盒祝福彩蛋";
  eggBtn.addEventListener("click", () => {
    playXmasPhrase(studio.soundVoice === "none" ? "jingle" : (studio.soundVoice ?? "jingle"), Math.max(0.35, studio.soundVolume ?? 0.35));
    eggBtn.textContent = isEn ? "🎅 Merry Xmas!" : "🎅 圣诞快乐★";
    setTimeout(() => { eggBtn.textContent = isEn ? cd.labelEn : cd.labelZh; }, 2200);
  });
  leftTitle.append(titleTxt, eggBtn);

  const topZone = tileGrid.parentElement;
  if (topZone) {
    topZone.querySelector(".ml-seasonal-tabs")?.remove();
    topZone.querySelector(".ml-xmas-suites-host")?.remove();
    topZone.querySelector(".ml-head-tune-host")?.remove();

    const subBar = doc.createElement("div");
    subBar.className = "ml-seasonal-tabs";
    const defs: readonly [SeasonalSubTab, string, string][] = [
      ["fx", "✨ 专门特效", "✨ Effects"],
      ["chars", "🎅 圣诞小人", "🎅 Chars"],
      ["games", "🎮 圣诞玩法", "🎮 Games"],
    ];
    for (const [id, zh, en] of defs) {
      const b = doc.createElement("button");
      b.className = sub === id ? "ml-seasonal-tab ml-seasonal-tab-active" : "ml-seasonal-tab";
      b.textContent = isEn ? en : zh;
      b.addEventListener("click", () => cb.onSeasonalSubChange(id));
      subBar.appendChild(b);
    }
    const suitesBar = buildXmasSuitesBar(doc, isEn, studio, cb.onApplySuite);
    const tuneBox = buildHeadTuneBox(doc, isEn, modeCat, studio, cb.getOpacity?.() ?? 1, cb.onTuneStudio, cb.onTuneOpacity);
    tuneBox.classList.add("ml-head-tune-host");
    topZone.insertBefore(subBar, tileGrid);
    topZone.insertBefore(suitesBar, tileGrid);
    topZone.insertBefore(tuneBox, tileGrid);
  }

  const list = sub === "chars" ? XMAS_CHARACTERS : sub === "games" ? XMAS_GAMES : XMAS_EFFECT_HEROES;
  const activeId = sub === "chars" ? (studio.petId ?? "xmas-pet-reindeer") : sub === "games" ? studio.specialId : studio.dynamicId;

  tileGrid.replaceChildren();
  for (const entry of list) {
    const btn = doc.createElement("button");
    btn.className = entry.id === activeId ? "ml-tile ml-tile-active ml-xmas-tile" : "ml-tile ml-xmas-tile";
    btn.title = isEn ? entry.descEn : entry.descZh;
    btn.innerHTML = `<div class="ml-tile-icon ml-xmas-icon">${getXmasIcon(entry.id)}</div><span class="ml-tile-label">${isEn ? entry.shortEn : entry.shortZh}</span>`;
    btn.addEventListener("click", () => cb.onPickItem(modeCat, entry.id));
    tileGrid.appendChild(btn);
  }

  leftFoot.replaceChildren();
  const isStardust3D = sub === "games" && isXmas3DStardustGame(activeId);
  if (isStardust3D) {
    const palGrid = doc.createElement("div");
    palGrid.className = "ml-xmas-color-grid";
    XMAS_TREE_PALETTE_NAMES.forEach((p, idx) => {
      const b = doc.createElement("button");
      b.className = studio.colorVariantIdx === idx ? "ml-trail-btn ml-trail-btn-active" : "ml-trail-btn";
      b.textContent = isEn ? p.en : p.zh;
      b.addEventListener("click", () => cb.onPickColor(idx));
      palGrid.appendChild(b);
    });
    leftFoot.appendChild(palGrid);
  } else {
    const colorBar = doc.createElement("div");
    colorBar.className = "ml-color-bar";
    const colorLbl = doc.createElement("span");
    colorLbl.textContent = isEn ? "🎄 Xmas Palette" : "🎄 圣诞配色";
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
    leftFoot.appendChild(colorBar);
  }

  leftFoot.appendChild(buildAtmosphereStrip(doc, isEn, studio, sub !== "games", cb.onPatchStudio));

  if (sub === "games") {
    const showCnt = !isStardust3D || activeId === "xmas-play-hologift";
    const box = doc.createElement("div");
    box.className = "ml-left-foot";
    const tipText = activeId === "xmas-play-sleigh"
      ? (isEn ? "🦌 Graceful 3D U-turns · Collect wish lanterns · Click fireworks" : "🦌 领航真3D弧线优雅转身 · 集星愿灯召唤伴蝶 · 左键烟花 · 滚轮冲刺")
      : activeId === "xmas-play-globe"
        ? (isEn ? "🔮 Shake cursor for 3D blizzard · Click to summon butterflies" : "🔮 快速晃动鼠标摇起 3D 钻石暴风雪 · 左键球内化蝶 · 滚轮拨转盘")
        : activeId === "xmas-play-ribbon"
          ? (isEn ? "❄️ Chime crystal bells · Hold-drag ribbon & release to bloom" : "❄️ 滑过冰晶雪花铃奏八音盒 · 按住左键空中画星轨、松手全线化蝶")
          : isStardust3D
            ? (isEn ? "🎆 Left-click fireworks · Wheel spin/vortex · Desktop-only" : "🎆 左键放3D星沙烟花 · 滚轮旋转/引力漩涡 · 桌面底层不挡办公")
            : activeId === "xmas-play-gifts"
              ? (isEn ? "🎁 Catch boxes · 🌟 Golden Royal Gift = +3 bonus burst!" : "🎁 滑过/点击拆礼盒 · 🌟 稀有皇家金礼盒触发双环星爆")
              : (isEn ? "⛄ Click pops 3 snowman outfits · Wheel swirls aurora snow!" : "⛄ 点击轮换3款装扮雪人 · 滚轮卷起极光风雪漩涡");
    box.innerHTML = `
      ${showCnt ? `<div class="ml-sp-row"><span>${isEn ? "Xmas Density" : "元素数量 (上限20)"}</span><input id="ml-xm-cnt" type="range" min="1" max="20" value="${studio.specialCount}" class="ml-range-sm" /><b>${studio.specialCount}</b></div>` : ""}
      <div class="ml-sp-row"><span>${isEn ? "Scene Motion" : "玩法状态"}</span><div class="ml-inline"><button id="ml-xm-dyn" class="ml-pill ${studio.specialMotion === "dynamic" ? "ml-pill-active" : ""}">${isEn ? "Dynamic" : "动态"}</button><button id="ml-xm-sta" class="ml-pill ${studio.specialMotion === "static" ? "ml-pill-active" : ""}">${isEn ? "Static" : "静态"}</button></div></div>
      <div class="ml-xmas-tip">${tipText}</div>
    `;
    box.appendChild(buildSongBar(doc, isEn, studio, cb.onPickSound));
    box.appendChild(buildFootTuneBox(doc, isEn, "special", studio, cb.onTuneStudio));
    box.querySelector("#ml-xm-cnt")?.addEventListener("input", (e) => {
      cb.onSpecialChange(Number((e.target as HTMLInputElement).value), studio.specialRefreshMinutes, studio.specialMotion);
    });
    box.querySelector("#ml-xm-dyn")?.addEventListener("click", () => cb.onSpecialChange(studio.specialCount, studio.specialRefreshMinutes, "dynamic"));
    box.querySelector("#ml-xm-sta")?.addEventListener("click", () => cb.onSpecialChange(studio.specialCount, studio.specialRefreshMinutes, "static"));
    leftFoot.appendChild(box);
    return;
  }

  if (sub === "chars") {
    const pStyle = studio.petTrailStyle ?? "sparkles";
    const pReact = studio.petClickReaction ?? true;
    const pScale = studio.headScale ?? studio.petScale ?? 1;
    const petBox = doc.createElement("div");
    petBox.className = "ml-left-foot";
    petBox.innerHTML = `
      <div class="ml-sp-row"><span>${isEn ? "Festive Steps" : "圣诞步迹"}</span><div class="ml-inline"><button id="ml-xp-spk" class="ml-pill ${pStyle === "sparkles" ? "ml-pill-active" : ""}">${isEn ? "✨Stars" : "✨星韵"}</button><button id="ml-xp-paw" class="ml-pill ${pStyle === "paws" ? "ml-pill-active" : ""}">${isEn ? "🐾Paws" : "🐾脚印"}</button><button id="ml-xp-non" class="ml-pill ${pStyle === "none" ? "ml-pill-active" : ""}">${isEn ? "Off" : "无"}</button></div></div>
      <div class="ml-sp-row"><span>${isEn ? "Click Cheer" : "点击互动"}</span><div class="ml-inline"><button id="ml-xr-on" class="ml-pill ${pReact ? "ml-pill-active" : ""}">${isEn ? "🎄Jump+FX" : "🎄跃起祝福"}</button><button id="ml-xr-off" class="ml-pill ${!pReact ? "ml-pill-active" : ""}">${isEn ? "Hop" : "仅跃起"}</button></div></div>
    `;
    petBox.appendChild(buildSongBar(doc, isEn, studio, cb.onPickSound));
    petBox.appendChild(buildFootTuneBox(doc, isEn, "pet", studio, cb.onTuneStudio));
    petBox.querySelector("#ml-xp-spk")?.addEventListener("click", () => cb.onPetChange?.("sparkles", pReact, pScale));
    petBox.querySelector("#ml-xp-paw")?.addEventListener("click", () => cb.onPetChange?.("paws", pReact, pScale));
    petBox.querySelector("#ml-xp-non")?.addEventListener("click", () => cb.onPetChange?.("none", pReact, pScale));
    petBox.querySelector("#ml-xr-on")?.addEventListener("click", () => cb.onPetChange?.(pStyle, true, pScale));
    petBox.querySelector("#ml-xr-off")?.addEventListener("click", () => cb.onPetChange?.(pStyle, false, pScale));
    leftFoot.appendChild(petBox);
    return;
  }

  const footTab: LeftFootTab = cb.footTab ?? "trails";
  const tabWrap = doc.createElement("div");
  tabWrap.className = "ml-dock-tabs ml-dock-tabs-full";
  const mkTab = (id: LeftFootTab, txt: string) => {
    const b = doc.createElement("button");
    b.className = footTab === id ? "ml-dock-tab ml-dock-tab-active" : "ml-dock-tab";
    b.textContent = txt;
    b.addEventListener("click", () => cb.onFootTabChange?.(id));
    return b;
  };
  tabWrap.append(mkTab("trails", isEn ? "❄️ Trails" : "❄️ 圣诞尾羽"), mkTab("hits", isEn ? "🎁 Hits" : "🎁 圣诞点击"), mkTab("sound", isEn ? "🔔 Songs" : "🔔 三曲铃声"));

  if (footTab === "sound") {
    const songGrid = doc.createElement("div");
    songGrid.className = "ml-trail-grid";
    const cur = studio.soundVoice ?? "jingle";
    for (const s of XMAS_SONGS) {
      const sb = doc.createElement("button");
      sb.className = cur === s.id ? "ml-trail-btn ml-trail-btn-active" : "ml-trail-btn";
      sb.textContent = isEn ? s.en : s.zh;
      sb.addEventListener("click", () => { cb.onPickSound?.(s.id); if (s.id !== "none") playXmasPhrase(s.id, studio.soundVolume ?? 0.3); });
      songGrid.appendChild(sb);
    }
    const volPct = Math.round((studio.soundVolume ?? 0.3) * 100);
    const volRow = doc.createElement("div");
    volRow.className = "ml-sp-row";
    volRow.innerHTML = `<span>${isEn ? "Vol" : "音量"} <b>${volPct}%</b></span><input id="ml-xj-vol" type="range" min="0" max="100" value="${volPct}" class="ml-range-sm"/><button id="ml-xj-test" class="ml-pill">${isEn ? "🎵 Play" : "🎵 试奏乐句"}</button>`;
    volRow.querySelector("#ml-xj-vol")?.addEventListener("input", (e) => cb.onSoundVolume?.(Number((e.target as HTMLInputElement).value) / 100));
    volRow.querySelector("#ml-xj-test")?.addEventListener("click", () => playXmasPhrase(studio.soundVoice ?? "jingle", studio.soundVolume ?? 0.3));
    leftFoot.append(tabWrap, songGrid, volRow);
    return;
  }

  const isHits = footTab === "hits";
  const curSubId = isHits ? (studio.hitEffectId ?? "hit-xmas-gift") : studio.trailId;
  const subGrid = doc.createElement("div");
  subGrid.className = "ml-trail-grid";
  for (const item of isHits ? XMAS_HITS : XMAS_TRAILS) {
    const sb = doc.createElement("button");
    sb.className = curSubId === item.id ? "ml-trail-btn ml-trail-btn-active" : "ml-trail-btn";
    sb.textContent = isEn ? item.shortEn : item.shortZh;
    sb.title = isEn ? item.descEn : item.descZh;
    sb.addEventListener("click", () => (isHits ? cb.onPickHit?.(item.id) : cb.onPickTrail(item.id)));
    subGrid.appendChild(sb);
  }
  const subTune = buildFootTuneBox(doc, isEn, isHits ? "hits" : "trails", studio, cb.onTuneStudio);
  const noneBtn = doc.createElement("button");
  noneBtn.className = curSubId === "none" ? "ml-pill ml-pill-active ml-none-pill" : "ml-pill ml-none-pill";
  noneBtn.textContent = isHits ? (isEn ? "🚫 No Hit" : "🚫 无点击") : (isEn ? "🚫 No Trail" : "🚫 无尾羽");
  noneBtn.addEventListener("click", () => (isHits ? cb.onPickHit?.("none") : cb.onPickTrail("none")));
  const footRow = doc.createElement("div");
  footRow.className = "ml-slot-foot-row";
  footRow.append(noneBtn);
  leftFoot.append(tabWrap, subTune, subGrid, footRow);
}

export function resolveSeasonalSubFromStudio(studio: StudioRecipeExtension): SeasonalSubTab {
  return studio.mode === "pet" ? "chars" : studio.mode === "special" ? "games" : "fx";
}
