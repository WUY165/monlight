import { drawGlowStamp, drawSparkle4 } from "./studio-bloom";
import { celGrad, safeRoundRect } from "./studio-pets-draw-utils";
import {
  drawMochiFace,
  drawPawLeg,
  drawQuadrupedEar,
  drawQuadrupedTail,
  type QuadrupedPal,
} from "./studio-pets-quadruped";

const PLUSH_PALS: Record<string, QuadrupedPal> = {
  "p-calico-cat": { hi: "#ffffff", mid: "#ffedd5", line: "#6c2e14", eye: "#291509", iris: "#f59e0b", prop: "yarn", ear: "cat", tail: "cat" },
  "p-black-cat": { hi: "#334155", mid: "#1e293b", line: "#581c87", eye: "#78350f", iris: "#fde047", prop: "orb", ear: "cat", tail: "cat" },
  "p-orange-cat": { hi: "#fed7aa", mid: "#fb923c", line: "#9a3412", eye: "#291509", iris: "#f59e0b", prop: "fish", ear: "cat", tail: "cat" },
  "p-ragdoll-cat": { hi: "#ffffff", mid: "#f1f5f9", line: "#64748b", eye: "#0c4a6e", iris: "#38bdf8", prop: "bib", ear: "cat", tail: "cat" },
  "p-cow-cat": { hi: "#ffffff", mid: "#f8fafc", line: "#1e293b", eye: "#14532d", iris: "#22c55e", prop: "cow", ear: "cat", tail: "cat" },
  "p-siamese-cat": { hi: "#fef9c3", mid: "#fde68a", line: "#78350f", eye: "#0369a1", iris: "#38bdf8", prop: "siam", ear: "cat", tail: "cat" },
  "p-british-cat": { hi: "#cbd5e1", mid: "#64748b", line: "#334155", eye: "#78350f", iris: "#f59e0b", prop: "chonk", ear: "cat", tail: "cat" },
  "p-shiba": { hi: "#fcd34d", mid: "#f59e0b", line: "#78350f", eye: "#1e293b", iris: "#92400e", prop: "shiba", ear: "cat", tail: "donut" },
  "p-bunny": { hi: "#ffffff", mid: "#ffe4e6", line: "#be185d", eye: "#9f1239", iris: "#fb7185", prop: "carrot", ear: "lop", tail: "pom" },
  "p-panda": { hi: "#ffffff", mid: "#f1f5f9", line: "#1e293b", eye: "#0f172a", iris: "#38bdf8", prop: "panda", ear: "round", tail: "pom" },
  "p-nine-fox": { hi: "#ffffff", mid: "#fed7aa", line: "#9a3412", eye: "#7c2d12", iris: "#f43f5e", prop: "fox", ear: "cat", tail: "fox" },
  "p-panda-hero": { hi: "#ffffff", mid: "#f1f5f9", line: "#1e293b", eye: "#0f172a", iris: "#f59e0b", prop: "hero", ear: "round", tail: "none" },
  "p-capybara": { hi: "#d97706", mid: "#92400e", line: "#451a03", eye: "#1e293b", iris: "#78350f", prop: "capy", ear: "round", tail: "none" },
  "p-corgi": { hi: "#fcd34d", mid: "#f59e0b", line: "#78350f", eye: "#1e293b", iris: "#92400e", prop: "corgi", ear: "cat", tail: "pom" },
  "p-dragon-kid": { hi: "#6ee7b7", mid: "#10b981", line: "#064e3b", eye: "#064e3b", iris: "#fde047", prop: "dragon", ear: "none", tail: "cat" },
  "p-penguin": { hi: "#334155", mid: "#0f172a", line: "#1e293b", eye: "#0f172a", iris: "#38bdf8", prop: "peng", ear: "none", tail: "none" },
  "p-frog": { hi: "#86efac", mid: "#16a34a", line: "#14532d", eye: "#0f172a", iris: "#fde047", prop: "frog", ear: "none", tail: "none" },
  "p-alpaca": { hi: "#ffffff", mid: "#fce7f3", line: "#9d174d", eye: "#831843", iris: "#f472b6", prop: "alpaca", ear: "cat", tail: "pom" },
  "p-melon-shiba": { hi: "#fde68a", mid: "#f59e0b", line: "#78350f", eye: "#1e293b", iris: "#92400e", prop: "bun", ear: "cat", tail: "none" },
};

