import { BUILTIN_RECIPES, getBuiltinRecipeById, getDefaultBuiltinRecipe } from "../presets/vault-bundles";
import type { AppErrorPayload, AppStateEvent, PointerInputEvent, VirtualDesktopBounds } from "../types/events";
import { isBuiltinRecipeId, type EffectRecipe } from "../types/recipe";
import { DEFAULT_APP_SETTINGS, type AppLanguage, type AppSettings } from "../types/settings";
import { isValidRecipeId, normalizeRecipe, validateRecipe, validateSettings } from "../utils/validator";

export type Unsubscribe = () => void;

function assertValidSettingsPayload(s: AppSettings): void {
  if (s.schemaVersion !== 1 || typeof s.toggleHotkey !== "string" || !s.toggleHotkey.trim() || !isValidRecipeId(s.activeRecipeId)) {
    throw appErr("MON_1002_INVALID_SETTINGS", "Invalid settings payload.");
  }
}

export interface PlatformBridge {
  readonly isTauri: boolean;
  onPointerEvent(cb: (event: PointerInputEvent) => void): Unsubscribe;
  onStateChanged(cb: (state: AppStateEvent) => void): Unsubscribe;
  onRecipeUpdated(cb: (recipe: EffectRecipe) => void): Unsubscribe;
  onDisplayBoundsChanged(cb: (bounds: VirtualDesktopBounds) => void): Unsubscribe;
  getAppState(): Promise<AppStateEvent>;
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<AppSettings>;
  listRecipes(): Promise<EffectRecipe[]>;
  saveRecipe(recipe: EffectRecipe): Promise<EffectRecipe>;
  deleteRecipe(id: string): Promise<void>;
  setActiveRecipe(id: string): Promise<string>;
  previewRecipe(recipe: EffectRecipe | null): Promise<void>;
  togglePause(): Promise<AppStateEvent>;
  openComposer(): Promise<void>;
  closeComposer(): Promise<void>;
  notifyOverlayReady(): Promise<VirtualDesktopBounds | null>;
  setWindowAppearance?(isLight: boolean): Promise<void>;
  getSystemCursorSize?(): Promise<number>;
  applyCustomStaticCursor?(width: number, height: number, hotspotX: number, hotspotY: number, rgba: number[]): Promise<void>;
  openExternalUrl?(url: string): Promise<void>;
}

interface TauriGlobal {
  core: { invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> };
  event: { listen<T>(event: string, cb: (ev: { payload: T }) => void): Promise<Unsubscribe> };
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const SETTINGS_KEY = "monlight:settings:v1";
const RECIPES_KEY = "monlight:recipes:v1";

function appErr(code: AppErrorPayload["code"], message: string): AppErrorPayload {
  return { code, message };
}

function getTauriGlobal(): TauriGlobal | null {
  if (typeof window === "undefined") return null;
  const tauri = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__;
  return typeof tauri?.core?.invoke === "function" && typeof tauri?.event?.listen === "function"
    ? tauri
    : null;
}

export class TauriPlatformBridge implements PlatformBridge {
  public readonly isTauri = true;
  constructor(private readonly tauri: TauriGlobal) {}

