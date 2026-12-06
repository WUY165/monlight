use crate::state::EffectRecipe;
use std::sync::atomic::{AtomicBool, AtomicIsize, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager, WebviewWindow};

static OVERLAY_HWND: AtomicIsize = AtomicIsize::new(0);
static COMPOSER_HWND: AtomicIsize = AtomicIsize::new(0);
static SPECIAL_MODE_ACTIVE: AtomicBool = AtomicBool::new(false);
static DESKTOP_SPECIAL_ONLY: AtomicBool = AtomicBool::new(true);
static FOCUS_SHIELD_ACTIVE: AtomicBool = AtomicBool::new(true);
static WAS_DESKTOP_Z: AtomicBool = AtomicBool::new(false);

const HIT_CACHE_TTL: Duration = Duration::from_millis(35);
const HIT_CACHE_RADIUS_PX: i32 = 48;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PointerSurface {
    pub on_desktop: bool,
    pub on_composer: bool,
}

#[derive(Debug, Clone, Copy)]
struct HitCacheEntry {
    x: i32,
    y: i32,
    at: Instant,
    composer_hwnd: isize,
    full_scan: bool,
    surface: PointerSurface,
}

static HIT_CACHE: OnceLock<Mutex<Option<HitCacheEntry>>> = OnceLock::new();

fn hit_cache_slot() -> &'static Mutex<Option<HitCacheEntry>> {
    HIT_CACHE.get_or_init(|| Mutex::new(None))
}

pub fn invalidate_hit_cache() {
    if let Ok(mut guard) = hit_cache_slot().lock() {
        *guard = None;
    }
}

fn is_cache_reusable(
    entry: HitCacheEntry,
    x: i32,
    y: i32,
    now: Instant,
    composer_hwnd: isize,
    full_scan: bool,
) -> bool {
    entry.composer_hwnd == composer_hwnd
        && entry.full_scan == full_scan
        && now.saturating_duration_since(entry.at) < HIT_CACHE_TTL
        && (x - entry.x).abs() <= HIT_CACHE_RADIUS_PX
        && (y - entry.y).abs() <= HIT_CACHE_RADIUS_PX
}

pub fn is_desktop_isolation_active() -> bool {
    SPECIAL_MODE_ACTIVE.load(Ordering::Relaxed) && DESKTOP_SPECIAL_ONLY.load(Ordering::Relaxed)
}

pub fn set_focus_shield_active(active: bool) {
    if FOCUS_SHIELD_ACTIVE.swap(active, Ordering::Relaxed) != active {
        invalidate_hit_cache();
    }
}

pub fn set_window_handles(overlay: isize, composer: isize) {
    OVERLAY_HWND.store(overlay, Ordering::Relaxed);
    COMPOSER_HWND.store(composer, Ordering::Relaxed);
    invalidate_hit_cache();
}

pub fn is_monlight_window(raw: isize) -> bool {
    raw != 0 && (raw == OVERLAY_HWND.load(Ordering::Relaxed) || raw == COMPOSER_HWND.load(Ordering::Relaxed))
}

pub fn sync_flags_for_recipe(recipe: &EffectRecipe, only_desktop: bool) -> bool {
    let is_special = recipe
        .studio
        .as_ref()
        .and_then(|s| s.get("mode"))
        .and_then(|v| v.as_str())
        == Some("special");
    SPECIAL_MODE_ACTIVE.store(is_special, Ordering::Relaxed);
    DESKTOP_SPECIAL_ONLY.store(only_desktop, Ordering::Relaxed);
    invalidate_hit_cache();
    is_special && only_desktop
}

pub fn sync_flags_for_recipe_id(recipe_id: &str, only_desktop: bool) -> bool {
    if recipe_id == "bundle-sp-star" {
        SPECIAL_MODE_ACTIVE.store(true, Ordering::Relaxed);
        DESKTOP_SPECIAL_ONLY.store(only_desktop, Ordering::Relaxed);
        invalidate_hit_cache();
        return only_desktop;
    }
    if let Ok(customs) = crate::storage::list_user_recipes() {
        if let Some(found) = customs.iter().find(|r| r.id == recipe_id) {
            return sync_flags_for_recipe(found, only_desktop);
        }
    }
    SPECIAL_MODE_ACTIVE.store(false, Ordering::Relaxed);
    DESKTOP_SPECIAL_ONLY.store(only_desktop, Ordering::Relaxed);
    invalidate_hit_cache();
    false
}

