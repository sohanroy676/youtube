# Production Script & Exhaustive 3D Shot Bible: "Every NO = Longer Neck"

> **How to Use This File:** Feed this script alongside [`3d-style-replication-prompt.md`](../../3d-style-replication-prompt.md) and reference style screenshots to generate a complete, frame-accurate **57-second (`00:00`–`00:57`)** vertical (`9:16`) 3D animated short in pure 3D code. Every timestamp, camera angle, character outfit, facial expression snap, neck-scaling curve, prop, animation, caption, and SFX cue is specified below.

---

## 1. Master Technical & Audio-Visual Specs

| Parameter | Specification |
|---|---|
| **Aspect Ratio & Resolution** | `9:16` vertical (`720 x 1280` base; scales cleanly to `1080 x 1920`) |
| **Total Runtime** | **`57.0 seconds`** (`00:00.0` – `00:57.0`) |
| **Cut Style** | Instantaneous **0-frame hard cuts** between all shots (no fades/dissolves; Frame `0` opens directly on a wide composed town shot) |
| **Caption Style** | **1 word (or short price `$1,000`) at a time**, centered horizontally at **`Y = 74%`** from top; bold rounded sans-serif (`Fredoka` / `Montserrat ExtraBold`, `~56px` at `720w`), **bright yellow fill (`#FFD82B`)** with thick **black outer stroke (`#000000`, `11px`, `paint-order: stroke fill`)**, crisp pop-in scale (`1.12 -> 1.0` over `70ms`) |
| **Narration Voice** | Energetic, conversational young male first-person narrator (`~165 WPM`), brisk rhythm with zero dead air |
| **Background Music** | Light, bouncy pizzicato / marimba storytelling loop (`~124 BPM`) running softly behind narration; brief upbeat triumph lift at `00:42` ("I made millions") and comedic pause/sting at `00:55–00:57` |
| **Core Visual Gimmick** | Characters use a **procedural telescoping cylindrical neck segment** (`CylinderGeometry` matching exact head skin color) between `torsoTop` (`y = 1.67`) and `headPivot`. Increasing neck length pushes `headPivot.position.y` upward cleanly without deforming the head or torso |

---

## 2. Complete Cast & Procedural Character Bible

All characters use the **rigid blocky R6 rig** (`torso` box, shoulder-pivoted `leftArm`/`rightArm` boxes, hip-pivoted `leftLeg`/`rightLeg` boxes, rounded-cylinder `head`, and `CanvasTexture` 2D cartoon face swaps).

### Cast Table

| ID | Character | Skin Tone | Torso / Outfit | Pants / Legs | Hair / Headwear | Default / Key Expressions |
|---|---|---|---|---|---|---|
| **`hero`** | **Narrator ("Me", 13-yr-old)** | Light peach (`#f5cfa8`) | **Bright royal-blue hoodie (`#1e88e5`)** with two vertical white drawstring lines on chest | Dark slate-blue jeans (`#2d3e50`), dark shoes | Spiky brown hair tufts (`#5c3820`) + rounded brown side curl on viewer-left temple + **oversized cyan-and-black gaming headphones** (`#29b6f6` cups, black band, right-side boom mic) | `smug` (half-lidded smirk), `happy` (open smile), `grin_wide` (big square teeth grin), `shocked_rich` (giant white-circle eyes + wide teeth grid), `gasp_o` (wide white eyes + `O` mouth) |
| **`green_guy`** | **Townsman #1 (Short-neck starter)** | Warm brown (`#8d5524`) | Open dark charcoal/navy blazer (`#263238`) with lapels over **bright lime-green shirt (`#5cb85c`)** | Dark charcoal pants | Black curly cluster hair (grouped spheres on crown) | `unimpressed_clench` (half-lidded eyes + clenched white teeth) |
| **`star_guy`** | **Townsman #2 (Blue-Star Suit)** | Light peach (`#f5cfa8`) | **Bright blue suit (`#1976d2`)** with **large yellow 5-point star** centered on chest, yellow belt/waist trim, red collar/cuff accents | Blue lower suit / red shorts trim | Brown wavy blob-cluster hair | `unimpressed_clench` (during long-neck demo); `shocked_o` (inside Neck Shrinker) |
| **`purple_girl`** | **Background Purple-Shirt Citizen** | Light peach (`#f5cfa8`) | Solid lavender-purple shirt/hoodie (`#7e6bc4`) | Dark pants | Brown hair | Neutral / off-screen head (ultra-tall neck) |
| **`orange_guy`** | **Classmate (Orange Hoodie)** | Light peach (`#f5cfa8`) | Bright orange hoodie (`#fb8c00`) with hood ridge | Blue jeans | Short spiky blond hair (`#fdd835`) + thin glasses | `neutral` / `unimpressed` |
| **`teacher`** | **School Teacher** | Light peach (`#f5cfa8`) | Lavender-purple blazer (`#7e6bc4`) over white shirt collar | Dark skirt/pants | Brown hair with **round back bun** + **round black-framed glasses** | `stern_glare` (flat mouth, narrowed eyes behind round glasses) |
| **`grandma`** | **Grandma** | Pale peach (`#fae0c8`) | Soft **pastel pink cardigan (`#f4a7b9`)** with white inner V-shirt | Dark pants/skirt | White/silver rounded hair cap (`#eceff1`) | `shocked_cute` (giant round white eyes with 2 tiny outer eyelashes + small open mouth while talking to bird) |
| **`mom`** | **Mom** | Light peach (`#f5cfa8`) | Simple pastel top (mostly below horizon) | — | Smooth brown hair cap with **two long vertical side locks** hanging past cheeks | `happy_calm` (soft curved `^` smile + calm dot/oval eyes) |
| **`mayor`** | **The Mayor** | Pale peach (`#fae0c8`) | Dark charcoal/black formal suit (`#1c1f24`) | Dark suit pants | **Tall glossy black top hat with bright red band (`#d32f2f`)** + **thick horizontal light-gray cylindrical mustache (`#b0bec5`)** | `stern_clench` (squinting angled brows + teeth grid); `curious_wide` (wide white circular eyes + flat line mouth) |
| **`bully`** | **The Old Bully** | Light peach (`#f5cfa8`) | **Bright red collared jacket (`#e53935`)** with front seam & pocket flaps | Dark charcoal/black pants (`#212121`) | Dark brown curly cluster hair (`#3e2723`) | `scowl_clench` (angled heavy brows, half-lidded eyes, clenched white teeth grid) |

