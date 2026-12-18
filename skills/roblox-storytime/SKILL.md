---
name: roblox-storytime
description: Makes a narrated 9:16 Roblox-style "what if" storytime short entirely in code with three.js (no Blender, no Roblox Studio). Blocky R6-style avatars with drawn decal faces, a sunny Bloxburg-like suburb and cosy interiors, warm golden-hour light, heavy bloom and vignette, glowing gold objects, white flashes on magic beats, a first-person voiceover and ONE spoken word on screen at a time. Renders in headless Chrome at about 0.4 s a frame. Use when the user runs /roblox-storytime, asks for a Roblox storytime / "what if" story short, a narrated Roblox-style TikTok, or wants the Roblox-style shorts made without Blender.
---

# /roblox-storytime

```
┌──────────────────────┐
│  warm suburb, bloom  │  blocky R6-style kids with decal faces
│      ▄█▄  ✦          │  glowing gold objects, white flash on magic beats
│      ███             │
│      kind            │  ONE word, white with a black outline, ~58 % down
│                      │  a cut every ~2 s, slow push-ins, heavy vignette
└──────────────────────┘
```

What the style is, studied frame by frame from a 135 s reference: `reference/BREAKDOWN.md`. Read it before writing a story.
`engine/` is a finished, original 15.4 s demo, "Kindness stars" (6 shots: the street, a star falling into a boy's hands,
Mia with her first star, her bedroom, the glowing jar, her face as the jar flares). Copy it and change it.

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -d "$KIT/node_modules/playwright" ] || bash "$KIT/setup.sh"
PY="$KIT/.venv/bin/python"; [ -x "$PY" ] || PY="$KIT/.venv/Scripts/python.exe"      # Windows venv layout
[ -x "$PY" ] && [ -d "$KIT/models" ] || bash "$KIT/setup.sh" --voice            # free voice + word timings, ~1 GB once
```
Needs ffmpeg, Node and Python 3.9+. Without a usable GPU set `GL=swiftshader` (much slower).

## The engine
| File | What |
|---|---|
| `src/shots.js` | **The edit.** `CAPTIONS` (`[start, word, end?]`), `DURATION`, `FLASHES` (white) and `FADES` (black) as `[rise, full, hold end, gone]`, one function per shot and the `SHOTS` list. `build({makeStage})` returns `{scene, camera, update(t)}`; `update` may return `{dof, bloom, exposure, vignette}`. |
| `src/blocky.js` | `makeAvatar({skin, shirt, pants, sleeves, hair, hairStyle, bow, print, face, scale})`. Hair: `short long bun spiky none`. Prints: `star heart none`. Kids `scale` 0.75-0.82. `setPose({lArm, rArm, lLeg, rLeg: [forward, out], head: [nod, turn], body: [lean, turn]})` in degrees, `setFace('smile' / 'grin' / 'happy' / 'o' / 'sad' / 'cry' / 'worry' / 'sleep')`, `setGlow(0..1)` (the gold "angel" silhouette + halo). Motion presets `walk(t)`, `run(t)`, `wave(t)`, `idle(t)`, `hold()`; sitting is `{lLeg: [90, 2], rLeg: [90, 2]}`. |
| `src/world.js` | `street()`, `house({wall, roof, door, floors})`, `tree()`, `pine()`, `fence(len)`, `car(color)`, `lamppost()`, `bedroom()`, `jar(n)`, `glowStar(size)`, `glowLight(color, power, haloSize)`, `box(w, h, d, color, x, y, z)`. Road runs along z; houses face the road. |
| `src/main.js` | Renderer, sky presets (`day`, `dusk`, `night`), `makeStage({sky, interior, sunDir, sun, shadowSize})`, post (bloom, soft focus, warm grade, vignette, grain), flashes and captions, `window.renderAt(t)`. |
| `src/anim.js` | `kf` keyframes, easings, `range`, `cam(fov)`, `place(camera, pos, look)`, `shake`. |
| `captions.py` | word timings -> one-word `CAPTIONS` + `DURATION`. |

## The hook (first 3 seconds)
Most viewers decide in under 2 seconds. In this style the hook is the world rule, said as a fact in first person ("In my town, every kind thing you do drops a star from the sky."), and it should already hint at the cost or the twist ("...and I only ever had one.").
- **Say it by 0.0 s, in 12 words or fewer.** No greeting, no "so", no "did you know", no "in this video". The first word is already part of the idea.
- **Name the specific thing.** "the Golden Gate Bridge", not "a famous bridge". A proper noun or a number stops the thumb; a category doesn't.
- **Open a gap, don't close it.** The hook states something that sounds wrong, impossible or high-stakes and holds back the answer. Line 2 raises the stakes or adds a second strange fact; the answer comes no earlier than the payoff.
- **Frame 1 is the hook in motion,** never an establishing shot or a title: the strangest image of the video (a gold star falling into a kid's hands) already moving, with its caption on screen. It must make sense muted: picture plus caption alone tell the viewer what's at stake.
- **Write three hooks and keep the strongest.** Try a different angle each time (the twist as a question, the stakes as a statement, the wrong belief stated as fact). Show the user all three with your pick on top.
- **Close the loop.** The last line answers the hook and, where it can, echoes its words, so a replay flows straight back into line 1.

## Steps
1. **Story.** Use the user's, or write one in the shape from `BREAKDOWN.md`: the world rule in one line, fast examples, the hero and the counting object, an everyday montage that plants shots, the disaster, the reveal that re-reads the montage, a short button. First person, plain words, about 2.6 words a second (60 s is about 150 words). Never reuse the reference's story, names or narration.
2. **Project.** Copy the engine (`<project>` must not exist) and link the shared packages:
   ```bash
   cp -R "$SKILL_DIR/engine" <project> && rm -rf <project>/node_modules <project>/audio/*
   ln -s "$KIT/node_modules" <project>/node_modules     # Windows without dev mode: New-Item -ItemType Junction -Path <project>\node_modules -Target <kit>\node_modules
   ```
   Write the script into `<project>/script.json` as a list of sentences.
3. **Voice.** Best is the user's own take: `ffmpeg -i <take> -ac 1 -ar 44100 <project>/audio/vo.wav`. Otherwise, from the project, the free Kokoro voice: `"$PY" "$SKILL_DIR/../stick-figure/engine/tools/tts_kokoro.py" af_heart 1.05` (or `am_michael`, `am_adam`, `bf_emma`), then copy `audio/vo_kokoro.wav` to `audio/vo.wav`. Set `PYTHONUTF8=1` on Windows.
4. **Captions.** `"$PY" "$KIT/words.py" audio/vo.wav script.json`, then `python captions.py audio/vo.words.json` and paste `CAPTIONS` and `DURATION` over the ones in `src/shots.js`.
5. **Shots.** One shot per phrase (1.5-3 s; a cut about every 2 s), starting 0.05-0.1 s before the phrase's first word. Copy the closest demo shot and change people, sets and camera. Mix wides, 2-shots, big face close-ups for every emotional word, and inserts of the glowing object. Put a `FLASHES` entry on each magic or impact word. `update(t)` must depend only on `t`.
6. **Stills.** `node render.mjs stills 1.5,4,6.5 stills` from the project. Look at one still per shot before the full render.
7. **Render.** `node render.mjs video silent.mp4 30`, then:
   ```bash
   ffmpeg -i silent.mp4 -i audio/vo.wav -map 0:v -map 1:a -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 17 -pix_fmt yuv420p -af "apad,loudnorm=I=-14:TP=-1.5" -c:a aac -b:a 192k -shortest <name>.mp4
   ```
8. **Check** a contact sheet (`ffmpeg -i <name>.mp4 -vf "fps=1.3,scale=180:-1,tile=10x2" -frames:v 1 sheet.jpg`): every caption readable, no frame washed white outside a flash. Hand over the mp4 path.

## Lessons from building the demo (each one cost a render)
- **Glow is the trap.** A point light 0.3 m from a face blows the frame out: keep `glowLight` power 0.25-1.5 near faces, halos (`haloSize`) about 3x the glowing object, and lower `bloom` / `exposure` (0.45 / 0.8) on inserts where a glowing object fills the frame.
- Depth of field smears glow across the frame: `aperture` 0.0015-0.002 at most.
- Before placing a camera, check what stands there: houses sit at x = +-13 (fronts at +-9.5), porches out to +-7.6, lamps at x = +-5.2, every 24 m from z = 2.
- Captions need the thick black stroke: white words disappear on a glowing jar.
- `walk()` has no foot planting: move walkers about 0.9 m/s, or frame them from the waist up.

## Not in the kit yet (build per story, as small functions in `world.js`)
Railway crossing, train, bus, shop shelves, kitchen and dining table, dog. Keep the look: boxes, cylinders and spheres, flat saturated colours, canvas-drawn textures.
