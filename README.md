<div align="center">

# ✨ Monlight Studio

**3D Optical Diamond-Stardust & Jewelry-Facet Global Mouse Effects Studio for Windows**  
**Windows 轻量级 3D 光学钻石星沙全局鼠标特效工坊 —— 192 款纯数学手绘光效 · 仅 `~1.6 MB` · 办公零打扰**

[![Live Web Demo](https://img.shields.io/badge/%E2%9C%A8_Live_Web_Demo-%E5%85%8D%E5%AE%89%E8%A3%85%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-06b6d4?style=for-the-badge)](https://wuy165.github.io/monlight/)
[![Download Portable](https://img.shields.io/badge/%F0%9F%93%A6_Windows_Portable-~1.6_MB-8b5cf6?style=for-the-badge)](https://github.com/WUY165/monlight/releases/latest)
[![简体中文文档](https://img.shields.io/badge/%F0%9F%93%96_%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-README-f59e0b?style=for-the-badge)](./README.zh-CN.md)

![Platform](https://img.shields.io/badge/Windows-10%20%7C%2011%20(x64)-0078D6?style=flat-square&logo=windows)
![Tech](https://img.shields.io/badge/Tauri_2-Rust_%2B_Canvas_2D-dea584?style=flat-square&logo=rust)
![FPS](https://img.shields.io/badge/High_DPI-120_FPS_Zero_ShadowBlur-10b981?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-38bdf8?style=flat-square)

> 🌐 **No `.exe` download required!** Click **[✨ Live Web Demo (免安装在线试玩)](https://wuy165.github.io/monlight/)** to try all **192 procedural stardust effects & the full Studio UI** right inside your browser (PC / Mac / Mobile).

<a href="https://wuy165.github.io/monlight/">
  <img src="./.github/assets/hero-showcase.webp" width="100%" alt="Monlight 4-Scene Hero Showcase: 3D Stardust Christmas Tree, Reindeer Sleigh Turn, Gargantua Blackhole Disk, and Desktop Mascots" />
</a>

</div>

---

## ✨ Why Monlight?

- **192 Procedural Studio Effects in `~1.6 MB` (Zero Image / Audio Asset Bloat)**
  - **165 Core Vault Effects**: 28 Jewelry-Facet Static Pointers, 30 3D Stardust-Crowned Dynamic Companions, 40 Expressive Desktop Mascots (Pets), 23 Smoothed Silk & Cosmic Trails, 16 Optical Hit Bursts, and 18 Interactive Desktop Playgrounds (including Gargantua 3D Accretion Disk, Supernova Gravity Sand, 16-Segment Spirit Koi, and 17 Zodiac & Four-Guardian Constellations with a 3-ring 3D Armillary Astrolabe).
  - **27 Seasonal 3D Diamond-Stardust Specials (`06 Xmas Tree`)**: Cinema-grade `0.55–1.20px` 3D perspective Stardust Christmas Tree, Articulated 3D Reindeer Sleigh Cruise, Shakeable 3D Blizzard Snowglobe, Sky-Drawn Stardust Ribbon Bells, Unfolding Holographic Star-Gifts, Festive Mascots, and Web Audio Celesta Chimes.
  - **10 Curated One-Click Bundles** + Custom Bundle Saving + Instant FIFO Vault Equipping.
- **🛡️ Smart Office Focus Shield (`Focus` Mode — Zero Daily Annoyance)**
  - **Automatic App vs. Desktop Detection**: Recognizes when your cursor is inside work apps/browsers vs. the uncovered Windows Desktop — auto-muting sounds, hiding scroll-wheel particles, and softening hit-burst scale inside apps so it never blocks text, while restoring full visual & audio power instantly on the Desktop.
  - **Studio Self-Isolation & Text-Selection Guard**: Suppresses overlay bursts inside Monlight's own UI and automatically cancels hold-charge rings whenever you drag `> 12px` to select text.
  - **One-Click Global Mute (`🔊 / 🔇`) & Game Auto-Pause**: Toggle mute from the Studio header, System Tray, or Settings; auto-pauses during D3D exclusive or borderless fullscreen games.
- **⚡ Engineered for High-DPI `120fps` & `0fps` Idle Sleep**
  - **Tauri 2 + Rust + Win32** click-through overlay (`PerMonitorV2` `1:1` coordinate alignment on `100%`–`250%` High-DPI displays) + optional **`0ms` Win32 hardware static cursor**.
  - **Zero `ctx.shadowBlur` & Zero Per-Frame `ctx.filter`**: Pre-baked GPU bloom stamps, cached optical stardust pins, and zero-GC reusable `Float32Array` ribbon geometry.
  - **Tiered Idle Sleep**: Drops to `12fps` gentle breathing after `3s` idle and **`0fps` deep sleep** after `30s`.

---

## 🚀 Quick Start

### 1. Try Instantly in Browser (Zero Install)
👉 Open **[https://wuy165.github.io/monlight/](https://wuy165.github.io/monlight/)** to launch the full **Monlight Studio** right in your browser — browse all 192 effects, curated bundles, and interact live on the dark aurora stage (no download required).

### 2. Run Windows Portable Package (`~1.6 MB`)
Extract `Monlight_v1.0.1_Portable_x64.zip` from **[Releases](https://github.com/WUY165/monlight/releases/latest)** (keeping `Monlight_v1.0.1.exe` alongside `WebView2Loader.dll`) and double-click `Monlight_v1.0.1.exe`. Portable settings are stored cleanly in `./data/` without polluting `%APPDATA%`.

### 3. Build from Source
```bash
pnpm install
pnpm build
cd src-tauri
cargo test
cargo build --release --features custom-protocol
```

---

## ⌨️ Shortcuts & Tray Controls

- **`Ctrl + Alt + M`** *(customizable)*: Global pause / resume toggle.
- **Double-Tap `Esc`** *(inside Studio)*: Emergency restore for hidden system arrow or bumper/stealth modes.
- **System Tray**: Left-click the tray icon to open the Studio window directly; right-click for quick access to Pause, Office Focus Shield, Mute All Sounds, Preset Bundles, Hide Windows Arrow, Start with Windows, and Language (`简体中文` / `English`).

---

## 🔒 Security Transparency & FAQ

- **Why does Windows SmartScreen show an "Unrecognized App" prompt on first launch?**
  - Monlight is an unsigned indie open-source tool using a Win32 low-level mouse hook (`WH_MOUSE_LL`) solely to read cursor coordinates and clicks. Click **More info → Run anyway**. Monlight contains **zero keyboard hooks, zero network requests, and zero telemetry** — 100% offline and auditable from source.
- **How to restore the Windows cursor if Monlight was force-killed in Task Manager?**
  - Monlight restores system cursors automatically on exit and panic. If force-terminated while *Hide Windows Arrow* was enabled, simply **re-launch Monlight once and Quit via the Tray**, or go to `Windows Settings → Mouse → Additional mouse settings → Pointers → Use Default → OK`.
- **System & Multi-Monitor Support**
  - Supports **Windows 10 / 11 (x64)** with Microsoft Edge WebView2 Runtime (pre-installed on Windows 11). Calibrated `1:1` for single displays (`100%`–`250%` High DPI) and multi-monitor setups with matching DPI scale factors.

---

## 📄 License

Released under the [MIT License](./LICENSE).
