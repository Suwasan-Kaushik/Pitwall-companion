# PitWall Companion

A mobile-first Formula 1 telemetry and race companion built with React, TypeScript, Tailwind CSS, Vite, and Capacitor (iOS). PitWall Companion pairs live/replay timing data with broadcast-delay syncing, head-to-head telemetry ghost battles, podium predictions, and shareable 9:16 telemetry story cards.

## Features

- **Timing Tower & Broadcast Sync** — Follow race positions, gaps, intervals, and session telemetry with configurable broadcast delay synchronization so your screen stays aligned with your TV stream.
- **Telemetry Ghost Battle** — Compare two drivers lap-by-lap on an interactive canvas with distance scrubbing, speed/throttle/brake traces, and optional DRS zone and RPM shift-point overlays.
- **Grand Prix Hub** — Browse Grand Prix circuit details (track length, race distance, lap records, weather/DRS info) and launch Practice, Qualifying, or Race replay feeds.
- **Podium Predictor** — Pick P1, P2, and P3 for a Grand Prix, lock in predictions before lights out, review simulated or actual score breakdowns, and share prediction cards.
- **1080×1920 Proof Cards** — Render vertical 9:16 telemetry battle story cards on HTML5 Canvas and export or share directly via Web Share / `@capacitor/share`.
- **PitWall PRO Strategy Drawer** — Includes a Pit Exit Radar, Catch Projection calculator, telemetry overlay toggles, and watermark-free Proof Card export.
- **OpenF1 API + Offline Fallback** — Connects to the [OpenF1 API](https://openf1.org/) with automatic timeout/rate-limit fallback to bundled 2024 Monaco Grand Prix telemetry fixtures.
- **Dark & Bright Themes + Haptics** — Instant theme switching persisted in `localStorage` and native haptic feedback via `@capacitor/haptics`.

## Tech Stack

- **UI & Framework:** React 18, TypeScript, Tailwind CSS, Lucide Icons
- **Build & Tooling:** Vite, Vitest, Testing Library (`jsdom` / `happy-dom`)
- **Mobile Runtime:** Capacitor 6 (iOS, Haptics, Share)
- **Data:** OpenF1 API (`https://api.openf1.org/v1`) with local JSON fixtures

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- *(Optional, for iOS builds)* macOS with Xcode and CocoaPods

### Installation & Development

```bash
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check with TypeScript and build production assets to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run unit, integration, and UAT test suites with Vitest |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run tests with coverage reporting |
| `npm run generate:icons` | Regenerate app icon assets from SVGs in `public/assets/` |
| `npm run cap:sync` | Sync built web assets and native plugins to the iOS project |

### Running on iOS (Capacitor)

```bash
npm run build
npm run cap:sync
npx cap open ios
```

## Project Structure

```text
├── ios/                      # Capacitor iOS native project
├── public/assets/            # App icons and static assets
├── scripts/                  # Asset generation scripts
└── src/
    ├── components/           # Shared UI chrome (Layout, NavigationBar, TabBar, ThemeToggle)
    ├── context/              # Theme context provider
    ├── features/
    │   ├── ghost/            # Telemetry Ghost Battle & Canvas renderer
    │   ├── hub/              # Grand Prix Hub & session launcher
    │   ├── predictor/        # Podium Predictor view, store, and share card
    │   ├── pro/              # PitWall PRO strategy engines & drawer
    │   ├── proofcard/        # 1080x1920 Story Proof Card generator
    │   └── timing/           # Broadcast Sync Engine & Timing Tower
    ├── services/
    │   ├── api/              # OpenF1 API client and mock data generators
    │   └── mock/             # Static OpenF1 JSON fixtures for offline fallback
    ├── test/                 # Test setup, integration tests, and UAT suites
    ├── types/                # TypeScript domain models
    └── utils/                # Haptics helper utilities
```
