import { drawPhoenixEmbers, safeLinearGrad, safeRadialGrad, setGlow } from "./studio-cursors-draw-utils";

export function renderMythicCompanion(
  ctx: CanvasRenderingContext2D,
  id: string,
  vx: number,
  vy: number,
  t: number,
  isMoving: boolean,
  color: string,
): boolean {
  const spd = isMoving ? 2.1 : 1.0;
  const bank = Math.max(-0.4, Math.min(0.4, vx * 0.05));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (id === "d-phoenix") {
    setGlow(ctx, color, 11);
    ctx.rotate((isMoving ? Math.atan2(vy, Math.max(2, Math.abs(vx))) * 0.3 : 0) + bank * 0.4);
    const wingReach = 0.82 + Math.sin(t * 6.4 * spd) * 0.18;
    for (const [yo, amp, col, lw] of [[-4, 4.5, "#fde047", 1.6], [0, 6.2, color, 2.5], [4, 4.5, "#fb923c", 1.6]] as const) {
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-6, yo * 0.4);
      ctx.bezierCurveTo(-15, yo + Math.sin(t * 7 * spd + yo) * amp, -25, yo - Math.cos(t * 7 * spd) * amp, -34, yo * 0.75 + Math.sin(t * 5) * 3);
      ctx.stroke();
    }
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(-34, Math.sin(t * 5) * 3, 2.1, 0, Math.PI * 2); ctx.fill();
    for (const sy of [-1, 1] as const) {
      ctx.save(); ctx.scale(1, sy * wingReach);
      ctx.fillStyle = safeLinearGrad(ctx, 4, 0, -20, -26, [[0, "#fef08a"], [0.45, color], [1, "#dc2626"]], color);
      ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(8, -2); ctx.quadraticCurveTo(4, -14, -9, -28); ctx.lineTo(-7, -19); ctx.lineTo(-17, -24);
      ctx.lineTo(-11, -15); ctx.lineTo(-20, -18); ctx.lineTo(-13, -10); ctx.lineTo(-20, -11); ctx.lineTo(-10, -5); ctx.lineTo(-6, -2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(5, -3); ctx.quadraticCurveTo(-1, -13, -8, -22); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = safeLinearGrad(ctx, -9, 0, 19, 0, [[0, "#dc2626"], [0.5, color], [1, "#fef9c3"]], "#fef08a");
    ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(11, -3.5); ctx.quadraticCurveTo(3, -4.5, -9, 0); ctx.quadraticCurveTo(3, 4.5, 11, 3.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(10, -2.5); ctx.quadraticCurveTo(2, -8, -5, -7.2); ctx.moveTo(10, 2.5); ctx.quadraticCurveTo(2, 8, -5, 7.2); ctx.stroke();
    drawPhoenixEmbers(ctx, t);
    return true;
  }

  if (id === "d-plume-phoenix") {
    setGlow(ctx, color, 11);
    ctx.rotate(bank * 0.45);
    for (let i = 0; i < 4; i += 1) {
      const y0 = (i - 1.5) * 3.8;
      const fl = Math.sin(t * 6.5 * spd + i * 1.1) * 5.2;
      const len = -26 - (i === 1 || i === 2 ? 9 : 2);
      ctx.strokeStyle = i % 2 === 0 ? "#fde047" : color;
      ctx.lineWidth = i === 1 ? 2.4 : 1.5;
      ctx.beginPath(); ctx.moveTo(-3, y0 * 0.3); ctx.bezierCurveTo(-12, y0 + fl, -20, y0 - fl, len, y0 * 0.75 + fl * 0.45); ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(len, y0 * 0.75 + fl * 0.45, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(len, y0 * 0.75 + fl * 0.45, 0.9, 0, Math.PI * 2); ctx.fill();
    }
    const beat = Math.sin(t * 6.0 * spd) * 0.16;
    for (let k = 0; k < 6; k += 1) {
      const ang = -1.65 + k * 0.24 + beat;
      const len = 23 - k * 1.8;
      ctx.save(); ctx.translate(1.5, -1); ctx.rotate(ang);
      ctx.fillStyle = safeLinearGrad(ctx, 0, 0, len, 0, [[0, "#fef08a"], [0.55, color], [1, k % 2 === 0 ? "#dc2626" : "#fde047"]], color);
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(len * 0.65, -3.6, len, 0); ctx.quadraticCurveTo(len * 0.6, 2.5, 0, 1.6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.moveTo(-5, 2.5); ctx.quadraticCurveTo(3, -4, 9, -1.5); ctx.bezierCurveTo(13, -3, 12, -11, 16.5, -11.8);
    ctx.lineTo(22, -10.2); ctx.lineTo(17, -8.2); ctx.bezierCurveTo(14, -5.5, 11.5, 4.5, 1, 4.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(15, -11.8); ctx.quadraticCurveTo(8, -18, -1, -15.5); ctx.moveTo(14, -11); ctx.quadraticCurveTo(9, -15, 2.5, -12.5); ctx.stroke();
    ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(17, -10.3, 1.05, 0, Math.PI * 2); ctx.fill();
    drawPhoenixEmbers(ctx, t);
    return true;
  }

  if (id === "d-crane-flock") {
    setGlow(ctx, color, 9);
    ctx.strokeStyle = "rgba(148,163,184,0.35)"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.ellipse(0, 1, 22, 10, -0.15, 0, Math.PI * 2); ctx.stroke();
    for (const [ph, scC] of [[0, 0.92], [Math.PI, 0.74]] as const) {
      const a = t * 1.7 * spd + ph;
      ctx.save(); ctx.translate(Math.cos(a) * 14, Math.sin(a * 2) * 5.8); ctx.scale(scC, scC);
      const fl = Math.sin(t * 6.5 * spd + ph) * 6.5;
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(-5, -15 + fl, -12, -6 + fl * 0.5); ctx.lineTo(-4.5, 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.moveTo(-5, -1 + fl * 0.2); ctx.lineTo(-12, -5.5 + fl * 0.5); ctx.lineTo(-9, -2 + fl * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.ellipse(1, 1, 5.6, 2.5, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(4.5, 0); ctx.bezierCurveTo(8.5, -3, 9.5, -5.5, 12.2, -4.6); ctx.stroke();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(12.2, -4.6); ctx.lineTo(16.2, -3.6); ctx.stroke();
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(-11.5, 4); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(12, -5.2, 1.35, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return true;
  }

  if (id === "d-lotus-lantern") {
    setGlow(ctx, color, 10);
    const bloom = 0.84 + Math.sin(t * 2.8 * spd) * 0.15;
    ctx.translate(0, Math.sin(t * 3.2) * 2 + 2);
    for (const [rw, al] of [[22, 0.35], [16, 0.55]] as const) {
      const p = (t * 0.5 + rw * 0.02) % 1;
      ctx.strokeStyle = `rgba(56,189,248,${al * (1 - p * 0.45)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 10.5, rw + p * 3.5, 4.8 + p, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#065f46"; ctx.strokeStyle = "#34d399"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.ellipse(0, 9.5, 15, 3.8, 0, 0.3, Math.PI * 1.9); ctx.lineTo(0, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [ang, scP, c1, c2] of [[-0.95, 0.76, "#be185d", color], [0.95, 0.76, "#be185d", color], [-0.55, 0.9, "#db2777", "#f9a8d4"], [0.55, 0.9, "#db2777", "#f9a8d4"], [-0.24, 1.0, "#ec4899", "#fbcfe8"], [0.24, 1.0, "#ec4899", "#fbcfe8"], [0, 1.08, "#fbcfe8", "#ffffff"]] as const) {
      ctx.save(); ctx.rotate(ang * bloom); ctx.scale(scP, scP);
      ctx.fillStyle = safeLinearGrad(ctx, 0, 9, 0, -15, [[0, c1], [1, c2]], c2);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(0, 9); ctx.bezierCurveTo(-5, 0, -4, -12.5, 0, -15); ctx.bezierCurveTo(4, -12.5, 5, 0, 0, 9); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, -4, 2.8, 0, Math.PI * 2); ctx.fill();
    for (let k = -2; k <= 2; k += 1) { ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(k * 2.1, -9); ctx.stroke(); }
    return true;
  }

  if (id === "d-jade-ring") {
    setGlow(ctx, color, 10);
    ctx.rotate(Math.sin(t * 2.8 * spd) * 0.14 + bank * 0.35);
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 1.4;
    ctx.strokeRect(-3.6, -18, 7.2, 7.2);
    ctx.beginPath(); ctx.arc(-4.3, -14.5, 2, 0, Math.PI * 2); ctx.arc(4.3, -14.5, 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = safeRadialGrad(ctx, -2.5, -2.5, 2, 0, 0, 12, [[0, "#d1fae5"], [0.55, color], [1, "#065f46"]], color);
    ctx.lineWidth = 4.8; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.95;
    ctx.beginPath(); ctx.arc(0, 0, 11.6, 0, Math.PI * 2); ctx.arc(0, 0, 6.4, 0, Math.PI * 2); ctx.stroke();
    const sw = Math.sin(t * 4.5) * 4 + bank * 9;
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(sw * 0.25, 12, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 1.4;
    for (const dx of [-2.3, 0, 2.3] as const) { ctx.beginPath(); ctx.moveTo(sw * 0.25 + dx * 0.5, 14); ctx.quadraticCurveTo(sw * 0.6 + dx, 19, sw + dx * 1.3, 24); ctx.stroke(); }
    return true;
  }

  if (id === "d-sakura-whirl") {
    setGlow(ctx, color, 9);
    for (const [rx, ry, rot, al] of [[22, 11, -0.25, 0.42], [16, 7.5, 0.22, 0.28]] as const) {
      ctx.strokeStyle = `rgba(244,114,182,${al})`; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, rot, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.save(); ctx.rotate(t * 0.9 * spd);
    for (let k = 0; k < 5; k += 1) {
      ctx.save(); ctx.rotate((k * Math.PI * 2) / 5); ctx.fillStyle = "#fbcfe8"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3.4, -5.8, -1.2, -7.5); ctx.lineTo(0, -5.8); ctx.lineTo(1.2, -7.5); ctx.quadraticCurveTo(3.4, -5.8, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    for (let k = 0; k < 8; k += 1) {
      const a = t * 2.1 * spd + (k * Math.PI) / 4;
      const scP = 0.72 + (k % 3) * 0.14;
      ctx.save(); ctx.translate(Math.cos(a) * 19.5, Math.sin(a) * 11); ctx.rotate(a + 1.1); ctx.scale(scP, scP * Math.max(0.38, Math.abs(Math.cos(t * 3.5 + k))));
      ctx.fillStyle = k % 2 === 0 ? "#fbcfe8" : color;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3, -4.8, -1, -6.2); ctx.lineTo(0, -4.5); ctx.lineTo(1, -6.2); ctx.quadraticCurveTo(3, -4.8, 0, 0); ctx.fill(); ctx.restore();
    }
    return true;
  }

  if (id === "d-dandelion-wisp") {
    setGlow(ctx, color, 9);
    ctx.rotate(Math.sin(t * 2.2 * spd) * 0.12 + bank * 0.35);
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, 2); ctx.quadraticCurveTo(-4, 12, -6, 21); ctx.stroke();
    ctx.fillStyle = "#10b981"; ctx.beginPath(); ctx.moveTo(-5, 14); ctx.quadraticCurveTo(-15, 11, -17, 16); ctx.quadraticCurveTo(-11, 18, -5, 17); ctx.fill();
    ctx.save(); ctx.translate(-3, 2); ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 18; k += 1) {
      const a = (k * Math.PI) / 9;
      ctx.strokeStyle = color; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(Math.cos(a) * 11.5, Math.sin(a) * 11.5, 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    for (let s = 0; s < 3; s += 1) {
      const p = (t * 0.48 + s * 0.33) % 1;
      ctx.save(); ctx.globalAlpha = 1 - p; ctx.translate(7 + p * 19, -3 - p * 15 + Math.sin(p * 7 + s) * 2.5); ctx.rotate(0.45);
      ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 0.95; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -6); ctx.moveTo(-3, -8.5); ctx.quadraticCurveTo(0, -5.5, 3, -8.5); ctx.stroke();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0.5, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return true;
  }

  if (id === "d-aurora-moth") {
    setGlow(ctx, color, 10);
    ctx.rotate(bank * 0.4);
    const fl = 0.54 + Math.sin(t * 6.5 * spd) * 0.36;
    for (const s of [-1, 1] as const) {
      ctx.save(); ctx.scale(s * fl, 1);
      ctx.fillStyle = safeLinearGrad(ctx, 0, -15, 22, 16, [[0, "#a7f3d0"], [0.5, color], [1, "#818cf8"]], color);
      ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.bezierCurveTo(16, -20, 23, -3, 2.5, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(14, 3.5, 12, 13, 6 + Math.sin(t * 7) * 1.2, 22); ctx.quadraticCurveTo(2.5, 16, 1, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1e1b4b"; ctx.beginPath(); ctx.arc(10, -6, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(10, -6, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 0, 1.9, 6.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 0.95; ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.quadraticCurveTo(-3.5, -12, -6.5, -10.5); ctx.moveTo(0, -6.5); ctx.quadraticCurveTo(3.5, -12, 6.5, -10.5); ctx.stroke();
    return true;
  }

  if (id === "d-maple-wind") {
    setGlow(ctx, color, 9);
    ctx.strokeStyle = "rgba(251,146,60,0.4)"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, 0, 22, 9, -0.25, 0, Math.PI * 1.45); ctx.stroke();
    ctx.save(); ctx.rotate(Math.sin(t * 2.1 * spd) * 0.55 + (isMoving ? t * 1.5 : 0)); ctx.scale(Math.max(0.45, Math.abs(Math.cos(t * 2.6 * spd))), 1);
    ctx.fillStyle = safeRadialGrad(ctx, 0, -2, 1, 0, 0, 16, [[0, "#fde047"], [0.5, "#f97316"], [1, color]], color);
    ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -16);
    for (const a of [-1.45, -0.95, -0.45, 0, 0.45, 0.95, 1.45] as const) {
      const r = a === 0 ? 16 : Math.abs(a) < 0.6 ? 13.5 : Math.abs(a) < 1.1 ? 11 : 7.5;
      ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); ctx.lineTo(Math.sin(a + 0.2) * (r * 0.42), -Math.cos(a + 0.2) * (r * 0.42));
    }
    ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 0.85; ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, -13); ctx.moveTo(0, 1); ctx.lineTo(-9, -5); ctx.moveTo(0, 1); ctx.lineTo(9, -5); ctx.stroke();
    ctx.restore();
    return true;
  }

  return false;
}
