use crate::error::AppError;
use crate::state::{AppState, PointerInputEvent, VirtualDesktopBounds};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{mpsc, Arc, Mutex, OnceLock};
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter, Manager};

#[cfg(windows)]
use windows::Win32::Foundation::{LPARAM, LRESULT, POINT, WPARAM};
#[cfg(windows)]
use windows::Win32::UI::WindowsAndMessaging::{
    CallNextHookEx, DispatchMessageW, GetCursorPos, GetMessageW, PostThreadMessageW,
    SetWindowsHookExW, TranslateMessage, UnhookWindowsHookEx, HHOOK, MSG, MSLLHOOKSTRUCT,
    WH_MOUSE_LL, WM_LBUTTONDOWN, WM_LBUTTONUP, WM_MBUTTONDOWN, WM_MBUTTONUP, WM_MOUSEMOVE,
    WM_MOUSEWHEEL, WM_QUIT, WM_RBUTTONDOWN, WM_RBUTTONUP,
};

#[derive(Debug, Clone, Copy)]
enum RawMouseEvent {
    Move { x: i32, y: i32, ts: u64 },
    Button { kind: &'static str, button: &'static str, x: i32, y: i32, ts: u64 },
    Wheel { x: i32, y: i32, delta_y: f64, ts: u64 },
}

static HOOK_TX: OnceLock<mpsc::SyncSender<RawMouseEvent>> = OnceLock::new();
static WAS_OVERLAY_ACTIVE: AtomicBool = AtomicBool::new(true);

pub struct MouseHookGuard {
    running: Arc<AtomicBool>,
    #[cfg(windows)]
    hook_thread_id: u32,
}

impl Drop for MouseHookGuard {
    fn drop(&mut self) {
        self.running.store(false, Ordering::SeqCst);
        #[cfg(windows)]
        unsafe {
            let _ = PostThreadMessageW(self.hook_thread_id, WM_QUIT, WPARAM(0), LPARAM(0));
        }
    }
}