---

## 3. Complete Set, Environment & Prop Bible

Build modular scene groups (`townSet`, `classroomSet`, `factoryExteriorSet`, `factoryInteriorSet`, `mansionExteriorSet`, `helipadSet`, `islandSet`, `mansionInteriorSet`, `skySet`) so cuts swap cleanly in 0ms.

1. **`townSet` (Suburban Street & Valley):**
   - **Road & Sidewalks:** Dark asphalt road (`#2b2d34`) running along Z/X axis with dashed white center stripes; raised light-gray concrete curbs/sidewalks (`#cfd4da`); tall gray streetlamp poles with glowing white light heads on both sides.
   - **Houses:** Colorful blocky pitched-roof houses lining both sides of the street (light cyan house with teal roof, white house with red roof and purple window shutters, beige house with tan roof, pink house, yellow-trimmed shop).
   - **Landmark Storefronts:**
     - `BURGER BARN`: Dark storefront with red-and-white horizontal sign reading **`BURGER BARN`**.
     - `OLD FACTORY` (visible at far end of street in wide establishing shot): Dark blue-gray corrugated brick warehouse with red brick smokestack.
   - **Town Signboard (`Shot 02`):** Framed dark slate-blue sign (`#1e2736`) on tan/cream posts beside a house with stacked cardboard boxes. Crisp `CanvasTexture` text:
     - Line 1 (white): `EVERY`
     - Line 2 (giant bright yellow `#ffd82b`): `NO`
     - Line 3 (white): `= LONGER NECK`
   - **Horizon:** Dense rolling forest of faceted low-poly emerald green pine trees (`#2e9e44`) backed by tall jagged low-poly gray mountains with bright white snow caps (`#eceff1`) under a bright blue sky (`#3fa9f5`) with blocky white low-poly cloud clusters.

2. **`classroomSet` (Shots `06`–`07`):**
   - Cream walls (`#e8e2d5`), light tile floor, rows of bright yellow-and-sky-blue blocky school desks/chairs.
   - Dark green chalkboard with brown wooden frame on back wall; crisp white chalk text reading **`...ROOM? NO`** on left side.
   - Wooden-framed exit doorway (`Shot 07`) opening into a dark corridor.

3. **`factoryExteriorSet` (Shots `12`–`13`):**
   - Tall **terracotta-orange corrugated metal building** (`#c84b1c` vertical ribs) with boarded-up windows (crossed tan wooden planks in `X` patterns).
   - Centered white signboard above double doors reading **`OLD FACTORY`** in bold dark sans-serif.
   - Double slate-blue metal doors (`#455a64`) with three horizontal ring loops and a **metallic gold padlock + matching gold key (`Shot 13`)**.

