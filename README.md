# Half-Booth

**Browser-only Korean self-photo studio photobooth** with Half-Split (L | R) heart-pose cuts, 12 color & film effects, draggable emoji stickers, live WebRTC countdown, and high-resolution 2x PNG export.

All camera frames and uploaded photos are processed locally on HTML5 Canvas inside your browser. Zero images are uploaded or stored on any server.

## Features

- **Half-Frame Split Studio & 4 Color Palettes**: Original asymmetric `HALF / BOOTH` cover with `Solo Frame` / `Split L | R` mode switching, **`35MM PRINT TRAY`** slide-out delivery animation + printer audio + post-delivery `Save PNG` quick bar, live palette switcher (**Forest Green**, **Vintage Cobalt**, **Signal Orange**, **Espresso Ink**) across Light & Darkroom themes, and a clean **Floating Icon Dock** opening offset studio drawers (`Layout`, `Effects`, `Frame`, `Stickers`, `Stamp`, `Cuts`).
- **Mode-Aware Cut Styles, Custom Poses & Idea Cards**: Choose from 10 cut styles (`Clean`, `Shape Mix`, `Film Roll`, `Instant Border`, `Editorial Frame`, `Stamp Perf`, `Washi Tape`, `Retro VHS`, mode-scoped **`Couple Poses`** with 12 poses, or **`Solo Guides`** with 10 guides), pick poses per cut (`01..06`), apply Packs (`K-Idol Classic`, `Chaotic Cat Energy`), Shuffle, or open the non-printed **Pose Idea Card** with optional reference photo import.
- **Custom Paper Color, Patterns & Image Import**: Pick any of 6 studio paper presets, dial a custom hex solid color with adaptive WCAG contrast, apply 6 procedural patterns (`Polka Dot`, `Gingham`, `Checker`, `Pin Stripes`, `Grid`, `Micro Stars`), or upload your own `Cover`/`Tile` background image.
- **5 Photo Frame Layouts**: `1-Cut Wide` (full-bleed `16:9`, exports at `1920x1080`), 2-Cut (`1x2`), 3-Cut (`1x3`), 4-Cut Classic (`1x4`), and 6-Cut Grid (`2x3`).
- **Mood Light (Red Flash & Infrared)**: Cinematic brake-light / infrared spotlight glow (`Red Flash`, `Infrared`, `Sunset Beam`, `Midnight Blue`) with selectable focal zone (`Face`, `Center`, `Top-Left`, `Top-Right`), glow intensity (`30%–100%`), live viewfinder preview, and automatic dual-half Spotlight framing in `Split L | R`.
- **Print Window (Photobooth Cutout)**: Toggle between `Full Scene` (full-color scene with inset `Warm Print`, `B&W Grain`, or `Color Pop` cutout box) or `Box Only` (crops tightly to a standalone vintage print card), with `Solo Frame` Left/Center/Right alignment, dual-half centered cutout framing in `Split L | R`, width/vertical sliders, drag-to-reposition controls, organic film grain, and handwritten notes in 3 fonts (`Gaegu`, `Nanum Pen`, `Caveat`).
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
