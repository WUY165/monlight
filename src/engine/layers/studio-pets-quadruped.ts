import { celGrad, safeRoundRect } from "./studio-pets-draw-utils";

export interface QuadrupedPal {
  hi: string;
  mid: string;
  line: string;
  eye: string;
  iris: string;
  prop: string;
  ear: "cat" | "lop" | "round" | "none";
  tail: "cat" | "pom" | "donut" | "fox" | "none";
}

export function drawPawLeg(
  ctx: CanvasRenderingContext2D,
  lx: number,
  ly: number,
  swing: number,
  legCol: string,
  sockCol: string,
  outline: string,
): void {
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(swing);
  ctx.fillStyle = legCol;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  safeRoundRect(ctx, -2.5, -0.8, 5.0, 8.2, 2.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = sockCol;
  ctx.beginPath();
  ctx.arc(0.3, 6.2, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.arc(0.85, 6.6, 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawQuadrupedTail(
  ctx: CanvasRenderingContext2D,
  p: QuadrupedPal,
  wag: number,
): void {
  if (p.tail === "fox") {
    for (let k = -2; k <= 2; k += 1) {
      ctx.save();
      ctx.translate(-10, 3.8);
      ctx.rotate(-0.42 + k * 0.27 + wag * 0.03);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-10.5, -7, -19.5, -2);
      ctx.quadraticCurveTo(-10.5, 4.8, 0, 0);
      celGrad(ctx, 0, 0, -19, 0, k % 2 === 0 ? "#fb923c" : "#fff7ed", "#f97316", p.line, 0.9);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-16.5, -1.8, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }
  if (p.tail === "donut") {
    ctx.save();
    ctx.translate(-10.5, 0.2);
    ctx.beginPath();
    ctx.arc(-1.8, -2.4 + wag * 0.2, 4.6, 0, Math.PI * 2);
    celGrad(ctx, -5, -6, 2, 2, "#fffbeb", p.hi, p.line, 1.2);
    ctx.fillStyle = p.mid;
    ctx.beginPath();
    ctx.arc(-1.8, -2.4 + wag * 0.2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (p.tail === "pom") {
    ctx.beginPath();
    ctx.arc(-11.4, 4.6, 3.3, 0, Math.PI * 2);
    celGrad(ctx, -13, 2, -10, 7, p.hi, p.mid, p.line, 1.0);
    return;
  }
  if (p.tail === "cat") {
    ctx.save();
    ctx.translate(-10.6, 3.2);
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-7.5, -3 + wag * 0.4, -12, -10.5 + wag, -8, -15.5 + wag);
    ctx.stroke();
    ctx.strokeStyle = p.prop === "yarn" ? "#f97316" : p.mid;
    ctx.lineWidth = 3.6;
    ctx.stroke();
    if (p.prop === "yarn") {
      ctx.fillStyle = "#fff7ed";
      ctx.beginPath();
      ctx.arc(-8, -15.5 + wag, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawQuadrupedEar(
  ctx: CanvasRenderingContext2D,
  p: QuadrupedPal,
  side: -1 | 1,
  twitch: number,
): void {
  if (p.ear === "none") return;
  if (p.ear === "lop") {
    ctx.save();
    ctx.translate(side * 8.4, -1.2);
    ctx.rotate(-side * 0.22);
    ctx.beginPath();
    ctx.ellipse(0, 4.5, 2.8, 7.6, 0, 0, Math.PI * 2);
    celGrad(ctx, 0, -2, 0, 11, "#fbcfe8", "#f472b6", p.line, 1);
    ctx.restore();
    return;
  }
  if (p.ear === "round") {
    const col = p.prop === "capy" ? p.mid : "#1e293b";
    ctx.beginPath();
    ctx.arc(side * 6.2, -7.2, 3.3, 0, Math.PI * 2);
    celGrad(ctx, side * 6, -9.5, side * 6, -4.5, col, col, p.line, 1.1);
    return;
  }
  const earCol = p.prop === "yarn" ? (side < 0 ? "#451a03" : "#fb923c")
    : p.prop === "siam" ? "#451a03"
    : p.prop === "cow" && side < 0 ? "#1e293b"
    : p.mid;
  ctx.save();
  ctx.translate(side * 5.2, -7.0);
  ctx.rotate(side * 0.28 + (side < 0 ? -twitch : 0));
  ctx.fillStyle = earCol;
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-3.9, 2.6);
  ctx.quadraticCurveTo(0, -7.8, 3.9, 2.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = p.prop === "orb" ? "#c084fc" : "#fda4af";
  ctx.beginPath();
  ctx.moveTo(-1.9, 1.9);
  ctx.quadraticCurveTo(0, -3.8, 1.9, 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawMochiFace(
  ctx: CanvasRenderingContext2D,
  p: QuadrupedPal,
  blink: boolean,
  happy: boolean,
): void {
  const showBlush = p.prop !== "siam" && p.prop !== "panda" && p.prop !== "hero";
  const showWhiskers = p.prop !== "shiba" && p.prop !== "corgi" && p.prop !== "panda" && p.prop !== "capy";
  const showTongue = p.prop === "shiba" || p.prop === "corgi" || p.prop === "frog";

  if (showBlush) {
    ctx.fillStyle = "rgba(251,113,133,0.44)";
    ctx.beginPath();
    ctx.ellipse(-4.6, 2.4, 2.2, 1.1, 0, 0, Math.PI * 2);
    ctx.ellipse(6.8, 2.4, 2.2, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const ex of [-2.2, 4.8] as const) {
    if (blink || happy) {
      ctx.strokeStyle = p.prop === "orb" ? "#fde047" : p.line;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ex, 0.2, 2.2, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.eye;
      ctx.beginPath();
      ctx.arc(ex, 0.1, 2.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.iris;
      ctx.beginPath();
      ctx.arc(ex, 0.55, 1.7, 0.15, Math.PI - 0.15);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex - 0.75, -0.85, 0.95, 0, Math.PI * 2);
      ctx.arc(ex + 0.75, 0.85, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = p.prop === "shiba" || p.prop === "corgi" ? "#1e293b" : "#fb7185";
  ctx.beginPath();
  ctx.moveTo(0.6, 1.6);
  ctx.lineTo(2.2, 1.6);
  ctx.lineTo(1.4, 2.6);
  ctx.closePath();
  ctx.fill();
  if (showTongue) {
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.ellipse(1.4, 4.1, 1.3, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = p.prop === "orb" ? "#cbd5e1" : p.prop === "siam" ? "#fde68a" : p.line;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-0.3, 3.3);
  ctx.quadraticCurveTo(0.55, 4.3, 1.4, 3.0);
  ctx.quadraticCurveTo(2.25, 4.3, 3.1, 3.3);
  ctx.stroke();
  if (showWhiskers) {
    ctx.strokeStyle = "rgba(124,45,18,0.48)";
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-7.2, 1.6); ctx.lineTo(-11.2, 0.9);
    ctx.moveTo(-7.2, 3.0); ctx.lineTo(-11.0, 3.6);
    ctx.moveTo(8.8, 1.6); ctx.lineTo(12.6, 0.9);
    ctx.moveTo(8.8, 3.0); ctx.lineTo(12.4, 3.6);
    ctx.stroke();
  }
}