4. **`factoryInteriorSet` (Shots `14`–`16`, `19`):**
   - Clean cool-gray warehouse interior (`#cfd8dc`) with large concrete pillars, cardboard boxes, and a red-and-white vertical striped wall section on the left (`Shot 19`).
   - **Hero Prop — `NECK SHRINKER` Machine (`Shot 14`–`15`):**
     - Light-blue rectangular booth (`#90caf9`) big enough for one R6 character to stand inside, with a tall translucent cyan-white vertical tube/chimney extending from its roof to the ceiling.
     - Dark teal header sign reading **`NECK SHRINKER`**, topped by **6 glowing indicator spheres** (`red, yellow, cyan, white, red, cyan`).
     - Red spherical lever/button mounted on the left exterior pillar; stacked yellow coil/gear segments on the right exterior wall.
   - **Pricing Poster (`Shot 16`):** Large bright yellow wall plaque (`#fff176`) reading **`NECK SHRINK`** (bold black) over **`$1000`** (huge bold red `#d32f2f`).
   - **Millionaire Cash Props (`Shot 19`):** Three large stepped stacks of bright green banded cash bundles (`#2e7d32` / `#66bb6a`) forming a podium under `hero`'s feet + ~25 individual flat green dollar bills tumbling/fluttering through the air.

5. **`mansionExteriorSet`, `helipadSet`, `islandSet` (Shots `20`–`22`):**
   - **Mansion Exterior (`Shot 20`):** Grand wide white neoclassical facade with evenly spaced tall white columns, bright gold roof trim, wide red carpet runner leading out the double doors, green lawn, and **6 glossy low-poly sports cars** (dark green, white, slate-blue, orange, etc.) parked side-by-side along the front driveway.
   - **Helipad (`Shot 21`):** Flat dark slate square pad (`#37474f`) with a large painted white **`H`**, holding a sleek glossy black/navy spherical **bubble helicopter** with glass cockpit reflection, skids, tail boom, and spinning main + tail rotors.
   - **Private Island (`Shot 22`):** Circular sandy beach island (`#e6c280`) in bright turquoise ocean (`#29b6f6`), centered green grass circle (`#4caf50`), **6 low-poly palm trees** arranged symmetrically around the grass, wooden pier extending toward bottom of frame, and a **white columned gazebo** with a **bright red pyramid roof** and **gold ball finial**.

6. **`mansionInteriorSet` & `skySet` (Shots `23`–`26`):**
   - **Mansion Interior (`Shots 23`–`25`):** Bright clean white luxury hall with glossy off-white floor tiles, long **red carpet runner** down the center, grid-tiled white ceiling with a **yellow ring chandelier** on the right, and a **breakable square ceiling hatch/tile (`Shot 25`)** revealing yellow-and-red interior roof framing when punched open.
   - **Sky Finale (`Shot 26`):** Bright blue sky with soft white low-poly clouds and a cute **blocky yellow rubber-duck-style bird** (`BoxGeometry` body/head, orange beak cube, black eye cubes) hovering next to `hero`.

---

## 4. Complete Narration Script & Caption Beat Map

Every caption appears **one word at a time** (unless grouped as `$1,000`) in bright yellow (`#FFD82B`) with a thick black outline at `Y = 74%`:

- **00:00.0 – 00:02.6:** *"In this town, your neck grows every time you say no."*
- **00:02.6 – 00:05.3:** *"Say it once, a little longer. Say it a lot..."*
- **00:05.3 – 00:07.6:** *"...everyone says no. Except me."*
- **00:07.6 – 00:10.6:** *"My teacher says no to every bathroom break. She ducks through doors now."*
- **00:10.6 – 00:13.6:** *"Grandma said no to a phone call once. She talks to birds now."*
- **00:13.6 – 00:17.2:** *"Mom says no to every sleepover. She can see three towns away."*
- **00:17.2 – 00:20.4:** *"The mayor says no to everything. His head is in the clouds."*
- **00:20.4 – 00:25.6:** *"Me? Thirteen years, not one no. 'Can I copy your homework?' Yes. 'Can I have your fries?' Yes."*
- **00:25.6 – 00:29.5:** *"'Can you clean the old factory?' the mayor said. 'Yes,' I said."*
- **00:29.5 – 00:34.2:** *"Then one day, I got the keys to the old factory. And inside, I found a neck-shrinking machine."*
- **00:34.2 – 00:37.4:** *"One shrink, back to normal: $1,000."*
- **00:37.4 – 00:41.8:** *"Ten minutes later, thousands were lined up outside. Even the mayor. The line went around the block twice."*
- **00:41.8 – 00:44.6:** *"I made millions. Richest kid in the world."*
- **00:44.6 – 00:48.5:** *"I bought a mansion, six cars, a helicopter, a private island."*
- **00:48.5 – 00:52.2:** *"Then my old bully showed up. Six years of taking my lunch money."*
- **00:52.2 – 00:56.2:** *"'Can I have all your money?' he said. And for the first time in my life, I said no."*
- **00:56.2 – 00:57.0:** *"I've never been happier."*