  public onPointerEvent(cb: (e: PointerInputEvent) => void): Unsubscribe { return this.sub("pointer://event", cb); }
  public onStateChanged(cb: (s: AppStateEvent) => void): Unsubscribe { return this.sub("app://state-changed", cb); }
  public onRecipeUpdated(cb: (r: EffectRecipe) => void): Unsubscribe { return this.sub<EffectRecipe>("recipe://updated", (r) => cb(normalizeRecipe(r))); }
  public onDisplayBoundsChanged(cb: (b: VirtualDesktopBounds) => void): Unsubscribe { return this.sub("display://bounds-changed", cb); }
  public getAppState(): Promise<AppStateEvent> { return this.tauri.core.invoke("get_app_state"); }
  public getSettings(): Promise<AppSettings> { return this.tauri.core.invoke("get_settings").then((s) => validateSettings(s)); }
  public saveSettings(settings: AppSettings): Promise<AppSettings> {
    try { assertValidSettingsPayload(settings); } catch (e) { return Promise.reject(e); }
    return this.tauri.core.invoke("save_settings", { settings: validateSettings(settings) }).then((s) => validateSettings(s));
  }
  public async listRecipes(): Promise<EffectRecipe[]> {
    const custom = await this.tauri.core.invoke<EffectRecipe[]>("list_recipes");
    const normalized = Array.isArray(custom) ? custom.map((r) => ({ ...normalizeRecipe(r), builtin: false })) : [];
    return [...BUILTIN_RECIPES, ...normalized];
  }
  public saveRecipe(recipe: EffectRecipe): Promise<EffectRecipe> {
    if (isBuiltinRecipeId(recipe.id)) {
      return Promise.reject(appErr("MON_1004_BUILTIN_READONLY", "Cannot overwrite a built-in preset."));
    }
    const check = validateRecipe({ ...recipe, builtin: false });
    if (!check.ok) return Promise.reject(appErr("MON_1001_INVALID_RECIPE", check.errors.join("; ")));
    return this.tauri.core
      .invoke<EffectRecipe>("save_recipe", { recipe: { ...check.data, builtin: false } })
      .then((r) => ({ ...normalizeRecipe(r), builtin: false }));
  }
  public deleteRecipe(id: string): Promise<void> { return this.tauri.core.invoke("delete_recipe", { id }); }
  public setActiveRecipe(id: string): Promise<string> { return this.tauri.core.invoke("set_active_recipe", { id }); }
  public previewRecipe(recipe: EffectRecipe | null): Promise<void> {
    if (recipe === null) return this.tauri.core.invoke("preview_recipe", { recipe: null });
    const check = validateRecipe(recipe);
    if (!check.ok) return Promise.reject(appErr("MON_1001_INVALID_RECIPE", check.errors.join("; ")));
    return this.tauri.core.invoke("preview_recipe", { recipe: check.data });
  }
  public togglePause(): Promise<AppStateEvent> { return this.tauri.core.invoke("toggle_pause"); }
  public openComposer(): Promise<void> { return this.tauri.core.invoke("open_composer"); }
  public closeComposer(): Promise<void> { return this.tauri.core.invoke("close_composer"); }
  public notifyOverlayReady(): Promise<VirtualDesktopBounds | null> { return this.tauri.core.invoke<VirtualDesktopBounds>("overlay_ready").catch(() => null); }
  public setWindowAppearance(isLight: boolean): Promise<void> { return this.tauri.core.invoke<void>("set_window_appearance", { isLight }).catch(() => {}); }
  public getSystemCursorSize(): Promise<number> { return this.tauri.core.invoke<number>("get_system_cursor_size").catch(() => 32); }
  public applyCustomStaticCursor(width: number, height: number, hotspotX: number, hotspotY: number, rgba: number[]): Promise<void> {
    return this.tauri.core.invoke<void>("apply_custom_static_cursor", { width, height, hotspotX, hotspotY, rgba }).catch(() => {});
  }
  public openExternalUrl(url: string): Promise<void> {
    return this.tauri.core.invoke<void>("open_external_url", { url }).catch(() => {});
  }

  private sub<T>(eventName: string, cb: (payload: T) => void): Unsubscribe {
    let active = true;
    let unlisten: Unsubscribe | null = null;
    void this.tauri.event.listen<T>(eventName, (ev) => {
      if (active) cb(ev.payload);
    }).then((fn) => {
      if (!active) fn();
      else unlisten = fn;
    });
    return () => { active = false; unlisten?.(); };
  }
}

export class BrowserPlatformBridge implements PlatformBridge {
  public readonly isTauri = false;
  private readonly storage: StorageLike | null;
  private readonly pointerListeners = new Set<(e: PointerInputEvent) => void>();
  private readonly stateListeners = new Set<(s: AppStateEvent) => void>();
  private readonly recipeListeners = new Set<(r: EffectRecipe) => void>();
  private readonly boundsListeners = new Set<(b: VirtualDesktopBounds) => void>();
  private settings: AppSettings;
  private customRecipes: EffectRecipe[];

