import { BUILTIN_BUNDLES, type PresetBundle } from "../presets/vault-bundles";
import {
  DYNAMIC_VAULT,
  getCatalogByCategory,
  HIT_VAULT,
  PET_VAULT,
  SPECIAL_VAULT,
  STATIC_VAULT,
  toggleLoadoutSlot,
  TRAIL_VAULT,
} from "../presets/vault-catalog";
import { getItemSubCat, TAB_SUBCATS } from "../presets/vault-subcats";
import type { StudioRecipeExtension } from "../presets/vault-types";
import { MAX_LOADOUT_SLOTS, type AppLanguage, type VaultLoadout } from "../types/settings";
import { renderBundlesPanel } from "./studio-bundles";
import { createVaultLiveJob, mountVaultLiveLoop, triggerVaultJobHover, type VaultCardLiveJob, type VaultLiveLoopHandle } from "./studio-vault-live";

export type VaultTab = "bundles" | keyof VaultLoadout;

export interface VaultOverlayHandle {
  setWindowHidden(hidden: boolean): void;
}

export interface VaultOverlayCallbacks {
  getLang(): AppLanguage;
  isLight?: () => boolean;
  getLoadout(): VaultLoadout;
  getStudio?: () => StudioRecipeExtension;
  getCustomBundles?: () => PresetBundle[];
  onApplyBundle?: (b: PresetBundle, syncPolarity: boolean) => void;
  onSaveCustomBundle?: (b: PresetBundle) => void;
  onDeleteCustomBundle?: (id: string) => void;
  onLoadoutChange(next: VaultLoadout): void;
  onSelectFromVault(tab: VaultTab, id: string): void;
  onCloseGallery(): void;
}