---

## 5. Exhaustive Shot-by-Shot Storyboard, Camera Direction & Animation Timeline

### Shot 01 — `00:00.0 – 00:01.0` | High-Angle Town Establishing
- **Set:** `townSet`
- **Camera:** High-angle aerial wide shot (`FOV 50°`) looking diagonally down across the main street from above the rooftops (`pos: (14, 18, 22)` → slow gentle forward glide toward `(12, 16, 18)`). Frame 0 opens immediately on the bright sunlit town—never black.
- **Visuals & Blocking:** Colorful pitched-roof houses line both sides of the asphalt road; `BURGER BARN` sits mid-block; `OLD FACTORY` with its red smokestack sits at the far right end; snow-capped gray mountains tower above the green pine forest in the background. Tiny townsfolk stand along the sidewalks, several with visibly tall stretched necks rising like poles past the streetlamps.
- **Captions:** `"In"` → `"this"` → `"town"`

### Shot 02 — `00:01.0 – 00:02.6` | Signboard Rule Reveal (Push-In)
- **Set:** `townSet` (front porch / signboard corner)
- **Camera:** Medium close-up (`FOV 42°`) dead-on to the dark slate-blue signboard, executing a smooth linear/ease-out push-in (`z: 4.8 -> 3.6`).
- **Visuals & Props:** Sign clearly reads **`EVERY`** / **`NO`** (huge yellow) / **`= LONGER NECK`** beside stacked cardboard boxes and pine trees behind a cream-and-maroon house window.
- **Captions:** `"your"` → `"neck"` → `"grows"` → `"every"` → `"time"` → `"you"` → `"say"` → `"no"`

### Shot 03 — `00:02.6 – 00:03.8` | Rule Demo #1 ("Say it once")
- **Set:** `townSet` (in front of brown-doored cream house)
- **Camera:** Medium close-up (`FOV 44°`), eye-level on `green_guy`'s torso and head. Static hold with tiny bounce when neck grows.
- **Animation & Action:** `green_guy` (charcoal blazer over lime-green shirt, curly black hair) stands facing camera with `unimpressed_clench` expression. On `"once"` (`00:03.0`), his cylindrical neck smoothly-but-snappily extends (`backOut` easing over `0.25s`) from normal (`0.15` units) to **`1.5x` head height** (~`0.8` units).
- **SFX:** Light cartoon *slide-whistle / stretch boing*.
- **Captions:** `"Say"` → `"it"` → `"once"`

### Shot 04 — `00:03.8 – 00:05.3` | Rule Demo #2 ("A little longer. Say it a lot")
- **Set:** `townSet` (pink/green house background)
- **Camera:** Medium-wide low-angle shot (`FOV 48°`) anchored on `star_guy`'s torso, pitching up slightly as his neck shoots skyward; by `00:05.0`, the camera holds on his lower torso and stretches of plain sky-high neck extending straight out the top edge of the frame!
- **Animation & Action:** `star_guy` (blue suit with yellow chest star) starts with a long `4x` neck (`00:04.0`), then on `"a lot"` (`00:04.7`) his neck rockets upward (`0.3s` fast ease-out) so his head exits the top of the frame completely, leaving a vertical column of skin against the bright blue sky and blocky cloud.
- **SFX:** Higher-pitched rapid *stretch zip*.
- **Captions:** `"a"` → `"little"` → `"longer"` → `"say"` → `"it"` → `"a"` → `"lot"`

### Shot 05 — `00:05.3 – 00:06.6` | Street Trio Contrast ("Everyone says no")
- **Set:** `townSet` sidewalk
- **Camera:** Medium full shot (`FOV 46°`), eye level on `hero` centered between two towering neighbors.
- **Blocking & Action:**
  - Left: `purple_girl` whose neck extends completely off the top of frame.
  - Center: `hero` (blue hoodie, spiky brown hair + cyan headphones), normal short neck, standing casually with **arms crossed/tucked at chest**.
  - Right: `green_guy` with medium-long neck (`~2x` head height) looking sideways/stubborn.
- **Captions:** `"everyone"` → `"says"` → `"no"`

### Shot 06 — `00:06.6 – 00:07.6` | Hero Intro Close-Up ("Except me")
- **Set:** `townSet`
- **Camera:** Tight reaction close-up (`FOV 36°`) framed chest-up on `hero`, crisp `0.2s` ease-out push-in that locks steady.
- **Animation & Expression:** `hero` snaps to **`smug`** expression (half-lidded confident eyes + crooked smirk), subtle head tilt.
- **Captions:** `"Except"` → `"me"`

