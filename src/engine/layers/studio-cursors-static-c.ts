import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst, drawSparkle4 } from "./studio-bloom";
import { linGrad, radGrad } from "./studio-cursors-static";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

function drawStarPoly(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number, innerR: number, pts: number): void {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / pts - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function renderStaticCursorC(ctx: CanvasRenderingContext2D, id: string, color: string): boolean {
  if (id === "cyber-katana") {
    ctx.rotate(-0.68);
    ctx.translate(0, 18);
    drawGlowStamp(ctx, 1, -6, 20, color, 0.36, true);
    ctx.fillStyle = linGrad(ctx, -2, -18, 3.5, 7, [[0, "#ffffff"], [0.42, "#bae6fd"], [0.85, color], [1, "#0f172a"]], color);
    ctx.beginPath(); ctx.moveTo(0, -18.5); ctx.quadraticCurveTo(4.2, -5, 2.4, 6.8); ctx.lineTo(-1.2, 6.8); ctx.quadraticCurveTo(0.4, -5, 0, -18.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(0, -18.5); ctx.quadraticCurveTo(2.5, -5, 1.0, 6.5); ctx.stroke();
    ctx.fillStyle = linGrad(ctx, -6, 6.5, 6, 9, [[0, "#fef08a"], [0.5, "#f59e0b"], [1, "#fef08a"]], "#fde047");
    ctx.beginPath(); ctx.ellipse(0.4, 7.6, 6.2, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.moveTo(-1.7, 8.8); ctx.lineTo(2.1, 8.8); ctx.lineTo(1.8, 17); ctx.lineTo(-1.4, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.05;
    for (let y = 10; y <= 15; y += 2.4) { ctx.beginPath(); ctx.moveTo(-1.4, y); ctx.lineTo(1.8, y + 1.4); ctx.stroke(); }
    drawOpticalStarburst(ctx, 0, -18.5, 5.2, 0.68, "#ffffff", 0.94);
    return true;
  }

  if (id === "aim-reticle") {
    ctx.strokeStyle = color; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.15;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      ctx.beginPath(); ctx.moveTo(sx * 15.5, sy * 9.5); ctx.lineTo(sx * 15.5, sy * 15.5); ctx.lineTo(sx * 9.5, sy * 15.5); ctx.stroke();
    }
    ctx.strokeStyle = color; ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-16.5, 0); ctx.lineTo(-4.6, 0); ctx.moveTo(4.6, 0); ctx.lineTo(16.5, 0);
    ctx.moveTo(0, -16.5); ctx.lineTo(0, -4.6); ctx.moveTo(0, 4.6); ctx.lineTo(0, 16.5);
    ctx.stroke();
    drawOpticalStarburst(ctx, 0, 0, 4.8, 0, "#fde047", 0.95);
    return true;
  }

  if (id === "mech-cursor") {
    ctx.translate(-14, 2);
    ctx.fillStyle = linGrad(ctx, -11, -12, 14, 10, [[0, "#1e293b"], [0.65, "#0f172a"], [1, "#020617"]], "#0f172a");
    ctx.strokeStyle = color; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-11, -12); ctx.lineTo(14, -2); ctx.lineTo(2.2, 3.2); ctx.lineTo(6.2, 13.2); ctx.lineTo(-3.0, 5.2); ctx.lineTo(-11, 10.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = linGrad(ctx, -6, -7, 11, -2, [[0, color], [1, "#ffffff"]], color);
    ctx.beginPath(); ctx.moveTo(-6.5, -7.2); ctx.lineTo(11.5, -2.1); ctx.lineTo(0.2, 1.2); ctx.closePath(); ctx.fill();
    drawDiamondFacet(ctx, -8.2, 8.2, 2.2, 2.2, 0.4, "#fef08a", "#f59e0b", "#b45309");
    drawOpticalStarburst(ctx, 14, -2, 4.6, 0, "#ffffff", 0.92);
    return true;
  }

  if (id === "pixel-sword") {
    ctx.rotate(-0.75);
    ctx.translate(0, 17);
    const px = (gx: number, gy: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(gx * 2.4 - 1.2, gy * 2.4 - 1.2, 2.45, 2.45);
    };
    px(0, -7, "#ffffff");
    for (let k = -6; k <= 1; k += 1) { px(-1, k, "#e0f2fe"); px(0, k, k < -3 ? "#ffffff" : color); px(1, k, "#6d28d9"); }
    for (let h = -3; h <= 3; h += 1) px(h, 2, Math.abs(h) === 3 ? "#fef9c3" : "#fde047");
    px(0, 2, "#f43f5e"); px(0, 3, "#b45309"); px(0, 4, "#92400e"); px(0, 5, "#fde047");
    drawOpticalStarburst(ctx, 0, -16.8, 4.5, 0.75, "#ffffff", 0.9);
    return true;
  }

  if (id === "crescent-wand") {
    ctx.rotate(-0.45);
    ctx.translate(-2, 12);
    drawGlowStamp(ctx, 0, -9.5, 18, "#fde047", 0.36, true);
    ctx.strokeStyle = linGrad(ctx, 0, -2, 0, 17, [[0, "#fef08a"], [0.5, color], [1, "#f59e0b"]], "#fde047");
    ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 17); ctx.stroke();
    for (const s of [-1, 1] as const) {
      ctx.fillStyle = linGrad(ctx, 0, 0, s * 8, -3, [[0, "#fbcfe8"], [1, "#ffffff"]], "#f472b6");
      ctx.strokeStyle = "#f472b6"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -0.5); ctx.bezierCurveTo(s * 6, -5, s * 9, -1, s * 2, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = radGrad(ctx, -2, -10.5, 1, 0, -9.5, 10, [[0, "#ffffff"], [0.5, "#fef08a"], [1, "#f59e0b"]], "#fde047");
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.arc(0, -9.5, 8.4, 0.35, Math.PI * 1.65); ctx.arc(3.6, -9.5, 6.6, Math.PI * 1.65, 0.35, true); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawDiamondFacet(ctx, 2.2, -9.5, 2.8, 3.4, 0, "#fda4af", "#f43f5e", "#9f1239");
    drawOpticalStarburst(ctx, 2.2, -9.5, 5.2, 0.45, "#fef08a", 0.9);
    return true;
  }

  if (id === "astral-compass") {
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.35; ctx.beginPath(); ctx.arc(0, 0, 13.4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `${color}bb`; ctx.lineWidth = 0.85; ctx.beginPath(); ctx.arc(0, 0, 9.8, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 12; k += 1) {
      const a = (k * Math.PI) / 6;
      drawStardustPin(ctx, Math.cos(a) * 11.6, Math.sin(a) * 11.6, k % 3 === 0 ? 1.0 : 0.65, "#fef08a", 0.92);
    }
    for (const rot of [0, Math.PI / 2] as const) {
      ctx.save(); ctx.rotate(rot);
      const r = rot === 0 ? 15.2 : 11.2;
      ctx.fillStyle = rot === 0 ? color : "#fde047";
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(2.8, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(-2.8, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(2.8, 0); ctx.lineTo(-2.8, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    drawOpticalStarburst(ctx, 0, 0, 4.6, Math.PI / 4, "#ffffff", 0.95);
    return true;
  }

  if (id === "crystal-shard") {
    ctx.rotate(-0.42);
    ctx.translate(0, 17);
    drawGlowStamp(ctx, 0, -3, 19, color, 0.36, true);
    drawDiamondFacet(ctx, 0, -1, 8.2, 16.8, 0, color, "#a855f7", "#4c1d95");
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -17.5); ctx.lineTo(-3.2, -1); ctx.lineTo(0, 15.8); ctx.moveTo(0, -17.5); ctx.lineTo(3.2, -1); ctx.lineTo(0, 15.8); ctx.stroke();
    drawOpticalStarburst(ctx, 0, -17.4, 5.2, 0.42, "#ffffff", 0.95);
    return true;
  }

  if (id === "aurora-feather") {
    ctx.rotate(-0.48);
    ctx.translate(0, 17);
    drawGlowStamp(ctx, 0, -4, 18, color, 0.32, true);
    ctx.fillStyle = linGrad(ctx, -5, -17, 5, 14, [[0, "#ffffff"], [0.35, "#a7f3d0"], [0.68, color], [1, "#6366f1"]], color);
    ctx.beginPath();
    ctx.moveTo(0, -17.5); ctx.quadraticCurveTo(7.4, -8, 5.2, 2); ctx.lineTo(2.2, 3.2); ctx.lineTo(4.8, 6.2);
    ctx.quadraticCurveTo(2.2, 11.2, 0, 13.5); ctx.quadraticCurveTo(-6.2, 5, -5.8, -5); ctx.lineTo(-2.2, -6.2); ctx.lineTo(-5.2, -9.2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 0.7;
    for (const y of [-10, -5, 0, 5] as const) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(3.8, y - 2.6); ctx.moveTo(0, y); ctx.lineTo(-3.8, y - 2.6); ctx.stroke(); }
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.45; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 17.2); ctx.stroke();
    drawOpticalStarburst(ctx, 0, -17.2, 4.8, 0.48, "#ffffff", 0.92);
    return true;
  }

  if (id === "cat-paw-ptr") {
    ctx.fillStyle = radGrad(ctx, 0, 3, 1, 0, 5, 10, [[0, "#ffffff"], [0.75, "#fff7ed"], [1, "#fed7aa"]], "#fff7ed");
    ctx.strokeStyle = color; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 5, 9.8, 7.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const [px, py, pr] of [[-8.6, -4.0, 3.2], [-3.1, -8.6, 3.3], [3.1, -8.6, 3.3], [8.6, -4.0, 3.2]] as const) {
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = radGrad(ctx, px - 0.5, py - 0.5, 0.2, px, py, pr * 0.68, [[0, "#fbcfe8"], [1, color]], color);
      ctx.beginPath(); ctx.arc(px, py, pr * 0.62, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = radGrad(ctx, -1, 3.5, 0.5, 0, 5, 5.5, [[0, "#fbcfe8"], [1, color]], color);
    ctx.beginPath(); ctx.moveTo(0, 9.2); ctx.bezierCurveTo(-6.2, 5.2, -5.2, 0.8, 0, 3.2); ctx.bezierCurveTo(5.2, 0.8, 6.2, 5.2, 0, 9.2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.ellipse(-2.0, 4.0, 1.3, 0.8, -0.4, 0, Math.PI * 2); ctx.fill();
    drawSparkle4(ctx, 0, -12.8, 2.8, "#fde047");
    return true;
  }

  if (id === "butterfly-pin") {
    ctx.translate(-14, 12);
    ctx.strokeStyle = linGrad(ctx, -14, 12, 14, -12, [[0, "#f59e0b"], [0.6, "#fef08a"], [1, "#ffffff"]], "#fde047");
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(14, -12); ctx.stroke();
    const wg = linGrad(ctx, -12, -10, 12, 10, [[0, "#ffffff"], [0.35, "#f472b6"], [0.7, color], [1, "#38bdf8"]], color);
    for (const s of [-1, 1] as const) {
      ctx.fillStyle = wg; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.bezierCurveTo(s * 12.5, -13.5, s * 15.5, -1, s * 3, 2.2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(s * 10.5, 4, s * 9.5, 13.5, 0, 6.2); ctx.fill(); ctx.stroke();
      drawStardustPin(ctx, s * 7.6, -4.6, 0.95, "#fef08a", 0.95);
    }
    drawOpticalStarburst(ctx, 14, -12, 4.8, 0, "#ffffff", 0.94);
    return true;
  }

  if (id === "sakura-branch") {
    ctx.translate(-14, 10);
    ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.moveTo(-14, 12); ctx.quadraticCurveTo(-2, 4, 14, -10); ctx.moveTo(0, 3); ctx.lineTo(6.5, 7.2); ctx.stroke();
    for (const [fx, fy, sc] of [[-5, 2, 1.04], [5.2, -5.8, 0.98], [9.2, 6.2, 0.82]] as const) {
      for (let k = 0; k < 5; k += 1) {
        ctx.save(); ctx.translate(fx, fy); ctx.rotate((k * Math.PI * 2) / 5);
        ctx.fillStyle = linGrad(ctx, 0, 0, 0, -6.5 * sc, [[0, color], [0.55, "#fbcfe8"], [1, "#ffffff"]], "#fbcfe8");
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 0.55;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2.5 * sc, -4.6 * sc, -1 * sc, -6.6 * sc); ctx.lineTo(0, -5 * sc); ctx.lineTo(1 * sc, -6.6 * sc); ctx.quadraticCurveTo(2.5 * sc, -4.6 * sc, 0, 0); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      drawStardustPin(ctx, fx, fy, 1.15 * sc, "#fde047", 0.95);
    }
    drawOpticalStarburst(ctx, 14, -10, 4.5, 0, "#fbcfe8", 0.9);
    return true;
  }

  if (id === "candy-star") {
    ctx.rotate(-0.3);
    drawGlowStamp(ctx, 0, 0, 18, color, 0.34, true);
    ctx.fillStyle = "rgba(186,230,253,0.48)"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.95;
    for (const s of [-1, 1] as const) {
      ctx.beginPath(); ctx.moveTo(s * 8, -1); ctx.bezierCurveTo(s * 15, -8, s * 18, -3, s * 13, 0.5); ctx.bezierCurveTo(s * 17, 4, s * 14, 8, s * 7.5, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = radGrad(ctx, -2.5, -3.5, 0.8, 0, 0, 11.5, [[0, "#ffffff"], [0.42, "#fef08a"], [0.78, color], [1, "#ec4899"]], color);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.25;
    drawStarPoly(ctx, 0, 0, 10.8, 5.2, 5); ctx.fill(); ctx.stroke();
    drawSparkle4(ctx, -2.8, -3.2, 3.0, "#ffffff");
    return true;
  }

  return false;
}
