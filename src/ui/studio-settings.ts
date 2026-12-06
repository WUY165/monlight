import { APP_VERSION } from "../presets/vault-types";
import { DEFAULT_APP_SETTINGS, type AppLanguage, type AppSettings } from "../types/settings";
import { renderDisplayControls, type DisplayOptionsPayload } from "./studio-settings-display";
import { UI_THEMES } from "./studio-themes";

export interface SettingsDrawerCallbacks {
  getSettings(): AppSettings;
  onSaveSettings(next: AppSettings): Promise<void>;
  onPreviewDisplay?: (opts: DisplayOptionsPayload) => void;
  onOpenGitHub?: () => void;
  onCloseDrawer(): void;
}

export function renderSettingsDrawer(host: HTMLElement, cb: SettingsDrawerCallbacks): void {
  const doc = host.ownerDocument;
  const s = cb.getSettings();
  const isEn = (s.language ?? "zh-CN") === "en";

  host.replaceChildren();
  const panel = doc.createElement("div");
  panel.className = "ml-drawer-panel";

  const head = doc.createElement("div");
  head.className = "ml-drawer-head";
  const title = doc.createElement("strong");
  title.textContent = isEn ? `⚙️ Settings & Appearance (v${APP_VERSION})` : `⚙️ 系统设置与外观 (v${APP_VERSION})`;
  const closeBtn = doc.createElement("button");
  closeBtn.className = "ml-btn";
  closeBtn.textContent = isEn ? "Close ✕" : "关闭 ✕";
  closeBtn.addEventListener("click", () => cb.onCloseDrawer());
  head.append(title, closeBtn);

  const body = doc.createElement("div");
  body.className = "ml-drawer-body";

  const themeSection = doc.createElement("div");
  themeSection.className = "ml-drawer-themebox";
  const themeTitle = doc.createElement("div");
  themeTitle.className = "ml-drawer-subtitle";
  themeTitle.textContent = isEn ? "🎨 Studio Theme" : "🎨 工坊外观主题";
  const curTheme = s.uiTheme ?? "aurora";
  themeSection.append(themeTitle);

  const buildThemeGroup = (label: string, group: "light" | "dark") => {
    const lbl = doc.createElement("div");
    lbl.className = "ml-theme-group-lbl";
    lbl.textContent = label;
    const grid = doc.createElement("div");
    grid.className = "ml-theme-grid ml-theme-grid-2";
    for (const tm of UI_THEMES.filter((x) => x.group === group)) {
      const btn = doc.createElement("button");
      btn.className = curTheme === tm.id ? "ml-theme-card ml-theme-card-active" : "ml-theme-card";
      btn.innerHTML = `<span class="ml-theme-swatch" style="background:${tm.swatch}"></span><span class="ml-theme-name">${isEn ? tm.en : tm.zh}</span>`;
      btn.addEventListener("click", () => {
        const next: AppSettings = { ...cb.getSettings(), uiTheme: tm.id };
        void cb.onSaveSettings(next).then(() => renderSettingsDrawer(host, cb)).catch(() => {});
      });
      grid.appendChild(btn);
    }
    themeSection.append(lbl, grid);
  };
  buildThemeGroup(isEn ? "☀️ White Prism" : "☀️ 白色炫彩", "light");
  buildThemeGroup(isEn ? "🌙 Dark Cosmos (Default)" : "🌙 黑色炫彩（默认）", "dark");

  const makeCheck = (labelTxt: string, checked: boolean, tooltip?: string) => {
    const row = doc.createElement("label");
    row.className = "ml-row";
    if (tooltip) row.title = tooltip;
    const span = doc.createElement("span");
    span.textContent = labelTxt;
    const inp = doc.createElement("input");
    inp.type = "checkbox";
    inp.checked = checked;
    row.append(span, inp);
    return { row, inp };
  };

  const langRow = doc.createElement("label");
  langRow.className = "ml-row";
  const langLbl = doc.createElement("span");
  langLbl.textContent = isEn ? "Language" : "界面语言";
  const langSel = doc.createElement("select");
  langSel.className = "ml-select";
  for (const opt of [
    { v: "zh-CN", l: "简体中文" },
    { v: "en", l: "English" },
  ] as const) {
    const o = doc.createElement("option");
    o.value = opt.v;
    o.textContent = opt.l;
    langSel.appendChild(o);
  }
  langSel.value = s.language ?? "zh-CN";
  langRow.append(langLbl, langSel);

  const hotkeyRow = doc.createElement("label");
  hotkeyRow.className = "ml-row";
  const hotkeySpan = doc.createElement("span");
  hotkeySpan.textContent = isEn ? "Global Hotkey" : "全局开关快捷键";
  const hotkeyInp = doc.createElement("input");
  hotkeyInp.className = "ml-input";
  hotkeyInp.style.width = "154px";
  hotkeyInp.type = "text";
  hotkeyInp.value = s.toggleHotkey;
  hotkeyInp.placeholder = "Ctrl+Alt+M";
  hotkeyRow.append(hotkeySpan, hotkeyInp);

  const focusShield = makeCheck(
    isEn ? "Smart Office Focus Shield (Quiet in Apps)" : "🛡️ 智能办公专注护盾（网页/软件内防扰）",
    s.officeFocusShield ?? true,
    isEn
      ? "Auto-mutes sounds, hides wheel particles, and softens hit burst size inside app/browser windows."
      : "开启后在浏览器/办公软件窗口内自动静音、隐藏滚轮粒子并柔化点击爆裂尺寸，回到桌面壁纸满血恢复。",
  );
  const muteSounds = makeCheck(
    isEn ? "Mute All Sounds Globally" : "全局一键静音（关闭所有特效音效）",
    s.muteSounds ?? false,
  );
  const desktopOnly = makeCheck(
    isEn ? "Playground Desktop Layer Only" : "桌面奇境仅限桌面底层（办公静默）",
    s.desktopSpecialOnly ?? true,
  );
  const hideCursor = makeCheck(
    isEn ? "Hide Windows Arrow (Pure Pattern)" : "隐藏系统白箭头（纯图案鼠标）",
    s.hideSystemCursor ?? false,
    isEn ? "Double-tap Esc or Pause restores system arrow." : "勾选后隐藏普通白箭头、竖线与手型；连按两次 Esc 或暂停立即恢复。",
  );
  const staticNative = makeCheck(
    isEn ? "Static 0ms Native System Cursor" : "静影 0 延迟 Win32 硬件真指针",
    s.staticNativeCursor ?? false,
  );
  const pauseFs = makeCheck(isEn ? "Pause in Fullscreen Game" : "全屏游戏时自动暂停", s.pauseOnFullscreen);
  const autoStart = makeCheck(isEn ? "Launch at Startup" : "开机自动启动 (Windows)", s.autoStart);

  const statusNote = doc.createElement("div");
  statusNote.className = "ml-drawer-note";
  const showStatus = (msg: string, isErr = false) => {
    statusNote.textContent = msg;
    statusNote.style.color = isErr ? "#f87171" : "";
  };

  const displayCtrls = renderDisplayControls(doc, s, isEn, (opts, commit) => {
    cb.onPreviewDisplay?.(opts);
    if (!commit) return;
    const cur = cb.getSettings() ?? DEFAULT_APP_SETTINGS;
    void cb.onSaveSettings({ ...cur, effectScale: opts.scale, effectOpacity: opts.opacity }).then(() => {
      showStatus(isEn ? "Display updated." : "已自动保存显示设置");
    }).catch(() => {});
  });

  const submitSettings = (overrideLang?: AppLanguage) => {
    const cur = cb.getSettings() ?? DEFAULT_APP_SETTINGS;
    const disp = displayCtrls.readValues();
    const next: AppSettings = {
      ...cur,
      language: overrideLang ?? (langSel.value === "en" ? "en" : "zh-CN"),
      toggleHotkey: hotkeyInp.value.trim() || "Ctrl+Alt+M",
      hideSystemCursor: hideCursor.inp.checked,
      staticNativeCursor: staticNative.inp.checked,
      desktopSpecialOnly: desktopOnly.inp.checked,
      officeFocusShield: focusShield.inp.checked,
      muteSounds: muteSounds.inp.checked,
      effectScale: disp.scale,
      effectOpacity: disp.opacity,
      pauseOnFullscreen: pauseFs.inp.checked,
      autoStart: autoStart.inp.checked,
    };
    void cb.onSaveSettings(next).then(() => {
      showStatus(isEn ? "Settings auto-saved." : "设置已自动生效");
      if (overrideLang) renderSettingsDrawer(host, cb);
    }).catch(() => {
      hotkeyInp.value = cur.toggleHotkey;
      showStatus(isEn ? "⚠️ Hotkey unavailable or occupied by another app." : "⚠️ 快捷键格式无效或已被其他软件占用，已还原", true);
    });
  };

  langSel.addEventListener("change", () => submitSettings(langSel.value === "en" ? "en" : "zh-CN"));
  for (const toggle of [focusShield, muteSounds, desktopOnly, hideCursor, staticNative, pauseFs, autoStart]) {
    toggle.inp.addEventListener("change", () => submitSettings());
  }
  hotkeyInp.addEventListener("change", () => submitSettings());
  hotkeyInp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); hotkeyInp.blur(); }
  });

  const verFoot = doc.createElement("div");
  verFoot.className = "ml-drawer-ver";
  verFoot.style.display = "flex";
  verFoot.style.alignItems = "center";
  verFoot.style.justifyContent = "space-between";
  const verTxt = doc.createElement("span");
  verTxt.textContent = isEn ? `Version: v${APP_VERSION}` : `当前版本: v${APP_VERSION}`;
  const ghLinkBtn = doc.createElement("button");
  ghLinkBtn.className = "ml-gh-pill";
  ghLinkBtn.textContent = isEn ? "⭐ Star on GitHub" : "⭐ GitHub 开源主页";
  ghLinkBtn.addEventListener("click", () => {
    if (cb.onOpenGitHub) cb.onOpenGitHub();
    else if (typeof window !== "undefined") window.open("https://github.com/WUY165/monlight", "_blank", "noopener,noreferrer");
  });
  verFoot.append(verTxt, ghLinkBtn);

  body.append(
    themeSection, langRow, focusShield.row, muteSounds.row, desktopOnly.row, hideCursor.row, staticNative.row,
    ...displayCtrls.rows, hotkeyRow, pauseFs.row, autoStart.row, statusNote, verFoot,
  );
  panel.append(head, body);
  host.appendChild(panel);
}