pub fn normalize_pointer_coords(
    raw_x: i32,
    raw_y: i32,
    bounds: &VirtualDesktopBounds,
) -> (f64, f64) {
    let scale = bounds.scale_factor.max(0.5);
    (
        (raw_x - bounds.x) as f64 / scale,
        (raw_y - bounds.y) as f64 / scale,
    )
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

#[cfg(windows)]
unsafe extern "system" fn low_level_mouse_proc(
    code: i32,
    wparam: WPARAM,
    lparam: LPARAM,
) -> LRESULT {
    if code >= 0 {
        let info = *(lparam.0 as *const MSLLHOOKSTRUCT);
        let msg = wparam.0 as u32;
        let ts = now_ms();
        let (x, y) = (info.pt.x, info.pt.y);
        let ev = match msg {
            WM_MOUSEMOVE => Some(RawMouseEvent::Move { x, y, ts }),
            WM_LBUTTONDOWN => Some(RawMouseEvent::Button { kind: "down", button: "left", x, y, ts }),
            WM_LBUTTONUP => Some(RawMouseEvent::Button { kind: "up", button: "left", x, y, ts }),
            WM_RBUTTONDOWN => Some(RawMouseEvent::Button { kind: "down", button: "right", x, y, ts }),
            WM_RBUTTONUP => Some(RawMouseEvent::Button { kind: "up", button: "right", x, y, ts }),
            WM_MBUTTONDOWN => Some(RawMouseEvent::Button { kind: "down", button: "middle", x, y, ts }),
            WM_MBUTTONUP => Some(RawMouseEvent::Button { kind: "up", button: "middle", x, y, ts }),
            WM_MOUSEWHEEL => {
                let wheel_delta = ((info.mouseData >> 16) as i16) as f64;
                Some(RawMouseEvent::Wheel { x, y, delta_y: -wheel_delta, ts })
            }
            _ => None,
        };
        if let (Some(raw_ev), Some(tx)) = (ev, HOOK_TX.get()) {
            let _ = tx.try_send(raw_ev);
        }
    }
    CallNextHookEx(HHOOK::default(), code, wparam, lparam)
}

#[cfg(windows)]
fn maybe_bounce_cursor(raw_x: i32, raw_y: i32, bounds: &VirtualDesktopBounds) {
    if !crate::cursor::is_bumper_active() || bounds.width < 120 || bounds.height < 120 {
        return;
    }
    static LAST_BOUNCE: OnceLock<Mutex<Instant>> = OnceLock::new();
    let lock = LAST_BOUNCE.get_or_init(|| Mutex::new(Instant::now() - Duration::from_secs(1)));
    let Ok(mut last) = lock.lock() else {
        return;
    };
    if last.elapsed() < Duration::from_millis(180) {
        return;
    }
    let min_x = bounds.x + 2;
    let max_x = bounds.x + bounds.width - 3;
    let min_y = bounds.y + 2;
    let max_y = bounds.y + bounds.height - 3;
    let mut nx = raw_x;
    let mut ny = raw_y;
    let mut hit = false;
    if raw_x <= min_x { nx = bounds.x + 36; hit = true; }
    else if raw_x >= max_x { nx = bounds.x + bounds.width - 37; hit = true; }
    if raw_y <= min_y { ny = bounds.y + 36; hit = true; }
    else if raw_y >= max_y { ny = bounds.y + bounds.height - 37; hit = true; }
    if hit {
        *last = Instant::now();
        unsafe {
            let _ = windows::Win32::UI::WindowsAndMessaging::SetCursorPos(nx, ny);
        }
    }
}

#[cfg(not(windows))]
fn maybe_bounce_cursor(_raw_x: i32, _raw_y: i32, _bounds: &VirtualDesktopBounds) {}

/// Replaces hook-reported coordinates with the true physical cursor position.
/// `MSLLHOOKSTRUCT.pt` can be DPI-virtualized (logical) while the pointer is over
/// DPI-unaware windows, which made effects intermittently jump toward the top-left.
#[cfg(windows)]
fn with_physical_cursor(raw: RawMouseEvent) -> RawMouseEvent {
    let mut pt = POINT::default();
    if unsafe { windows::Win32::UI::WindowsAndMessaging::GetPhysicalCursorPos(&mut pt) }.is_err() {
        return raw;
    }
    let (x, y) = (pt.x, pt.y);
    match raw {
        RawMouseEvent::Move { ts, .. } => RawMouseEvent::Move { x, y, ts },
        RawMouseEvent::Button { kind, button, ts, .. } => RawMouseEvent::Button { kind, button, x, y, ts },
        RawMouseEvent::Wheel { delta_y, ts, .. } => RawMouseEvent::Wheel { x, y, delta_y, ts },
    }
}

#[cfg(not(windows))]
fn with_physical_cursor(raw: RawMouseEvent) -> RawMouseEvent {
    raw
}

fn emit_raw_event(app: &AppHandle, raw: RawMouseEvent) {
    let raw = with_physical_cursor(raw);
    let (paused, bounds) = {
        let state = app.state::<AppState>();
        let Ok(guard) = state.inner.lock() else {
            return;
        };
        (guard.effective_state().paused, guard.bounds)
    };
    if paused {
        return;
    }
    let (raw_x, raw_y, ts_now) = match raw {
        RawMouseEvent::Move { x, y, ts }
        | RawMouseEvent::Button { x, y, ts, .. }
        | RawMouseEvent::Wheel { x, y, ts, .. } => (x, y, ts),
    };
    let force_refresh = !matches!(raw, RawMouseEvent::Move { .. });
    let surface = crate::desktop_guard::probe_pointer_surface(raw_x, raw_y, force_refresh);
    let suppress_overlay = surface.on_composer
        || (crate::desktop_guard::is_desktop_isolation_active() && !surface.on_desktop);
    if suppress_overlay {
        if WAS_OVERLAY_ACTIVE.swap(false, Ordering::Relaxed) {
            let leave = PointerInputEvent {
                kind: "leave".to_string(),
                x: -1.0,
                y: -1.0,
                timestamp_ms: ts_now,
                button: None,
                delta_y: None,
                on_desktop: None,
            };
            let _ = app.emit_to("overlay", "pointer://event", leave);
        }
        return;
    }
    WAS_OVERLAY_ACTIVE.store(true, Ordering::Relaxed);
    if let RawMouseEvent::Move { x, y, .. } = raw {
        maybe_bounce_cursor(x, y, &bounds);
    }
    let on_desk = Some(surface.on_desktop);
    let payload = match raw {
        RawMouseEvent::Move { x, y, ts } => {
            let (nx, ny) = normalize_pointer_coords(x, y, &bounds);
            PointerInputEvent {
                kind: "move".to_string(),
                x: nx,
                y: ny,
                timestamp_ms: ts,
                button: None,
                delta_y: None,
                on_desktop: on_desk,
            }
        }
        RawMouseEvent::Button { kind, button, x, y, ts } => {
            let (nx, ny) = normalize_pointer_coords(x, y, &bounds);
            PointerInputEvent {
                kind: kind.to_string(),
                x: nx,
                y: ny,
                timestamp_ms: ts,
                button: Some(button.to_string()),
                delta_y: None,
                on_desktop: on_desk,
            }
        }
        RawMouseEvent::Wheel { x, y, delta_y, ts } => {
            let (nx, ny) = normalize_pointer_coords(x, y, &bounds);
            PointerInputEvent {
                kind: "wheel".to_string(),
                x: nx,
                y: ny,
                timestamp_ms: ts,
                button: None,
                delta_y: Some(delta_y),
                on_desktop: on_desk,
            }
        }
    };
    let _ = app.emit_to("overlay", "pointer://event", payload);
}

#[cfg(windows)]
pub fn emit_current_cursor_pos(app: &AppHandle) {
    let mut pt = POINT::default();
    let ok = unsafe {
        let prev = windows::Win32::UI::HiDpi::SetThreadDpiAwarenessContext(
            windows::Win32::UI::HiDpi::DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2,
        );
        let res = GetCursorPos(&mut pt).is_ok();
        if !prev.0.is_null() {
            let _ = windows::Win32::UI::HiDpi::SetThreadDpiAwarenessContext(prev);
        }
        res
    };
    if ok {
        emit_raw_event(app, RawMouseEvent::Move { x: pt.x, y: pt.y, ts: now_ms() });
    }
}

#[cfg(not(windows))]
pub fn emit_current_cursor_pos(_app: &AppHandle) {}

fn spawn_dispatcher(app: AppHandle, rx: mpsc::Receiver<RawMouseEvent>, running: Arc<AtomicBool>) {
    thread::spawn(move || {
        #[cfg(windows)]
        unsafe {
            let _ = windows::Win32::UI::HiDpi::SetThreadDpiAwarenessContext(
                windows::Win32::UI::HiDpi::DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2,
            );
        }
        // Ultra-short 1.5ms coalescing (~666Hz) with eager queue draining keeps cursor lag minimal.
        let min_interval = Duration::from_micros(1500);
        let mut last_move_emit = Instant::now() - Duration::from_millis(10);
        let mut pending_move: Option<(i32, i32, u64)> = None;

        while running.load(Ordering::Relaxed) {
            let wait = if pending_move.is_some() {
                min_interval
                    .saturating_sub(last_move_emit.elapsed())
                    .max(Duration::from_millis(1))
            } else {
                Duration::from_millis(50)
            };
            match rx.recv_timeout(wait) {
                Ok(first) => {
                    let mut newest_move: Option<(i32, i32, u64)> = None;
                    let mut trailing_event: Option<RawMouseEvent> = None;
                    match first {
                        RawMouseEvent::Move { x, y, ts } => newest_move = Some((x, y, ts)),
                        other => trailing_event = Some(other),
                    }
                    if trailing_event.is_none() {
                        while let Ok(next_ev) = rx.try_recv() {
                            match next_ev {
                                RawMouseEvent::Move { x, y, ts } => newest_move = Some((x, y, ts)),
                                other => {
                                    trailing_event = Some(other);
                                    break;
                                }
                            }
                        }
                    }
                    if let Some((x, y, ts)) = newest_move {
                        if trailing_event.is_some() || last_move_emit.elapsed() >= min_interval {
                            pending_move = None;
                            last_move_emit = Instant::now();
                            emit_raw_event(&app, RawMouseEvent::Move { x, y, ts });
                        } else {
                            pending_move = Some((x, y, ts));
                        }
                    }
                    if let Some(other) = trailing_event {
                        if let Some((px, py, pts)) = pending_move.take() {
                            last_move_emit = Instant::now();
                            emit_raw_event(&app, RawMouseEvent::Move { x: px, y: py, ts: pts });
                        }
                        emit_raw_event(&app, other);
                    }
                }
                Err(mpsc::RecvTimeoutError::Timeout) => {
                    if last_move_emit.elapsed() >= min_interval {
                        if let Some((px, py, pts)) = pending_move.take() {
                            last_move_emit = Instant::now();
                            emit_raw_event(&app, RawMouseEvent::Move { x: px, y: py, ts: pts });
                        }
                    }
                }
                Err(mpsc::RecvTimeoutError::Disconnected) => break,
            }
        }
    });
}

pub fn start_mouse_hook(app: AppHandle) -> Result<MouseHookGuard, AppError> {
    let running = Arc::new(AtomicBool::new(true));
    let (tx, rx) = mpsc::sync_channel::<RawMouseEvent>(512);
    let _ = HOOK_TX.set(tx);

    #[cfg(windows)]
    {
        let (tid_tx, tid_rx) = mpsc::channel::<Result<u32, AppError>>();
        thread::spawn(move || unsafe {
            let _ = windows::Win32::UI::HiDpi::SetThreadDpiAwarenessContext(
                windows::Win32::UI::HiDpi::DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2,
            );
            let tid = windows::Win32::System::Threading::GetCurrentThreadId();
            let hook = match SetWindowsHookExW(WH_MOUSE_LL, Some(low_level_mouse_proc), None, 0) {
                Ok(h) => h,
                Err(e) => {
                    let _ = tid_tx.send(Err(AppError::with_details(
                        "MON_3001_HOOK_INIT_FAILED",
                        "Failed to install WH_MOUSE_LL hook",
                        e.to_string(),
                    )));
                    return;
                }
            };
            let _ = tid_tx.send(Ok(tid));
            let mut msg = MSG::default();
            while GetMessageW(&mut msg, None, 0, 0).as_bool() {
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }
            let _ = UnhookWindowsHookEx(hook);
        });
        let hook_thread_id = tid_rx
            .recv_timeout(Duration::from_secs(3))
            .map_err(|_| AppError::new("MON_3001_HOOK_INIT_FAILED", "Mouse hook thread timeout"))??;
        spawn_dispatcher(app, rx, Arc::clone(&running));
        Ok(MouseHookGuard {
            running,
            hook_thread_id,
        })
    }

    #[cfg(not(windows))]
    {
        spawn_dispatcher(app, rx, Arc::clone(&running));
        Ok(MouseHookGuard { running })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_negative_multi_monitor_coords_with_dpi() {
        let bounds = VirtualDesktopBounds {
            x: -1920,
            y: -120,
            width: 3840,
            height: 1200,
            scale_factor: 1.5,
        };
        let (x, y) = normalize_pointer_coords(-1920, -120, &bounds);
        assert!((x - 0.0).abs() < 1e-6);
        assert!((y - 0.0).abs() < 1e-6);

        let (x2, y2) = normalize_pointer_coords(0, 180, &bounds);
        assert!((x2 - 1280.0).abs() < 1e-6);
        assert!((y2 - 200.0).abs() < 1e-6);
    }
}
