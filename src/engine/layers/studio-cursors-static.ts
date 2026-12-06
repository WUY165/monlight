import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst, drawSparkle4 } from "./studio-bloom";
import { safeLinearGrad, safeRadialGrad } from "./studio-cursors-draw-utils";
import { renderStaticCursorB } from "./studio-cursors-static-b";
import { renderStaticCursorC } from "./studio-cursors-static-c";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

function softGlow(ctx: CanvasRenderingContext2D, color: string, blur = 10): void {
  drawGlowStamp(ctx, 0, 0, blur * 1.85, color, 0.26, true);
}

export const radGrad = safeRadialGrad;
export const linGrad = safeLinearGrad;

export function renderStaticVectorCursor(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = color;
  ctx.fillStyle = `${color}55`;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  softGlow(ctx, color, 9);

  if (id === "bamboo-twig") {
    ctx.translate(-5, 13);
    ctx.strokeStyle = linGrad(ctx, -6, 14, 5, -13, [[0, "#065f46"], [0.48, color], [1, "#d1fae5"]], color);
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-5.5, 13.5); ctx.quadraticCurveTo(-1, 0, 5, -13); ctx.stroke();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-3.6, 4.2); ctx.lineTo(0.9, 5.0); ctx.moveTo(-0.1, -4.1); ctx.lineTo(4.3, -3.2); ctx.stroke();
    for (const [lx, ly, rx, ry, rot] of [[8.2, -7.2, 8.2, 2.35, -0.46], [10.2, -1.8, 6.1, 1.85, -0.14], [-7.2, 1.2, 7.8, 2.35, 0.48], [-8.2, 6.2, 5.4, 1.75, 0.2]] as const) {
      ctx.fillStyle = linGrad(ctx, lx - rx, ly, lx + rx, ly, [[0, "#047857"], [0.55, color], [1, "#dcfce7"]], color);
      ctx.beginPath(); ctx.ellipse(lx, ly, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(254,249,195,0.68)"; ctx.lineWidth = 0.65;
      ctx.beginPath(); ctx.moveTo(lx - Math.cos(rot) * rx * 0.72, ly - Math.sin(rot) * rx * 0.72); ctx.lineTo(lx + Math.cos(rot) * rx * 0.72, ly + Math.sin(rot) * rx * 0.72); ctx.stroke();
    }
    ctx.fillStyle = radGrad(ctx, 10.5, -8.5, 0.3, 11, -8, 2.2, [[0, "#ffffff"], [0.6, "#bae6fd"], [1, "#38bdf8"]], "#e0f2fe");
    ctx.beginPath(); ctx.arc(11, -8, 1.9, 0, Math.PI * 2); ctx.fill();
    drawOpticalStarburst(ctx, 5, -13, 4.2, 0.3, "#ecfdf5", 0.85);
  } else if (id === "ink-brush") {
    ctx.rotate(Math.PI - 0.62);
    ctx.translate(0, -16);
    ctx.fillStyle = linGrad(ctx, -2.5, -16, 2.5, -4, [[0, "#ffffff"], [0.45, "#7dd3fc"], [1, "#0369a1"]], "#38bdf8");
    ctx.beginPath(); ctx.moveTo(-1.8, -16.5); ctx.lineTo(1.8, -16.5); ctx.lineTo(2.4, -4); ctx.lineTo(-2.4, -4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 0.7; ctx.stroke();
    ctx.fillStyle = linGrad(ctx, -3, -4.5, 3, -2, [[0, "#fef08a"], [0.5, "#f59e0b"], [1, "#fef08a"]], "#facc15");
    ctx.beginPath(); ctx.ellipse(0, -3.2, 3.0, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = linGrad(ctx, 0, -2, 0, 16, [[0, "#334155"], [0.55, "#0f172a"], [0.88, color], [1, "#ffffff"]], "#0f172a");
    ctx.strokeStyle = color; ctx.lineWidth = 0.95;
    ctx.beginPath(); ctx.moveTo(-3.3, -2); ctx.bezierCurveTo(-4.6, 6, -1.5, 12.2, 0, 16); ctx.bezierCurveTo(1.5, 12.2, 4.6, 6, 3.3, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawStardustPin(ctx, 0, 15.6, 1.3, "#fde047", 0.95);
    drawSparkle4(ctx, 0, -17.5, 2.8, "#fde047");
  } else if (id === "spring-couplet") {
    ctx.fillStyle = linGrad(ctx, -14, -14, 14, 14, [[0, "#fb7185"], [0.35, "#ef4444"], [0.75, color], [1, "#7f1d1d"]], color);
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -14.5); ctx.lineTo(14.5, 0); ctx.lineTo(0, 14.5); ctx.lineTo(-14.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(254,240,138,0.78)"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(0, -10.8); ctx.lineTo(10.8, 0); ctx.lineTo(0, 10.8); ctx.lineTo(-10.8, 0); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-3.4, -2.5); ctx.lineTo(3.4, -2.5); ctx.moveTo(0, -5.2); ctx.lineTo(0, 4.8);
    ctx.moveTo(-3.6, 1.8); ctx.quadraticCurveTo(0, 0.5, 3.6, 1.8);
    ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 15.2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 1.35;
    for (const dx of [-2.2, 0, 2.2] as const) { ctx.beginPath(); ctx.moveTo(dx * 0.4, 16.5); ctx.quadraticCurveTo(dx, 19.5, dx * 1.25, 22); ctx.stroke(); }
    drawOpticalStarburst(ctx, 0, -14.5, 4.5, 0, "#fef08a", 0.85);
  } else if (id === "cyber-lantern") {
    drawGlowStamp(ctx, 0, -1, 18, color, 0.36, true);
    ctx.fillStyle = radGrad(ctx, 0, -2, 1, 0, -1, 10.5, [[0, "#ffffff"], [0.32, "#fef08a"], [0.68, `${color}cc`], [1, `${color}33`]], color);
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.ellipse(0, -1, 9.0, 9.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.58)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(0, -1, 5.2, 9.5, 0, 0, Math.PI * 2); ctx.moveTo(-8.8, -1); ctx.lineTo(8.8, -1); ctx.stroke();
    ctx.fillStyle = linGrad(ctx, -5, -12, 5, -10, [[0, "#fef08a"], [0.5, "#f59e0b"], [1, "#fef08a"]], "#facc15");
    ctx.beginPath(); ctx.ellipse(0, -11.2, 5.2, 1.4, 0, 0, Math.PI * 2); ctx.ellipse(0, 9.0, 4.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(2.0, -5.2); ctx.lineTo(-2.2, -0.6); ctx.lineTo(2.0, -0.6); ctx.lineTo(-1.8, 4.2); ctx.stroke();
    ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 1.3;
    for (const dx of [-1.8, 0, 1.8] as const) { ctx.beginPath(); ctx.moveTo(dx * 0.5, 10.2); ctx.lineTo(dx, 17.5); ctx.stroke(); }
    drawOpticalStarburst(ctx, 0, -13.5, 4.0, 0, "#67e8f9", 0.85);
  } else if (id === "paper-fan") {
    ctx.fillStyle = radGrad(ctx, 0, 10, 2, 0, 10, 18.5, [[0, "rgba(255,255,255,0.72)"], [0.45, `${color}cc`], [0.85, color], [1, "#fde047"]], color);
    ctx.beginPath(); ctx.arc(0, 10, 17.5, -Math.PI * 0.87, -Math.PI * 0.13); ctx.arc(0, 10, 5.8, -Math.PI * 0.13, -Math.PI * 0.87, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.62)"; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.arc(0, 10, 14.2, -Math.PI * 0.84, -Math.PI * 0.16); ctx.stroke();
    for (let i = 0; i <= 8; i += 1) {
      const a = -Math.PI * 0.87 + (Math.PI * 0.74 * i) / 8;
      ctx.strokeStyle = i === 0 || i === 8 ? "#facc15" : "rgba(254,249,195,0.68)";
      ctx.lineWidth = i === 0 || i === 8 ? 1.65 : 0.75;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(Math.cos(a) * 17.0, 10 + Math.sin(a) * 17.0); ctx.stroke();
    }
    drawDiamondFacet(ctx, 0, 10, 2.3, 2.3, Math.PI / 4, "#fef08a", "#f59e0b", "#b45309");
    ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 12.2); ctx.quadraticCurveTo(2.6, 16.5, 0.4, 21); ctx.stroke();
    drawSparkle4(ctx, 0, -7.5, 3.4, "#ffffff");
  } else if (id === "jade-sword") {
    ctx.rotate(-0.62);
    ctx.translate(0, 19);
    drawGlowStamp(ctx, 0, -6, 22, color, 0.38, true);
    ctx.fillStyle = linGrad(ctx, -4.2, -20, 0, 6, [[0, "#ffffff"], [0.4, "#d1fae5"], [1, color]], "#a7f3d0");
    ctx.beginPath(); ctx.moveTo(0, -20.5); ctx.lineTo(-4.3, -10.5); ctx.lineTo(-3.5, 6); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = linGrad(ctx, 0, -20, 4.2, 6, [[0, "#ecfeff"], [0.48, "#059669"], [1, "#064e3b"]], "#047857");
    ctx.beginPath(); ctx.moveTo(0, -20.5); ctx.lineTo(4.3, -10.5); ctx.lineTo(3.5, 6); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.15; ctx.beginPath(); ctx.moveTo(0, -19.5); ctx.lineTo(0, 5.6); ctx.stroke();
    drawOpticalStarburst(ctx, 0, -20.2, 5.2, 0.62, "#ffffff", 0.92);
    drawSparkle4(ctx, 0, -12.5, 3.6, "#ecfdf5");
    ctx.fillStyle = linGrad(ctx, -9.5, 5, 9.5, 8.8, [[0, "#fef08a"], [0.5, "#f59e0b"], [1, "#fef08a"]], "#fde047");
    ctx.beginPath(); ctx.moveTo(-9.5, 5.8); ctx.quadraticCurveTo(0, 2.4, 9.5, 5.8); ctx.lineTo(5.6, 8.9); ctx.lineTo(-5.6, 8.9); ctx.closePath(); ctx.fill();
    drawDiamondFacet(ctx, 0, 6.8, 2.2, 2.6, 0, "#a7f3d0", "#10b981", "#065f46");
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.moveTo(-1.7, 8.9); ctx.lineTo(1.7, 8.9); ctx.lineTo(1.4, 15.4); ctx.lineTo(-1.4, 15.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 15.4); ctx.quadraticCurveTo(-3.2, 18.4, -5.2, 21); ctx.moveTo(0, 15.4); ctx.quadraticCurveTo(2.4, 18.4, 1.4, 21); ctx.stroke();
  } else if (id === "gilded-bell") {
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.arc(0, -15, 3.0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.ellipse(0, -11.4, 3.8, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = linGrad(ctx, -9.5, -10, 9.5, 5, [[0, "#ffffff"], [0.28, "#fef08a"], [0.65, "#f59e0b"], [1, "#92400e"]], "#f59e0b");
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.arc(0, -3, 8.2, Math.PI, 0); ctx.lineTo(10.5, 5.2); ctx.quadraticCurveTo(0, 7.6, -10.5, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 6.0, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.beginPath(); ctx.ellipse(-3.6, -4.2, 1.4, 3.4, 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = linGrad(ctx, -3.2, 7, 3.2, 19, [[0, "#ffffff"], [0.3, color], [1, "#0284c7"]], color);
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-3.1, 7.2); ctx.lineTo(3.1, 7.2); ctx.lineTo(2.4, 19); ctx.lineTo(0, 17.2); ctx.lineTo(-2.4, 19); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawOpticalStarburst(ctx, 0, -15, 4.0, 0, "#fef08a", 0.82);
  } else if (id === "cloud-ruyi") {
    ctx.rotate(-0.42);
    ctx.translate(0, 8.5);
    ctx.strokeStyle = color; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(4.4, 7.2, -3.2, 16.5); ctx.stroke();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.15; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(4.4, 7.2, -3.2, 16.5); ctx.stroke();
    ctx.fillStyle = radGrad(ctx, -1, -7.5, 1, 0, -6.5, 11.5, [[0, "#ffffff"], [0.3, "#d1fae5"], [0.7, color], [1, "#065f46"]], color);
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(-5.6, -5.6, 4.6, 0, Math.PI * 2); ctx.arc(5.6, -5.6, 4.6, 0, Math.PI * 2); ctx.arc(0, -9.2, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawDiamondFacet(ctx, 0, -7.6, 2.4, 2.8, 0, "#fda4af", "#f43f5e", "#9f1239");
    drawOpticalStarburst(ctx, 0, -13.5, 4.2, 0.42, "#fef08a", 0.85);
  } else if (!renderStaticCursorB(ctx, id, color) && !renderStaticCursorC(ctx, id, color)) {
    ctx.translate(-13, 10);
    ctx.fillStyle = linGrad(ctx, -12, -1, 13, -10, [[0, "#1e293b"], [0.55, color], [1, "#ffffff"]], color);
    ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(13, -10); ctx.lineTo(3, 12); ctx.lineTo(-2, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawOpticalStarburst(ctx, 13, -10, 4.5, 0, "#ffffff", 0.9);
  }
  ctx.restore();
}