#[cfg(windows)]
unsafe fn class_name_string(hwnd: windows::Win32::Foundation::HWND) -> String {
    use windows::Win32::UI::WindowsAndMessaging::GetClassNameW;
    let mut buf = [0u16; 96];
    let len = GetClassNameW(hwnd, &mut buf);
    if len <= 0 {
        return String::new();
    }
    String::from_utf16_lossy(&buf[..len as usize])
}

#[cfg(windows)]
fn is_desktop_class(cls: &str) -> bool {
    matches!(cls, "Progman" | "WorkerW" | "SysListView32" | "SHELLDLL_DefView")
}

#[cfg(windows)]
unsafe fn is_cloaked(hwnd: windows::Win32::Foundation::HWND) -> bool {
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    let mut cloaked: u32 = 0;
    let ok = DwmGetWindowAttribute(
        hwnd,
        DWMWA_CLOAKED,
        (&mut cloaked as *mut u32).cast(),
        std::mem::size_of::<u32>() as u32,
    )
    .is_ok();
    ok && cloaked != 0
}

#[cfg(windows)]
unsafe fn window_visual_rect(hwnd: windows::Win32::Foundation::HWND) -> Option<windows::Win32::Foundation::RECT> {
    use windows::Win32::Foundation::RECT;
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_EXTENDED_FRAME_BOUNDS};
    use windows::Win32::UI::WindowsAndMessaging::GetWindowRect;
    let mut r = RECT::default();
    if DwmGetWindowAttribute(
        hwnd,
        DWMWA_EXTENDED_FRAME_BOUNDS,
        (&mut r as *mut RECT).cast(),
        std::mem::size_of::<RECT>() as u32,
    )
    .is_err()
        && GetWindowRect(hwnd, &mut r).is_err()
    {
        return None;
    }
    if r.right - r.left <= 2 || r.bottom - r.top <= 2 {
        return None;
    }
    Some(r)
}

#[cfg(windows)]
fn compute_pointer_surface(x: i32, y: i32, composer_raw: isize, full_scan: bool) -> PointerSurface {
    use windows::Win32::Foundation::{BOOL, HWND, LPARAM};
    use windows::Win32::UI::WindowsAndMessaging::{
        EnumWindows, GetWindowLongPtrW, IsIconic, IsWindowVisible, GWL_EXSTYLE, WS_EX_TRANSPARENT,
    };

    // Fast O(1) short-circuit when neither desktop isolation nor focus shield needs full window scan.
    if !full_scan {
        if composer_raw == 0 {
            return PointerSurface { on_desktop: true, on_composer: false };
        }
        let comp_hwnd = HWND(composer_raw as *mut core::ffi::c_void);
        let over_composer_bounds = unsafe {
            IsWindowVisible(comp_hwnd).as_bool()
                && !IsIconic(comp_hwnd).as_bool()
                && window_visual_rect(comp_hwnd)
                    .is_some_and(|r| x >= r.left && x < r.right && y >= r.top && y < r.bottom)
        };
        if !over_composer_bounds {
            return PointerSurface { on_desktop: true, on_composer: false };
        }
    }

    #[repr(C)]
    struct HitCtx {
        x: i32,
        y: i32,
        overlay: isize,
        composer: isize,
        surface: PointerSurface,
    }

    unsafe extern "system" fn enum_cb(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let ctx = &mut *(lparam.0 as *mut HitCtx);
        let raw = hwnd.0 as isize;
        if raw == ctx.overlay || !IsWindowVisible(hwnd).as_bool() || IsIconic(hwnd).as_bool() {
            return BOOL(1);
        }
        if raw == ctx.composer && ctx.composer != 0 {
            if let Some(r) = window_visual_rect(hwnd) {
                if ctx.x >= r.left && ctx.x < r.right && ctx.y >= r.top && ctx.y < r.bottom {
                    ctx.surface = PointerSurface { on_desktop: false, on_composer: true };
                    return BOOL(0);
                }
            }
            return BOOL(1);
        }
        let cls = class_name_string(hwnd);
        if is_desktop_class(&cls) {
            if let Some(r) = window_visual_rect(hwnd) {
                if ctx.x >= r.left && ctx.x < r.right && ctx.y >= r.top && ctx.y < r.bottom {
                    ctx.surface = PointerSurface { on_desktop: true, on_composer: false };
                    return BOOL(0);
                }
            }
            return BOOL(1);
        }
        if is_cloaked(hwnd) {
            return BOOL(1);
        }
        let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
        if (ex & WS_EX_TRANSPARENT.0 as isize) != 0 {
            return BOOL(1);
        }
        if let Some(r) = window_visual_rect(hwnd) {
            if ctx.x >= r.left && ctx.x < r.right && ctx.y >= r.top && ctx.y < r.bottom {
                ctx.surface = PointerSurface { on_desktop: false, on_composer: false };
                return BOOL(0);
            }
        }
        BOOL(1)
    }

    let mut ctx = HitCtx {
        x,
        y,
        overlay: OVERLAY_HWND.load(Ordering::Relaxed),
        composer: composer_raw,
        surface: PointerSurface { on_desktop: true, on_composer: false },
    };
    unsafe {
        let _ = EnumWindows(Some(enum_cb), LPARAM(&mut ctx as *mut HitCtx as isize));
    }
    ctx.surface
}

