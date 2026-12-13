---
name: lowpoly-lyric-video
description: Build vertical (9:16) short-form animated music/lyric videos in a blocky Roblox-style low-poly 3D look, with bold karaoke captions synced to a song or voiceover and a fast-cut, close-up-heavy story told through a simple allegory. Use this skill whenever the user wants a TikTok/Reels/Shorts animated song video, a "Roblox-style" or "low-poly" story video, a lyric video with highlighted word-by-word captions, or asks to recreate the style of a singing-storytime TikTok, even if they don't say "skill", "Roblox", or "lyric video" explicitly.
---

# Low-Poly Lyric Story Video

Produces a ~60-90 second vertical video in which a song (or sung/spoken narration) plays over blocky, Roblox-like 3D animation, with large karaoke-style captions. Style reference: a 70 s TikTok about a boy whose personal rain cloud follows him across a painted line that separates a rainy side of the street from a dry side.

This skill defines the **look, pacing, caption system, story shape, and build pipeline**. It does not supply songs or lyrics. The user brings the audio and words, or asks you to write original ones.

## 0. Rules before you start

- **Never reuse lyrics, audio, or characters from the reference video or any other copyrighted song.** Use the user's own audio/lyrics, or write original lyrics if asked.
- **Do not add a TikTok watermark, a fake handle, or any other creator's branding.** The reference had a platform watermark in the lower right. That is not part of the style.
- Ask the user for anything missing instead of inventing it: audio file (or lyrics to write a song for), story premise/allegory, target length, character names, and preferred toolchain. If they say "just do it", use the defaults below.

## 1. Inputs to collect

| Input | Default if not given |
|---|---|
| Audio file (mp3/wav/m4a) | Required. If none, produce a lyrics + shot list only and stop |
| Lyrics / transcript | Transcribe with word-level timestamps (see section 6) |
| Premise | Pick a simple allegory (section 4) and confirm it in one sentence |
| Resolution / fps | 1080x1920, 30 fps |
| Toolchain | Remotion + react-three-fiber (section 7), fall back to Blender headless |

## 2. Visual style

**Overall:** clean, toy-like, slightly glossy low-poly 3D. Think a Roblox-style neighborhood built from blocks, with soft global lighting and shallow depth of field on close-ups.

**Characters**
- Blocky bodies: box torso, box limbs, large box head. Flat-colored clothing (pink top, orange top, blue police uniform, white tee, green hoodie).
- Background characters have a **solid black bar over the eyes** (an anonymizing/"NPC" look) and a tiny mouth line. Keep them simple.
- **The protagonist is the only character with a full expressive face**: round black eyes, angled brows, a small mouth, and a distinctive hat (e.g. a red beanie with a pom-pom). Reserve full faces for emotional beats so they land.
- Authority figure archetype: police officer in navy uniform, cap, badge, arms crossed.
- Crowds of 3-6 kids/adults standing in loose groups, mostly static, reacting with small head turns and freezes.

**Environment**
- A single long residential street shown from different angles: grey asphalt, dashed white center line, sidewalks, lamp posts, low-poly round trees (faceted green spheres), houses with red or green pitched roofs and window flower boxes, a small shop, mailboxes, distant apartment tower, parked cars.
- **A split world.** One side is stormy, the other is sunny. A thick **glowing yellow line** runs down the street as the boundary. Signs like a red "NO CROSSING" board reinforce it.
- Storm side: dark faceted low-poly clouds, thin white vertical rain streaks (long stretched quads/lines, not particles), darker grading, wet road.
- Sunny side: saturated blue sky, a few puffy faceted clouds, bright green grass.

**Palette:** saturated primaries against a neutral grey street. Yellow is reserved for the boundary line and caption highlights, so use it nowhere else.

**Interior scenes:** simple room with a clothesline of colored shirts, purple sofa, red rug, grey stools, a ceiling light. Keep lighting soft and warm to contrast with the storm.

## 3. Camera and editing language

