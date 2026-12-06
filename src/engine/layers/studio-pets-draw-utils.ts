export type AnimeEyeStyle = "gem" | "soft" | "cat" | "star";

export function safeRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  }
}

export function celGrad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  hi: string,
  mid: string,
  line?: string,
  lw = 1.05,
): void {
  if (typeof ctx.createLinearGradient === "function") {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, hi);
    g.addColorStop(1, mid);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = mid;
  }
  ctx.fill();
  if (line) {
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function drawMasterEyes(
  ctx: CanvasRenderingContext2D,
  style: AnimeEyeStyle,
  eyeCol: string,
  lineCol: string,
  blink: boolean,
  winkR: boolean,
): void {
  // Large crystal Nendoroid eyes cleanly spaced & sized so they shine at both 1x icon and 2.5x zoom
  for (const [idx, ex, rxS] of [[0, -1.6, 1.0], [1, 4.6, 0.88]] as const) {
    const ey = -7.0;
    const ew = 2.4 * rxS;
    const eh = style === "soft" ? 2.75 : style === "cat" ? 2.45 : 2.65;

    if (blink || (winkR && idx === 1)) {
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(ex - ew, ey + 0.3);
      ctx.quadraticCurveTo(ex, ey - 1.6, ex + ew, ey + 0.3);
      ctx.stroke();
      continue;
    }

    ctx.fillStyle = "#fffdf9";
    ctx.beginPath();
    ctx.ellipse(ex, ey, ew, eh, 0, 0, Math.PI * 2);
    ctx.fill();

    const ir = ew * 0.86;
    const ih = eh * 0.9;
    if (typeof ctx.createLinearGradient === "function") {
      const ig = ctx.createLinearGradient(ex, ey - ih, ex, ey + ih);
      ig.addColorStop(0, "#1e1b4b");
      ig.addColorStop(0.35, eyeCol);
      ig.addColorStop(1, "#fef08a");
      ctx.fillStyle = ig;
    } else {
      ctx.fillStyle = eyeCol;
    }
    ctx.beginPath();
    ctx.ellipse(ex + 0.1, ey + 0.1, ir, ih, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(ex + 0.15, ey, ir * 0.42, 0, Math.PI * 2);
    ctx.fill();

    if (style === "star") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(ex, ey - 1.15);
      ctx.lineTo(ex + 0.4, ey - 0.35);
      ctx.lineTo(ex + 1.15, ey);
      ctx.lineTo(ex + 0.4, ey + 0.35);
      ctx.lineTo(ex, ey + 1.15);
      ctx.lineTo(ex - 0.4, ey + 0.35);
      ctx.lineTo(ex - 1.15, ey);
      ctx.lineTo(ex - 0.4, ey - 0.35);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp milky upper catchlight
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - ir * 0.38, ey - ih * 0.35, ir * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted thick upper lash arch + wing flick
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(ex - ew * 1.05, ey + 0.1);
    ctx.quadraticCurveTo(ex, ey - eh * 1.18, ex + ew * 1.15, style === "cat" ? ey - eh * 0.45 : ey - 0.1);
    ctx.stroke();
  }
}

export function drawMasterHead(
  ctx: CanvasRenderingContext2D,
  eyeCol: string,
  eStyle: AnimeEyeStyle,
  lineCol: string,
  mouth: string,
  blink: boolean,
  winkR: boolean,
  mask: boolean,
): void {
  ctx.beginPath();
  ctx.ellipse(0.5, -8.2, 8.6, 8.2, 0, 0, Math.PI * 2);
  celGrad(ctx, 0, -16, 0, 0, "#fff4ec", "#fcdcc8", "#c98a73", 0.9);
  if (mask) {
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.ellipse(1.5, -3.5, 5.5, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    for (const [bx, by] of [[-4.2, -3.6], [5.8, -3.6]] as const) {
      ctx.fillStyle = "rgba(251,113,133,0.48)";
      ctx.beginPath();
      ctx.ellipse(bx, by, 1.8, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    if (mouth === "cat") {
      ctx.moveTo(0.8, -2.8);
      ctx.quadraticCurveTo(1.7, -1.9, 2.5, -2.8);
      ctx.quadraticCurveTo(3.3, -1.9, 4.1, -2.8);
    } else if (mouth === "yawn") {
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(2.2, -2.5, 1.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(1.1, -2.9);
      ctx.quadraticCurveTo(2.4, -1.6, 3.7, -2.9);
    }
    ctx.stroke();
  }
  drawMasterEyes(ctx, eStyle, eyeCol, lineCol, blink, winkR);
}

export type BackHairKind = "long" | "bob" | "twin" | "pony" | "none";

export function drawBackHair(
  ctx: CanvasRenderingContext2D,
  kind: BackHairKind,
  hi: string,
  mid: string,
  line: string,
  t: number,
  isMoving: boolean,
): void {
  const sw = isMoving ? -2.2 : Math.sin(t * 2.8) * 0.8;
  if (kind === "long") {
    ctx.beginPath();
    ctx.roundRect?.(-8.8 + sw * 0.4, -12, 16, 17, 7);
    if (typeof ctx.roundRect !== "function") safeRoundRect(ctx, -8.8 + sw * 0.4, -12, 16, 17, 7);
    celGrad(ctx, 0, -12, 0, 5, hi, mid, line, 0.95);
  } else if (kind === "bob") {
    ctx.beginPath();
    ctx.ellipse(-0.5, -6.5, 9.5, 7.5, 0, 0, Math.PI * 2);
    celGrad(ctx, 0, -14, 0, 1, hi, mid, line, 0.95);
  } else if (kind === "twin") {
    const b = Math.sin(t * (isMoving ? 15 : 4.5)) * 2.2;
    for (const [tx, rot] of [[-10.5, 0.35], [10.0, -0.35]] as const) {
      ctx.save();
      ctx.translate(tx, -4 + b);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 2, 3.6, 8.8, 0, 0, Math.PI * 2);
      celGrad(ctx, 0, -6, 0, 10, hi, mid, line, 0.95);
      ctx.restore();
    }
  } else if (kind === "pony") {
    ctx.save();
    ctx.translate(-9.5, -10);
    ctx.rotate(0.45 + (isMoving ? 0.35 : Math.sin(t * 4) * 0.1));
    ctx.beginPath();
    ctx.ellipse(0, 3, 3.4, 8.2, 0, 0, Math.PI * 2);
    celGrad(ctx, 0, -5, 0, 11, hi, mid, line, 0.95);
    ctx.restore();
  }
}

export function drawFrontBangs(
  ctx: CanvasRenderingContext2D,
  hi: string,
  mid: string,
  line: string,
): void {
  // Smooth rounded hair crown + cleanly parted bangs ending ABOVE eyes (-10.6) — NO giant side triangles!
  ctx.beginPath();
  ctx.arc(0.4, -10.8, 8.8, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(7.4, -7.0);
  ctx.lineTo(5.6, -10.6);
  ctx.lineTo(3.4, -9.2);
  ctx.lineTo(1.2, -11.0);
  ctx.lineTo(-1.0, -9.2);
  ctx.lineTo(-4.0, -10.8);
  ctx.lineTo(-6.8, -6.4);
  ctx.closePath();
  celGrad(ctx, 0, -19.5, 0, -6, hi, mid, line, 0.95);
  ctx.strokeStyle = "rgba(255,255,255,0.78)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0.4, -12.4, 5.8, Math.PI * 1.2, Math.PI * 1.75);
  ctx.stroke();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0.2, -19.5);
  ctx.quadraticCurveTo(2.4, -23.5, 5.0, -21.2);
  ctx.stroke();
}

export function drawBootLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  sock: string,
  shoe: string,
  line: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "#fde6d8";
  ctx.beginPath();
  safeRoundRect(ctx, -1.6, 0, 3.2, 5.5, 1.2);
  ctx.fill();
  ctx.fillStyle = sock;
  ctx.beginPath();
  safeRoundRect(ctx, -1.7, 3.8, 3.4, 3.5, 0.8);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0.7, 8.1, 3.0, 2.0, 0, 0, Math.PI * 2);
  celGrad(ctx, 0, 6, 0, 10, shoe, shoe, line, 0.9);
  ctx.restore();
}
