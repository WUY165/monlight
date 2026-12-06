interface WakeChevron {
  x: number;
  y: number;
  ang: number;
  sideCurl: number;
  life: number;
  spd: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  star: boolean;
  life: number;
}

/**
 * Playful anime cel-shaded surf wake with V-wave chevrons, small wave curls,
 * bouncing water droplets, and click splash bursts.
 */
export class AnimeSurfWake {
  private wakes: WakeChevron[] = [];
  private drops: SplashDrop[] = [];
  private smoothAng = 0;
  private spawnCooldownMs = 0;
  private curlFlip = 1;

  public isIdle(): boolean {
    return this.wakes.length === 0 && this.drops.length === 0;
  }

  public reset(): void {
    this.wakes = [];
    this.drops = [];
    this.spawnCooldownMs = 0;
  }

  public onMove(x: number, y: number, vx: number, vy: number, speed: number): void {
    if (speed < 1.2) return;
    const target = Math.atan2(vy, vx);
    const diff = Math.atan2(Math.sin(target - this.smoothAng), Math.cos(target - this.smoothAng));
    this.smoothAng += diff * 0.35;

    if (this.spawnCooldownMs > 0) return;
    this.spawnCooldownMs = 34;
    this.curlFlip *= -1;
    this.wakes.push({ x, y, ang: this.smoothAng, sideCurl: this.curlFlip, life: 1, spd: Math.min(2.2, 0.7 + speed * 0.04) });
    if (this.wakes.length > 26) this.wakes.shift();

    const dropCount = speed > 14 ? 2 : 1;
    for (let i = 0; i < dropCount; i += 1) {
      const a = this.smoothAng + Math.PI + (Math.random() - 0.5) * 1.9;
      const sp = 0.045 + Math.random() * 0.07 + Math.min(0.08, speed * 0.0025);
      this.drops.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.02,
        r: 2.0 + Math.random() * 1.8,
        star: Math.random() < 0.32,
        life: 1,
      });
    }
    if (this.drops.length > 52) this.drops.splice(0, this.drops.length - 52);
  }

  public onSplash(x: number, y: number): void {
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.3;
      const sp = 0.07 + Math.random() * 0.06;
      this.drops.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.04,
        r: 2.4 + Math.random() * 1.6,
        star: i % 2 === 0,
        life: 1,
      });
    }
    if (this.drops.length > 52) this.drops.splice(0, this.drops.length - 52);
  }

  public update(dtMs: number): void {
    if (this.spawnCooldownMs > 0) this.spawnCooldownMs = Math.max(0, this.spawnCooldownMs - dtMs);
    for (let i = this.wakes.length - 1; i >= 0; i -= 1) {
      const w = this.wakes[i]!;
      w.life -= dtMs * 0.00145;
      if (w.life <= 0) this.wakes.splice(i, 1);
    }
    for (let i = this.drops.length - 1; i >= 0; i -= 1) {
      const d = this.drops[i]!;
      d.life -= dtMs * 0.0016;
      if (d.life <= 0) {
        this.drops.splice(i, 1);
        continue;
      }
      d.x += d.vx * dtMs;
      d.y += d.vy * dtMs;
      d.vy += 0.00014 * dtMs;
    }
  }

  public render(ctx: CanvasRenderingContext2D, accentHex: string): void {
    if (this.isIdle()) return;
    for (const w of this.wakes) {
      const age = 1 - w.life;
      const fade = Math.pow(Math.max(0, w.life), 1.15);
      const sp = (6 + age * 26) * w.spd;
      const bk = (6 + age * 18) * w.spd;
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.ang);
      ctx.lineCap = "round";

      // Cel-shaded V-wake arms (aqua outer + crisp white inner crest)
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = fade * 0.68;
      ctx.lineWidth = 3.0 * w.life + 0.8;
      ctx.beginPath();
      ctx.moveTo(-3, -2.5);
      ctx.quadraticCurveTo(-bk * 0.6, -sp * 0.65, -bk * 1.25, -sp);
      ctx.moveTo(-3, 2.5);
      ctx.quadraticCurveTo(-bk * 0.6, sp * 0.65, -bk * 1.25, sp);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = fade * 0.88;
      ctx.lineWidth = 1.4 * w.life + 0.4;
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.quadraticCurveTo(-bk * 0.55, -sp * 0.58, -bk * 1.1, -sp * 0.86);
      ctx.moveTo(-4, 2);
      ctx.quadraticCurveTo(-bk * 0.55, sp * 0.58, -bk * 1.1, sp * 0.86);
      ctx.stroke();

      // Cute curling anime wavelet tip alternating left/right
      const cy = w.sideCurl * (sp * 0.72);
      ctx.strokeStyle = "#e0f2fe";
      ctx.globalAlpha = fade * 0.85;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-bk * 0.9, cy, 2.6 * w.life + 1, 0, Math.PI * 1.35);
      ctx.stroke();
      ctx.restore();
    }

    for (const d of this.drops) {
      const fade = Math.max(0, d.life);
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.globalAlpha = fade;
      if (d.star) {
        const sr = d.r * 1.45 * fade + 1.4;
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(0, -sr);
        ctx.quadraticCurveTo(0, 0, sr, 0);
        ctx.quadraticCurveTo(0, 0, 0, sr);
        ctx.quadraticCurveTo(0, 0, -sr, 0);
        ctx.quadraticCurveTo(0, 0, 0, -sr);
        ctx.fill();
      } else {
        ctx.fillStyle = "#e0f2fe";
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, d.r * fade + 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
