import { drawSpStar4 } from "./special-constellation-silhouettes";

export { drawSpStar4 };

export function drawSpSakura5(ctx: CanvasRenderingContext2D, r: number, rot: number, col: string): void {
  ctx.save();
  ctx.rotate(rot);
  ctx.fillStyle = col;
  for (let k = 0; k < 5; k += 1) {
    ctx.save();
    ctx.rotate((k * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-r * 0.46, -r * 0.82, -r * 0.16, -r);
    ctx.lineTo(0, -r * 0.72);
    ctx.lineTo(r * 0.16, -r);
    ctx.quadraticCurveTo(r * 0.46, -r * 0.82, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#fde047";
  ctx.beginPath(); ctx.arc(0, 0, Math.max(0.8, r * 0.24), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawBraidedFirecracker(ctx: CanvasRenderingContext2D, timeSec: number, idx: number): void {
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 9); ctx.stroke();
  for (let k = 0; k < 4; k += 1) {
    const side = k % 2 === 0 ? -1 : 1;
    const fy = -7 + k * 4.5;
    ctx.save();
    ctx.translate(side * 3.8, fy);
    ctx.rotate(side * 0.42);
    ctx.fillStyle = "#dc2626"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.9;
    ctx.fillRect(-3.8, -1.9, 7.6, 3.8);
    ctx.strokeRect(-3.8, -1.9, 7.6, 3.8);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-1.2, -1.9, 2.4, 3.8);
    ctx.restore();
  }
  drawSpStar4(ctx, Math.sin(timeSec * 15 + idx) * 2, 11.5, 3.6 + Math.abs(Math.sin(timeSec * 16 + idx)) * 2.2, "#fde047");
}

export function drawCuteCatHead(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-7.5, -3); ctx.lineTo(-10, -13.5); ctx.lineTo(-1.5, -7.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7.5, -3); ctx.lineTo(10, -13.5); ctx.lineTo(1.5, -7.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fda4af";
  ctx.beginPath(); ctx.moveTo(-6.5, -5); ctx.lineTo(-8.2, -11); ctx.lineTo(-3, -7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(6.5, -5); ctx.lineTo(8.2, -11); ctx.lineTo(3, -7); ctx.fill();
  ctx.fillStyle = "#0284c7"; ctx.strokeStyle = "#bae6fd";
  ctx.beginPath(); ctx.ellipse(0, 0, 9.2, 7.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fef08a";
  ctx.beginPath(); ctx.ellipse(-3.5, -1, 2.3, 2.7, 0, 0, Math.PI * 2); ctx.ellipse(3.5, -1, 2.3, 2.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath(); ctx.ellipse(-3.3, -1, 0.9, 2.0, 0, 0, Math.PI * 2); ctx.ellipse(3.3, -1, 0.9, 2.0, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f472b6"; ctx.beginPath(); ctx.arc(0, 2.3, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 0.9;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 5.2, 1.2); ctx.lineTo(s * 12.5, 0.2); ctx.moveTo(s * 5.2, 3.1); ctx.lineTo(s * 12.5, 3.8); ctx.stroke();
  }
}

export function drawCartoonMouse(ctx: CanvasRenderingContext2D, vx: number, vy: number, idx: number, timeSec: number, panic: boolean): void {
  ctx.rotate(Math.atan2(vy, vx));
  ctx.strokeStyle = "#fda4af"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-14, Math.sin(timeSec * 14 + idx) * 5, -19, 1); ctx.stroke();
  ctx.fillStyle = "#b45309"; ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.ellipse(-1, 0, 8.6, 5.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (const ey of [-5.2, 5.2]) {
    ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.arc(1.5, ey, 3.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fda4af"; ctx.beginPath(); ctx.arc(1.8, ey, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(4.4, -1.6, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(4.8, -1.6, 0.85, 0, Math.PI * 2); ctx.arc(7.8, 0, 1.35, 0, Math.PI * 2); ctx.fill();
  if (panic) {
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 11px system-ui";
    ctx.fillText("!", 9.5, -6);
  }
}

export function drawAgarPlayer(ctx: CanvasRenderingContext2D, r: number): void {
  const g = ctx.createRadialGradient?.(-r * 0.28, -r * 0.28, r * 0.1, 0, 0, r);
  if (g) {
    g.addColorStop(0, "#6ee7b7"); g.addColorStop(0.65, "#10b981"); g.addColorStop(1, "#047857");
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = "#10b981";
  }
  ctx.strokeStyle = "#a7f3d0"; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#064e3b";
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.08, Math.max(1.3, r * 0.14), 0, Math.PI * 2); ctx.arc(r * 0.3, -r * 0.08, Math.max(1.3, r * 0.14), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(-r * 0.34, -r * 0.14, Math.max(0.65, r * 0.06), 0, Math.PI * 2); ctx.arc(r * 0.26, -r * 0.14, Math.max(0.65, r * 0.06), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#064e3b"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.22, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
}

export function drawAgarVirus(ctx: CanvasRenderingContext2D, r: number, rot: number): void {
  ctx.save(); ctx.rotate(rot);
  ctx.fillStyle = "rgba(244,63,94,0.45)"; ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let k = 0; k <= 28; k += 1) {
    const a = (k * Math.PI) / 14;
    const rad = k % 2 === 0 ? r * 1.18 : r * 0.82;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawFighterJet(ctx: CanvasRenderingContext2D, col: string): void {
  ctx.fillStyle = "#38bdf8"; ctx.fillRect(-10, -2.8, 3.5, 1.6); ctx.fillRect(-10, 1.2, 3.5, 1.6);
  ctx.fillStyle = "#0f172a"; ctx.strokeStyle = col; ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(9.5, 0); ctx.lineTo(-1, -3.2); ctx.lineTo(-6.2, -8.4); ctx.lineTo(-8.2, -7.2); ctx.lineTo(-5.2, -2);
  ctx.lineTo(-7.2, 0); ctx.lineTo(-5.2, 2); ctx.lineTo(-8.2, 7.2); ctx.lineTo(-6.2, 8.4); ctx.lineTo(-1, 3.2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.ellipse(2.2, 0, 3.1, 1.35, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawSpCoin(ctx: CanvasRenderingContext2D, timeSec: number, phase: number): void {
  const spinX = 0.55 + 0.45 * Math.abs(Math.sin(timeSec * 4.2 + phase));
  ctx.fillStyle = "#f59e0b"; ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, 0, 7.5 * spinX, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  drawSpStar4(ctx, 0, 0, 4.2 * spinX, "#fef9c3");
}

export function drawSpKoi(ctx: CanvasRenderingContext2D, vx: number, vy: number, idx: number, timeSec: number): void {
  ctx.rotate(Math.atan2(vy, vx));
  const tailSwing = Math.sin(timeSec * 9 + idx) * 3.5;
  ctx.fillStyle = idx % 2 === 0 ? "#ef4444" : "#f97316";
  ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-14, -4.5 + tailSwing * 0.5); ctx.lineTo(-14, 4.5 + tailSwing * 0.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(2.2, 0, 3.8, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(5.5, -1.6, 0.9, 0, Math.PI * 2); ctx.arc(5.5, 1.6, 0.9, 0, Math.PI * 2); ctx.fill();
}

export function drawRealBlackHole(ctx: CanvasRenderingContext2D, x: number, y: number, timeSec: number): void {
  ctx.save(); ctx.translate(x, y);
  const og = ctx.createRadialGradient?.(0, 0, 10, 0, 0, 52);
  if (og) {
    og.addColorStop(0, "rgba(0,0,0,0)"); og.addColorStop(0.28, "rgba(253,224,71,0.34)");
    og.addColorStop(0.56, "rgba(168,85,247,0.24)"); og.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  }
  for (let k = 0; k < 24; k += 1) {
    const baseA = (k * Math.PI * 2) / 24 + timeSec * (1.2 + (k % 3) * 0.6);
    const rad = 14 + (k % 4) * 5.2;
    ctx.strokeStyle = k % 3 === 0 ? "rgba(254,240,138,0.58)" : k % 3 === 1 ? "rgba(192,132,252,0.46)" : "rgba(56,189,248,0.42)";
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, rad, baseA, baseA + 0.55); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(254,240,138,0.88)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#020617"; ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
