use crate::{cursor, storage};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;

pub fn append_diagnostic_log(tag: &str, detail: &str) {
    if let Ok(dir) = storage::resolve_data_dir() {
        let _ = fs::create_dir_all(&dir);
        if let Ok(mut file) = OpenOptions::new().create(true).append(true).open(dir.join("crash.log")) {
            let ts = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .map(|d| d.as_secs())
                .unwrap_or(0);
            let _ = writeln!(file, "[{ts}] [{tag}] {detail}");
        }
    }
}

pub fn install_panic_hook() {
    let default_hook = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        cursor::restore_system_cursors();
        append_diagnostic_log("PANIC", &info.to_string());
        default_hook(info);
    }));
}

#[cfg(windows)]
pub fn focus_existing_instance_if_running() -> bool {
    use windows::Win32::Foundation::{CloseHandle, BOOL, HWND, LPARAM};
    use windows::Win32::System::Threading::{
        OpenProcess, TerminateProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE, PROCESS_TERMINATE,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        EnumWindows, GetClassNameW, GetWindowTextW, GetWindowThreadProcessId, IsIconic,
        SetForegroundWindow, ShowWindow, SW_RESTORE, SW_SHOW,
    };

    const CURRENT_STUDIO_TITLE: &str = concat!("Monlight Studio v", env!("CARGO_PKG_VERSION"));

    struct ScanState {
        self_pid: u32,
        same_ver_hwnd: isize,
        stale_pids: Vec<u32>,
    }

    unsafe extern "system" fn scan_monlight_cb(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let st = &mut *(lparam.0 as *mut ScanState);
        let mut cls_buf = [0u16; 64];
        let cls_len = GetClassNameW(hwnd, &mut cls_buf);
        if cls_len == 0 || String::from_utf16_lossy(&cls_buf[..cls_len as usize]) != "Tauri Window" {
            return BOOL(1);
        }
        let mut title_buf = [0u16; 128];
        let len = GetWindowTextW(hwnd, &mut title_buf);
        if len <= 0 {
            return BOOL(1);
        }
        let title = String::from_utf16_lossy(&title_buf[..len as usize]);
        let mut win_pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut win_pid));
        if win_pid == 0 || win_pid == st.self_pid {
            return BOOL(1);
        }
        if title == CURRENT_STUDIO_TITLE {
            st.same_ver_hwnd = hwnd.0 as isize;
            return BOOL(0);
        }
        if (title.starts_with("Monlight Studio ") || title == "Monlight Overlay")
            && !st.stale_pids.contains(&win_pid)
        {
            st.stale_pids.push(win_pid);
        }
        BOOL(1)
    }

    let mut scan = ScanState {
        self_pid: std::process::id(),
        same_ver_hwnd: 0,
        stale_pids: Vec::new(),
    };
    unsafe {
        let _ = EnumWindows(Some(scan_monlight_cb), LPARAM(&mut scan as *mut ScanState as isize));
        if scan.same_ver_hwnd != 0 {
            let hwnd = HWND(scan.same_ver_hwnd as *mut core::ffi::c_void);
            let _ = ShowWindow(hwnd, SW_SHOW);
            if IsIconic(hwnd).as_bool() {
                let _ = ShowWindow(hwnd, SW_RESTORE);
            }
            let _ = SetForegroundWindow(hwnd);
            return true;
        }
        if !scan.stale_pids.is_empty() {
            for pid in scan.stale_pids {
                if let Ok(hproc) = OpenProcess(PROCESS_TERMINATE | PROCESS_SYNCHRONIZE, false, pid) {
                    let _ = TerminateProcess(hproc, 0);
                    let _ = WaitForSingleObject(hproc, 800);
                    let _ = CloseHandle(hproc);
                }
            }
            cursor::restore_system_cursors();
        }
    }
    false
}

#[cfg(not(windows))]
pub fn focus_existing_instance_if_running() -> bool {
    false
}

#[cfg(windows)]
pub fn is_webview2_profile_locked(profile_dir: &Path) -> bool {
    use std::os::windows::fs::OpenOptionsExt;
    let lockfile = profile_dir.join("EBWebView").join("lockfile");
    if !lockfile.exists() {
        return false;
    }
    OpenOptions::new()
        .read(true)
        .write(true)
        .share_mode(0)
        .open(&lockfile)
        .is_err()
}

#[cfg(not(windows))]
pub fn is_webview2_profile_locked(_profile_dir: &Path) -> bool {
    false
}

fn cleanup_stale_instance_dirs(local_app_data: &Path, base_id: &str) {
    let prefix = format!("{base_id}.instance-");
    if let Ok(entries) = fs::read_dir(local_app_data) {
        for entry in entries.flatten() {
            let p = entry.path();
            let matches = p.file_name().and_then(|s| s.to_str()).is_some_and(|n| n.starts_with(&prefix));
            if matches && !is_webview2_profile_locked(&p) {
                let _ = fs::remove_dir_all(&p);
            }
        }
    }
}

/// If `%LOCALAPPDATA%\<base_id>\EBWebView\lockfile` is held by an orphaned or other-desktop
/// WebView2 process (even though no Monlight Studio window exists on the current desktop),
/// returns an isolated identifier so WebView2 starts cleanly instead of aborting (`0xc0000409`).
pub fn resolve_safe_identifier(base_id: &str) -> Option<String> {
    let local_app_data = std::env::var_os("LOCALAPPDATA").map(std::path::PathBuf::from)?;
    cleanup_stale_instance_dirs(&local_app_data, base_id);
    let primary = local_app_data.join(base_id);
    if is_webview2_profile_locked(&primary) {
        let fallback = format!("{base_id}.instance-{}", std::process::id());
        append_diagnostic_log("WARN", &format!("Primary EBWebView locked; using {fallback}"));
        return Some(fallback);
    }
    None
}

pub fn report_fatal_startup_error(err_msg: &str) {
    cursor::restore_system_cursors();
    append_diagnostic_log("FATAL_BUILD", err_msg);
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        use windows::core::PCWSTR;
        use windows::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR, MB_OK};
        let body = format!("Monlight 启动初始化失败，已记录至 data/crash.log：\n\n{err_msg}");
        let body_w: Vec<u16> = std::ffi::OsStr::new(&body).encode_wide().chain(std::iter::once(0)).collect();
        let title_w: Vec<u16> = std::ffi::OsStr::new("Monlight Startup Error").encode_wide().chain(std::iter::once(0)).collect();
        unsafe {
            let _ = MessageBoxW(None, PCWSTR(body_w.as_ptr()), PCWSTR(title_w.as_ptr()), MB_OK | MB_ICONERROR);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_locked_webview2_profile_and_recovers() {
        let root = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .expect("workspace root")
            .join("data")
            .join(".test-tmp")
            .join("webview2-guard");
        let _ = fs::remove_dir_all(&root);
        let eb = root.join("app.monlight.desktop").join("EBWebView");
        fs::create_dir_all(&eb).expect("create eb dir");
        assert!(!is_webview2_profile_locked(&root.join("app.monlight.desktop")));
        #[cfg(windows)]
        {
            use std::os::windows::fs::OpenOptionsExt;
            let lock_path = eb.join("lockfile");
            let held = OpenOptions::new()
                .create(true)
                .truncate(false)
                .read(true)
                .write(true)
                .share_mode(0)
                .open(&lock_path)
                .expect("hold lockfile");
            assert!(is_webview2_profile_locked(&root.join("app.monlight.desktop")));
            drop(held);
            assert!(!is_webview2_profile_locked(&root.join("app.monlight.desktop")));
        }
        let _ = fs::remove_dir_all(&root);
    }
}