### Shot 07 — `00:07.6 – 00:09.3` | Town Example #1: Teacher in Classroom
- **Set:** `classroomSet`
- **Camera:** Medium-wide interior shot (`FOV 48°`) from front-left corner looking diagonally across yellow-and-blue desks toward the chalkboard (`...ROOM? NO`).
- **Blocking & Action:**
  - Foreground-left: A student sitting at a desk (back of head visible near the very top of frame, perched atop an absurdly tall ceiling-grazing neck).
  - Midground-right: `teacher` (lavender blazer, glasses, back bun) stands stiffly behind desk with an equally ceiling-tall neck, glaring with `stern_glare` (`00:08`). At `00:09.0`, she turns sideways toward the right-hand door and begins walking.
- **Captions:** `"My"` → `"teacher"` → `"says"` → `"no"` → `"to"` → `"every"` → `"bathroom"` → `"break"`

### Shot 08 — `00:09.3 – 00:10.6` | Teacher Ducking Through Doorway
- **Set:** `classroomSet` exit door
- **Camera:** Medium three-quarter back-angle (`FOV 45°`) watching `teacher` walk into the wooden-framed doorway.
- **Animation & Action:** Because her neck is taller than the doorframe, `teacher` tilts her torso forward `~25°` and **angles her long cylindrical neck diagonally forward (`~45°`)** so her head passes awkwardly right under the top lintel of the doorway while her legs stride in a brisk walk cycle.
- **Captions:** `"She"` → `"ducks"` → `"through"` → `"doors"` → `"now"`

### Shot 09 — `00:10.6 – 00:12.4` | Town Example #2: Grandma Wide Sky-High Neck
- **Set:** `townSet` (two-story light-blue house with yellow roof behind green tree)
- **Camera:** Wide vertical low-angle shot (`FOV 52°`) framing `grandma`'s pink-sweatered torso at the very bottom edge and the entire towering vertical neck rising past the roof and tree crown up into the sky.
- **Animation & Action:** High at the top of her neck, **4 colorful blocky birds (red, green, purple, yellow)** circle and flutter happily around `grandma`'s head.
- **Captions:** `"Grandma"` → `"said"` → `"no"` → `"to"` → `"a"` → `"phone"` → `"call"` → `"once"`

### Shot 10 — `00:12.4 – 00:13.6` | Grandma & Bird Close-Up
- **Set:** High sky / treetop backdrop (green tree crown + distant gray mountains behind)
- **Camera:** Tight close-up (`FOV 36°`) at high altitude on `grandma`'s head.
- **Animation & Action:** `grandma` wears the **`shocked_cute`** wide-eyed expression (giant white circle eyes with tiny eyelashes); a **blocky blue bird** hovers right against her mouth/chin bobbing slightly as if conversing (`chirp` SFX).
- **Captions:** `"She"` → `"talks"` → `"to"` → `"birds"` → `"now"`

### Shot 11 — `00:13.6 – 00:15.4` | Town Example #3: Mom's Sky-High Neck
- **Set:** Open blue sky with blocky white clouds
- **Camera:** Extreme low-angle shot (`FOV 50°`) tilted steeply upward (`~70°` up), showing ONLY the endless vertical cylindrical neck rising from bottom-center into the upper-third cloud layer, with `mom`'s tiny head perched at the top.
- **Captions:** `"Mom"` → `"says"` → `"no"` → `"to"` → `"every"` → `"sleepover"`

### Shot 12 — `00:15.4 – 00:17.2` | Mom Overlooking Mountain Horizon
- **Set:** High-altitude mountain vista (vast sea of tiny green low-poly pine cones far below, snow-capped gray mountain range across upper third)
- **Camera:** Tight close-up (`FOV 38°`) on `mom`'s head (`happy_calm` smile, long brown side-hair locks), floating high above the entire forest valley to visually sell altitude.
- **Captions:** `"She"` → `"can"` → `"see"` → `"three"` → `"towns"` → `"away"`

### Shot 13 — `00:17.2 – 00:19.4` | Town Example #4: Mayor in the Clouds
- **Set:** High open sky with thick clusters of low-poly white clouds flanking both sides
- **Camera:** Extreme low-angle looking straight up along `mayor`'s impossibly long neck piercing between puffy cloud banks, tiny black top-hat silhouette visible at the summit. Slow slight tilt/drift upward.
- **Captions:** `"The"` → `"mayor"` → `"says"` → `"no"` → `"to"` → `"everything"`

