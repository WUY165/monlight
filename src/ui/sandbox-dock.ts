import type { PlatformBridge } from "../bridge/tauri-bridge";
import { DEFAULT_STUDIO_EXT, type StudioRecipeExtension } from "../presets/vault-types";
import type { EffectRecipe } from "../types/recipe";
import type { AppLanguage } from "../types/settings";
import type { OverlayAppHandle } from "./overlay-app";

export const GITHUB_REPO_URL = "https://github.com/WUY165/monlight";
export const GITHUB_RELEASES_URL = "https://github.com/WUY165/monlight/releases/latest";

export function openGitHubUrl(bridge: PlatformBridge, url: string = GITHUB_REPO_URL): void {
  if (bridge.isTauri && bridge.openExternalUrl) {
    void bridge.openExternalUrl(url);
    return;
  }
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

interface SandboxPreset {
  id: string;
  zh: string;
  en: string;
  studio: Partial<StudioRecipeExtension>;
}

const SANDBOX_SHOWCASE_PRESETS: readonly SandboxPreset[] = [
  {
    id: "sbx-tree",
    zh: "🎄 3D圣诞树",
    en: "🎄 3D Tree",
    studio: { mode: "special", specialId: "xmas-play-lights", specialCount: 10, colorVariantIdx: 0 },
  },
  {
    id: "sbx-sleigh",
    zh: "🦌 极光雪橇",
    en: "🦌 3D Sleigh",
    studio: { mode: "special", specialId: "xmas-play-sleigh", specialCount: 8, colorVariantIdx: 0 },
  },
  {
    id: "sbx-hole",
    zh: "🕳️ 黑洞吸积盘",
    en: "🕳️ Blackhole",
    studio: { mode: "special", specialId: "blackhole-disk", specialCount: 10, colorVariantIdx: 0 },
  },
  {
    id: "sbx-pet",
    zh: "🐱 三花萌宠",
    en: "🐱 Calico Cat",
    studio: { mode: "pet", petId: "p-calico-cat", petTrailStyle: "paws", petClickReaction: true, hitEffectId: "hit-sakura-gold" },
  },
  {
    id: "sbx-frost",
    zh: "❄️ 钻晶冰丝",
    en: "❄️ Frost Silk",
    studio: { mode: "static", staticId: "frost-crystal", trailId: "t-xmas-snow", hitEffectId: "hit-sakura-gold" },
  },
];

function buildShowcaseRecipe(p: SandboxPreset, isEn: boolean): EffectRecipe {
  return {
    schemaVersion: 1,
    id: p.id,
    name: isEn ? p.en : p.zh,
    builtin: false,
    layers: {},
    studio: { ...DEFAULT_STUDIO_EXT, ...p.studio },
  };
}

export interface SandboxDockHandle {
  setStudioOpen(open: boolean): void;
  setLanguage(lang: AppLanguage): void;
}

export function mountSandboxDock(
  container: HTMLElement,
  overlay: OverlayAppHandle,
  bridge: PlatformBridge,
  onToggleStudio: () => void,
): SandboxDockHandle {
  const doc = container.ownerDocument;
  const win = doc.defaultView ?? window;
  let isEn = (typeof navigator !== "undefined" && !navigator.language.toLowerCase().startsWith("zh"));
  let activeIdx = 0;
  let studioOpen = false;
  let userTouched = false;

  const dock = doc.createElement("nav");
  dock.className = "ml-sandbox-dock";
  const hint = doc.createElement("div");
  hint.className = "ml-sandbox-hint";

  const applyPreset = (idx: number) => {
    activeIdx = idx;
    const p = SANDBOX_SHOWCASE_PRESETS[idx]!;
    overlay.setRecipe(buildShowcaseRecipe(p, isEn));
    renderDock();
  };

  const renderDock = () => {
    hint.textContent = isEn
      ? "✨ Move / Click / Swipe anywhere to interact · 192 procedural effects"
      : "✨ 移动 / 点击 / 触屏滑动即可互动 · 192 款纯数学星沙光效";
    dock.replaceChildren();
    SANDBOX_SHOWCASE_PRESETS.forEach((p, idx) => {
      const btn = doc.createElement("button");
      btn.className = idx === activeIdx ? "ml-sbx-pill ml-sbx-pill-active" : "ml-sbx-pill";
      btn.textContent = isEn ? p.en : p.zh;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        applyPreset(idx);
      });
      dock.appendChild(btn);
    });

    const sep = doc.createElement("span");
    sep.className = "ml-sbx-sep";
    dock.appendChild(sep);

    const studioBtn = doc.createElement("button");
    studioBtn.className = "ml-sbx-pill ml-sbx-pill-studio";
    studioBtn.textContent = isEn ? "🎨 Full Studio (192)" : "🎨 全部192款工坊";
    studioBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      onToggleStudio();
    });

    const dlBtn = doc.createElement("button");
    dlBtn.className = "ml-sbx-pill";
    dlBtn.textContent = isEn ? "📦 Win App (1.6M)" : "📦 下载桌面版(1.6M)";
    dlBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openGitHubUrl(bridge, GITHUB_RELEASES_URL);
    });

    const starBtn = doc.createElement("button");
    starBtn.className = "ml-sbx-pill ml-sbx-pill-star";
    starBtn.textContent = "⭐ Star on GitHub";
    starBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openGitHubUrl(bridge, GITHUB_REPO_URL);
    });

    dock.append(studioBtn, dlBtn, starBtn);
  };

  // Mobile touch-swipe support when full Studio overlay is closed
  const onTouch = (e: TouchEvent) => {
    if (studioOpen) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest(".ml-sandbox-dock, .ml-fab")) return;
    const t = e.touches[0] ?? e.changedTouches[0];
    if (!t) return;
    e.preventDefault();
    userTouched = true;
    hint.style.opacity = "0";
    const kind = e.type === "touchstart" ? "down" : e.type === "touchend" ? "up" : "move";
    overlay.pushEvent({ kind, x: t.clientX, y: t.clientY, button: "left", timestampMs: e.timeStamp });
  };
  win.addEventListener("touchstart", onTouch, { passive: false });
  win.addEventListener("touchmove", onTouch, { passive: false });
  win.addEventListener("touchend", onTouch, { passive: false });

  const stopIntro = () => {
    if (!userTouched) {
      userTouched = true;
      setTimeout(() => { hint.style.opacity = "0"; }, 1800);
    }
  };
  win.addEventListener("pointerdown", stopIntro, { once: true });
  win.addEventListener("pointermove", stopIntro, { once: true });

  container.append(hint, dock);
  applyPreset(0);

  // Gentle 2.4s auto-intro stardust sweep until user moves/touches
  const startMs = win.performance.now();
  const introStep = (now: number) => {
    if (userTouched || studioOpen) return;
    const elapsed = (now - startMs) * 0.001;
    if (elapsed > 2.4) return;
    const w = win.innerWidth || 960;
    const h = win.innerHeight || 600;
    const a = elapsed * 2.6;
    const x = w * 0.5 + Math.cos(a) * Math.min(200, w * 0.24);
    const y = h * 0.46 + Math.sin(a * 2) * Math.min(110, h * 0.16);
    overlay.pushEvent({ kind: "move", x, y, timestampMs: now });
    win.requestAnimationFrame(introStep);
  };
  win.requestAnimationFrame(introStep);

  return {
    setStudioOpen(open: boolean) {
      studioOpen = open;
      dock.style.display = open ? "none" : "flex";
      if (open) hint.style.opacity = "0";
    },
    setLanguage(lang: AppLanguage) {
      isEn = lang === "en";
      renderDock();
    },
  };
}