export function renderVaultOverlay(
  host: HTMLElement,
  activeTab: VaultTab,
  onTabChange: (t: VaultTab) => void,
  cb: VaultOverlayCallbacks,
): VaultOverlayHandle {
  const doc = host.ownerDocument;
  const isEn = cb.getLang() === "en";
  let subCatFilter = "all";
  let liveLoop: VaultLiveLoopHandle | null = null;
  let windowHidden = false;

  host.replaceChildren();

  const header = doc.createElement("div");
  header.className = "ml-vault-header";
  const tabsRow = doc.createElement("div");
  tabsRow.className = "ml-vault-tabs6";

  const bundleCount = BUILTIN_BUNDLES.length + (cb.getCustomBundles?.().length ?? 0);
  const tabDefs: { id: VaultTab; zh: string; en: string }[] = [
    { id: "bundles", zh: `🎁套餐(${bundleCount})`, en: `🎁Mix(${bundleCount})` },
    { id: "static", zh: `静影(${STATIC_VAULT.length})`, en: `Static(${STATIC_VAULT.length})` },
    { id: "dynamic", zh: `灵动(${DYNAMIC_VAULT.length})`, en: `Sprites(${DYNAMIC_VAULT.length})` },
    { id: "pet", zh: `萌宠(${PET_VAULT.length})`, en: `Mascot(${PET_VAULT.length})` },
    { id: "trails", zh: `尾羽(${TRAIL_VAULT.length})`, en: `Trails(${TRAIL_VAULT.length})` },
    { id: "hits", zh: `💥打击(${HIT_VAULT.length})`, en: `💥Hit(${HIT_VAULT.length})` },
    { id: "special", zh: `奇境(${SPECIAL_VAULT.length})`, en: `Play(${SPECIAL_VAULT.length})` },
  ];

  for (const def of tabDefs) {
    const btn = doc.createElement("button");
    btn.className = activeTab === def.id ? "ml-vtab ml-vtab-active" : "ml-vtab";
    btn.textContent = isEn ? def.en : def.zh;
    btn.addEventListener("click", () => {
      liveLoop?.stop();
      liveLoop = null;
      onTabChange(def.id);
    });
    tabsRow.appendChild(btn);
  }

  const limitTip = doc.createElement("span");
  limitTip.className = "ml-vault-limit";
  header.append(tabsRow, limitTip);

  const themeBar = doc.createElement("div");
  themeBar.className = "ml-vault-themes";
  const grid = doc.createElement("div");
  grid.className = "ml-vault-grid";
  const craftHost = doc.createElement("div");
  craftHost.className = "ml-vault-craft";

  const footer = doc.createElement("div");
  footer.className = "ml-vault-footer";
  const hintSpan = doc.createElement("span");
  hintSpan.textContent = isEn ? "Click any card to equip immediately" : "点击任意卡片即刻换装生效（满10槽自动轮替）";
  const doneBtn = doc.createElement("button");
  doneBtn.className = "ml-btn ml-btn-primary";
  doneBtn.textContent = isEn ? "Back to Stage →" : "完成并返回舞台 →";
  doneBtn.addEventListener("click", () => {
    liveLoop?.stop();
    liveLoop = null;
    cb.onCloseGallery();
  });
  footer.append(hintSpan, doneBtn);

  const refreshGrid = () => {
    liveLoop?.stop();
    liveLoop = null;
    const isBundles = activeTab === "bundles";
    themeBar.style.display = "flex";
    grid.style.display = isBundles ? "none" : "grid";
    craftHost.style.display = isBundles ? "flex" : "none";

    themeBar.replaceChildren();
    const subCats = TAB_SUBCATS[activeTab];
    for (const sc of subCats) {
      const b = doc.createElement("button");
      b.className = subCatFilter === sc.id ? "ml-pill ml-pill-active" : "ml-pill";
      b.textContent = isEn ? sc.en : sc.zh;
      b.addEventListener("click", () => {
        subCatFilter = sc.id;
        refreshGrid();
      });
      themeBar.appendChild(b);
    }

    if (isBundles) {
      const count = BUILTIN_BUNDLES.length + (cb.getCustomBundles?.().length ?? 0);
      limitTip.textContent = isEn ? `${count} SETS` : `共 ${count} 套`;
      renderBundlesPanel(craftHost, {
        getLang: cb.getLang,
        isLight: () => cb.isLight?.() ?? false,
        getSubCat: () => subCatFilter,
        getStudio: () => cb.getStudio!(),
        getCustomBundles: () => cb.getCustomBundles?.() ?? [],
        onApplyBundle: (b, sync) => cb.onApplyBundle?.(b, sync),
        onSaveCustomBundle: (b) => cb.onSaveCustomBundle?.(b),
        onDeleteCustomBundle: (id) => cb.onDeleteCustomBundle?.(id),
      });
      return;
    }

    const loadout = cb.getLoadout();
    const curLoaded = loadout[activeTab];
    limitTip.textContent = `${curLoaded.length}/${MAX_LOADOUT_SLOTS}`;

    grid.className = activeTab === "trails" || activeTab === "special"
      ? "ml-vault-grid ml-vault-grid-3"
      : "ml-vault-grid ml-vault-grid-4";
    grid.replaceChildren();
    const lightMode = cb.isLight?.() ?? false;
    const items = getCatalogByCategory(activeTab).filter((x) => subCatFilter === "all" || getItemSubCat(x.id) === subCatFilter);
    const liveJobs: VaultCardLiveJob[] = [];

    items.forEach((item, idx) => {
      const mounted = curLoaded.includes(item.id);
      const accent = item.palettes[0] ?? "#22d3ee";
      const card = doc.createElement("div");
      card.className = mounted ? "ml-vault-card ml-vault-card-active" : "ml-vault-card";
      card.title = isEn ? item.descEn : item.descZh;
      card.style.setProperty("--ml-v-accent", accent);
      card.style.background = lightMode
        ? `radial-gradient(circle at 50% 42%, ${accent}24, transparent 70%), rgba(248, 250, 255, 0.92)`
        : `radial-gradient(circle at 50% 42%, ${accent}2a, transparent 68%), rgba(13, 20, 38, 0.92)`;
      card.innerHTML = `
        <canvas class="ml-vcard-canvas"></canvas>
        ${mounted ? `<span class="ml-vcard-star" aria-label="mounted">★</span>` : ""}
        <div class="ml-vcard-scrim">
          <span class="ml-vcard-name">${isEn ? item.shortEn : item.shortZh}</span>
        </div>
      `;

      const canvas = card.querySelector("canvas")!;
      const job = createVaultLiveJob(activeTab, item, card, canvas, idx);
      liveJobs.push(job);
      card.addEventListener("mouseenter", () => triggerVaultJobHover(job));
      card.addEventListener("mouseleave", () => { job.hover = false; });

      card.addEventListener("click", () => {
        if (!mounted && curLoaded.length >= MAX_LOADOUT_SLOTS) {
          const st = cb.getStudio?.();
          const curActive = activeTab === "static" ? st?.staticId : activeTab === "dynamic" ? st?.dynamicId : activeTab === "pet" ? st?.petId : activeTab === "trails" ? st?.trailId : activeTab === "hits" ? st?.hitEffectId : st?.specialId;
          const dropIdx = curLoaded.findIndex((x) => x !== curActive);
          const trimmed = curLoaded.filter((_, i) => i !== (dropIdx >= 0 ? dropIdx : 0));
          const nextLoadout: VaultLoadout = { ...loadout, [activeTab]: [...trimmed, item.id] };
          cb.onLoadoutChange(nextLoadout);
          cb.onSelectFromVault(activeTab, item.id);
          refreshGrid();
          return;
        }
        const res = toggleLoadoutSlot(loadout, activeTab, item.id);
        if (!res.ok) {
          limitTip.textContent = isEn ? "Min 1 item" : "至少留 1 个";
          return;
        }
        cb.onLoadoutChange(res.next);
        if (!mounted) cb.onSelectFromVault(activeTab, item.id);
        refreshGrid();
      });
      grid.appendChild(card);
    });
    liveLoop = mountVaultLiveLoop(grid, liveJobs);
    if (windowHidden) liveLoop.setWindowHidden(true);
  };

  host.append(header, themeBar, grid, craftHost, footer);
  refreshGrid();
  return {
    setWindowHidden(hidden: boolean) {
      windowHidden = hidden;
      liveLoop?.setWindowHidden(hidden);
    },
  };
}