  constructor(storage?: StorageLike | null) {
    this.storage = storage !== undefined ? storage : (typeof localStorage !== "undefined" ? localStorage : null);
    this.settings = this.loadSettings();
    this.customRecipes = this.loadCustomRecipes();
  }

  public onPointerEvent(cb: (e: PointerInputEvent) => void): Unsubscribe {
    this.pointerListeners.add(cb);
    return () => this.pointerListeners.delete(cb);
  }
  public onStateChanged(cb: (s: AppStateEvent) => void): Unsubscribe {
    this.stateListeners.add(cb);
    return () => this.stateListeners.delete(cb);
  }
  public onRecipeUpdated(cb: (r: EffectRecipe) => void): Unsubscribe {
    this.recipeListeners.add(cb);
    return () => this.recipeListeners.delete(cb);
  }
  public onDisplayBoundsChanged(cb: (b: VirtualDesktopBounds) => void): Unsubscribe {
    this.boundsListeners.add(cb);
    return () => this.boundsListeners.delete(cb);
  }

  public async getAppState(): Promise<AppStateEvent> {
    return {
      paused: this.settings.paused,
      reason: this.settings.paused ? "user" : "none",
      activeRecipeId: this.settings.activeRecipeId,
    };
  }
  public async getSettings(): Promise<AppSettings> { return structuredClone(this.settings); }

  public async saveSettings(next: AppSettings): Promise<AppSettings> {
    assertValidSettingsPayload(next);
    const cleaned = validateSettings(next);
    if (!this.findRecipe(cleaned.activeRecipeId)) {
      throw appErr("MON_1003_RECIPE_NOT_FOUND", `Recipe not found: ${cleaned.activeRecipeId}`);
    }
    this.settings = cleaned;
    this.persistSettings();
    this.emitState();
    return structuredClone(this.settings);
  }

  public async listRecipes(): Promise<EffectRecipe[]> {
    return [...BUILTIN_RECIPES, ...this.customRecipes].map((r) => structuredClone(r));
  }

  public async saveRecipe(recipe: EffectRecipe): Promise<EffectRecipe> {
    if (isBuiltinRecipeId(recipe.id)) {
      throw appErr("MON_1004_BUILTIN_READONLY", "Cannot overwrite a built-in preset.");
    }
    const check = validateRecipe({ ...recipe, builtin: false });
    if (!check.ok) throw appErr("MON_1001_INVALID_RECIPE", check.errors.join("; "));
    const saved = { ...check.data, builtin: false };
    const idx = this.customRecipes.findIndex((r) => r.id === saved.id);
    if (idx >= 0) this.customRecipes[idx] = saved;
    else this.customRecipes.push(saved);
    this.persistCustomRecipes();
    if (this.settings.activeRecipeId === saved.id) this.emitRecipe(saved);
    return structuredClone(saved);
  }

  public async deleteRecipe(id: string): Promise<void> {
    if (isBuiltinRecipeId(id)) {
      throw appErr("MON_1004_BUILTIN_READONLY", "Cannot delete a built-in preset.");
    }
    const idx = this.customRecipes.findIndex((r) => r.id === id);
    if (idx === -1) throw appErr("MON_1003_RECIPE_NOT_FOUND", `Recipe not found: ${id}`);
    this.customRecipes.splice(idx, 1);
    this.persistCustomRecipes();
    if (this.settings.activeRecipeId === id) {
      this.settings.activeRecipeId = getDefaultBuiltinRecipe().id;
      this.persistSettings();
      this.emitState();
    }
  }

