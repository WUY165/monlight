import { drawDiamondFacet, drawOpticalStarburst, drawSparkle4 } from "./studio-bloom";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export type PetDotKind =
  | "dust" | "paw" | "star" | "heart" | "note" | "zzz" | "coin"
  | "bamboo" | "petal" | "water" | "feather" | "spark" | "ring"
  | "rune" | "chute" | "cone" | "slash" | "wind" | "flame" | "steam" | "bubble";

export interface PetEffectDot {
  kind: PetDotKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ang: number;
  life: number;
  color: string;
  text?: string;
}

export interface PetAfterimage {
  x: number;
  y: number;
  facing: number;
  alpha: number;
}

function drawSpeechPill(ctx: CanvasRenderingContext2D, text: string, color: string): void {
  ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
  const w = Math.max(26, text.length * 9 + 12);
  const h = 16.5;
  const x0 = -w * 0.5;
  const y0 = -h * 0.5;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(x0 + 6, y0);
  ctx.lineTo(x0 + w - 6, y0);
  ctx.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + 6);
  ctx.lineTo(x0 + w, y0 + h - 6);
  ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - 6, y0 + h);
  ctx.lineTo(x0 + 6, y0 + h);
  ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + h - 6);
  ctx.lineTo(x0, y0 + 6);
  ctx.quadraticCurveTo(x0, y0, x0 + 6, y0);
  ctx.fill();
  ctx.stroke();
  drawSparkle4(ctx, x0 + w - 3.5, y0 + 2.5, 2.5, "#fde047");
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.fillText(text, 0, 3.6);
}

export function drawSinglePetDot(ctx: CanvasRenderingContext2D, d: PetEffectDot): void {
  const fade = Math.max(0, d.life);
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.globalAlpha = d.kind === "bubble" ? Math.min(1, fade * 1.4) : fade * (d.kind === "paw" ? 0.82 : 0.92);

  if (d.kind === "bubble" && d.text) {
    drawSpeechPill(ctx, d.text, d.color);
  } else if (d.kind === "paw") {
    ctx.rotate(d.ang);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(0, 0.2, 3.0, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(0, 0.2, 2.3, 1.8, 0, 0, Math.PI * 2);
    ctx.arc(-2.3, -2.5, 1.0, 0, Math.PI * 2);
    ctx.arc(0.4, -3.2, 1.05, 0, Math.PI * 2);
    ctx.arc(2.6, -2.2, 1.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (d.kind === "coin") {
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.0, 3.3, d.ang, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawDiamondFacet(ctx, 0, 0, 1.4, 1.4, d.ang + Math.PI / 4, "#ffffff", "#f59e0b", "#92400e");
  } else if (d.kind === "bamboo") {
    ctx.rotate(d.ang);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.ellipse(0, 0, 4.8, 1.7, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#dcfce7"; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-3.2, -1.0); ctx.lineTo(3.2, 1.0); ctx.stroke();
  } else if (d.kind === "petal") {
    ctx.rotate(d.ang);
    ctx.fillStyle = "#fbcfe8";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 2); ctx.quadraticCurveTo(-3.2, -2.5, -1.0, -4.2); ctx.lineTo(0, -2.6); ctx.lineTo(1.0, -4.2); ctx.quadraticCurveTo(3.2, -2.5, 0, 2);
    ctx.fill(); ctx.stroke();
  } else if (d.kind === "water") {
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.moveTo(0, -3.2); ctx.quadraticCurveTo(2.8, 0.5, 0, 3.0); ctx.quadraticCurveTo(-2.8, 0.5, 0, -3.2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(-0.7, 0.4, 0.85, 0, Math.PI * 2); ctx.fill();
  } else if (d.kind === "feather") {
    ctx.rotate(d.ang);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.8, 1.7, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#e0f2fe"; ctx.beginPath(); ctx.moveTo(-4, 1.4); ctx.lineTo(4, -1.4); ctx.stroke();
  } else if (d.kind === "spark" || d.kind === "star") {
    drawOpticalStarburst(ctx, 0, 0, (d.kind === "star" ? 5.2 : 4.2) * fade + 1.2, d.ang, d.color, fade);
  } else if (d.kind === "heart") {
    ctx.fillStyle = "#fb7185";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.65;
    const s = 0.78 + (1 - fade) * 0.35;
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 3.2); ctx.bezierCurveTo(-5.2, -1, -5.2, -5.2, 0, -2.5); ctx.bezierCurveTo(5.2, -5.2, 5.2, -1, 0, 3.2);
    ctx.fill(); ctx.stroke();
  } else if (d.kind === "note" || d.kind === "zzz") {
    ctx.fillStyle = d.color;
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(d.kind === "note" ? "♪" : "Z", 0, 0);
  } else if (d.kind === "ring" || d.kind === "rune") {
    const rx = (1 - fade) * 16 + 4;
    const ry = (1 - fade) * 5.6 + 2;
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    if (d.kind === "rune") {
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (d.kind === "chute") {
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 11 + (1 - fade) * 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (d.kind === "cone") {
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(0, 6); ctx.lineTo(9, -4); ctx.stroke();
  } else if (d.kind === "slash" || d.kind === "wind") {
    ctx.rotate(d.ang);
    ctx.strokeStyle = d.color;
    ctx.lineWidth = d.kind === "slash" ? 2.4 : 1.35;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-7.5, 0); ctx.lineTo(7.5, 0); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.moveTo(-5.5, 0); ctx.lineTo(5.5, 0); ctx.stroke();
  } else if (d.kind === "steam") {
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, 2.5 + (1 - fade) * 3.5, 0, Math.PI * 2); ctx.stroke();
  } else if (d.kind === "flame") {
    drawDiamondFacet(ctx, 0, 0, 2.2 * fade + 0.8, 3.8 * fade + 1.0, d.ang, "#fef08a", d.color, "#dc2626");
  } else {
    drawStardustPin(ctx, 0, 0, 1.1 * fade + 0.45, d.color || "#ffffff", fade);
  }
  ctx.restore();
}
