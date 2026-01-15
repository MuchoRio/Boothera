# Half-Booth Design System (DESIGN.md)

## 1. Visual Direction & Design Read
- **Design Read**: Reading this as a Korean self-photo booth web app for Gen-Z users, in a tactile Seongsu-dong analog-clean half-frame studio style, dial `ENERGY 2 / RHYTHM 2 / MOTION 2`.
- **Identity Motif**: The half-frame split (left live camera viewfinder, right live matte photo strip and studio controls), framed by crisp hairlines and physical paper swatches.
- **Zero Chrome Emoji**: UI controls use `lucide-react` icons exclusively.

## 2. Color Tokens & Verified WCAG 2.x AA Contrast

### Studio Cream (Light, Default)
| Token | Hex | Contrast vs Bg/Surface | Purpose |
|---|---|---|---|
| `--hb-bg` | `#F7F5F0` | baseline | Warm studio paper canvas |
| `--hb-surface` | `#FFFFFF` | elevated | Cards, controls, strip backing |
| `--hb-surface-alt` | `#EFECE5` | recessed | Secondary chip/slot well |
| `--hb-border` | `#E6E1D8` | hairline | Structural 1px borders |
| `--hb-ink` | `#171615` | `16.59:1` on `#F7F5F0` | Primary typography |
| `--hb-muted` | `#5C5750` | `6.57:1` on `#F7F5F0` | Secondary labels and metadata |
| `--hb-accent` | `#B83828` | `5.78:1` (`#FFFFFF` ink) | Primary Shutter and Download CTA |
| `--hb-accent-hover` | `#992D20` | `>= 6.5:1` | Hover/active CTA state |

### Darkroom (Dark Theme)
| Token | Hex | Contrast vs Bg/Surface | Purpose |
|---|---|---|---|
| `--hb-bg` | `#111110` | baseline | Darkroom backdrop |
| `--hb-surface` | `#1B1A18` | elevated | Panels and studio drawer |
| `--hb-surface-alt` | `#24221F` | recessed | Secondary chip/slot well |
| `--hb-border` | `#2E2C28` | hairline | Structural 1px borders |
| `--hb-ink` | `#F4F1EA` | `16.75:1` on `#111110` | Primary typography |
| `--hb-muted` | `#A69F95` | `6.64:1` on `#1B1A18` | Secondary labels and metadata |
| `--hb-accent` | `#E85B48` | `5.42:1` (`#111110` ink) | Primary Shutter and Download CTA |
| `--hb-accent-hover` | `#F26D5B` | `>= 6.0:1` | Hover/active CTA state |

## 3. Typography & Hierarchy
- **UI Sans**: `Plus Jakarta Sans`, system-ui fallback.
- **Technical / Timers / Date Stamp**: `JetBrains Mono`, ui-monospace fallback (`font-variant-numeric: tabular-nums` for steady countdown digits).
- **No Awkward Wrapping**: All buttons, tabs, pills, and chips apply `white-space: nowrap` and `flex-shrink: 0`.

## 4. Layout & 3-State Responsive Reflow
- **Desktop (`>= 1024px`)**: Two-column Half-Booth split (`1.15fr` live camera viewfinder on the left, `0.85fr` live Canvas strip preview + tabbed studio controls on the right).
- **Tablet (`640px - 1023px`)**: Balanced two-column / stacked grid without cramped tables or squeezed pills.
- **Mobile (`< 640px`)**: Single-column vertical booth (`min-h-[100dvh]`), minimum `44x44px` tap targets, and zero horizontal overflow.

## 5. Motion & Accessibility
- **Dial `MOTION 2`**: Fast, tactile shutter flash (`220ms`), countdown scale pulse, and crisp state transitions.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables animations and transitions.
- **Keyboard Focus**: High-contrast `:focus-visible` ring (`2px solid var(--hb-accent)`) on all interactive controls.
