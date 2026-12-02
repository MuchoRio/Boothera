# Changelog

All notable changes to Half-Booth are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [0.13.1] - 2026-12-03

### Fixed
- **12 Distinct Couple Pose Vector Guides (`poseVectors.ts`)**: Replaced shared placeholder circles (`Cheek Lean`, `Serious vs Blep`, `Shy vs Smug`, `Grumpy vs Prop Hat`, `Jealous vs Snacking`) and diagonal slashes (`Side Peace`, `Finger Gun`) with bespoke V-sign hands, finger-gun + dodge shock, upside-down prop cup hat, soft-serve ice cream cone, comic anger vein, shy blush, `:3` smug smirk, crown & halo silhouettes shared 1:1 between live viewfinder and 2x PNG export.

## [0.13.0] - 2026-12-03

### Fixed
- **`1-Cut` Paper Margins & Patterns Support**: Automatically activates framed studio borders and footer on `1-Cut` whenever any pattern (`Polka Dot`, `Gingham`, etc.), custom color, imported image, or non-white preset is active, paired with a manual `Paper Frame` / `Full Bleed` toggle.
- **Exact Proportional Dispenser Preview**: Locked `<canvas>` aspect ratio inside `DispenserChute` and `StripPreviewPanel` so `1-Cut` and multi-cut strips never compress or look squished horizontally.

### Added
- **Independent Side & Cut Effect Targeting (`Both` / `Left (L)` / `Right (R)` + Custom Cuts)**: Both `Mood Light` and `Print Window (Cutout)` now expose `Apply Side` and `Apply Cuts` controls so each half or individual cut can carry different effects simultaneously without forced mirroring.

## [0.12.0] - 2026-12-03

### Added
- **3 New Cut Styles (`Stamp Perf`, `Washi Tape`, `Retro VHS`)**: Expanded frame overlays to 10 studio styles compatible with both `Solo Frame` and `Split L | R`.
- **Per-Cut Custom Pose Picker & Preset Packs**: Expanded `Couple Poses` to 12 options (including `Serious vs Blep`, `Shy vs Smug`, `Grumpy vs Prop Hat`, `Jealous vs Snacking`, `Finger Gun`, `Crown & Halo`) and `Solo Guides` to 10 options, with per-cut dropdown selection (`CUT 01..06`), pack presets, and `Shuffle`.
- **Floating Viewfinder Pose Idea Card (`ViewfinderPoseCard`)**: Non-printed top-right studio card displaying custom vector character mood illustrations and `L/R` or `Solo` prompts per cut, quick `< / >` pose cycling, and user-uploaded reference sample photo support.
- **Custom Paper Color, 6 Studio Patterns & Image Import**: Added custom solid color picker with automatic WCAG AA footer ink contrast, 6 Canvas patterns (`Polka Dot`, `Gingham`, `Checker`, `Pin Stripes`, `Grid`, `Micro Stars`), custom image upload (`Cover` / `Tile`), and footer readability pills.

## [0.11.0] - 2026-12-03

### Fixed
- **Dual-Half Native `Print Window` & `Mood Light` in `Split L | R`**: Refactored both live viewfinder overlays and Canvas strip/PNG rendering so `Print Window (Cutout)` and `Mood Light` render independently per filled half (`01L` and `01R`) with strict clipping, zero center-seam bleed, centered `Box Only` crops, and zero overlay leakage onto empty `Partner half waiting` placeholders.

## [0.10.0] - 2026-12-03

### Added
- **Mode-Aware Pose Packs (`Couple Poses` vs `Solo Guides`)**: Scoped `Couple Poses` strictly to `Split L | R` mode and added `Solo Guides` (`Portrait Oval`, `Rule of Thirds`, `Golden Headroom`, `Close-Up Focus`, `Soft Tilt`, `Wide Frame`) strictly for `Solo Frame`, automatically sanitizing incompatible overlays when switching modes.
- **2 New Studio Cut Styles**: Added `Instant Border` (white instant-photo inner matte + `NO.01..NO.06` index) and `Editorial Frame` (35mm corner viewfinder brackets with `ISO 400`, `F/2.8`, and `FRAME 01..06` stamps) across both `Solo Frame` and `Split L | R`.

## [0.9.0] - 2026-12-03

### Added
- **Ghost Horizontal Flip (`Flip` toggle)**: Added a `Flip` toggle button beside `Ghost Opacity` in `Split L | R` mode (`scaleX(-1)`, enabled by default) so symmetric partner poses align effortlessly without retaking.
- **1px Organic Silver-Halide Film Grain (`filmGrain.ts`)**: Replaced coarse square-block noise with a cached `160x160` 1px `ImageData` Gaussian-approximated `CanvasPattern` (`overlay` blend) across studio strips and Print Window cutouts.

