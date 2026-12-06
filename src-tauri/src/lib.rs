mod cursor;
mod desktop_guard;
mod error;
mod fullscreen;
mod hook;
mod overlay;
mod startup_guard;
mod state;
mod storage;
mod tray;

use error::AppError;
use state::{is_builtin_recipe_id, AppSettings, AppState, AppStateEvent, EffectRecipe};
use tauri::{AppHandle, Emitter, Manager, State, WindowEvent};

fn ensure_recipe_exists(id: &str) -> Result<(), AppError> {
    if !is_builtin_recipe_id(id) {
        let exists = storage::list_user_recipes()?.iter().any(|r| r.id == id);
        if !exists {
            return Err(AppError::with_details("MON_1003_RECIPE_NOT_FOUND", "Recipe not found", id));
        }
    }
    Ok(())
}

#[tauri::command]
fn get_app_state(state: State<'_, AppState>) -> Result<AppStateEvent, AppError> {
    let g = state.inner.lock().map_err(|_| AppError::new("MON_2001_STORAGE_READ_FAILED", "State lock poisoned"))?;
    Ok(g.effective_state())
}

#[tauri::command]
fn get_settings(state: State<'_, AppState>) -> Result<AppSettings, AppError> {
    let g = state.inner.lock().map_err(|_| AppError::new("MON_2001_STORAGE_READ_FAILED", "State lock poisoned"))?;
    Ok(g.settings.clone())
}

#[tauri::command]
fn save_settings(app: AppHandle, state: State<'_, AppState>, settings: AppSettings) -> Result<AppSettings, AppError> {
    storage::validate_settings_payload(&settings)?;
    ensure_recipe_exists(&settings.active_recipe_id)?;
    let (old_hotkey, old_autostart, old_tray_sig, old_cursor_sig, old_theme, old_static_native, old_desktop_only) = {
        let g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        (
            g.settings.toggle_hotkey.clone(),
            g.settings.auto_start,
            (g.settings.paused, g.settings.active_recipe_id.clone(), g.settings.hide_system_cursor, g.settings.mute_sounds, g.settings.office_focus_shield, g.settings.language.clone()),
            (g.settings.active_recipe_id.clone(), g.paused_by_user, g.settings.hide_system_cursor),
            g.settings.ui_theme.clone(),
            g.settings.static_native_cursor,
            g.settings.desktop_special_only,
        )
    };
    if old_hotkey != settings.toggle_hotkey {
        tray::update_global_hotkey(&app, &old_hotkey, &settings.toggle_hotkey)?;
    }
    if old_autostart != settings.auto_start {
        if let Err(err) = storage::set_windows_autostart(settings.auto_start) {
            if old_hotkey != settings.toggle_hotkey {
                let _ = tray::update_global_hotkey(&app, &settings.toggle_hotkey, &old_hotkey);
            }
            return Err(err);
        }
    }
    if let Err(err) = storage::save_settings(&settings) {
        if old_hotkey != settings.toggle_hotkey {
            let _ = tray::update_global_hotkey(&app, &settings.toggle_hotkey, &old_hotkey);
        }
        if old_autostart != settings.auto_start {
            let _ = storage::set_windows_autostart(old_autostart);
        }
        return Err(err);
    }
    let (event, overlay_ready) = {
        let mut g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        g.paused_by_user = settings.paused;
        g.settings = settings.clone();
        (g.effective_state(), g.overlay_ready)
    };
    if overlay_ready && old_cursor_sig.1 != settings.paused {
        overlay::set_overlay_visible(&app, !event.paused);
    }
    if old_static_native && !settings.static_native_cursor {
        cursor::restore_system_cursors();
    }
    let cursor_changed = old_cursor_sig != (event.active_recipe_id.clone(), settings.paused, settings.hide_system_cursor);
    if cursor_changed {
        cursor::sync_cursor_for_recipe_id(&event.active_recipe_id, event.paused, settings.hide_system_cursor);
    }
    desktop_guard::set_focus_shield_active(settings.office_focus_shield);
    if old_desktop_only != settings.desktop_special_only || cursor_changed {
        desktop_guard::sync_flags_for_recipe_id(&event.active_recipe_id, settings.desktop_special_only);
        desktop_guard::sync_overlay_z_order(&app);
    }
    if old_autostart != settings.auto_start
        || old_tray_sig != (settings.paused, settings.active_recipe_id.clone(), settings.hide_system_cursor, settings.mute_sounds, settings.office_focus_shield, settings.language.clone())
    {
        tray::refresh_tray_menu(&app);
    }
    if old_theme != settings.ui_theme {
        apply_composer_appearance(&app, is_light_theme(settings.ui_theme.as_deref()));
    }
    let _ = app.emit("app://state-changed", event.clone());
    if cursor_changed && !event.paused {
        hook::emit_current_cursor_pos(&app);
    }
    Ok(settings)
}

