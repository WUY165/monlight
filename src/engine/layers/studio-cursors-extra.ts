import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst } from "./studio-bloom";
import { safeLinearGrad, safeRadialGrad } from "./studio-cursors-draw-utils";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

function glow(ctx: CanvasRenderingContext2D, color: string, blur = 10): void {
  drawGlowStamp(ctx, 0, 0, blur * 2.1, color, 0.34, true);
}

export function renderPaperBoatCompanion(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  timeSec: number,
  isMoving: boolean,
  color: string,
): void {
  if (!isMoving) {
    for (const off of [0, 0.5] as const) {
      const ringPhase = (timeSec * 0.72 + off) % 1;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = (1 - ringPhase) * 0.5;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(0, 4.5, 9 + ringPhase * 15, 4 + ringPhase * 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  const moveAng = isMoving ? Math.atan2(vy, vx) : 0;
  const rock = isMoving ? Math.sin(timeSec * 14) * 0.08 : Math.sin(timeSec * 3.4) * 0.14;
  const bobY = isMoving ? Math.sin(timeSec * 15) * 1.5 : Math.sin(timeSec * 3.4) * 2.5;
  ctx.translate(0, bobY);
  ctx.rotate(moveAng + rock);
  glow(ctx, color, 10);
  if (isMoving) {
    const spray = 3.2 + Math.abs(Math.sin(timeSec * 18)) * 3.5;
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(11.5, -2); ctx.quadraticCurveTo(6, -6 - spray, -1, -7.5 - spray * 0.6);
    ctx.moveTo(11.5, 2); ctx.quadraticCurveTo(6, 6 + spray, -1, 7.5 + spray * 0.6);
    ctx.stroke();
    drawStardustPin(ctx, -2, -7 - spray * 0.5, 0.9, "#ffffff", 0.9);
    drawStardustPin(ctx, -2, 7 + spray * 0.5, 0.9, "#ffffff", 0.9);
  }
  ctx.fillStyle = safeLinearGrad(ctx, 15, -8, -13, 8, [[0, "#ffffff"], [0.55, "#e0f2fe"], [1, "#bae6fd"]], "#e0f2fe");
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(15.5, 0); ctx.lineTo(6.2, 8.2); ctx.lineTo(-10.2, 7.2); ctx.lineTo(-13.5, 0); ctx.lineTo(-10.2, -7.2); ctx.lineTo(6.2, -8.2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = `${color}55`;
  ctx.beginPath(); ctx.moveTo(15.5, 0); ctx.lineTo(-13.5, 0); ctx.lineTo(-10.2, 7.2); ctx.lineTo(6.2, 8.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = safeLinearGrad(ctx, 9, 0, -4, 0, [[0, "#ffffff"], [1, color]], color);
  ctx.beginPath(); ctx.moveTo(9.5, 0); ctx.lineTo(-4.2, 4.4); ctx.lineTo(-4.2, -4.4); ctx.closePath(); ctx.fill();
  const flap = Math.sin(timeSec * (isMoving ? 18 : 7)) * (isMoving ? 3.5 : 1.6);
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(1, -11.5); ctx.stroke();
  ctx.fillStyle = "#fb7185";
  ctx.beginPath(); ctx.moveTo(1, -11.5); ctx.quadraticCurveTo(-5, -12.5 + flap * 0.5, -11.5, -9.2 + flap); ctx.lineTo(1, -6.5); ctx.closePath(); ctx.fill();
  drawOpticalStarburst(ctx, 1, -12, 3.8, 0, "#fef08a", 0.88);
}

export function renderInkDragonV2(ctx: CanvasRenderingContext2D, timeSec: number, isMoving: boolean, color: string): void {
  const spd = isMoving ? 6.2 : 2.8;
  const n = 16;
  const pts: { x: number; y: number; u: number }[] = [];
  for (let i = 0; i < n; i += 1) {
    const u = i / (n - 1);
    const a = timeSec * spd - i * 0.24;
    const r = (isMoving ? 13 : 17) + Math.sin(timeSec * 5 - i * 0.6) * 3.2;
    pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.86, u });
  }
  const leftEdge: { x: number; y: number }[] = [];
  const rightEdge: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i += 1) {
    const p = pts[i]!;
    const prev = pts[Math.max(0, i - 1)]!;
    const next = pts[Math.min(n - 1, i + 1)]!;
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const halfW = (1 - p.u * 0.86) * 4.5 + (i === 1 ? 0.8 : 0);
    leftEdge.push({ x: p.x + nx * halfW, y: p.y + ny * halfW });
    rightEdge.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
  }
  glow(ctx, color, 11);
  ctx.fillStyle = safeLinearGrad(ctx, pts[0]!.x, pts[0]!.y, pts[n - 1]!.x, pts[n - 1]!.y, [[0, "#ffffff"], [0.22, color], [0.7, "#38bdf8"], [1, "rgba(15,23,42,0.12)"]], color);
  ctx.beginPath();
  leftEdge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  for (let i = n - 1; i >= 0; i -= 1) ctx.lineTo(rightEdge[i]!.x, rightEdge[i]!.y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(254,240,138,0.82)";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  pts.slice(0, 13).forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  for (let i = 2; i < 13; i += 2) drawStardustPin(ctx, pts[i]!.x, pts[i]!.y, 0.85, "#fef08a", 0.9);

  const h = pts[0]!;
  const h1 = pts[1]!;
  const ang = Math.atan2(h.y - h1.y, h.x - h1.x);
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(ang);
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#a7f3d0";
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(8.5, 0); ctx.lineTo(2.2, -4.6); ctx.lineTo(-4.2, -3.5); ctx.lineTo(-4.2, 3.5); ctx.lineTo(2.2, 4.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.45;
  ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(-9.5, -7.8); ctx.moveTo(-2, 3); ctx.lineTo(-9.5, 7.8); ctx.stroke();
  ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 1.0;
  const wv = Math.sin(timeSec * 10) * 2.5;
  ctx.beginPath();
  ctx.moveTo(5.2, -2.5); ctx.quadraticCurveTo(2, -8.2, -5.2, -9.2 + wv);
  ctx.moveTo(5.2, 2.5); ctx.quadraticCurveTo(2, 8.2, -5.2, 9.2 - wv);
  ctx.stroke();
  drawStardustPin(ctx, 2.8, -1.7, 0.95, "#fde047", 1);
  drawStardustPin(ctx, 2.8, 1.7, 0.95, "#fde047", 1);
  ctx.restore();

  const pa = timeSec * spd + 0.65;
  const pr = isMoving ? 13 : 17;
  const px = Math.cos(pa) * pr;
  const py = Math.sin(pa) * pr * 0.86;
  drawGlowStamp(ctx, px, py, 10, "#fde047", 0.55, true);
  drawOpticalStarburst(ctx, px, py, 5.2, timeSec * 3, "#fef08a", 0.95);
}

export function renderPlasmaAndAstrolabe(ctx: CanvasRenderingContext2D, id: string, timeSec: number, isMoving: boolean, color: string): void {
  if (id === "d-plasma-orb") {
    glow(ctx, color, 12);
    const pulse = 9.2 + Math.sin(timeSec * 10) * 1.3;
    ctx.fillStyle = safeRadialGrad(ctx, 0, 0, 0.8, 0, 0, pulse, [[0, "#ffffff"], [0.42, color], [1, "rgba(15,23,42,0.88)"]], color);
    ctx.strokeStyle = "#bae6fd";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const step = Math.floor(timeSec * (isMoving ? 18 : 11));
    for (let k = 0; k < 4; k += 1) {
      const a = step * 1.7 + k * 1.57;
      const x1 = Math.cos(a) * 18;
      const y1 = Math.sin(a) * 16;
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      const pts: { x: number; y: number }[] = [{ x: Math.cos(a) * 2, y: Math.sin(a) * 2 }];
      for (let s = 1; s <= 4; s += 1) {
        const r = s / 5;
        const j = Math.sin((step + k) * 19 + s * 7.3) * 4.8;
        pts.push({ x: x1 * r + nx * j, y: y1 * r + ny * j });
      }
      pts.push({ x: x1, y: y1 });
      ctx.strokeStyle = k % 2 === 0 ? color : "#c084fc";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.85;
      ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke();
      drawStardustPin(ctx, x1, y1, 1.05, "#ffffff", 0.95);
    }
    drawOpticalStarburst(ctx, 0, 0, 5.8, timeSec * 2, "#ffffff", 0.95);
    return;
  }

  glow(ctx, "#fde047", 10);
  ctx.save();
  ctx.rotate(timeSec * 0.95);
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.15;
  ctx.beginPath(); ctx.arc(0, 0, 16.2, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = `${color}cc`;
  for (const flip of [1, -1] as const) {
    ctx.beginPath();
    for (let k = 0; k < 3; k += 1) {
      const a = (k * Math.PI * 2) / 3 + (flip < 0 ? Math.PI : 0);
      const px = Math.cos(a) * 11.4;
      const py = Math.sin(a) * 11.4;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  drawDiamondFacet(ctx, 0, 0, 3.0, 3.0, timeSec, "#ffffff", "#fde047", color);
  const a1 = timeSec * (isMoving ? 5 : 2.2);
  const a2 = a1 + Math.PI;
  drawOpticalStarburst(ctx, Math.cos(a1) * 17, Math.sin(a1) * 13, 4.8, a1, "#fde047", 0.95);
  drawOpticalStarburst(ctx, Math.cos(a2) * 17, Math.sin(a2) * 13, 4.2, -a2, "#e879f9", 0.92);
}

export function renderFireflySpiritV2(ctx: CanvasRenderingContext2D, timeSec: number, color: string): void {
  glow(ctx, color, 11);
  ctx.translate(0, Math.sin(timeSec * 4.2) * 3.5);
  const flap = Math.sin(timeSec * 14) * 0.26;
  for (const s of [-1, 1] as const) {
    ctx.save();
    ctx.scale(s, 1);
    ctx.rotate(-0.3 + flap);
    ctx.fillStyle = safeLinearGrad(ctx, 0, -5, 17, 1, [[0, "rgba(255,255,255,0.78)"], [0.6, "rgba(236,252,203,0.45)"], [1, `${color}55`]], "rgba(236,252,203,0.45)");
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(9.2, -5, 8.8, 3.2, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7.2, 1.2, 6.2, 2.3, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = safeLinearGrad(ctx, 0, -1, 0, 10, [[0, "#6ee7b7"], [0.6, "#10b981"], [1, "#065f46"]], "#10b981");
  ctx.strokeStyle = "#d1fae5";
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(-4, -1); ctx.lineTo(4, -1); ctx.lineTo(6.2, 9.2); ctx.quadraticCurveTo(0, 11.4, -6.2, 9.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath(); ctx.arc(0, -5.5, 3.9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#059669";
  ctx.beginPath(); ctx.moveTo(-5.2, -5); ctx.quadraticCurveTo(0, -14.5, 5.2, -5); ctx.closePath(); ctx.fill();
  const sw = Math.sin(timeSec * 5) * 2.2;
  const lx = 11 + sw * 0.45;
  const ly = 9.5;
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.25;
  ctx.beginPath(); ctx.moveTo(4, 1); ctx.lineTo(11, 1); ctx.lineTo(lx, 5.2); ctx.stroke();
  drawGlowStamp(ctx, lx, ly, 12, "#fde047", 0.62, true);
  drawDiamondFacet(ctx, lx, ly, 2.8, 3.8, 0, "#ffffff", "#fef08a", "#f59e0b");
  drawOpticalStarburst(ctx, lx, ly, 5.0, timeSec * 2, "#fef08a", 0.95);
}