function drawBodyMarkingsAndProps(ctx: CanvasRenderingContext2D, p: QuadrupedPal, timeSec: number): void {
  if (p.prop === "panda" || p.prop === "hero") {
    ctx.fillStyle = "#0f172a"; ctx.fillRect(-5, -2.5, 6.5, 13.5);
  } else if (p.prop === "yarn") {
    ctx.fillStyle = "#fb923c"; ctx.beginPath(); ctx.ellipse(-3.5, 1.2, 4.8, 3.4, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#451a03"; ctx.beginPath(); ctx.ellipse(-8.0, 3.4, 3.2, 2.6, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "fish") {
    ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 1.5;
    for (const bx of [-5.5, -2.5, 0.5] as const) { ctx.beginPath(); ctx.moveTo(bx, -1.5); ctx.lineTo(bx - 1, 3.2); ctx.stroke(); }
  } else if (p.prop === "cow") {
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.ellipse(-4.2, 2.5, 4.4, 3.0, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "shiba" || p.prop === "corgi") {
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(4.2, 6.2, 5.2, 3.4, 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "dragon") {
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.ellipse(0, 6.2, 5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fb923c"; ctx.beginPath(); ctx.arc(16 + Math.sin(timeSec * 10) * 2, -2, 2.4, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "bun") {
    ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(5, 8.5); ctx.moveTo(-6, 8.5); ctx.lineTo(5, 1); ctx.stroke();
  }
}

function drawHeadMarkings(ctx: CanvasRenderingContext2D, p: QuadrupedPal): void {
  if (p.prop === "yarn") {
    ctx.fillStyle = "#fb923c"; ctx.beginPath(); ctx.ellipse(5.5, -5.8, 5.2, 4.0, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#451a03"; ctx.beginPath(); ctx.ellipse(-5.2, -6.0, 4.4, 3.4, -0.35, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "shiba" || p.prop === "corgi") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(-4.5, 4.2, 5.8, 4.5, 0, 0, Math.PI * 2); ctx.ellipse(6.2, 4.2, 5.8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-2.2, -3.4, 1.4, 0, Math.PI * 2); ctx.arc(4.8, -3.4, 1.4, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "fox") {
    ctx.fillStyle = "#fb923c";
    ctx.beginPath(); ctx.ellipse(-5.2, -4.8, 5.2, 4.6, -0.2, 0, Math.PI * 2); ctx.ellipse(6.2, -4.8, 5.2, 4.6, 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "siam") {
    ctx.fillStyle = "#451a03"; ctx.beginPath(); ctx.ellipse(1.2, 0.8, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "panda" || p.prop === "hero") {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.ellipse(-2.2, 0.1, 2.8, 3.2, 0.2, 0, Math.PI * 2); ctx.ellipse(4.8, 0.1, 2.8, 3.2, -0.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHeadAccessory(ctx: CanvasRenderingContext2D, p: QuadrupedPal, timeSec: number): void {
  if (p.prop === "orb") {
    ctx.save(); ctx.translate(0, -8.2); ctx.rotate(-0.1);
    ctx.fillStyle = "#3b0764"; ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -0.5); ctx.quadraticCurveTo(-1, -12, 3.2, -13); ctx.lineTo(6, -0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawSparkle4(ctx, 3.2, -13, 3.0, "#fde047");
    ctx.restore();
    const oy = -1.5 + Math.sin(timeSec * 5) * 2.4;
    drawGlowStamp(ctx, 14.5, oy, 8.5, "#c084fc", 0.52, true);
    ctx.fillStyle = "#e879f9"; ctx.beginPath(); ctx.arc(14.5, oy, 2.8, 0, Math.PI * 2); ctx.fill();
  } else if (p.prop === "capy") {
    ctx.beginPath(); ctx.arc(1, -9.2, 3.5, 0, Math.PI * 2); celGrad(ctx, 0, -12, 2, -6, "#fb923c", "#ea580c", "#9a3412", 0.9);
  } else if (p.prop === "hero") {
    ctx.beginPath(); ctx.moveTo(-11, -4.5); ctx.lineTo(0, -14.5); ctx.lineTo(11, -4.5); ctx.closePath();
    celGrad(ctx, 0, -14.5, 0, -4.5, "#fde047", "#d97706", "#78350f", 1.1);
  }
}

export function drawKittenRunner(
  ctx: CanvasRenderingContext2D,
  id: string,
  timeSec: number,
  isMoving: boolean,
  speed: number,
  facing: number,
  jumpAmt: number,
): void {
  const p = PLUSH_PALS[id] ?? PLUSH_PALS["p-calico-cat"]!;
  const jumpY = Math.sin(jumpAmt * Math.PI) * 16;
  const runBounce = isMoving ? Math.abs(Math.sin(timeSec * 15)) * -4.0 : Math.sin(timeSec * 3.2) * 1.1;
  ctx.translate(0, runBounce - jumpY);
  ctx.scale(facing, 1);
  if (isMoving) ctx.rotate(0.08 * Math.min(1, speed * 0.08));

  ctx.fillStyle = "rgba(0,0,0,0.26)";
  ctx.beginPath(); ctx.ellipse(0, 16.5 - runBounce + jumpY * 0.8, 12.5 - jumpAmt * 3, 3.0, 0, 0, Math.PI * 2); ctx.fill();
  drawGlowStamp(ctx, 1, 0, 22, p.iris, 0.16, true);

  const stride = isMoving ? Math.sin(timeSec * 16) : 0;
  const wag = Math.sin(timeSec * (isMoving ? 13 : 4.2)) * (isMoving ? 3.8 : 4.6);
  const blink = (timeSec % 3.5) > 3.34 || jumpAmt > 0.45;
  ctx.lineCap = "round"; ctx.lineJoin = "round";

  if (p.prop === "peng") {
    ctx.rotate(Math.sin(timeSec * 6) * 0.14);
    ctx.beginPath(); ctx.ellipse(0, 2, 10, 12, 0, 0, Math.PI * 2); celGrad(ctx, 0, -10, 0, 14, p.hi, p.mid, p.line, 1.15);
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(1.8, 4.2, 6.8, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); safeRoundRect(ctx, -6.5, -2.5, 13, 3.2, 1.4); celGrad(ctx, -6, -2, 6, 0, "#f87171", "#dc2626", "#7f1d1d", 0.9);
    ctx.save(); ctx.translate(1.2, -5.8); drawMochiFace(ctx, p, blink, false); ctx.restore();
    return;
  }

  drawQuadrupedTail(ctx, p, wag);
  if (p.prop === "hero") {
    ctx.beginPath(); ctx.moveTo(-2, -1); ctx.quadraticCurveTo(-15, 2 + wag * 0.3, -18, 9); ctx.lineTo(-4, 8); ctx.closePath();
    celGrad(ctx, -18, 2, -2, 9, "#f87171", "#b91c1c", "#7f1d1d", 1);
  }

  const darkLeg = p.prop === "panda" || p.prop === "hero" || p.prop === "siam";
  const farLegCol = darkLeg ? "#1e293b" : p.mid;
  const nearLegCol = darkLeg ? "#0f172a" : p.hi;
  const sockCol = p.prop === "orb" ? "#94a3b8" : p.prop === "siam" ? "#451a03" : "#ffffff";

  // Far legs -> Supple 4-legged torso -> Near legs (true running quadruped!)
  drawPawLeg(ctx, -7.2, 7.0, -stride * 0.65, farLegCol, sockCol, p.line);
  drawPawLeg(ctx, 5.2, 7.0, stride * 0.65, farLegCol, sockCol, p.line);

  const wMul = p.prop === "chonk" || p.prop === "capy" ? 1.12 : 1;
  ctx.beginPath();
  ctx.moveTo(-10.8 * wMul, 3.8);
  ctx.bezierCurveTo(-11.8 * wMul, -2.4, -3, -3.4, 7.2, -1.4);
  ctx.bezierCurveTo(10.8, 0, 10.2, 8.2, 5.8, 9.8);
  ctx.bezierCurveTo(0, 10.8, -9.8 * wMul, 9.8, -10.8 * wMul, 3.8);
  ctx.closePath();
  celGrad(ctx, -10, -2, 8, 10, p.hi, p.mid, p.line, 1.3);
  drawBodyMarkingsAndProps(ctx, p, timeSec);

  drawPawLeg(ctx, -4.2, 7.8, stride * 0.7, nearLegCol, sockCol, p.line);
  drawPawLeg(ctx, 7.6, 7.6, -stride * 0.7, nearLegCol, sockCol, p.line);

  // Collar + golden bell on cats & shiba
  if (p.prop === "yarn" || p.prop === "fish" || p.prop === "orb" || p.prop === "shiba") {
    ctx.fillStyle = p.prop === "orb" ? "#9333ea" : "#ef4444";
    ctx.beginPath(); safeRoundRect(ctx, 2.2, 2.0, 7.8, 2.3, 1.1); ctx.fill();
    ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.arc(7.6, 4.9, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Adorable Mochi Cheeked Head
  ctx.save();
  ctx.translate(7.2, -5.0);
  const twitch = Math.sin(timeSec * 4.2) > 0.88 ? 0.15 : 0;
  drawQuadrupedEar(ctx, p, -1, twitch);

  const hw = p.prop === "chonk" ? 11.4 : 10.4;
  ctx.beginPath();
  ctx.moveTo(0, -8.6);
  ctx.bezierCurveTo(hw * 0.62, -8.6, hw, -3.8, hw, 1.2);
  ctx.bezierCurveTo(hw, 5.4, hw * 0.6, 7.8, 0.4, 7.6);
  ctx.bezierCurveTo(-hw * 0.58, 7.8, -hw, 5.2, -hw, 0.8);
  ctx.bezierCurveTo(-hw, -4.2, -hw * 0.58, -8.6, 0, -8.6);
  ctx.closePath();
  celGrad(ctx, -2, -8, 2, 8, p.hi, p.mid, p.line, 1.35);

  ctx.save();
  if (typeof ctx.clip === "function") ctx.clip();
  drawHeadMarkings(ctx, p);
  ctx.restore();
  drawHeadAccessory(ctx, p, timeSec);

  drawQuadrupedEar(ctx, p, 1, 0);
  drawMochiFace(ctx, p, blink, p.prop === "capy");
  ctx.restore();
}
