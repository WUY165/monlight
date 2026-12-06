import type { PointerInputEvent, VirtualDesktopBounds } from "../types/events";

/**
 * Resolves the authoritative CSS viewport size for the Tauri overlay.
 *
 * CSS pixels per physical pixel come from the WebView's own `devicePixelRatio`, NOT the
 * native window scale factor: WebView2 may render the overlay at DPR 1 even on a 200%
 * display. Guards against WebView2's asynchronous initial `800x600` viewport by falling
 * back to `bounds / dpr` until the real size arrives (a later `resize` re-applies it).
 */
export function resolveOverlayViewportSize(
  bounds: VirtualDesktopBounds,
  winInnerWidth: number,
  winInnerHeight: number,
  devicePixelRatio: number,
): { width: number; height: number } {
  const dpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0
    ? devicePixelRatio
    : Math.max(0.5, bounds.scaleFactor || 1);
  const expectedW = Math.max(1, Math.round(bounds.width / dpr));
  const expectedH = Math.max(1, Math.round(bounds.height / dpr));
  const useWinW = winInnerWidth > 0 && Math.abs(winInnerWidth - expectedW) <= 4;
  const useWinH = winInnerHeight > 0 && Math.abs(winInnerHeight - expectedH) <= 4;
  return {
    width: useWinW ? winInnerWidth : expectedW,
    height: useWinH ? winInnerHeight : expectedH,
  };
}

/** Rust sends coordinates relative to the overlay, divided by its native scale factor. */
export function mapPointerToViewport(
  event: PointerInputEvent,
  bounds: VirtualDesktopBounds,
  viewportWidth: number,
  viewportHeight: number,
): PointerInputEvent {
  const scale = Math.max(0.5, bounds.scaleFactor || 1);
  const width = viewportWidth > 0 ? viewportWidth : bounds.width / scale;
  const height = viewportHeight > 0 ? viewportHeight : bounds.height / scale;
  return {
    ...event,
    x: (event.x * scale * width) / Math.max(1, bounds.width),
    y: (event.y * scale * height) / Math.max(1, bounds.height),
  };
}
