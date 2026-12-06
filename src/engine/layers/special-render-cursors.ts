import {
  drawAgarPlayer,
  drawCuteCatHead,
  drawFighterJet,
  drawSpSakura5,
  drawSpStar4,
} from "./special-render-utils";

export function renderSpecialMicroTrail(
  ctx: CanvasRenderingContext2D,
  trail: readonly { x: number; y: number }[],
  specialId: string,
  timeSec: number,
  accentColor: string,
): void {
  const tn = trail.length;
  if (tn < 3 || specialId === "stealth-invisible") return;
  ctx.save();
  ctx.lineCap = "round";
  if (specialId === "blade-slash") {
    for (let i = 1; i < tn; i += 1) {
      const r = i / tn;
      ctx.strokeStyle = `rgba(34,211,238,${r * 0.72})`; ctx.lineWidth = r * 4;
      ctx.beginPath(); ctx.moveTo(trail[i - 1]!.x, trail[i - 1]!.y); ctx.lineTo(trail[i]!.x, trail[i]!.y); ctx.stroke();
    }
  } else if (specialId === "cat-mouse") {
    for (let i = 1; i < tn; i += 3) {
      ctx.globalAlpha = (i / tn) * 0.6; ctx.fillStyle = "#fda4af";
      ctx.beginPath(); ctx.ellipse(trail[i]!.x + (i % 2 ? 3 : -3), trail[i]!.y, 2, 1.4, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (specialId === "firework-spark") {
    for (let i = 1; i < tn; i += 2) {
      drawSpStar4(ctx, trail[i]!.x + Math.sin(i * 3 + timeSec * 8) * 3.5, trail[i]!.y, (i / tn) * 3.6, i % 4 === 1 ? "#fde047" : "#ef4444");
    }
  } else if (specialId === "storm-cloud") {
    ctx.strokeStyle = "rgba(56,189,248,0.68)"; ctx.lineWidth = 1.4; ctx.beginPath();
    trail.forEach((p, i) => {
      const jy = p.y + Math.sin(timeSec * 30 + i * 5) * 3;
      if (i === 0) ctx.moveTo(p.x, jy); else ctx.lineTo(p.x, jy);
    });
    ctx.stroke();
  } else if (specialId === "constellation" || specialId === "blackhole-disk" || specialId === "gravity-sand") {
    for (let i = 1; i < tn; i += 2) {
      drawSpStar4(ctx, trail[i]!.x + Math.sin(i * 2) * 3, trail[i]!.y + Math.cos(i * 2) * 3, (i / tn) * 3.2, specialId === "constellation" ? "#fde047" : "#c084fc");
    }
  } else {
    for (let i = 1; i < tn; i += 1) {
      const r = i / tn;
      ctx.strokeStyle = accentColor; ctx.globalAlpha = r * 0.42; ctx.lineWidth = 2.4 * r;
      ctx.beginPath(); ctx.moveTo(trail[i - 1]!.x, trail[i - 1]!.y); ctx.lineTo(trail[i]!.x, trail[i]!.y); ctx.stroke();
    }
  }
  ctx.restore();
}

export function renderSpecialCursorHead(
  ctx: CanvasRenderingContext2D,
  specialId: string,
  playerRadius: number,
  timeSec: number,
  px: number,
  py: number,
  pvx: number,
  pvy: number,
  accentColor: string,
): void {
  if (specialId === "stealth-invisible") return;
  ctx.save();
  ctx.translate(px, py);
  ctx.strokeStyle = accentColor;
  ctx.fillStyle = `${accentColor}44`;
  ctx.lineWidth = 1.8;

  if (specialId === "firework-spark") {
    drawSpStar4(ctx, 0, 0, 8.5, "#fde047");
    drawSpStar4(ctx, 0, 0, 4.2, "#ef4444");
  } else if (specialId === "magnet-vortex") {
    ctx.rotate(timeSec * 3.5);
    for (let a = 0; a < 3; a += 1) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.strokeStyle = a % 2 === 0 ? "#38bdf8" : "#fde047";
      ctx.beginPath(); ctx.arc(5, 0, 9.5, 0, Math.PI * 1.15); ctx.stroke();
    }
    drawSpStar4(ctx, 0, 0, 5.5, "#fde047");
  } else if (specialId === "blackhole-disk") {
    ctx.save(); ctx.rotate(-0.35);
    ctx.strokeStyle = "rgba(192,132,252,0.78)"; ctx.beginPath(); ctx.ellipse(0, 0, 20, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, 0, 15, 5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#020617"; ctx.strokeStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (specialId === "bubble-pop") {
    ctx.strokeStyle = "#f472b6"; ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(0, 14); ctx.stroke();
    ctx.fillStyle = "rgba(56,189,248,0.22)"; ctx.strokeStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(0, 0, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-2.5, -2.5, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (specialId === "blade-slash") {
    ctx.rotate(Math.atan2(pvy, pvx));
    ctx.fillStyle = "#34d399"; ctx.strokeStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(0, -4.5, -10, -3.8); ctx.lineTo(-5.5, 0); ctx.lineTo(-10, 3.8); ctx.quadraticCurveTo(0, 4.5, 14, 0); ctx.fill(); ctx.stroke();
  } else if (specialId === "cat-mouse") {
    drawCuteCatHead(ctx);
  } else if (specialId === "agar-orb") {
    drawAgarPlayer(ctx, playerRadius);
  } else if (specialId === "constellation") {
    ctx.rotate(timeSec * 0.9);
    ctx.strokeStyle = "rgba(253,224,71,0.65)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, 9.2, 0, Math.PI * 2); ctx.stroke();
    drawSpStar4(ctx, 0, 0, 8.2, "#fde047");
  } else if (specialId === "flock-herd") {
    ctx.strokeStyle = "#67e8f9"; ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.stroke();
    drawSpStar4(ctx, 0, 0, 4.6, "#c084fc");
  } else if (specialId === "angler-hook") {
    ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (specialId === "cursor-bumper") {
    ctx.fillStyle = "rgba(244,63,94,0.35)"; ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.arc(0, 0, 14, timeSec * 3, timeSec * 3 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  } else if (specialId === "mecha-funnels") {
    ctx.rotate(Math.atan2(pvy, pvx));
    drawFighterJet(ctx, "#fde047");
  } else if (specialId === "koi-pond" || specialId === "flower-bloom") {
    drawSpSakura5(ctx, 9, timeSec * 1.3, specialId === "koi-pond" ? "#fbcfe8" : "#f472b6");
  } else if (specialId === "storm-cloud") {
    ctx.strokeStyle = "#38bdf8"; ctx.beginPath(); ctx.arc(0, 0, 7.8, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 4; k += 1) {
      const a = timeSec * 4 + (k * Math.PI) / 2;
      ctx.strokeStyle = "#fde047"; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5); ctx.stroke();
    }
  } else if (specialId === "rhythm-orbs") {
    ctx.strokeStyle = "#f472b6"; ctx.beginPath(); ctx.arc(0, 0, 8.8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(-3, 2.5, 2.2, 0, Math.PI * 2); ctx.arc(3, 1.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.beginPath(); ctx.moveTo(-1, 2.5); ctx.lineTo(-1, -4.5); ctx.lineTo(5, -5.5); ctx.lineTo(5, 1.5); ctx.stroke();
  } else {
    ctx.rotate(timeSec * 2.4);
    ctx.strokeStyle = "#c084fc"; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 1.5); ctx.stroke();
    drawSpStar4(ctx, 0, 0, 5.5, "#fde047");
  }
  ctx.restore();
}
