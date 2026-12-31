# Solar Invaders (Unity 2D)

A lightweight, warm-toned retro pixel-art Space Invaders game built for **Unity 2D (2022.3 LTS or Unity 6)**.

## Quick Start

1. Open **Unity Hub** and click **Add > Add project from disk**.
2. Select this `UnityProject` folder. (Unity automatically generates `Library/` and imports all sprites with crisp Point filtering.)
3. In the Unity top menu, click **Solar Invaders > Build Playable Scene**.
   - This creates `Assets/Configs/` ScriptableObject assets (`Sunset`, `Amber CRT`, `Terracotta` palettes + `DefaultWaveConfig`) and builds `Assets/Scenes/MainGame.unity`.
4. Press **Play**!

## Controls & Settings

- **Move:** `A` / `D` or `Left` / `Right` Arrow keys (touch helpers exposed on `PlayerController`)
- **Shoot:** `Space` / `Up` Arrow / Left Click
- **Start / Restart:** `Space` or `Enter`
- **Pause & Settings:** `Escape` or `P`
- **Cycle Difficulty (when paused):** `V` (`Easy` / `Normal` / `Hard`)
- **Cycle Warm Palette:** `Tab` (`Sunset` / `Amber CRT` / `Terracotta`)
- **Toggle CRT Scanlines:** `C`
- **Mute / Unmute Audio:** `M`

## What's Inside

- `Assets/Sprites/` — 15 crisp pixel-art PNGs (player ship, 3 invader types with 2 walk frames, UFO, bullets, bunker brick, explosion, 3 power-up capsules).
- `Assets/Scripts/` — Flat, simple C# scripts: `GameManager`, `PlayerController`, `InvaderManager`, `Invader`, `UfoSaucer`, `Bullet`, `BunkerBlock`, `PowerUp`, `JuiceFX`, `RetroAudio`, `PaletteConfig`, `WaveConfig`.
- `Assets/Editor/` — `PixelSpriteImporter` and one-click `AutoSetupScene` builder.
