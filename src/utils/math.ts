export interface Point2D {
  x: number;
  y: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * clamp(t, 0, 1);
}

export function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function easeOutQuad(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x);
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) ** 3;
}

export function easeInOutSine(t: number): number {
  const x = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function quadraticBezierPoint(
  p0: Point2D,
  control: Point2D,
  p2: Point2D,
  t: number,
): Point2D {
  const u = clamp(t, 0, 1);
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * control.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * control.y + u * u * p2.y,
  };
}
