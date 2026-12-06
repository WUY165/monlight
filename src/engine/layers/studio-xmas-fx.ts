import { drawGlowStamp, drawSparkle4 } from "./studio-bloom";
import { safeLinearGrad, safeRadialGrad } from "./studio-cursors-draw-utils";
import { safeRoundRect } from "./studio-pets-draw-utils";
import { drawXmasHollySprig, drawXmasSatinBow, drawXmasSnowflake, drawXmasStar5, drawXmasTreeSprite } from "./studio-xmas-fx-shapes";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export { drawXmasHollySprig, drawXmasSatinBow, drawXmasSnowflake, drawXmasStar5, drawXmasTreeSprite };
export { renderXmasHitBurst, renderXmasTrail } from "./studio-xmas-trails-hits";

export function renderXmasHero(
  ctx: CanvasRenderingContext2D,
  id: string,
  t: number,
  isMoving: boolean,
  accent: string,
): boolean {
  if (id === "xmas-tree") {
    ctx.translate(0, Math.sin(t * 2.8) * 1.6);
    drawXmasTreeSprite(ctx, 0, 1, 1.08, t, 1);
    return true;
  }
  if (id === "xmas-snowglobe") {
    drawGlowStamp(ctx, 0, -2, 28, accent, 0.38, true);
    ctx.fillStyle = safeRadialGrad(ctx, -4, -7, 2, 0, -2, 18, [[0, "rgba(30,58,138,0.55)"], [0.7, "rgba(15,23,42,0.78)"], [1, "rgba(125,211,252,0.55)"]], "#0f172a");
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.arc(0, -2.5, 17.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.arc(0, -2.5, 17.0, 0, Math.PI * 2);
    if (typeof ctx.clip === "function") ctx.clip();
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath(); ctx.ellipse(0, 13.5, 16, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    drawXmasTreeSprite(ctx, -1.2, 1.5, 0.54, t, 1);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(5.2, 6.5, 4.6, 4.2);
    ctx.fillStyle = "#fde047"; ctx.fillRect(7.0, 6.5, 1.1, 4.2);
    for (let k = 0; k < 12; k += 1) {
      const spd = isMoving ? 4.2 : 1.9;
      const sx = Math.sin(t * spd + k * 1.5) * 12.5;
      const sy = -15 + ((t * (isMoving ? 22 : 12) + k * 4.2) % 25);
      ctx.fillStyle = k % 3 === 0 ? "#fef08a" : "#ffffff";
      ctx.beginPath(); ctx.arc(sx, sy, k % 2 ? 1.25 : 0.85, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.78)";
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, -2.5, 14.6, Math.PI * 1.12, Math.PI * 1.44); ctx.stroke();

    ctx.fillStyle = safeLinearGrad(ctx, -14, 11, 14, 19, [[0, "#991b1b"], [0.5, "#dc2626"], [1, "#7f1d1d"]], "#991b1b");
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.15;
    ctx.beginPath(); safeRoundRect(ctx, -13.5, 11.8, 27, 6.8, 2.8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); safeRoundRect(ctx, -5.5, 13.8, 11, 2.8, 1.2); ctx.fill();
    return true;
  }
  if (id === "xmas-sleigh") {
    drawGlowStamp(ctx, 0, 0, 28, "#fbbf24", 0.36, true);
    ctx.translate(0, Math.sin(t * (isMoving ? 8 : 4.2)) * 2.2);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.85;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-17, 9.5); ctx.lineTo(13.5, 9.5);
    ctx.bezierCurveTo(19, 9.5, 22, 4, 18.5, 1.2);
    ctx.moveTo(-9, 9.5); ctx.lineTo(-9, 5.5);
    ctx.moveTo(6, 9.5); ctx.lineTo(6, 5.5);
    ctx.stroke();

    ctx.fillStyle = "#b91c1c";
    ctx.beginPath(); ctx.arc(-9.5, -5.5, 6.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#10b981"; ctx.fillRect(-6.5, -11.5, 7.2, 6.8);
    ctx.fillStyle = "#fde047"; ctx.fillRect(-3.6, -11.5, 1.6, 6.8);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(1.2, -9.8, 6.2, 5.8);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(3.6, -9.8, 1.4, 5.8);

    ctx.fillStyle = safeLinearGrad(ctx, -16, -7, 15, 7, [[0, "#f43f5e"], [0.5, "#dc2626"], [1, "#7f1d1d"]], "#dc2626");
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-14.5, 6);
    ctx.quadraticCurveTo(-18.5, -1, -16.5, -7.8);
    ctx.quadraticCurveTo(-7, -1.5, 3, -2.2);
    ctx.quadraticCurveTo(11, -3, 14.5, -7.5);
    ctx.quadraticCurveTo(16.5, 0, 11.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSparkle4(ctx, 19.5, 0.5, 4.8, "#fef08a");
    drawSparkle4(ctx, -18, 2, 3.2, "#fde68a");
    return true;
  }
  if (id === "xmas-cane") {
    ctx.rotate(-0.38 + Math.sin(t * 3.2) * 0.07);
    drawGlowStamp(ctx, 0, 0, 24, "#f43f5e", 0.34, true);
    const canePath = () => {
      ctx.beginPath();
      ctx.moveTo(-3.2, 16); ctx.lineTo(-3.2, -7.5);
      ctx.arc(3.6, -7.5, 6.8, Math.PI, 0, false);
      ctx.arc(7.2, -7.5, 3.2, 0, Math.PI, false);
      ctx.arc(3.6, -7.5, 0.4, 0, Math.PI, true);
      ctx.lineTo(3.2, 16);
      ctx.arc(0, 16, 3.2, 0, Math.PI, false);
      ctx.closePath();
    };
    ctx.save();
    canePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    if (typeof ctx.clip === "function") ctx.clip();
    ctx.fillStyle = "#ef4444";
    for (let y = -18; y <= 20; y += 7.2) {
      ctx.beginPath();
      ctx.moveTo(-12, y); ctx.lineTo(16, y - 8); ctx.lineTo(16, y - 4.2); ctx.lineTo(-12, y + 3.8);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-1.2, 15); ctx.lineTo(-1.2, -8); ctx.stroke();
    ctx.restore();
    canePath();
    ctx.strokeStyle = "rgba(185,28,28,0.55)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    drawXmasHollySprig(ctx, 0, 1.2, 0.92);
    drawXmasSatinBow(ctx, 0, 2.2, 0.65, "#f43f5e", "#be123c");
    drawSparkle4(ctx, 9.5, -13, 3.6, "#fef08a");
    return true;
  }
  if (id === "xmas-bell") {
    drawGlowStamp(ctx, 0, 0, 26, "#fbbf24", 0.42, true);
    const sw = Math.sin(t * (isMoving ? 11 : 5)) * 0.16;
    for (const [dx, rot] of [[-5.8, -0.26 + sw], [5.8, 0.26 - sw]] as const) {
      ctx.save();
      ctx.translate(dx, 2.4);
      ctx.rotate(rot);
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.ellipse(0, 7.6, 7.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(sw * 6, 8.6, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = safeLinearGrad(ctx, -7.5, -8, 7.5, 8, [[0, "#fffbeb"], [0.35, "#fde047"], [0.7, "#f59e0b"], [1, "#b45309"]], "#f59e0b");
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(0, -2.2, 6.2, Math.PI, 0);
      ctx.quadraticCurveTo(6.8, 4, 8.6, 7.2);
      ctx.quadraticCurveTo(0, 9.8, -8.6, 7.2);
      ctx.quadraticCurveTo(-6.8, 4, -6.2, -2.2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-3.4, -4.5); ctx.lineTo(-4.6, 4.8); ctx.stroke();
      ctx.restore();
    }
    drawXmasHollySprig(ctx, 0, -8.8, 0.95);
    drawXmasSatinBow(ctx, 0, -7.6, 0.78, "#ef4444", "#991b1b");
    if (isMoving) {
      drawSparkle4(ctx, -14, 4, 3.4, "#fef08a");
      drawSparkle4(ctx, 14, 4, 3.4, "#fef08a");
    }
    return true;
  }
  if (id === "xmas-wreath") {
    drawGlowStamp(ctx, 0, 0, 26, "#10b981", 0.36, true);
    ctx.save();
    ctx.rotate(t * (isMoving ? 1.4 : 0.45));
    for (let k = 0; k < 18; k += 1) {
      ctx.save();
      ctx.rotate((k * Math.PI * 2) / 18);
      ctx.fillStyle = k % 2 === 0 ? "#15803d" : "#059669";
      ctx.strokeStyle = "#064e3b";
      ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.ellipse(-1.5, -13.2, 5.4, 2.8, 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#34d399";
      ctx.beginPath(); ctx.ellipse(1.5, -12.6, 4.0, 2.0, -0.35, 0, Math.PI * 2); ctx.fill();
      if (k % 3 === 0) {
        ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(0, -13.2, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-0.5, -13.7, 0.65, 0, Math.PI * 2); ctx.fill();
      } else if (k % 3 === 1) {
        const tw = 0.55 + 0.45 * Math.sin(t * 5 + k);
        drawStardustPin(ctx, 0, -13.4, 5.0 * tw, k % 2 ? "#fde047" : "#7dd3fc", 0.82 * tw);
      }
      ctx.restore();
    }
    ctx.restore();
    drawXmasSatinBow(ctx, 0, 11.8, 0.86, "#f43f5e", "#b91c1c");
    drawSparkle4(ctx, 0, -1.5, 3.6, "#fef08a");
    return true;
  }
  return false;
}