- **Cut rate:** about 55-60 cuts in 70 s (average roughly 1.2 s per shot). Start slower (first shot about 3.4 s, a wide establishing street shot), speed up through the middle (0.6-1.5 s shots), and slow slightly for emotional beats and the ending.
- **Cut on phrase boundaries** of the lyric, not mid-word. One caption card per shot is the norm.
- **Shot mix:** wide street establishing shots, low-angle hero shots looking up at standing characters, **extreme close-ups of faces and hats** (frame filled by the box head), foot/leg close-ups for "stepping" beats, over-the-shoulder walking shots, top-down or high 3/4 views for group geography, slow dolly down the street along the yellow line.
- Use a slight wide-angle lens, occasional dutch tilt on tense beats, and handheld-style micro-shake only on emotional close-ups.
- **Transitions:** mostly hard cuts. One **white-out flash** (frame fades to pale blue-white with rain streaks) for the moment of crossing or impact. End with a **hard cut to black** on the last caption.
- Keep the key subject in the upper two-thirds. Captions sit across the middle-lower band (section 5).

## 4. Story shape (fits ~60-90 s)

Use a one-sentence allegory with a visible physical boundary. Beat map with target timing as a share of runtime:

1. **World setup (0-10%)** Establish the two sides and who lives on each. Wide shots, calm.
2. **The rule (10-25%)** Introduce the line and the sign/authority that enforces it. Close-ups of the officer, kids on the dry side.
3. **Protagonist's want (25-40%)** Home life on the "wrong" side, small detail shots (clothesline, mailbox, umbrella). Make the viewer empathize.
4. **The crossing (40-55%)** A foot over the line, close-up, then white-out flash.
5. **Reaction (55-75%)** Everyone freezes, stares, adults stiffen. Alternate protagonist face and crowd.
6. **Consequence (75-92%)** The visual metaphor follows the protagonist (the storm cloud moves with him). Show it from above, then from his face.
7. **Cutoff ending (92-100%)** Hard cut to black mid-phrase for an open ending or a hook.

If the user supplies a different premise, keep the same bones: a visible divider, a single transgressive act, a crowd reaction, a lingering consequence, an abrupt ending.

## 5. Caption system (the signature element)

- **Content:** 2-4 words per card, all caps, centered, on 1 line (2 lines if needed, tight leading).
- **Position:** horizontally centered, vertically at about **60% from the top** of the frame. Keep the bottom 20-25% and the right edge ~12% clear for platform UI.
- **Type:** heavy geometric sans, uppercase (Montserrat ExtraBold/Black or Poppins ExtraBold). About 7-8% of frame height for cap height at 1080x1920 (roughly 96-110 px font size).
- **Fill:** white. **Active word(s)** being sung at that instant turn **yellow** (`#FFE600`). Whole card is visible at once, only the highlight moves.
- **Outline:** thick black stroke (about 8-10% of font size) plus a soft drop shadow. No background box.
- **Motion:** instant swap between cards (no slide), with a 2-4 frame scale "pop" (100% -> 108% -> 100%) on card change. Highlight switches on the exact word onset.
- Contractions and punctuation kept simple; no emoji in captions.
- Card duration = from first word onset to the last word's end, plus up to 80 ms tail. No gap longer than the actual silence.

## 6. Audio and timing

1. Convert audio to 16 kHz mono wav for analysis; keep the original for the final mux.
2. Get **word-level timestamps**. Preferred: `faster-whisper` with `word_timestamps=True` (or WhisperX for forced alignment). If the user provides lyrics, force-align them to the audio and use the user's text, not the transcript.
3. Group words into cards of 2-4 words, breaking on punctuation, breaths, and gaps over 250 ms.
4. Estimate tempo/beats (`librosa.beat.beat_track`) and snap shot cuts to the nearest beat or phrase boundary within +/-80 ms when it does not break a caption.
5. Emit one `timeline.json`:

```json
{
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "audio": "assets/song.mp3",
  "cards": [
    {
      "start": 3.40, "end": 4.80,
      "words": [
        {"text": "WORD", "start": 3.40, "end": 3.80},
        {"text": "WORD", "start": 3.80, "end": 4.80}
      ],
      "shot": "wide_street_storm_left"
    }
  ],
  "shots": [
    {
      "id": "wide_street_storm_left",
      "camera": {"type": "dolly", "from": [0, 2, 12], "to": [0, 2, 6], "fov": 70},
      "scene": "street",
      "notes": "stormy left, sunny right, yellow line centered"
    }
  ]
}
```

