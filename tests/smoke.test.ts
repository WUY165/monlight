import { describe, expect, it } from "vitest";
import { resolveViewMode } from "../src/main";

describe("Monlight M1 smoke checks", () => {
  it("resolves explicit view query parameters", () => {
    expect(resolveViewMode("?view=overlay")).toBe("overlay");
    expect(resolveViewMode("?view=composer")).toBe("composer");
    expect(resolveViewMode("?view=sandbox")).toBe("sandbox");
  });

  it("falls back to sandbox view for missing or unknown view values", () => {
    expect(resolveViewMode("")).toBe("sandbox");
    expect(resolveViewMode("?view=unknown")).toBe("sandbox");
  });
});
