---
name: cognotik-essay-presentation-to-video
description: >-
  Turn an HTML presentation (produced by cognotik-essay-persuasive-essay-presentation:
  presentation.html + storyboard.json + narration.json) into a single polished,
  full-length narrated MP4 video. Reuses the presentation's external
  narration.json and canonical 1920x1080 viewport, obeys step-aware progressive
  reveal navigation (advancing bullet by bullet without skipping slides), and
  combines Playwright recording, TTS narration (.tts-cache), Playwright HTML
  demo reporting (@cognotik/e2e-demo-kit), and HyperFrames post-processing into
  one unified single-video pipeline. Use when the user asks to turn a
  presentation or slide deck into a narrated video.
---

# Presentation to Video (Playwright + Narration + HyperFrames)

Turn a self-contained HTML presentation (`presentation.html` + `storyboard.json` + `narration.json`) into **one cohesive, full-length narrated MP4 video** that **actually gives the presentation**—complete with progressive bullet-by-bullet delivery, a Playwright demo report, cached TTS narration, captions (`.srt`/`.vtt`), and a headless HyperFrames post-processing pipeline.

Unlike multi-episode series demos or short highlight reels, this skill delivers the **complete talk** directly from the slide deck and its shared external `narration.json`: no `series.json`, no multi-episode splitting, and no compressed overview summary.

## Resources & Scripts

| File | Purpose |
| :--- | :--- |
| [`scripts/init-presentation-video.mjs`](./scripts/init-presentation-video.mjs) | Zero-dependency Node.js scaffolder: reads `<presentation-dir>/narration.json` (building it from `storyboard.json` if missing) and creates `<presentation-dir>/render-video.sh` plus `<presentation-dir>/video/` with `video.config.json`, `e2e/` (step-aware Playwright + `@cognotik/e2e-demo-kit`), `compositions/*.html`, `build-composition.mjs`, and `render.mjs`. |
| [`references/authoring-and-pipeline.md`](./references/authoring-and-pipeline.md) | Full-delivery narration standards, step-aware progressive reveal navigation in Playwright, viewport parity (`1920×1080`), `DEMO_VIDEO=0` vs `1` pacing, HyperFrames single-video contract, and troubleshooting. |

> **Prerequisites:**
> - An existing presentation (`presentation.html` + `storyboard.json` + `narration.json`) created with [`cognotik-essay-persuasive-essay-presentation`](../cognotik-essay-persuasive-essay-presentation/SKILL.md).
> - Read [`../hyperframes/SKILL.md`](../hyperframes/SKILL.md) before modifying HyperFrames scene templates under `compositions/`.

---

## Target Directory Layout

```text
<presentation-dir>/
├── presentation.html                 # Source WCAG 2.2 HTML slide deck (1920×1080 stage + step reveal)
├── storyboard.json                   # Slide metadata, beats, sparkline, full delivery script
├── narration.json                    # Shared external step-aligned narration (single source of truth)
├── render-video.sh                   # Single-command executable to rebuild deck, record, and render MP4
└── video/                            # Self-contained single-video pipeline
    ├── video.config.json             # Editorial config (brand, theme, viewport, intro/outro, FX, output path)
    ├── build-composition.mjs         # Reads report/video.mp4 + report/timeline.json -> writes index.html
    ├── render.mjs                    # Zero-agent Node.js rebuild + HyperFrames check + render runner
    ├── e2e/                          # Single-video Playwright + @cognotik/e2e-demo-kit runner
    │   ├── package.json              # Scripts: record, record:fast, render, all
    │   ├── playwright.config.ts      # createPlaywrightConfig({ viewport: { width, height } })
    │   ├── fixtures/demoHarness.ts   # Static server + step-aware navigation & assertion helpers
    │   └── presentation.spec.ts      # Reads ../../narration.json, walks slides & progressive steps 1..K
    ├── report/                       # Emitted by Playwright / @cognotik/e2e-demo-kit
    │   ├── index.html                # Interactive Playwright demo report
    │   ├── episode.json              # Recording metadata
    │   ├── timeline.json             # Exact slide/step timestamps + gameplay segment + events[]
    │   ├── video.mp4                 # Raw narrated slide capture
    │   ├── video.srt / video.vtt     # Synced captions
    │   └── screenshots/*.png         # Per-slide verification screenshots
    ├── assets/
    │   └── source.mp4                # Auto-synced copy of report/video.mp4 for HyperFrames
    ├── compositions/                 # HyperFrames GSAP scene templates (matched to viewport)
    │   ├── intro.html                # Kinetic editorial title card
    │   ├── chapter-banner.html       # Optional beat / section lower-third overlay
    │   ├── fx-overlay.html           # Optional timeline.json-synced spotlight ring
    │   └── outro.html                # Branded CTA end card
    └── index.html                    # Generated static HyperFrames root composition
```

---

## Step 1: Verify Environment & Scaffold `video/`

1. Check HyperFrames / FFmpeg availability once:
   ```bash
   node .agents/skills/hyperframes/scripts/plugin-cli.mjs doctor --json
   ```
   Confirm `ffmpeg` and `ffprobe` are `ok`.
2. Scaffold the single-video pipeline from your presentation directory:
   ```bash
   node .agents/skills/cognotik-essay-presentation-to-video/scripts/init-presentation-video.mjs \
     --presentation "<path/to/presentation-dir-or-storyboard.json>"
   ```
   - Optional flags: `--theme <paper-light|ink-dark|high-contrast>`, `--out <video-dir>`, `--demo-kit <path-to-e2e-demo-kit>`, `--force`.
   - Reuses `<presentation-dir>/narration.json` directly (if missing, automatically runs `build-presentation.mjs` first to generate `presentation.html` + `narration.json`).
   - Propagates `narration.json`'s canonical `viewport` (`1920×1080` default) into `playwright.config.ts`, `video.config.json`, and `compositions/*.html` so capture and post-processing match 1:1.

