import type { AppSettings } from "../types/settings";
import type { StagePreviewHandle } from "./studio-stage";

export interface DisplayOptionsPayload {
  scale: number;
  opacity: number;
}

export function renderDisplayControls(
  doc: Document,
  s: AppSettings,
  isEn: boolean,
  onLiveChange: (opts: DisplayOptionsPayload, commit: boolean) => void,
) {
  let scale = s.effectScale ?? 1;
  let opacity = s.effectOpacity ?? 1;
  let saveTimer = 0;

  const emit = (commit: boolean) => {
    if (saveTimer) {
      window.clearTimeout(saveTimer);
      saveTimer = 0;
    }
    if (commit) {
      onLiveChange({ scale, opacity }, true);
    } else {
      onLiveChange({ scale, opacity }, false);
      saveTimer = window.setTimeout(() => {
        saveTimer = 0;
        onLiveChange({ scale, opacity }, true);
      }, 120);
    }
  };

  const makeSlider = (labelTxt: string, min: number, max: number, val: number, fmt: (v: number) => string, onVal: (v: number, commit: boolean) => void) => {
    const row = doc.createElement("label");
    row.className = "ml-row";
    const span = doc.createElement("span");
    span.textContent = labelTxt;
    const right = doc.createElement("span");
    right.className = "ml-inline";
    const inp = doc.createElement("input");
    inp.type = "range";
    inp.className = "ml-range-sm";
    inp.min = String(min);
    inp.max = String(max);
    inp.step = "0.05";
    inp.value = String(val);
    const valEl = doc.createElement("b");
    valEl.style.minWidth = "40px";
    valEl.style.textAlign = "right";
    valEl.textContent = fmt(val);
    inp.addEventListener("input", () => {
      const next = Number(inp.value);
      valEl.textContent = fmt(next);
      onVal(next, false);
    });
    inp.addEventListener("change", () => onVal(Number(inp.value), true));
    right.append(inp, valEl);
    row.append(span, right);
    return { row, inp };
  };

  const scaleSlider = makeSlider(
    isEn ? "Global Effect Scale" : "全局特效缩放",
    0.6,
    1.6,
    scale,
    (v) => `${v.toFixed(2)}×`,
    (v, commit) => { scale = v; emit(commit); },
  );

  const opacitySlider = makeSlider(
    isEn ? "Global Opacity" : "全局不透明度",
    0.2,
    1.0,
    opacity,
    (v) => `${Math.round(v * 100)}%`,
    (v, commit) => { opacity = v; emit(commit); },
  );

  return {
    rows: [scaleSlider.row, opacitySlider.row],
    readValues: (): DisplayOptionsPayload => ({ scale, opacity }),
  };
}

export function applySettingsToStage(stage: StagePreviewHandle, s: AppSettings): void {
  stage.setDisplayOptions({
    scale: s.effectScale ?? 1,
    opacity: s.effectOpacity ?? 1,
    muted: Boolean(s.muteSounds),
  });
}

export function subscribeComposerVisibility(
  win: Window,
  stage: StagePreviewHandle,
  onVisibilityChange?: (hidden: boolean) => void,
): () => void {
  const tauri = (win as unknown as {
    __TAURI__?: {
      core?: { invoke<T>(cmd: string): Promise<T> };
      event?: { listen<T>(n: string, cb: (e: { payload: T }) => void): Promise<() => void> };
    };
  }).__TAURI__;
  let unlisten: (() => void) | null = null;
  let active = true;
  const setHidden = (hidden: boolean) => {
    stage.setWindowHidden(hidden);
    onVisibilityChange?.(hidden);
  };
  const onFocusOrEnter = () => setHidden(false);
  win.addEventListener("focus", onFocusOrEnter);
  win.document?.addEventListener("pointerenter", onFocusOrEnter);
  if (tauri?.event) {
    void tauri.event.listen<boolean>("composer://visibility", ({ payload }) => {
      setHidden(!payload);
    }).then((fn) => {
      if (!active) fn();
      else {
        unlisten = fn;
        void tauri.core?.invoke<boolean>("is_composer_visible").then((vis) => {
          if (active && typeof vis === "boolean") setHidden(!vis);
        }).catch(() => {});
      }
    });
  }
  return () => {
    active = false;
    win.removeEventListener("focus", onFocusOrEnter);
    win.document?.removeEventListener("pointerenter", onFocusOrEnter);
    unlisten?.();
  };
}
