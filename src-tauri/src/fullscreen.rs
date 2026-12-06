use crate::state::AppState;
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

#[cfg(windows)]
fn is_borderless_fullscreen_window() -> bool {
    use windows::Win32::Foundation::RECT;
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    use windows::Win32::Graphics::Gdi::{
        GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        GetClassNameW, GetForegroundWindow, GetWindowLongPtrW, GetWindowRect, IsIconic,
        IsWindowVisible, GWL_EXSTYLE, GWL_STYLE, WS_CAPTION, WS_EX_TRANSPARENT,
    };

    unsafe {
        let fg = GetForegroundWindow();
        if fg.0.is_null()
            || crate::desktop_guard::is_monlight_window(fg.0 as isize)
            || !IsWindowVisible(fg).as_bool()
            || IsIconic(fg).as_bool()
        {
            return false;
        }
        let mut cloaked: u32 = 0;
        if DwmGetWindowAttribute(
            fg,
            DWMWA_CLOAKED,
            (&mut cloaked as *mut u32).cast(),
            std::mem::size_of::<u32>() as u32,
        )
        .is_ok()
            && cloaked != 0
        {
            return false;
        }
        let ex = GetWindowLongPtrW(fg, GWL_EXSTYLE);
        if (ex & WS_EX_TRANSPARENT.0 as isize) != 0 {
            return false;
        }
        let style = GetWindowLongPtrW(fg, GWL_STYLE);
        if (style & WS_CAPTION.0 as isize) != 0 {
            return false;
        }
        let mut cls_buf = [0u16; 64];
        let cls_len = GetClassNameW(fg, &mut cls_buf);
        if cls_len > 0 {
            let cls = String::from_utf16_lossy(&cls_buf[..cls_len as usize]);
            if matches!(
                cls.as_str(),
                "Progman"
                    | "WorkerW"
                    | "Shell_TrayWnd"
                    | "Shell_SecondaryTrayWnd"
                    | "Windows.UI.Core.CoreWindow"
                    | "CabinetWClass"
            ) {
                return false;
            }
        }
        let mut wr = RECT::default();
        if GetWindowRect(fg, &mut wr).is_err() {
            return false;
        }
        let hmon = MonitorFromWindow(fg, MONITOR_DEFAULTTONEAREST);
        if hmon.0.is_null() {
            return false;
        }
        let mut mi = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            ..Default::default()
        };
        if !GetMonitorInfoW(hmon, &mut mi).as_bool() {
            return false;
        }
        let m = mi.rcMonitor;
        (m.right - m.left) >= 640
            && (m.bottom - m.top) >= 480
            && wr.left <= m.left
            && wr.top <= m.top
            && wr.right >= m.right
            && wr.bottom >= m.bottom
    }
}

#[cfg(windows)]
pub fn is_foreground_fullscreen_exclusive() -> bool {
    use windows::Win32::UI::Shell::{SHQueryUserNotificationState, QUNS_RUNNING_D3D_FULL_SCREEN};
    let d3d_exclusive = unsafe {
        matches!(SHQueryUserNotificationState(), Ok(QUNS_RUNNING_D3D_FULL_SCREEN))
    };
    d3d_exclusive || is_borderless_fullscreen_window()
}

#[cfg(not(windows))]
pub fn is_foreground_fullscreen_exclusive() -> bool {
    false
}

pub fn start_fullscreen_watcher(app: AppHandle) {
    thread::spawn(move || {
        #[cfg(windows)]
        unsafe {
            let _ = windows::Win32::UI::HiDpi::SetThreadDpiAwarenessContext(
                windows::Win32::UI::HiDpi::DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2,
            );
        }
        let mut last_fullscreen = false;
        let mut tick: u8 = 0;
        loop {
            thread::sleep(Duration::from_millis(200));
            if crate::desktop_guard::is_desktop_isolation_active() {
                crate::desktop_guard::sync_overlay_z_order(&app);
            }
            tick = (tick + 1) % 5;
            if tick != 0 {
                continue;
            }
            crate::overlay::check_and_sync_display_change(&app);

            let is_fs = is_foreground_fullscreen_exclusive();
            if is_fs == last_fullscreen {
                continue;
            }
            last_fullscreen = is_fs;

            let (next_event, overlay_ready, hide_cursor) = {
                let state = app.state::<AppState>();
                let Ok(mut guard) = state.inner.lock() else {
                    continue;
                };
                guard.paused_by_fullscreen = is_fs;
                (guard.effective_state(), guard.overlay_ready, guard.settings.hide_system_cursor)
            };
            if overlay_ready {
                crate::overlay::set_overlay_visible(&app, !next_event.paused);
            }
            crate::cursor::sync_cursor_for_recipe_id(&next_event.active_recipe_id, next_event.paused, hide_cursor);
            let _ = app.emit("app://state-changed", next_event.clone());
            if !next_event.paused {
                crate::hook::emit_current_cursor_pos(&app);
            }
        }
    });
}
