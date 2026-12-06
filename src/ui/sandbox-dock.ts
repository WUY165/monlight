import type { PlatformBridge } from "../bridge/tauri-bridge";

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

export interface BrandPromoLinks {
  elements: HTMLButtonElement[];
  update(isEn: boolean): void;
}

export function createBrandPromoLinks(doc: Document, bridge: PlatformBridge): BrandPromoLinks {
  const ghBtn = doc.createElement("button");
  ghBtn.className = "ml-gh-pill";
  ghBtn.textContent = "⭐ GitHub";
  ghBtn.addEventListener("click", () => openGitHubUrl(bridge, GITHUB_REPO_URL));

  const elements: HTMLButtonElement[] = [ghBtn];
  let dlBtn: HTMLButtonElement | null = null;
  if (!bridge.isTauri) {
    dlBtn = doc.createElement("button");
    dlBtn.className = "ml-dl-pill";
    dlBtn.addEventListener("click", () => openGitHubUrl(bridge, GITHUB_RELEASES_URL));
    elements.push(dlBtn);
  }

  const update = (isEn: boolean) => {
    ghBtn.title = isEn
      ? "Star Monlight on GitHub (github.com/WUY165/monlight)"
      : "访问开源主页并点亮 Star ⭐ (github.com/WUY165/monlight)";
    if (dlBtn) {
      dlBtn.textContent = isEn ? "📦 Win App" : "📦 桌面版";
      dlBtn.title = isEn
        ? "Download Windows portable app (~1.6 MB)"
        : "下载 Windows 便携版桌面端（约 1.6 MB，解压即用）";
    }
  };
  update(false);

  return { elements, update };
}
