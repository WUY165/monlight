use crate::error::AppError;
use crate::state::{is_builtin_recipe_id, AppSettings, EffectRecipe};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

static STORAGE_LOCK: Mutex<()> = Mutex::new(());

pub fn resolve_data_dir() -> Result<PathBuf, AppError> {
    if let Ok(override_dir) = std::env::var("MONLIGHT_DATA_DIR") {
        if !override_dir.trim().is_empty() {
            return Ok(PathBuf::from(override_dir));
        }
    }

    #[cfg(debug_assertions)]
    {
        let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        let root = manifest_dir.parent().unwrap_or(&manifest_dir);
        Ok(root.join("data"))
    }

    #[cfg(not(debug_assertions))]
    {
        let exe = std::env::current_exe().map_err(|e| {
            AppError::with_details("MON_2001_STORAGE_READ_FAILED", "Cannot locate executable", e.to_string())
        })?;
        let dir = exe.parent().ok_or_else(|| {
            AppError::new("MON_2001_STORAGE_READ_FAILED", "Executable has no parent directory")
        })?;
        Ok(dir.join("data"))
    }
}

pub fn validate_recipe_id(id: &str) -> Result<(), AppError> {
    if id.contains("..") || id.contains('/') || id.contains('\\') {
        return Err(AppError::with_details(
            "MON_2003_PATH_OUT_OF_BOUNDS",
            "Recipe ID contains illegal path traversal characters",
            id,
        ));
    }
    let bytes = id.as_bytes();
    let valid_len = !bytes.is_empty() && bytes.len() <= 64;
    let first_ok = bytes.first().is_some_and(|b| b.is_ascii_lowercase() || b.is_ascii_digit());
    let rest_ok = bytes.iter().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || *b == b'-');
    if !valid_len || !first_ok || !rest_ok {
        return Err(AppError::with_details(
            "MON_1001_INVALID_RECIPE",
            "Recipe ID must match ^[a-z0-9][a-z0-9-]{0,63}$",
            id,
        ));
    }
    Ok(())
}

pub fn validate_recipe_payload(recipe: &EffectRecipe) -> Result<(), AppError> {
    validate_recipe_id(&recipe.id)?;
    let name = recipe.name.trim();
    if recipe.schema_version != 1 || name.is_empty() || name.chars().count() > 48 || !recipe.layers.is_object() {
        return Err(AppError::with_details(
            "MON_1001_INVALID_RECIPE",
            "Recipe schemaVersion, name, or layers payload is invalid",
            &recipe.id,
        ));
    }
    Ok(())
}

pub fn validate_settings_payload(settings: &AppSettings) -> Result<(), AppError> {
    if settings.schema_version != 1 || settings.toggle_hotkey.trim().is_empty() {
        return Err(AppError::new(
            "MON_1002_INVALID_SETTINGS",
            "Settings schemaVersion must be 1 and toggleHotkey must not be empty",
        ));
    }
    if !settings.effect_scale.is_finite()
        || !(0.5..=2.0).contains(&settings.effect_scale)
        || !settings.effect_opacity.is_finite()
        || !(0.1..=1.0).contains(&settings.effect_opacity)
    {
        return Err(AppError::new(
            "MON_1002_INVALID_SETTINGS",
            "Settings effectScale or effectOpacity is out of bounds",
        ));
    }
    if validate_recipe_id(&settings.active_recipe_id).is_err() {
        return Err(AppError::with_details(
            "MON_1002_INVALID_SETTINGS",
            "Settings activeRecipeId is malformed",
            &settings.active_recipe_id,
        ));
    }
    Ok(())
}

#[cfg(windows)]
fn atomic_replace_file(tmp: &Path, dst: &Path) -> Result<(), AppError> {
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::Storage::FileSystem::{MoveFileExW, MOVEFILE_REPLACE_EXISTING, MOVEFILE_WRITE_THROUGH};
    let src_w: Vec<u16> = tmp.as_os_str().encode_wide().chain(std::iter::once(0)).collect();
    let dst_w: Vec<u16> = dst.as_os_str().encode_wide().chain(std::iter::once(0)).collect();
    unsafe {
        MoveFileExW(PCWSTR(src_w.as_ptr()), PCWSTR(dst_w.as_ptr()), MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)
            .map_err(|e| AppError::with_details("MON_2002_STORAGE_WRITE_FAILED", "Atomic replace failed", e.to_string()))
    }
}

