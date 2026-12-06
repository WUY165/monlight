import { celGrad, drawMasterEyes, safeRoundRect } from "./studio-pets-draw-utils";

export function drawWhimsyCreature(
  ctx: CanvasRenderingContext2D,
  id: string,
  timeSec: number,
  isMoving: boolean,
  speed: number,
  facing: number,
  jumpAmt: number,
  color: string,
  dirState: "idle" | "horiz" | "up" | "down" = "idle",
): void {
  const jumpY = Math.sin(jumpAmt * Math.PI) * 18;
  const speedScale = Math.min(1, speed * 0.08);
  const blink = (timeSec % 3.5) > 3.35;

  if (id === "p-mecha-bot") {
    const bob = Math.sin(timeSec * (isMoving ? 10 : 3.5)) * 2.5;
    ctx.translate(0, bob - jumpY);
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 15 - bob + jumpY * 0.8, 10, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(facing, 1);
    if (isMoving) ctx.rotate(0.14 * speedScale);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(-5, 10 + Math.sin(timeSec * 24) * 1.5, 2.2, 0, Math.PI * 2);
    ctx.arc(5, 10 + Math.cos(timeSec * 24) * 1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    safeRoundRect(ctx, -10, -10, 20, 17, 3);
    celGrad(ctx, 0, -10, 0, 7, "#475569", "#1e293b", color, 1.3);
    ctx.fillStyle = "#090d16";
    ctx.fillRect(-7, -7, 14, 9);
    ctx.fillStyle = color;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText(dirState === "up" ? "^o^" : dirState === "down" ? ">_<" : isMoving ? ">▽<" : "^_^", 0, 0);
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(0, -13, 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (id === "p-slime") {
    const hop = isMoving ? Math.abs(Math.sin(timeSec * 13)) * -8 : 0;
    const freq = isMoving ? 13 : 4.2;
    const sx = 1 + Math.sin(timeSec * freq) * (isMoving ? 0.2 : 0.11);
    const sy = 1 / sx;
    ctx.translate(0, hop - jumpY);
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 12 - hop + jumpY * 0.8, 12 * sx, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(facing * sx, sy);
    ctx.beginPath();
    ctx.arc(0, 2, 13, Math.PI, 0);
    ctx.quadraticCurveTo(13, 13, 0, 13);
    ctx.quadraticCurveTo(-13, 13, -13, 2);
    ctx.globalAlpha = 0.86;
    celGrad(ctx, 0, -11, 0, 13, "#bae6fd", color, "#e0f2fe", 1.4);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(0, -16);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(3.5, -16.5, 3.5, 1.6, -0.3, 0, Math.PI * 2);
    celGrad(ctx, 0, -18, 6, -15, "#86efac", "#16a34a", "#14532d", 0.7);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(-4.5, -4, 2.8, 1.4, -0.5, 0, Math.PI * 2);
    ctx.arc(6.5, 5, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(-2, 8.8);
    drawMasterEyes(ctx, "star", "#0284c7", "#0c4a6e", blink, false);
    ctx.restore();
    return;
  }

  // p-ghost
  const floatY = Math.sin(timeSec * (isMoving ? 10 : 3.8)) * 3.5;
  ctx.translate(0, floatY - jumpY);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.ellipse(0, 15 - floatY + jumpY * 0.8, 9, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(facing, 1);
  if (isMoving) ctx.rotate(0.18 * speedScale);
  const wv = Math.sin(timeSec * 14) * 2;
  ctx.beginPath();
  ctx.arc(0, -1, 10.5, Math.PI, 0);
  ctx.lineTo(10.5, 12 + wv * 0.4);
  ctx.lineTo(5, 9);
  ctx.lineTo(0, 12.5 - wv * 0.4);
  ctx.lineTo(-5, 9);
  ctx.lineTo(-10.5, 12 + wv * 0.4);
  ctx.closePath();
  celGrad(ctx, 0, -10, 0, 12, "#ffffff", "#e2e8f0", "#a855f7", 1.15);
  ctx.save();
  ctx.translate(-1.5, 5.2);
  drawMasterEyes(ctx, "soft", "#6b21a8", "#4c1d95", blink, false);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, -11, 7.2, 1.8, -0.1, 0, Math.PI * 2);
  celGrad(ctx, -5, -12, 5, -10, "#7e22ce", "#3b0764", "#fde047", 0.9);
  ctx.beginPath();
  ctx.moveTo(-4, -11.3);
  ctx.lineTo(0, -18);
  ctx.lineTo(4, -11.3);
  celGrad(ctx, 0, -18, 0, -11, "#7e22ce", "#3b0764", "#fde047", 0.9);
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(15, 6, 3.2, 0, Math.PI * 2);
  ctx.fill();
}
