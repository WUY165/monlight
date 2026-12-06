import type { StudioMode, StudioRecipeExtension } from "../presets/vault-types";

export interface CompactSliderSpec {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  defaultValue: number;
  format: (v: number) => string;
  onChange: (v: number, commit: boolean) => void;
}

let headTuneOpen = false;
let footTuneOpen = false;

export function createCompactSliderRow(doc: Document, spec: CompactSliderSpec): HTMLDivElement {
  const row = doc.createElement("div");
  row.className = "ml-tune-row";

  const lbl = doc.createElement("span");
  lbl.className = "ml-tune-lbl";
  lbl.textContent = spec.label;

  const inp = doc.createElement("input");
  inp.type = "range";
  inp.className = "ml-tune-range";
  inp.min = String(spec.min);
  inp.max = String(spec.max);
  inp.step = String(spec.step);
  inp.value = String(spec.value);

  const valEl = doc.createElement("button");
  valEl.type = "button";
  valEl.className = "ml-tune-val";
  valEl.title = "Click to reset / 点击复位默认";
  valEl.textContent = spec.format(spec.value);

  inp.addEventListener("input", () => {
    const next = Number(inp.value);
    valEl.textContent = spec.format(next);
    spec.onChange(next, false);
  });
  inp.addEventListener("change", () => {
    const next = Number(inp.value);
    valEl.textContent = spec.format(next);
    spec.onChange(next, true);
  });
  valEl.addEventListener("click", () => {
    inp.value = String(spec.defaultValue);
    valEl.textContent = spec.format(spec.defaultValue);
    spec.onChange(spec.defaultValue, true);
  });

  row.append(lbl, inp, valEl);
  return row;
}

function makeCollapsibleTuneBox(
  doc: Document,
  title: string,
  customized: boolean,
  isOpen: () => boolean,
  setOpen: (next: boolean) => void,
  rows: readonly HTMLElement[],
): HTMLDivElement {
  const wrap = doc.createElement("div");
  wrap.className = "ml-tune-collapse";
  const btn = doc.createElement("button");
  btn.type = "button";
  btn.className = "ml-tune-toggle";
  const body = doc.createElement("div");
  body.className = "ml-tune-box";
  for (const r of rows) body.appendChild(r);

  const sync = () => {
    const open = isOpen();
    body.style.display = open ? "flex" : "none";
    const dot = customized ? " ●" : "";
    btn.textContent = `${title}${dot} ${open ? "▴" : "▾"}`;
  };
  btn.addEventListener("click", () => {
    setOpen(!isOpen());
    sync();
  });
  sync();
  wrap.append(btn, body);
  return wrap;
}

export function buildHeadTuneBox(
  doc: Document,
  isEn: boolean,
  cat: StudioMode,
  studio: StudioRecipeExtension,
  opacity: number,
  onTuneStudio?: (patch: Partial<StudioRecipeExtension>, commit: boolean) => void,
  onTuneOpacity?: (opacity: number, commit: boolean) => void,
): HTMLDivElement {
  const curHead = cat === "pet" ? (studio.headScale ?? studio.petScale ?? 1) : (studio.headScale ?? 1);
  const headLbl = cat === "special"
    ? (isEn ? "🎯 Elem Size" : "🎯 元素大小")
    : (isEn ? "🎯 Icon Size" : "🎯 图案大小");
  const customized = Math.abs(curHead - 1) > 0.02 || Math.abs(opacity - 1) > 0.02;

  return makeCollapsibleTuneBox(
    doc,
    isEn ? "🎛️ Size & Opacity" : "🎛️ 尺寸与透明微调",
    customized,
    () => headTuneOpen,
    (v) => { headTuneOpen = v; },
    [
      createCompactSliderRow(doc, {
        label: headLbl,
        min: 0.5,
        max: 2.0,
        step: 0.05,
        value: curHead,
        defaultValue: 1.0,
        format: (v) => `${v.toFixed(1)}×`,
        onChange: (v, commit) => onTuneStudio?.(cat === "pet" ? { headScale: v, petScale: v } : { headScale: v }, commit),
      }),
      createCompactSliderRow(doc, {
        label: isEn ? "💧 Opacity" : "💧 整体透明",
        min: 0.25,
        max: 1.0,
        step: 0.05,
        value: opacity,
        defaultValue: 1.0,
        format: (v) => `${Math.round(v * 100)}%`,
        onChange: (v, commit) => onTuneOpacity?.(v, commit),
      }),
    ],
  );
}

