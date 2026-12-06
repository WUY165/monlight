import { createPlatformBridge } from "./bridge/tauri-bridge";
import type { AppLanguage } from "./types/settings";
import type { ComposerAppHandle } from "./ui/composer-app";
import { getTexts } from "./utils/i18n";

export type AppViewMode = "overlay" | "composer" | "sandbox";

export function resolveViewMode(search: string): AppViewMode {
  const params = new URLSearchParams(search);
  const view = params.get("view");
  if (view === "overlay" || view === "composer" || view === "sandbox") {
    return view;
  }
  return "sandbox";
}

export function bootstrap(doc: Document = document): AppViewMode {
  const search = doc.defaultView?.location.search ?? "";
  const mode = resolveViewMode(search);
  const root = doc.getElementById("app");
  if (!root) return mode;

  const bridge = createPlatformBridge();
  root.dataset.view = mode;

  if (mode === "overlay") {
    void import("./ui/overlay-app").then(({ mountOverlayApp }) => {
      mountOverlayApp(root, { sandboxMode: false, bridge });
    });
    return mode;
  }

  if (mode === "composer") {
    void import("./ui/composer-app").then(({ mountComposerApp }) => {
      mountComposerApp(root, bridge);
    });
    return mode;
  }

  let composer: ComposerAppHandle | null = null;
  let loadingComposer = false;
  let currentLang: AppLanguage = "zh-CN";
  let dockSync: { setStudioOpen(open: boolean): void; setLanguage(lang: AppLanguage): void } | null = null;

  const fab = doc.createElement("button");
  fab.className = "ml-fab";
  const updateFabLabel = () => {
    const tx = getTexts(currentLang);
    fab.textContent = composer ? tx.hideCrafterFab : tx.openCrafterFab;
    fab.classList.toggle("ml-fab-open", Boolean(composer));
    dockSync?.setStudioOpen(Boolean(composer));
  };

  void import("./ui/styles.css");
  void Promise.all([import("./ui/overlay-app"), import("./ui/sandbox-dock")]).then(
    ([{ mountOverlayApp }, { mountSandboxDock }]) => {
      const overlayHandle = mountOverlayApp(root, { sandboxMode: true, bridge });
      dockSync = mountSandboxDock(root, overlayHandle, bridge, () => fab.click());
      dockSync.setStudioOpen(Boolean(composer));
    },
  );

  updateFabLabel();

  void bridge.getSettings().then((s) => {
    if (s.language) {
      currentLang = s.language;
      dockSync?.setLanguage(currentLang);
    }
    updateFabLabel();
  });
  bridge.onStateChanged(() => {
    void bridge.getSettings().then((s) => {
      currentLang = s.language ?? "zh-CN";
      dockSync?.setLanguage(currentLang);
      updateFabLabel();
    });
  });

  fab.addEventListener("click", () => {
    if (composer) {
      composer.destroy();
      composer = null;
      updateFabLabel();
      return;
    }
    if (loadingComposer) return;
    loadingComposer = true;
    void import("./ui/composer-app").then(({ mountComposerApp }) => {
      loadingComposer = false;
      composer = mountComposerApp(root, bridge, {
        onClose: () => {
          composer?.destroy();
          composer = null;
          updateFabLabel();
        },
      });
      updateFabLabel();
    }).catch(() => {
      loadingComposer = false;
    });
  });
  root.appendChild(fab);
  return mode;
}

if (typeof document !== "undefined") {
  bootstrap(document);
}
