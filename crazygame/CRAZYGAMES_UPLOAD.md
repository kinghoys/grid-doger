# Grid Dodger 3D — CrazyGames Developer Setup

This folder (`crazygame/`) contains the complete self-contained HTML5 / WebGL (Three.js r147) game build and cover artwork for CrazyGames Developer Portal & QA Tool submission.

## Game Features
- **Adventure Campaign (100 Levels across 5 Worlds + Endless Overdrive 101+)**: 1–3 Star Medal ratings, dynamic weather (`Clear Sky`, `Sunny Heat`, `Heavy Rain`, `Thunderstorm`), choreographed drop patterns, 4-wall laser turrets, crumbling tiles, and lethal fire traps.
- **Endless Survival Mode**: 10×10 arena with randomized wave weather shifts, escalating intensity, and banked Stars.
- **VS AI Arena**: Two selectable sub-modes — **Star Collect** (`5 / 10 / 15 ★`) and **To Death (KO)** — with Normal / Pro AI, mutual Bump Shoves, and `Space` / `⚡` Shockwave blasts.
- **Hangar (10 Dark Multi-Color Bot Skins + 5 Animated 3D GLB Pets)**: Live unblurred 3D showcase with dual orbital rings, aura particles, and gameplay Pet passives.

## Mandatory Cover Art (`crazygame/covers/`)
Upload these 3 exact-size covers in the CrazyGames Portal **Covers** step (exclude `covers/` from the game `.zip`):
- `covers/cover_landscape_1920x1080.png` — **16:9 Landscape** (`1920×1080`)
- `covers/cover_portrait_800x1200.png` — **2:3 Portrait** (`800×1200`)
- `covers/cover_square_800x800.png` — **1:1 Square** (`800×800`)

## CrazyGames Technical & Quality Compliance
- **Onboarding & Touch Support**: Visual start-of-play Controls Toast (`#controls-toast`) appears on match start and skips automatically on first move/swipe or after `4.2s`. Supports keyboard, touch D-Pad, and touch swipe gestures.
- **Keyboard Layout & Restricted Keys**: Uses physical `e.code` + `navigator.keyboard.getLayoutMap()` for automatic QWERTY/AZERTY (`WASD`/`ZQSD`) support, avoids `Escape` and `Ctrl/Cmd+W`, and disables canvas context menu.
- **SDK v3 Lifecycle (`sdk-wrapper.js`)**: `init()`, `loadingStart()`, `loadingStop()`, `gameplayStart()`, `gameplayStop()`, `happytime()`, `requestAd("midgame" | "rewarded")`, `addSettingsChangeListener` (`muteAudio`), and automatic `visibilitychange` background pause & audio mute.

## Upload-Ready Archive
A clean `.zip` excluding `covers/` and `.md` files is built at `grid-dodger-3d-crazygames.zip` alongside `crazygame/`. To test locally:
```powershell
python -m http.server 8770 --bind 127.0.0.1 --directory "C:\Users\kingsai\.gemini\antigravity\scratch\grid-dodger-ai\crazygame"
```
