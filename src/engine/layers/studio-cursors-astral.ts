import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst } from "./studio-bloom";
import { drawStar4, safeLinearGrad, safeRadialGrad, setGlow } from "./studio-cursors-draw-utils";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export function renderAstralCompanion(
  ctx: CanvasRenderingContext2D,
  id: string,
  vx: number,
  t: number,
  isMoving: boolean,
  color: string,
): boolean {
  const spd = isMoving ? 2.1 : 1.0;
  const bank = Math.max(-0.4, Math.min(0.4, vx * 0.05));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (id === "d-galaxy-spiral") {
    setGlow(ctx, color, 11);
    ctx.save();
    ctx.scale(1, 0.56);
    ctx.rotate(t * 2.1 * spd);
    ctx.fillStyle = safeRadialGrad(
      ctx,
      0,
      0,
      1,
      0,
      0,
      23,
      [[0, "rgba(255,255,255,0.92)"], [0.3, "rgba(253,224,71,0.45)"], [0.65, "rgba(56,189,248,0.25)"], [1, "rgba(168,85,247,0)"]],
      "rgba(56,189,248,0.3)",
    );
    ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill();
    for (let arm = 0; arm < 3; arm += 1) {
      for (let i = 1; i <= 24; i += 1) {
        const a = (arm * Math.PI * 2) / 3 + i * 0.27;
        const r = i * 0.92;
        const col = i % 4 === 0 ? "#ffffff" : i % 3 === 0 ? "#fde047" : i % 2 === 0 ? color : "#e879f9";
        drawStardustPin(ctx, Math.cos(a) * r, Math.sin(a) * r, Math.max(0.55, 1.35 - i * 0.032), col, 0.95 - i * 0.02);
      }
    }
    ctx.restore();
    drawOpticalStarburst(ctx, 0, 0, 8.5, t * 1.2, "#ffffff", 0.96);
    drawStar4(ctx, Math.cos(t * 1.45) * 18, Math.sin(t * 1.45) * 8.5, 4, "#fde047");
    return true;
  }

  if (id === "d-crystal-orbit") {
    setGlow(ctx, color, 10);
    const y0 = Math.sin(t * 3.5) * 2.2;
    ctx.strokeStyle = "rgba(253,224,71,0.55)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, y0 + 2, 13.5, 4.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(0, -14 + y0); ctx.lineTo(-6.5, y0); ctx.lineTo(0, 2 + y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e9d5ff"; ctx.beginPath(); ctx.moveTo(0, -14 + y0); ctx.lineTo(6.5, y0); ctx.lineTo(0, 2 + y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9333ea"; ctx.beginPath(); ctx.moveTo(0, 2 + y0); ctx.lineTo(-6.5, y0); ctx.lineTo(0, 14 + y0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 2 + y0); ctx.lineTo(6.5, y0); ctx.lineTo(0, 14 + y0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(0, -14 + y0); ctx.lineTo(6.5, y0); ctx.lineTo(0, 14 + y0); ctx.lineTo(-6.5, y0); ctx.closePath(); ctx.stroke();
    for (let k = 0; k < 4; k += 1) {
      const a = t * 2.4 * spd + (k * Math.PI) / 2;
      const sx = Math.cos(a) * 18;
      const sy = Math.sin(a) * 10;
      ctx.strokeStyle = "rgba(103,232,249,0.52)"; ctx.lineWidth = 0.85; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(sx, sy); ctx.stroke();
      drawDiamondFacet(ctx, sx, sy, 2.8, 3.9, a * 0.5, "#bae6fd", k % 2 === 0 ? "#38bdf8" : "#f472b6", "#4c1d95");
    }
    drawOpticalStarburst(ctx, 0, -14 + y0, 4.6, t, "#ffffff", 0.9);
    return true;
  }

  if (id === "d-moon-eclipse") {
    setGlow(ctx, color, 10);
    drawGlowStamp(ctx, 0, 0, 26, color, 0.44, true);
    ctx.save();
    ctx.rotate(t * 0.55 * spd);
    ctx.strokeStyle = "rgba(253,224,71,0.62)"; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.arc(0, 0, 17.5, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 16; k += 1) {
      const a = (k * Math.PI) / 8;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 15.6, Math.sin(a) * 15.6); ctx.lineTo(Math.cos(a) * 17.5, Math.sin(a) * 17.5); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(168,85,247,0.72)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 0, 21.5, 8.2, -0.38 + Math.sin(t) * 0.1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(253,224,71,0.68)";
    ctx.beginPath(); ctx.ellipse(0, 0, 21.5, 8.2, 0.38 - Math.sin(t) * 0.1, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = safeRadialGrad(ctx, -2, -2, 1, 0, 0, 8.2, [[0, "#1e1b4b"], [0.75, "#050816"], [1, "#fde047"]], "#090d16");
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawStar4(ctx, 5.2, -5.2, 4.6, "#ffffff");
    for (let k = 0; k < 4; k += 1) {
      const a = t * 1.45 * spd + (k * Math.PI) / 2;
      const mx = Math.cos(a) * 17.5;
      const my = Math.sin(a) * 17.5;
      ctx.fillStyle = color;
      if (k === 0) { ctx.beginPath(); ctx.arc(mx, my, 3.2, 0, Math.PI * 2); ctx.fill(); }
      else if (k === 1) { ctx.beginPath(); ctx.arc(mx, my, 3, -Math.PI * 0.5, Math.PI * 0.5); ctx.fill(); }
      else if (k === 2) { ctx.beginPath(); ctx.arc(mx, my, 3, 0.35, Math.PI * 1.65); ctx.fill(); }
      else { ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(mx, my, 2.7, 0, Math.PI * 2); ctx.stroke(); }
    }
    return true;
  }

  if (id === "d-arcane-circle") {
    setGlow(ctx, color, 10);
    ctx.save(); ctx.rotate(t * 0.9 * spd);
    ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 24; k += 1) {
      const a = (k * Math.PI) / 12;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 16.8, Math.sin(a) * 16.8); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke();
    }
    ctx.restore();
    for (const [rad, dir, c, sides] of [[14.5, 1.15, color, 3], [10.8, -1.75, "#fde047", 4]] as const) {
      ctx.save(); ctx.rotate(t * dir * spd); ctx.strokeStyle = c; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      for (const flip of [0, Math.PI / sides] as const) {
        ctx.beginPath();
        for (let k = 0; k < sides; k += 1) {
          const a = flip + (k * Math.PI * 2) / sides;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
    }
    drawStar4(ctx, 0, 0, 5, "#ffffff");
    return true;
  }

  if (id === "d-manta-ray") {
    setGlow(ctx, color, 10);
    ctx.rotate(-0.26 + bank * 0.55);
    const w1 = Math.sin(t * 5 * spd) * 4;
    const w2 = Math.sin(t * 5 * spd - 0.9) * 6.5;
    ctx.fillStyle = safeLinearGrad(ctx, 14, 0, -12, 0, [[0, "#ffffff"], [0.35, color], [1, "#0369a1"]], color);
    ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 0.95;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.bezierCurveTo(7, -10.5 + w1, -2, -21 + w2, -10.5, -12 + w2);
    ctx.quadraticCurveTo(-4, -3.5, -8.5, 0); ctx.quadraticCurveTo(-4, 3.5, -10.5, 12 - w2);
    ctx.bezierCurveTo(-2, 21 - w2, 7, 10.5 - w1, 14, 0); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(12, -3); ctx.lineTo(17.5, -4.8); ctx.moveTo(12, 3); ctx.lineTo(17.5, 4.8); ctx.stroke();
    ctx.fillStyle = "#e0f2fe";
    for (const [sx, sy] of [[4, -3.5], [4, 3.5], [0, -5], [0, 5]] as const) { ctx.beginPath(); ctx.arc(sx, sy, 1, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 1.15; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-15.5, Math.sin(t * 7) * 4.8, -24, 0); ctx.stroke();
    return true;
  }

  if (id === "d-bubbles-ribbon") {
    setGlow(ctx, color, 9);
    ctx.strokeStyle = safeLinearGrad(ctx, -20, 0, 20, 0, [[0, "#38bdf8"], [0.5, color], [1, "#fde047"]], color);
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) {
      const a = (i / 40) * Math.PI * 2;
      const px = Math.sin(a) * 20;
      const py = Math.sin(a * 2) * 9;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    for (let k = 0; k < 6; k += 1) {
      const a = t * 1.95 * spd + (k * Math.PI) / 3;
      const r = 2.6 + (k % 3) * 1.25;
      const bx = Math.sin(a) * 18.5;
      const by = Math.sin(a * 2) * 9.5;
      ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.strokeStyle = k % 3 === 0 ? "#38bdf8" : k % 3 === 1 ? color : "#fde047"; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
    }
    return true;
  }

  if (id === "d-cyber-cube") {
    setGlow(ctx, color, 10);
    const a4 = t * 1.35 * spd;
    const ay = t * 0.9 * spd;
    const ax = 0.55;
    const pts: [number, number][] = [];
    for (let i = 0; i < 16; i += 1) {
      const x = i & 1 ? 1 : -1;
      const y = i & 2 ? 1 : -1;
      const z = i & 4 ? 1 : -1;
      const w = i & 8 ? 1 : -1;
      const xw = x * Math.cos(a4) - w * Math.sin(a4);
      const w1 = x * Math.sin(a4) + w * Math.cos(a4);
      const d4 = 2.6 / (3.1 - w1 * 0.9);
      const xr = xw * d4 * Math.cos(ay) - z * d4 * Math.sin(ay);
      const zr = xw * d4 * Math.sin(ay) + z * d4 * Math.cos(ay);
      const yr = y * d4 * Math.cos(ax) - zr * Math.sin(ax);
      const zf = y * d4 * Math.sin(ax) + zr * Math.cos(ax);
      const d3 = 16 / (3.5 - zf * 0.45);
      pts.push([xr * d3, yr * d3]);
    }
    ctx.strokeStyle = "rgba(34,211,238,0.3)"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 6.5, 0.2, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 16; i += 1) {
      for (let b = 0; b < 4; b += 1) {
        const j = i ^ (1 << b);
        if (j > i) {
          ctx.strokeStyle = b === 3 ? "#f472b6" : (i & 8 ? "#38bdf8" : color);
          ctx.lineWidth = b === 3 ? 0.9 : 1.15;
          ctx.beginPath(); ctx.moveTo(pts[i]![0], pts[i]![1]); ctx.lineTo(pts[j]![0], pts[j]![1]); ctx.stroke();
        }
      }
      if (i % 2 === 0) drawStardustPin(ctx, pts[i]![0], pts[i]![1], 0.82, "#ffffff", 0.88);
    }
    drawOpticalStarburst(ctx, 0, 0, 4.8, t, "#67e8f9", 0.88);
    return true;
  }

  if (id === "d-music-wave") {
    setGlow(ctx, color, 9);
    ctx.strokeStyle = "rgba(56,189,248,0.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 24; k += 1) {
      const a = (k * Math.PI) / 12 + t * 0.65;
      const bar = 2 + Math.abs(Math.sin(t * 7.5 * spd + k * 0.7)) * 6.5;
      ctx.strokeStyle = k % 3 === 0 ? "#fde047" : k % 2 === 0 ? color : "#38bdf8"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10.5, Math.sin(a) * 10.5); ctx.lineTo(Math.cos(a) * (10.5 + bar), Math.sin(a) * (10.5 + bar)); ctx.stroke();
    }
    ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(-3, 4, 2.5, 1.8, -0.35, 0, Math.PI * 2); ctx.ellipse(4, 2.5, 2.5, 1.8, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.8, 3.5); ctx.lineTo(-0.8, -5.2); ctx.lineTo(6.2, -7); ctx.lineTo(6.2, 2); ctx.stroke();
    return true;
  }

  return false;
}
