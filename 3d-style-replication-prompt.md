# 1-of-1 3D Code Replication Prompt & Production Bible

> **Source References Analyzed:** [`references/ref1.mp4`](references/ref1.mp4) (`720x1280`, 99s), [`references/ref2.mp4`](references/ref2.mp4) (`720x1280`, 37s), [`references/ref3.mp4`](references/ref3.mp4) (`720x1280`, 73s).
> **Target Output:** Deterministic, frame-accurate 3D animated vertical (`9:16`) storytelling videos built **100% in 3D code** (e.g., Three.js r186 / WebGL2 + Canvas2D procedural textures + deterministic timeline engine + HTML/Canvas caption overlay + optional headless frame export to MP4).

---

## Part 1: Copy-Paste Master Prompt (For Generating New Videos in This Exact Style)

Copy everything inside the fenced block below and replace `[YOUR STORY PREMISE]` at the end with your idea.

````markdown
You are a 3D technical director, procedural character artist, and viral short-form video director. Build a complete, self-contained **3D code-rendered vertical (`9:16`) animated short video** in **Three.js (r186+, WebGLRenderer)** that is a **1-of-1 stylistic, structural, and cinematographic replica** of the classic **"In This Town..." blocky 3D storytelling format**.

Do NOT load external `.glb`/`.gltf` models, external image textures, or external animations. Every character, face, outfit, hairpiece, prop, building, tree, creature, weather effect, and camera cut must be generated **100% procedurally in code** and driven by a **deterministic time-stepped scene/shot timeline** (`t` in seconds, supporting both real-time playback and fixed-timestep frame capture at 30fps or 60fps for MP4 export).

---

### 1. TECHNICAL & RENDERER SPECIFICATION
- **Canvas & Aspect Ratio:** Strict vertical `9:16` (`720x1280` or `1080x1920`). Render inside a centered `9:16` stage viewport with clean letterboxing if viewed on desktop, or headless canvas capture at exact pixel dimensions.
- **Renderer:** `THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })`
  - `renderer.outputColorSpace = THREE.SRGBColorSpace`
  - `renderer.toneMapping = THREE.ACESFilmicToneMapping` (or `NeutralToneMapping`) at `toneMappingExposure = 1.08`
  - `renderer.shadowMap.enabled = true`
  - `renderer.shadowMap.type = THREE.PCFShadowMap` (never deprecated `PCFSoftShadowMap`)
- **Timing:** Use `THREE.Timer` (or deterministic `currentTime += 1 / fps` in export mode) — never deprecated `THREE.Clock`. Every animation, cut, particle burst, face swap, and subtitle must evaluate purely as a function of `elapsedTime` so scrubbing or frame-by-frame rendering is 100% deterministic.
- **Visual Clarity:** Deep depth of field (everything crisp from foreground to skybox), zero motion blur, zero film grain, zero vignette. Clean, bright, saturated toy-world clarity.

---

### 2. SCRIPTING & NARRATIVE ENGINE ("IN THIS TOWN..." FORMULA)
Write the script and shot timeline following this exact 5-act structure:
1. **Act 1 — The Absurd World Rule Hook (0%–15% of runtime, 1–2 shots, 2–5s):**
   - Open mid-world on Frame 0 (never black).
   - First line MUST follow the pattern: `"In this town, [short punchy absurd rule]."` (e.g., *"In this town, every secret you say out loud turns into a gray mouse."* / *"In this town, everybody digs. All day, every day."*).
   - Immediately demonstrate the rule visually within the first 3–4 seconds.
2. **Act 2 — Escalating Town Examples / Rule of Three (15%–35% of runtime, 3–4 shots, 1.5–2.5s each):**
   - Show 2–3 named or archetype townsfolk obeying/breaking the rule with escalating absurdity (e.g., *Grandma* doing a mundane version, *Kevin* triggering a disaster like hitting lava, *The Mayor* doing something eccentric or enforcing a rule/legend).
   - Introduce the central **MacGuffin / Lore / Consequence** (e.g., the Golden Shovel, why nobody speaks, why everyone owns a cat).
