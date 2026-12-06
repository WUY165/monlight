import { BUILTIN_BUNDLES, bundleHeadId, describeBundleParts, type PresetBundle } from "../presets/vault-bundles";
import { findVaultEntry } from "../presets/vault-catalog";
import { getBundleSubCat } from "../presets/vault-subcats";
import type { StudioRecipeExtension } from "../presets/vault-types";
import type { AppLanguage } from "../types/settings";
import { createBundlePreviewItem, mountBundlesPreviewLoop, type BundleCardPreviewItem } from "./studio-bundle-preview";

export interface BundlesPanelCallbacks {
  getLang(): AppLanguage;
  isLight(): boolean;
  getSubCat?: () => string;
  getStudio(): StudioRecipeExtension;
  getCustomBundles(): PresetBundle[];
  onApplyBundle(bundle: PresetBundle, syncPolarity: boolean): void;
  onSaveCustomBundle(bundle: PresetBundle): void;
  onDeleteCustomBundle(id: string): void;
}

const MODE_LABELS: Record<string, { zh: string; en: string }> = {
  static: { zh: "静影", en: "Static" },
  dynamic: { zh: "灵动", en: "Live" },
  pet: { zh: "萌宠", en: "Mascot" },
  special: { zh: "奇境", en: "Play" },
};

