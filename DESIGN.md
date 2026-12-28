# Technophiles India — Design System

**Direction: "Run of Show."** Technophiles India runs the room where technology leaders meet, so the site is designed like the printed matter of a great conference: a programme, a delegate pass and tickets.

- **The homepage is a programme.** It runs like a day at the event, from 08:30 Registration to 19:00 Sundowner. Each section carries its time slot, and a run-of-show rail on wide screens (1440px and up) shows where you are in the day.
- **Registration is a delegate pass.** It hangs from a lanyard in the hero, with a punched slot and a perforated tear line.
- **Events are tickets.** Each card has a coloured date stub, notches and a perforation. The stub colour tells you the audience at a glance.
- **Headlines are set like posters.** Condensed type is used at very large sizes.

**Why this direction:** competitor sites (ET Edge CIO&Leader, IDC, Foundry, Quantic and others) all follow one template: red or navy, a stock-photo hero, then rows of logos, stats, speakers and agenda. Cobalt and acid lime on warm paper is a colour pair none of them use, and no one else treats the site itself as event material.

Every page uses the tokens below through Tailwind names (`bg-cobalt`, `text-brand`, `bg-surface`). Components contain no raw hex values. All colour tokens switch automatically between light and dark.

---

## 1. Colour

Distribution: about 60% paper and surface, 25% cobalt, 10% ink/night, 5% volt.

| Token | Light | Dark | Role |
|---|---|---|---|
| `paper` | `#F6F4EF` | `#0C0E1C` | Page background (warm paper / deep ink) |
| `surface` | `#ECE9E1` | `#14172B` | Alternate sections, filter bars, quiet panels |
| `raised` | `#FFFFFF` | `#1B1F37` | Cards, tickets, the delegate pass, logo cells |
| `ink` | `#0E1022` | `#F1F0EA` | Headings and body text (17.1:1 / 16.8:1) |
| `muted` | `#545769` | `#A3A6BD` | Secondary text and metadata (6.5:1 / 8.0:1) |
| `line` | `#DCD8CD` | `#272B45` | Hairlines and card borders (decorative) |
| `field` | `#85879A` | `#6E7290` | Form field borders (≥3:1 non-text contrast) |
| `brand` | `#2532D9` | `#9AA4FF` | Cobalt for text: links, labels, active nav (7.5:1 / 8.3:1) |
| `cobalt` | `#2B39EE` | `#2B39EE` | Signature fill: hero, primary buttons, CIO tickets, closing band. White on it 7.2:1 |
| `cobalt-hover` | `#1F2CCB` | `#3B49FF` | Hover state of cobalt fills |
| `night` | `#0E1022` | `#07081A` | Ink bands: Silicon Voices, impact, footer, security tickets |
| `volt` | `#D6FF3D` | `#D6FF3D` | Acid-lime accent: hero marker, buttons on cobalt or night, DevOps tickets, countdowns. Always with `night` text (16.3:1); never as text on paper |
| `success` | `#1F7A4D` | `#4CC38A` | Form success |
| `danger` | `#B42318` | `#FF8B80` | Form errors, always with an icon and text |

**Ticket colours.** These follow the audience, and the same key appears beside every event grid:

- Cobalt: CIO, AI and GCC events.
- Volt: DevOps and platform events.
- Night: security events.
- White stock: CXO roundtables (invitation only).
- Grey: past events ("Held").

Event detail banners use the same colour, so a DevOps event page is lime from the top.

**No decorative gradients.** The only gradients are the cobalt/paper split behind the hero video and dark scrims where text sits on a photo.

**Dark theme.**
- It follows the device setting until the visitor picks a theme with the header toggle (moon/sun), and the choice is remembered.
- It is applied before first paint, so the page never flashes the wrong theme.
- Dark is deep ink blue, never pure black.
- Cobalt and volt fills stay the same in both themes, so the brand reads the same.

**Focus ring.**
- Default: 2px `brand`, 2px offset.
- On cobalt and night bands: volt.
- On volt banners: night.
- Inside the delegate pass: back to `brand`.

## 2. Typography

- **Display: Bricolage Grotesque** (variable: weight, width 75–100%, optical size; self-hosted). Used for headlines and numerals. `.condensed` sets width to 75% for poster headlines, big dates and stats.
- **UI and body: Schibsted Grotesk** (variable, self-hosted). Used for body text, navigation and buttons.
- **Labels: the system monospace stack.** Used for eyebrows, ticket labels, time slots and countdowns. It gives the printed-programme feel and needs no extra download.
- **Weights:** only 400, 500 and 600. Nothing heavier.

Scale (Major Third, 1.25). Line height tightens as the size grows, never below 1.1:

| Token | Size | Line height | Use |
|---|---|---|---|
| `text-xs` | 12px | 1.4 | Meta only: eyebrows, ticket labels, legal |
| `text-sm` | 14px | 1.5 | Secondary text, nav, form labels |
| `text-base` | 16px | 1.55 | Body |
| `text-lg` | 20px | 1.5 | Lead paragraphs |
| `text-xl` | 25px | 1.25 | Card titles |
| `text-2xl` | 31px | 1.2 | H3 |
| `text-3xl` | 39px | 1.15 | H2 on mobile |
| `text-4xl` | 49px | 1.1 | H2 |
| `text-5xl` | 61px | 1.1 | H2 large, page H1 on mobile |
| `text-6xl` | 76px | 1.1 | Condensed numerals and dates |
| `text-7xl` | 95px | 1.1 | Condensed page H1 |
| 6.5–8.5rem | 104–136px | 1.1 | Hero, closing headline and footer wordmark only |

**Eyebrows** are 12px mono, 500, uppercase, 0.06em tracking. On the homepage they carry a time chip (`09:30`): cobalt with white text, or volt with night text on dark bands. Elsewhere a small dot comes before them. Paragraphs cap at 65ch.

**Hero marker.** "People move technology." sits on volt blocks (`.mark`). Use it once per page at most.

## 3. Spacing and layout

- 4px base unit. Common steps: 8, 12, 16, 24, 32, 48, 64.
- Section rhythm: `py-20` (80px) on mobile, `py-28` (112px) on desktop.
- Content width: 1240px, with 20px gutters on mobile and 32px on desktop. A 12-column grid on desktop.
- Sections alternate: split hero with pass, sticky heading with staggered cards, typographic index rows, run-on industry list, tracklist, bands. Never centre every section.
- Breakpoints: 375 / 640 / 768 / 1024 / 1280 / 1440. Full navigation appears from 1280px, the run-of-show rail from 1440px.

## 4. Shape and depth

- **Radius:**
  - `sm` 4px: inputs.
  - `lg` 16px: tickets.
  - `xl` 24px: pass, media, logo grid.
  - `full`: buttons, chips, toggles.
- **Tickets** are cut with a CSS mask (11px notches at the perforation) and a dashed tear line.
- **Depth:**
  - Hairlines come first.
  - One soft shadow (`shadow-card`) for the pass and the registration panel.
  - One drop-shadow filter (`.lift`) so masked tickets keep their shape.
- No glass, no blur, no blobs.

## 5. Motion

- **Duration tokens:** 100 / 150 / 200 / 300ms.
  - Hover and colour: 150ms.
  - Menus: 200ms.
  - Reveals and the pass settling into place: 300ms.
- **Easing:** `cubic-bezier(0.16,1,0.3,1)` on enter; `cubic-bezier(0.7,0,0.84,0)` on exit.
- **Properties:** only `transform` and `opacity` animate.
  - Tickets lift by 4px on hover.
  - The pass settles once on load.
- **Hero video:** it has a visible pause button and doesn't autoplay when reduced motion is on.
- **Reduced motion:** `prefers-reduced-motion: reduce` removes every animation and reveal.

## 6. Components

**Buttons** — 48px tall (40px small), fully rounded, weight 500, sentence-case verb-first labels.
- Primary: `cobalt`, white text.
- On cobalt or night: `volt` with night text, plus a white outline button.
- On volt: cobalt primary plus a night outline button (`outline-night`).
- Secondary: 1px `ink` outline, which fills on hover.
- Never disabled: forms validate on click instead.

**Delegate pass** (`Pass`) — header, perforation, body. The punched slot and notches take the colour of the surface behind them. It is used in the home hero (with lanyard and clip) and on every event page for registration.

**Event ticket** (`EventCard`) — a 160px stub with the audience label, weekday, condensed day and month, then the perforation, then the series label, title, place and a call to action. A whole-card link.

**Featured ticket** — a horizontal ticket with a large cobalt stub and a vertical perforation on desktop.

**Run-of-show rail** — a fixed paper capsule with time links. The active slot is cobalt and marked `aria-current="location"`.

**Inputs** — visible label above, 48px tall, `field` border, helper text below. Errors replace the helper, appear on first blur and clear on focus. No decorative icons.

**Navigation** — sticky, `paper` with a hairline; transparent over the cobalt home hero until you scroll. The mono "Let's collaborate" button is the only filled button in the header (volt over the hero, cobalt elsewhere).

**Logo** — a small pass-shaped mark (volt or cobalt, with a punched slot), the "Technophiles" wordmark and "India" in mono.

**Video** — volt circular play badge with a night triangle. The hero reel sits in a stage-screen panel that straddles the cobalt hero and the paper below.

**Footer** — `night`, volt mono headings, and a giant cobalt condensed "technophiles" wordmark that scales to the container width.

## 7. Imagery and icons

- **Photography:** real Technophiles events only — stage moments, CXOs in conversation, dinner tables, podcast sets. Natural colour; dark scrims only where text sits on top.
- **Placeholders:** until real photos are added, every image slot shows a labelled placeholder naming the shot it needs (`<Photo label="…">`). Never ship a placeholder.
- **Icons:** Lucide, 1.5px stroke, 16–24px, monochrome. No emoji, no illustrations of people.
- **Partner and publication logos:** original files only, `object-contain` in fixed-height cells so aspect ratios are preserved. Until the files are supplied, the name is set in text.