3. **Act 3 — Protagonist & Chekhov's Guns (35%–55% of runtime):**
   - Transition with `"And me?"` or `"I've [done X] every single day."`
   - Establish the protagonist's unique role, best friend, or rule-breaking decision (e.g., digging on the Mayor's lawn, keeping everyone's secrets).
   - Plant **2–3 specific visual details/jokes** in fast 1.5s montage cuts that will become literal plot mechanics in Act 4–5.
4. **Act 4 — Crisis & Escalating Failed Attempts (55%–80% of runtime):**
   - Sudden tonal shift or crisis (e.g., a 100-year blizzard hits and the best friend goes missing; or a golden *clink* triggers the whole town to sprint over).
   - Use **Rule-of-Three attempts** with crisp numerical/visual progression (e.g., *"10 steps later — frozen. 20 steps — frozen. 30 steps — frozen."*) or rapid escalating conflict.
5. **Act 5 — Climax Twist & Comedic Callback Button (80%–100% of runtime):**
   - Deliver the emotional or physical climax via a reversal of the world rule (e.g., an embarrassingly huge secret spawns a horse-sized mouse; pulling out the "gold" pulls out Grandma).
   - Close on a **1–2 sentence deadpan comedic punchline** that calls back directly to an Act 1–2 detail (e.g., *"She's had it for fifty years. She just likes the spoon better."* / *"Milo's cat took one look at them and fainted. It hasn't chased a mouse since."*).

**Voice & Pacing Rules:**
- First-person narration (`I` / `me`), brisk conversational cadence (~150–165 WPM), short punchy clauses (3–9 words per caption beat).
- Zero dead air. Every 1.0–2.5 seconds produces either a hard scene/angle cut, a new prop/creature spawn, or an expression snap.

---

### 3. PROCEDURAL 3D CHARACTER RIG (CLASSIC R6 BLOCKY RIG)
Build a reusable `createCharacter(config)` factory using pure hierarchical `THREE.Group` transforms (**no skeletal skinning, no mesh bending**):
- **Proportions (1 unit = ~1.8m character height):**
  - `torso`: `BoxGeometry(0.8, 0.85, 0.42)` centered at `y = 1.25`
  - `head`: Rounded vertical cylinder/beveled-box (`CylinderGeometry` with rounded cap profile via `LatheGeometry` or beveled `ExtrudeGeometry`, diameter `~0.52`, height `~0.54`) mounted on `headPivot` at `y = 1.70`. Front face points `+Z`.
  - `leftArm` & `rightArm`: `BoxGeometry(0.38, 0.85, 0.40)` inside `leftShoulderPivot` / `rightShoulderPivot` located at the **top shoulder joint** (`x = ±0.59, y = 1.65`) so rotations swing cleanly from the shoulder. Attach a `handAnchor` at the bottom tip (`y = -0.78` relative to shoulder) for props (shovels, spoons, phones, cats, tape).
  - `leftLeg` & `rightLeg`: `BoxGeometry(0.39, 0.85, 0.42)` inside `leftHipPivot` / `rightHipPivot` located at the **top hip joint** (`x = ±0.205, y = 0.82`) so legs swing cleanly when walking/running or pitch `-90°` forward when sitting.
- **Procedural Outfit & Denim `CanvasTexture` Generator:**
  - Generate `512x512` `CanvasTexture`s (`colorSpace = THREE.SRGBColorSpace`) per character with crisp graphic details:
    - **Torso Shirts/Jackets:** Layered hoodies with drawstrings & kangaroo pockets, zip jackets with collar/zipper teeth, varsity jackets with letter patches, flannel plaids, striped sweaters, business suits with red tie & gold lapel pin, or labeled aprons (e.g., `"BAKER"` + checkerboard hem).
    - **Leg Pants/Denim:** Textured blue/black denim with pocket outlines, belt loops, subtle crease shading, and shoe cuffs at the bottom 15%.
