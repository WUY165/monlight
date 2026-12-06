import {
  type AnimeEyeStyle,
  type BackHairKind,
  celGrad,
  drawBackHair,
  drawBootLeg,
  drawFrontBangs,
  drawMasterHead,
  safeRoundRect,
} from "./studio-pets-draw-utils";

interface MasterPal {
  hi: string;
  mid: string;
  line: string;
  dr1: string;
  dr2: string;
  eye: string;
  es: AnimeEyeStyle;
  m: string;
  bh: BackHairKind;
  useCol?: boolean;
}

const MASTER_PALS: Record<string, MasterPal> = {
  "p-maid": { hi: "#60a5fa", mid: "#2563eb", line: "#1e3a8a", dr1: "#3b82f6", dr2: "#1e3a8a", eye: "#2563eb", es: "soft", m: "smile", bh: "long", useCol: true },
  "p-witch": { hi: "#d8b4fe", mid: "#9333ea", line: "#4c1d95", dr1: "#6b21a8", dr2: "#3b0764", eye: "#7e22ce", es: "cat", m: "smirk", bh: "long", useCol: true },
  "p-neko": { hi: "#fbcfe8", mid: "#f472b6", line: "#831843", dr1: "#334155", dr2: "#0f172a", eye: "#db2777", es: "cat", m: "cat", bh: "bob", useCol: true },
  "p-idol": { hi: "#f9a8d4", mid: "#ec4899", line: "#9d174d", dr1: "#f472b6", dr2: "#be185d", eye: "#db2777", es: "star", m: "smile", bh: "twin" },
  "p-sailor": { hi: "#64748b", mid: "#334155", line: "#0f172a", dr1: "#1e40af", dr2: "#172554", eye: "#2563eb", es: "gem", m: "smile", bh: "bob" },
  "p-goth": { hi: "#ffffff", mid: "#cbd5e1", line: "#4c1d95", dr1: "#581c87", dr2: "#2e1065", eye: "#be123c", es: "cat", m: "smirk", bh: "twin" },
  "p-beargirl": { hi: "#fde68a", mid: "#f59e0b", line: "#78350f", dr1: "#fcd34d", dr2: "#d97706", eye: "#78350f", es: "soft", m: "yawn", bh: "none" },
  "p-cheer": { hi: "#fed7aa", mid: "#f97316", line: "#9a3412", dr1: "#f87171", dr2: "#dc2626", eye: "#c2410c", es: "star", m: "smile", bh: "pony" },
  "p-fairy-girl": { hi: "#a7f3d0", mid: "#10b981", line: "#065f46", dr1: "#6ee7b7", dr2: "#059669", eye: "#059669", es: "soft", m: "smile", bh: "long" },
  "p-ninja": { hi: "#fef08a", mid: "#facc15", line: "#854d0e", dr1: "#334155", dr2: "#0f172a", eye: "#ef4444", es: "cat", m: "smirk", bh: "pony" },
  "p-devil": { hi: "#fda4af", mid: "#e11d48", line: "#881337", dr1: "#4c1d95", dr2: "#1e1b4b", eye: "#e11d48", es: "cat", m: "smirk", bh: "bob" },
  "p-angel": { hi: "#fef9c3", mid: "#fde047", line: "#b45309", dr1: "#ffffff", dr2: "#bae6fd", eye: "#0284c7", es: "soft", m: "smile", bh: "long" },
  "p-skater": { hi: "#bae6fd", mid: "#0284c7", line: "#0c4a6e", dr1: "#38bdf8", dr2: "#0369a1", eye: "#0284c7", es: "cat", m: "smirk", bh: "none" },
  "p-swords": { hi: "#475569", mid: "#0f172a", line: "#020617", dr1: "#38bdf8", dr2: "#0284c7", eye: "#0284c7", es: "cat", m: "smirk", bh: "pony" },
  "p-wealth": { hi: "#475569", mid: "#0f172a", line: "#7f1d1d", dr1: "#ef4444", dr2: "#b91c1c", eye: "#0f172a", es: "soft", m: "smile", bh: "none" },
};

