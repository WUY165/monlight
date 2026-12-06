use crate::error::AppError;
use crate::state::{builtin_recipe_name, AppState, BUILTIN_RECIPE_IDS};
use crate::storage;
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

const TRAY_ID: &str = "monlight-tray";

pub fn build_tray_menu(app: &AppHandle) -> Result<Menu<tauri::Wry>, AppError> {
    let (paused, active_id, auto_start, hide_cursor, mute_sounds, focus_shield, lang) = {
        let state = app.state::<AppState>();
        let g = state.inner.lock().map_err(|_| AppError::new("MON_2001_STORAGE_READ_FAILED", "State lock poisoned"))?;
        (
            g.paused_by_user,
            g.settings.active_recipe_id.clone(),
            g.settings.auto_start,
            g.settings.hide_system_cursor,
            g.settings.mute_sounds,
            g.settings.office_focus_shield,
            g.settings.language.clone(),
        )
    };
    let is_en = lang == "en";

    let pause_label = if is_en { "Pause Effects" } else { "暂停鼠标特效" };
    let focus_label = if is_en { "Focus Shield (Quiet in Apps)" } else { "办公专注护盾 (应用内静默)" };
    let mute_label = if is_en { "Mute All Sounds" } else { "静音全部音效" };
    let hide_arrow_label = if is_en { "Hide Windows Arrow" } else { "隐藏系统白箭头" };
    let presets_label = if is_en { "Preset Bundles" } else { "切换精选套餐" };
    let open_label = if is_en { "Open Effect Crafter" } else { "打开特效工坊 (设置)" };
    let autostart_label = if is_en { "Start with Windows" } else { "开机自动启动" };
    let lang_label = if is_en { "Language: English (切换中文)" } else { "语言: 简体中文 (Switch EN)" };
    let quit_label = if is_en { "Quit Monlight" } else { "退出 Monlight" };

    let pause_item = CheckMenuItem::with_id(app, "toggle-pause", pause_label, true, paused, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let focus_item = CheckMenuItem::with_id(app, "toggle-focus-shield", focus_label, true, focus_shield, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let mute_item = CheckMenuItem::with_id(app, "toggle-mute", mute_label, true, mute_sounds, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let hide_arrow_item = CheckMenuItem::with_id(app, "toggle-hide-cursor", hide_arrow_label, true, hide_cursor, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let open_item = MenuItem::with_id(app, "open-composer", open_label, true, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let autostart_item = CheckMenuItem::with_id(app, "toggle-autostart", autostart_label, true, auto_start, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let lang_item = MenuItem::with_id(app, "toggle-language", lang_label, true, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;
    let quit_item = MenuItem::with_id(app, "quit", quit_label, true, None::<&str>)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray menu error", e.to_string()))?;

    let presets_menu = Submenu::new(app, presets_label, true)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Submenu error", e.to_string()))?;
    for id in BUILTIN_RECIPE_IDS {
        let item = CheckMenuItem::with_id(
            app,
            format!("recipe:{id}"),
            builtin_recipe_name(id, &lang),
            true,
            *id == active_id,
            None::<&str>,
        )
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Preset item error", e.to_string()))?;
        let _ = presets_menu.append(&item);
    }
    if let Ok(customs) = storage::list_user_recipes() {
        for r in customs {
            let item = CheckMenuItem::with_id(app, format!("recipe:{}", r.id), &r.name, true, r.id == active_id, None::<&str>)
                .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Custom item error", e.to_string()))?;
            let _ = presets_menu.append(&item);
        }
    }

    let sep1 = PredefinedMenuItem::separator(app).map_err(|e| AppError::new("MON_3002_OVERLAY_STYLE_FAILED", e.to_string()))?;
    let sep2 = PredefinedMenuItem::separator(app).map_err(|e| AppError::new("MON_3002_OVERLAY_STYLE_FAILED", e.to_string()))?;

    Menu::with_items(app, &[&pause_item, &focus_item, &mute_item, &hide_arrow_item, &presets_menu, &sep1, &open_item, &autostart_item, &lang_item, &sep2, &quit_item])
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Build menu error", e.to_string()))
}

pub fn refresh_tray_menu(app: &AppHandle) {
    if let (Some(tray), Ok(menu)) = (app.tray_by_id(TRAY_ID), build_tray_menu(app)) {
        let _ = tray.set_menu(Some(menu));
    }
}

pub fn toggle_pause_action(app: &AppHandle) -> Result<crate::state::AppStateEvent, AppError> {
    let mut settings = {
        let state = app.state::<AppState>();
        let g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        let mut s = g.settings.clone();
        s.paused = !g.paused_by_user;
        s
    };
    storage::save_settings(&settings)?;
    let (event, overlay_ready, hide_cursor) = {
        let state = app.state::<AppState>();
        let mut g = state.inner.lock().map_err(|_| AppError::new("MON_2002_STORAGE_WRITE_FAILED", "Lock poisoned"))?;
        g.paused_by_user = settings.paused;
        std::mem::swap(&mut g.settings, &mut settings);
        (g.effective_state(), g.overlay_ready, g.settings.hide_system_cursor)
    };
    if overlay_ready {
        crate::overlay::set_overlay_visible(app, !event.paused);
    }
    crate::cursor::sync_cursor_for_recipe_id(&event.active_recipe_id, event.paused, hide_cursor);
    refresh_tray_menu(app);
    let _ = app.emit("app://state-changed", event.clone());
    if !event.paused {
        crate::hook::emit_current_cursor_pos(app);
    }
    Ok(event)
}

pub fn update_global_hotkey(app: &AppHandle, old_key: &str, new_key: &str) -> Result<(), AppError> {
    if !old_key.trim().is_empty() {
        let _ = app.global_shortcut().unregister(old_key);
    }
    let handle = app.clone();
    let res = app.global_shortcut().on_shortcut(new_key, move |_app, _sc, ev| {
        if ev.state == ShortcutState::Pressed {
            let _ = toggle_pause_action(&handle);
        }
    });
    if let Err(err) = res {
        if !old_key.trim().is_empty() {
            let rollback = app.clone();
            let _ = app.global_shortcut().on_shortcut(old_key, move |_app, _sc, ev| {
                if ev.state == ShortcutState::Pressed {
                    let _ = toggle_pause_action(&rollback);
                }
            });
        }
        return Err(AppError::with_details(
            "MON_3003_HOTKEY_REGISTER_FAILED",
            "Failed to register global shortcut",
            err.to_string(),
        ));
    }
    Ok(())
}

pub fn init_tray_and_hotkey(app: &AppHandle) -> Result<(), AppError> {
    let hotkey = {
        let state = app.state::<AppState>();
        state
            .inner
            .lock()
            .map(|g| g.settings.toggle_hotkey.clone())
            .unwrap_or_else(|_| "Ctrl+Alt+M".to_string())
    };
    let hotkey_res = update_global_hotkey(app, "", &hotkey);

    let menu = build_tray_menu(app)?;
    let mut builder = TrayIconBuilder::with_id(TRAY_ID)
        .menu(&menu)
        .tooltip("Monlight");
    if let Some(icon) = app.default_window_icon().cloned() {
        builder = builder.icon(icon);
    }
    builder
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(win) = app.get_webview_window("composer") {
                    let _ = win.show();
                    let _ = win.unminimize();
                    let _ = win.set_focus();
                }
                crate::desktop_guard::invalidate_hit_cache();
                let _ = app.emit_to("composer", "composer://visibility", true);
            }
        })
        .on_menu_event(|app, event| {
            let id = event.id().as_ref();
            if id == "toggle-pause" {
                let _ = toggle_pause_action(app);
            } else if id == "toggle-focus-shield" {
                let mut next_settings = {
                    let state = app.state::<AppState>();
                    let Ok(g) = state.inner.lock() else { return };
                    g.settings.clone()
                };
                next_settings.office_focus_shield = !next_settings.office_focus_shield;
                if storage::save_settings(&next_settings).is_ok() {
                    crate::desktop_guard::set_focus_shield_active(next_settings.office_focus_shield);
                    if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                        g.settings.office_focus_shield = next_settings.office_focus_shield;
                        let ev = g.effective_state();
                        drop(g);
                        let _ = app.emit("app://state-changed", ev);
                    }
                    refresh_tray_menu(app);
                }
            } else if id == "toggle-mute" {
                let mut next_settings = {
                    let state = app.state::<AppState>();
                    let Ok(g) = state.inner.lock() else { return };
                    g.settings.clone()
                };
                next_settings.mute_sounds = !next_settings.mute_sounds;
                if storage::save_settings(&next_settings).is_ok() {
                    if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                        g.settings.mute_sounds = next_settings.mute_sounds;
                        let ev = g.effective_state();
                        drop(g);
                        let _ = app.emit("app://state-changed", ev);
                    }
                    refresh_tray_menu(app);
                }
            } else if id == "toggle-hide-cursor" {
                let mut next_settings = {
                    let state = app.state::<AppState>();
                    let Ok(g) = state.inner.lock() else { return };
                    g.settings.clone()
                };
                next_settings.hide_system_cursor = !next_settings.hide_system_cursor;
                if storage::save_settings(&next_settings).is_ok() {
                    if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                        g.settings.hide_system_cursor = next_settings.hide_system_cursor;
                        let ev = g.effective_state();
                        drop(g);
                        crate::cursor::sync_cursor_for_recipe_id(&ev.active_recipe_id, ev.paused, next_settings.hide_system_cursor);
                        let _ = app.emit("app://state-changed", ev);
                    }
                    refresh_tray_menu(app);
                }
            } else if id == "open-composer" {
                if let Some(win) = app.get_webview_window("composer") {
                    let _ = win.show();
                    let _ = win.set_focus();
                }
                crate::desktop_guard::invalidate_hit_cache();
                let _ = app.emit_to("composer", "composer://visibility", true);
            } else if id == "toggle-autostart" {
                let mut next_settings = {
                    let state = app.state::<AppState>();
                    let Ok(g) = state.inner.lock() else { return };
                    g.settings.clone()
                };
                next_settings.auto_start = !next_settings.auto_start;
                if storage::set_windows_autostart(next_settings.auto_start).is_ok()
                    && storage::save_settings(&next_settings).is_ok()
                {
                    if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                        g.settings.auto_start = next_settings.auto_start;
                        let ev = g.effective_state();
                        drop(g);
                        let _ = app.emit("app://state-changed", ev);
                    }
                    refresh_tray_menu(app);
                }
            } else if id == "toggle-language" {
                let mut next_settings = {
                    let state = app.state::<AppState>();
                    let Ok(g) = state.inner.lock() else { return };
                    g.settings.clone()
                };
                next_settings.language = if next_settings.language == "en" {
                    "zh-CN".to_string()
                } else {
                    "en".to_string()
                };
                if storage::save_settings(&next_settings).is_ok() {
                    if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                        g.settings.language = next_settings.language;
                        let ev = g.effective_state();
                        drop(g);
                        let _ = app.emit("app://state-changed", ev);
                    }
                    refresh_tray_menu(app);
                }
            } else if id == "quit" {
                crate::cursor::restore_system_cursors();
                app.exit(0);
            } else if let Some(recipe_id) = id.strip_prefix("recipe:") {
                let next = {
                    let state = app.state::<AppState>();
                    let Ok(mut g) = state.inner.lock() else { return };
                    g.settings.active_recipe_id = recipe_id.to_string();
                    (g.settings.clone(), g.effective_state(), g.settings.hide_system_cursor, g.settings.desktop_special_only)
                };
                let _ = storage::save_settings(&next.0);
                crate::desktop_guard::sync_flags_for_recipe_id(&next.1.active_recipe_id, next.3);
                crate::desktop_guard::sync_overlay_z_order(app);
                crate::cursor::sync_cursor_for_recipe_id(&next.1.active_recipe_id, next.1.paused, next.2);
                refresh_tray_menu(app);
                let _ = app.emit("app://state-changed", next.1);
            }
        })
        .build(app)
        .map_err(|e| AppError::with_details("MON_3002_OVERLAY_STYLE_FAILED", "Tray build failed", e.to_string()))?;

    hotkey_res
}
