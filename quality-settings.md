# Saved Quality Settings & Production Preferences

These production defaults were locked after `neck_v1` review and should be applied automatically to all future `"In This Town..."` 3D code-rendered videos.

## 1. Video & Rendering Specs
- **Resolution & Aspect Ratio:** `1080 x 1920` (`9:16` vertical), `30 fps`, deterministic `renderAtTime(t)`.
- **WebGLRenderer:** `antialias: true`, `preserveDrawingBuffer: true`, `SRGBColorSpace`, `ACESFilmicToneMapping` (`toneMappingExposure = 1.08`), `PCFShadowMap`.
- **Headless Capture Flags:** Include `--disable-backgrounding-occluded-windows`, `--disable-renderer-backgrounding`, `--disable-background-timer-throttling`, and isolated per-chunk `--user-data-dir` profiles for fast, reliable frame capture.
- **FFmpeg Encode (`h264_mf`):** `-vf "unsharp=3:3:0.45:3:3:0.0"`, `-b:v 8000k`, `-pix_fmt yuv420p`, `-c:a aac -b:a 192k -ar 44100`, `-movflags +faststart`.

## 2. Character Rig, Outlines & Lighting
- **Character Pop / Silhouette:** Inverted-hull dark ink outlines (`THREE.BackSide`, `#11141c`) on torso, arms, legs, rounded head, and open-ended cylinder neck (`neckOut`) so characters separate crisply from backgrounds.
- **Smooth Character Shading:** High-segment `HEAD_GEO` (`40` radial segments) and `NECK_GEO` (`36` radial segments) with `receiveShadow = false` on head, neck, and hair (still `castShadow = true`) to prevent pixelated shadow-acne bands on foreheads and necks.
- **Lighting Rig:** `HemisphereLight(0x9ee0ff, 0x5c8a3c, 1.25)` + `DirectionalLight(0xfff7e8, 2.25)` (`2048x2048` shadow map, `bias = -0.0012`, `normalBias = 0.045`) + back-rim `DirectionalLight(0xeef8ff, 0.72)` + `AmbientLight(0xffffff, 0.38)`.

## 3. Faces, Props & Sets
- **2D Inked Faces (`512x512` `CanvasTexture`):** Instant `0ms` expression snaps synced to narration beats (`smug`, `happy`, `euphoric_happy` with `^ ^` eyes + blush, `grin_wide`, `shocked_rich`, `angry_defiant`, `gasp_o`, `shocked_o`, `unimpressed_clench`, `stern_glare`, `shocked_cute`, `happy_calm`, `stern_clench`, `curious_wide`, `scowl_clench`). Half-lidded eyelids must use the character's exact `skinColor`.
- **Signboard Aspect Ratios:** Always match `CanvasTexture` pixel aspect ratio to the 3D sign plane dimensions (`768x512` for `3:2` signs, `1024x256` for `4:1` banners, `1024x400` for chalkboards).
- **Flicker-Free Mountains:** Use a single vertex-colored `ConeGeometry` (`flatShading: true`) for snow-capped mountains instead of overlapping rock/snow cones.

## 4. Camera, Pacing & Captions
- **Comfortable Framing:** Keep close-ups pulled back enough (`FOV 40°–48°`) so hats, hair, raised arms, and full foreground/background subjects aren't cramped or clipped.
- **Comedic Beats:** Hold ~`0.8s–1.0s` after big visual punchlines (e.g., neck shooting off-frame) before hard-cutting.
- **Captions:** Word-synced `#FFD82B` bold sans-serif (`~7.8%` of frame width) with thick black outer stroke (`~1.6%` width) and `70ms` pop-in scale (`1.14 -> 1.0`) at `Y = 74%`.

## 5. Narration & Audio (`v2` Locked Settings)
- **Neural TTS Engine:** Use Microsoft Edge Neural TTS (`Sec-MS-GEC v2`) instead of Windows SAPI for human-like pacing and inflection (`tests/test1/build_tts_neural.py`).
- **Multi-Voice Differentiation:**
  - **Narrator / MC:** `en-US-AndrewNeural` (bright youthful energetic register, base `+28Hz` to `+46Hz`, rate `+14%`–`+22%`) with clause-level pauses (`In this town,`, `Say it a lot!`, `Me?`, `I said... NO!`).
  - **Mayor:** `en-US-ChristopherNeural` (`+2Hz`, rate `+12%`) — authoritative adult, natural pitch (never overly deep).
  - **Bully:** `en-US-SteffanNeural` (`+0Hz`, rate `+12%`) — tough teen register (never monster-low).
  - **Classmates:** `en-US-BrianNeural` (`+18Hz`) and `en-US-GuyNeural` (`+16Hz`).
- **Background Music:** Slice and loudnorm (`I=-16:TP=-2`) the reference track in `assets/` (`In this town roblox background music _128k.mp3`), ducking cleanly under narration (`0.13`, lifting to `0.17` on pauses/montage, dropping to `0.02` right before `"NO!"`), plus beat-locked cartoon SFX.
