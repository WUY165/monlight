import type { AppLanguage } from "../types/settings";

export function showSafetyConfirmModal(
  container: HTMLElement,
  modeId: "stealth-invisible" | "cursor-bumper",
  hotkey: string,
  lang: AppLanguage,
  onConfirm: () => void,
): void {
  const doc = container.ownerDocument;
  const existing = doc.querySelector(".ml-safety-backdrop");
  existing?.remove();

  const isEn = lang === "en";
  const isStealth = modeId === "stealth-invisible";

  const title = isStealth
    ? isEn ? "Confirm Recovery Before Hiding Cursor" : "安全确认：即将隐藏桌面鼠标图标"
    : isEn ? "Confirm Recovery Before Bumper Bounce" : "安全确认：即将开启桌面边缘碰碰球反弹";

  const body = isStealth
    ? isEn
      ? "Once hidden, your Windows cursor arrow becomes invisible. Remember how to restore it:"
      : "开启隐身后，系统桌面鼠标箭头将暂时隐身。请先确认你已记住随时关闭与恢复的方法："
    : isEn
      ? "In Bumper mode, touching screen borders will bounce the cursor inward. Remember how to stop it:"
      : "开启碰碰球后，鼠标触碰屏幕边缘会触发物理回弹。请先确认如何随时关闭：";

  const steps = isEn
    ? [
        `1. Global Hotkey: press <code>${hotkey}</code> anywhere to pause and restore immediately.`,
        `2. Emergency Recovery: press <code>Esc</code> twice quickly inside Monlight Studio.`,
        `3. System Tray: right-click the Monlight tray icon → click Resume / Exit.`,
      ]
    : [
        `1. 全局快捷键：随时按 <code>${hotkey}</code> 立即暂停特效并恢复正常鼠标；`,
        `2. 紧急逃生：在本窗口连续按两下 <code>Esc</code> 键可立即取消隐身/反弹；`,
        `3. 系统托盘：右键桌面右下角 Monlight 托盘图标 → 点击「暂停」或「退出」。`,
      ];

  const backdrop = doc.createElement("div");
  backdrop.className = "ml-modal-backdrop ml-safety-backdrop";

  const card = doc.createElement("div");
  card.className = "ml-safety-card";
  card.innerHTML = `
    <div class="ml-safety-title">⚠️ ${title}</div>
    <p class="ml-safety-desc">${body}</p>
    <ul class="ml-safety-list">
      ${steps.map((s) => `<li>${s}</li>`).join("")}
    </ul>
    <div class="ml-safety-actions">
      <button type="button" class="ml-btn ml-safety-cancel">${isEn ? "Cancel" : "取消"}</button>
      <button type="button" class="ml-btn ml-btn-primary ml-safety-ok">${isEn ? "I Understand, Enable Now" : "我已确认关闭方法，立即开启"}</button>
    </div>
  `;

  backdrop.appendChild(card);
  container.appendChild(backdrop);

  card.querySelector(".ml-safety-cancel")?.addEventListener("click", () => backdrop.remove());
  card.querySelector(".ml-safety-ok")?.addEventListener("click", () => {
    backdrop.remove();
    onConfirm();
  });
}
