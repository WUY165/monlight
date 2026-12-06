use serde::{Deserialize, Serialize};
use std::sync::Mutex;

pub const BUILTIN_RECIPE_IDS: &[&str] = &[
    "bundle-fu",
    "bundle-bamboo",
    "bundle-phoenix",
    "bundle-volt",
    "bundle-mecha",
    "bundle-sakura",
    "bundle-cosmos",
    "bundle-frost",
    "bundle-pet-cat",
    "bundle-sp-star",
];

pub fn is_builtin_recipe_id(id: &str) -> bool {
    BUILTIN_RECIPE_IDS.contains(&id)
}

pub fn builtin_recipe_name(id: &str, lang: &str) -> &'static str {
    if lang == "en" {
        match id {
            "bundle-fu" => "Lucky Fu",
            "bundle-bamboo" => "Jade Blade",
            "bundle-phoenix" => "Flame Phoenix",
            "bundle-volt" => "Cyber Katana",
            "bundle-mecha" => "4D Mecha",
            "bundle-sakura" => "Sakura Whirl",
            "bundle-cosmos" => "Lunar Nova",
            "bundle-frost" => "Surfing Frost",
            "bundle-pet-cat" => "Calico Mascot",
            "bundle-sp-star" => "Zodiac Crest",
            _ => "Monlight Bundle",
        }
    } else {
        match id {
            "bundle-fu" => "岁岁添福 (Lucky Fu)",
            "bundle-bamboo" => "剑影翠竹 (Jade Blade)",
            "bundle-phoenix" => "赤凰涅槃 (Flame Phoenix)",
            "bundle-volt" => "霓虹赛博斩 (Cyber Katana)",
            "bundle-mecha" => "四维机甲魂 (4D Mecha)",
            "bundle-sakura" => "绯樱舞蝶 (Sakura Whirl)",
            "bundle-cosmos" => "浑仪超新星 (Lunar Nova)",
            "bundle-frost" => "极光破浪帆 (Surfing Frost)",
            "bundle-pet-cat" => "甜心萌猫喵 (Calico Mascot)",
            "bundle-sp-star" => "十二星图奇境 (Zodiac Crest)",
            _ => "内置精选套餐",
        }
    }
}

fn default_language() -> String {
    "zh-CN".to_string()
}

fn default_one() -> f64 {
    1.0
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub schema_version: u8,
    pub active_recipe_id: String,
    pub paused: bool,
    pub toggle_hotkey: String,
    pub auto_start: bool,
    pub pause_on_fullscreen: bool,
    #[serde(default)]
    pub hide_system_cursor: bool,
    #[serde(default)]
    pub static_native_cursor: bool,
    #[serde(default = "default_true")]
    pub desktop_special_only: bool,
    #[serde(default = "default_true")]
    pub office_focus_shield: bool,
    #[serde(default)]
    pub mute_sounds: bool,
    #[serde(default = "default_one")]
    pub effect_scale: f64,
    #[serde(default = "default_one")]
    pub effect_opacity: f64,
    #[serde(default)]
    pub show_hotspot_pinpoint: bool,
    #[serde(default = "default_language")]
    pub language: String,
    #[serde(default)]
    pub ui_theme: Option<String>,
    #[serde(default)]
    pub vault_loadout: Option<serde_json::Value>,
    #[serde(default)]
    pub custom_bundles: Option<serde_json::Value>,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            schema_version: 1,
            active_recipe_id: "bundle-cosmos".to_string(),
            paused: false,
            toggle_hotkey: "Ctrl+Alt+M".to_string(),
            auto_start: false,
            pause_on_fullscreen: true,
            hide_system_cursor: false,
            static_native_cursor: false,
            desktop_special_only: true,
            office_focus_shield: true,
            mute_sounds: false,
            effect_scale: 1.0,
            effect_opacity: 1.0,
            show_hotspot_pinpoint: false,
            language: default_language(),
            ui_theme: Some("aurora".to_string()),
            vault_loadout: None,
            custom_bundles: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct EffectRecipe {
    pub schema_version: u8,
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub builtin: Option<bool>,
    pub layers: serde_json::Value,
    #[serde(default)]
    pub studio: Option<serde_json::Value>,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct VirtualDesktopBounds {
    pub x: i32,
    pub y: i32,
    pub width: i32,
    pub height: i32,
    pub scale_factor: f64,
}

impl Default for VirtualDesktopBounds {
    fn default() -> Self {
        Self {
            x: 0,
            y: 0,
            width: 1920,
            height: 1080,
            scale_factor: 1.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PointerInputEvent {
    pub kind: String,
    pub x: f64,
    pub y: f64,
    pub timestamp_ms: u64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub button: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub delta_y: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub on_desktop: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct AppStateEvent {
    pub paused: bool,
    pub reason: String,
    pub active_recipe_id: String,
}

#[derive(Debug, Clone)]
pub struct RuntimeState {
    pub settings: AppSettings,
    pub paused_by_user: bool,
    pub paused_by_fullscreen: bool,
    pub bounds: VirtualDesktopBounds,
    pub overlay_ready: bool,
}

impl RuntimeState {
    pub fn from_settings(settings: AppSettings) -> Self {
        let paused_by_user = settings.paused;
        Self {
            settings,
            paused_by_user,
            paused_by_fullscreen: false,
            bounds: VirtualDesktopBounds::default(),
            overlay_ready: false,
        }
    }

    pub fn effective_state(&self) -> AppStateEvent {
        let fs_pause = self.settings.pause_on_fullscreen && self.paused_by_fullscreen;
        let (paused, reason) = if self.paused_by_user {
            (true, "user")
        } else if fs_pause {
            (true, "fullscreen")
        } else {
            (false, "none")
        };
        AppStateEvent {
            paused,
            reason: reason.to_string(),
            active_recipe_id: self.settings.active_recipe_id.clone(),
        }
    }
}

pub struct AppState {
    pub inner: Mutex<RuntimeState>,
}

impl AppState {
    pub fn new(settings: AppSettings) -> Self {
        Self {
            inner: Mutex::new(RuntimeState::from_settings(settings)),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dual_flag_pause_never_unpauses_user_when_exiting_fullscreen() {
        let mut rt = RuntimeState::from_settings(AppSettings::default());
        assert!(!rt.effective_state().paused);
        assert_eq!(rt.effective_state().reason, "none");

        rt.paused_by_fullscreen = true;
        assert!(rt.effective_state().paused);
        assert_eq!(rt.effective_state().reason, "fullscreen");

        rt.paused_by_user = true;
        assert_eq!(rt.effective_state().reason, "user");

        rt.paused_by_fullscreen = false;
        assert!(rt.effective_state().paused);
        assert_eq!(rt.effective_state().reason, "user");
    }
}
