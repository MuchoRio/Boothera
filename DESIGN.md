# Boothera Design System (DESIGN.md)

> **Match the Pose. Print the Era.**

## 1. Visual Direction & Design Read
- **Design Read**: Reading this as an original analog-clean 35mm self-photo studio (**Boothera · Sample Match Studio**), contrasting sharp monochrome/stone surfaces with 4 interchangeable WCAG AA accent palettes and tactile `35MM PRINT TRAY` motion (`ENERGY 2 / RHYTHM 2 / MOTION 2`).
- **Identity Motif**: Asymmetric 2-column cover (`BOOTH / ERA`, Sample Match preview cards, `35MM PRINT TRAY` ejecting fanned dual strips), paired with a focused Sample Match workspace and lazy-loaded Classic Strip dock when enabled via feature flag.
- **Zero Chrome Emoji**: UI controls use `lucide-react` icons exclusively; iOS emojis live inside user-chosen stickers and captions.

## 2. Selectable Color Palettes (Verified WCAG 2.x AA Contrast)

All 4 palettes expose `--hb-bg`, `--hb-surface`, `--hb-surface-alt`, `--hb-border`, `--hb-ink`, `--hb-muted`, `--hb-accent`, `--hb-accent-hover`, `--hb-accent-ink`, and `--hb-chute-bezel` across Light and Darkroom themes via `data-palette` and `data-theme`:

| Palette | Light Bg / Accent | Light Accent Ratio | Dark Bg / Accent | Dark Accent Ratio |
|---|---|---|---|---|
| `Forest Green` (Default) | `#F5F2EB` / `#1F4E3D` (`#FFFFFF` ink) | `9.48:1` | `#101412` / `#52B788` (`#0D1511` ink) | `7.49:1` |
| `Vintage Cobalt` | `#F7F5EE` / `#24478F` (`#FFFFFF` ink) | `8.85:1` | `#101218` / `#6B9EFF` (`#0D1322` ink) | `7.02:1` |
| `Signal Orange` | `#F4F3EF` / `#B9410C` (`#FFFFFF` ink) | `5.49:1` | `#131211` / `#F4845F` (`#1A110C` ink) | `7.36:1` |
| `Espresso Ink` | `#F5F3EE` / `#1E1B18` (`#FFFFFF` ink) | `17.14:1` | `#121110` / `#EAE5DC` (`#141311` ink) | `14.80:1` |

## 3. Typography & Hierarchy
- **UI Sans**: `Plus Jakarta Sans`, system-ui fallback.
- **Technical / Timers / 35MM Labels**: `JetBrains Mono`, ui-monospace fallback (`font-variant-numeric: tabular-nums`).
- **Handwritten Lyrics (Canvas & Viewfinder)**: `Gaegu`, `Nanum Pen Script`, `Caveat`.
- **No Awkward Wrapping**: Buttons, pills, and dock controls use `white-space: nowrap` and `flex-shrink: 0`.

## 4. Layout & Floating Studio Dock
- **Cover Stage**: Asymmetric 2-column grid (`1.05fr / 0.95fr`) pairing the `HALF / BOOTH` typographic block on the left with the `35MM PRINT TRAY` preview on the right.
- **Workspace**: Compact top bar (`BOOTHERA | 35MM`, `Sample Match` active pill or reversible Classic mode tabs, `AccentSwitcher`, `Sound`, `Darkroom`), 2-column `Sample Match Dispenser` + `Sample Match Setup` panel (`Stack Order`, `Frame Output` with progressive Framed paper/caption/date controls, `Pairs`, `Samples`, `Filter Scope`).
- **Mobile (`< 640px`)**: Single-column vertical stack with zero horizontal overflow (`scrollWidth <= innerWidth`) and `>= 40px–44px` tap targets.

## 5. Motion & Accessibility
- **35MM Print Tray Delivery (`hb-strip-deliver`)**: `1350ms` stepped ejection triggered upon strip completion or `Replay` (`Printer`), preserving the `<canvas>` node without remounting.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables keyframe motion cleanly.
- **Keyboard Focus**: High-contrast `:focus-visible` ring (`2px solid var(--hb-accent)`) on all interactive controls.
