import { drawGlowStamp, drawSparkle4 } from "./studio-bloom";
import { celGrad, safeRoundRect } from "./studio-pets-draw-utils";
import { drawXmasHollySprig, drawXmasSatinBow } from "./studio-xmas-fx-shapes";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export function isCharBlinking(t: number, seed: number): boolean {
  return ((t + seed) % 3.6) > 3.44;
}

export function drawCuteEyes(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  r: number,
  blink: boolean,
  irisCol: string,
): void {
  if (blink) {
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.25;
    ctx.lineCap = "round";
    for (const ex of [x1, x2]) {
      ctx.beginPath();
      ctx.arc(ex, y + 0.4, r, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    return;
  }
  for (const ex of [x1, x2]) {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(ex, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = irisCol;
    ctx.beginPath(); ctx.arc(ex + 0.15, y + r * 0.32, r * 0.56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(ex - r * 0.34, y - r * 0.34, r * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + r * 0.3, y + r * 0.28, r * 0.18, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawPlushSantaHat(ctx: CanvasRenderingContext2D, hx: number, hy: number, sc: number, sway: number): void {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(-9.5, 1.2);
  ctx.quadraticCurveTo(-5.5, -13.8, 6.2 + sway, -11.4);
  ctx.quadraticCurveTo(10.8 + sway, -8.2, 12.6 + sway * 1.4, -2.8);
  ctx.lineTo(8.2, 1.2);
  ctx.closePath();
  celGrad(ctx, -8, -13, 10, 1, "#f87171", "#dc2626", "#7f1d1d", 1.1);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1.0;
  ctx.beginPath(); ctx.moveTo(-5.5, -2.5); ctx.quadraticCurveTo(-1.5, -9.2, 5.2 + sway * 0.6, -8.5); ctx.stroke();

  // Fluffy scalloped cloud-white fur brim + mini holly pin + bouncy pom-pom
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 0.85;
  ctx.beginPath(); safeRoundRect(ctx, -10.8, -1.6, 21.2, 4.8, 2.4); ctx.fill(); ctx.stroke();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.arc(i * 3.8, -0.8, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  drawXmasHollySprig(ctx, -6.2, 0.2, 0.52);
  const px = 12.8 + sway * 1.4;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#cbd5e1";
  ctx.beginPath(); ctx.arc(px, -2.4, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawBouncySnowman(ctx: CanvasRenderingContext2D, t: number, moving: boolean): void {
  const hopPhase = Math.sin(t * (moving ? 11 : 3.6));
  const hop = moving ? Math.abs(hopPhase) * -4.2 : hopPhase * 1.3;
  const sq = moving ? (1 - Math.abs(hopPhase)) * 0.06 : 0;
  ctx.translate(0, hop);
  ctx.scale(1 + sq, 1 - sq);

  // Lower plump snowball + icy specular rim + gem buttons
  ctx.beginPath(); ctx.arc(0, 6.4, 9.8, 0, Math.PI * 2);
  celGrad(ctx, -5, -1, 6, 14, "#ffffff", "#e0f2fe", "#64748b", 1.18);
  const wave = Math.sin(t * (moving ? 12 : 4)) * 0.26;
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 1.75;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8.5, 3); ctx.lineTo(-15.2, -1.6 + wave * 8);
  ctx.moveTo(8.5, 3); ctx.lineTo(15.2, -2.6 - wave * 8);
  ctx.stroke();
  // Cozy crimson wool mittens on twig hands!
  ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#991b1b"; ctx.lineWidth = 0.85;
  ctx.beginPath(); ctx.arc(-15.6, -1.8 + wave * 8, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(15.6, -2.8 - wave * 8, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  for (const [by, col] of [[4.2, "#ef4444"], [8.2, "#10b981"]] as const) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(1.2, by, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0.8, by - 0.4, 0.5, 0, Math.PI * 2); ctx.fill();
  }

  // Upper head snowball + fringed striped red-gold knit scarf
  ctx.beginPath(); ctx.arc(0.5, -6.2, 7.4, 0, Math.PI * 2);
  celGrad(ctx, -3, -12, 5, 1, "#ffffff", "#e0f2fe", "#64748b", 1.15);

  const tailSw = Math.sin(t * 8.5) * 2.4;
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(-5.2, 1.6); ctx.quadraticCurveTo(-11.2, 4.2 + tailSw, -14.2, 9.2);
  ctx.lineTo(-9.8, 9.8); ctx.quadraticCurveTo(-7.2, 5.2, -2.4, 2.2); ctx.fill();
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(-14.2, 9.2); ctx.lineTo(-15.5, 11.2); ctx.moveTo(-11.8, 9.5); ctx.lineTo(-12.8, 11.6); ctx.stroke();
  ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#991b1b"; ctx.lineWidth = 0.85;
  ctx.beginPath(); safeRoundRect(ctx, -7.4, -1.3, 15.6, 3.6, 1.8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fde047"; ctx.fillRect(-2.8, -1.3, 2.2, 3.6); ctx.fillRect(2.6, -1.3, 2.2, 3.6);

  drawCuteEyes(ctx, -1.8, 3.8, -7.2, 1.45, isCharBlinking(t, 1.1), "#38bdf8");
  ctx.fillStyle = "rgba(251,113,133,0.48)";
  ctx.beginPath(); ctx.arc(-3.7, -5.0, 1.6, 0, Math.PI * 2); ctx.arc(5.5, -5.0, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.05;
  ctx.beginPath(); ctx.arc(1.2, -3.5, 2.4, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
  ctx.fillStyle = "#f97316"; ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(1.4, -6.0); ctx.lineTo(9.8, -4.6); ctx.lineTo(1.4, -3.4); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Velvet Top Hat with gold buckle & holly sprig
  ctx.save();
  ctx.translate(0.5, -12.8);
  ctx.rotate(-0.08 + Math.sin(t * 4) * 0.03);
  ctx.fillStyle = "#1e293b"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 0.9;
  ctx.beginPath(); safeRoundRect(ctx, -9.4, -1.2, 18.8, 2.6, 1.2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); safeRoundRect(ctx, -5.8, -9.4, 11.6, 8.4, 1.6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ef4444"; ctx.fillRect(-5.8, -3.5, 11.6, 2.2);
  ctx.fillStyle = "#fde047"; ctx.fillRect(-1.4, -3.7, 2.8, 2.6);
  drawXmasHollySprig(ctx, 4.4, -2.6, 0.62);
  ctx.restore();
  drawSparkle4(ctx, -12.5, -11, 2.6, "#e0f2fe");
}

export function drawGingerbread(ctx: CanvasRenderingContext2D, t: number, moving: boolean): void {
  const sw = moving ? Math.sin(t * 16) * 0.56 : Math.sin(t * 3.5) * 0.1;
  ctx.lineCap = "round";
  for (const [lx, rot] of [[-3.5, -sw], [3.5, sw]] as const) {
    ctx.save(); ctx.translate(lx, 7.8); ctx.rotate(rot);
    ctx.beginPath(); safeRoundRect(ctx, -2.7, 0, 5.4, 7.8, 2.6);
    celGrad(ctx, -2, 0, 3, 7, "#f59e0b", "#b45309", "#78350f", 1.15);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-2.1, 4.8); ctx.quadraticCurveTo(0, 6.0, 2.1, 4.8); ctx.stroke();
    ctx.restore();
  }
  for (const [ax, rot, holdCane] of [[-7.4, 0.5 + sw, false], [7.4, -0.5 - sw, true]] as const) {
    ctx.save(); ctx.translate(ax, 0.5); ctx.rotate(rot);
    ctx.beginPath(); safeRoundRect(ctx, -2.3, -1.8, 4.6, 7.6, 2.2);
    celGrad(ctx, -2, -1, 2, 6, "#f59e0b", "#b45309", "#78350f", 1.1);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-1.7, 3.5); ctx.quadraticCurveTo(0, 4.5, 1.7, 3.5); ctx.stroke();
    if (holdCane) {
      // Mini peppermint candy cane held in hand!
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.moveTo(1.2, 6.5); ctx.lineTo(4.2, -3.5); ctx.arc(6.2, -3.0, 2.1, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.moveTo(1.8, 4.5); ctx.lineTo(2.6, 2.0); ctx.moveTo(3.2, 0); ctx.lineTo(4.0, -2.5); ctx.stroke();
    }
    ctx.restore();
  }

  ctx.beginPath(); safeRoundRect(ctx, -7.0, -2.2, 14.0, 11.6, 5.4);
  celGrad(ctx, -6, -2, 6, 9, "#f59e0b", "#b45309", "#78350f", 1.2);
  drawXmasSatinBow(ctx, 0, -1.5, 0.42, "#f43f5e", "#be123c");
  for (const [gy, col] of [[2.2, "#ef4444"], [5.2, "#10b981"], [8.0, "#fde047"]] as const) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, gy, 1.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-0.45, gy - 0.45, 0.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.beginPath(); ctx.arc(0, -8.6, 7.6, 0, Math.PI * 2);
  celGrad(ctx, -5, -15, 6, -2, "#f59e0b", "#b45309", "#78350f", 1.2);
  // Piped royal-icing wavy bangs
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(-5.2, -11.5); ctx.quadraticCurveTo(-2.6, -13.6, 0, -11.8); ctx.quadraticCurveTo(2.6, -13.6, 5.2, -11.5);
  ctx.stroke();
  drawCuteEyes(ctx, -2.5, 2.5, -8.8, 1.45, isCharBlinking(t, 2.3), "#fde047");
  ctx.fillStyle = "rgba(244,63,94,0.48)";
  ctx.beginPath(); ctx.arc(-4.3, -7.2, 1.5, 0, Math.PI * 2); ctx.arc(4.3, -7.2, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.45;
  ctx.beginPath(); ctx.arc(0, -7.2, 2.9, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
  drawStardustPin(ctx, -9.5, -13.5, 4.2, "#fef08a", 0.72);
}

export function drawChristmasElf(ctx: CanvasRenderingContext2D, t: number, moving: boolean): void {
  const stride = moving ? Math.sin(t * 16) : 0;
  for (const [bx, rot] of [[-2.6, -stride * 0.65], [3.2, stride * 0.65]] as const) {
    ctx.save(); ctx.translate(bx, 9.4); ctx.rotate(rot);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(-1.8, -1, 3.6, 5.2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-1.8, 0.6, 3.6, 1.4); ctx.fillRect(-1.8, 2.8, 3.6, 1.1);
    // Curled-toe emerald elf boot + tiny gold toe-bell
    ctx.fillStyle = "#047857"; ctx.strokeStyle = "#064e3b"; ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.2, 3.5); ctx.lineTo(3.2, 3.5); ctx.quadraticCurveTo(5.6, 2.2, 5.2, 4.8);
    ctx.quadraticCurveTo(3.2, 6.6, -2.2, 6.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(5.2, 3.4, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.beginPath(); ctx.moveTo(-7.0, 9.5); ctx.lineTo(-4.8, -1.6); ctx.lineTo(4.8, -1.6); ctx.lineTo(7.5, 9.5); ctx.closePath();
  celGrad(ctx, -6, -1, 6, 9, "#10b981", "#047857", "#064e3b", 1.2);
  // Scalloped crimson-and-gold jester collar
  ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-5.2, -1.6); ctx.lineTo(-2.8, 1.4); ctx.lineTo(0, -0.8); ctx.lineTo(2.8, 1.4); ctx.lineTo(5.2, -1.6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1e293b"; ctx.fillRect(-5.8, 3.6, 11.8, 2.2);
  ctx.fillStyle = "#fde047"; ctx.fillRect(-1.2, 3.1, 3.2, 3.0);

  ctx.save(); ctx.translate(0.5, -7.8);
  // Blushing pointed elf ears
  for (const s of [-1, 1] as const) {
    ctx.fillStyle = "#fed7aa"; ctx.strokeStyle = "#9a3412"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(s * 6.2, -0.4); ctx.lineTo(s * 11.8, -2.6); ctx.lineTo(s * 6.0, 2.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(244,63,94,0.38)";
    ctx.beginPath(); ctx.arc(s * 9.2, -1.2, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 7.1, 0, Math.PI * 2);
  celGrad(ctx, -4, -6, 5, 6, "#ffedd5", "#fed7aa", "#9a3412", 1.15);
  // Fluffy golden bangs under hat
  ctx.fillStyle = "#fbbf24"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-6.4, -2.2); ctx.quadraticCurveTo(-3.2, 0.2, -0.5, -2.0);
  ctx.quadraticCurveTo(2.2, 0.4, 6.4, -2.2); ctx.lineTo(6.0, -4.4); ctx.lineTo(-6.0, -4.4); ctx.closePath();
  ctx.fill(); ctx.stroke();

  drawCuteEyes(ctx, -2.1, 3.1, 0.2, 1.5, isCharBlinking(t, 0.5), "#10b981");
  ctx.fillStyle = "rgba(251,113,133,0.46)";
  ctx.beginPath(); ctx.arc(-4.0, 2.0, 1.45, 0, Math.PI * 2); ctx.arc(4.8, 2.0, 1.45, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#9a3412"; ctx.lineWidth = 1.0;
  ctx.beginPath(); ctx.arc(0.6, 2.2, 1.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

  const sw = Math.sin(t * 7) * 2.0;
  ctx.beginPath(); ctx.moveTo(-8.4, -3.6); ctx.quadraticCurveTo(-2, -16.2, 8.8 + sw, -12.6); ctx.lineTo(7.4, -3.6); ctx.closePath();
  celGrad(ctx, -8, -14, 8, -3, "#34d399", "#059669", "#064e3b", 1.1);
  ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.8;
  ctx.beginPath(); safeRoundRect(ctx, -9.0, -5.2, 18.0, 3.2, 1.6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(9.4 + sw, -12.4, 2.5, 0, Math.PI * 2); ctx.fill();
  drawSparkle4(ctx, 11.5 + sw, -14.5, 2.8, "#fef08a");
  ctx.restore();

  // Glowing ribbon-bowed Starlight Gift Box held in front!
  const gy = 1.6 + Math.sin(t * 9) * 1.2;
  drawGlowStamp(ctx, 11.6, gy, 12, "#fde047", 0.52, true);
  ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.95;
  ctx.beginPath(); safeRoundRect(ctx, 7.6, gy - 3.6, 7.8, 7.2, 1.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fde047"; ctx.fillRect(10.6, gy - 3.6, 1.8, 7.2); ctx.fillRect(7.6, gy - 0.8, 7.8, 1.8);
  drawXmasSatinBow(ctx, 11.5, gy - 4.0, 0.34, "#fef08a", "#f59e0b");
  drawStardustPin(ctx, 11.5, gy - 7.5, 4.8, "#fef08a", 0.78);
}
