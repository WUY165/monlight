import { createPlatformBridge } from "./bridge/tauri-bridge";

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

  // Both desktop Studio (`composer`) and Web Demo (`sandbox`) open directly into Monlight Studio.
  void import("./ui/composer-app").then(({ mountComposerApp }) => {
    mountComposerApp(root, bridge);
  });
  return mode;
}

if (typeof document !== "undefined") {
  bootstrap(document);
}