#[tauri::command]
fn list_recipes() -> Result<Vec<EffectRecipe>, AppError> {
    storage::list_user_recipes()
}

#[tauri::command]
fn save_recipe(app: AppHandle, state: State<'_, AppState>, recipe: EffectRecipe) -> Result<EffectRecipe, AppError> {
    storage::save_user_recipe(&recipe)?;
    tray::refresh_tray_menu(&app);
    let (is_active, hide_cursor, paused, only_desktop) = state
        .inner
        .lock()
        .map(|g| {
            (
                g.settings.active_recipe_id == recipe.id,
                g.settings.hide_system_cursor,
                g.effective_state().paused,
                g.settings.desktop_special_only,
            )
        })
        .unwrap_or((false, false, false, true));
    if is_active {
        desktop_guard::sync_flags_for_recipe(&recipe, only_desktop);
        desktop_guard::sync_overlay_z_order(&app);
        if !paused {
            let (style, color) = cursor::extract_recipe_cursor(&recipe, hide_cursor);
            cursor::apply_system_cursor(&style, &color);
        }
        let _ = app.emit("recipe://updated", recipe.clone());
    }
    Ok(recipe)
}

#[tauri::command]
fn delete_recipe(app: AppHandle, state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    storage::delete_user_recipe(&id)?;
    let fallback_event = {
        let mut g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        if g.settings.active_recipe_id == id {
            g.settings.active_recipe_id = "bundle-cosmos".to_string();
            storage::save_settings(&g.settings)?;
            Some(g.effective_state())
        } else {
            None
        }
    };
    tray::refresh_tray_menu(&app);
    if let Some(ev) = fallback_event {
        let _ = app.emit("app://state-changed", ev);
    }
    Ok(())
}

#[tauri::command]
fn set_active_recipe(app: AppHandle, state: State<'_, AppState>, id: String) -> Result<String, AppError> {
    storage::validate_recipe_id(&id)?;
    ensure_recipe_exists(&id)?;
    let mut settings = {
        let g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        g.settings.clone()
    };
    settings.active_recipe_id = id.clone();
    storage::save_settings(&settings)?;
    let event = {
        let mut g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        g.settings.active_recipe_id = id.clone();
        g.effective_state()
    };
    let only_desktop = settings.desktop_special_only;
    tray::refresh_tray_menu(&app);
    desktop_guard::sync_flags_for_recipe_id(&event.active_recipe_id, only_desktop);
    desktop_guard::sync_overlay_z_order(&app);
    cursor::sync_cursor_for_recipe_id(&event.active_recipe_id, event.paused, settings.hide_system_cursor);
    let _ = app.emit("app://state-changed", event);
    Ok(id)
}

#[tauri::command]
fn preview_recipe(app: AppHandle, state: State<'_, AppState>, recipe: Option<EffectRecipe>) -> Result<(), AppError> {
    let (event, hide_cursor, only_desktop) = {
        let g = state.inner.lock().map_err(|_| AppError::new("MON_2001_STORAGE_READ_FAILED", "Lock poisoned"))?;
        (g.effective_state(), g.settings.hide_system_cursor, g.settings.desktop_special_only)
    };
    if let Some(draft) = recipe {
        storage::validate_recipe_payload(&draft)?;
        desktop_guard::sync_flags_for_recipe(&draft, only_desktop);
        desktop_guard::sync_overlay_z_order(&app);
        let mode = draft.studio.as_ref().and_then(|s| s.get("mode")).and_then(|v| v.as_str()).unwrap_or("static");
        if mode != "static" {
            cursor::set_native_static_enabled(false);
        }
        if !event.paused {
            let (style, color) = cursor::extract_recipe_cursor(&draft, hide_cursor);
            cursor::apply_system_cursor(&style, &color);
        }
        let _ = app.emit("recipe://updated", draft);
    } else {
        desktop_guard::sync_flags_for_recipe_id(&event.active_recipe_id, only_desktop);
        desktop_guard::sync_overlay_z_order(&app);
        cursor::sync_cursor_for_recipe_id(&event.active_recipe_id, event.paused, hide_cursor);
        let _ = app.emit("app://state-changed", event);
    }
    Ok(())
}

#[tauri::command]
fn toggle_pause(app: AppHandle) -> Result<AppStateEvent, AppError> {
    tray::toggle_pause_action(&app)
}

#[tauri::command]
fn open_composer(app: AppHandle) -> Result<(), AppError> {
    if let Some(win) = app.get_webview_window("composer") {
        let _ = win.show();
        let _ = win.set_focus();
    }
    desktop_guard::invalidate_hit_cache();
    let _ = app.emit_to("composer", "composer://visibility", true);
    Ok(())
}