export function buildFootTuneBox(
  doc: Document,
  isEn: boolean,
  kind: "trails" | "hits" | "pet" | "special",
  studio: StudioRecipeExtension,
  onTuneStudio?: (patch: Partial<StudioRecipeExtension>, commit: boolean) => void,
): HTMLDivElement {
  const curVol = (studio.soundVoice ?? "auto") === "none" ? 0 : (studio.soundVolume ?? 0.3);
  const fmtVol = (v: number) => (v <= 0.01 ? (isEn ? "Mute" : "静音") : `${Math.round(v * 100)}%`);
  const onVol = (v: number, commit: boolean) => onTuneStudio?.({ soundVoice: v <= 0.01 ? "none" : "auto", soundVolume: v }, commit);
  const rows: HTMLElement[] = [];

  if (kind === "special") {
    rows.push(createCompactSliderRow(doc, {
      label: isEn ? "🔊 Play Vol" : "🔊 奇境音量", min: 0, max: 1, step: 0.05, value: curVol, defaultValue: 0.3, format: fmtVol, onChange: onVol,
    }));
  } else if (kind === "pet") {
    rows.push(
      createCompactSliderRow(doc, {
        label: isEn ? "🐾 Step Size" : "🐾 步迹大小", min: 0.4, max: 2.0, step: 0.05, value: studio.trailScale ?? 1, defaultValue: 1,
        format: (v) => `${v.toFixed(1)}×`, onChange: (v, commit) => onTuneStudio?.({ trailScale: v }, commit),
      }),
      createCompactSliderRow(doc, {
        label: isEn ? "🔊 Voice Vol" : "🔊 拟声音量", min: 0, max: 1, step: 0.05, value: curVol, defaultValue: 0.3, format: fmtVol, onChange: onVol,
      }),
    );
  } else if (kind === "hits") {
    rows.push(createCompactSliderRow(doc, {
      label: isEn ? "💥 Hit Size" : "💥 爆发范围", min: 0.5, max: 2.2, step: 0.05, value: studio.hitScale ?? 1, defaultValue: 1,
      format: (v) => `${v.toFixed(1)}×`, onChange: (v, commit) => onTuneStudio?.({ hitScale: v }, commit),
    }));
  } else {
    rows.push(
      createCompactSliderRow(doc, {
        label: isEn ? "📏 Trail Width" : "📏 尾羽粗细", min: 0.4, max: 2.0, step: 0.05, value: studio.trailScale ?? 1, defaultValue: 1,
        format: (v) => `${v.toFixed(1)}×`, onChange: (v, commit) => onTuneStudio?.({ trailScale: v }, commit),
      }),
      createCompactSliderRow(doc, {
        label: isEn ? "✨ Trail Length" : "✨ 尾羽长短", min: 0.5, max: 1.8, step: 0.05, value: studio.trailLength ?? 1, defaultValue: 1,
        format: (v) => `${v.toFixed(1)}×`, onChange: (v, commit) => onTuneStudio?.({ trailLength: v }, commit),
      }),
    );
  }
  const customized = Math.abs((studio.trailScale ?? 1) - 1) > 0.02
    || Math.abs((studio.trailLength ?? 1) - 1) > 0.02
    || Math.abs((studio.hitScale ?? 1) - 1) > 0.02;
  return makeCollapsibleTuneBox(
    doc,
    isEn ? "🎛️ Detail Tune" : "🎛️ 细节参数微调",
    customized,
    () => footTuneOpen,
    (v) => { footTuneOpen = v; },
    rows,
  );
}