- **Procedural Hair Caps:**
  - Build distinct recognizable hairstyles from groups of rotated/tapered boxes, flattened spheres, and curved extrusions mounted on `headPivot`: spiky anime bangs, side-swept parted hair, curly cluster top, Grandma silver hair with side drapes, or caps/helmets (baseball cap with brim, firefighter helmet with badge `"25"`).

---

### 4. DYNAMIC 2D CARTOON FACE ENGINE (`CanvasTexture` SNAP-SWAPS)
This is a core visual signature. Paint the character's face onto a transparent or skin-toned `256x256` `<canvas>` mapped cleanly onto the front `+Z` face of the head (curved overlay plane or cylinder UV front patch). **Snap-swap instantaneously (0ms transition, never cross-fade)** between discrete expression states synced to the script:
- `neutral`: Two crisp black vertical oval eyes with tiny white specular dots, thin curved eyebrows, calm flat/slight-smile mouth.
- `happy` / `talking_smile`: Wide open `D`-shaped mouth with white upper teeth and pink/red tongue; arched eyebrows.
- `talking_o`: Small/medium rounded `O` mouth synced to active speech syllables.
- `shocked` / `panicked`: **Giant circular/oval white-sclera cartoon eyes** outlined in thick black ink (`4–6px` stroke) with tiny centered black dot pupils, high arched brows, and either a huge screaming vertical oval/jagged mouth or a clenched wavy-teeth grimace.
- `angry_yell`: Heavy V-angled brows, narrowed intense eyes with white sclera, wide jagged/fanged shouting mouth.
- `smug`: Half-lidded horizontal upper eyelids cutting across the eyes + asymmetrical crooked smirk.
- `crying_freezing`: Turned-down wavy mouth + bright cyan/blue vertical tear streaks or glowing blue comic tear splashes below the eyes.
- `blushing`: Happy `^ ^` eyes + diagonal pink blush hatch lines on both cheeks.
- `ko_fainted`: Bold `X` eyes + small tongue sticking out sideways.

---

### 5. PROCEDURAL WORLD ENVIRONMENTS & LIGHTING
Build modular scene environments so cuts can jump instantaneously between locations:
- **Lighting Rig (Bright Toy-Daylight Standard):**
  - `HemisphereLight(0x9ee0ff, 0x5c8a3c, 1.15)` so shadows are never muddy black.
  - `DirectionalLight(0xfff7e8, 2.2)` positioned high-front-right `(18, 30, 14)` casting crisp `2048x2048` `PCFShadowMap` shadows (`shadow.bias = -0.0005`, `shadow.normalBias = 0.02`).
  - `AmbientLight(0xffffff, 0.35)` for clean flat-face readability.
  - Optional dramatic overrides for specific scenes (e.g., warm orange `PointLight` inside an underground chamber; cool pale-blue `THREE.FogExp2(0xc8dcf0, 0.045)` during a blizzard; neon purple/cyan `PointLight` strips inside a gamer bedroom).
- **Sky:** Bright vivid cerulean sky dome (`#2d9cff` zenith to `#9be0ff` horizon) with chunky white puffy procedural cloud clusters (`SphereGeometry` blobs).
- **Suburban Town:**
  - Vivid green grass plane (`#24b838` or subtly mottled procedural grass `CanvasTexture`) + dark asphalt street (`#2a2d34`) with dashed center lines + raised light-gray concrete sidewalks (`#cfd4da`).
  - Pastel/primary blocky houses (cyan, coral, cream, yellow, pink) with pitched triangular prism roofs, white-framed windows, front doors, and garage doors.
  - Low-poly trees: brown rectangular/hex trunk + 1–3 stacked `IcosahedronGeometry(..., 1)` or low-segment spheres in bright emerald/lime green.
  - Town props: wooden fences, curved-pipe streetlamps, dirt mounds (flattened brown spheres + dark circular hole discs), readable wooden signs (`CanvasTexture` with bold crisp typography).
