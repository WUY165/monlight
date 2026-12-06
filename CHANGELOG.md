# Changelog — Monlight

All notable public releases of **Monlight** are documented in this file.

---

## [v1.0.1] - 2026-12-06 (Pointer Alignment Hardening)

### Fixed
- **Intermittent top-left offset**: the global mouse hook now reads the true physical cursor position (`GetPhysicalCursorPos`) at dispatch time instead of trusting `MSLLHOOKSTRUCT.pt`, which Windows can report in DPI-virtualized (logical) coordinates while the pointer is over DPI-unaware windows.
- **Self-healing overlay viewport**: the overlay re-syncs its canvas size whenever WebView2 silently changes its CSS viewport or device-pixel-ratio (sleep/resume, display changes), so effects can no longer drift after the app has been running for a while.
- **Concentric effects**: static pointers and dynamic companions are now drawn exactly on the pointer tip, concentric with click bursts and trails (mascots keep their small follow offset).

---
## [v1.0.0] - 2026-12-06 (Initial Open-Source Release)

### Highlights
- **192 Pure-Canvas Studio Effects (`~3.4 MB` Core, Zero Image/Audio Asset Bloat)**:
  - **165 Permanent Vault Effects**: 28 Jewelry-Facet Static Pointers, 30 3D Stardust-Crowned Dynamic Companions, 40 Expressive Desktop Mascots (Pets), 23 Smoothed Silk & Cosmic Trails, 16 Optical Hit Bursts, and 18 Interactive Desktop Playgrounds (including 17 Zodiac & Four-Guardian Constellations with a 3-ring counter-rotating 3D Armillary Astrolabe).
  - **27 Seasonal 3D Diamond-Stardust Specials (`06 Xmas Tree`)**: Perspective `0.55–1.20px` 3D Stardust Christmas Tree, Articulated 3D Reindeer Sleigh Cruise, Shakeable 3D Blizzard Snowglobe, Sky-Drawn Stardust Ribbon Bells, Unfolding Holographic Star-Gifts, Festive Mascots, and Synthesized Web Audio Chimes.
  - **10 Curated One-Click Bundles** + Custom Bundle Saving + Instant FIFO Vault Equipping.
- **Smart Office Focus Shield (`🛡️ Focus`) & Non-Intrusive Daily UX**:
  - Automatically distinguishes work app/browser windows from the uncovered Windows Desktop (`35ms` cached Win32 hit-testing) — auto-muting sounds, hiding wheel particles, and softening hit-burst scale inside apps while restoring full visual & audio power on the Desktop.
  - Automatic Studio self-isolation, `> 12px` text-selection drag guard, 3-way One-Click Global Mute (`🔊 / 🔇`), and borderless/exclusive fullscreen game auto-pause.
- **High-DPI `120fps` Win32 + Tauri 2 Engine**:
  - PerMonitorV2 `1:1` coordinate alignment on High-DPI displays (`100%`–`250%`), optional `0ms` Win32 hardware static cursor rasterization, full-state hidden system cursor (`OCR_NORMAL` / `OCR_IBEAM` / `OCR_HAND`), and panic/exit cursor safety recovery.
  - Zero `ctx.shadowBlur` & zero per-frame `ctx.filter` on the hot path, zero-GC reusable `Float32Array` ribbon geometry, tiered idle sleep (`12fps` at `3s` → `0fps` at `30s`), and WebView2 profile lock-conflict self-healing.
