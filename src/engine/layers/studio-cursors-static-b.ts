import { drawDiamondFacet, drawGlowStamp, drawOpticalStarburst, drawSparkle4 } from "./studio-bloom";
import { linGrad, radGrad } from "./studio-cursors-static";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export function renderStaticCursorB(ctx: CanvasRenderingContext2D, id: string, color: string): boolean {
  if (id === "tesla-coil") {
    ctx.fillStyle = linGrad(ctx, -4, 1, 4, 13, [[0, "#475569"], [0.5, "#1e293b"], [1, "#0f172a"]], "#1e293b");
    ctx.strokeStyle = color; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-3.2, 1); ctx.lineTo(3.2, 1); ctx.lineTo(4.2, 12.8); ctx.lineTo(-4.2, 12.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [ry, rx, ry2] of [[-1, 9.8, 3.2], [-4.5, 6.8, 2.2], [-7.6, 4.2, 1.5]] as const) {
      ctx.strokeStyle = linGrad(ctx, -rx, ry, rx, ry, [[0, color], [0.5, "#ffffff"], [1, color]], color);
      ctx.lineWidth = 1.45;
      ctx.beginPath(); ctx.ellipse(0, ry, rx, ry2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawGlowStamp(ctx, 0, -10.5, 13, "#fde047", 0.45, true);
    ctx.fillStyle = radGrad(ctx, -0.8, -11, 0.4, 0, -10.5, 3.4, [[0, "#ffffff"], [0.55, "#fef08a"], [1, "#f59e0b"]], "#fde047");
    ctx.beginPath(); ctx.arc(0, -10.5, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-7.5, -2.5); ctx.lineTo(-12.5, -8.5); ctx.lineTo(-8.5, -11.5); ctx.lineTo(-11, -15.5);
    ctx.moveTo(7.5, -2.5); ctx.lineTo(12.5, -8.5); ctx.lineTo(8.5, -11.5); ctx.lineTo(11, -15.5);
    ctx.stroke();
    drawOpticalStarburst(ctx, 0, -10.5, 5.8, 0, "#fef08a", 0.92);
    return true;
  }

  if (id === "bolt-blade") {
    ctx.rotate(-0.26);
    ctx.translate(-4, 16);
    drawGlowStamp(ctx, 1, -2, 20, color, 0.35, true);
    ctx.fillStyle = linGrad(ctx, -8, -16, 10, 16, [[0, "#ffffff"], [0.35, "#bae6fd"], [0.68, color], [1, "#1e3a8a"]], color);
    ctx.beginPath();
    ctx.moveTo(4, -16); ctx.lineTo(-9.2, 1.2); ctx.lineTo(-1.2, 1.2); ctx.lineTo(-5.2, 16); ctx.lineTo(10.2, -2.2); ctx.lineTo(2.2, -2.2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.15; ctx.stroke();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.moveTo(3.4, -13); ctx.lineTo(-4.2, 0.2); ctx.lineTo(1.2, 0.2); ctx.lineTo(-3.2, 11.5); ctx.stroke();
    drawOpticalStarburst(ctx, 4, -16, 5.4, 0.26, "#ffffff", 0.95);
    return true;
  }

  if (id === "laser-prism") {
    ctx.fillStyle = linGrad(ctx, -13, 10, 13, -14, [[0, "rgba(255,255,255,0.16)"], [0.5, "rgba(186,230,253,0.42)"], [1, `${color}77`]], "rgba(255,255,255,0.28)");
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.moveTo(0, -14.5); ctx.lineTo(13.2, 10.2); ctx.lineTo(-13.2, 10.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -14.5); ctx.lineTo(2.2, 10.2); ctx.moveTo(-6.5, -2); ctx.lineTo(6.5, -2); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-16.5, 2.2); ctx.lineTo(-4.8, -1.2); ctx.stroke();
    for (const [col, dy] of [["#fb7185", -7], ["#fde047", -3], ["#34d399", 1], ["#38bdf8", 5], ["#c084fc", 8.5]] as const) {
      ctx.strokeStyle = col; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.moveTo(4.2, -1.2); ctx.lineTo(17.5, dy); ctx.stroke();
    }
    drawOpticalStarburst(ctx, 0, -14.5, 5.2, 0, "#ffffff", 0.94);
    return true;
  }

  if (id === "eclipse-ring") {
    drawGlowStamp(ctx, 0, 0, 21, "#f59e0b", 0.42, true);
    ctx.fillStyle = radGrad(ctx, 0, 0, 6, 0, 0, 14.5, [[0, "#fef08a"], [0.45, `${color}88`], [1, "rgba(0,0,0,0)"]], color);
    ctx.beginPath(); ctx.arc(0, 0, 14.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.ellipse(0, 0, 16.2, 4.8, -0.38, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 0.95;
    ctx.beginPath(); ctx.ellipse(0, 0, 14.5, 3.9, 0.36, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#040712"; ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.arc(0, 0, 8.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawOpticalStarburst(ctx, 5.8, -5.6, 5.6, 0.2, "#ffffff", 0.96);
    return true;
  }

  if (id === "quantum-glass") {
    ctx.fillStyle = linGrad(ctx, -9, -13, 9, 13, [[0, "rgba(255,255,255,0.42)"], [0.5, "rgba(192,132,252,0.28)"], [1, `${color}55`]], "rgba(192,132,252,0.3)");
    ctx.strokeStyle = "#e9d5ff"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-9, -13); ctx.quadraticCurveTo(0, -1, -9, 13); ctx.lineTo(9, 13); ctx.quadraticCurveTo(0, -1, 9, -13); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = linGrad(ctx, -6, 12, 6, 5, [[0, "#f59e0b"], [0.6, "#fde047"], [1, "#ffffff"]], "#fde047");
    ctx.beginPath(); ctx.moveTo(-6.2, 12); ctx.lineTo(6.2, 12); ctx.lineTo(0, 5.2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-4.5, -9.5); ctx.lineTo(4.5, -9.5); ctx.lineTo(0, -3.2); ctx.closePath(); ctx.fill();
    for (const sy of [-1.2, 1.2, 3.4] as const) drawStardustPin(ctx, 0, sy, 0.85, "#fef9c3", 0.95);
    ctx.fillStyle = linGrad(ctx, -10.5, -14, 10.5, -14, [[0, "#fde047"], [0.5, "#ffffff"], [1, "#f59e0b"]], "#fde047");
    ctx.beginPath(); ctx.ellipse(0, -13.6, 10.5, 1.6, 0, 0, Math.PI * 2); ctx.ellipse(0, 13.4, 10.5, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    drawSparkle4(ctx, 0, -0.8, 3.2, "#ffffff");
    return true;
  }

  if (id === "frost-crystal") {
    drawGlowStamp(ctx, 0, 0, 19, color, 0.36, true);
    ctx.fillStyle = radGrad(ctx, 0, 0, 0.8, 0, 0, 13.5, [[0, "#ffffff"], [0.5, `${color}66`], [1, "rgba(56,189,248,0)"]], `${color}44`);
    ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 6; k += 1) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 1.45;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -15.5); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-3.8, -8.2); ctx.lineTo(0, -11.6); ctx.lineTo(3.8, -8.2);
      ctx.moveTo(-2.4, -4.8); ctx.lineTo(0, -7.0); ctx.lineTo(2.4, -4.8);
      ctx.stroke();
      drawDiamondFacet(ctx, 0, -14.8, 1.9, 2.8, 0, "#ffffff", "#bae6fd", color);
      ctx.restore();
    }
    drawOpticalStarburst(ctx, 0, 0, 5.2, Math.PI / 6, "#ffffff", 0.95);
    return true;
  }

  if (id === "origami") {
    ctx.rotate(-0.42);
    ctx.translate(0, 13);
    ctx.fillStyle = linGrad(ctx, -14, -2, 0, -13, [[0, "#f9a8d4"], [1, "#ffffff"]], "#fbcfe8");
    ctx.beginPath(); ctx.moveTo(0, -13.5); ctx.lineTo(-14.5, -2.2); ctx.lineTo(-2.0, 5.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = linGrad(ctx, 0, -13, 13, 6, [[0, "#ffffff"], [0.45, color], [1, "#9d174d"]], color);
    ctx.beginPath(); ctx.moveTo(0, -13.5); ctx.lineTo(13.5, -4.2); ctx.lineTo(2.2, 8.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = linGrad(ctx, -2, 5, 15, -6, [[0, "#e0f2fe"], [0.6, "#ffffff"], [1, "#bae6fd"]], "#ffffff");
    ctx.beginPath(); ctx.moveTo(-2.0, 5.2); ctx.lineTo(8.2, -10.2); ctx.lineTo(15.2, -6.0); ctx.lineTo(2.2, 8.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = 0.95;
    ctx.beginPath(); ctx.moveTo(0, -13.5); ctx.lineTo(-2.0, 5.2); ctx.lineTo(2.2, 8.5); ctx.lineTo(0, -13.5); ctx.stroke();
    drawOpticalStarburst(ctx, 0, -13.5, 4.6, 0.42, "#ffffff", 0.92);
    return true;
  }

  if (id === "clover-dew") {
    ctx.strokeStyle = "#059669"; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(3.4, 10.5, -2.2, 16.5); ctx.stroke();
    for (let k = 0; k < 4; k += 1) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 2 + 0.12);
      ctx.fillStyle = linGrad(ctx, 0, 0, 0, -11, [[0, "#047857"], [0.55, k % 2 === 0 ? color : "#10b981"], [1, "#d1fae5"]], color);
      ctx.strokeStyle = "#ecfdf5"; ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.bezierCurveTo(-6.5, -5.2, -6.2, -12.4, 0, -8.8); ctx.bezierCurveTo(6.2, -12.4, 6.5, -5.2, 0, 0);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(254,249,195,0.6)"; ctx.lineWidth = 0.65;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, -7.2); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = radGrad(ctx, -4.8, -6.0, 0.2, -4.4, -5.5, 2.4, [[0, "#ffffff"], [0.65, "#bae6fd"], [1, "#38bdf8"]], "#e0f2fe");
    ctx.beginPath(); ctx.arc(-4.4, -5.5, 2.0, 0, Math.PI * 2); ctx.fill();
    drawSparkle4(ctx, 0, 0, 2.8, "#fef08a");
    return true;
  }

  return false;
}