### Shot 14 — `00:19.4 – 00:20.4` | Mayor Head in the Clouds Close-Up
- **Set:** Cloud-level sky + distant snow mountains
- **Camera:** Tight close-up (`FOV 36°`) on `mayor`'s head (black top hat with red band, gray bar mustache, `stern_clench` squint + teeth grid) framed against mountains and white cloud wisps.
- **Captions:** `"His"` → `"head"` → `"is"` → `"in"` → `"the"` → `"clouds"`

### Shot 15 — `00:20.4 – 00:23.0` | Protagonist Backstory ("Me? 13 years, not one no")
- **Set:** `townSet`
- **Camera:** Cut 1 (`00:20.4–00:21.5`): Tight close-up (`FOV 36°`) on `hero` with `smug` smirk. Cut 2 (`00:21.5–00:23.0`): Low-angle medium close-up (`FOV 42°`) as `hero` throws **both arms straight up overhead** in celebratory relief with a huge `grin_wide` smile!
- **Captions:** `"Me?"` → `"13"` → `"years"` → `"not"` → `"one"` → `"no"`

### Shot 16 — `00:23.0 – 00:25.6` | Favor Montage ("Copy homework? Yes. Fries? Yes.")
- **Set:** `townSet` sidewalk outside red-roofed house
- **Camera:** Medium three-shot (`FOV 46°`), eye level. `hero` stands centered with `grin_wide` smile and outstretched/eager arms.
- **Blocking & Action:**
  - Left: `orange_guy` (long neck, glasses) faces `hero` holding a blue notebook (`00:23–00:24`) and leans in (`"Can I copy your homework?"` → `"Yes"`).
  - Right: `green_guy` (long neck) faces `hero` (`"Can I have your fries?"` → `"Yes"`), holding/offering yellow fries stick/box (`00:25`).
- **Captions:** `"Can"` → `"I"` → `"copy"` → `"your"` → `"homework?"` → `"Yes"` → `"Can"` → `"I"` → `"have"` → `"your"` → `"fries?"` → `"Yes"`

### Shot 17 — `00:25.6 – 00:29.5` | Mayor's Request & Hero Replies Yes
- **Set:** Sky / town rooftop height → street level
- **Camera & Cuts (3 snappy cuts):**
  - `00:25.6–00:27.5`: Tight close-up (`FOV 36°`) on `mayor`'s head (`curious_wide` round eyes, flat line mouth) against mountain vista: *"'Can you clean the old factory?' the mayor said."*
  - `00:27.5–00:28.5`: Extreme low-angle looking up `mayor`'s towering cloud-piercing neck between two red-and-blue house roofs (`00:28`): *"Yes..."*
  - `00:28.5–00:29.5`: Tight close-up (`FOV 34°`) on `hero` grinning joyfully (`happy` closed-arc `^ ^` eyes + big open `D` smile): *"...I said."*
- **Captions:** `"Can"` → `"you"` → `"clean"` → `"the"` → `"old"` → `"factory?"` → `"the"` → `"mayor"` → `"said"` → `"Yes"` → `"I"` → `"said"`

### Shot 18 — `00:29.5 – 00:32.3` | Unlocking the Old Factory
- **Set:** `factoryExteriorSet`
- **Camera & Cuts (2 cuts):**
  - `00:29.5–00:30.6`: Medium-wide shot (`FOV 46°`) showing the terracotta-orange corrugated `OLD FACTORY` facade with `X`-boarded windows and white `OLD FACTORY` sign. `hero` walks up to the double slate-blue doors carrying a **giant golden key** in his right hand.
  - `00:30.6–00:32.3`: Extreme close-up insert (`FOV 34°`) on `hero`'s blocky blue right hand inserting and twisting the **metallic gold key** into the **gold padlock** looped through the door rings!
- **SFX:** Metallic *key jingle + padlock clack* (`00:31.2`).
- **Captions:** `"Then"` → `"one"` → `"day"` → `"I"` → `"got"` → `"the"` → `"keys"` → `"to"` → `"the"` → `"old"` → `"factory"`

### Shot 19 — `00:32.3 – 00:34.2` | Discovering the Neck Shrinker
- **Set:** `factoryInteriorSet`
- **Camera:** Low-angle medium shot (`FOV 44°`) tilting slightly up at the tall light-blue **`NECK SHRINKER`** booth, executing a crisp slow push-in (`00:32.5 -> 00:34.2`) as the 6 colored top lights glow.
- **Captions:** `"And"` → `"inside"` → `"I"` → `"found"` → `"a"` → `"neck"` → `"shrinking"` → `"machine"`