#[cfg(not(windows))]
fn atomic_replace_file(tmp: &Path, dst: &Path) -> Result<(), AppError> {
    fs::rename(tmp, dst)
        .map_err(|e| AppError::with_details("MON_2002_STORAGE_WRITE_FAILED", "Failed to replace target file", e.to_string()))
}

fn atomic_write_json<T: serde::Serialize>(path: &Path, value: &T) -> Result<(), AppError> {
    let _guard = STORAGE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| {
            AppError::with_details("MON_2002_STORAGE_WRITE_FAILED", "Failed to create data directory", e.to_string())
        })?;
    }
    let body = serde_json::to_string_pretty(value).map_err(|e| {
        AppError::with_details("MON_2002_STORAGE_WRITE_FAILED", "Failed to serialize JSON", e.to_string())
    })?;
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, body).map_err(|e| {
        AppError::with_details("MON_2002_STORAGE_WRITE_FAILED", "Failed to write temp file", e.to_string())
    })?;
    let res = atomic_replace_file(&tmp, path);
    if res.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    res
}

pub fn has_saved_settings() -> bool {
    resolve_data_dir()
        .map(|dir| dir.join("settings.json").exists())
        .unwrap_or(false)
}

pub fn load_settings() -> Result<AppSettings, AppError> {
    let _guard = STORAGE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let path = resolve_data_dir()?.join("settings.json");
    if !path.exists() {
        return Ok(AppSettings::default());
    }
    let raw = fs::read_to_string(&path).map_err(|e| {
        AppError::with_details("MON_2001_STORAGE_READ_FAILED", "Failed to read settings.json", e.to_string())
    })?;
    Ok(serde_json::from_str::<AppSettings>(&raw).unwrap_or_default())
}

pub fn save_settings(settings: &AppSettings) -> Result<(), AppError> {
    validate_settings_payload(settings)?;
    let path = resolve_data_dir()?.join("settings.json");
    atomic_write_json(&path, settings)
}

pub fn list_user_recipes() -> Result<Vec<EffectRecipe>, AppError> {
    let _guard = STORAGE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let dir = resolve_data_dir()?.join("recipes");
    if !dir.exists() {
        return Ok(Vec::new());
    }
    let mut recipes = Vec::new();
    let entries = fs::read_dir(&dir).map_err(|e| {
        AppError::with_details("MON_2001_STORAGE_READ_FAILED", "Failed to list recipes dir", e.to_string())
    })?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) != Some("json") {
            continue;
        }
        if let Ok(raw) = fs::read_to_string(&path) {
            if let Ok(mut recipe) = serde_json::from_str::<EffectRecipe>(&raw) {
                let stem_ok = path.file_stem().and_then(|s| s.to_str()) == Some(recipe.id.as_str());
                if stem_ok && validate_recipe_payload(&recipe).is_ok() && !is_builtin_recipe_id(&recipe.id) {
                    recipe.builtin = Some(false);
                    recipes.push(recipe);
                }
            }
        }
    }
    recipes.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(recipes)
}

pub fn save_user_recipe(recipe: &EffectRecipe) -> Result<(), AppError> {
    validate_recipe_payload(recipe)?;
    if is_builtin_recipe_id(&recipe.id) {
        return Err(AppError::new("MON_1004_BUILTIN_READONLY", "Cannot overwrite built-in preset"));
    }
    let mut clean = recipe.clone();
    clean.builtin = Some(false);
    let path = resolve_data_dir()?.join("recipes").join(format!("{}.json", clean.id));
    atomic_write_json(&path, &clean)
}

pub fn delete_user_recipe(id: &str) -> Result<(), AppError> {
    validate_recipe_id(id)?;
    if is_builtin_recipe_id(id) {
        return Err(AppError::new("MON_1004_BUILTIN_READONLY", "Cannot delete built-in preset"));
    }
    let _guard = STORAGE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let path = resolve_data_dir()?.join("recipes").join(format!("{id}.json"));
    if !path.exists() {
        return Err(AppError::with_details("MON_1003_RECIPE_NOT_FOUND", "Recipe does not exist", id));
    }
    fs::remove_file(&path).map_err(|e| {
        AppError::with_details("MON_2002_STORAGE_WRITE_FAILED", "Failed to delete recipe", e.to_string())
    })
}

