import type { StudioRecipeExtension } from "../../presets/vault-types";
import type { DirtyRect } from "./base-layer";
import type { PetRunnerState } from "./studio-pet-state";
import type { TrailSample } from "./studio-trails";

export function computeCompanionOffset(
  studio: StudioRecipeExtension | null,
  showSystemArrow: boolean,
  staticNativeActive: boolean,
  scale: number,
): { x: number; y: number; hideStaticSprite: boolean } {
  if (!studio || studio.mode === "special") return { x: 0, y: 0, hideStaticSprite: false };
  if (studio.mode === "static" && staticNativeActive) return { x: 0, y: 0, hideStaticSprite: true };
  if (!showSystemArrow) return { x: 0, y: 0, hideStaticSprite: false };
  if (studio.mode === "pet") return { x: Math.round(18 * scale), y: Math.round(18 * scale), hideStaticSprite: false };
  return { x: 0, y: 0, hideStaticSprite: false };
}

export function computeStudioDirtyRect(
  studio: StudioRecipeExtension | null,
  hasPosition: boolean,
  px: number,
  py: number,
  offX: number,
  offY: number,
  scale: number,
  trailPts: readonly TrailSample[],
  petState: PetRunnerState,
  waterActive: boolean,
  hitInfo: { active: boolean; x: number; y: number },
): DirtyRect | null {
  if (!studio || studio.mode === "special" || waterActive) return null;
  if (!hasPosition || px < -1000 || py < -1000) return { x: 0, y: 0, w: 0, h: 0 };

  let minX = Math.min(px, px + offX);
  let minY = Math.min(py, py + offY);
  let maxX = Math.max(px, px + offX);
  let maxY = Math.max(py, py + offY);

  for (const pt of trailPts) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  if (studio.mode === "pet") {
    minX = Math.min(minX, petState.renderX);
    maxX = Math.max(maxX, petState.renderX);
    minY = Math.min(minY, petState.renderY);
    maxY = Math.max(maxY, petState.renderY);
    for (const d of petState.fx) {
      if (d.x < minX) minX = d.x;
      if (d.x > maxX) maxX = d.x;
      if (d.y < minY) minY = d.y;
      if (d.y > maxY) maxY = d.y;
    }
  }

  const headMul = Math.max(1, scale * (studio.headScale ?? studio.petScale ?? 1), scale * (studio.trailScale ?? 1));
  const pad = Math.round(96 * headMul);
  if (hitInfo.active) {
    const hitPad = Math.round(136 * Math.max(1, scale * (studio.hitScale ?? 1)));
    minX = Math.min(minX, hitInfo.x - hitPad);
    maxX = Math.max(maxX, hitInfo.x + hitPad);
    minY = Math.min(minY, hitInfo.y - hitPad);
    maxY = Math.max(maxY, hitInfo.y + hitPad);
  }
  return {
    x: Math.floor(minX - pad),
    y: Math.floor(minY - pad),
    w: Math.ceil(maxX - minX + pad * 2),
    h: Math.ceil(maxY - minY + pad * 2),
  };
}