- **Interiors (Classroom, Cafeteria, Bedroom, Cyber Grid):**
  - Boxed rooms with bright tiled/wood/marble `CanvasTexture` floors, striped or painted walls, windows looking out to sky, blocky desks/benches, chalkboards with dynamic `CanvasTexture` writing, and glowing ceiling light bars.
- **Creatures & VFX (All Procedural Primitives):**
  - **Blocky Animals (Mice, Cats, Dinosaurs, etc.):** Assembled purely from `BoxGeometry` parts (body, snout, nose cube, eye cubes, flat pink/colored ear plates, rod tail) that can scale uniformly from `0.15x` (tiny) to `8.0x` (horse-sized) and animate with rapid leg/ear/tail bobbing.
  - **Smoke "Poof" Burst:** 6–10 white `SphereGeometry` puffs bursting radially with ease-out expansion and shrinking to `0` in `0.35s`.
  - **Ice / Lava / Dirt VFX:** Translucent cyan `BoxGeometry` (`MeshPhysicalMaterial` / `transparent: true, opacity: 0.55`) encapsulating frozen objects; glowing orange emissive pools; tumbling brown `BoxGeometry` dirt clods launched on parabolic gravity arcs.

---

### 6. SHOT DIRECTION & CAMERA CHOREOGRAPHY
Direct the scene using a strict shot table (`shots[]` array with exact `startTime`, `endTime`, `cameraSpec`, `actors`, `vfx`, `caption`):
- **Hard Cuts Only:** 0-frame instantaneous cuts between shots (`1.0s–2.5s` average duration). Never linger on a static unchanging shot for more than `3.0s`.
- **6 Core Shot Archetypes (rotate continuously for energy):**
  1. **High-Angle Wide Establishing (`FOV 55°`):** Shows town layout, characters in space, and crowd motion.
  2. **Medium Two-Shot / Group (`FOV 46°`):** Waist-up framing for dialogue/reactions; preserve **180° screen direction** (Speaker A stays screen-left, Speaker B stays screen-right).
  3. **Tight Reaction Close-Up (`FOV 36°–40°`):** Chest-up or head-filling shot for screams, gasps, smirks, or emotional confessions, often with a subtle `0.3s` ease-out push-in that **stops cleanly** before the cut.
  4. **Ground-Level Tracking Shot (`camera.y = 0.25–0.4`, `FOV 50°`):** Low to the grass/floor following tiny scurrying creatures or feet.
  5. **Top-Down 90° Overhead (`pitch = -90°`):** Instant visual scale comparison or looking straight down onto a prop/phone.
  6. **Screen/Prop Insert:** Camera pushes straight into a phone/monitor/chalkboard until it fills the frame (using a secondary `WebGLRenderTarget` or live `CanvasTexture` for video-within-video shots).
- **Safe Framing:** Keep primary character heads and faces centered in the middle **35%–70% vertical band** so top/bottom captions never obscure eyes or mouths.
- **Impact Camera Shake:** On heavy story beats (*"Poof!"*, *"Clink!"*, *"The ground shook"*, *"CRASHED"*), apply a 0.25s damped sinusoidal camera position/roll impulse.

---

### 7. ANIMATION & MOTION PHYSICS
- **Walk / Run Cycle:** Opposite arm and leg swing sinusoidally (`±35°` walk, `±65°` panicked sprint with `12°` forward torso lean and `|sin(2ωt)| * 0.08` vertical bounce).
- **Spring Pop-In (`backOut`):** Whenever props, mice, smoke puffs, or shocked arms appear, overshoot target scale/angle slightly (`1.0 -> 1.15 -> 1.0`) over `0.18s`.
- **Expressive Acting States:**
  - *Panic flail:* Both arms raised `150°–170°` overhead oscillating rapidly while running.
  - *Digging:* Torso pitches `25°` forward, both arms thrust tool downward then flick dirt clods upward on a beat.
  - *Shivering:* `25 Hz` tiny `±0.015` X/Z jitter + arms folded inward across chest.
  - *Fainting:* Rigid `90°` tip-over sideways onto the ground with a tiny bounce.

