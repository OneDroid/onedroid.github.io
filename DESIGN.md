# OneDroid design system

Direction: a plain, bright product site built around the blue "O" in the logo.
The page proves the on-device claim by running a small model in the browser,
so everything around that demo stays quiet.

## Color

Pages use the token names, never raw values. Both themes follow the OS setting.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#F4F7FB` | `#0A111E` | Page background |
| `--surface` | `#FFFFFF` | `#131D2E` | Demo panel, menus, screenshots |
| `--surface-2` | `#E6EDF6` | `#1B2840` | Alternate bands, pressed states |
| `--ink` | `#0B1526` | `#EEF3FA` | Headings and body text |
| `--muted` | `#4C5A70` | `#9DABC0` | Secondary text |
| `--line` | `#D3DDE9` | `#26344B` | Decorative dividers |
| `--line-strong` | `#7C8BA1` | `#5F7089` | Input and control borders (3:1) |
| `--brand` | `#1180FF` | `#1180FF` | Logo blue. Graphics and large shapes only, not small text |
| `--action` | `#0A5FD0` | `#6FB1FF` | Buttons, links, focus ring |
| `--on-action` | `#FFFFFF` | `#0A111E` | Text on `--action` |

Body, muted and action text all pass 4.5:1 on `--bg` in both themes.

## Typography

One family: Onest, weights 400, 500 and 700. Fallback: `system-ui, sans-serif`.
There is no monospace face except for real code or file sizes in the demo.

| Token | Size | Line height | Use |
|---|---|---|---|
| `--text-hero` | `clamp(2.5rem, 7vw, 5rem)` | 1.02 | Home h1 |
| `--text-h1` | `clamp(2.25rem, 5vw, 3.5rem)` | 1.08 | Inner page h1 |
| `--text-h2` | `clamp(1.75rem, 3.5vw, 2.5rem)` | 1.15 | Section headings |
| `--text-h3` | `1.25rem` | 1.3 | Item headings |
| `--text-lead` | `clamp(1.125rem, 1.6vw, 1.3rem)` | 1.5 | Intro paragraphs |
| `--text-body` | `1.0625rem` | 1.6 | Body |
| `--text-small` | `0.9375rem` | 1.5 | Captions, footer |

Headings are sentence case, weight 700, tracking -0.02em. Lines stay under 68 characters.

## Spacing and layout

4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Sections are `clamp(64px, 10vw, 128px)` apart.
Content is at most 1160px wide with a 20px gutter on phones and 32px above.
Breakpoints: 640px and 960px. Text is left-aligned.

## Shape and depth

- Radius: 10px for controls, 20px for the demo panel and screenshots.
- No shadows. Surfaces separate by color and a 1px line.
- The logo ring, a circle with a gap on the left, is the only decorative motif.

## Components

- Primary button: `--action` fill. Secondary: 1px `--line-strong` border. Quiet: underlined link.
- Every control is at least 44px tall, with hover, active, disabled and a 3px `--action` focus ring.
- Projects are rows of different weight: the lead app gets a screenshot, the rest are a compact list. No grid of identical cards.
- Navigation is a plain bar, with a menu button below 640px.

## Imagery and icons

Real screenshots and real app icons only. No stock photos or generated art.
Icons are the existing Lucide SVGs, used only where they identify a control.

## Motion

Only in response to input. All of it stops under `prefers-reduced-motion`.

## Avoid

Terminal green, falling code, preloaders, gradient text, glass panels, numbered
section labels, small labels above headings.
