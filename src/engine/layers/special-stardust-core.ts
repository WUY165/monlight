import { clamp } from "../../utils/math";
import {
  drawOpticalCross3D,
  makeXmasRng,
  renderStardustSparks,
  spawnStardustSphereSparks,
  stepStardustSparks,
  type SleighSpark,
} from "./studio-xmas-sleigh3d-data";
import { drawStardustPin } from "./studio-xmas-tree3d-data";

export {
  drawOpticalCross3D,
  makeXmasRng,
  renderStardustSparks,
  spawnStardustSphereSparks,
  stepStardustSparks,
  type SleighSpark,
};

export interface PlaygroundStardustMood {
  primary: string;
  secondary: string;
  star: string;
  tones: readonly [string, string, string, string, string];
}

const MOOD_PRESETS: Record<string, PlaygroundStardustMood> = {
  "#fde047": { primary: "#fde047", secondary: "#f97316", star: "#fef08a", tones: ["#fef08a", "#fde047", "#fb923c", "#f472b6", "#ffffff"] },
  "#ef4444": { primary: "#fb7185", secondary: "#fde047", star: "#fef08a", tones: ["#ef4444", "#fb7185", "#fda4af", "#fbbf24", "#ffffff"] },
  "#22d3ee": { primary: "#22d3ee", secondary: "#a855f7", star: "#e0f2fe", tones: ["#22d3ee", "#38bdf8", "#7dd3fc", "#c084fc", "#ffffff"] },
  "#38bdf8": { primary: "#38bdf8", secondary: "#f472b6", star: "#e0f2fe", tones: ["#38bdf8", "#7dd3fc", "#e0f2fe", "#c084fc", "#fde047"] },
  "#f472b6": { primary: "#f472b6", secondary: "#fde047", star: "#fbcfe8", tones: ["#f472b6", "#f9a8d4", "#fbcfe8", "#fde68a", "#7dd3fc"] },
  "#fbcfe8": { primary: "#fbcfe8", secondary: "#f472b6", star: "#fff1f2", tones: ["#fbcfe8", "#f9a8d4", "#f472b6", "#fde68a", "#ffffff"] },
  "#c084fc": { primary: "#c084fc", secondary: "#f59e0b", star: "#f3e8ff", tones: ["#c084fc", "#a855f7", "#e879f9", "#fbbf24", "#7dd3fc"] },
  "#a855f7": { primary: "#a855f7", secondary: "#fde047", star: "#f3e8ff", tones: ["#a855f7", "#c084fc", "#67e8f9", "#fde047", "#ffffff"] },
  "#34d399": { primary: "#34d399", secondary: "#fde047", star: "#a7f3d0", tones: ["#10b981", "#34d399", "#6ee7b7", "#fde68a", "#7dd3fc"] },
  "#f59e0b": { primary: "#fbbf24", secondary: "#c084fc", star: "#fef08a", tones: ["#fbbf24", "#f59e0b", "#fde68a", "#c084fc", "#ffffff"] },
  "#fb7185": { primary: "#fb7185", secondary: "#fb923c", star: "#ffe4e6", tones: ["#fb7185", "#fda4af", "#fdba74", "#fde047", "#ffffff"] },
  "#f97316": { primary: "#fb923c", secondary: "#fde047", star: "#ffedd5", tones: ["#f97316", "#fb923c", "#fde047", "#fca5a5", "#ffffff"] },
};

export function resolvePlaygroundMood(accent: string): PlaygroundStardustMood {
  const key = accent.toLowerCase();
  return MOOD_PRESETS[key] ?? {
    primary: accent,
    secondary: "#fde047",
    star: "#fef08a",
    tones: [accent, "#fde047", "#7dd3fc", "#f9a8d4", "#ffffff"],
  };
}

export interface ShockRing3D {
  x: number; y: number; r: number; maxR: number; life: number; col: string; tilt: number;
}

const DEEP_STARS = (() => {
  const rnd = makeXmasRng(20260404);
  return Array.from({ length: 120 }, (_, i) => ({
    x: rnd(), y: rnd(), z: rnd(), sz: 0.48 + rnd() * 0.9, ph: rnd() * 6.28, ci: i % 5,
  }));
})();