#[tauri::command]
fn close_composer(app: AppHandle, state: State<'_, AppState>) -> Result<(), AppError> {
    if let Some(win) = app.get_webview_window("composer") {
        let _ = win.hide();
    }
    desktop_guard::invalidate_hit_cache();
    let _ = app.emit_to("composer", "composer://visibility", false);
    if let Ok(g) = state.inner.lock() {
        let _ = app.emit("app://state-changed", g.effective_state());
    }
    Ok(())
}

fn is_light_theme(theme_id: Option<&str>) -> bool {
    matches!(theme_id, Some("pearl" | "prismwhite" | "light"))
}

fn apply_composer_appearance(app: &AppHandle, is_light: bool) {
    let bytes: &[u8] = if is_light {
        include_bytes!("../icons/icon-light.png")
    } else {
        include_bytes!("../icons/icon-dark.png")
    };
    if let Some(win) = app.get_webview_window("composer") {
        let _ = win.set_theme(Some(if is_light {
            tauri::Theme::Light
        } else {
            tauri::Theme::Dark
        }));
        if let Ok(img) = tauri::image::Image::from_bytes(bytes) {
            let _ = win.set_icon(img);
        }
    }
    if let Some(tray) = app.tray_by_id("monlight-tray") {
        if let Ok(img) = tauri::image::Image::from_bytes(bytes) {
            let _ = tray.set_icon(Some(img));
        }
    }
}

#[tauri::command]
fn set_window_appearance(app: AppHandle, is_light: bool) -> Result<(), AppError> {
    apply_composer_appearance(&app, is_light);
    Ok(())
}

#[tauri::command]
fn is_composer_visible(app: AppHandle) -> bool {
    app.get_webview_window("composer")
        .and_then(|w| w.is_visible().ok())
        .unwrap_or(true)
}

#[tauri::command]
fn get_system_cursor_size() -> u32 {
    cursor::get_system_cursor_size()
}

#[tauri::command]
fn apply_custom_static_cursor(
    state: State<'_, AppState>,
    width: u32,
    height: u32,
    hotspot_x: u32,
    hotspot_y: u32,
    rgba: Vec<u8>,
) -> Result<(), AppError> {
    let (paused, hide_sys, static_native) = {
        let g = state.inner.lock().map_err(|_| AppError::new("MON_2001_STORAGE_READ_FAILED", "Lock poisoned"))?;
        (g.effective_state().paused, g.settings.hide_system_cursor, g.settings.static_native_cursor)
    };
    if paused || hide_sys || !static_native {
        cursor::set_native_static_enabled(false);
        return Ok(());
    }
    cursor::apply_custom_static_cursor(width, height, hotspot_x, hotspot_y, rgba);
    Ok(())
}

#[tauri::command]
fn open_external_url(url: String) -> Result<(), AppError> {
    if !url.starts_with("https://github.com/WUY165/monlight") {
        return Err(AppError::new("MON_1002_INVALID_SETTINGS", "Blocked untrusted external URL"));
    }
    #[cfg(windows)]
    unsafe {
        use std::os::windows::ffi::OsStrExt;
        use windows::core::PCWSTR;
        use windows::Win32::UI::Shell::ShellExecuteW;
        use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
        let op: Vec<u16> = std::ffi::OsStr::new("open").encode_wide().chain(std::iter::once(0)).collect();
        let target: Vec<u16> = std::ffi::OsStr::new(&url).encode_wide().chain(std::iter::once(0)).collect();
        let _ = ShellExecuteW(None, PCWSTR(op.as_ptr()), PCWSTR(target.as_ptr()), None, None, SW_SHOWNORMAL);
    }
    Ok(())
}

