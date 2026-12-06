import type { ConstellationShapeId } from "../../presets/vault-constellations";

export function drawSpStar4(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  if (r <= 0.4) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
  ctx.restore();
}

export function drawConstellationSilhouette(
  ctx: CanvasRenderingContext2D,
  shape: ConstellationShapeId,
  radius: number,
  c1: string,
  c2: string,
  timeSec: number,
): void {
  ctx.save();
  ctx.strokeStyle = c2;
  ctx.fillStyle = `${c1}24`;
  ctx.lineWidth = Math.max(1.4, radius * 0.024);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const s = radius * 0.66;
  const anchors: [number, number][] = [];

  if (shape === "scorpio") {
    ctx.beginPath();
    ctx.moveTo(-s * 0.45, -s * 0.15);
    ctx.bezierCurveTo(-s * 0.85, -s * 0.55, -s * 0.55, -s * 0.85, -s * 0.25, -s * 0.65);
    ctx.moveTo(-s * 0.45, s * 0.15);
    ctx.bezierCurveTo(-s * 0.85, s * 0.55, -s * 0.55, s * 0.85, -s * 0.25, s * 0.65);
    ctx.moveTo(-s * 0.45, 0);
    ctx.quadraticCurveTo(0, -s * 0.1, s * 0.28, s * 0.12);
    ctx.bezierCurveTo(s * 0.78, s * 0.35, s * 0.95, -s * 0.4, s * 0.48, -s * 0.58);
    ctx.lineTo(s * 0.36, -s * 0.42);
    ctx.stroke();
    for (const rx of [-s * 0.22, -s * 0.04, s * 0.14]) {
      ctx.beginPath(); ctx.ellipse(rx, 0, s * 0.08, s * 0.2, 0.2, 0, Math.PI * 2); ctx.stroke();
    }
    anchors.push([-s * 0.25, -s * 0.65], [-s * 0.25, s * 0.65], [-s * 0.12, 0], [s * 0.48, -s * 0.58], [s * 0.65, s * 0.05]);
  } else if (shape === "aries") {
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.2);
      ctx.bezierCurveTo(dir * s * 0.2, -s * 0.75, dir * s * 1.05, -s * 0.65, dir * s * 0.72, -s * 0.05);
      ctx.quadraticCurveTo(dir * s * 0.48, s * 0.15, dir * s * 0.48, -s * 0.15); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-s * 0.22, s * 0.22); ctx.lineTo(0, s * 0.62); ctx.lineTo(s * 0.22, s * 0.22); ctx.closePath(); ctx.stroke();
    anchors.push([-s * 0.72, -s * 0.3], [s * 0.72, -s * 0.3], [0, -s * 0.2], [0, s * 0.62]);
  } else if (shape === "leo") {
    for (let k = 0; k < 9; k += 1) {
      const a = (k * Math.PI * 2) / 9;
      ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.35, Math.sin(a) * s * 0.35, s * 0.32, a - 0.8, a + 0.8); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-s * 0.18, s * 0.05); ctx.lineTo(0, -s * 0.25); ctx.lineTo(s * 0.18, s * 0.05); ctx.lineTo(0, s * 0.22); ctx.closePath(); ctx.stroke();
    anchors.push([0, -s * 0.65], [-s * 0.55, s * 0.2], [s * 0.55, s * 0.2], [0, 0]);
  } else if (shape === "pisces") {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.78, s * 0.48, -0.35, 0, Math.PI * 2); ctx.stroke();
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.scale(dir, dir);
      ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.25); ctx.quadraticCurveTo(0, -s * 0.68, s * 0.5, -s * 0.15);
      ctx.quadraticCurveTo(0, -s * 0.32, -s * 0.45, -s * 0.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.25); ctx.lineTo(-s * 0.68, -s * 0.42); ctx.lineTo(-s * 0.58, -s * 0.12); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    anchors.push([-s * 0.5, -s * 0.25], [s * 0.5, s * 0.25], [0, -s * 0.5], [0, s * 0.5]);
  } else if (shape === "dragon") {
    ctx.beginPath();
    ctx.moveTo(-s * 0.8, s * 0.35); ctx.bezierCurveTo(-s * 0.4, -s * 0.6, s * 0.1, s * 0.6, s * 0.55, -s * 0.25);
    ctx.quadraticCurveTo(s * 0.75, -s * 0.5, s * 0.55, -s * 0.68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.25); ctx.quadraticCurveTo(s * 0.85, -s * 0.15, s * 0.9, -s * 0.38); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.12, -s * 0.35, s * 0.14, 0, Math.PI * 2); ctx.stroke();
    anchors.push([-s * 0.8, s * 0.35], [-s * 0.22, -s * 0.15], [s * 0.12, -s * 0.35], [s * 0.55, -s * 0.25], [s * 0.55, -s * 0.68]);
  } else if (shape === "phoenix") {
    for (const dir of [-1, 1]) {
      for (const [m, h0] of [[1, 0.75], [0.76, 0.48], [0.52, 0.22]] as const) {
        ctx.beginPath(); ctx.moveTo(0, s * 0.1);
        ctx.quadraticCurveTo(dir * s * 0.5 * m, -s * h0, dir * s * 0.92 * m, -s * (h0 * 0.65)); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.lineTo(0, s * 0.72);
    ctx.moveTo(0, s * 0.2); ctx.quadraticCurveTo(-s * 0.2, s * 0.55, -s * 0.32, s * 0.78);
    ctx.moveTo(0, s * 0.2); ctx.quadraticCurveTo(s * 0.2, s * 0.55, s * 0.32, s * 0.78); ctx.stroke();
    anchors.push([0, -s * 0.45], [-s * 0.85, -s * 0.45], [s * 0.85, -s * 0.45], [0, s * 0.15], [0, s * 0.72]);
  } else if (shape === "taurus" || shape === "capricorn") {
    ctx.beginPath();
    ctx.arc(0, s * 0.1, s * 0.36, 0, Math.PI * 2);
    ctx.moveTo(-s * 0.32, -s * 0.08); ctx.bezierCurveTo(-s * 0.75, -s * 0.35, -s * 0.72, -s * 0.85, -s * 0.35, -s * 0.78);
    ctx.moveTo(s * 0.32, -s * 0.08); ctx.bezierCurveTo(s * 0.75, -s * 0.35, s * 0.72, -s * 0.85, s * 0.35, -s * 0.78);
    ctx.stroke();
    anchors.push([-s * 0.45, -s * 0.72], [s * 0.45, -s * 0.72], [0, -s * 0.25], [0, s * 0.46]);
  } else if (shape === "sagittarius") {
    ctx.beginPath();
    ctx.arc(-s * 0.15, 0, s * 0.65, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.moveTo(-s * 0.65, 0); ctx.lineTo(s * 0.78, -s * 0.38);
    ctx.moveTo(s * 0.52, -s * 0.45); ctx.lineTo(s * 0.78, -s * 0.38); ctx.lineTo(s * 0.64, -s * 0.14);
    ctx.stroke();
    anchors.push([s * 0.78, -s * 0.38], [s * 0.35, -s * 0.48], [s * 0.35, s * 0.48], [-s * 0.65, 0]);
  } else if (shape === "libra") {
    ctx.beginPath();
    ctx.moveTo(-s * 0.65, -s * 0.18); ctx.quadraticCurveTo(0, -s * 0.48, s * 0.65, -s * 0.18);
    ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, s * 0.55);
    ctx.moveTo(-s * 0.35, s * 0.55); ctx.lineTo(s * 0.35, s * 0.55);
    ctx.moveTo(-s * 0.65, -s * 0.18); ctx.lineTo(-s * 0.82, s * 0.22); ctx.lineTo(-s * 0.48, s * 0.22); ctx.closePath();
    ctx.moveTo(s * 0.65, -s * 0.18); ctx.lineTo(s * 0.82, s * 0.22); ctx.lineTo(s * 0.48, s * 0.22); ctx.closePath();
    ctx.stroke();
    anchors.push([0, -s * 0.55], [-s * 0.65, s * 0.22], [s * 0.65, s * 0.22], [0, s * 0.55]);
  } else {
    // Imperial star crest + sacred geometric wings for dipper/gemini/cancer/virgo/aquarius/tiger/tortoise
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
    ctx.moveTo(-s * 0.82, 0); ctx.quadraticCurveTo(-s * 0.42, -s * 0.52, 0, -s * 0.82);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.52, s * 0.82, 0);
    ctx.quadraticCurveTo(s * 0.42, s * 0.52, 0, s * 0.82);
    ctx.quadraticCurveTo(-s * 0.42, s * 0.52, -s * 0.82, 0);
    ctx.stroke();
    anchors.push([0, -s * 0.78], [s * 0.78, 0], [0, s * 0.78], [-s * 0.78, 0], [0, 0]);
  }

  anchors.forEach(([ax, ay], idx) => {
    const pulse = 0.78 + 0.22 * Math.sin(timeSec * 3.2 + idx);
    drawSpStar4(ctx, ax, ay, Math.max(3.5, radius * (idx === 0 ? 0.1 : 0.072)) * pulse, idx % 2 === 0 ? "#ffffff" : c2);
  });
  ctx.restore();
}
