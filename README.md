# 🔒⚡ LOCKIN
> *"Stay above the cutoff. Stay inside the zone. Outlast the semester."* 🎓🔥

**LOCKIN** is a high-focus student productivity web application engineered for real-world semester survival and deep-work marathons. 🧠📚 Whether you're checking if you can safely take a breather from lectures or locking in for a multi-hour exam grind, **LOCKIN** keeps your attendance numbers crystal-clear and your study sessions laser-focused. 🎯✨

---

## 🧭 At a Glance: How LOCKIN Works

1. 📊 **Track & Audit:** Log your conducted classes, leaves, or attended days to see your live percentage and standing tier.
2. 🛡️ **Simulate & Plan:** Check your safe leave buffer above **75%**, map out recovery streaks, and test future scenarios in the **What-If Simulator**.
3. ⏳ **Lock In & Log:** Start a **1–10 hour** focus session with automatic **10 or 15 minute** pause breaks, live start/end timestamps, and local session history.

---

## 🌟 Core Features

### 1. 🏠 Home Overview — Your Semester Command Center
* 📸 **Live Standing Snapshot:** Get an instant readout of your current attendance percentage, standing tier, and safe leave buffer the moment you open the app.
* 🚀 **Quick-Launch Cards:** Jump directly into the **Attendance & Leave Simulator** or **Focus Timer & Study Sessions** in a single click.
* 🗺️ **3-Step Workspace Guide:** A straightforward visual walkthrough showing how to move smoothly from attendance tracking to leave planning to deep work.

---

### 2. 📅 Attendance Calculator & Leave Simulator — Know Before You Skip
* 🎛️ **Synchronized Controls:** Fine-tune **Total Days Conducted** and switch effortlessly between **Leaves** and **Attended** mode using steppers, direct numeric input, or smooth sliders.
* 🚦 **Five-Tier Attendance Standing:** Instant status classification across five clear zones:
  * 🚨 **Critical** — less than 65%
  * ⚠️ **Danger** — 65% to 74.9%
  * ✅ **Normal** — 75% to 89.9%
  * 🌟 **Best** — 90% to 94.9%
  * 👑 **No Worries** — 95% or higher
* 🛡️ **Safe Leave Buffer & Recovery Math:** Discover how many extra leave days you can take while staying above **75%**, or calculate how many consecutive attended days it takes to bounce back from a dip.
* 🎯 **Next Target Breakdown:** Deterministic milestone targets showing the exact number of days needed to unlock **Normal (75%)**, **Best (90%)**, and **No Worries (95%)**.
* 🧪 **Interactive What-If Simulator:** Preview the impact of upcoming conducted days and planned leaves in a safe sandbox before applying changes to your saved attendance stats.

---

### 3. ⏱️ Focus Timer & Session History — Built for Deep-Work Marathons
* 🎧 **1–10 Hour Focus Sessions:** Enter your study topic and set a custom target duration anywhere from **1 to 10 hours**—ideal for capstone sprints, coding marathons, and exam prep.
* ☕ **Automatic Pause Breaks:** Choose a **10-minute** or **15-minute** compulsory break. Clicking **Pause & Take Break** launches the break countdown while preserving your remaining focus time, then **automatically resumes** the main focus timer as soon as the break finishes (or lets you click **Skip Break & Resume** anytime you're ready to jump back in).
* 🗓️ **Live Schedule & Persistent History:** Displays a live schedule card with **Start Time & Date** and **End Time & Date** for your active topic, while saving completed study sessions right in `localStorage`.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technologies | Role in LOCKIN |
| :--- | :--- | :--- |
| 🎨 **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React | Interactive UI, midnight emerald glass styling, timers, and simulators |
| ⚙️ **Server & Build** | Express + `tsx` | Vite dev middleware in development; serves static `dist/` in production |
| 💾 **Persistence** | Browser `localStorage` | Saves attendance stats and completed focus session history locally |

---

## 🚀 Getting Started

### 📋 Prerequisites
* 🟢 **Node.js** (`v18+` recommended)
* 📦 **npm**
  
Run in Development Mode
Starts the Express + Vite development server on port 3000:

### 📥 Installation
```bash
├── index.html                   # 📄 HTML entry point, title, favicon, and fonts
├── package.json                 # 📦 Dependencies and npm scripts
├── server.ts                    # ⚙️ Express server with Vite dev middleware
├── vite.config.ts               # ⚡ Vite + Tailwind config and static asset copy plugin
├── public/assets/aistudio/      # 🎨 LOCKIN brand icon assets
└── src/
    ├── App.tsx                  # 🧩 Root layout, background scrim, routing state, persistence
    ├── index.css                # 💎 Midnight emerald glass theme and typography tokens
    ├── main.tsx                 # 🌱 React application entry point
    ├── assets/images/           # 🖼️ Ambient background artwork
    ├── components/
    │   ├── Navbar.tsx           # 🧭 Top navigation bar
    │   ├── OverviewPage.tsx     # 🏠 Home overview page
    │   ├── AttendancePage.tsx   # 📊 Attendance calculator, targets, and What-If simulator
    │   └── PomodoroPage.tsx     # ⏳ Extended focus timer, pause breaks, and session history
    └── utils/
        └── attendance.ts        # 🧮 Attendance math, tier thresholds, and status helpers
