use crate::error::AppError;
use crate::state::{AppState, VirtualDesktopBounds};
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Position, Size, WebviewWindow};

#[cfg(windows)]
use windows::Win32::Foundation::HWND;
#[cfg(windows)]
use windows::Win32::UI::WindowsAndMessaging::{
    GetSystemMetrics, GetWindowLongPtrW, SetWindowLongPtrW, GWL_EXSTYLE, SM_CXVIRTUALSCREEN,
    SM_CYVIRTUALSCREEN, SM_XVIRTUALSCREEN, SM_YVIRTUALSCREEN, WS_EX_LAYERED, WS_EX_NOACTIVATE,
    WS_EX_TOOLWINDOW, WS_EX_TOPMOST, WS_EX_TRANSPARENT,
};

fn query_virtual_desktop_rect(window: &WebviewWindow) -> (i32, i32, i32, i32) {
    if let Ok(monitors) = window.available_monitors() {
        let mut min_x = i32::MAX;
        let mut min_y = i32::MAX;
        let mut max_x = i32::MIN;
        let mut max_y = i32::MIN;
        for m in monitors {
            let pos = m.position();
            let size = m.size();
            min_x = min_x.min(pos.x);
            min_y = min_y.min(pos.y);
            max_x = max_x.max(pos.x + size.width as i32);
            max_y = max_y.max(pos.y + size.height as i32);
        }
        if min_x < max_x && min_y < max_y {
            return (min_x, min_y, (max_x - min_x).max(1), (max_y - min_y).max(1));
        }
    }

    #[cfg(windows)]
    unsafe {
        (
            GetSystemMetrics(SM_XVIRTUALSCREEN),
            GetSystemMetrics(SM_YVIRTUALSCREEN),
            GetSystemMetrics(SM_CXVIRTUALSCREEN).max(1),
            GetSystemMetrics(SM_CYVIRTUALSCREEN).max(1),
        )
    }

    #[cfg(not(windows))]
    (0, 0, 1920, 1080)
}

#[cfg(windows)]
fn apply_win32_overlay_ex_style(window: &WebviewWindow) -> Result<HWND, AppError> {
    let raw = window.hwnd().map_err(|e| {
        AppError::with_details(
            "MON_3002_OVERLAY_STYLE_FAILED",
            "Failed to acquire overlay HWND",
            e.to_string(),
        )
    })?;
    let hwnd = HWND(raw.0);
    unsafe {
        let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
        // Do NOT call SetLayeredWindowAttributes here: tao uses DwmEnableBlurBehindWindow +
        // WebView2 DirectComposition per-pixel transparency, and SetLayeredWindowAttributes
        // would switch DWM into legacy GDI layered mode.
        let mut target_flags = (WS_EX_LAYERED.0
            | WS_EX_TRANSPARENT.0
            | WS_EX_TOOLWINDOW.0
            | WS_EX_NOACTIVATE.0) as isize;
        let next_style = if crate::desktop_guard::is_desktop_isolation_active() {
            (ex_style & !(WS_EX_TOPMOST.0 as isize)) | target_flags
        } else {
            target_flags |= WS_EX_TOPMOST.0 as isize;
            ex_style | target_flags
        };
        SetWindowLongPtrW(hwnd, GWL_EXSTYLE, next_style);
    }
    Ok(hwnd)
}

pub fn configure_overlay_window(window: &WebviewWindow) -> Result<VirtualDesktopBounds, AppError> {
    let _ = window.set_always_on_top(!crate::desktop_guard::is_desktop_isolation_active());
    let _ = window.set_skip_taskbar(true);
    window.set_ignore_cursor_events(true).map_err(|e| {
        AppError::with_details(
            "MON_3002_OVERLAY_STYLE_FAILED",
            "Failed to enable click-through on overlay window",
            e.to_string(),
        )
    })?;

    #[cfg(windows)]
    {
        let _ = apply_win32_overlay_ex_style(window)?;
    }

    sync_overlay_bounds(window)
}

pub fn sync_overlay_bounds(window: &WebviewWindow) -> Result<VirtualDesktopBounds, AppError> {
    let (x, y, width, height) = query_virtual_desktop_rect(window);

    let _ = window.set_position(Position::Physical(PhysicalPosition::new(x, y)));
    let _ = window.set_size(Size::Physical(PhysicalSize::new(
        width.max(1) as u32,
        height.max(1) as u32,
    )));

    #[cfg(windows)]
    {
        let _ = apply_win32_overlay_ex_style(window)?;
    }

    let (actual_x, actual_y) = window
        .inner_position()
        .map(|p| (p.x, p.y))
        .unwrap_or((x, y));
    let (actual_w, actual_h) = window
        .inner_size()
        .map(|s| (s.width.max(1) as i32, s.height.max(1) as i32))
        .unwrap_or((width, height));
    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let bounds = VirtualDesktopBounds {
        x: actual_x,
        y: actual_y,
        width: actual_w,
        height: actual_h,
        scale_factor: scale,
    };

    let _ = window.emit("display://bounds-changed", bounds);
    Ok(bounds)
}

pub fn set_overlay_visible(app: &AppHandle, visible: bool) {
    let Some(window) = app.get_webview_window("overlay") else {
        return;
    };
    if visible {
        let _ = window.show();
        let _ = window.set_always_on_top(!crate::desktop_guard::is_desktop_isolation_active());
        let _ = window.set_ignore_cursor_events(true);
        #[cfg(windows)]
        {
            let _ = apply_win32_overlay_ex_style(&window);
        }
        crate::desktop_guard::apply_overlay_z_mode(&window);
    } else {
        let _ = window.hide();
    }
}

pub fn check_and_sync_display_change(app: &AppHandle) {
    let Some(window) = app.get_webview_window("overlay") else {
        return;
    };
    let (rx, ry, rw, rh) = query_virtual_desktop_rect(&window);
    let (x, y) = window.inner_position().map(|p| (p.x, p.y)).unwrap_or((rx, ry));
    let (width, height) = window.inner_size().map(|s| (s.width.max(1) as i32, s.height.max(1) as i32)).unwrap_or((rw, rh));
    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let current = VirtualDesktopBounds {
        x,
        y,
        width,
        height,
        scale_factor: scale,
    };

    let needs_sync = {
        let state = app.state::<AppState>();
        let Ok(g) = state.inner.lock() else {
            return;
        };
        g.bounds != current
    };

    if needs_sync {
        if let Ok(bounds) = sync_overlay_bounds(&window) {
            if let Ok(mut g) = app.state::<AppState>().inner.lock() {
                g.bounds = bounds;
            }
        }
    }
}
