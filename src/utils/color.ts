import { clamp, lerp } from "./math";

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const SHORT_HEX_RE = /^#([0-9a-fA-F]{3})$/;
const FULL_HEX_RE = /^#([0-9a-fA-F]{6})$/;

export function isValidHexColor(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }
  const trimmed = value.trim();
  return FULL_HEX_RE.test(trimmed) || SHORT_HEX_RE.test(trimmed);
}

export function normalizeHexColor(value: unknown, fallback = "#ffffff"): string {
  if (typeof value !== "string") {
    return fallback.toLowerCase();
  }
  const trimmed = value.trim();
  if (FULL_HEX_RE.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  const shortMatch = SHORT_HEX_RE.exec(trimmed);
  if (shortMatch?.[1]) {
    const [r, g, b] = shortMatch[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback.toLowerCase();
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHexColor(hex);
  const intVal = Number.parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 0xff,
    g: (intVal >> 8) & 0xff,
    b: intVal & 0xff,
  };
}

export function rgbToHex(rgb: RgbColor): string {
  const r = Math.round(clamp(rgb.r, 0, 255)).toString(16).padStart(2, "0");
  const g = Math.round(clamp(rgb.g, 0, 255)).toString(16).padStart(2, "0");
  const b = Math.round(clamp(rgb.b, 0, 255)).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}

export function lerpRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  const factor = clamp(t, 0, 1);
  return {
    r: lerp(a.r, b.r, factor),
    g: lerp(a.g, b.g, factor),
    b: lerp(a.b, b.b, factor),
  };
}

export function rgbToRgba(rgb: RgbColor, alpha: number): string {
  const r = Math.round(clamp(rgb.r, 0, 255));
  const g = Math.round(clamp(rgb.g, 0, 255));
  const b = Math.round(clamp(rgb.b, 0, 255));
  const safeAlpha = Number(clamp(alpha, 0, 1).toFixed(4));
  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
}

export function hexToRgba(hex: string, alpha: number): string {
  return rgbToRgba(hexToRgb(hex), alpha);
}

export function lerpHexColor(fromHex: string, toHex: string, t: number): string {
  return rgbToHex(lerpRgb(hexToRgb(fromHex), hexToRgb(toHex), t));
}
