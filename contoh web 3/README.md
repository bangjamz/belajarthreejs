# AYO KULIAH INFORMATIKA DI UNIVERSITAS INSAN MAHARDIKA
**15-Second Code-Driven Motion Graphics Showcase (`1920×1080 @ 30fps`)**

Everything in this piece—every geometric primitive, 3D wireframe projection, typographic animation, optical prism rewind shader, anamorphic bloom, film grain, and every millisecond of the 48kHz stereo soundtrack—is generated **100% by code** with zero external media assets or audio samples.

## Deliverables
- **`ayo-kuliah-informatika-unima.mp4`** — YouTube-ready master (`1920×1080`, `30.00 fps`, `15.000s`, H.264 High Profile `bt709`, `48 kHz` Stereo AAC `256 kbps`, `+faststart`).
- **`index.html`** + **`motion-engine.js`** — Interactive cinema showcase player (Play/Pause `Space`, Restart `R`, Frame Step `←`/`→`, Mute `M`, click-to-seek act markers) running the exact deterministic motion engine live in the browser.
- **`synth_audio.py`** → **`audio.wav`** — Pure Python (`numpy` + `scipy`) 48kHz stereo procedural soundtrack & Foley synthesizer locked to `120 BPM` (`1 beat = 0.500s = 15 frames`).
- **`render.mjs`** — Zero-dependency Node.js + Headless Chrome + FFmpeg frame-accurate exporter.

## 15-Second Timeline (450 Frames @ 30fps, 120 BPM)
| Time | Frames | Act | Choreography & Sound |
|---|---|---|---|
| `0.00–0.50s` | `000–015` | **0. Ignition** | Terminal cursor blink snaps into a luminous horizontal cyan blade slicing the obsidian void. |
| `0.50–1.75s` | `015–052` | **1. AYO** | Clipped baseline overshoot entrance, 3D Z-depth outline tunnel fan-out, 32nd-note polarity stutter strobe. |
| `1.75–3.25s` | `052–097` | **2. KULIAH** | Whip-pan polarity flip to Swiss Gallery Chalk, counter-scrolling condensed kinetic bands, assembling 3D isometric cubes, `[ KULIAH ]` pneumatic clamp into glowing slit. |
| `3.25–6.50s` | `097–195` | **3. INFORMATIKA** | 5-column syllabic percussion (`IN · FOR · MA · TI · KA`) → monumental lockup → unfolding 3D Geodesic Icosahedron + nested Gold Cube + 3D depth-occluded orbital text ring → hyperspace **Portal Dive** through the central O-aperture. |
| `6.50–7.25s` | `195–217` | **4. DI** | Clean optical aperture snap into Swiss Chalk brutalist compass lockup, then hydraulic blast-door split. |
| `7.25–9.25s` | `217–277` | **5. UNIVERSITAS / INSAN / MAHARDIKA** | Deep Electric Cobalt colonnade → Obsidian warm golden pulse rings → Mahardika golden sunburst crest with glyph-masked metallic specular gleam. |
| `9.25–10.00s` | `277–300` | **6. ◄◄ REWIND MOMENT** | **Signature rewind moment:** screen fractures into 14 diagonal optical-prism glass louvers simultaneously scrubbing *actual earlier scenes* backwards in staggered time while the audio performs a real vinyl tape-stop + accelerating reverse-buffer time-scrub into a 65ms vacuum silence. |
| `10.00–13.60s` | `300–408` | **7. Grand Monolith Lockup** | Euphoric bass drop detonates into the full 3-tier poster lockup backed by a slow-breathing 3D Meridian Globe, self-drawing geometric crest, and masked cyan/gold specular light sweeps. |
| `13.60–15.00s` | `408–450` | **8. Resolve & Outro** | Confident legible hold, warm `Dmaj9` chord decay, clean cinematic shutter close to a vanishing cyan-gold horizon seam. |

## Re-Synthesizing & Re-Rendering
```bash
# 1. Regenerate 48kHz stereo procedural soundtrack (audio.wav)
python3 synth_audio.py

# 2. Re-render frame-accurate 1920x1080 @ 30fps MP4
node render.mjs
```