---

## Step 2: Verify Full-Delivery Narration (`<presentation-dir>/narration.json`)

Review `<presentation-dir>/narration.json` (authored in `storyboard.json` and compiled by `build-presentation.mjs`) against [`references/authoring-and-pipeline.md`](./references/authoring-and-pipeline.md):

1. **Give the presentation, don't overview it:** Each content slide should deliver a real talk—typically **100–175 spoken words (~40–70s)** distributed across step `0` (slide intro/visual framing) and steps `1..K` (each revealed bullet, card, objection, or table row, ~25–55 words each). Do **not** compress slides into 1–2 sentence summaries.
2. **Single source of truth:** Make narration edits in `storyboard.json` (then re-run `build-presentation.mjs` to regenerate `presentation.html` + `narration.json`) or directly in `<presentation-dir>/narration.json` if only tweaking spoken phrasing. Never fork a separate shortened copy inside `video/`.
3. **Deterministic, ear-ready speech:** Replace raw markdown, paths, or bracketed tags (`[fact:C1]`) with natural speech, and keep strings static so `@cognotik/e2e-demo-kit`'s `.tts-cache/` hits cleanly on re-runs.
4. **Step-level highlights:** Each step in `narration.json` may specify `highlightSelector` (defaulting to `.visual-stage` on step `0` for visual slides and `[data-step="K"]` on step `K`), driving smooth cursor emphasis and optional HyperFrames spotlight callouts.

---

## Step 3: Run Step-Aware Playwright Verification & Narrated Recording

From `<presentation-dir>/video/e2e/`:

1. **Install dependencies** (first time):
   ```bash
   npm install
   ```
2. **Fast verification pass (`DEMO_VIDEO=0`)** — runs in seconds, verifies every slide **and every progressive reveal step** advances cleanly via `ArrowRight` without ever accidentally skipping a slide, checks zero console/page errors, and captures per-slide screenshots:
   ```bash
   npm run record:fast
   ```
   Inspect `video/report/index.html` and spot-check screenshots in `video/report/screenshots/` to confirm `1920×1080` full-bleed framing, typography, SVG rendering, and contrast.
3. **Full narrated recording (`DEMO_VIDEO=1`)** — pre-renders all step TTS clips into `.tts-cache/`, records the complete step-by-step presentation, and writes `video/report/video.mp4`, `video.srt`, `video.vtt`, `timeline.json`, and `index.html`:
   ```bash
   npm run record
   ```

---

## Step 4: Configure & Build the HyperFrames Post-Processing Composition

1. Review `video/video.config.json`:
   - `width` / `height` match `narration.json`'s `viewport` (`1920×1080` default).
   - `trimMode: "gameplay"` (default) automatically strips `@cognotik/e2e-demo-kit`'s built-in Playwright intro/outro splash posters via `timeline.json` `segments.gameplay` so HyperFrames supplies the crisp kinetic `intro.html` and `outro.html` cards instead.
   - `hasAudio: true` preserves the full slide narration track from `report/video.mp4`.
   - `showBeatBanners` / `showCallouts` control optional lower-third beat bumpers and `timeline.json`-synced spotlight rings.
   - `outputPath` defaults to `../<slug>-presentation.mp4` (one final MP4 alongside `presentation.html`).
2. Build and lint the HyperFrames composition from `<presentation-dir>/video/`:
   ```bash
   node build-composition.mjs
   node <repo-root>/.agents/skills/hyperframes/scripts/plugin-cli.mjs check --json
   ```
   Fix every lint error reported by `check --json`.
3. **Visual frame check:** Run `snapshot --review` (or targeted `--at` timestamps at the intro card, a mid-deck slide, and the outro card) to confirm safe margins (90% action-safe, 80% title-safe) and crisp legibility.

---

## Step 5: Render the Final Single Video

Run the zero-agent Node.js render runner from `<presentation-dir>/video/`:

```bash
node render.mjs
```

`render.mjs` automatically rebuilds `index.html` from the latest `report/video.mp4` + `report/timeline.json`, runs `hyperframes check --json`, and renders the final MP4 to `video.config.json`'s `outputPath` (e.g., `<presentation-dir>/<slug>-presentation.mp4`).

### Re-Running the Entire Pipeline from One Command

`init-presentation-video.mjs` always scaffolds an executable `<presentation-dir>/render-video.sh` script that runs the entire pipeline end to end (rebuild + verify `presentation.html` and `narration.json`, ensure `e2e/node_modules`, record step-by-step Playwright narration reusing `.tts-cache/`, and run `video/render.mjs`):

```bash
./<presentation-dir>/render-video.sh              # Full end-to-end rebuild & render
./<presentation-dir>/render-video.sh --skip-record # Re-render MP4 from existing video/report/video.mp4
./<presentation-dir>/render-video.sh --fast        # Rebuild deck + fast DEMO_VIDEO=0 verification only
```

Present the user with clickable `file://` links to:
- The final rendered MP4 video
- The single-command re-render script (`<presentation-dir>/render-video.sh`)
- The shared external narration script (`<presentation-dir>/narration.json`)
- The Playwright demo report (`video/report/index.html`) and captions (`video/report/video.vtt`)
- The source presentation (`presentation.html`)
