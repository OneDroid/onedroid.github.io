# OneDroid design system

Direction: colorful rounded tiles on a black page, like a shelf of toys. Friendly
enough for games, with a working AI in the middle of it. The owner picked this
look over two others on 17 December 2026. On 23 December 2026 they asked for a black
header and footer with the digit demo inside a phone, then a black page, then a black
hero lit from below like the one on Google AI Studio.

## Color

Pages use the token names, never raw values.

The site is black for everyone and ignores the visitor's light or dark setting.

| Token | Value | Role |
|---|---|---|
| `--page` | `#000000` | Page, header and footer background |
| `--text` | `#FFFFFF` | Text on the page |
| `--muted` | `#B3B3B3` | Secondary text on the page |
| `--panel` | `#0E0E11` | The contact panel |
| `--dark-tile` | `#1F1F1F` | Behind app card pictures while they load |

Tiles always carry `--ink` (`#17130F`) text:
`--pink` `#FFD2E1`, `--yellow` `#FFDD55`, `--blue` `#A9D2FF`, `--green` `#B5EBBD`,
`--peach` `#FFC39B`.

The header and footer blend into the page and use `logo-dark.png`. So does the hero, with
white text and white buttons. The `--light-*` colors are for the glow at the bottom of the hero
and the contact panel only,
and the phone's screen is always light (`--screen`,
`--screen-tint`, `--screen-muted`).

- Neighboring tiles never share a color.
- `--answer` `#0B5AD6` is for the digit the AI reads and nothing else.
- Buttons and links on tiles are ink, not a color.

## Typography

One family: Lexend, weights 400, 500 and 700. Fallback: `system-ui, sans-serif`.
Headings are sentence case, bold and tight (-0.03em to -0.055em). Sizes are the
`--text-*` tokens in `global.css`. Body text is 17px and lines stay under 62 characters.

## Shape and layout

- Tile radius 28px on phones, 36px on tablets, 44px on desktop. App card pictures use 20px. Padding 24, 32 and 44px.
- Gaps between tiles are 12px on phones and 16px above. The page edge uses 12 and 24px.
- Tiles on a row have different widths, so they don't read as a row of identical cards.
- Content is at most 1240px wide. Breakpoints: 640, 720, 800, 960 and 1100px.
  The header switches to the menu button below 800px.
- The hero is the one full-width band: copy on the left, phone on the right, and the
  phone stacked under the copy below 960px. The phone's bottom edge runs off the band.
- No shadows, no gradients, no borders on tiles. The glow has the only gradients.

## Components

- Buttons are pills, 50px tall. Primary is ink with white text, secondary is a 2px ink outline.
- Every control is at least 44px tall, except footer links on desktop, with a 3px focus ring.
  The phone browser's blue tap highlight is off, so each control has its own pressed look.
- The drawing ring copies the logo: a circle with a gap where the answer appears.
- The contact panel closes the home page the way the hero opens it: dark, centered, with the
  same glow. The email address is the main button, and Copy is for people without a mail app.
- App cards are a picture with the name, one sentence and store links under it. The whole
  card opens the first link. Two in a row from 640px, three from 960px.
- The phone is drawn in CSS and holds the working demo. Every button in it does something;
  the status bar shows the visitor's own time, and its other icons are for show.

## Imagery

Real screenshots only. No stock photos, generated art or emoji.

App cards use 1280 by 732 WebP pictures named `app-*.webp`: the app's own screenshots in
phones on one flat color or a soft glow of it, with the bottom running off the edge.

## Voice

Short sentences, spoken out loud. Questions are fine as headings. Say "AI" first
and "model" only where it helps. Numbers on the page must be measured.

## Motion

Two things move by themselves. The hero light rises from the bottom when the page opens,
then drifts slowly behind the phone. The contact panel has the same light. It is CSS only. The phone draws one digit, stroke by
stroke as if by hand, the first time its pad is on screen, and "Draw one for me" does the
same again. Under `prefers-reduced-motion` the light is a still picture and the first digit
is already drawn. The digit the AI reads grows into place, and shrinks away when the pad is
cleared. Everything else moves only in response to input. Scrolling stops being smooth under `prefers-reduced-motion`.
