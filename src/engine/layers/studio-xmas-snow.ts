import type { XmasSnowLevel } from "../../presets/vault-types";
import { drawXmasSnowflake } from "./studio-xmas-fx";

interface AmbientFlake {
  nx: number;
  ny: number;
  r: number;
  vy: number;
  ph: number;
  crystal: boolean;
}

const COUNTS: readonly [number, number, number, number] = [0, 22, 46, 82];

export class AmbientSnowOverlay {
  private flakes: AmbientFlake[] = [];
  private level: XmasSnowLevel = 0;

  public setLevel(next: XmasSnowLevel): void {
    if (next === this.level) return;
    this.level = next;
    const target = COUNTS[next] ?? 0;
    if (target === 0) {
      this.flakes = [];
      return;
    }
    this.flakes = Array.from({ length: target }, (_, i) => ({
      nx: ((i * 0.6180339887) % 1),
      ny: ((i * 0.3819660113 + 0.17) % 1),
      r: 1.4 + (i % 4) * 0.85,
      vy: 0.022 + (i % 5) * 0.009,
      ph: i * 1.37,
      crystal: i % 5 === 0,
    }));
  }

  public isActive(): boolean {
    return this.level > 0 && this.flakes.length > 0;
  }

  public update(dtMs: number): void {
    if (!this.isActive()) return;
    const dt = dtMs * 0.001;
    for (const f of this.flakes) {
      f.ny += f.vy * dt;
      if (f.ny > 1.03) {
        f.ny = -0.03;
        f.nx = (f.nx + 0.273) % 1;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
    if (!this.isActive()) return;
    ctx.save();
    for (const f of this.flakes) {
      const x = ((f.nx * w + Math.sin(t * 0.9 + f.ph) * 22) % w + w) % w;
      const y = f.ny * h;
      const alpha = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.1 + f.ph));
      ctx.globalAlpha = alpha;
      if (f.crystal) {
        drawXmasSnowflake(ctx, x, y, f.r * 2.2, t * 0.8 + f.ph, "#e0f2fe");
      } else {
        ctx.fillStyle = "#f0f9ff";
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