---

### 8. RHYTHMIC CAPTIONS & SYNCHRONIZED AUDIO ARCHITECTURE
- **Captions Overlay (Crisp 2D HUD Canvas / HTML Layer):**
  - Font: Heavy rounded geometric sans-serif (`Fredoka`, `Montserrat ExtraBold`, `Poppins Black`, or `Arial Rounded MT Bold`, `~54px` at `720x1280`).
  - Styling: Pure **white (`#FFFFFF`)** fill with thick **black stroke (`#000000`, `10–12px` outer stroke via `paint-order: stroke fill`)** + soft drop shadow (`0 4px 8px rgba(0,0,0,0.6)`).
  - Rhythm: **1 to 4 words per chunk**, locked tightly to narration timing. Highlight punch words using either **ALL-CAPS** or **bright yellow (`#FFD82B`)** with a crisp `1.12 -> 1.0` pop-in scale over `80ms`.
  - Placement: Centered horizontally in either the **upper-third (`top: 16%`)** or **lower-third (`top: 72%`)** safe zone, never covering character faces.
- **Audio Engine (Web Audio API procedural SFX + optional TTS/BGM timeline hooks):**
  - Include deterministic Web Audio / MediaRecorder-compatible sound cues triggered on exact timestamps: *Poof* (filtered noise burst), *Clink* (high metallic sine/triangle chime), *Ice Freeze* (crystalline shimmer), *Footstep/Scurry*, *Whoosh* (bandpass sweep on fast cuts), *Error Ding*, and *Thud*.
  - Structure the project cleanly with a single `STORY_CONFIG` (script beats, actors, shots, captions, SFX cues) driving the 3D engine, plus a **Play / Scrub / Export MP4 (or WebM)** UI bar in preview mode (hidden cleanly during headless/canvas recording).

---

### YOUR TASK
Build a complete, runnable Three.js project implementing this exact engine and visual style for the following story premise:

**[INSERT YOUR STORY PREMISE HERE — e.g.: "In this town, every lie you tell makes your shoes grow twice as big..."]**

Deliver:
1. Clean modular code (`sceneBuilder.js`, `characterRig.js`, `faceEngine.js`, `textures.js`, `vfx.js`, `timeline.js`, `captions.js`, `audio.js`, `main.js`).
2. A full 35–90 second scripted timeline following the 5-act "In This Town..." formula with 20–35 snappy cuts, Chekhov's gun callbacks, dynamic expression swaps, and punchline ending.
3. A deterministic `renderAtTime(t)` entry point so the video plays smoothly at 60fps in the browser AND can be rendered frame-by-frame to video without dropped frames.
````

---

## Part 2: Forensic Style & Frame Breakdown of the Reference Videos

This section documents every concrete observation extracted from [`ref1.mp4`](references/ref1.mp4), [`ref2.mp4`](references/ref2.mp4), and [`ref3.mp4`](references/ref3.mp4) so any engineer or AI agent can verify exact proportions, pacing, framing, and visual rules.

### 1. Format & Technical Baseline
| Property | `ref1.mp4` | `ref2.mp4` | `ref3.mp4` |
|---|---|---|---|
| **Resolution** | `720 x 1280` (9:16) | `720 x 1280` (9:16) | `720 x 1280` (9:16) |
| **Duration** | `01:39` (99s) | `00:37` (37s) | `01:13` (73s) |
| **Audio Bitrate** | `~127 kbps` | `~129 kbps` | `~127 kbps` |
| **Render Look** | Blocky 3D + textured streetwear | Blocky 3D + crisp toon-clean textures | Blocky 3D + vibrant plaza + nested screens |
| **Caption Zone** | Upper-center (`~14–22%` Y) | Lower-center (`~72–78%` Y) | Lower-center (`~70–75%` Y), yellow active highlight |

