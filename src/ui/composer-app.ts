import "./styles.css";
import type { PlatformBridge } from "../bridge/tauri-bridge";
import { playMouseSound } from "../engine/sound-fx";
import { getDefaultBuiltinRecipe } from "../presets/vault-bundles";
import { findVaultEntry } from "../presets/vault-catalog";
import { isSeasonalXmasStudio, patchStudioForSeasonalTab, type SeasonalSubTab } from "../presets/vault-seasonal-xmas";
import { APP_VERSION, DEFAULT_STUDIO_EXT, type StudioMode, type StudioRecipeExtension } from "../presets/vault-types";
import type { EffectRecipe } from "../types/recipe";
import { DEFAULT_APP_SETTINGS, DEFAULT_VAULT_LOADOUT, type AppLanguage, type AppSettings } from "../types/settings";
import { formatRefreshMinutes, renderLeftPanel, type LeftFootTab, type LeftPanelCallbacks } from "./studio-left";
import { showSafetyConfirmModal } from "./studio-safety-modal";
import { renderSeasonalLeftPanel, resolveSeasonalSubFromStudio } from "./studio-seasonal";
import { syncNativeStaticCursor } from "./native-static-cursor";
import { openGitHubUrl } from "./sandbox-dock";
import { renderSettingsDrawer } from "./studio-settings";
import { applySettingsToStage, subscribeComposerVisibility } from "./studio-settings-display";
import { mountStagePreview } from "./studio-stage";
import { applyStudioAppearance, isLightTheme, MOONLIGHT_BUTTERFLY_DARK_SVG, MOONLIGHT_BUTTERFLY_LIGHT_SVG } from "./studio-themes";
import { renderVaultOverlay, type VaultTab } from "./studio-vault";

export interface ComposerAppHandle {
  cancelPreview(): Promise<void>;
  destroy(): void;
}