### Changed
- **Crystal-Clear Default (`Film Grain: Off`)**: Changed default `grainLevel` from `subtle` to `off` so clean studio photos render razor-sharp with zero grid artifacts on flat walls.
- Extracted `HalfModeBar` from `CameraViewfinder` to preserve strict single-responsibility modularity.

## [0.8.0] - 2026-12-03

### Added
- **4 Selectable Studio Accent Palettes (`AccentSwitcher`)**: Added a live palette icon button (`Palette` icon + swatch indicator) in both the Welcome Cover and Studio Header to switch seamlessly between **Forest Green**, **Vintage Cobalt**, **Signal Orange**, and **Espresso Ink** across Light and Darkroom modes with `localStorage` persistence and WCAG AA verified contrast.

### Changed
- **Original Half-Frame Split Studio Redesign**: Replaced the previous cover and dispenser motif with an original asymmetric 2-column cover (`NO. 01 · HALF-FRAME STUDIO`, `HALF / BOOTH`, `Solo Frame` | `Split L | R`, `Enter Studio`), a matte **`35MM PRINT TRAY`** bezel with live `PRINTING`/`READY` indicator and gently fanned strips, and a unified 1-row Studio Header.

## [0.7.0] - 2026-12-03

### Added
- **Step-In Welcome Cover Gate (`WelcomeCover`)**: Added an editorial opening gate featuring `half-booth` branding, `just me` / `together` selector, animated `PHOTOS DELIVERED HERE` sample strip dispenser matching the selected mode, and `click to step in` entry CTA (with seamless non-destructive return via the header brand title).
- **Mobile Post-Delivery Auto-Scroll & Quick Save Bar**: Narrow viewports (`< 1024px`) automatically bring the `Photo Dispenser` into view on strip delivery completion, accompanied by a compact `"Fresh off the booth"` + `Save PNG` quick-export bar beneath the chute.

## [0.6.0] - 2026-12-03

### Added
- **Editorial Studio Hero & Mode Pill**: Centered `half-booth` display header (`a little photo booth, just for you`) with `just me` (`Full Frame`) and `together` (`Half-Split L | R`) pill switcher and compact top-right status, audio, and theme toggles.
- **Dispenser Chute (`PHOTOS DELIVERED HERE`) & Slide-Out Delivery Animation**: Illustrated striped photobooth dispenser housing the preview Canvas with stepped thermal slide-out animation (`hb-strip-deliver`), subtle optional Web Audio paper-feed chime (`playPrintDeliver`), and a manual `Replay` (`Printer` icon) button.
- **Floating Icon Dock & Offset Studio Drawer (`FloatingStudioDock`)**: Collapsed-by-default floating bottom icon toolbar (`Layout`, `Effects`, `Frame`, `Stickers`, `Stamp`, `Cuts`) that opens a compact floating offset studio drawer (supporting `Escape` / `X` / toggle close) so the stage stays clean and uncluttered.

### Changed
- Refined warm editorial light palette (`#FAF6F0` backdrop, `#9E2F20` crimson accent) and `Darkroom` tokens (`#111010`, `#E85B48`) with verified WCAG AA contrast.

## [0.5.1] - 2026-12-03

### Fixed
- **Box Only Multi-Cut Aspect Ratio Parity**: Extended `resolveEffectiveLayout` so `2-Cut`, `3-Cut`, `4-Cut`, and `6-Cut` strips adapt every cut slot to the exact portrait `BOX ONLY` cutout aspect ratio when `Box Only` is active, preventing vertical top/bottom face cropping in multi-cut strips.

## [0.5.0] - 2026-12-03

### Added
- **Print Window Capture Area Toggle (`Full Scene` vs `Box Only`)**: Toggle between full-scene color framing around the inset print box (`Full Scene`) or cropping non-destructively to only the inside of the print box (`Box Only`) as a standalone vertical vintage print card (`1080px` wide at 2x PNG export on `1-Cut Wide`), with live viewfinder outer matte crop masking.

### Changed
- Replaced uniform dot-grid overlay noise inside live `ViewfinderPrintWindow` with organic SVG `feTurbulence` `fractalNoise` film texture.
- Extracted pointer drag handling into `useCanvasDrag` hook to keep preview components clean and under 300 lines.

## [0.4.0] - 2026-12-03

