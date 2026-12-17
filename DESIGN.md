# Little Sprouts Admin — Design System

A demo admin dashboard for a fictional kindergarten, **Little Sprouts Kindergarten**.
Goal: feel **modern, very professional, and unmistakably child-oriented** — warm, cute, and
crafted like a graphic-design object, without ever feeling amateurish or noisy.

## 1. Brand & Personality

- **Voice:** warm, encouraging, clear. "Our little sprouts", "grown-ups", "classroom family".
- **Visual idea:** a sunlit storybook notebook — cream paper, forest-green ink, butter-yellow
  sun, coral and sky accents, rounded "sticker" badges, hand-cut doodles, soft chunky type.
- **Mascot:** *Sprout* — a smiling sprout in a terracotta pot (hand-drawn inline SVG).
- **Logo:** rounded forest-green tile with a smiling sprout + cream wordmark in Fraunces.

## 2. Color Tokens

Neutral-first with warm cream canvases and one primary (leaf green). Semantic colors only
for status. All tokens are CSS variables in `src/index.css`, with full light/dark parity.

| Role | Light | Dark |
|---|---|---|
| Canvas | `#F7F2E8` warm cream | `#12201B` deep forest charcoal |
| Surface | `#FFFDF8` warm white | `#1A2B25` |
| Ink | `#22302A` forest charcoal | `#F4F0E6` cream |
| Brand (leaf) | `#2E7D5B` | `#6FC69A` |
| Accent (coral) | `#EE855C` | `#F59E77` |
| Sun (butter) | `#F2B84B` | `#F2C15C` |
| Sky | `#7FB4DD` | `#86BEE8` |
| Berry | `#D9738F` | `#E88AA5` |
| Sidebar | `#1E3B30` forest | `#0F1D18` |

Class themes: Sunflower = sun, Bluebird = sky, Rainbow = coral, Little Explorers = leaf.

## 3. Typography

- **Display:** Fraunces Variable (Soft axis, 600–700) — page titles, mascot moments, big numbers.
- **UI:** Manrope Variable (400–800) — body, tables, controls, labels. Tabular numerals for data.
- Scale stays small: display 30–40px, section 18–20px, body 14–15px, meta 12px. Tight display
  tracking (-0.02em), generous body leading (1.5).

## 4. Radius, Spacing, Depth

- Controls `12–16px`, cards `24px` (`rounded-3xl`), hero & modals `28–32px`, pills full.
- 8px base grid; card padding 20–24px; section rhythm 24–32px.
- Depth via warm borders + soft layered shadows (`--shadow-card`, `--shadow-pop`), never heavy.
- Decorative layer: dotted paper pattern, floating doodles (sun, clouds, sparkles, squiggles),
  washi-tape strips and rotated sticker chips used sparingly.

## 5. Surface & Shell

- **Float sidebar** (272px, forest, rounded 28px, inset 16px) with cream active pill
  (`layoutId` animated), grouped nav, and a "Demo data" sticker card at the bottom.
- **Sticky top bar** with blurred canvas, global search trigger (⌘K palette), date pill,
  theme toggle, notifications, and admin profile.
- Main content max-width 1320px; mobile collapses sidebar into a slide-in drawer.

## 6. Motion Signature

- Page transitions: fade + 14px rise, 280ms `cubic-bezier(0.22,1,0.36,1)` via `AnimatePresence`.
- Cards: staggered entrance (40–60ms), subtle hover lift (-2px) and icon wiggle.
- Numbers: count-up with easeOut on mount.
- Charts: Recharts draw-in; progress bars animate width.
- Drawers/Modals: spring slide/scale; toasts pop from bottom.
- Ambient: gentle float/pulse on hero doodles (7–10s loops), reduced-motion respected.

## 7. Components

Buttons (primary forest, secondary surface, ghost, soft-coral accent), sticky badges, avatar
initials in pastel tones, segmented pills, panels, tables with warm hover rows, drawers for
student/class/lesson detail, modals for creation flows, toasts, empty states with doodles.

## 8. Accessibility

WCAG-conscious contrast in both themes, visible focus rings, semantic landmarks/tables/forms,
aria labels on icon buttons, keyboard-dismissable overlays, `prefers-reduced-motion` handling.
