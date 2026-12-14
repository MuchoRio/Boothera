# Boothera

[![CI](https://github.com/MuchoRio/Boothera/actions/workflows/ci.yml/badge.svg)](https://github.com/MuchoRio/Boothera/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/MuchoRio/Boothera/actions/workflows/pages.yml/badge.svg)](https://muchorio.github.io/Boothera/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Match the Pose. Print the Era.**

**Live Studio:** [muchorio.github.io/Boothera](https://muchorio.github.io/Boothera/)

**Browser-only Korean self-photo studio** built around **Pose Match** pairing, 103 Solo/Duo/Trio/Group pose references, custom pose uploads, 12 film filters, Framed Strip paper presets with footer captions and date stamps, live WebRTC countdown, Live Motion GIF/Video export, and high-resolution 2x PNG export (`boothera-*.png`).

All camera frames and uploaded photos are processed locally on HTML5 Canvas inside your browser. Zero images are uploaded or stored on any server.

## Features

- **Focused `Pose Match Studio` & 4 Color Palettes**: Opens with the `BOOTH / ERA` Welcome Cover, then launches into the **`35MM PRINT TRAY`** (`Pose Match Dispenser`) with `Fit All` | `Zoom` preview modes, `0.5x` Wide Cam support (optical zoom, Ultra-Wide lens detection, or full-sensor wide FOV), per-shot `Retake` strip controls, smart auto-adapting live view (`Side` for portrait/square poses, `Stack` for wide poses), `Flip Cam` multi-lens switching, `35MM PRINT TRAY` delivery animation, and 4 live WCAG AA palettes (**Forest Green**, **Vintage Cobalt**, **Signal Orange**, **Espresso Ink**).
- **4-Tab Studio Inspector & Visual Pair Examples**: Organized into `Layout` (live mini-strip diagrams for `1 Pair`, `2 Pairs`, `3 Pairs`, `0s/3s/5s/10s` countdown timer, `Auto` vs `1-by-1` multi-take pacing, `Pose Top` / `You Top`, `Borderless` / `Framed Strip`), `Poses` (103 built-in Solo/Duo/Trio/Group + custom pose gallery with search, shuffle, `Shuffle All`, and 6 curated 1-click **Pose Packs**), `Style` (compact `Paper | Filter | Cut Style` sub-tabs with 27 paper patterns, `Flat | Raised | Deboss` relief, footer caption, date stamp, 12 film filters, and 14 Cut Styles with `My Photo Only | Both`), and `Stickers` (post-capture iOS emoji & die-cut tag editor with direct canvas drag).
- **Interactive Crop & Pose Orientation Editor**: Crop and pan captured or imported photos to match strip slots cleanly (`Crop` in `Retake / Crop` or `Cuts`), plus reshape, flip horizontal/vertical, rotate 90°, and pick `Original` / `Horizontal 4:3` / `Vertical 3:4` / `Square 1:1` / `Wide 16:9` when uploading or editing pose references.
- **Unified 3-Mode Studio (`Pose Match` | `Free Strip` | `Split L | R`)**: Switch cleanly on the Welcome Cover or header bar between Pose Match pairing and pose-free Classic Strip engines (`Free Strip` 1-Cut through 6-Cut and `Split L | R`, plus `Mood Light`, `Print Window`, `Pose Guides`, and calibrated `0.5x` Wide Cam), lazy-loaded on demand.
- **Mode-Aware Cut Styles, Custom Poses & Idea Cards**: Choose from 16 cut styles (`Clean`, `Shape Mix`, `Film Roll`, `Instant Border`, `Editorial Frame`, `Stamp Perf`, `Washi Tape`, `Retro VHS`, `Mat Bevel`, `Photo Corners`, `Contact Sheet`, `Craft Stitch`, `Y2K Digicam`, `Photocard Lace`, plus mode-scoped **`Couple Poses`** with 12 poses and **`Solo Guides`** with 10 guides; 14 styles in `Pose Match`, 15 per Classic mode), pick poses per cut (`01..06`), apply Packs (`K-Idol Classic`, `Chaotic Cat Energy`), Shuffle, or open the non-printed **Pose Idea Card** with optional reference photo import.
- **Custom Paper Color, 27 Patterns (`Flat | Raised | Deboss`) & Image Import**: Pick any of 6 studio paper presets, dial a custom hex solid color with adaptive WCAG contrast, apply 27 procedural patterns (including 9 3D tactile styles like `Quilted`, `Puff Hearts`, `Pearls`, `Ribbed`, `Waffle`, `Fluted`, `Puff Stars`, `Linen`, and `Foil Shine`) with `Compact | Normal | Bold` scale and `Flat | Raised | Deboss` relief, or upload your own `Cover`/`Tile` background image.
- **5 Photo Frame Layouts**: `1-Cut Wide` (full-bleed `16:9` at `1920x1080` or optional paper-framed border when patterns/colors are selected), 2-Cut (`1x2`), 3-Cut (`1x3`), 4-Cut Classic (`1x4`), and 6-Cut Grid (`2x3`).
- **Mood Light & Print Window with Custom Side/Cut Targeting**: Apply `Mood Light (Red Glow)` (`Red Flash`, `Infrared`, `Sunset Beam`, `Midnight Blue`) and `Print Window (Cutout)` (`Full Scene` or `Box Only` in `Warm Print`, `B&W Grain`, `Color Pop` + handwritten notes) independently to `Both`, `Left (L)`, or `Right (R)` and specific cuts (`01..06`).
- **12 Effects & Photo Finish Controls**: `Original`, `Seongsu Soft`, `Haru Cool`, `35mm Warm`, `B&W Noir`, `Milk Tea`, `Peach Bloom`, `Tokyo Cyan`, `Kodak Gold`, `Y2K Flash`, `Soft Dream`, and `Vintage Sepia`, paired with `Soft Vignette`, `Retro LED Date`, and 1px organic `Film Grain` (`Off` crystal-clear default / `Subtle` / `Strong`), plus **Ghost Flip** mirroring in `Split L | R` mode.
- **iOS Emoji & Die-Cut Stickers**: Browse 100+ iOS emojis and tag stamps across 7 categories (`Love`, `Faces`, `Hands`, `Cute`, `Sky`, `Booth`, `Tags`), toggle white die-cut **iOS Outline** borders, drag directly on the preview Canvas, adjust size/rotation, and insert quick emojis into your strip caption (up to 36 characters).
- **6 Studio Paper Frames**: `Studio White`, `Obsidian`, `Cream Film`, `Blush Petal`, `Sky Soda`, and `Matcha Milk`.
- **Flexible Capture & Upload**: Auto-capture countdown (`3s`, `5s`, `10s`), `Left (L)` / `Right (R)` / `All` target selection, Mirror toggle, per-frame retake or replacement, multi-photo file import, and 2x PNG export.
- **Dual Studio Themes**: `Studio Cream` (light) and `Darkroom` (dark) with WCAG AA contrast tokens and full keyboard accessibility.

## Tech Stack

- React 19 + TypeScript (strict mode)
- Vite + Tailwind CSS v4
- HTML5 Canvas 2D + WebRTC `getUserMedia` + Web Audio API
- Lucide React icons + Vitest unit tests

## Local Development

Requires **Node.js 20+**.

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev`: Start local Vite dev server (`http://localhost:5190`)
- `npm run build`: Build production bundle into `dist/`
- `npm run typecheck`: Run strict TypeScript check (`tsc --noEmit`)
- `npm test`: Run Vitest unit tests
- `npm run preview`: Preview production build locally (`http://localhost:4190`)

## License

[MIT](LICENSE)