### Added
- **Mood Light (Red Glow)**: Cinematic darkroom/brake-light spotlight engine with 4 presets (`Red Flash`, `Infrared`, `Sunset Beam`, `Midnight Blue`), 4 focal positions (`Face`, `Center`, `Top-Left`, `Top-Right`), `30%-100%` glow intensity slider, live 60 FPS `mix-blend-mode` viewfinder preview, and 2x PNG export parity.
- **Print Window Canvas Drag & Handwritten Fonts**: Direct pointer drag-and-drop on Live Strip Preview for repositioning both the inset Print Window cutout and Handwritten Note block, plus `Vertical Offset` (`-18%` to `+18%`), `Reset Pos`, and 3 selectable handwritten fonts (`Gaegu`, `Nanum Pen`, `Caveat`).

### Changed
- Assigned dedicated local Vite ports (`5190` for dev, `4190` for preview) to avoid collisions with other local projects.

### Fixed
- Resolved a same-tick React state closure bug when switching simultaneously from Half-Split `4-Cut` to `1-Cut Wide` (`Full Frame`), keeping the viewfinder badge accurate (`FRAME 01 / 01`).

## [0.3.0] - 2026-12-03

### Added
- **Print Window (Photobooth Cutout)**: Full-color background photo seamlessly aligned 1:1 with an inset monochrome (`Warm Print`, `B&W Grain`) or inverse (`Color Pop`) photobooth print box featuring fine silver-halide grain, dark top print shadow, light bottom trim, Left/Center/Right alignment, width slider, and staggered handwritten notes.
- **1-Cut Wide (`16:9`) Full-Bleed Layout**: Added `1-Cut Wide` full-bleed layout exporting crisp Full HD `1920x1080` 2x PNG prints, plus live 60 FPS viewfinder cutout preview.

## [0.2.0] - 2026-12-02

### Added
- **Undo + Swap L/R per Cut**: Added a bounded 15-step `Undo` history stack in Live Strip Preview and per-cut `Swap L/R` buttons in Half-Split Frame Controls to swap left and right poses instantly without retaking.
- **Ghost Overlay (Semi-Transparent Partner)**: Added `Ghost` toggle in the viewfinder toolbar with an adjustable `15%-65%` opacity slider, overlaying the partner shot translucently on the active live camera half for precision pose alignment.
- **Expanded iOS Emoji & Die-Cut Sticker Library**: Expanded the `Stickers` tab to 7 categories (`Love`, `Faces`, `Hands`, `Cute`, `Sky`, `Booth`, `Tags`) with 100+ Apple/iOS emojis and text tag badges, native `Apple Color Emoji` font rendering, and a toggleable **iOS Outline** white die-cut sticker border + soft shadow.

## [0.1.2] - 2026-12-02

### Changed
- Removed default forced Heart Guide from the camera viewfinder; replaced toolbar toggle with clean **Split Line** toggle in Half-Split mode.
- Moved pose guides and cut variations into the **Frame** tab (`Clean` default, `Couple Poses`, `Shape Mix`, `Film Roll`), automatically assigning a distinct pose guide (`Big Heart`, `Cheek Lean`, `Side Peace`, `Mini Heart`, `Shoulder Rest`, `Frame Hug`), window silhouette (`Classic`, `Arch`, `Capsule`, `Ticket`), or film leak corner per cut (`01..06`).

## [0.1.1] - 2026-12-02

### Added
- **Half-Split (L | R) Cut Mode**: Split every cut seamlessly down the center into Left (`01L`) and Right (`01R`) halves with zero middle gap, plus live partner-half preview, split line guide, and side targeting (`Left (L)`, `Right (R)`, `All`).
- **Expanded Effects Studio (12 Filters + Photo Finish)**: Added 6 presets (`Peach Bloom`, `Tokyo Cyan`, `Kodak Gold`, `Y2K Flash`, `Soft Dream`, `Vintage Sepia`) plus `Soft Vignette`, `Retro LED Date` frame stamp, and `Film Grain` (`Off` / `Subtle` / `Strong`) controls.
- **Draggable Emoji & Text Stickers + Caption Emoji Chips**: Added `Stickers` studio tab with emoji categories, custom emoji or short-text stamp input, pointer drag-and-drop placement on the live Canvas strip, size/rotation sliders, and quick emoji chips in the `Stamp` tab.

## [0.1.0] - 2026-12-02

### Added
- Initial browser-only Korean self-photo studio photobooth built with React 19, TypeScript, Vite, Tailwind CSS v4, and HTML5 Canvas.
- Live WebRTC camera viewfinder with mirror toggle, device switcher, `3s`/`5s`/`10s` countdown, shutter flash, and Web Audio tick/shutter feedback.
- Multi-photo upload and per-frame retake, replace, and clear controls.
- Strip layouts (`2cut`, `3cut`, `4cut`, `6cut`), initial studio filters, six WCAG AA frame themes, custom caption, optional `YYYY.MM.DD` date stamp, and 2x PNG export.
- Studio Cream (light) and Darkroom (dark) themes with `DESIGN.md` design system and Vitest unit tests.
