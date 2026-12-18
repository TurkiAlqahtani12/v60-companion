# V60 Companion — Design

## Direction: "Morning bar"

The feel of a quiet specialty bar early in the day: warm paper, roasted brown ink, copper kettle, a little cardamom green. The app is calm and confident and doesn't decorate for its own sake. It is used at arm's length with wet hands, so **brew mode is the hero**: huge numerals, one action at a time, and a water column that fills toward the target.

Principles
1. **Readable from a metre away.** Brew numbers are ≥ 64 px on phones. Every tap target is ≥ 48 px.
2. **One thing at a time.** Each screen has one primary action, in copper.
3. **Teach by showing.** Extraction is explained with a live map, not a paragraph.
4. **Warm, not brown-on-brown.** Large areas stay neutral paper; brown is for ink; copper marks action; green marks "good / balanced".
5. **Mirror properly.** Layout, icons with direction, progress and sliders all flip in Arabic. Numbers and the clock stay LTR.

## Palette

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F6F1EA` oat paper | `#14100D` night roast | page |
| `--surface` | `#FFFCF7` | `#1E1813` | cards |
| `--surface-2` | `#EEE5D8` | `#2A221B` | inset, chips, inputs |
| `--line` | `#DCCFBE` | `#3A2F26` | hairlines |
| `--ink` | `#24190F` | `#F4EADF` | text (≥ 14:1) |
| `--ink-2` | `#5C4A3B` | `#C3B2A0` | secondary text (≥ 7:1) |
| `--ink-3` | `#725E4F` | `#9A8877` | captions (≥ 4.5:1) |
| `--accent` | `#9C4A22` copper | `#E3925F` | primary action and focus (≥ 4.5:1 on bg) |
| `--accent-ink` | `#FFFFFF` | `#1A0F08` | text on accent |
| `--green` | `#3F6A45` cardamom | `#8FBF93` | balanced / good |
| `--sour` | `#7A600A` lemon | `#E0C45A` | under-extracted |
| `--bitter` | `#7A3B57` plum | `#D08FAE` | over-extracted |
| `--water` | `#2A657A` | `#6DB6CF` | brew-mode water |

Every text/background pair is checked against WCAG AA (`npm run contrast`).

## Type

| Role | English | Arabic |
|---|---|---|
| Display (titles, big numbers) | **Fraunces Variable** (soft, warm serif, opsz axis), weight 560–650 | **IBM Plex Sans Arabic** 600–700 |
| Body / UI | **Inter Variable** 400–600 | **IBM Plex Sans Arabic** 400–500 |
| Numerals | Inter, `font-variant-numeric: tabular-nums` | Same Inter numerals (Western digits, as on Saudi scales and bags) |

Why: Fraunces gives the "specialty roaster label" warmth; Inter keeps the UI crisp. IBM Plex Sans Arabic is a contemporary naskh-based sans with real weight range and good screen hinting. Its proportions sit well next to Inter, so mixed-script lines (e.g. "V60 قمع") look like one family. Arabic text runs at a 1.08× size and 1.7 line-height, because Arabic glyphs are visually smaller with taller ascenders and descenders. All fonts are self-hosted (offline PWA).

Scale (rem, base 16): 0.8125 · 0.875 · 1 · 1.125 · 1.375 · 1.75 · 2.25 · 3 · 4.5 (brew) · 6 (brew hero).

## Spacing & shape

- 4-pt base: `4 8 12 16 20 24 32 40 48 64 96`.
- Radius: 10 (inputs, chips), 18 (cards), 28 (sheets / brew panels), pill for buttons.
- Elevation: one soft shadow, `0 1px 2px rgb(36 25 15 / 6%), 0 8px 24px rgb(36 25 15 / 6%)`. Dark mode uses lines, not shadows.
- Layout: single column ≤ 720 px with a bottom tab bar. ≥ 1024 px: a left rail (right in Arabic), a two-pane journal (list + detail) and a 3-column library grid; max content width 1200 px.

## Motion

- Durations: 120 ms (press), 200 ms (state change), 320 ms (sheet / page), 600–900 ms (water fill, ring progress).
- Easing: `cubic-bezier(.2,.7,.2,1)` for entrances; linear for timers.
- Brew mode: the water column rises smoothly to the step's target weight over the step's pour window; the step ring ticks continuously. A soft chime plus 120 ms vibration 3 s before and at each step change.
- Page transitions are a 12 px fade/slide in reading direction (mirrored in RTL).
- `prefers-reduced-motion: reduce` → no slides, no fill animation (the column jumps to its value), no pulse; timers still work.

## Components

Button (primary copper pill / quiet / ghost) · Segmented control · Stepper (−/+ with long-press) · Slider with tick labels · Chip (toggle tag) · Card · Sheet (mobile) / Dialog (desktop) · Tab bar / Rail · Stat tile · Rating (5 beans) · Extraction map (2-D: grind/temp/ratio → sour↔bitter × weak↔strong).

## Accessibility

AA contrast in both themes; visible 3 px copper focus ring with 2 px offset; every control is reachable by keyboard; brew mode has Space = pause/resume, → / ← = next/previous step (mirrored in RTL); a live region announces each new step; icons have labels; the language switch sets `lang` and `dir` on `<html>`.
