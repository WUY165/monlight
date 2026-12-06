export interface Tree3DMood {
  body: readonly [string, string, string, string, string];
  helix: readonly [string, string, string];
  floor: readonly [string, string, string, string];
  bf: readonly [string, string, string, string];
  fw: readonly [string, string, string, string, string];
  star: string;
}

export const XMAS_TREE3D_MOODS: readonly Tree3DMood[] = [
  {
    body: ["#f472b6", "#f9a8d4", "#fbcfe8", "#fda4af", "#fde68a"],
    helix: ["#ffffff", "#fef3c7", "#fbcfe8"],
    floor: ["#fbcfe8", "#fde68a", "#e879f9", "#ffffff"],
    bf: ["#fffbeb", "#fbcfe8", "#fde68a", "#67e8f9"],
    fw: ["#fef08a", "#f472b6", "#fbcfe8", "#c084fc", "#7dd3fc"],
    star: "#fef08a",
  },
  {
    body: ["#10b981", "#34d399", "#6ee7b7", "#fde68a", "#fbbf24"],
    helix: ["#ffffff", "#fef08a", "#fbbf24"],
    floor: ["#fde68a", "#bae6fd", "#6ee7b7", "#ffffff"],
    bf: ["#fef08a", "#67e8f9", "#fbcfe8", "#6ee7b7"],
    fw: ["#fef08a", "#34d399", "#38bdf8", "#f43f5e", "#fde68a"],
    star: "#fde047",
  },
  {
    body: ["#0ea5e9", "#38bdf8", "#7dd3fc", "#c084fc", "#e0f2fe"],
    helix: ["#ffffff", "#e0f2fe", "#f0abfc"],
    floor: ["#7dd3fc", "#e0f2fe", "#c084fc", "#ffffff"],
    bf: ["#e0f2fe", "#7dd3fc", "#f0abfc", "#fef08a"],
    fw: ["#7dd3fc", "#e0f2fe", "#f0abfc", "#fde047", "#34d399"],
    star: "#7dd3fc",
  },
  {
    body: ["#dc2626", "#ef4444", "#fb7185", "#fbbf24", "#fde68a"],
    helix: ["#ffffff", "#fef08a", "#fbbf24"],
    floor: ["#fde047", "#fca5a5", "#fdba74", "#ffffff"],
    bf: ["#fef08a", "#fca5a5", "#fbbf24", "#ffffff"],
    fw: ["#fde047", "#ef4444", "#fb923c", "#fef08a", "#f472b6"],
    star: "#fbbf24",
  },
];

export function resolveTree3DMood(accent: string): Tree3DMood {
  const low = accent.toLowerCase();
  if (low === "#10b981") return XMAS_TREE3D_MOODS[1]!;
  if (low === "#38bdf8") return XMAS_TREE3D_MOODS[2]!;
  if (low === "#dc2626" || low === "#ef4444") return XMAS_TREE3D_MOODS[3]!;
  return XMAS_TREE3D_MOODS[0]!;
}

export interface Tree3DParticle {
  kind: "tree" | "helix" | "floor" | "crown";
  u: number;
  r: number;
  ang: number;
  dx: number;
  dy: number;
  ci: number;
  sz: number;
  glow: boolean;
  ph: number;
  twSpd: number;
  sx0: number;
  sy0: number;
  sz0: number;
}

export interface ButterflyGrain {
  x: number;
  y: number;
  sz: number;
  rim: boolean;
  glint: boolean;
  ph: number;
}

export interface ButterflySpec {
  u0: number;
  ang0: number;
  spd: number;
  rMul: number;
  sc: number;
  ci: number;
}