function drawArmoredSpecial(ctx: CanvasRenderingContext2D, id: string, t: number, legSw: number, color: string): boolean {
  if (id === "p-knight") {
    drawBootLeg(ctx, -2.5, 7.5, -legSw * 0.7, "#64748b", "#334155", "#1e293b");
    drawBootLeg(ctx, 2.5, 7.5, legSw * 0.7, "#64748b", "#334155", "#1e293b");
    ctx.beginPath(); safeRoundRect(ctx, -6.5, -1, 13, 10, 2.5); celGrad(ctx, 0, -1, 0, 9, "#e2e8f0", "#64748b", "#334155", 1);
    ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(15, -7); ctx.lineTo(16.8, -5.2); ctx.lineTo(7.5, 3.8); ctx.closePath();
    celGrad(ctx, 6, 0, 16, -5, "#ffffff", "#94a3b8", "#334155", 0.9);
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-2, 0); ctx.lineTo(-2, 8); ctx.lineTo(-5, 11); ctx.lineTo(-8, 8); ctx.closePath();
    celGrad(ctx, -5, 0, -5, 11, "#3b82f6", "#1d4ed8", "#fde047", 1.1);
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(-8, -23, -12, -17); ctx.quadraticCurveTo(-5, -16, 0, -15);
    celGrad(ctx, -6, -21, -2, -15, "#f87171", "#dc2626", "#7f1d1d", 0.9);
    ctx.beginPath(); ctx.arc(0, -9, 8.2, 0, Math.PI * 2); celGrad(ctx, -3, -15, 3, -2, "#f1f5f9", "#64748b", "#334155", 1.05);
    ctx.fillStyle = "#0f172a"; ctx.fillRect(-1, -10.5, 8.2, 2.8);
    ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(2.5, -9.1, 1.1, 0, Math.PI * 2); ctx.arc(5.5, -9.1, 1.1, 0, Math.PI * 2); ctx.fill();
    return true;
  }
  if (id === "p-astro") {
    ctx.translate(0, Math.sin(t * 3) * 2.5 - 2);
    ctx.beginPath(); safeRoundRect(ctx, -10, -2, 5, 10, 1.5); celGrad(ctx, -10, -2, -5, 8, "#e2e8f0", "#94a3b8", "#475569", 0.9);
    drawBootLeg(ctx, -2.5, 7.5, -legSw * 0.4, "#e2e8f0", "#f97316", "#7c2d12");
    drawBootLeg(ctx, 2.5, 7.5, legSw * 0.4, "#e2e8f0", "#f97316", "#7c2d12");
    ctx.beginPath(); safeRoundRect(ctx, -6.2, -1, 12.4, 10, 3); celGrad(ctx, 0, -1, 0, 9, "#ffffff", "#cbd5e1", "#475569", 1);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(-2, 2, 4, 3);
    ctx.beginPath(); ctx.arc(0, -9, 8.6, 0, Math.PI * 2); celGrad(ctx, -4, -16, 4, -2, "#ffffff", "#cbd5e1", "#475569", 1.05);
    ctx.beginPath(); ctx.ellipse(1.8, -9, 5.4, 3.9, 0, 0, Math.PI * 2); celGrad(ctx, 0, -12, 4, -6, color, "#0369a1", "#0c4a6e", 0.8);
    ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.arc(-0.2, -10.5, 1.4, 0, Math.PI * 2); ctx.fill();
    const pa = t * 2; ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(Math.cos(pa) * 14, -14 + Math.sin(pa) * 4, 2.4, 0, Math.PI * 2); ctx.fill();
    return true;
  }
  if (id === "p-lion-kid") {
    drawBootLeg(ctx, -2.5, 7.5, -legSw * 1.15, "#fde047", "#ef4444", "#7f1d1d");
    drawBootLeg(ctx, 2.5, 7.5, legSw * 1.15, "#fde047", "#ef4444", "#7f1d1d");
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-14, 1 + Math.sin(t * 10) * 2.5, -18, 8); ctx.lineTo(-4, 9); ctx.closePath();
    celGrad(ctx, -2, 0, -16, 8, "#f87171", "#b91c1c", "#fde047", 1);
    ctx.beginPath(); ctx.arc(2, -7.5, 9.6, 0, Math.PI * 2); celGrad(ctx, 0, -16, 4, 2, "#f87171", "#dc2626", "#fde047", 1.15);
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(-6, -14, 3.5, 0, Math.PI * 2); ctx.arc(8, -14, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, -8.5, 2.8, 0, Math.PI * 2); ctx.arc(6.5, -8.5, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0.5, -8.5, 1.3, 0, Math.PI * 2); ctx.arc(7, -8.5, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(4, -4.5, 2.2, 0, Math.PI * 2); ctx.fill();
    return true;
  }
  return false;
}

