# Half-Booth Design System (DESIGN.md)

## 1. Visual Direction & Design Read
- **Design Read**: Reading this as an editorial Korean self-photo booth web app (`half-booth: a little photo booth, just for you`), combining tactile vintage photobooth dispenser hardware with airy warm-cream minimalism (`ENERGY 2 / RHYTHM 2 / MOTION 2`).
- **Identity Motif**: Centered `just me` / `together` mode selector, a `PHOTOS DELIVERED HERE` striped dispenser chute with stepped thermal slide-out delivery animation on completion, and an uncluttered Floating Icon Dock that reveals offset floating studio drawers on demand.
- **Zero Chrome Emoji**: UI controls use `lucide-react` icons exclusively; iOS emojis live solely inside user-chosen stickers and captions.

## 2. Color Tokens & Verified WCAG 2.x AA Contrast

### Studio Cream (Light, Default)
| Token | Hex | Contrast vs Bg/Surface | Purpose |
|---|---|---|---|
| `--hb-bg` | `#FAF6F0` | baseline | Warm editorial paper backdrop |
| `--hb-surface` | `#FFFFFF` | elevated | Stage panels, floating dock, drawers |
| `--hb-surface-alt` | `#F2ECE3` | recessed | Secondary chip and control wells |
| `--hb-border` | `#E5DDD1` | hairline | Structural 1px borders |
| `--hb-ink` | `#1E1B18` | `15.92:1` on `#FAF6F0` | Primary typography and dispenser frame |
| `--hb-muted` | `#635B53` | `6.19:1` on `#FAF6F0` | Subtitle, secondary labels, metadata |
| `--hb-accent` | `#9E2F20` | `7.29:1` (`#FFFFFF` ink) | Active `together` pill, Shutter, Download CTA |
| `--hb-accent-hover` | `#832518` | `>= 8.0:1` | Hover and active CTA state |
| `--hb-chute-bg` | `#F7F4E8` | recessed backdrop | Vintage `PHOTOS DELIVERED HERE` booth backing |

### Darkroom (Dark Theme)
| Token | Hex | Contrast vs Bg/Surface | Purpose |
|---|---|---|---|
| `--hb-bg` | `#111010` | baseline | Darkroom backdrop |
| `--hb-surface` | `#1A1918` | elevated | Stage panels, floating dock, drawers |
| `--hb-surface-alt` | `#242220` | recessed | Secondary chip and control wells |
| `--hb-border` | `#312E2A` | hairline | Structural 1px borders |
| `--hb-ink` | `#F5F1EA` | `16.87:1` on `#111010` | Primary typography |
| `--hb-muted` | `#A8A095` | `7.35:1` on `#111010` | Secondary labels and metadata |
| `--hb-accent` | `#E85B48` | `5.45:1` (`#111010` ink) | Primary CTA and dock badges |
| `--hb-accent-hover` | `#F26D5B` | `>= 6.0:1` | Hover and active CTA state |
| `--hb-chute-bg` | `#161514` | recessed backdrop | Darkroom dispenser booth backing |

## 3. Typography & Hierarchy
- **UI Sans**: `Plus Jakarta Sans`, system-ui fallback.
- **Technical / Timers / Chute Sign**: `JetBrains Mono`, ui-monospace fallback (`font-variant-numeric: tabular-nums`).
- **Handwritten Lyrics (Canvas & Viewfinder)**: `Gaegu`, `Nanum Pen Script`, `Caveat`.
- **No Awkward Wrapping**: All buttons, pills, and dock controls use `white-space: nowrap` and `flex-shrink: 0`.

## 4. Layout & Floating Studio Dock
- **Desktop (`>= 1024px`)**: Clean editorial hero (`just me` / `together`) above a balanced 2-column stage (`1.1fr` Camera Viewfinder on the left, `0.9fr` `PHOTOS DELIVERED HERE` Dispenser Chute on the right).
- **Floating Icon Dock & Offset Drawer**: Fixed bottom-center icon pill (`Layout`, `Effects`, `Frame`, `Stickers`, `Stamp`, `Cuts`) keeps the stage serene by default and opens a `180ms` offset floating drawer (`right-4 bottom-20`, closes via `Escape` or `X` or re-click).
- **Mobile (`< 640px`)**: Single-column stage (`pb-24`), floating icon dock (`>= 44px` circular tap targets), and full-width-bounded offset drawer with zero horizontal overflow.

## 5. Motion & Accessibility
- **Delivery Physics (`hb-strip-deliver`)**: `1350ms` stepped thermal-printer slide-out animation triggered automatically upon completing all frames in a strip or on `Replay` (`Printer` button), accompanied by optional subtle Web Audio feed pulse.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables keyframe motion cleanly.
- **Keyboard Focus**: High-contrast `:focus-visible` ring (`2px solid var(--hb-accent)`) on all interactive controls.
