use crate::state::EffectRecipe;
use std::sync::atomic::{AtomicBool, Ordering};

static BUMPER_ACTIVE: AtomicBool = AtomicBool::new(false);
static NATIVE_STATIC_ENABLED: AtomicBool = AtomicBool::new(false);

pub fn is_bumper_active() -> bool {
    BUMPER_ACTIVE.load(Ordering::Relaxed)
}

pub fn set_bumper_active(active: bool) {
    BUMPER_ACTIVE.store(active, Ordering::Relaxed);
}

pub fn set_native_static_enabled(enabled: bool) {
    NATIVE_STATIC_ENABLED.store(enabled, Ordering::Relaxed);
}

pub fn extract_recipe_cursor(recipe: &EffectRecipe, hide_system_cursor: bool) -> (String, String) {
    if let Some(studio) = &recipe.studio {
        let mode = studio.get("mode").and_then(|v| v.as_str()).unwrap_or("static");
        let special = studio.get("specialId").and_then(|v| v.as_str()).unwrap_or("");
        set_bumper_active(mode == "special" && special == "cursor-bumper");
        if (mode == "special" && special == "stealth-invisible") || hide_system_cursor {
            return ("invisible".to_string(), "#ffffff".to_string());
        }
        return ("none".to_string(), "#22d3ee".to_string());
    }
    set_bumper_active(false);
    if hide_system_cursor {
        ("invisible".to_string(), "#ffffff".to_string())
    } else {
        ("none".to_string(), "#22d3ee".to_string())
    }
}

#[cfg(windows)]
fn render_invisible_pixels() -> [u8; 32 * 32 * 4] {
    let mut buf = [0u8; 32 * 32 * 4];
    for idx in (0..buf.len()).step_by(4) {
        buf[idx + 3] = 1; // 1/255 alpha makes arrow invisible without disabling cursor hit testing
    }
    buf
}

#[cfg(windows)]
pub fn get_system_cursor_size() -> u32 {
    use windows::Win32::UI::WindowsAndMessaging::{GetSystemMetrics, SM_CXCURSOR};
    let raw = unsafe { GetSystemMetrics(SM_CXCURSOR) };
    (raw.max(32) as u32).min(96)
}

#[cfg(not(windows))]
pub fn get_system_cursor_size() -> u32 {
    32
}

#[cfg(windows)]
fn set_bgra_system_cursor(
    width: u32,
    height: u32,
    hotspot_x: u32,
    hotspot_y: u32,
    bgra: &[u8],
    cover_all_interactive: bool,
) {
    use windows::Win32::Foundation::BOOL;
    use windows::Win32::Graphics::Gdi::{
        CreateBitmap, CreateDIBSection, DeleteObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB,
        DIB_RGB_COLORS, HDC,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        CopyIcon, CreateIconIndirect, SetSystemCursor, HCURSOR, ICONINFO, OCR_HAND, OCR_IBEAM,
        OCR_NORMAL,
    };

    unsafe {
        let bmi = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: width as i32,
                biHeight: -(height as i32),
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB.0,
                ..Default::default()
            },
            ..Default::default()
        };
        let mut bits: *mut core::ffi::c_void = std::ptr::null_mut();
        let Ok(hcolor) = CreateDIBSection(HDC::default(), &bmi, DIB_RGB_COLORS, &mut bits, None, 0) else {
            return;
        };
        if !bits.is_null() {
            std::ptr::copy_nonoverlapping(bgra.as_ptr(), bits as *mut u8, bgra.len());
        }
        let stride = (width.div_ceil(16) * 2) as usize;
        let mask_bytes = vec![0u8; stride * height as usize];
        let hmask = CreateBitmap(width as i32, height as i32, 1, 1, Some(mask_bytes.as_ptr() as *const _));
        let info = ICONINFO {
            fIcon: BOOL(0),
            xHotspot: hotspot_x.min(width.saturating_sub(1)),
            yHotspot: hotspot_y.min(height.saturating_sub(1)),
            hbmMask: hmask,
            hbmColor: hcolor,
        };
        if let Ok(hicon) = CreateIconIndirect(&info) {
            if cover_all_interactive {
                for extra_id in [OCR_IBEAM, OCR_HAND] {
                    if let Ok(cloned) = CopyIcon(hicon) {
                        let _ = SetSystemCursor(HCURSOR(cloned.0), extra_id);
                    }
                }
            }
            let _ = SetSystemCursor(HCURSOR(hicon.0), OCR_NORMAL);
        }
        let _ = DeleteObject(hmask);
        let _ = DeleteObject(hcolor);
    }
}