---

### 2. Scripting & Pacing Patterns Across All 3 References

#### A. [`ref1.mp4`](references/ref1.mp4) — Emotional Fantasy Story (99s)
- **Hook (`00:00–00:07`):** *"In this town, every secret you say out loud turns into a gray mouse. It pops up at your feet in a puff of smoke, runs straight to the person the secret is about, and whispers it in their ear."*
- **World Scaling & Consequences (`00:08–00:21`):**
  - `00:08–00:10`: *"Small secrets make tiny mice, big secrets make big ones."* (Overhead scale contrast shot!)
  - `00:11–00:15`: *"A kid once blurted out his crush at lunch, and 300 mice chased the poor girl through the cafeteria."*
  - `00:16–00:21`: *"So nobody here says anything. The mayor tapes his lips shut at meetings, and every family keeps a cat just to catch secrets before they get out."*
- **Protagonist & Planted Chekhov's Guns (`00:22–00:34`):**
  - `00:22–00:28`: Narrator is the best secret keeper; best friend Milo tells him everything.
  - `00:29–00:34`: Rapid 3-beat visual montage of Milo's secrets: **(1)** duck night light, **(2)** can't tie his shoes, **(3)** head stuck in a fence (*"called it a stretch"*). *"I swore I'd never tell."*
- **Inciting Crisis (`00:35–00:42`):** 100-year blizzard hits; Milo goes into the forest for his lost cat; fire chief refuses to search.
- **Rule-of-Three Rising Action (`00:43–01:03`):**
  - Shouts Secret #1 (duck night light) → tiny mouse freezes in **10 steps**.
  - Shouts Secret #2 (can't tie shoes) → freezes in **20 steps**.
  - Shouts Secret #3 (head in fence) → freezes in **30 steps**.
- **Climax & Emotional Reversal (`01:04–01:28`):**
  - Confesses his own deepest secret (*"Milo is my best friend, and I've been scared for three years that I'm not his!"*) → ground shakes → **horse-sized mouse** spawns → rides it into the forest → finds shivering Milo holding his cat.
  - **Comedic Twist:** A mouse that big can't whisper — the whole town hears it (`01:28` group reaction shot).
- **Symmetry + Callback Button (`01:29–01:39`):**
  - Milo yells *"You idiot!"* → second horse-sized mouse spawns and runs to narrator → they ride home side by side → **Milo's cat faints (`X X` eyes)**: *"It hasn't chased a mouse since."* (Callback to `00:19`!).

#### B. [`ref2.mp4`](references/ref2.mp4) — Tight Twist Comedy (37s)
- **Hook (`00:00–00:03`):** *"In this town, everybody digs. All day, every day."*
- **3 Rapid Town Examples (`00:04–00:09`):**
  - `00:04`: *"Grandma digs with a spoon."* (Planted callback!)
  - `00:05–00:06`: *"Kevin dug so deep, he hit lava."* (Sinks into hole, orange glow/smoke!)
  - `00:07–00:09`: *"The mayor dug up a dinosaur, and named it Steve."* (Tilt up to giant white blocky sauropod!)
- **Lore / Stakes (`00:10–00:14`):** Underground glow shot of the **Golden Shovel**: *"Whoever finds it runs the town forever."*
- **Protagonist Action (`00:15–00:21`):** *"I've dug every single day. Nothing. So today, I dug where nobody digs. The Mayor's lawn."* (Sign clearly visible: `MAYOR'S LAWN / NO DIGGING`).
- **Discovery & Conflict (`00:22–00:27`):** *"Clink. I hit something gold. The whole town ran over. The Mayor screamed, 'That's mine!'"*
- **Twist & Callback Punchline (`00:28–00:36`):** *"I pulled and pulled, and out came a hand. Grandma's hand. She climbed out, holding the Golden Shovel. She's had it for fifty years. She just likes the spoon better."*