#[cfg(windows)]
pub fn set_windows_autostart(enabled: bool) -> Result<(), AppError> {
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::System::Registry::{
        RegCloseKey, RegDeleteValueW, RegOpenKeyExW, RegSetValueExW, HKEY, HKEY_CURRENT_USER,
        KEY_SET_VALUE, REG_SZ,
    };

    let subkey: Vec<u16> = std::ffi::OsStr::new("Software\\Microsoft\\Windows\\CurrentVersion\\Run")
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    let val_name: Vec<u16> = std::ffi::OsStr::new("Monlight")
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();

    unsafe {
        let mut hkey = HKEY::default();
        let open_res = RegOpenKeyExW(
            HKEY_CURRENT_USER,
            PCWSTR(subkey.as_ptr()),
            0,
            KEY_SET_VALUE,
            &mut hkey,
        );
        if open_res.is_err() {
            return Err(AppError::new("MON_3004_AUTOSTART_FAILED", "Failed to open HKCU Run registry key"));
        }
        let op_res = if enabled {
            let exe = std::env::current_exe().map_err(|e| {
                let _ = RegCloseKey(hkey);
                AppError::with_details("MON_3004_AUTOSTART_FAILED", "Cannot locate exe path", e.to_string())
            })?;
            let quoted = format!("\"{}\" --autostart", exe.display());
            let wide: Vec<u16> = std::ffi::OsStr::new(&quoted)
                .encode_wide()
                .chain(std::iter::once(0))
                .collect();
            let bytes = std::slice::from_raw_parts(wide.as_ptr() as *const u8, wide.len() * 2);
            RegSetValueExW(hkey, PCWSTR(val_name.as_ptr()), 0, REG_SZ, Some(bytes))
        } else {
            RegDeleteValueW(hkey, PCWSTR(val_name.as_ptr()))
        };
        let _ = RegCloseKey(hkey);
        if enabled && op_res.is_err() {
            return Err(AppError::new("MON_3004_AUTOSTART_FAILED", "Failed to update Windows autostart entry"));
        }
    }
    Ok(())
}

#[cfg(not(windows))]
pub fn set_windows_autostart(_enabled: bool) -> Result<(), AppError> {
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn workspace_test_dir(case: &str) -> PathBuf {
        let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .expect("workspace root")
            .to_path_buf();
        let dir = root.join("data").join(".test-tmp").join(case);
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).expect("create test dir");
        dir
    }

    #[test]
    fn blocks_path_traversal_and_builtin_overwrite() {
        assert_eq!(validate_recipe_id("../evil").unwrap_err().code, "MON_2003_PATH_OUT_OF_BOUNDS");
        assert_eq!(validate_recipe_id("a/b").unwrap_err().code, "MON_2003_PATH_OUT_OF_BOUNDS");
        let dir = workspace_test_dir("storage-guards");
        std::env::set_var("MONLIGHT_DATA_DIR", &dir);

        let builtin = EffectRecipe {
            schema_version: 1,
            id: "bundle-cosmos".to_string(),
            name: "Builtin".to_string(),
            description: None,
            builtin: Some(true),
            layers: serde_json::json!({}),
            studio: None,
        };
        assert_eq!(save_user_recipe(&builtin).unwrap_err().code, "MON_1004_BUILTIN_READONLY");
        assert_eq!(delete_user_recipe("bundle-cosmos").unwrap_err().code, "MON_1004_BUILTIN_READONLY");

        let bad_settings = AppSettings { toggle_hotkey: "  ".to_string(), ..AppSettings::default() };
        assert_eq!(save_settings(&bad_settings).unwrap_err().code, "MON_1002_INVALID_SETTINGS");
        let bad_scale = AppSettings { effect_scale: 9.0, ..AppSettings::default() };
        assert_eq!(save_settings(&bad_scale).unwrap_err().code, "MON_1002_INVALID_SETTINGS");
        let _ = fs::remove_dir_all(&dir);
    }
}
