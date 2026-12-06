import type { SpecialMotion } from "../../presets/vault-types";
import { clamp } from "../../utils/math";
import type { SpecialEntity, SpecialWorld } from "./special-physics";
import { drawGlowStamp, drawSparkle4 } from "./studio-bloom";
import { safeLinearGrad } from "./studio-cursors-draw-utils";
import { celGrad, safeRoundRect } from "./studio-pets-draw-utils";
import { onDownXmasGlobe3D, onWheelXmasGlobe3D, renderXmasGlobe3D, resetXmasGlobe3D, stepXmasGlobe3D } from "./studio-xmas-dream3d";
import { drawXmasHollySprig, drawXmasSatinBow, drawXmasSnowflake, drawXmasStar5 } from "./studio-xmas-fx-shapes";
import { onDownXmasHoloGift3D, onWheelXmasHoloGift3D, renderXmasHoloGift3D, resetXmasHoloGift3D, stepXmasHoloGift3D } from "./studio-xmas-hologift3d";
import { drawCuteEyes, drawPlushSantaHat, isCharBlinking } from "./studio-xmas-pets-extra";
import { onDownXmasRibbon3D, onUpXmasRibbon3D, onWheelXmasRibbon3D, renderXmasRibbon3D, resetXmasRibbon3D, stepXmasRibbon3D } from "./studio-xmas-ribbon3d";
import { onDownXmasSleigh3D, onWheelXmasSleigh3D, renderXmasSleigh3D, resetXmasSleigh3D, stepXmasSleigh3D } from "./studio-xmas-sleigh3d";
import { onDownXmasTree3D, onWheelXmasTree3D, renderXmasTree3D, resetXmasTree3D, stepXmasTree3D } from "./studio-xmas-tree3d";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

const GIFT_COLORS = ["#dc2626", "#10b981", "#2563eb", "#9333ea", "#e11d48"] as const;
const XMAS_SPECIAL_IDS = new Set([
  "xmas-play-lights", "xmas-play-sleigh", "xmas-play-globe", "xmas-play-ribbon", "xmas-play-hologift", "xmas-play-gifts", "xmas-play-snow",
]);

export function isXmasSpecialId(id: string): boolean {
  return XMAS_SPECIAL_IDS.has(id);
}

function applyGiftStyle(e: SpecialEntity, tierSeed: number): void {
  const isRareGold = tierSeed % 4 === 3;
  e.seedsLeft = tierSeed % 4;
  e.r = isRareGold ? 15.2 : 12.2 + (tierSeed % 3) * 1.8;
  e.color = isRareGold ? "#f59e0b" : GIFT_COLORS[tierSeed % GIFT_COLORS.length]!;
}

function spawnGiftEntity(idx: number, w: number, h: number, fromTop: boolean): SpecialEntity {
  const pad = 42;
  const e: SpecialEntity = {
    x: pad + ((idx * 157 + 31) % Math.max(80, w - pad * 2)),
    y: fromTop ? -20 - (idx % 3) * 18 : pad + ((idx * 91) % Math.max(80, h - pad * 2)),
    vx: 0, vy: 0.042 + (idx % 5) * 0.013, r: 13, color: "#dc2626", connected: false, seedsLeft: 0, phase: idx * 1.17,
  };
  applyGiftStyle(e, idx);
  return e;
}

function popGiftReward(world: SpecialWorld, e: SpecialEntity, sw: number): void {
  if (e.seedsLeft === 3) {
    world.addBurst(e.x, e.y, "#fde047", 14); world.addBurst(e.x, e.y, "#34d399", 8);
    world.addRing(e.x, e.y, "#fde047"); world.addRing(e.x, e.y, "#f472b6"); world.score += 3;
  } else {
    world.addBurst(e.x, e.y, e.color, 10); world.addBurst(e.x, e.y, "#fde047", 6);
    world.addRing(e.x, e.y, "#fde047"); world.score += 1;
  }
  e.y = -24; e.x = 38 + ((e.x + 191 + world.score * 37) % Math.max(80, sw - 76));
  applyGiftStyle(e, e.seedsLeft + 1 + world.score);
}