#[cfg(not(windows))]
fn compute_pointer_surface(_x: i32, _y: i32, _composer_raw: isize, _full_scan: bool) -> PointerSurface {
    PointerSurface { on_desktop: true, on_composer: false }
}

pub fn probe_pointer_surface(x: i32, y: i32, force_refresh: bool) -> PointerSurface {
    let composer_raw = COMPOSER_HWND.load(Ordering::Relaxed);
    let full_scan = is_desktop_isolation_active() || FOCUS_SHIELD_ACTIVE.load(Ordering::Relaxed);
    let now = Instant::now();
    if !force_refresh {
        if let Ok(guard) = hit_cache_slot().lock() {
            if let Some(entry) = *guard {
                if is_cache_reusable(entry, x, y, now, composer_raw, full_scan) {
                    return entry.surface;
                }
            }
        }
    }
    let surface = compute_pointer_surface(x, y, composer_raw, full_scan);
    if let Ok(mut guard) = hit_cache_slot().lock() {
        *guard = Some(HitCacheEntry {
            x,
            y,
            at: now,
            composer_hwnd: composer_raw,
            full_scan,
            surface,
        });
    }
    surface
}

#[allow(dead_code)]
pub fn is_point_on_desktop(x: i32, y: i32) -> bool {
    probe_pointer_surface(x, y, true).on_desktop
}

#[cfg(windows)]
fn find_lowest_app_hwnd(overlay_raw: isize) -> Option<windows::Win32::Foundation::HWND> {
    use windows::Win32::Foundation::{BOOL, HWND, LPARAM};
    use windows::Win32::UI::WindowsAndMessaging::{
        EnumWindows, GetWindowLongPtrW, IsIconic, IsWindowVisible, GWL_EXSTYLE, WS_EX_TOOLWINDOW,
        WS_EX_TOPMOST, WS_EX_TRANSPARENT,
    };

    #[repr(C)]
    struct ZCtx {
        overlay: isize,
        composer: isize,
        last_app: Option<HWND>,
    }

    unsafe extern "system" fn enum_z(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let ctx = &mut *(lparam.0 as *mut ZCtx);
        let raw = hwnd.0 as isize;
        if raw == ctx.overlay || !IsWindowVisible(hwnd).as_bool() || IsIconic(hwnd).as_bool() {
            return BOOL(1);
        }
        let cls = class_name_string(hwnd);
        if is_desktop_class(&cls)
            || matches!(cls.as_str(), "Shell_TrayWnd" | "Shell_SecondaryTrayWnd" | "NotifyIconOverflowWindow" | "Windows.UI.Core.CoreWindow")
        {
            return BOOL(1);
        }
        let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
        if (ex & WS_EX_TOPMOST.0 as isize) != 0 {
            return BOOL(1);
        }
        if raw != ctx.composer && (ex & (WS_EX_TOOLWINDOW.0 | WS_EX_TRANSPARENT.0) as isize) != 0 {
            return BOOL(1);
        }
        if is_cloaked(hwnd) || window_visual_rect(hwnd).is_none() {
            return BOOL(1);
        }
        ctx.last_app = Some(hwnd);
        BOOL(1)
    }

    let mut ctx = ZCtx {
        overlay: overlay_raw,
        composer: COMPOSER_HWND.load(Ordering::Relaxed),
        last_app: None,
    };
    unsafe {
        let _ = EnumWindows(Some(enum_z), LPARAM(&mut ctx as *mut ZCtx as isize));
    }
    ctx.last_app
}