export function drawChibiHumanRunner(
  ctx: CanvasRenderingContext2D,
  id: string,
  timeSec: number,
  isMoving: boolean,
  speed: number,
  facing: number,
  jumpAmt: number,
  color: string,
): void {
  const pal = MASTER_PALS[id] ?? MASTER_PALS["p-maid"]!;
  const jumpY = Math.sin(jumpAmt * Math.PI) * 18;
  const idleBob = isMoving ? Math.abs(Math.sin(timeSec * 15)) * -3.5 : Math.sin(timeSec * 3.2) * 1.2;
  ctx.translate(0, idleBob - jumpY);
  ctx.scale(facing, 1);
  if (isMoving) {
    const lean = id === "p-ninja" ? 0.36 : 0.12;
    ctx.rotate(lean * Math.min(1, speed * 0.08));
  }
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(0, 17 - idleBob + jumpY * 0.8, 9.5 - jumpAmt * 3, 2.8, 0, 0, Math.PI * 2); ctx.fill();

  const legSw = isMoving ? Math.sin(timeSec * 18) * 0.85 : 0;
  if (drawArmoredSpecial(ctx, id, timeSec, legSw, color)) return;

  const hairCol = pal.useCol ? color : pal.mid;
  // Smooth back-hair / wings / broom / flying sword behind body (NO sharp side triangle!)
  drawBackHair(ctx, pal.bh, pal.hi, hairCol, pal.line, timeSec, isMoving);

  if (id === "p-witch") {
    ctx.translate(0, Math.sin(timeSec * 4) * 2.5 - 2);
    ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-17, 7); ctx.lineTo(15, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 7); ctx.lineTo(-23, 2); ctx.lineTo(-21, 12); ctx.closePath();
    celGrad(ctx, -23, 2, -14, 12, "#fde047", "#d97706", "#78350f", 0.9);
    drawBootLeg(ctx, 1, 5.5, -0.35, "#3b0764", "#581c87", "#2e1065");
  } else if (id === "p-swords") {
    ctx.translate(0, Math.sin(timeSec * 4) * 2.5 - 2);
    ctx.beginPath(); ctx.moveTo(21, 12.5); ctx.lineTo(13, 10); ctx.lineTo(-15, 10); ctx.lineTo(-15, 15); ctx.lineTo(13, 15); ctx.closePath();
    celGrad(ctx, -15, 10, 21, 15, "#ffffff", "#7dd3fc", "#0284c7", 1.05);
  } else if (id === "p-skater") {
    ctx.beginPath(); safeRoundRect(ctx, -13, 12.5, 26, 3, 1.5); celGrad(ctx, -13, 12, 13, 15, "#67e8f9", "#0284c7", "#0f172a", 0.95);
    drawBootLeg(ctx, -3, 7.5, 0.25, "#0f172a", "#22d3ee", "#0c4a6e");
    drawBootLeg(ctx, 3, 7.5, -0.25, "#0f172a", "#22d3ee", "#0c4a6e");
  } else {
    drawBootLeg(ctx, -2.5, 7.5, -legSw, "#ffffff", pal.dr1, pal.line);
    drawBootLeg(ctx, 2.5, 7.5, legSw, "#ffffff", pal.dr1, pal.line);
  }

  if (id === "p-angel") {
    const fl = Math.sin(timeSec * 12) * 3;
    for (const s of [-1, 1] as const) {
      ctx.save(); ctx.scale(s, 1);
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-18, -8 + fl); ctx.lineTo(-13, 2); ctx.lineTo(-16, 7); ctx.lineTo(-5, 6); ctx.closePath();
      celGrad(ctx, -18, -8, -4, 7, "#ffffff", "#e0f2fe", "#7dd3fc", 0.9); ctx.restore();
    }
  } else if (id === "p-devil") {
    const fl = Math.sin(timeSec * 14) * 3;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-17, -7 + fl); ctx.lineTo(-12, 5); ctx.closePath();
    celGrad(ctx, -17, -7, -4, 5, "#fb7185", "#be123c", "#881337", 0.95);
  } else if (id === "p-fairy-girl") {
    for (const s of [-1, 1] as const) {
      ctx.save(); ctx.scale(s, 1);
      ctx.fillStyle = "rgba(167,243,208,0.68)"; ctx.strokeStyle = "#10b981"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(-10, -2, 8.5, 4.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  } else if (id === "p-ninja") {
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-14, -2 + Math.sin(timeSec * 12) * 2.5, -22, 1); ctx.stroke();
  }

  if (id === "p-beargirl") {
    ctx.beginPath(); ctx.ellipse(0, 5.2, 8.8, 7.2, 0, 0, Math.PI * 2); celGrad(ctx, 0, -2, 0, 12, pal.dr1, pal.dr2, pal.line, 0.95);
    ctx.fillStyle = "#fffbeb"; ctx.beginPath(); ctx.ellipse(1, 5.5, 4.8, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6.5, 3, 3.1, 0, Math.PI * 2); celGrad(ctx, 5, 0, 8, 6, "#d97706", "#92400e", "#451a03", 0.85);
    ctx.beginPath(); ctx.arc(-6, -15.8, 3.4, 0, Math.PI * 2); ctx.arc(6, -15.8, 3.4, 0, Math.PI * 2);
    celGrad(ctx, 0, -18, 0, -12, pal.dr1, pal.dr2, pal.line, 0.95);
  } else {
    ctx.beginPath(); ctx.moveTo(-5.8, -1); ctx.lineTo(5.8, -1); ctx.lineTo(9.2, 9.5); ctx.lineTo(-9.2, 9.5); ctx.closePath();
    celGrad(ctx, 0, -1, 0, 10, pal.dr1, pal.dr2, pal.line, 0.95);
    if (id === "p-maid") { ctx.fillStyle = "#ffffff"; ctx.fillRect(-3.8, 0, 7.6, 8); ctx.fillRect(4.5, 3, 8.5, 1.8); ctx.fillRect(6.5, 0, 4, 3); }
    if (id === "p-sailor") { ctx.fillStyle = "#ffffff"; ctx.fillRect(-5.2, -1, 10.4, 4.2); ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(1.2, 2.2, 1.8, 0, Math.PI * 2); ctx.fill(); }
    if (id === "p-idol") { ctx.fillStyle = "#fde047"; ctx.fillRect(-8, 7, 16, 1.8); ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(9.5, -2.5, 2.2, 0, Math.PI * 2); ctx.fill(); }
    if (id === "p-cheer") { ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(-9.5, -2.5, 3.5, 0, Math.PI * 2); ctx.arc(9.5, -3.5, 3.5, 0, Math.PI * 2); ctx.fill(); }
    if (id === "p-wealth") { ctx.fillStyle = "#fde047"; ctx.fillRect(-5.5, -2.5, 11, 4.2); }
  }

  const blink = (timeSec % 3.4) > 3.25;
  drawMasterHead(ctx, pal.eye, pal.es, pal.line, pal.m, id === "p-wealth" ? true : blink, id === "p-idol" && (timeSec % 3 < 1.5), id === "p-ninja");
  drawFrontBangs(ctx, pal.hi, hairCol, pal.line);

  if (id === "p-witch") {
    ctx.beginPath(); ctx.ellipse(0, -16, 11.5, 2.7, -0.1, 0, Math.PI * 2); celGrad(ctx, -10, -15, 10, -15, "#7e22ce", "#3b0764", "#fde047", 1);
    ctx.beginPath(); ctx.moveTo(-6, -16.5); ctx.lineTo(-2, -26); ctx.lineTo(5, -16.5); ctx.closePath(); celGrad(ctx, -2, -26, 2, -16, "#7e22ce", "#3b0764", "#fde047", 0.95);
  } else if (id === "p-maid") {
    ctx.fillStyle = "#ffffff"; for (let r = -2; r <= 2; r += 1) { ctx.beginPath(); ctx.arc(r * 2.1, -16.5 + Math.abs(r) * 0.4, 1.7, 0, Math.PI * 2); ctx.fill(); }
  } else if (id === "p-goth") {
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(-7.5, 2); ctx.lineTo(-9.5, -21); ctx.stroke();
    ctx.beginPath(); ctx.arc(-9.5, -14, 10, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); celGrad(ctx, -15, -24, -4, -14, "#6b21a8", "#3b0764", "#f43f5e", 1);
  } else if (id === "p-neko") {
    ctx.beginPath(); ctx.moveTo(-5, -14.5); ctx.lineTo(-7.5, -22); ctx.lineTo(-1, -15.5);
    ctx.moveTo(2, -14.5); ctx.lineTo(6.5, -22); ctx.lineTo(6, -15.5); celGrad(ctx, 0, -22, 0, -14, "#334155", "#0f172a", "#f472b6", 0.9);
  } else if (id === "p-sailor") {
    ctx.beginPath(); safeRoundRect(ctx, 4.5, -5.2, 4.8, 4.2, 0.6); celGrad(ctx, 4, -5, 9, -1, "#fde68a", "#d97706", "#78350f", 0.85);
  } else if (id === "p-angel") {
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, -19.8, 6.5, 2.1, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (id === "p-devil") {
    ctx.beginPath(); ctx.moveTo(-4, -15); ctx.lineTo(-7, -21.5); ctx.lineTo(-1, -16);
    ctx.moveTo(2, -16); ctx.lineTo(6, -21.5); ctx.lineTo(5, -15); celGrad(ctx, 0, -21.5, 0, -15, "#fb7185", "#be123c", "#881337", 0.85);
  } else if (id === "p-wealth") {
    ctx.beginPath(); safeRoundRect(ctx, -6.5, -18.5, 13, 4.8, 1); celGrad(ctx, 0, -18, 0, -13, "#f87171", "#dc2626", "#fde047", 0.9);
    ctx.fillStyle = "#fde047"; ctx.fillRect(-12, -17, 5.5, 1.8); ctx.fillRect(6.5, -17, 5.5, 1.8);
  } else if (id === "p-fairy-girl") {
    for (const [fx, fc] of [[-4.5, "#f472b6"], [0, "#fde047"], [4.5, "#38bdf8"]] as const) { ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(fx, -17, 2.0, 0, Math.PI * 2); ctx.fill(); }
  }
}