function spawnSnowflakeEntity(idx: number, w: number, h: number, fromTop: boolean): SpecialEntity {
  return {
    x: 20 + ((idx * 139 + 17) % Math.max(100, w - 40)), y: fromTop ? -12 : 20 + ((idx * 89) % Math.max(80, h - 40)),
    vx: ((idx % 5) - 2) * 0.012, vy: 0.032 + (idx % 4) * 0.012, r: 5.5 + (idx % 4) * 1.9,
    color: idx % 3 === 0 ? "#bae6fd" : "#e0f2fe", connected: false, seedsLeft: 0, phase: idx * 0.93,
  };
}

export function resetXmasGame(world: SpecialWorld, specialId: string, count: number, w: number, h: number): boolean {
  if (!isXmasSpecialId(specialId)) return false;
  const sw = Math.max(240, w); const sh = Math.max(180, h); const safeCnt = Math.round(clamp(count, 1, 20));
  world.entities = [];
  if (specialId === "xmas-play-lights") { resetXmasTree3D(world, sw, sh); return true; }
  if (specialId === "xmas-play-sleigh") { resetXmasSleigh3D(world, sw, sh); return true; }
  if (specialId === "xmas-play-globe") { resetXmasGlobe3D(world, sw, sh); return true; }
  if (specialId === "xmas-play-ribbon") { resetXmasRibbon3D(world, sw, sh); return true; }
  if (specialId === "xmas-play-hologift") { resetXmasHoloGift3D(world, safeCnt, sw, sh); return true; }
  if (specialId === "xmas-play-gifts") {
    for (let i = 0; i < safeCnt; i += 1) world.entities.push(spawnGiftEntity(i, sw, sh, false));
    return true;
  }
  for (let i = 0; i < Math.max(12, Math.min(28, safeCnt * 2)); i += 1) world.entities.push(spawnSnowflakeEntity(i, sw, sh, false));
  return true;
}

export function onDownXmasGame(world: SpecialWorld, x: number, y: number, specialId: string, w: number, h: number, color = "#f472b6"): boolean {
  if (!isXmasSpecialId(specialId)) return false;
  if (specialId === "xmas-play-lights") { onDownXmasTree3D(world, x, y, w, h, color); return true; }
  if (specialId === "xmas-play-sleigh") { onDownXmasSleigh3D(world, x, y, w, h, color); return true; }
  if (specialId === "xmas-play-globe") { onDownXmasGlobe3D(world, x, y, w, h, color); return true; }
  if (specialId === "xmas-play-ribbon") { onDownXmasRibbon3D(world, x, y); return true; }
  if (specialId === "xmas-play-hologift") { onDownXmasHoloGift3D(world, x, y, w, h, color); return true; }
  if (specialId === "xmas-play-gifts") {
    world.addBurst(x, y, "#fde047", 10); world.addRing(x, y, "#ef4444");
    for (const e of world.entities) if (Math.hypot(e.x - x, e.y - y) < 115) popGiftReward(world, e, Math.max(240, w));
    if (world.entities.length < 22) {
      const g = spawnGiftEntity(world.entities.length + world.score, w, h, true);
      g.x = clamp(x + (Math.random() - 0.5) * 90, 36, Math.max(72, w - 36)); g.y = Math.max(12, y - 55);
      world.entities.push(g);
    }
    return true;
  }
  world.addBurst(x, y, "#e0f2fe", 12); world.addRing(x, y, "#38bdf8");
  if (world.entities.filter((e) => e.connected).length >= 10) {
    const oldestIdx = world.entities.findIndex((e) => e.connected);
    if (oldestIdx >= 0) world.entities.splice(oldestIdx, 1);
  }
  const outfit = world.score % 3; world.score += 1;
  world.entities.push({ x, y, vx: 0, vy: 0, r: 0.25, color: "#e0f2fe", connected: true, seedsLeft: outfit, phase: x * 0.05 + y * 0.03 });
  return true;
}

export function onUpXmasGame(world: SpecialWorld, specialId: string, color = "#f472b6"): boolean {
  if (specialId !== "xmas-play-ribbon") return false;
  onUpXmasRibbon3D(world, color);
  return true;
}

