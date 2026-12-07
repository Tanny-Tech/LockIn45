# LOCKIN

**LOCKIN** is a student productivity web application designed to help students track attendance percentages, plan safe leave days, and stay consistent during long study sessions with an extended focus timer and automatic break management.

---

## Features

### 1. Home Overview
- Live snapshot of your current attendance percentage, standing level, and safe leave buffer.
- Quick launch cards for the **Attendance & Leave Simulator** and **Focus Timer & Study Sessions**.
- Simple 3-step guide explaining how the workspace works.

### 2. Attendance Calculator & Leave Simulator
- **Synchronized Controls:** Adjust **Total Days Conducted** and switch between **Leaves** or **Attended** mode using steppers, numeric input, or sliders.
- **Status Classification:** Automatically categorizes your attendance across five tiers:
  - `critical` (`< 65%`)
  - `danger` (`65% – 74.9%`)
  - `normal` (`75% – 89.9%`)
  - `best` (`90% – 94.9%`)
  - `no worries` (`>= 95%`)
- **Safe Leave Buffer & Recovery:** Displays how many extra leave days you can take while staying above `75%`, or how many consecutive attended days are required to recover.
- **Next Target Breakdown:** Deterministic milestone targets showing exact days needed to reach `Normal (75%)`, `Best (90%)`, and `No Worries (95%)`.
- **Interactive What-If Simulator:** Preview the impact of upcoming conducted days and planned leaves before applying them to your saved attendance numbers.

### 3. Focus Timer & Session History
- **1–10 Hour Focus Sessions:** Enter your study topic and set a custom goal from `1` to `10` hours.
- **Automatic Pause Breaks:** Choose a **10-minute** or **15-minute** compulsory break. Clicking **Pause & Take Break** starts the break countdown and preserves your remaining focus time, then **automatically resumes** the main focus timer immediately once the break ends (or lets you click **Skip Break & Resume**).
- **Live Schedule & Persistent History:** Displays a live schedule card for your active topic with `Start Time & Date` and `End Time & Date`, and saves completed sessions locally in `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend / Server:** Express + `tsx` (serves Vite middleware in development and static `dist/` in production)
- **Persistence:** Browser `localStorage` for attendance stats and completed focus sessions

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation
```bash
npm install
```

### Development
Runs the Express + Vite development server on port `3000`:
```bash
npm run dev
```

### Type-Check & Build
```bash
npm run lint
npm run build
```

### Production Start
```bash
NODE_ENV=production npm start
```

### Deploy to Netlify
This repository includes `netlify.toml` and `public/_redirects` preconfigured for Netlify:
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Node version:** `22` (configured in `netlify.toml`)

Connect your GitHub repository in Netlify and deploy directly, or run `npm run build` locally and upload the generated `dist/` folder.

---

## Project Structure

```text
├── index.html                   # HTML entry point, title, favicon, and fonts
├── package.json                 # Dependencies and scripts
├── server.ts                    # Express server with Vite dev middleware
├── vite.config.ts               # Vite + Tailwind config and static asset copy plugin
├── public/assets/aistudio/      # LOCKIN brand icon assets
└── src/
    ├── App.tsx                  # Root layout, background scrim, routing state, persistence
    ├── index.css                # Midnight emerald glass theme and typography tokens
    ├── main.tsx                 # React entry point
    ├── assets/images/           # Ambient background artwork
    ├── components/
    │   ├── Navbar.tsx           # Top navigation bar
    │   ├── OverviewPage.tsx     # Home overview page
    │   ├── AttendancePage.tsx   # Attendance calculator, targets, and What-If simulator
    │   └── PomodoroPage.tsx     # Extended focus timer, pause breaks, and session history
    └── utils/
        └── attendance.ts        # Attendance math, tier thresholds, and status helpers
```
