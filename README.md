# Nexus — Esports & LAN Lounge OS

A premium operating system for a gaming cafe, esports arena and LAN center. Built with React 19, Vite, TypeScript, Tailwind CSS v4, Zustand and [HeroUI v3](https://heroui.com/) for **every** primitive — buttons, fields, tabs, overlays, badges, menus and toasts. The frosted aesthetic is pure CSS; there is no separate glass component library.

**Live — operations platform:** https://jmaatouk97.github.io/esports-gaming-lounge/
**Live — HeroUI edition:** https://jmaatouk97.github.io/heroui-gaming-lounge/
**Games & Updates (both editions):** `/games` · `/games?tab=updates`

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # typecheck + production build
npm run preview
```

## Routes

| Route | Module |
| --- | --- |
| `/` | Overview — live KPIs, revenue chart, zone heatmap, activity and fleet alerts |
| `/cafe` | Cafe & Floor — POS terminal plus the full floor map editor |
| `/stock` | Stock — inventory filters, low-stock banner, restock and new-item flows |
| `/finance` | Finance — revenue vs. cost, payment mix, shift ledger, debt settlement, Z-report |
| `/members` | Members — CRM with tiers, balances, top-up drawer and member creation |
| `/monitoring` | Monitoring — live telemetry grid with compact/standard/detailed density and thumbnail mode |
| `/games` | Games & Updates — halo-ring game showcase and robocopy / Kestrel update console (`?tab=updates`) |
| `/events` | Events — reservations calendar, day timeline, check-in, tournaments and brackets |
| `/reports` | Shift Reports — guided close, variance reconciliation, Z-report, handover |
| `/ui-showcase` | UI Showcase — interactive component laboratory for every primitive in the system |
| `/settings` | Settings — theme presets, density, motion and operational preferences |

## HeroUI everywhere

`src/ui.tsx` is the single component layer for the app. It exposes ergonomic names (`Button`, `Select`, `Dialog`, `Toast`, `Tabs`, `Switch`, …) while rendering HeroUI v3 primitives underneath, so every button, field, tab, menu, overlay, badge and notification on every page is a HeroUI component. HeroUI semantic tokens are remapped to the active theme preset in `src/globals.css`, and `theme.tsx` keeps `data-theme` / `.dark` in sync for light and dark mode.

## Flagship: floor map editor

`src/components/floor/FloorEditor.tsx` renders the live floor and the editing surface.

- Drag stations and zones; drag handles to resize; rotate via the rotate handle.
- Pan (drag background or middle mouse), zoom (wheel / controls), fit to viewport.
- Marquee multi-select, measure tool, add station / table / label / zone.
- Undo, redo, save and reset; live vs. edit modes.
- Left-click a station opens the right-hand drawer; right-click opens a cursor-anchored glass context menu with submenus.
- Batch toolbar for multi-station actions, including a broadcast message composer.

All hardware actions (remote desktop, restart, shutdown, wake-on-LAN, lock, messages) are clearly labelled **simulated** and require a Windows client agent. Right-clicking any station — single or multi-selection — includes **Push game update**, which queues a job and jumps straight to the Updates console.

## Games & Updates

`/games` is built with HeroUI v3 components (Tabs, Card, Chip, ProgressBar, Button) styled with the same glass tokens as the rest of the app.

- **Games List** — draggable, auto-rotating CSS halo ring of 12 titles (Dota 2, CS2, PUBG, League of Legends, Apex Legends, Fortnite, Rocket League, Overwatch 2, Call of Duty: Warzone and more), search/filter/sort, install footprint and per-station install counts.
- **Updates** — target scope (all PCs, zone, selected or single), batch vs. one-by-one rollout, live deployment queue with per-station progress and logs, plus pause/resume/cancel/retry.
- **Side editor** — editable source root, `\\%PC%` destination root, robocopy arguments, exclusions, batch filename and Kestrel URL/port/API key. Generates a real `.cmd` preview you can copy or download.
- **Kestrel panel** — simulated health checks for `/health`, `/api/updates/station` and `/api/updates/complete`, with a copyable minimal `Program.cs`.

GitHub Pages cannot run robocopy or bind a local Kestrel listener, so the dashboard **generates the Windows deployment kit and simulates the rollout** in the browser. Jobs, settings and the generated batch payloads are persisted locally under `nexus-games-v1`.

## Reservations & tournaments

`/events` includes:

- Month and week reservation views, day filtering by status.
- Booking creation (member, zone, station, date/time, duration, guests, deposit, note).
- Check-in, confirmation, cancellation, deposit totals and a day timeline.
- Single and double elimination brackets: score maps, decide matches, advance winners, prize-pool split, bracket reset.
- Tournament drafting with game, team count and prize pool.

## Appearance studio

The header palette button opens the Appearance Studio:

- Light and dark mode, 16 presets, 6 font pairings.
- Six glass-optics sliders (strength, bezel, dispersion, frost, blur, specular).
- Live WebGL backgrounds — LED matrix, aurora mesh, vector grid and film grain — with speed, intensity and pause controls. Animation pauses when the tab is hidden and honours reduced-motion preferences.
- **HeroUI colors** — semantic tokens (accent, success, warning, danger, default, background, surface, overlay, field, foreground, muted, border, separator, focus, link) and primitives, mapped live to the current mode. Swatches copy their CSS variable; “Copy all CSS variables” copies the full token block. HeroUI component samples render in the same panel.
- Persisted in `localStorage` under `nexus-appearance-v2`.

## Persistence keys

| Key | Contents |
| --- | --- |
| `nexus-appearance-v2` | Mode, preset, font pair, optics and live background settings |
| `nexus-floor-v3` | Station positions, sizes, rotation, zones and floor extras |
| `nexus-games-v1` | Robocopy/Kestrel settings, update jobs and generated batch payloads |

The floor layout is browser-local by design; seeded deployments always start from 36 stations across four zones.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`:

1. `npm ci` and `npm run build` on Node 22.
2. Vite uses base `/esports-gaming-lounge/` when `GITHUB_ACTIONS=true`.
3. `dist/index.html` is copied to `dist/404.html` for SPA deep-link fallback.
4. GitHub Pages deploys the artifact.

## Notes

- Motion honours `prefers-reduced-motion` and can be disabled in Settings.
- The production build emits one JS chunk; the Vite >500 kB notice is informational.
- Demo data is simulated and resets with the seeded dataset on a fresh browser profile.