export function renderBundlesPanel(host: HTMLElement, cb: BundlesPanelCallbacks): void {
  const doc = host.ownerDocument;
  const isEn = cb.getLang() === "en";
  const isLight = cb.isLight();
  let activeId = "";
  let syncPolarity = false;
  let stopPreview: (() => void) | null = null;

  const curStudio = cb.getStudio();
  const allBundles = [...BUILTIN_BUNDLES, ...cb.getCustomBundles()];
  const match = allBundles.find((b) =>
    b.studio.mode === curStudio.mode
    && bundleHeadId(b.studio) === bundleHeadId(curStudio)
    && b.studio.trailId === curStudio.trailId
    && (b.studio.hitEffectId ?? "hit-ripple") === (curStudio.hitEffectId ?? "hit-ripple"),
  );
  if (match) activeId = match.id;

  host.replaceChildren();

  const bar = doc.createElement("div");
  bar.className = "ml-bundle-bar";
  const hint = doc.createElement("span");
  hint.className = "ml-bundle-hint";

  const actions = doc.createElement("div");
  actions.className = "ml-inline";
  const nameInput = doc.createElement("input");
  nameInput.id = "ml-bundle-name";
  nameInput.className = "ml-bundle-name-input";
  nameInput.maxLength = 18;
  nameInput.placeholder = isEn ? "Bundle name (opt)" : "自定义名称(可选)";
  const saveBtn = doc.createElement("button");
  saveBtn.className = "ml-btn ml-btn-amber";
  saveBtn.textContent = isEn ? "＋ Save Current" : "＋ 存为我的套餐";
  actions.append(nameInput, saveBtn);
  bar.append(hint, actions);

  const grid = doc.createElement("div");
  grid.className = "ml-bundle-grid";

  const footBar = doc.createElement("label");
  footBar.className = "ml-bundle-sync";
  footBar.title = isEn
    ? "Switch Light/Dark polarity automatically when applying a preset bundle"
    : "套用套装时顺便切换建议的黑/白底色（默认保留当前底色）";
  const syncChk = doc.createElement("input");
  syncChk.type = "checkbox";
  syncChk.checked = syncPolarity;
  syncChk.addEventListener("change", () => { syncPolarity = syncChk.checked; });
  footBar.append(syncChk, doc.createTextNode(isEn ? "Sync light/dark theme" : "套用时同步建议明暗"));

  const paintCards = () => {
    stopPreview?.();
    stopPreview = null;
    grid.replaceChildren();
    const subCat = cb.getSubCat?.() ?? "all";
    const list = [...BUILTIN_BUNDLES, ...cb.getCustomBundles()].filter((b) =>
      subCat === "all" || (subCat === "play" ? (b.studio.mode === "pet" || b.studio.mode === "special") : getBundleSubCat(b) === subCat),
    );
    if (list.length === 0) {
      const empty = doc.createElement("div");
      empty.className = "ml-bundle-hint";
      empty.textContent = isEn ? "No saved bundles yet." : "暂无收藏，点击右上角「＋ 存为我的套餐」保存。";
      grid.appendChild(empty);
      return;
    }

    const previewItems: BundleCardPreviewItem[] = [];
    for (const b of list) {
      const card = doc.createElement("div");
      card.className = b.id === activeId ? "ml-bcard ml-bcard-active" : "ml-bcard";
      card.style.setProperty("--ml-b-accent", b.accent);
      card.title = describeBundleParts(b.studio, isEn);

      const modeLbl = MODE_LABELS[b.studio.mode] ?? MODE_LABELS.static!;
      const modeTxt = isEn ? modeLbl.en : modeLbl.zh;
      card.innerHTML = `
        <div class="ml-bcard-art" style="background:${isLight ? b.glowLight : b.glowDark}">
          <canvas class="ml-bcard-canvas"></canvas>
          <span class="ml-bcard-top-right">
            <span class="ml-bcard-accent-dot" style="background:${b.accent};box-shadow:0 0 8px ${b.accent}"></span>
            ${b.isCustom ? `<button type="button" class="ml-bcard-del" title="${isEn ? "Delete" : "删除"}">✕</button>` : ""}
          </span>
          <div class="ml-bcard-scrim">
            <span class="ml-bcard-name">${isEn ? b.nameEn : b.nameZh}</span>
            <span class="ml-bcard-mode-tag">${modeTxt}</span>
          </div>
        </div>
      `;

      const canvas = card.querySelector("canvas")!;
      const preview = createBundlePreviewItem(b, canvas);
      preview.phase = 1.35 + previewItems.length * 0.45;
      previewItems.push(preview);

      card.addEventListener("mouseenter", () => {
        preview.hover = true;
        preview.hitFx.onDown(preview.w * 0.72, preview.h * 0.5, "left", b.studio.hitEffectId ?? "hit-ripple", b.studio.colorVariantIdx);
        preview.hitFx.onUp(preview.w * 0.72, preview.h * 0.5, b.studio.hitEffectId ?? "hit-ripple", false, b.studio.colorVariantIdx);
      });
      card.addEventListener("mouseleave", () => { preview.hover = false; });

      const delBtn = card.querySelector(".ml-bcard-del");
      delBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        cb.onDeleteCustomBundle(b.id);
        paintCards();
      });

      card.addEventListener("click", () => {
        activeId = b.id;
        cb.onApplyBundle(b, syncPolarity);
        paintCards();
      });
      grid.appendChild(card);
    }
    stopPreview = mountBundlesPreviewLoop(grid, previewItems, () => activeId);
  };

  saveBtn.addEventListener("click", () => {
    const cur = cb.getStudio();
    const headEntry = findVaultEntry(bundleHeadId(cur));
    const idx = cb.getCustomBundles().length + 1;
    const customLabel = nameInput.value.trim();
    const th = headEntry?.theme ?? "cosmos";
    const ref = BUILTIN_BUNDLES.find((b) => b.theme === th) ?? BUILTIN_BUNDLES[0]!;
    const saved: PresetBundle = {
      id: `my-bundle-${Date.now().toString(36)}`,
      nameZh: customLabel || `⭐ 我的搭配 ${idx}`,
      nameEn: customLabel || `⭐ My Mix ${idx}`,
      theme: th,
      accent: headEntry?.palettes[cur.colorVariantIdx % 4] ?? ref.accent,
      glowDark: ref.glowDark,
      glowLight: ref.glowLight,
      suggestedPolarity: isLight ? "light" : "dark",
      studio: { ...cur },
      isCustom: true,
    };
    nameInput.value = "";
    activeId = saved.id;
    cb.onSaveCustomBundle(saved);
    hint.textContent = isEn ? `✓ Saved "${saved.nameEn}"!` : `✓ 已存入「${saved.nameZh}」，随时一键换回！`;
    paintCards();
  });

  paintCards();
  host.append(bar, grid, footBar);
}