export function onWheelXmasGame(world: SpecialWorld, x: number, y: number, deltaY: number, specialId: string, w = 960, h = 540): boolean {
  if (specialId === "xmas-play-lights") { onWheelXmasTree3D(world, deltaY); return true; }
  if (specialId === "xmas-play-sleigh") { onWheelXmasSleigh3D(world, w, h); return true; }
  if (specialId === "xmas-play-globe") { onWheelXmasGlobe3D(world, deltaY); return true; }
  if (specialId === "xmas-play-ribbon") { onWheelXmasRibbon3D(world, deltaY); return true; }
  if (specialId === "xmas-play-hologift") { onWheelXmasHoloGift3D(world, x, y, deltaY); return true; }
  if (specialId !== "xmas-play-snow") return false;
  const sign = deltaY >= 0 ? 1 : -1;
  world.addRing(x, y, "#7dd3fc"); world.addBurst(x, y, "#f0abfc", 6);
  for (const e of world.entities) {
    if (e.connected) continue;
    const dx = e.x - x; const dy = e.y - y; const d = Math.hypot(dx, dy) || 1;
    if (d < 220) { const pull = (1 - d / 220) * 0.14; e.vx += (-dy / d) * pull * sign; e.vy += (dx / d) * pull * sign; }
  }
  return true;
}

export function stepXmasGame(
  world: SpecialWorld, dtMs: number, timeSec: number, specialId: string, maxCount: number,
  motion: SpecialMotion, px: number, py: number, pvx: number, pvy: number, w: number, h: number, accent = "#f472b6",
): boolean {
  if (!isXmasSpecialId(specialId)) return false;
  const sw = Math.max(240, w); const sh = Math.max(180, h); const target = Math.round(clamp(maxCount, 1, 20));
  if (specialId === "xmas-play-lights") { stepXmasTree3D(world, dtMs, timeSec, motion, sw, sh, accent); return true; }
  if (specialId === "xmas-play-sleigh") { stepXmasSleigh3D(world, dtMs, timeSec, motion, px, py, sw, sh, accent); return true; }
  if (specialId === "xmas-play-globe") { stepXmasGlobe3D(world, dtMs, timeSec, motion, pvx, pvy); return true; }
  if (specialId === "xmas-play-ribbon") { stepXmasRibbon3D(world, dtMs, timeSec, motion, px, py, sw, sh, accent); return true; }
  if (specialId === "xmas-play-hologift") { stepXmasHoloGift3D(world, dtMs, timeSec, target, motion, px, py, sw, sh, accent); return true; }
  if (specialId === "xmas-play-gifts") {
    while (world.entities.length < target) world.entities.push(spawnGiftEntity(world.entities.length + world.score, sw, sh, true));
    while (world.entities.length > Math.max(target, 20)) world.entities.pop();
    for (const e of world.entities) {
      if (motion === "dynamic") {
        e.y += e.vy * dtMs; e.x += Math.sin(timeSec * 1.9 + e.phase) * 0.032 * dtMs;
        if (e.y > sh + 26) { e.y = -22; e.x = 36 + ((e.x + 143) % Math.max(80, sw - 72)); }
      }
      if (Math.hypot(px - e.x, py - e.y) < e.r + 28) popGiftReward(world, e, sw);
    }
    return true;
  }
  if (world.entities.filter((e) => !e.connected).length < Math.max(12, Math.min(28, target * 2))) world.entities.push(spawnSnowflakeEntity(world.entities.length, sw, sh, true));
  for (const e of world.entities) {
    if (e.connected) { e.r = Math.min(1, e.r + dtMs * 0.005); continue; }
    const dx = e.x - px; const dy = e.y - py; const d = Math.hypot(dx, dy) || 1;
    if (d < 135) {
      const k = (1 - d / 135) * 0.0045 * dtMs;
      e.vx += (pvx * 0.025 + (-dy / d) * 0.14) * k; e.vy += (pvy * 0.025 + (dx / d) * 0.14) * k;
    }
    if (motion === "dynamic") {
      e.vx *= Math.pow(0.96, dtMs / 16.67); e.vy = e.vy * 0.96 + (0.036 + (e.r % 3) * 0.008) * 0.04;
      e.x += (e.vx + Math.sin(timeSec * 1.4 + e.phase) * 0.02) * dtMs; e.y += e.vy * dtMs;
      if (e.y > sh + 16) { e.y = -12; e.x = 20 + ((e.x + 97) % Math.max(80, sw - 40)); }
      if (e.x < -16) e.x = sw + 12; if (e.x > sw + 16) e.x = -12;
    }
  }
  return true;
}