#[cfg(windows)]
pub fn apply_overlay_z_mode(window: &WebviewWindow) {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::UI::WindowsAndMessaging::{
        GetWindow, GetWindowLongPtrW, SetWindowPos, GW_HWNDNEXT, GWL_EXSTYLE, HWND_NOTOPMOST,
        HWND_TOP, HWND_TOPMOST, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOOWNERZORDER, SWP_NOSIZE,
        WS_EX_TOPMOST,
    };

    let Ok(raw) = window.hwnd() else { return };
    let hwnd = HWND(raw.0);
    let flags = SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER;

    if is_desktop_isolation_active() {
        let switched_to_desktop = !WAS_DESKTOP_Z.swap(true, Ordering::Relaxed);
        unsafe {
            let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
            if switched_to_desktop || (ex & WS_EX_TOPMOST.0 as isize) != 0 {
                let _ = window.set_always_on_top(false);
                let _ = SetWindowPos(hwnd, HWND_NOTOPMOST, 0, 0, 0, 0, flags);
            }
            if let Some(after_hwnd) = find_lowest_app_hwnd(raw.0 as isize) {
                let already_there = GetWindow(after_hwnd, GW_HWNDNEXT).ok() == Some(hwnd);
                if !already_there {
                    let _ = SetWindowPos(hwnd, after_hwnd, 0, 0, 0, 0, flags);
                }
            } else {
                let _ = SetWindowPos(hwnd, HWND_TOP, 0, 0, 0, 0, flags);
            }
        }
    } else if WAS_DESKTOP_Z.swap(false, Ordering::Relaxed) {
        let _ = window.set_always_on_top(true);
        unsafe {
            let _ = SetWindowPos(hwnd, HWND_TOPMOST, 0, 0, 0, 0, flags);
        }
    }
}

#[cfg(not(windows))]
pub fn apply_overlay_z_mode(window: &WebviewWindow) {
    let _ = window.set_always_on_top(!is_desktop_isolation_active());
}

pub fn sync_overlay_z_order(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("overlay") {
        apply_overlay_z_mode(&window);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn desktop_isolation_activates_only_in_special_mode_when_enabled() {
        let special = EffectRecipe {
            schema_version: 1,
            id: "studio-active".to_string(),
            name: "Special".to_string(),
            description: None,
            builtin: Some(false),
            layers: serde_json::json!({}),
            studio: Some(serde_json::json!({ "mode": "special" })),
        };
        assert!(sync_flags_for_recipe(&special, true));
        assert!(is_desktop_isolation_active());
        assert!(!sync_flags_for_recipe(&special, false));
        assert!(!is_desktop_isolation_active());

        let dynamic = EffectRecipe {
            studio: Some(serde_json::json!({ "mode": "dynamic" })),
            ..special
        };
        assert!(!sync_flags_for_recipe(&dynamic, true));
        assert!(!is_desktop_isolation_active());
    }

    #[test]
    fn hit_cache_reuses_within_ttl_and_radius_and_invalidates_cleanly() {
        let t0 = Instant::now();
        let entry = HitCacheEntry {
            x: 500,
            y: 300,
            at: t0,
            composer_hwnd: 42,
            full_scan: true,
            surface: PointerSurface { on_desktop: false, on_composer: true },
        };
        assert!(is_cache_reusable(entry, 520, 310, t0 + Duration::from_millis(12), 42, true));
        assert!(!is_cache_reusable(entry, 520, 310, t0 + Duration::from_millis(40), 42, true));
        assert!(!is_cache_reusable(entry, 580, 300, t0 + Duration::from_millis(10), 42, true));
        assert!(!is_cache_reusable(entry, 500, 300, t0 + Duration::from_millis(10), 99, true));
        assert!(!is_cache_reusable(entry, 500, 300, t0 + Duration::from_millis(10), 42, false));

        if let Ok(mut g) = hit_cache_slot().lock() {
            *g = Some(entry);
        }
        invalidate_hit_cache();
        assert!(hit_cache_slot().lock().unwrap().is_none());
    }
}