#[tauri::command]
fn overlay_ready(app: AppHandle, state: State<'_, AppState>) -> Result<state::VirtualDesktopBounds, AppError> {
    let refreshed = app
        .get_webview_window("overlay")
        .and_then(|ov| overlay::sync_overlay_bounds(&ov).ok());
    let (ev, bounds, hide_cursor) = {
        let mut g = state.inner.lock().map_err(|_| AppError::new("MON_2001_STORAGE_READ_FAILED", "Lock poisoned"))?;
        g.overlay_ready = true;
        if let Some(b) = refreshed {
            g.bounds = b;
        }
        (g.effective_state(), g.bounds, g.settings.hide_system_cursor)
    };
    overlay::set_overlay_visible(&app, !ev.paused);
    cursor::sync_cursor_for_recipe_id(&ev.active_recipe_id, ev.paused, hide_cursor);
    if !ev.paused {
        hook::emit_current_cursor_pos(&app);
    }
    Ok(bounds)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    if startup_guard::focus_existing_instance_if_running() {
        return;
    }
    let is_autostart = std::env::args().any(|a| a == "--autostart" || a == "--minimized");
    startup_guard::install_panic_hook();
    let is_first_launch = !storage::has_saved_settings();
    let mut settings = storage::load_settings().unwrap_or_default();
    if ensure_recipe_exists(&settings.active_recipe_id).is_err() {
        settings.active_recipe_id = "bundle-cosmos".to_string();
    }
    if is_first_launch {
        let _ = storage::save_settings(&settings);
    }
    if settings.auto_start {
        let _ = storage::set_windows_autostart(true);
    }
    let app_state = AppState::new(settings);

    let mut ctx = tauri::generate_context!();
    if let Some(safe_id) = startup_guard::resolve_safe_identifier(&ctx.config().identifier) {
        ctx.config_mut().identifier = safe_id;
    }

    let build_res = tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            get_app_state,
            get_settings,
            save_settings,
            list_recipes,
            save_recipe,
            delete_recipe,
            set_active_recipe,
            preview_recipe,
            toggle_pause,
            open_composer,
            close_composer,
            overlay_ready,
            set_window_appearance,
            is_composer_visible,
            get_system_cursor_size,
            apply_custom_static_cursor,
            open_external_url,
        ])
        .setup(move |app| {
            let handle = app.handle().clone();
            let (init_light, init_recipe_id, init_only_desktop, init_focus_shield) = app
                .state::<AppState>()
                .inner
                .lock()
                .map(|g| (
                    is_light_theme(g.settings.ui_theme.as_deref()),
                    g.settings.active_recipe_id.clone(),
                    g.settings.desktop_special_only,
                    g.settings.office_focus_shield,
                ))
                .unwrap_or((false, "bundle-cosmos".to_string(), true, true));
            let overlay_raw = {
                #[cfg(windows)]
                { app.get_webview_window("overlay").and_then(|w| w.hwnd().ok()).map(|h| h.0 as isize).unwrap_or(0) }
                #[cfg(not(windows))]
                { 0 }
            };
            let composer_raw = {
                #[cfg(windows)]
                { app.get_webview_window("composer").and_then(|w| w.hwnd().ok()).map(|h| h.0 as isize).unwrap_or(0) }
                #[cfg(not(windows))]
                { 0 }
            };
            desktop_guard::set_window_handles(overlay_raw, composer_raw);
            desktop_guard::set_focus_shield_active(init_focus_shield);
            desktop_guard::sync_flags_for_recipe_id(&init_recipe_id, init_only_desktop);
            let _ = tray::init_tray_and_hotkey(&handle);
            apply_composer_appearance(&handle, init_light);
            if let Some(overlay_win) = app.get_webview_window("overlay") {
                if let Ok(bounds) = overlay::configure_overlay_window(&overlay_win) {
                    if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                        g.bounds = bounds;
                        let ev = g.effective_state();
                        let hide_cursor = g.settings.hide_system_cursor;
                        drop(g);
                        overlay::set_overlay_visible(&handle, !ev.paused);
                        cursor::sync_cursor_for_recipe_id(&ev.active_recipe_id, ev.paused, hide_cursor);
                    }
                }
            }
            if !is_autostart || is_first_launch {
                if let Some(comp) = app.get_webview_window("composer") {
                    let _ = comp.show();
                    let _ = comp.unminimize();
                    let _ = comp.set_focus();
                }
                desktop_guard::invalidate_hit_cache();
                let _ = handle.emit_to("composer", "composer://visibility", true);
            }
            if let Ok(guard) = hook::start_mouse_hook(handle.clone()) {
                app.manage(guard);
            }
            fullscreen::start_fullscreen_watcher(handle);
            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "composer" {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                    desktop_guard::invalidate_hit_cache();
                    let _ = window.app_handle().emit_to("composer", "composer://visibility", false);
                    if let Ok(g) = window.app_handle().state::<AppState>().inner.lock() {
                        let _ = window.app_handle().emit("app://state-changed", g.effective_state());
                    }
                } else if matches!(event, WindowEvent::Focused(true)) {
                    desktop_guard::invalidate_hit_cache();
                    let _ = window.app_handle().emit_to("composer", "composer://visibility", true);
                }
            } else if window.label() == "overlay"
                && matches!(event, WindowEvent::ScaleFactorChanged { .. })
            {
                if let Some(ov) = window.app_handle().get_webview_window("overlay") {
                    if let Ok(bounds) = overlay::sync_overlay_bounds(&ov) {
                        if let Ok(mut g) = window.app_handle().state::<AppState>().inner.lock() {
                            g.bounds = bounds;
                        }
                    }
                }
            }
        })
        .build(ctx);

    match build_res {
        Ok(app) => app.run(|_app, ev| {
            if matches!(ev, tauri::RunEvent::Exit) {
                cursor::restore_system_cursors();
            }
        }),
        Err(err) => startup_guard::report_fatal_startup_error(&err.to_string()),
    }
}
