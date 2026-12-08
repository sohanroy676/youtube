# Saved Quality Settings & Production Preferences

These production defaults were locked after `neck_v2_2` review and should be applied automatically to all future `"In This Town..."` 3D code-rendered videos on any topic.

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
- **Crowd & Machine Animation:** Animate background crowds (`animateCrowd` subtle idle hops), active machine/prop states (`setShrinkerActive` lever/gears/emissive pulse, spinning rotors, fluttering birds, flying bills), joyful hero hops, and damped impact camera shake (`0.25s`).
- **Comedic Beats & Flexible Duration:** No strict 57s cap — pace every segment at `sc = 1.00` (unrushed) and hold `0.4s–0.95s` after big visual punchlines and right before climax impact.
- **Captions:** Word-synced `#FFD82B` bold sans-serif (`~7.8%` of frame width) with thick black outer stroke (`~1.6%` width), `70ms` pop-in scale (`1.14 -> 1.0`) at `Y = 74%`, and non-overlapping consecutive word bounds.

## 5. Narration & Audio (`v2.2` Locked Settings)
- **Neural TTS Engine:** Use Microsoft Edge Neural TTS (`Sec-MS-GEC v2`, pure Python stdlib WebSocket client in `tests/test1/build_tts_neural.py`). Note: `<mstts:express-as>`, `<break>`, and `<emphasis>` tags are rejected by this endpoint; use clean plain text with punctuation.
- **Narrator / MC Voice Consistency & Calibrated Pitch (`~258 Hz`):**
  - **Voice & Pitch Lock:** `en-US-GuyNeural` with **strictly locked** SSML `pitch="+30%"` and FFmpeg post-synthesis factor `pf = 1.156` (`asetrate=24000*1.156,aresample=44100,atempo=0.8651`, matching Audacity `-15%` from `v2.1`: `404.587 Hz -> 343.899 Hz`, `258.1 Hz` median F0).
  - **Same Voice Throughout:** **Never** vary SSML `<prosody pitch>` per sentence across Narrator or MC segments—changing `<prosody pitch>` alters vocal tract timbre and makes lines sound like different speakers.
  - **Enthusiasm, Intonation & Pauses (Without Pitch Drift):**
    - Group 2–3 connected clauses per TTS call so the neural model renders natural conversational rises/falls across phrases.
    - Express excitement via punctuation (`!`, `?!`, `?`, `,`), speech rate (`+12%` to `+26%`), and volume contrast (`-2%` on setups up to `+22%` on punchlines). Write `"No!!"` instead of ALL-CAPS `"NO!"` so TTS never spells out `"N-O"`.
    - Compress long internal dead-air pauses inside multi-sentence clips (`compress_internal_silences`, `0.10s–0.14s`) and remap word cues (`remap_time`) for millisecond-accurate captions.
- **Differentiable Side-Character Voices:**
  - **Mayor:** `en-US-ChristopherNeural` (`pitch="+12%"`, `rate="+14%"`, `pf=1.05`) — authoritative adult baritone, clearly distinct from the `258 Hz` Narrator/MC without sounding muddy-low.
  - **Bully:** `en-US-SteffanNeural` (`pitch="+14%"`, `rate="+14%"`, `pf=1.06`) — tough antagonist register, clearly distinct from MC.
  - **Classmates / Side Characters:** `en-US-BrianNeural` (`+18Hz`, `rate="+20%"`, `pf=1.08`) and `en-US-AndrewNeural` (`+24Hz`, `rate="+20%"`, `pf=1.06`).
- **Background Music & SFX:** Slice and loudnorm (`I=-16:TP=-2`) the reference track in `assets/` (`In this town roblox background music _128k.mp3`), ducking cleanly under narration (`0.13`, lifting to `0.17` on pauses/montage, dropping to `0.02` right before climax impact), plus beat-locked procedural cartoon SFX.