  public async setActiveRecipe(id: string): Promise<string> {
    const found = this.findRecipe(id);
    if (!found) throw appErr("MON_1003_RECIPE_NOT_FOUND", `Recipe not found: ${id}`);
    this.settings.activeRecipeId = id;
    this.persistSettings();
    this.emitState();
    this.emitRecipe(found);
    return id;
  }

  public async previewRecipe(recipe: EffectRecipe | null): Promise<void> {
    if (recipe === null) {
      this.emitRecipe(this.findRecipe(this.settings.activeRecipeId) ?? getDefaultBuiltinRecipe());
      return;
    }
    const check = validateRecipe(recipe);
    if (!check.ok) throw appErr("MON_1001_INVALID_RECIPE", check.errors.join("; "));
    this.emitRecipe(check.data);
  }

  public async togglePause(): Promise<AppStateEvent> {
    this.settings.paused = !this.settings.paused;
    this.persistSettings();
    const state = await this.getAppState();
    this.emitState();
    return state;
  }

  public async openComposer(): Promise<void> { /* Handled locally in sandbox mode */ }
  public async closeComposer(): Promise<void> { /* Handled locally in sandbox mode */ }
  public async notifyOverlayReady(): Promise<VirtualDesktopBounds | null> { return null; }

  private findRecipe(id: string): EffectRecipe | undefined {
    return getBuiltinRecipeById(id) ?? this.customRecipes.find((r) => r.id === id);
  }
  private emitState(): void {
    const state: AppStateEvent = {
      paused: this.settings.paused,
      reason: this.settings.paused ? "user" : "none",
      activeRecipeId: this.settings.activeRecipeId,
    };
    for (const cb of this.stateListeners) cb(state);
  }
  private emitRecipe(recipe: EffectRecipe): void {
    const cloned = structuredClone(recipe);
    for (const cb of this.recipeListeners) cb(cloned);
  }
  private loadSettings(): AppSettings {
    const q = typeof window !== "undefined" ? new URLSearchParams(window.location?.search ?? "").get("lang")?.toLowerCase() : null;
    const forced: AppLanguage | null = q === "en" ? "en" : (q === "zh" || q === "zh-cn") ? "zh-CN" : null;
    const navLang = typeof window !== "undefined" && typeof navigator !== "undefined" ? (navigator.language ?? "").toLowerCase() : "";
    const autoLang: AppLanguage = navLang && !navLang.startsWith("zh") ? "en" : "zh-CN";
    try {
      const raw = this.storage?.getItem(SETTINGS_KEY);
      const base = raw ? validateSettings(JSON.parse(raw)) : { ...DEFAULT_APP_SETTINGS, language: autoLang };
      return forced ? { ...base, language: forced } : base;
    } catch { return { ...DEFAULT_APP_SETTINGS, language: forced ?? autoLang }; }
  }
  private persistSettings(): void { this.storage?.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); }
  private loadCustomRecipes(): EffectRecipe[] {
    try {
      const raw = this.storage?.getItem(RECIPES_KEY);
      const arr = raw ? (JSON.parse(raw) as unknown) : null;
      if (!Array.isArray(arr)) return [];
      const valid: EffectRecipe[] = [];
      for (const item of arr) {
        const res = validateRecipe(item);
        if (res.ok && !isBuiltinRecipeId(res.data.id)) valid.push({ ...res.data, builtin: false });
      }
      return valid;
    } catch { return []; }
  }
  private persistCustomRecipes(): void { this.storage?.setItem(RECIPES_KEY, JSON.stringify(this.customRecipes)); }
}

export function createPlatformBridge(): PlatformBridge {
  const tauri = getTauriGlobal();
  return tauri ? new TauriPlatformBridge(tauri) : new BrowserPlatformBridge();
}
