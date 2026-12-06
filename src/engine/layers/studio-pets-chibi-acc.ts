export function drawWingsAndCapes(
  ctx: CanvasRenderingContext2D,
  acc: string,
  hair: string,
  timeSec: number,
  isMoving: boolean,
): void {
  if (acc === "neko") {
    const tailW = Math.sin(timeSec * (isMoving ? 14 : 4.5)) * 4;
    ctx.strokeStyle = hair;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, 7);
    ctx.quadraticCurveTo(-13, 3 + tailW, -16, -3 + tailW);
    ctx.stroke();
  } else if (acc === "witch" || acc === "swords" || acc === "ninja") {
    ctx.fillStyle = acc === "witch" ? "#4c1d95" : "#ef4444";
    const cape = isMoving ? -14 : -6;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(cape, 3, cape - 3, 9);
    ctx.lineTo(-3, 7);
    ctx.closePath();
    ctx.fill();
  } else if (acc === "devil" || acc === "angel" || acc === "fairy") {
    const flap = Math.sin(timeSec * (isMoving ? 16 : 5)) * 3.5;
    ctx.fillStyle = acc === "devil" ? "#f43f5e" : acc === "fairy" ? "rgba(167,243,208,0.72)" : "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(-14, -6 + flap);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawHeadWear(ctx: CanvasRenderingContext2D, acc: string, hair: string, timeSec: number, isMoving: boolean): void {
  if (acc === "maid") {
    ctx.fillStyle = "#ffffff";
    for (let r = -2; r <= 2; r += 1) {
      ctx.beginPath();
      ctx.arc(r * 2, -15.5 + Math.abs(r) * 0.35, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc === "witch") {
    ctx.fillStyle = "#4c1d95";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, -14.5, 10, 2.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5.5, -15);
    ctx.lineTo(-1, -24);
    ctx.lineTo(4.5, -15);
    ctx.closePath();
    ctx.fill();
  } else if (acc === "neko") {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-5, -13);
    ctx.lineTo(-7, -21);
    ctx.lineTo(-1, -16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -15);
    ctx.lineTo(6, -21);
    ctx.lineTo(6, -13);
    ctx.closePath();
    ctx.fill();
  } else if (acc === "idol") {
    const bounce = Math.sin(timeSec * (isMoving ? 18 : 4.5)) * 2.5;
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(-8.5, -6 + bounce, 2.8, 6.2, 0.35, 0, Math.PI * 2);
    ctx.ellipse(7.5, -6 + bounce, 2.8, 6.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(0, -15.5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc === "bear" || acc === "lion") {
    ctx.fillStyle = acc === "lion" ? "#fde047" : "#fbbf24";
    ctx.beginPath();
    ctx.arc(-5, -14.5, 2.9, 0, Math.PI * 2);
    ctx.arc(5, -14.5, 2.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc === "fairy") {
    for (const [fx, col] of [[-4, "#f472b6"], [0, "#fde047"], [4, "#f472b6"]] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, -15, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc === "knight") {
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-3, -22);
    ctx.lineTo(4, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(0, -9, 7.6, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  } else if (acc === "devil") {
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(-7, -20);
    ctx.lineTo(-1, -15);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -15);
    ctx.lineTo(6, -20);
    ctx.lineTo(5, -14);
    ctx.fill();
  } else if (acc === "angel") {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -18.5, 5.8, 1.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (acc === "wealth") {
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(-6, -17, 12, 4.5);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(-11, -15.5, 5, 1.8);
    ctx.fillRect(6, -15.5, 5, 1.8);
  } else if (acc === "swords") {
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.lineTo(5, 3);
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-1, -17, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