const GARGANTUA_STATIC = (() => {
  const rnd = makeXmasRng(20260999);
  const disk = Array.from({ length: 820 }, (_, i) => ({
    rMul: 1.14 + Math.pow(rnd(), 1.35) * 2.55,
    ang0: rnd() * Math.PI * 2,
    spd: 0.85 + (1 / (0.4 + rnd())) * 0.55,
    yOff: (rnd() - 0.5) * 0.12,
    sz: 0.52 + rnd() * 0.92,
    glint: i % 13 === 0,
    ci: i % 5,
    ph: rnd() * 6.28,
  }));
  const lens = Array.from({ length: 260 }, (_, i) => ({
    ang: (i / 260) * Math.PI * 2, rMul: 1.02 + rnd() * 0.28, sz: 0.55 + rnd() * 0.8, ph: rnd() * 6.28,
  }));
  return { disk, lens };
})();

export function renderDeepStarfield3D(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, mood: PlaygroundStardustMood): void {
  for (const s of DEEP_STARS) {
    const ax = ((s.x * w + Math.sin(t * 0.45 + s.ph) * 14) % w + w) % w;
    const ay = ((s.y * h + Math.cos(t * 0.38 + s.ph) * 10) % h + h) % h;
    const al = (0.16 + 0.32 * s.z) * (0.55 + 0.45 * Math.sin(t * 2.6 + s.ph));
    const col = mood.tones[s.ci]!;
    if (s.sz > 1.18) drawStardustPin(ctx, ax, ay, s.sz * 3.0, col, al * 0.65);
    else { ctx.fillStyle = col; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(ax, ay, s.sz, 0, Math.PI * 2); ctx.fill(); }
  }
}

export function stepShockRings3D(rings: ShockRing3D[], f: number): void {
  for (let i = rings.length - 1; i >= 0; i -= 1) {
    const rg = rings[i]!;
    rg.r += (rg.maxR - rg.r) * 0.11 * f;
    rg.life -= 0.018 * f;
    if (rg.life <= 0) rings.splice(i, 1);
  }
}

export function renderShockRings3D(ctx: CanvasRenderingContext2D, rings: readonly ShockRing3D[], t: number): void {
  for (const rg of rings) {
    for (let k = 0; k < 44; k += 1) {
      const a = (k / 44) * Math.PI * 2 + t * 0.6;
      ctx.fillStyle = k % 3 === 0 ? "#ffffff" : rg.col;
      ctx.globalAlpha = rg.life * 0.78;
      ctx.beginPath();
      ctx.arc(rg.x + Math.cos(a) * rg.r, rg.y + Math.sin(a) * rg.r * rg.tilt, 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function draw3DGargantua(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, rh: number, spin: number, tilt: number, t: number, mood: PlaygroundStardustMood,
): void {
  const fov = 420;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.24);
  for (let pass = 0; pass < 2; pass += 1) {
    if (pass === 1) {
      for (const l of GARGANTUA_STATIC.lens) {
        const a = l.ang + t * 0.8;
        ctx.fillStyle = mood.star; ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4 + l.ph);
        ctx.beginPath(); ctx.arc(Math.cos(a) * rh * l.rMul, Math.sin(a) * rh * l.rMul, l.sz, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#02030a";
      ctx.beginPath(); ctx.arc(0, 0, rh * 0.98, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const g of GARGANTUA_STATIC.disk) {
      const a = g.ang0 + spin * g.spd;
      const sinA = Math.sin(a);
      if ((pass === 0 && sinA > 0) || (pass === 1 && sinA <= 0)) continue;
      const rad = g.rMul * rh; const rx = Math.cos(a) * rad; const rz = sinA * rad;
      const sc = fov / (fov - rz + 120);
      const doppler = 0.55 + 0.45 * Math.cos(a);
      const col = doppler > 0.77 ? "#ffffff" : mood.tones[g.ci]!;
      const al = clamp((1.18 - (g.rMul - 1.14) * 0.3) * (0.48 + doppler * 0.65), 0.14, 0.98);
      const py = (rz * tilt + g.yOff * rh) * sc;
      if (g.glint) drawStardustPin(ctx, rx * sc, py, g.sz * 3.3 * sc, col, al * 0.84);
      else { ctx.fillStyle = col; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(rx * sc, py, g.sz * sc, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.restore();
}