function drawMiniGiftBox(ctx: CanvasRenderingContext2D, e: SpecialEntity, t: number, sc: number): void {
  const isRare = e.seedsLeft === 3; const s = e.r;
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(t * 2.4 + e.phase) * 0.14); ctx.scale(sc, sc);
  drawGlowStamp(ctx, 0, 0, s * (isRare ? 2.4 : 1.85), isRare ? "#fde047" : e.color, isRare ? 0.52 : 0.32, true);
  const ribCol = isRare ? "#dc2626" : "#fde047";
  ctx.fillStyle = isRare ? safeLinearGrad(ctx, -s, -s, s, s, [[0, "#fffbeb"], [0.45, "#fbbf24"], [1, "#b45309"]], "#f59e0b") : e.color;
  ctx.strokeStyle = "#fef08a"; ctx.lineWidth = isRare ? 1.35 : 1.0;
  ctx.beginPath(); safeRoundRect(ctx, -s, -s * 0.72, s * 2, s * 1.54, 3.0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ribCol; ctx.fillRect(-s * 0.18, -s * 0.72, s * 0.36, s * 1.54); ctx.fillRect(-s, -s * 0.1, s * 2, s * 0.32);
  ctx.fillStyle = isRare ? "#fde047" : e.color;
  ctx.beginPath(); safeRoundRect(ctx, -s * 1.1, -s * 0.94, s * 2.2, s * 0.36, 2.0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ribCol; ctx.fillRect(-s * 0.19, -s * 0.94, s * 0.38, s * 0.36);
  drawXmasSatinBow(ctx, 0, -s * 0.98, s * 0.048, isRare ? "#f43f5e" : "#fef08a", isRare ? "#be123c" : "#f59e0b");
  if (isRare) {
    const a = t * 3.2 + e.phase;
    drawSparkle4(ctx, Math.cos(a) * (s * 1.38), Math.sin(a) * (s * 1.12), 3.6, "#ffffff");
    drawStardustPin(ctx, -Math.cos(a) * (s * 1.3), -Math.sin(a) * (s * 1.05), 5.5, "#fef08a", 0.85);
  }
  ctx.restore();
}

function drawMiniSnowmanEntity(ctx: CanvasRenderingContext2D, e: SpecialEntity, t: number, sc: number): void {
  const outfit = e.seedsLeft % 3;
  ctx.save(); ctx.translate(e.x, e.y + Math.sin(t * 4.8 + e.phase) * 2.0); ctx.scale(sc * e.r, sc * e.r);
  drawGlowStamp(ctx, 0, -2, 23, outfit === 2 ? "#f472b6" : "#38bdf8", 0.34, true);
  ctx.beginPath(); ctx.arc(0, 6.2, 8.8, 0, Math.PI * 2); celGrad(ctx, -4, 0, 5, 13, "#ffffff", "#e0f2fe", "#64748b", 1.1);
  ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-7.5, 3.2); ctx.lineTo(-13.2, -0.5); ctx.moveTo(7.5, 3.2); ctx.lineTo(13.2, -1.2); ctx.stroke();
  ctx.fillStyle = outfit === 1 ? "#10b981" : outfit === 2 ? "#f472b6" : "#ef4444";
  ctx.beginPath(); ctx.arc(-13.5, -0.7, 1.9, 0, Math.PI * 2); ctx.arc(13.5, -1.4, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -5.0, 6.4, 0, Math.PI * 2); celGrad(ctx, -3, -10, 4, 1, "#ffffff", "#e0f2fe", "#64748b", 1.1);
  ctx.fillStyle = outfit === 1 ? "#10b981" : outfit === 2 ? "#fbbf24" : "#ef4444";
  ctx.beginPath(); safeRoundRect(ctx, -6.4, -1.2, 12.8, 3.0, 1.4); ctx.fill();
  drawCuteEyes(ctx, -2.0, 2.4, -6.0, 1.15, isCharBlinking(t, e.phase), "#38bdf8");
  ctx.fillStyle = "rgba(251,113,133,0.45)"; ctx.beginPath(); ctx.arc(-3.6, -4.4, 1.3, 0, Math.PI * 2); ctx.arc(3.8, -4.4, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.moveTo(0.4, -4.8); ctx.lineTo(7.4, -3.8); ctx.lineTo(0.4, -2.9); ctx.closePath(); ctx.fill();
  if (outfit === 0) {
    ctx.fillStyle = "#1e293b"; ctx.fillRect(-7.5, -11.4, 15, 2.2); ctx.fillRect(-4.8, -17.8, 9.6, 6.6);
    ctx.fillStyle = "#ef4444"; ctx.fillRect(-4.8, -13.2, 9.6, 1.8); drawXmasHollySprig(ctx, 3.4, -12.2, 0.52);
  } else if (outfit === 1) {
    drawPlushSantaHat(ctx, 0, -10.4, 0.72, Math.sin(t * 5 + e.phase) * 1.6);
  } else {
    ctx.strokeStyle = "#ec4899"; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(0, -5.2, 7.2, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = "#fbcfe8"; ctx.strokeStyle = "#f472b6"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(-7.0, -5.0, 2.8, 0, Math.PI * 2); ctx.arc(7.0, -5.0, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawXmasStar5(ctx, 0, 5.8, 2.4, "#fbbf24");
  }
  ctx.restore();
}

export function renderXmasGame(
  ctx: CanvasRenderingContext2D, world: SpecialWorld, specialId: string, timeSec: number,
  px: number, py: number, w: number, h: number, accent: string, elemScale = 1,
): boolean {
  if (!isXmasSpecialId(specialId)) return false;
  const sc = clamp(elemScale, 0.5, 2.0);
  if (specialId === "xmas-play-lights") { renderXmasTree3D(ctx, world, timeSec, w, h, accent, sc); return true; }
  if (specialId === "xmas-play-sleigh") { renderXmasSleigh3D(ctx, world, timeSec, w, h, accent, sc); return true; }
  if (specialId === "xmas-play-globe") { renderXmasGlobe3D(ctx, world, timeSec, px, py, w, h, accent, sc); return true; }
  if (specialId === "xmas-play-ribbon") { renderXmasRibbon3D(ctx, world, timeSec, px, py, w, h, accent, sc); return true; }
  if (specialId === "xmas-play-hologift") { renderXmasHoloGift3D(ctx, world, timeSec, px, py, w, h, accent, sc); return true; }

  for (const sp of world.subParticles) {
    if (sp.kind !== "ring") continue;
    ctx.save(); ctx.globalAlpha = Math.max(0, sp.life); ctx.strokeStyle = sp.color; ctx.lineWidth = 2.0 * sp.life + 0.5;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, (1 - sp.life) * 34 + 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  for (const b of world.bursts) {
    ctx.save(); ctx.globalAlpha = Math.max(0, b.life);
    drawXmasStar5(ctx, b.x, b.y, 4.2 * b.life + 1.2, b.color); ctx.restore();
  }
  if (specialId === "xmas-play-gifts") {
    for (const e of world.entities) drawMiniGiftBox(ctx, e, timeSec, sc);
    drawGlowStamp(ctx, px, py, 24 * sc, accent, 0.45, true);
    ctx.save(); ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(px, py, 14.5 * sc, 0, Math.PI * 2); ctx.stroke();
    drawSparkle4(ctx, px + Math.cos(timeSec * 4) * 14.5 * sc, py + Math.sin(timeSec * 4) * 14.5 * sc, 3.6 * sc, "#ffffff");
    drawSparkle4(ctx, px, py, 7.2 * sc, "#fef08a"); ctx.restore();
    return true;
  }
  for (const e of world.entities) {
    if (e.connected) drawMiniSnowmanEntity(ctx, e, timeSec, sc);
    else drawXmasSnowflake(ctx, e.x, e.y, e.r * sc, timeSec * 1.1 + e.phase, e.color);
  }
  drawGlowStamp(ctx, px, py, 18 * sc, "#38bdf8", 0.45, true);
  drawXmasSnowflake(ctx, px, py, 10 * sc, timeSec * 1.6, "#ffffff");
  return true;
}