## 7. Build pipeline

**Default: Remotion + @react-three/fiber (all code, easy to iterate)**

1. `npx create-video@latest` (blank TypeScript template), add `three`, `@react-three/fiber`, `@react-three/drei`, `@remotion/three`.
2. Build reusable procedural assets in `src/assets/` (no external models needed):
   - `BlockPerson` (box head/torso/limbs, props: shirt, pants, hat, `eyeBar | face`, pose)
   - `House`, `Tree` (icosahedron with flat shading), `LampPost`, `Car`, `Mailbox`, `Sign`
   - `Street` (road, sidewalks, dashed line, glowing yellow boundary using emissive material + bloom)
   - `StormCloud` (merged flat-shaded icospheres), `Rain` (instanced thin boxes falling on a loop, deterministic by frame number)
3. Use **flat-shaded `MeshStandardMaterial`**, one directional light plus hemisphere light, soft shadows, light bloom on the yellow line and lamps, slight fog on the storm side.
4. Drive everything **deterministically from `useCurrentFrame()`** (no `Math.random()` at render time, seed any randomness) so renders are reproducible.
5. `Captions.tsx` reads `timeline.json`, renders the card for the current frame with active-word highlighting and pop animation.
6. `Shots.tsx` maps each shot id to a camera path plus scene composition; sequence them with `<Sequence from durationInFrames>`.
7. Mux the original audio, then render: `npx remotion render src/index.ts Main out/video.mp4 --codec=h264 --crf=18`.

**Alternative: Blender headless**
- Script scenes with `bpy` using the same asset list, render with EEVEE at 1080x1920, composite captions with ffmpeg `drawtext` or an ASS subtitle file (use `\k` karaoke tags for the yellow highlight). Use this if the user already works in Blender or wants more cinematic lighting.

## 8. Output layout

```
project/
  assets/song.mp3
  timeline.json
  src/ (Remotion project) | blender/ (scenes)
  out/video.mp4          # final 1080x1920, h264, aac
  out/preview_contact_sheet.jpg
```

## 9. Workflow to follow

1. Confirm inputs (section 1) and a one-sentence premise.
2. Produce the **beat map and shot list** (table: time range, caption text, shot description, camera). Show it to the user and get a quick OK before heavy rendering.
3. Generate `timeline.json` from the audio.
4. Build assets and shots; render a **low-res draft (540x960, 15 fps)** first.
5. Extract a contact sheet (`ffmpeg -i out/draft.mp4 -vf "fps=1/3,scale=360:-1,tile=4x2" sheet.jpg`) and review it against the checklist.
6. Fix problems, then render the final.

## 10. Quality checklist

- [ ] 1080x1920, 30 fps, h264 + aac, plays on a phone without letterboxing
- [ ] Every caption word highlights within about 2 frames of its audible onset
- [ ] No caption overlaps platform UI zones; text stays readable on both bright and dark shots (outline present)
- [ ] Average shot length is between 1.0 and 1.5 s; opening shot is at least 3 s; no shot longer than 3.5 s
- [ ] Protagonist is the only fully-faced character; other characters use eye bars
- [ ] Yellow is used only for the boundary line and caption highlights
- [ ] Storm/sun split is visible and consistent in every street shot
- [ ] Ending is a hard cut to black on the last caption
- [ ] No watermark, no third-party branding, no reused copyrighted lyrics or audio

## 11. Common mistakes

- **Over-detailed models.** The charm is in the blockiness. Keep geometry simple and colors flat.
- **Captions that lag the audio.** Re-align using forced alignment; do not trust raw transcript times for singing.
- **Slow, even pacing.** Static or evenly timed shots feel like slideshows. Vary shot length with the lyric energy.
- **Random rain.** Non-deterministic rain flickers between renders and breaks frame-by-frame rendering.
- **Faces everywhere.** Overusing full faces kills the emotional impact of the protagonist's close-ups.