#[cfg(windows)]
pub fn apply_custom_static_cursor(width: u32, height: u32, hotspot_x: u32, hotspot_y: u32, rgba: Vec<u8>) {
    if width == 0 || height == 0 || width > 128 || height > 128 {
        return;
    }
    let expected = (width * height * 4) as usize;
    if rgba.len() != expected {
        return;
    }
    let mut bgra = vec![0u8; expected];
    for (src, dst) in rgba.as_chunks::<4>().0.iter().zip(bgra.as_chunks_mut::<4>().0.iter_mut()) {
        let alpha = src[3] as u16;
        // Premultiplied-friendly or straight BGRA with clean non-zero edge handling
        dst[0] = ((src[2] as u16 * alpha + 127) / 255) as u8;
        dst[1] = ((src[1] as u16 * alpha + 127) / 255) as u8;
        dst[2] = ((src[0] as u16 * alpha + 127) / 255) as u8;
        dst[3] = src[3];
    }
    NATIVE_STATIC_ENABLED.store(true, Ordering::Relaxed);
    set_bgra_system_cursor(width, height, hotspot_x, hotspot_y, &bgra, false);
}

#[cfg(not(windows))]
pub fn apply_custom_static_cursor(_width: u32, _height: u32, _hotspot_x: u32, _hotspot_y: u32, _rgba: Vec<u8>) {}

#[cfg(windows)]
pub fn apply_system_cursor(style: &str, _hex_color: &str) {
    if style != "invisible" {
        if !NATIVE_STATIC_ENABLED.load(Ordering::Relaxed) {
            restore_system_cursors();
        }
        return;
    }
    let pixels = render_invisible_pixels();
    set_bgra_system_cursor(32, 32, 16, 16, &pixels, true);
}

#[cfg(not(windows))]
pub fn apply_system_cursor(_style: &str, _hex_color: &str) {}

#[cfg(windows)]
pub fn restore_system_cursors() {
    use windows::Win32::UI::WindowsAndMessaging::{
        SystemParametersInfoW, SPI_SETCURSORS, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS,
    };
    NATIVE_STATIC_ENABLED.store(false, Ordering::Relaxed);
    unsafe {
        let _ = SystemParametersInfoW(SPI_SETCURSORS, 0, None, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0));
    }
}

#[cfg(not(windows))]
pub fn restore_system_cursors() {
    NATIVE_STATIC_ENABLED.store(false, Ordering::Relaxed);
}

pub fn sync_cursor_for_recipe_id(recipe_id: &str, paused: bool, hide_system_cursor: bool) {
    if paused {
        set_bumper_active(false);
        restore_system_cursors();
        return;
    }
    if let Ok(customs) = crate::storage::list_user_recipes() {
        if let Some(found) = customs.iter().find(|r| r.id == recipe_id) {
            let mode = found
                .studio
                .as_ref()
                .and_then(|s| s.get("mode"))
                .and_then(|v| v.as_str())
                .unwrap_or("static");
            if mode != "static" && NATIVE_STATIC_ENABLED.load(Ordering::Relaxed) {
                NATIVE_STATIC_ENABLED.store(false, Ordering::Relaxed);
            }
            let (style, color) = extract_recipe_cursor(found, hide_system_cursor);
            apply_system_cursor(&style, &color);
            return;
        }
    }
    set_bumper_active(false);
    if hide_system_cursor {
        apply_system_cursor("invisible", "#ffffff");
    } else if !NATIVE_STATIC_ENABLED.load(Ordering::Relaxed) {
        restore_system_cursors();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn studio_recipe(mode: &str, special_id: &str) -> EffectRecipe {
        EffectRecipe {
            schema_version: 1,
            id: "studio-active".to_string(),
            name: "Studio Test".to_string(),
            description: None,
            builtin: Some(false),
            layers: serde_json::json!({}),
            studio: Some(serde_json::json!({ "mode": mode, "specialId": special_id })),
        }
    }

    #[test]
    fn studio_cursor_respects_hide_system_cursor_flag() {
        let static_r = studio_recipe("static", "firework-spark");
        assert_eq!(extract_recipe_cursor(&static_r, true).0, "invisible");
        assert_eq!(extract_recipe_cursor(&static_r, false).0, "none");

        let stealth_r = studio_recipe("special", "stealth-invisible");
        assert_eq!(extract_recipe_cursor(&stealth_r, false).0, "invisible");

        let bumper_r = studio_recipe("special", "cursor-bumper");
        assert_eq!(extract_recipe_cursor(&bumper_r, true).0, "invisible");
        assert!(is_bumper_active());
    }

    #[test]
    fn system_cursor_size_is_within_safe_bounds() {
        let size = get_system_cursor_size();
        assert!((32..=96).contains(&size));
    }
}
