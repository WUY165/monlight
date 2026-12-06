import { drawGlowStamp, drawSparkle4 } from "./studio-bloom";
import { drawKittenRunner } from "./studio-pets-cats";
import { celGrad, safeRoundRect } from "./studio-pets-draw-utils";
import { drawPawLeg } from "./studio-pets-quadruped";
import { drawXmasStar5 } from "./studio-xmas-fx-shapes";
import {
  drawBouncySnowman,
  drawChristmasElf,
  drawCuteEyes,
  drawGingerbread,
  drawPlushSantaHat,
  isCharBlinking,
} from "./studio-xmas-pets-extra";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

function drawRunningSanta(ctx: CanvasRenderingContext2D, t: number, moving: boolean, jumpAmt: number): void {
  const stride = moving ? Math.sin(t * 16) : 0;
  const sway = Math.sin(t * (moving ? 12 : 4)) * 2.4;

  // Velvet drawstring gift sack overflowing with emerald box, candy cane & golden star!
  ctx.save();
  ctx.translate(-9.8, 1 + Math.abs(stride) * -1.4);
  ctx.rotate(-0.22 - Math.abs(stride) * 0.1);
  ctx.beginPath(); ctx.ellipse(0, 1.2, 7.2, 8.6, 0, 0, Math.PI * 2);
  celGrad(ctx, -6, -6, 6, 8, "#f87171", "#b91c1c", "#7f1d1d", 1.15);
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-4.8, -5.2); ctx.quadraticCurveTo(0, -4.0, 4.8, -5.2); ctx.stroke();
  ctx.fillStyle = "#10b981"; ctx.strokeStyle = "#064e3b"; ctx.lineWidth = 0.8;
  ctx.beginPath(); safeRoundRect(ctx, -4.2, -9.6, 5.6, 5.0, 1.2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fde047"; ctx.fillRect(-2.0, -9.6, 1.4, 5.0);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(2.2, -5.5); ctx.lineTo(3.6, -10.5); ctx.arc(5.0, -10.2, 1.5, Math.PI, 0); ctx.stroke();
  drawXmasStar5(ctx, -0.5, -11.4, 2.8, "#fef08a");
  ctx.restore();
  if (moving) drawStardustPin(ctx, -16, -2 + Math.sin(t * 10) * 3, 4.8, "#fef08a", 0.72);

  // Cuffed winter boots
  for (const [bx, rot] of [[-2.6, -stride * 0.65], [3.6, stride * 0.65]] as const) {
    ctx.save(); ctx.translate(bx, 10.2); ctx.rotate(rot);
    ctx.fillStyle = "#1e293b"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1;
    ctx.beginPath(); safeRoundRect(ctx, -2.6, -1, 5.8, 6.2, 2.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); safeRoundRect(ctx, -2.8, -1.4, 6.2, 2.0, 1.0); ctx.fill();
    ctx.restore();
  }

  // Plush crimson coat + white fur center placket + hem trim + gold buckle belt
  ctx.beginPath(); ctx.ellipse(1.2, 4.2, 9.4, 8.4, 0, 0, Math.PI * 2);
  celGrad(ctx, -7, -4, 9, 12, "#f87171", "#dc2626", "#7f1d1d", 1.22);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0.4, -2.2, 3.2, 11.2);
  ctx.beginPath(); safeRoundRect(ctx, -8.4, 8.8, 18.8, 3.5, 1.7); ctx.fill();
  ctx.fillStyle = "#1e293b"; ctx.fillRect(-7.8, 4.6, 17.6, 2.6);
  ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.75;
  ctx.beginPath(); safeRoundRect(ctx, 1.2, 4.0, 4.0, 3.6, 0.9); ctx.fill(); ctx.stroke();

  // Swinging front sleeve + cozy mitten
  ctx.save();
  ctx.translate(1.5, 2.2);
  ctx.rotate(-0.35 + stride * 0.55);
  ctx.fillStyle = "#dc2626"; ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 0.9;
  ctx.beginPath(); safeRoundRect(ctx, -2.0, 0, 4.2, 6.2, 2.0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(-2.2, 4.2, 4.6, 1.6);
  ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(0.1, 6.8, 2.0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Expressive grandfather face + multi-lobed cloud beard + mustache + plush hat
  ctx.save(); ctx.translate(2.6, -7.0);
  ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, Math.PI * 2);
  celGrad(ctx, -4, -6, 6, 7, "#ffedd5", "#fed7aa", "#9a3412", 1.15);

  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-6.6, 1.2);
  ctx.bezierCurveTo(-7.8, 6.8, -3.5, 11.4, 1.6, 11.4);
  ctx.bezierCurveTo(6.8, 11.4, 8.8, 6.8, 7.6, 1.2);
  ctx.quadraticCurveTo(1.6, 3.6, -6.6, 1.2);
  ctx.fill(); ctx.stroke();
  for (const [cx, cy, cr] of [[-3.8, 6.2, 2.8], [1.6, 8.2, 3.4], [5.4, 6.0, 2.7]] as const) {
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = "rgba(244,63,94,0.48)";
  ctx.beginPath(); ctx.arc(-2.6, 1.0, 1.75, 0, Math.PI * 2); ctx.arc(5.5, 1.0, 1.75, 0, Math.PI * 2); ctx.fill();
  drawCuteEyes(ctx, -1.2, 4.2, -1.2, 1.4, isCharBlinking(t, 0.2), "#38bdf8");
  // Snowy curved eyebrows
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-2.8, -3.2); ctx.quadraticCurveTo(-1.2, -4.1, 0.2, -3.2);
  ctx.moveTo(2.8, -3.2); ctx.quadraticCurveTo(4.2, -4.1, 5.6, -3.2); ctx.stroke();
  // Mustache + cherry nose
  ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.ellipse(-0.4, 2.0, 3.2, 1.5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(3.6, 2.0, 3.2, 1.5, 0.2, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f43f5e"; ctx.beginPath(); ctx.arc(1.8, 0.5, 1.65, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(1.3, 0.0, 0.55, 0, Math.PI * 2); ctx.fill();
  drawPlushSantaHat(ctx, -0.5, -5.8 - jumpAmt * 1.5, 0.94, sway);
  ctx.restore();
}

function drawRudolphReindeer(ctx: CanvasRenderingContext2D, t: number, moving: boolean): void {
  const stride = moving ? Math.sin(t * 16) : 0;
  const wag = Math.sin(t * (moving ? 12 : 4)) * 2.2;
  // Fluffy fawn tail
  ctx.fillStyle = "#fffbeb"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-9.5, 3.2); ctx.quadraticCurveTo(-14.8, -0.5 + wag * 0.3, -13.2, 4.6 + wag * 0.2);
  ctx.quadraticCurveTo(-11.2, 6.2, -9.2, 4.8); ctx.fill(); ctx.stroke();

  drawPawLeg(ctx, -7.2, 7.0, -stride * 0.68, "#92400e", "#451a03", "#451a03");
  drawPawLeg(ctx, 5.0, 7.0, stride * 0.68, "#92400e", "#451a03", "#451a03");

  // Sculpted 4-legged fawn body + cream belly + white dappled fawn spots + plush chest ruff!
  ctx.beginPath();
  ctx.moveTo(-10.6, 3.6); ctx.bezierCurveTo(-11.6, -2.6, -3, -3.6, 7.4, -1.4);
  ctx.bezierCurveTo(10.8, 0, 10.2, 8.2, 5.6, 9.8); ctx.bezierCurveTo(0, 10.8, -9.6, 9.8, -10.6, 3.6); ctx.closePath();
  celGrad(ctx, -10, -2, 8, 10, "#f59e0b", "#b45309", "#451a03", 1.22);
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath(); ctx.ellipse(2.0, 6.6, 5.2, 2.7, 0.1, 0, Math.PI * 2); ctx.fill();
  // Dappled snow-white fawn spots on back!
  ctx.fillStyle = "rgba(255,251,235,0.88)";
  for (const [sx, sy, sr] of [[-6.8, 1.2, 1.35], [-4.0, 0.4, 1.15], [-5.2, 3.0, 1.0]] as const) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  // Fluffy cream chest ruff
  ctx.fillStyle = "#fffbeb"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.ellipse(8.2, 4.4, 3.4, 3.8, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  drawPawLeg(ctx, -4.0, 7.8, stride * 0.72, "#d97706", "#451a03", "#451a03");
  drawPawLeg(ctx, 7.4, 7.6, -stride * 0.72, "#d97706", "#451a03", "#451a03");

  // Fluttering fringed festive scarf + golden collar bell
  const scSw = Math.sin(t * 9) * 1.8;
  ctx.fillStyle = "#dc2626";
  ctx.beginPath(); ctx.moveTo(3.2, 1.8); ctx.quadraticCurveTo(-2.5, 0.5 + scSw, -5.8, 3.2 + scSw);
  ctx.lineTo(-4.2, 5.4 + scSw); ctx.quadraticCurveTo(0, 3.4, 4.2, 3.2); ctx.fill();
  ctx.beginPath(); safeRoundRect(ctx, 2.0, 1.2, 8.4, 2.8, 1.3); ctx.fill();
  ctx.fillStyle = "#10b981"; ctx.fillRect(5.0, 1.2, 2.4, 2.8);
  ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.75;
  ctx.beginPath(); ctx.arc(8.6, 5.0, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.save(); ctx.translate(8.2, -5.4);
  // Branching velvet antlers + hanging golden jingle bells
  ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.1; ctx.lineCap = "round";
  for (const sx of [-3.4, 3.4] as const) {
    ctx.beginPath();
    ctx.moveTo(sx, -7.0); ctx.lineTo(sx * 1.7, -15.0);
    ctx.moveTo(sx * 1.25, -10.6); ctx.lineTo(sx * 2.25, -12.0);
    ctx.moveTo(sx * 1.45, -12.8); ctx.lineTo(sx * 0.7, -15.6);
    ctx.stroke();
  }
  ctx.fillStyle = "#fde047";
  ctx.beginPath(); ctx.arc(5.8, -14.8, 1.85, 0, Math.PI * 2); ctx.arc(-5.8, -14.8, 1.65, 0, Math.PI * 2); ctx.fill();

  // Soft twitching deer ears with pink inner fur
  const earTw = Math.sin(t * 5.5) * 0.08;
  for (const [ex, rot] of [[-6.8, -0.45 + earTw], [-2.5, -0.9 - earTw]] as const) {
    ctx.save(); ctx.translate(ex, -4.2); ctx.rotate(rot);
    ctx.fillStyle = "#b45309"; ctx.strokeStyle = "#451a03"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(-3.2, 0, 4.2, 2.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fda4af"; ctx.beginPath(); ctx.ellipse(-3.0, 0, 2.6, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 7.7, 0, 0, Math.PI * 2);
  celGrad(ctx, -4, -7, 6, 7, "#f59e0b", "#b45309", "#451a03", 1.22);
  ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.ellipse(5.6, 2.2, 5.3, 4.1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(251,113,133,0.45)";
  ctx.beginPath(); ctx.arc(-2.8, 1.6, 1.7, 0, Math.PI * 2); ctx.arc(4.0, 1.8, 1.6, 0, Math.PI * 2); ctx.fill();
  drawCuteEyes(ctx, -1.6, 4.2, -0.8, 2.05, isCharBlinking(t, 1.7), "#f59e0b");

  // Radiant pulsing ruby nose!
  const glow = 0.68 + 0.32 * Math.sin(t * 7);
  drawGlowStamp(ctx, 10.0, 1.0, 13, "#ef4444", 0.76 * glow, true);
  drawStardustPin(ctx, 10.0, 1.0, 6.5 * glow, "#fca5a5", 0.7 * glow);
  ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(10.0, 1.0, 3.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(9.1, 0.1, 1.05, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function renderXmasCharacter(
  ctx: CanvasRenderingContext2D, id: string, timeSec: number, isMoving: boolean,
  speed: number, facing: number, jumpAmt: number, accent: string,
): boolean {
  if (!id.startsWith("xmas-pet-")) return false;
  if (id === "xmas-pet-cat") {
    ctx.save();
    drawKittenRunner(ctx, "p-calico-cat", timeSec, isMoving, speed, facing, jumpAmt);
    // drawKittenRunner leaves ctx in the cat's bounced + facing-flipped body space!
    const capeSw = Math.sin(timeSec * (isMoving ? 14 : 4.5)) * 1.4;
    ctx.beginPath();
    ctx.moveTo(3.8, -0.6);
    ctx.quadraticCurveTo(-9.5, -2.0 + capeSw * 0.4, -14.0, 5.2 + capeSw);
    ctx.quadraticCurveTo(-7.5, 7.6 + capeSw * 0.5, -0.8, 5.8);
    ctx.closePath();
    celGrad(ctx, -14, -1, 3, 7, "#f87171", "#dc2626", "#7f1d1d", 1.05);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.0; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-13.8, 5.2 + capeSw); ctx.quadraticCurveTo(-7.5, 7.6 + capeSw * 0.5, -1.0, 5.8); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.arc(4.8, 3.8, 2.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawPlushSantaHat(ctx, 7.2, -13.4, 0.84, Math.sin(timeSec * (isMoving ? 13 : 4.2)) * 2.4);
    drawSparkle4(ctx, 18.5, -14 + Math.sin(timeSec * 5) * 2, 3.0, "#fef08a");
    ctx.restore();
    return true;
  }
  ctx.save();
  const jumpY = Math.sin(jumpAmt * Math.PI) * 16;
  const bounce = isMoving ? Math.abs(Math.sin(timeSec * 15)) * -3.6 : Math.sin(timeSec * 3.2) * 1.1;
  ctx.translate(0, bounce - jumpY); ctx.scale(facing, 1);
  if (isMoving) ctx.rotate(0.08 * Math.min(1, speed * 0.08));
  ctx.fillStyle = "rgba(0,0,0,0.26)";
  ctx.beginPath(); ctx.ellipse(0, 16.5 - bounce + jumpY * 0.8, 12.2 - jumpAmt * 3, 2.9, 0, 0, Math.PI * 2); ctx.fill();
  drawGlowStamp(ctx, 0, 0, 22, accent, 0.18, true);
  if (id === "xmas-pet-santa") drawRunningSanta(ctx, timeSec, isMoving, jumpAmt);
  else if (id === "xmas-pet-reindeer") drawRudolphReindeer(ctx, timeSec, isMoving);
  else if (id === "xmas-pet-snowman") drawBouncySnowman(ctx, timeSec, isMoving);
  else if (id === "xmas-pet-ginger") drawGingerbread(ctx, timeSec, isMoving);
  else drawChristmasElf(ctx, timeSec, isMoving);
  ctx.restore();
  return true;
}