export interface SnowGrain3D {
  x: number;
  y: number;
  rising: boolean;
  z: number;
  vy: number;
  sz: number;
  ph: number;
  ci: number;
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function tree3DRadius(u: number): number {
  const cone = Math.pow(1 - u, 1.08);
  const tier = (u * 6.5) % 1;
  return cone * (0.84 + 0.24 * Math.pow(1 - tier, 1.6));
}

function buildParticles(): Tree3DParticle[] {
  const rnd = makeRng(20262512);
  const out: Tree3DParticle[] = [];
  for (let i = 0; i < 1850; i += 1) {
    const u = 1 - Math.sqrt(rnd());
    const onShell = rnd() < 0.72;
    const arm = i % 5;
    const baseTheta = u * Math.PI * 11.0 + (arm * Math.PI * 2) / 5;
    const jitterAng = (rnd() - 0.5) * (onShell ? 0.52 : Math.PI * 2);
    const r = tree3DRadius(u) * (onShell ? 0.86 + rnd() * 0.16 : 0.18 + Math.sqrt(rnd()) * 0.72);
    const isSparkle = onShell && rnd() < 0.11;
    out.push({
      kind: "tree", u, r, ang: baseTheta + jitterAng, dx: 0, dy: 0, ci: Math.floor(rnd() * 5),
      sz: isSparkle ? 1.45 + rnd() * 1.1 : 0.55 + rnd() * 0.92,
      glow: isSparkle, ph: rnd() * 6.28, twSpd: 2.2 + rnd() * 4.5,
      sx0: (rnd() - 0.5) * 2.6, sy0: (rnd() - 0.5) * 2.2, sz0: (rnd() - 0.5) * 2.4,
    });
  }
  for (let strand = 0; strand < 2; strand += 1) {
    for (let i = 0; i < 330; i += 1) {
      const u = i / 329;
      out.push({
        kind: "helix", u: u + (rnd() - 0.5) * 0.015, r: tree3DRadius(u) * (1.03 + (rnd() - 0.5) * 0.08) + 0.018,
        ang: u * Math.PI * 12.5 + strand * Math.PI + (rnd() - 0.5) * 0.24, dx: 0, dy: 0,
        ci: i % 3, sz: (strand === 0 ? 0.9 : 0.68) + rnd() * 1.0,
        glow: i % 7 === 0, ph: i * 0.18 + strand * 2, twSpd: 3.5 + rnd() * 3.5,
        sx0: (rnd() - 0.5) * 2.8, sy0: (rnd() - 0.5) * 2.2, sz0: (rnd() - 0.5) * 2.6,
      });
    }
  }
  for (let i = 0; i < 640; i += 1) {
    const arm = i % 4;
    const d = Math.pow(rnd(), 0.72);
    out.push({
      kind: "floor", u: -0.015 + (rnd() - 0.5) * 0.02, r: 0.15 + d * 1.48,
      ang: (arm * Math.PI * 2) / 4 + d * 4.4 + (rnd() - 0.5) * (0.45 + d * 0.45), dx: 0, dy: 0,
      ci: i % 4, sz: 0.5 + (1 - d * 0.45) * rnd() * 1.15,
      glow: i % 15 === 0, ph: rnd() * 6.28, twSpd: 2.0 + rnd() * 3.5,
      sx0: (rnd() - 0.5) * 2.8, sy0: 0.6 + rnd() * 0.8, sz0: (rnd() - 0.5) * 2.5,
    });
  }
  for (let i = 0; i < 95; i += 1) {
    const spike = i % 5;
    const dist = Math.pow(rnd(), 1.35);
    const a = -Math.PI / 2 + (spike * Math.PI * 2) / 5 + (rnd() - 0.5) * (0.28 * (1 - dist * 0.6));
    out.push({
      kind: "crown", u: 1.02, r: 0, ang: rnd() * 6.28, dx: Math.cos(a) * dist, dy: Math.sin(a) * dist,
      ci: 0, sz: (1 - dist * 0.55) * (0.95 + rnd() * 1.15), glow: dist < 0.32 || i % 5 === 0,
      ph: rnd() * 6.28, twSpd: 4.5 + rnd() * 4,
      sx0: (rnd() - 0.5) * 2.2, sy0: -1.1 - rnd() * 0.6, sz0: (rnd() - 0.5) * 1.8,
    });
  }
  return out;
}

function buildButterflyGrains(): ButterflyGrain[] {
  const out: ButterflyGrain[] = [];
  const uBez = (t: number): [number, number] => {
    const m = 1 - t;
    return [3 * m * m * t * 10 + 3 * m * t * t * 26 + t * t * t * 20, m * m * m * -1 + 3 * m * m * t * -22 + 3 * m * t * t * -15 + t * t * t];
  };
  const lBez = (t: number): [number, number] => {
    const m = 1 - t;
    return [m * m * m * 18 + 3 * m * m * t * 20 + 3 * m * t * t * 10, m * m * m * 2 + 3 * m * m * t * 13 + 3 * m * t * t * 19 + t * t * t * 6];
  };
  for (let i = 0; i <= 24; i += 1) {
    const [x, y] = uBez(i / 24);
    out.push({ x, y, sz: 0.95, rim: true, glint: i % 6 === 0, ph: i * 0.35 });
    if (i > 2 && i < 22 && i % 2 === 0) {
      out.push({ x: x * 0.7, y: y * 0.7, sz: 0.72, rim: false, glint: false, ph: i * 0.6 });
      out.push({ x: x * 0.42, y: y * 0.44, sz: 0.62, rim: false, glint: false, ph: i * 0.9 });
    }
  }
  for (let i = 0; i <= 16; i += 1) {
    const [x, y] = lBez(i / 16);
    out.push({ x, y, sz: 0.9, rim: true, glint: i % 6 === 0, ph: i * 0.4 + 2 });
    if (i > 1 && i < 14 && i % 2 === 0) out.push({ x: x * 0.6, y: y * 0.62, sz: 0.68, rim: false, glint: false, ph: i * 0.8 + 1 });
  }
  return out;
}

export const TREE3D_PARTICLES: readonly Tree3DParticle[] = buildParticles();
export const TREE3D_BF_PTS: readonly ButterflyGrain[] = buildButterflyGrains();
export const TREE3D_BUTTERFLIES: readonly ButterflySpec[] = [
  { u0: 0.22, ang0: 0.25, spd: 0.38, rMul: 1.36, sc: 1.15, ci: 0 },
  { u0: 0.44, ang0: 2.05, spd: 0.42, rMul: 1.28, sc: 1.05, ci: 1 },
  { u0: 0.66, ang0: 3.75, spd: 0.35, rMul: 1.44, sc: 1.10, ci: 2 },
  { u0: 0.33, ang0: 5.05, spd: 0.46, rMul: 1.50, sc: 0.95, ci: 3 },
  { u0: 0.78, ang0: 1.25, spd: 0.39, rMul: 1.54, sc: 1.02, ci: 0 },
  { u0: 0.54, ang0: 4.45, spd: 0.33, rMul: 1.24, sc: 1.12, ci: 1 },
];

const snowRnd = makeRng(20261224);
export const TREE3D_SNOW: readonly SnowGrain3D[] = Array.from({ length: 130 }, (_, i) => ({
  x: snowRnd(), y: snowRnd(), rising: i % 4 === 0, z: snowRnd(),
  vy: 0.04 + snowRnd() * 0.1, sz: 0.55 + snowRnd() * 1.15, ph: snowRnd() * 6.28, ci: i % 4,
}));

const spriteCache = new Map<string, HTMLCanvasElement>();
export function getStardustSprite(hex: string): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const hit = spriteCache.get(hex);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 48; c.height = 48;
  const g = c.getContext("2d");
  if (!g) return null;
  const rg = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  rg.addColorStop(0.0, "#ffffff");
  rg.addColorStop(0.09, "#ffffff");
  rg.addColorStop(0.2, hex);
  rg.addColorStop(0.46, `${hex}34`);
  rg.addColorStop(1.0, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, 48, 48);
  spriteCache.set(hex, c);
  return c;
}