### Shot 20 — `00:34.2 – 00:37.4` | Shrink Demo & $1,000 Price Sign
- **Set:** `factoryInteriorSet`
- **Camera & Cuts (2 cuts):**
  - `00:34.2–00:35.6`: Medium shot (`FOV 42°`) on the `NECK SHRINKER` booth with `star_guy` standing inside! His tall neck rapidly **retracts downward** (`0.25s` snappy ease-in-out) inside the upper tube until his head sits at normal height inside the booth, wearing the `shocked_o` expression!
  - `00:35.6–00:37.4`: Tight dead-on insert (`FOV 36°`) of the bright yellow wall poster **`NECK SHRINK / $1000`** with a subtle `0.2s` push-in on `$1000`.
- **SFX:** Sci-fi *hydraulic hiss + shrink zip* (`00:34.8`), bright *cash register cha-ching* (`00:36.0`).
- **Captions:** `"One"` → `"shrink"` → `"back"` → `"to"` → `"normal"` → `"$1,000"`

### Shot 21 — `00:37.4 – 00:41.8` | Thousands Lined Up Around the Block
- **Set:** `townSet` street (populated with 40+ instanced/cloned long-neck townspeople!)
- **Camera & Cuts (3 rapid cuts):**
  - `00:37.4–00:39.2`: One-point perspective street-level corridor shot (`FOV 48°`) looking straight down the asphalt road: **two dense parallel lines of colorful blocky citizens** with sky-high necks flank both sidewalks like a canyon of poles!
  - `00:39.2–00:40.4`: Extreme low-angle looking straight up into the sky at `mayor`'s towering neck surrounded by 5–6 other long necks leaning/looking toward center (`00:40`).
  - `00:40.4–00:41.8`: High-angle overhead bird's-eye establishing shot (`FOV 50°`, pitched ~`55°` down) showing the massive colorful crowd snake winding down the street past houses and `BURGER BARN` surrounded by green trees!
- **Captions:** `"10"` → `"minutes"` → `"later"` → `"thousands"` → `"were"` → `"lined"` → `"up"` → `"outside"` → `"even"` → `"the"` → `"mayor"` → `"the"` → `"line"` → `"went"` → `"around"` → `"the"` → `"block"` → `"twice"`

### Shot 22 — `00:41.8 – 00:44.6` | Millionaire Cash Mountain
- **Set:** `factoryInteriorSet` (red-and-white striped accent wall)
- **Camera & Cuts (2 cuts):**
  - `00:41.8–00:42.8`: Medium shot (`FOV 44°`) of `hero` standing victorious atop **three giant green cash-bundle stacks**, throwing **both arms straight up** while dozens of green dollar bills rain/swirl upward and downward around him!
  - `00:42.8–00:44.6`: Tight close-up (`FOV 34°`) on `hero` with **`shocked_rich`** face (giant round white eyes + wide teeth grid) trembling slightly with excitement.
- **SFX:** Crisp *paper flutter + triumphant chord swell*.
- **Captions:** `"I"` → `"made"` → `"millions"` → `"richest"` → `"kid"` → `"in"` → `"the"` → `"world"`

### Shot 23 — `00:44.6 – 00:48.5` | Luxury Shopping Montage (Mansion, Cars, Chopper, Island)
- **Set:** `mansionExteriorSet` → `helipadSet` → `islandSet`
- **Camera & Cuts (3 fast 1.2s–1.3s cuts):**
  - `00:44.6–00:45.8`: Wide front-elevation shot (`FOV 48°`) of the white colonnade mansion with gold trim, `hero` waving cheerfully at the red-carpet entrance behind **6 parked sports cars** lined along the curb.
  - `00:45.8–00:46.8`: Medium centered shot (`FOV 44°`) of the glossy dark **bubble helicopter** sitting on the **`H` helipad** with rotors spinning briskly.
  - `00:46.8–00:48.5`: High-angle wide shot (`FOV 50°`) looking down at the circular sandy **private island** in turquoise ocean, showing the 6 palm trees, wooden pier, red-roofed white gazebo, and tiny `hero` standing near the bottom edge as a **scale ruler**.
- **Captions:** `"I"` → `"bought"` → `"a"` → `"mansion"` → `"six"` → `"cars"` → `"a"` → `"helicopter"` → `"a"` → `"private"` → `"island"`

### Shot 24 — `00:48.5 – 00:52.2` | The Old Bully Arrives
- **Set:** `mansionInteriorSet`
- **Camera & Cuts (2 cuts):**
  - `00:48.5–00:50.5`: Over-the-shoulder medium shot (`FOV 44°`) from behind `hero` (screen-right foreground, facing doorway) looking down the red carpet as **`bully`** (bright red jacket, dark pants, curly dark hair, short normal neck) struts boldly into the mansion doorway!
  - `00:50.5–00:52.2`: Tight close-up (`FOV 34°`) on `bully` (`scowl_clench` half-lidded eyes + clenched teeth grid), hands raised defensively/aggressively near chest.
