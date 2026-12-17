# Little Sprouts — Admin Dashboard Demo

A modern, child-oriented demo of a kindergarten admin dashboard built with generic
"Little Sprouts Kindergarten" branding and fully fictional sample data. It mirrors the
real dashboard's functionality — students, classes, teachers, guardians, attendance,
daily logs, lesson plans, announcements and user access — with a calmer, friendlier,
production-quality design and motion throughout.

**Live demo:** https://jasontioh.github.io/littlesprouts-admin-demo/

![Dashboard preview](docs/screenshots/dashboard.png)

## Highlights

- **Design:** warm cream paper, deep forest-green sidebar, Fraunces + Manrope type,
  pastel sticker badges, hand-drawn sprout mascot and playful SVG doodles.
- **Motion:** page transitions, staggered card entrances, animated counters and charts,
  spring drawers/modals, animated progress rings, toasts and micro-interactions.
  Full `prefers-reduced-motion` support.
- **Light + dark themes** with complete token parity (toggle in the top bar).
- **Responsive:** floating desktop sidebar → slide-in mobile drawer, stacked cards and
  touch-friendly controls.
- **Interactive demo flows** (all in-memory, resets on reload):
  - Dashboard with live metrics, attendance trend, activity donut, latest logs, upcoming lessons.
  - **Students:** search, class filters, profile drawer (guardians, pick-up plates, attendance, logs), add student, **Export CSV** (opens in Excel/Sheets).
  - **Daily Logs:** class/student/activity/date filters, grouped timeline, **photo attachments** with thumbnail preview + lightbox, dynamic new-log form (meal, nap, diaper, bath, temperature, health, learning & play).
  - **Attendance:** date + class picker, present/absent toggles, live summary ring, per-class snapshot.
  - **Lesson Plans:** upcoming/all/past views, class filter, detail drawer, create plan with optional collapsible standards/activity/materials/notes fields.
  - **Classes:** colour-coded class cards and class detail drawer.
  - **Teachers / Guardians / Users & Access:** directory views, app access invites/revokes, invite user.
  - **Announcements:** class & student notices, drafts, send-notification flow.
  - **Command palette** (`⌘K` / `Ctrl+K`) to search pages, students and classes.

## Tech Stack

- [Vite 8](https://vite.dev) + [React 19](https://react.dev) + TypeScript 7
- [Tailwind CSS v4](https://tailwindcss.com) (CSS-first tokens in `src/index.css`)
- [Motion](https://motion.dev) for animations
- [Recharts](https://recharts.org) for charts
- [React Router 7](https://reactrouter.com)
- [Lucide](https://lucide.dev) icons, Fraunces & Manrope variable fonts (self-hosted via Fontsource)

## Getting Started

Requires Node 22+ (the project pins `nodejs 22.23.5` in `.tool-versions` for asdf).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build at http://localhost:4173
```

## Project Structure

```
src/
  index.css                 design tokens, light/dark themes, motion keyframes
  App.tsx                   routes + providers
  components/
    layout/                 AppShell, Sidebar, Topbar, CommandPalette, nav
    ui/                     Button, Field controls, Overlays (Modal/Drawer), primitives
    charts/                 AttendanceTrend, ActivityDonut
    decor/                  Sprout logo & mascot, doodles
  data/                     types, activity metadata, deterministic seed data
  lib/                      utils, tones, motion presets, log helpers
  pages/                    Dashboard, Students, DailyLogs, Attendance, LessonPlans,
                            Classes, Teachers, Guardians, Announcements, Users
  store/                    AppStore (demo state/actions), ThemeContext, ToastContext
```

## Notes

- All names, contacts, logs and records are fictional. Nothing leaves the browser.
- Demo changes are held in memory and reset on page reload — ideal for safe demos.
- Branding and theming live in `src/index.css` and are documented in [`DESIGN.md`](DESIGN.md).
- Ready for static hosting (the production build is in `dist/`; `public/_redirects`
  covers SPA fallback on Netlify/Cloudflare Pages).