export function drawStardustPin(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, alpha: number): void {
  const sp = getStardustSprite(col);
  if (sp && typeof ctx.drawImage === "function") {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = col;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.8, r * 0.28), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawStardustButterfly(
  ctx: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number,
  col1: string, col2: string, ph: number, dir: number, alpha: number,
): void {
  const flap = 0.3 + 0.7 * Math.abs(Math.sin(t * 9.5 + ph));
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.6 + ph) * 0.16 + dir * 0.12);
  ctx.save(); ctx.globalAlpha = alpha * 0.14; ctx.fillStyle = col1;
  for (const s of [-1, 1] as const) {
    ctx.save(); ctx.scale(s * flap * sc, sc);
    ctx.beginPath();
    ctx.moveTo(0, -1); ctx.bezierCurveTo(10, -22, 26, -15, 20, 1);
    ctx.bezierCurveTo(20, 13, 10, 19, 0, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  for (const s of [-1, 1] as const) {
    for (let i = 0; i < TREE3D_BF_PTS.length; i += 1) {
      const g = TREE3D_BF_PTS[i]!;
      const px = s * g.x * flap * sc;
      const py = g.y * sc;
      const tw = 0.65 + 0.35 * Math.sin(t * 7 + g.ph + ph);
      const col = g.rim ? (i % 3 === 0 ? "#ffffff" : col1) : col2;
      if (g.glint) drawStardustPin(ctx, px, py, 3.8 * sc, col, alpha * tw * 0.85);
      else { ctx.fillStyle = col; ctx.globalAlpha = alpha * tw * 0.94; ctx.beginPath(); ctx.arc(px, py, g.sz * sc, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.fillStyle = "#ffffff"; ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.ellipse(0, sc, 1.1 * sc, 4.6 * sc, 0, 0, Math.PI * 2); ctx.fill();
  drawStardustPin(ctx, 0, 0, 8.5 * sc, col1, alpha * 0.55);
  ctx.restore();
}