- **SFX:** Heavy *doorstep thud + subtle tension bass drop*.
- **Captions:** `"Then"` → `"my"` → `"old"` → `"bully"` → `"showed"` → `"up"` → `"six"` → `"years"` → `"of"` → `"taking"` → `"my"` → `"lunch"` → `"money"`

### Shot 25 — `00:52.2 – 00:56.2` | The Confrontation & The First "NO" (Climax!)
- **Set:** `mansionInteriorSet`
- **Camera & Cuts (4 punchy climax cuts):**
  - `00:52.2–00:54.3`: Over-the-shoulder shot from behind `bully` (screen-right foreground, right arm extended aggressively toward `hero`) looking at `hero` standing down the red carpet with **`gasp_o`** shocked wide eyes and open `O` mouth! (Maintain exact 180° axis with `hero` left / `bully` right or clear opposing eye-lines.)
  - `00:54.3–00:55.3`: Tight close-up (`FOV 34°`) on `bully` (`scowl_clench`), subtle tense push-in.
  - `00:55.3–00:56.2`: Low-angle shot (`FOV 46°`) tilted sharply up toward the white gridded mansion ceiling (`bully` partially at bottom-left edge, yellow ring chandelier on right): on **`"NO"` (`00:55.6`)**, `hero`'s cylindrical neck **launches vertically at rocket speed** (`0.12s` snap) straight through the ceiling, **shattering/opening a clean square hole** showing yellow-and-red interior roof rafters! Apply a **0.25s damped camera impact shake**!
- **SFX:** Dramatic silence beat (`0.15s`) before `"NO"` → loud *sonic boom / wood ceiling punch crash + rapid upward whoosh*!
- **Captions:** `"Can"` → `"I"` → `"have"` → `"all"` → `"your"` → `"money?"` → `"he"` → `"said"` → `"And"` → `"for"` → `"the"` → `"first"` → `"time"` → `"in"` → `"my"` → `"life"` → `"I"` → `"said"` → `"no"`

### Shot 26 — `00:56.2 – 00:57.0` | Sky Finale Button ("I've never been happier")
- **Set:** `skySet` (high above the clouds)
- **Camera:** Tight close-up (`FOV 38°`) centered on `hero`'s head perched atop his sky-high vertical neck against bright blue sky and soft distant cloud wisps.
- **Animation & Action:** `hero` wears giant wide-eyed clenched-teeth triumphant grin (`shocked_rich` / euphoric wide smile), blinking/bobbing gently in the breeze while a **cute blocky yellow bird** hovers beside his left cheek!
- **SFX:** Warm cheerful *ding / bright comedic resolution chord*.
- **Captions:** `"I've"` → `"never"` → `"been"` → `"happier"`

---

## 6. Deterministic Implementation Notes for 3D Code Generation

1. **Procedural Neck Telescoping Component:**
   - Give every character rig a `neckMesh` (`CylinderGeometry(0.115, 0.115, 1, 16)` in exact `skinColor`) anchored with its bottom pivot at `y = 1.66` (top of torso).
   - Expose `character.setNeckLength(len)` which sets `neckMesh.scale.y = len`, `neckMesh.position.y = 1.66 + len / 2`, and `headPivot.position.y = 1.66 + len + 0.24`. That single function drives every growth animation (`Shot 03`, `Shot 04`), shrink animation (`Shot 20`), ducking tilt (`Shot 08`), and ceiling-punch launch (`Shot 25`) without any mesh distortion.
2. **Instantaneous `CanvasTexture` Sign & Chalkboard Baking:**
   - Use a single helper `createTextSignTexture(lines, bgColor, styles)` for:
     - `EVERY / NO / = LONGER NECK` (`Shot 02`)
     - `...ROOM? NO` chalkboard (`Shot 07`)
     - `BURGER BARN` (`Shot 01`, `Shot 21`)
     - `OLD FACTORY` (`Shot 18`)
     - `NECK SHRINKER` (`Shot 19`, `Shot 20`)
     - `NECK SHRINK / $1000` (`Shot 20`)
3. **Pre-Built Crowd Instancing (`Shot 21`):**
   - For the 40+ lined-up citizens in `Shot 21`, generate ~6 distinct colorful torso/hair palette variants and place them along both curbs with randomized tall `neckLength` (`4.0` to `16.0` units) so the street reads instantly as an overwhelming canyon of stretched necks.
4. **Pure Function of `t`:**
   - Every shot, camera position/FOV, character pose, neck height, particle burst (cash bills, ceiling punch), and caption word must resolve deterministically from `elapsedTime = t` (`0.0 <= t <= 57.0`) so playback and frame-by-frame video capture match 1:1.