export function mountComposerApp(
  container: HTMLElement,
  bridge: PlatformBridge,
  options?: { onClose?: () => void },
): ComposerAppHandle {
  const doc = container.ownerDocument;
  const win = doc.defaultView ?? window;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string) => {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    return node;
  };
  const shell = el("aside", "ml-studio-shell");

  let settings: AppSettings = structuredClone(DEFAULT_APP_SETTINGS);
  let draftRecipe: EffectRecipe = structuredClone(getDefaultBuiltinRecipe());
  let studio: StudioRecipeExtension = { ...DEFAULT_STUDIO_EXT };
  let activeTop: StudioMode | "gallery" | "seasonal" = "static";
  let seasonalSub: SeasonalSubTab = "fx";
  let vaultTab: VaultTab = "static";
  let footTab: LeftFootTab = "trails";
  let paused = false;
  let lastEscMs = 0;

  const lang = (): AppLanguage => settings.language ?? "zh-CN";
  const loadout = () => settings.vaultLoadout ?? DEFAULT_VAULT_LOADOUT;

  const header = el("header", "ml-studio-header");
  const brand = el("div", "ml-inline");
  const logoWrap = el("span", "ml-logo-wrap"); logoWrap.innerHTML = MOONLIGHT_BUTTERFLY_DARK_SVG;
  const brandTitle = el("strong", "ml-brand-name"); brandTitle.textContent = "Monlight";
  const brandVer = el("span", "ml-brand-ver"); brandVer.textContent = `STUDIO ${APP_VERSION}`;
  const ghBtn = el("button", "ml-gh-pill"); ghBtn.textContent = "⭐ GitHub";
  ghBtn.addEventListener("click", () => openGitHubUrl(bridge));
  brand.append(logoWrap, brandTitle, brandVer, ghBtn);

  const navGroup = el("nav", "ml-studio-nav");
  const rightActions = el("div", "ml-inline");
  const focusBtn = el("button", "ml-btn"); const muteBtn = el("button", "ml-btn");
  const pauseBtn = el("button", "ml-btn"); const settingsBtn = el("button", "ml-btn");
  rightActions.append(focusBtn, muteBtn, pauseBtn, settingsBtn); header.append(brand, navGroup, rightActions);

  const body = el("div", "ml-studio-body");
  const leftCol = el("div", "ml-studio-left"); const leftTopWrap = el("div", "ml-zone");
  const leftHead = el("div", "ml-left-head"); const leftTitle = el("span"); const leftCaps = el("div", "ml-left-caps");
  const bundleBtn = el("button", "ml-cap ml-cap-accent"); const slotBtn = el("button", "ml-cap");
  leftCaps.append(bundleBtn, slotBtn); leftHead.append(leftTitle, leftCaps);
  const tileGrid = el("div", "ml-tile-grid"); leftTopWrap.append(leftHead, tileGrid);
  const leftFoot = el("div", "ml-zone ml-left-foot"); leftCol.append(leftTopWrap, leftFoot);

  const stageCol = el("div", "ml-studio-stage"); const canvas = el("canvas", "ml-stage-canvas");
  const hudLeft = el("span", "ml-stage-hud ml-hud-left"); const hudRightWrap = el("div", "ml-hud-right-wrap");
  const respawnBtn = el("button", "ml-btn"); const hudRight = el("span", "ml-stage-hud");
  hudRightWrap.append(respawnBtn, hudRight);

  const vaultOverlay = el("div", "ml-vault-overlay"); vaultOverlay.style.display = "none";
  const drawerOverlay = el("div", "ml-drawer-backdrop"); drawerOverlay.style.display = "none";
  stageCol.append(canvas, hudLeft, hudRightWrap, vaultOverlay, drawerOverlay);
  body.append(leftCol, stageCol); shell.append(header, body); container.appendChild(shell);

  const stagePreview = mountStagePreview(canvas);
  let vaultHidden = false;
  let setVaultWindowHidden: ((hidden: boolean) => void) | null = null;
  const unsubVis = subscribeComposerVisibility(win, stagePreview, (hidden) => {
    vaultHidden = hidden;
    setVaultWindowHidden?.(hidden);
  });

  const syncLiveAndPersist = (persistToActive = true) => {
    draftRecipe = { ...draftRecipe, id: "studio-active", name: `Monlight v${APP_VERSION}`, builtin: false, layers: {}, studio: { ...studio } };
    stagePreview.setRecipe(draftRecipe);
    syncNativeStaticCursor(bridge, draftRecipe, settings, paused);
    void bridge.previewRecipe(draftRecipe);
    if (persistToActive) {
      void bridge.saveRecipe(draftRecipe).then((saved) => bridge.setActiveRecipe(saved.id)).catch(() => {});
    }
  };

  const guardSpecialPick = (specialId: string, onAllowed: () => void) => {
    if (specialId !== "stealth-invisible" && specialId !== "cursor-bumper") { onAllowed(); return; }
    showSafetyConfirmModal(shell, specialId, settings.toggleHotkey, lang(), onAllowed);
  };
  let lastWindowLight: boolean | null = null;

  const renderAll = () => {
    const isEn = lang() === "en";
    const themeId = settings.uiTheme ?? "aurora";
    const lightMode = isLightTheme(themeId);
    applyStudioAppearance(shell, themeId);
    logoWrap.innerHTML = lightMode ? MOONLIGHT_BUTTERFLY_LIGHT_SVG : MOONLIGHT_BUTTERFLY_DARK_SVG;
    stagePreview.setLightMode(lightMode);
    if (lastWindowLight !== lightMode) { lastWindowLight = lightMode; void bridge.setWindowAppearance?.(lightMode); }
    bundleBtn.textContent = isEn ? "🎁 Mix" : "🎁 套餐";
    const shieldOn = settings.officeFocusShield ?? true;
    focusBtn.textContent = shieldOn ? (isEn ? "🛡️ Focus" : "🛡️ 专注") : (isEn ? "🎉 Full" : "🎉 全开");
    focusBtn.title = isEn ? "Smart Office Focus Shield (auto-quiet inside app windows)" : "办公专注护盾：开启后在网页/软件内自动静音并柔化点击，桌面满血恢复";
    ghBtn.title = isEn ? "Star Monlight on GitHub (github.com/WUY165/monlight)" : "访问开源主页并点亮 Star ⭐ (github.com/WUY165/monlight)";
    muteBtn.textContent = settings.muteSounds ? (isEn ? "🔇 Muted" : "🔇 静音") : (isEn ? "🔊 Sound" : "🔊 音效");
    muteBtn.title = isEn ? "Toggle global sound mute" : "全局一键静音 / 恢复音效";
    pauseBtn.textContent = paused ? (isEn ? "Resume" : "恢复") : (isEn ? "Pause" : "暂停");
    settingsBtn.textContent = isEn ? "⚙️ Settings" : "⚙️ 设置";
    respawnBtn.textContent = (activeTop === "seasonal" && seasonalSub === "games" && studio.specialId === "xmas-play-lights")
      ? (isEn ? "🌠 Re-Swirl" : "🌠 重播聚树")
      : (isEn ? "↻ Respawn" : "↻ 立即刷新");
    respawnBtn.style.display = (activeTop === "special" || (activeTop === "seasonal" && seasonalSub === "games")) ? "inline-flex" : "none";
    const xmasWp = activeTop === "seasonal" ? (studio.xmasWallpaper ?? "deep") : "inherit";
    if (xmasWp !== "inherit") stageCol.dataset.xmasWp = xmasWp; else delete stageCol.dataset.xmasWp;

    navGroup.replaceChildren();
    const tabs: { id: StudioMode | "gallery" | "seasonal"; no: string; zh: string; en: string; cls?: string }[] = [
      { id: "static", no: "01", zh: "静影指针", en: "Static" },
      { id: "dynamic", no: "02", zh: "灵动伴侣", en: "Companion" },
      { id: "pet", no: "03", zh: "萌宠小人", en: "Mascots" },
      { id: "special", no: "04", zh: "桌面奇境", en: "Playground" },
      { id: "gallery", no: "05", zh: "幻光图鉴", en: "Vault" },
      { id: "seasonal", no: "06", zh: "季限星树", en: "Xmas Tree", cls: "ml-nav-seasonal" },
    ];
    for (const tab of tabs) {
      const b = doc.createElement("button");
      b.className = `${activeTop === tab.id ? "ml-nav-btn ml-nav-btn-active" : "ml-nav-btn"}${tab.cls ? ` ${tab.cls}` : ""}`;
      b.innerHTML = `<span class="ml-nav-idx">${tab.no}</span><span>${isEn ? tab.en : tab.zh}</span>`;
      b.addEventListener("click", () => {
        activeTop = tab.id;
        if (tab.id === "seasonal") { studio = patchStudioForSeasonalTab(studio, seasonalSub); syncLiveAndPersist(); }
        else if (tab.id !== "gallery") { studio = { ...studio, mode: tab.id }; syncLiveAndPersist(); }
        renderAll();
      });
      navGroup.appendChild(b);
    }

    const patchStudio = (patch: Partial<StudioRecipeExtension>) => { studio = { ...studio, ...patch }; syncLiveAndPersist(); renderAll(); };
    const leftCb: LeftPanelCallbacks = {
      lang, isLight: () => isLightTheme(settings.uiTheme), footTab,
      onFootTabChange: (t) => { footTab = t; renderAll(); },
      getLoadout: loadout, getStudio: () => studio,
      onPickItem: (pickedCat, id) => {
        if (pickedCat === "special") guardSpecialPick(id, () => patchStudio({ mode: "special", specialId: id }));
        else patchStudio(pickedCat === "static" ? { mode: "static", staticId: id } : pickedCat === "pet" ? { mode: "pet", petId: id } : { mode: "dynamic", dynamicId: id });
      },
      onPickTrail: (id) => patchStudio({ trailId: id }),
      onPickHit: (id) => patchStudio({ hitEffectId: id }),
      onToggleHitOpt: (hold, wheel) => patchStudio({ holdChargeEnabled: hold, wheelTrailEnabled: wheel }),
      onPickSound: (voice) => { patchStudio({ soundVoice: voice }); if (!settings.muteSounds) playMouseSound(voice, studio.soundVolume ?? 0.3, "left", studio); },
      onSoundVolume: (vol) => { studio = { ...studio, soundVolume: vol }; syncLiveAndPersist(true); },
      onTestSound: () => { if (!settings.muteSounds) playMouseSound(studio.soundVoice ?? "auto", studio.soundVolume ?? 0.3, "left", studio); },
      onPickColor: (idx) => patchStudio({ colorVariantIdx: idx }),
      getOpacity: () => settings.effectOpacity ?? 1,
      onTuneStudio: (patch, commit) => { studio = { ...studio, ...patch }; syncLiveAndPersist(commit); },
      onTuneOpacity: (opacity, commit) => { settings = { ...settings, effectOpacity: opacity }; applySettingsToStage(stagePreview, settings); if (commit) void bridge.saveSettings(settings); },
      onSpecialChange: (c, m, mo) => patchStudio({ specialCount: c, specialRefreshMinutes: m, specialMotion: mo }),
      onConstellationChange: (cid) => patchStudio({ constellationId: cid }),
      onPetChange: (pt, pr, ps) => patchStudio({ petTrailStyle: pt, petClickReaction: pr, petScale: ps }),
      onOpenVaultFor: (tab) => { vaultTab = tab; activeTop = "gallery"; renderAll(); },
    };
    const isSeasonal = activeTop === "seasonal";
    leftCaps.style.display = isSeasonal ? "none" : "inline-flex";
    if (activeTop === "seasonal") {
      renderSeasonalLeftPanel(leftTitle, tileGrid, leftFoot, { ...leftCb, seasonalSub, onPatchStudio: patchStudio,
        onApplySuite: (nextSub, patch) => { seasonalSub = nextSub; patchStudio(patch); },
        onSeasonalSubChange: (nextSub) => { seasonalSub = nextSub; studio = patchStudioForSeasonalTab(studio, nextSub); syncLiveAndPersist(); renderAll(); } });
    } else {
      const cat: StudioMode = activeTop === "gallery" ? (vaultTab === "special" || vaultTab === "dynamic" || vaultTab === "pet" ? vaultTab : "static") : activeTop;
      renderLeftPanel(leftTitle, slotBtn, tileGrid, leftFoot, cat, leftCb);
    }

    const isGal = activeTop === "gallery";
    vaultOverlay.style.display = isGal ? "flex" : "none";
    if (!isGal) {
      setVaultWindowHidden = null;
      if (vaultOverlay.childElementCount > 0) vaultOverlay.replaceChildren();
    } else {
      const vaultHandle = renderVaultOverlay(vaultOverlay, vaultTab, (nextTab) => { vaultTab = nextTab; renderAll(); }, {
        getLang: lang, isLight: () => isLightTheme(settings.uiTheme), getLoadout: loadout, getStudio: () => studio,
        getCustomBundles: () => settings.customBundles ?? [],
        onApplyBundle: (b, syncPolarity) => {
          if (syncPolarity) { settings = { ...settings, uiTheme: b.suggestedPolarity === "light" ? "pearl" : "aurora" }; void bridge.saveSettings(settings); }
          patchStudio({ ...b.studio }); if (!settings.muteSounds) playMouseSound(studio.soundVoice ?? "auto", studio.soundVolume ?? 0.3, "left", studio);
        },
        onSaveCustomBundle: (b) => { settings = { ...settings, customBundles: [...(settings.customBundles ?? []), b] }; void bridge.saveSettings(settings); },
        onDeleteCustomBundle: (id) => { settings = { ...settings, customBundles: (settings.customBundles ?? []).filter((x) => x.id !== id) }; void bridge.saveSettings(settings); },
        onLoadoutChange: (next) => { settings = { ...settings, vaultLoadout: next }; void bridge.saveSettings(settings); renderAll(); },
        onSelectFromVault: (t, id) => {
          if (t === "special") guardSpecialPick(id, () => { studio.specialId = id; syncLiveAndPersist(); });
          else if (t === "trails" || t === "hits" || t === "static" || t === "dynamic" || t === "pet") {
            if (t === "trails") studio.trailId = id; else if (t === "hits") { studio.hitEffectId = id; footTab = "hits"; } else if (t === "static") studio.staticId = id; else if (t === "pet") studio.petId = id; else studio.dynamicId = id;
            syncLiveAndPersist();
          }
        },
        onCloseGallery: () => { syncTopFromStudio(); renderAll(); },
      });
      setVaultWindowHidden = vaultHandle.setWindowHidden;
      vaultHandle.setWindowHidden(vaultHidden);
    }

    const curEntryId = studio.mode === "static" ? studio.staticId : studio.mode === "dynamic" ? studio.dynamicId : studio.mode === "pet" ? (studio.petId ?? "p-calico-cat") : studio.specialId;
    const activeEntry = findVaultEntry(curEntryId);
    const trEntry = studio.trailId === "none" ? null : findVaultEntry(studio.trailId);
    const hitEntry = (studio.hitEffectId ?? "hit-ripple") === "none" ? null : findVaultEntry(studio.hitEffectId ?? "hit-ripple");
    hudLeft.textContent = activeEntry ? (isEn ? activeEntry.shortEn : activeEntry.shortZh) : draftRecipe.name;
    hudLeft.title = activeEntry ? (isEn ? activeEntry.descEn : activeEntry.descZh) : "";
    const petTrail = (studio.petTrailStyle ?? "paws") === "paws" ? (isEn ? "Paws" : "爪印") : (studio.petTrailStyle ?? "paws") === "sparkles" ? (isEn ? "Stars" : "星韵") : (isEn ? "Clean" : "纯净");
    hudRight.textContent = studio.mode === "special" ? `${isEn ? "Refresh" : "周期"}: ${formatRefreshMinutes(studio.specialRefreshMinutes, isEn)}`
      : studio.mode === "pet" ? `${isEn ? "Mascot FX" : "萌宠专属"} · ${petTrail}`
        : `${trEntry ? (isEn ? trEntry.shortEn : trEntry.shortZh) : (isEn ? "No Trail" : "无尾羽")} · ${hitEntry ? (isEn ? hitEntry.shortEn : hitEntry.shortZh) : (isEn ? "No Hit" : "无点击")}`;
  };

  const syncTopFromStudio = () => {
    if (isSeasonalXmasStudio(studio)) { activeTop = "seasonal"; seasonalSub = resolveSeasonalSubFromStudio(studio); }
    else activeTop = studio.mode;
  };
  bundleBtn.addEventListener("click", () => { vaultTab = "bundles"; activeTop = "gallery"; renderAll(); });
  slotBtn.addEventListener("click", () => { vaultTab = activeTop === "gallery" ? vaultTab : activeTop === "seasonal" ? "dynamic" : activeTop; activeTop = "gallery"; renderAll(); });
  const quickSaveSetting = (patch: Partial<AppSettings>) => {
    const next: AppSettings = { ...settings, ...patch };
    settings = next; applySettingsToStage(stagePreview, next); renderAll();
    void bridge.saveSettings(next).then((s) => { settings = s; applySettingsToStage(stagePreview, s); renderAll(); }).catch(() => {});
  };
  respawnBtn.addEventListener("click", () => stagePreview.respawnSpecial());
  focusBtn.addEventListener("click", () => quickSaveSetting({ officeFocusShield: !(settings.officeFocusShield ?? true) }));
  muteBtn.addEventListener("click", () => quickSaveSetting({ muteSounds: !settings.muteSounds }));
  pauseBtn.addEventListener("click", () => void bridge.togglePause().then((st) => { paused = st.paused; stagePreview.setPaused(paused); renderAll(); }));
  settingsBtn.addEventListener("click", () => {
    drawerOverlay.style.display = "flex";
    renderSettingsDrawer(drawerOverlay, {
      getSettings: () => settings,
      onSaveSettings: async (next) => { settings = await bridge.saveSettings(next); applySettingsToStage(stagePreview, settings); syncNativeStaticCursor(bridge, draftRecipe, settings, paused); renderAll(); },
      onPreviewDisplay: (opts) => stagePreview.setDisplayOptions(opts),
      onOpenGitHub: () => openGitHubUrl(bridge),
      onCloseDrawer: () => { drawerOverlay.style.display = "none"; },
    });
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    const now = Date.now();
    if (now - lastEscMs < 600) {
      if (studio.specialId === "stealth-invisible" || studio.specialId === "cursor-bumper") {
        studio = { ...studio, mode: "static", specialId: "firework-spark" }; activeTop = "static"; syncLiveAndPersist(); renderAll();
      } else if (settings.hideSystemCursor !== false) {
        const next: AppSettings = { ...settings, hideSystemCursor: false }; settings = next;
        void bridge.saveSettings(next).then((saved) => { settings = saved; renderAll(); }).catch(() => {}); renderAll();
      }
    }
    lastEscMs = now;
  };
  win.addEventListener("keydown", onKeyDown);

  const unsub = bridge.onStateChanged((st) => {
    paused = st.paused; stagePreview.setPaused(paused);
    if (st.activeRecipeId !== draftRecipe.id) {
      void bridge.listRecipes().then((all) => {
        const nextActive = all.find((r) => r.id === st.activeRecipeId);
        if (!nextActive) return;
        draftRecipe = structuredClone(nextActive); studio = { ...nextActive.studio }; syncTopFromStudio(); stagePreview.setRecipe(draftRecipe); renderAll();
      }).catch(() => {});
    }
    void bridge.getSettings().then((s) => { settings = s; applySettingsToStage(stagePreview, s); renderAll(); }).catch(() => {});
    renderAll();
  });
  void Promise.all([bridge.getSettings(), bridge.listRecipes(), bridge.getAppState()]).then(([s, all, st]) => {
    settings = s; paused = st.paused; stagePreview.setPaused(paused); applySettingsToStage(stagePreview, s);
    const active = all.find((r) => r.id === st.activeRecipeId) ?? getDefaultBuiltinRecipe();
    draftRecipe = structuredClone(active);
    if (active.studio) { studio = { ...active.studio }; syncTopFromStudio(); } else { syncLiveAndPersist(false); }
    stagePreview.setRecipe(draftRecipe); renderAll();
  });
  renderAll();
  return {
    async cancelPreview() { await bridge.previewRecipe(null); },
    destroy() { unsub(); unsubVis(); win.removeEventListener("keydown", onKeyDown); stagePreview.destroy(); vaultOverlay.replaceChildren(); shell.remove(); options?.onClose?.(); },
  };
}
