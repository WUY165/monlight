export type PointerButton = "left" | "right" | "middle";

export type PointerEventKind = "move" | "down" | "up" | "wheel" | "leave";

export interface PointerInputEvent {
  kind: PointerEventKind;
  x: number;
  y: number;
  timestampMs: number;
  button?: PointerButton;
  deltaY?: number;
  onDesktop?: boolean;
}

export interface VirtualDesktopBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  scaleFactor: number;
}

export type PauseReason = "none" | "user" | "fullscreen";

export interface AppStateEvent {
  paused: boolean;
  reason: PauseReason;
  activeRecipeId: string;
}

export type MonlightErrorCode =
  | "MON_1001_INVALID_RECIPE"
  | "MON_1002_INVALID_SETTINGS"
  | "MON_1003_RECIPE_NOT_FOUND"
  | "MON_1004_BUILTIN_READONLY"
  | "MON_2001_STORAGE_READ_FAILED"
  | "MON_2002_STORAGE_WRITE_FAILED"
  | "MON_2003_PATH_OUT_OF_BOUNDS"
  | "MON_3001_HOOK_INIT_FAILED"
  | "MON_3002_OVERLAY_STYLE_FAILED"
  | "MON_3003_HOTKEY_REGISTER_FAILED"
  | "MON_3004_AUTOSTART_FAILED";

export interface AppErrorPayload {
  code: MonlightErrorCode;
  message: string;
  details?: string;
}
