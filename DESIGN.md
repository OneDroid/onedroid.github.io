# OneDroid design system

Direction: colorful rounded tiles on a plain page, like a shelf of toys. Friendly
enough for games, with a working AI in the middle of it. The owner picked this
look over two others on 17 December 2026.

## Color

Pages use the token names, never raw values.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--page` | `#FFFFFF` | `#17130F` | Page background |
| `--text` | `#17130F` | `#FBF6F0` | Text on the page |
| `--muted` | `#5C544C` | `#BDB2A6` | Secondary text on the page |
| `--line` | `#E4DED7` | `#3A332C` | Dividers |
| `--hover` | `#F3EFEA` | `#2B2520` | Navigation hover |
| `--dark-tile` | `#17130F` | `#2B2520` | The one dark tile, for the chart |

Tile colors are the same in both themes and always carry `--ink` (`#17130F`) text:
`--pink` `#FFD2E1`, `--yellow` `#FFDD55`, `--blue` `#A9D2FF`, `--green` `#B5EBBD`,
`--peach` `#FFC39B`, `--lilac` `#DCD0FF`.

- Neighboring tiles never share a color. Yellow on the home page belongs to the demo.
- `--answer` `#0B5AD6` is for the digit the AI reads and nothing else.
- Buttons and links on tiles are ink, not a color.

## Typography

One family: Lexend, weights 400, 500 and 700. Fallback: `system-ui, sans-serif`.
Headings are sentence case, bold and tight (-0.03em to -0.055em). Sizes are the
`--text-*` tokens in `global.css`. Body text is 17px and lines stay under 62 characters.

## Shape and layout

- Tile radius 28px on phones, 36px on tablets, 44px on desktop. Padding 24, 32 and 44px.
- Gaps between tiles are 12px on phones and 16px above. The page edge uses 12 and 24px.
- Tiles on a row have different widths, so they don't read as a row of identical cards.
- Content is at most 1240px wide. Breakpoints: 640, 720, 800, 960 and 1100px.
- No shadows, no gradients, no borders on tiles.

## Components

- Buttons are pills, 50px tall. Primary is ink with white text, secondary is a 2px ink outline.
- Every control is at least 44px tall, except footer links on desktop, with a 3px focus ring.
- The drawing ring copies the logo: a circle with a gap where the answer appears.

## Imagery

Real screenshots only. No stock photos, generated art or emoji.

## Voice

Short sentences, spoken out loud. Questions are fine as headings. Say "AI" first
and "model" only where it helps. Numbers on the page must be measured.

## Motion

Only in response to input, and scrolling stops being smooth under `prefers-reduced-motion`.