#### C. [`ref3.mp4`](references/ref3.mp4) — Meta / Explainer-Story Hybrid (73s)
- **Hook (`00:00–00:12`):** High-angle downtown street fly-in → rapid cuts of townspeople watching `"in this town"` videos on phones while eating cereal, walking a dog, and sitting on the toilet.
- **Nested Video-Within-Video (`00:13–00:43`):**
  - Teacher in classroom watching a floor-is-lava video on phone (camera pushes straight *into* the phone screen at `00:16–00:17`!) → absentmindedly writes `LAVA` instead of math on chalkboard.
  - Grandma on armchair watching a mammoth video on tablet → tries ordering `BABY MAMMOTH $999` online.
- **Problem & Misconceptions (`00:44–01:01`):**
  - Townspeople around fountain with floating `?` speech bubbles.
  - Dark cyber-grid studio with glowing vertical neon bars & rows of monitors.
  - Stacks of colorful books + flying paper sheets + flip calendar ticking `2026 -> 2037`.
  - Best friend in neon gamer room tries making one → character walks straight through an orange tile wall → monitor displays blue screen `:( ERROR CRASHED` + smoke puff.
- **Resolution (`01:02–01:13`):** Protagonist realizes everyone wants to learn → builds an Academy.

---

### 3. Visual Construction Checklist (Ensuring a 1-of-1 Replica)

Use this checklist to verify any generated 3D code scene before considering it complete:

- [ ] **No Smooth Humanoids:** Characters strictly use rigid blocky R6 boxes (torso, shoulder-pivoted arms, hip-pivoted legs, rounded-cylinder blocky head). Zero skeletal mesh skinning.
- [ ] **2D Inked Cartoon Faces:** Faces are crisp 2D high-contrast cartoon decals (`CanvasTexture`), NOT 3D sculpted eyes/mouths. Shocked faces MUST use oversized white circles with thick black ink outlines and tiny dot pupils.
- [ ] **Instant Expression Snaps:** Expressions change instantaneously on emotional beats (`neutral` → `smug` → `shocked` → `crying`), never smoothly morphed.
- [ ] **Bright Toy Daylight:** Strong directional sun shadows (`PCFShadowMap`) paired with high hemisphere fill so dark sides of blocks stay colorful and never turn black.
- [ ] **Zero Static Dead Air:** Every shot lasts `1.0–2.5s` (max `3.0s`) and uses hard `0-frame` cuts.
- [ ] **Shot Variety:** Includes at least 4 of the 6 core camera setups (High Wide, Two-Shot, Tight Reaction Close-Up, Ground-Level Tracking, 90° Top-Down Overhead, Screen Push-In).
- [ ] **Frame 0 Rule:** Frame `0` opens directly on a composed, lit town shot with characters in motion — never a fade from black.
- [ ] **Signature VFX Built from Primitives:** Smoke puffs are clusters of white spheres; ice blocks are translucent cyan boxes; animals are blocky `BoxGeometry` assemblies; dirt clods are tumbling brown cubes.
- [ ] **Punchy Bold Outlined Captions:** 1–4 word chunks with thick black outlines, placed strictly in the upper or lower safe zone without covering faces.
- [ ] **Chekhov's Gun Payoff:** Every absurd detail introduced in the first 35% of the script returns as a visual or comedic payoff in the final 20%.

---

## Part 3: Saved Production Quality Settings & Preferences

See [`quality-settings.md`](quality-settings.md) for the locked `1080x1920` production defaults (inverted-hull outlines, smooth neck/head shading, vertex-colored mountains, aspect-ratio-matched sign textures, comfortable CU framing, narration-synced expression snaps, multi-voice differentiation, and encoding flags).
