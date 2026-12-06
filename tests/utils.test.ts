import { describe, expect, it } from "vitest";
import {
  hexToRgb,
  hexToRgba,
  isValidHexColor,
  lerpHexColor,
  normalizeHexColor,
  rgbToHex,
} from "../src/utils/color";
import {
  clamp,
  distance,
  easeInOutSine,
  easeOutCubic,
  easeOutQuad,
  lerp,
  quadraticBezierPoint,
} from "../src/utils/math";

describe("color utilities", () => {
  it("validates and normalizes 3-digit and 6-digit hex colors", () => {
    expect(isValidHexColor("#38BDF8")).toBe(true);
    expect(isValidHexColor("#0af")).toBe(true);
    expect(isValidHexColor("38bdf8")).toBe(false);
    expect(isValidHexColor("#zzzzzz")).toBe(false);
    expect(isValidHexColor(123)).toBe(false);

    expect(normalizeHexColor("#0AF")).toBe("#00aaff");
    expect(normalizeHexColor("invalid", "#123456")).toBe("#123456");
  });

  it("converts between hex, rgb, rgba and interpolates colors", () => {
    expect(hexToRgb("#ff8000")).toEqual({ r: 255, g: 128, b: 0 });
    expect(rgbToHex({ r: 255, g: 128, b: 0 })).toBe("#ff8000");
    expect(hexToRgba("#38bdf8", 0.5)).toBe("rgba(56, 189, 248, 0.5)");
    expect(hexToRgba("#38bdf8", 2)).toBe("rgba(56, 189, 248, 1)");
    expect(lerpHexColor("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(lerpHexColor("#000000", "#ffffff", 0)).toBe("#000000");
    expect(lerpHexColor("#000000", "#ffffff", 1)).toBe("#ffffff");
  });
});

describe("math utilities", () => {
  it("clamps, interpolates, and computes distance safely", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
    expect(clamp(Number.NaN, 2, 10)).toBe(2);

    expect(lerp(10, 20, 0.25)).toBe(12.5);
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("evaluates easing curves and quadratic bezier points", () => {
    expect(easeOutQuad(0)).toBe(0);
    expect(easeOutQuad(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 5);
    expect(easeInOutSine(0.5)).toBeCloseTo(0.5, 5);

    const mid = quadraticBezierPoint(
      { x: 0, y: 0 },
      { x: 50, y: 100 },
      { x: 100, y: 0 },
      0.5,
    );
    expect(mid).toEqual({ x: 50, y: 50 });
  });
});
