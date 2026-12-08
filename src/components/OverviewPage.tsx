import React, { useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookMarked,
  Clock,
  Copy,
  Download,
  FileSpreadsheet,
  Flame,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Upload,
  Volume2,
  Zap,
} from "lucide-react";
import { AppPage } from "./Navbar";
import { PWAInstallButton } from "./PWAInstallButton";
import { AttendanceComputation, getStatusMeta } from "../utils/attendance";
import { FIRST_YEAR_ENGINEERING_SUBJECTS } from "../utils/campus";
import { InteractiveCardShowcase } from "./InteractiveCardShowcase";

interface OverviewPageProps {
  onNavigate: (page: AppPage) => void;
  attendanceStats: AttendanceComputation;
  sessionsCount: number;
  subjectsCount: number;
  examsCount: number;
  quizQuestionsCount: number;
  quizAttemptsCount: number;
  onExportJson: () => void;
  onExportCsv: () => void;
  onImportJson: (raw: string) => { ok: boolean; message: string };
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigate,
  attendanceStats,
  sessionsCount,
  subjectsCount,
  examsCount,
  quizQuestionsCount,
  quizAttemptsCount,
  onExportJson,
  onExportCsv,
  onImportJson,
}) => {
  const statusMeta = getStatusMeta(attendanceStats.status);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupBanner, setBackupBanner] = useState<string | null>(null);

  // Interactive Hero Previewer state
  const [heroLeavesDelta, setHeroLeavesDelta] = useState<number>(0);

  // Stepped narrative active step
  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);

  // Interactive Quiz Teaser on Home Bento
  const [teaserSelected, setTeaserSelected] = useState<number | null>(null);

  // Quick formula copy feedback
  const [formulaCopied, setFormulaCopied] = useState(false);

  // Unique element ID for accessibility
  const gaugeHeadingId = useId();

  // Dynamic preview for hero attendance gauge
  const previewWorking = Math.max(1, attendanceStats.workingDays);
  const previewLeaves = Math.max(
    0,
    Math.min(previewWorking, attendanceStats.leaveDays + heroLeavesDelta)
  );
  const previewAttended = previewWorking - previewLeaves;
  const previewPercentage = (previewAttended / previewWorking) * 100;

  // SVG Gauge calculations (radius = 70, circumference = 2 * PI * 70 ≈ 439.82)
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (previewPercentage / 100) * circumference;

  const marqueeItems = useMemo(
    () => [
      "75% SAFE-LEAVE BUFFER ALGORITHM",
      "TIMETABLE-LINKED BUNK PREDICTOR",
      "1–10H FOCUS WITH COMPULSORY BREAKS",
      "AMBIENT RAIN, BROWN NOISE & LO-FI",
      "1ST-YEAR ENG MCQ PORTAL",
      "MA101 · PH101 · CH101 · EE101 · CS101",
      "100% LOCAL-FIRST ENCRYPTED STORAGE",
      "ZERO CLOUD TELEMETRY",
      "OFFLINE-READY PWA",
    ],
    []
  );

  const workflowSteps = [
    {
      index: "01.",
      title: "Track Overall & Course Attendance",
      kicker: "Safe Leave Buffer · 1-Click Check-In",
      body: "Monitor your overall standing against the strict 75% cutoff, check in to today's classes in one tap, and calculate mass-bunk percentage drops before long weekends.",
      actionLabel: "Launch Attendance",
      actionPage: "attendance" as AppPage,
    },
    {
      index: "02.",
      title: "Stay Locked In With Breaks & Sound",
      kicker: "Compulsory Rest · Audio Soundscapes",
      body: "Set 1–10 hour study goals with scheduled 10- or 15-minute pause breaks that automatically pick right back up, accompanied by offline rain, brown noise, or lo-fi audio.",
      actionLabel: "Launch Focus Timer",
      actionPage: "deadlines" as AppPage,
    },
    {
      index: "03.",
      title: "Prep Exams, Notes & Quizzes",
      kicker: "Countdown Clocks · 1st-Year Question Bank",
      body: "Start live countdown timers for upcoming midterms in one click, pin quick formulas for instant access, and practice interactive quizzes with instant answer checking.",
      actionLabel: "Launch Quiz Portal",
      actionPage: "quiz" as AppPage,
    },
  ];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportJson(text);
      setBackupBanner(result.message);
    } catch {
      setBackupBanner("Could not read that backup file.");
    }
    e.target.value = "";
  };

  const handleCopySampleFormula = async () => {
    try {
      await navigator.clipboard.writeText("Taylor Series: f(x) = ∑ [f^(n)(a)/n!] * (x - a)^n");
      setFormulaCopied(true);
      setTimeout(() => setFormulaCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* SECTION 1: HERO STAGE (Asymmetric Split with Live Interactive SVG Gauge) */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left Column: Value Prop, Dual CTAs & PWA */}
        <div className="lockin-glass flex flex-col justify-between rounded-3xl p-7 sm:p-10 lg:col-span-7">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-emerald-400 uppercase">
              <Zap className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Campus Operating System · 1st-Year Engineering</span>
            </div>

            <h1 className="mt-3 font-display-block text-4xl leading-[1.05] font-extrabold tracking-tight text-[#ECFDF5] sm:text-6xl">
              LOCKIN
            </h1>

            <p className="mt-2 font-display-block text-xl font-semibold tracking-wide text-emerald-300 sm:text-2xl">
              Attendance, Deep Focus &amp; Exam Prep
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Engineered specifically for engineering students balancing 75% safe-leave
              rules, intense multi-hour problem sessions, midterm countdowns, and foundation
              subject quizzes — 100% offline and stored securely on your device.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("attendance")}
              className="lockin-press inline-flex items-center gap-2.5 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ECFDF5]"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Check Attendance</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("deadlines")}
              className="lockin-press inline-flex items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-[#0A161A]/80 px-6 py-3.5 font-mono text-xs font-semibold tracking-wider text-[#ECFDF5] uppercase hover:border-emerald-400 hover:bg-[#0F2229] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Clock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Focus Timer</span>
            </button>

            <PWAInstallButton />
          </div>
        </div>

        {/* Right Column: Bespoke SVG Radar / Circular Attendance Gauge Centerpiece */}
        <div className="lockin-glass relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 sm:p-9 lg:col-span-5">
          {/* Subtle background coordinate grid */}
          <div className="lockin-grid-pattern pointer-events-none absolute inset-0 opacity-40" />

          <div>
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-slate-300">Live Campus Standing</span>
              <span
                className="font-semibold uppercase"
                style={{ color: statusMeta.accentHex }}
              >
                ● {statusMeta.label}
              </span>
            </div>

            {/* SVG Centerpiece Gauge */}
            <div className="relative mt-4 flex flex-col items-center justify-center">
              <div className="relative flex h-52 w-52 items-center justify-center">
                {/* Outer decorative coordinate ring */}
                <svg
                  className="absolute inset-0 h-full w-full -rotate-90"
                  viewBox="0 0 180 180"
                  aria-labelledby={gaugeHeadingId}
                >
                  <title id={gaugeHeadingId}>Interactive Attendance Radar Gauge</title>
                  {/* Track ring */}
                  <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke="rgba(16, 185, 129, 0.12)"
                    strokeWidth="10"
                  />
                  {/* Outer coordinate tick marks */}
                  <circle
                    cx="90"
                    cy="90"
                    r="82"
                    fill="none"
                    stroke="rgba(52, 211, 153, 0.2)"
                    strokeWidth="1"
                    strokeDasharray="2 6"
                  />
                  {/* Dynamic percentage arc */}
                  <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={statusMeta.accentHex}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300 ease-out"
                  />
                </svg>

                {/* Center metric digits */}
                <div className="text-center">
                  <span className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[#ECFDF5]">
                    {previewPercentage.toFixed(1)}%
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] tracking-widest text-slate-300 uppercase">
                    {previewAttended} / {previewWorking} Conducted
                  </span>
                </div>
              </div>

              {/* Quick What-If Slider / Stepper inside the card */}
              <div className="mt-2 w-full rounded-2xl border border-emerald-400/20 bg-[#050A0C]/75 p-3 text-center">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
                  <span>Simulate Leaves:</span>
                  <span className="font-bold text-emerald-300">
                    {heroLeavesDelta > 0 ? `+${heroLeavesDelta}` : heroLeavesDelta} Days
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={attendanceStats.leaveDays + heroLeavesDelta <= 0}
                    onClick={() => setHeroLeavesDelta((prev) => Math.max(-attendanceStats.leaveDays, prev - 1))}
                    className="lockin-press rounded-xl border border-emerald-400/25 px-2.5 py-1 font-mono text-xs text-slate-300 hover:text-[#ECFDF5] disabled:opacity-40"
                    aria-label="Decrease leave days in preview"
                  >
                    -1d
                  </button>
                  <input
                    type="range"
                    min={-Math.min(5, attendanceStats.leaveDays)}
                    max={10}
                    value={heroLeavesDelta}
                    onChange={(e) => setHeroLeavesDelta(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                    aria-label="Slide to test extra leaves"
                  />
                  <button
                    type="button"
                    onClick={() => setHeroLeavesDelta((prev) => prev + 1)}
                    className="lockin-press rounded-xl border border-emerald-400/25 px-2.5 py-1 font-mono text-xs text-slate-300 hover:text-[#ECFDF5]"
                    aria-label="Increase leave days in preview"
                  >
                    +1d
                  </button>
                  {heroLeavesDelta !== 0 && (
                    <button
                      type="button"
                      onClick={() => setHeroLeavesDelta(0)}
                      className="lockin-press rounded-xl border border-emerald-400/20 p-1 text-slate-400 hover:text-[#ECFDF5]"
                      title="Reset preview"
                      aria-label="Reset leave simulation"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-emerald-400/15 pt-4">
            <div>
              <p className="font-mono text-xs text-slate-300">Safe Leave Buffer</p>
              <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-emerald-400">
                +{attendanceStats.safeLeavesForNormal} days
              </p>
              <p className="font-mono text-[10px] text-slate-300">
                To stay ≥ 75.0% threshold
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-slate-300">Courses Tracked</p>
              <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#ECFDF5]">
                {subjectsCount}
              </p>
              <p className="font-mono text-[10px] text-slate-300">
                {sessionsCount} study sessions logged
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: DYNAMIC PROOF / CAPABILITY MARQUEE STRIP */}
      <section className="relative mt-8 overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 py-3 backdrop-blur-md">
        <div className="lockin-marquee-track flex items-center gap-8">
          {[...marqueeItems, ...marqueeItems].map((text, idx) => (
            <div
              key={`${text}-${idx}`}
              className="flex items-center gap-3 font-mono text-xs tracking-wider text-slate-300 whitespace-nowrap"
            >
              <span className="text-emerald-400 font-bold">●</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE SHOWCASE / ASYMMETRIC BENTO GRID */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              Core Capabilities
            </p>
            <h2 className="mt-1 font-display-block text-3xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-4xl">
              Engineered for Engineering Freshmen
            </h2>
          </div>
          <p className="max-w-md text-xs text-slate-300">
            Four interactive tools replacing cluttered spreadsheets, scattered notes, and panic calculations.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Bento Card 1 (7 cols): Attendance & Bunk Planner */}
          <div className="lockin-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 transition-all duration-200 hover:border-emerald-400 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  Module 01 · Safe Leaves &amp; Bunks
                </span>
                <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>

              <h3 className="mt-3 font-display-block text-2xl font-bold tracking-tight text-[#ECFDF5] sm:text-3xl">
                Attendance &amp; Long-Weekend Bunk Planner
              </h3>

              <p className="mt-2 text-sm text-slate-300">
                Calculates your exact safe leave buffer to maintain 75% or 80%, logs daily classes
                in one click, and tests long-weekend drops against your subject timetable.
              </p>

              {/* Interactive preview chips */}
              <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/75 p-4 font-mono text-xs">
                <p className="text-[11px] text-slate-300 uppercase">1st-Year Subject Timetable Presets</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FIRST_YEAR_ENGINEERING_SUBJECTS.slice(0, 5).map((subj) => (
                    <span
                      key={subj}
                      className="rounded-lg border border-emerald-400/20 bg-emerald-950/30 px-2 py-1 text-[11px] text-emerald-300"
                    >
                      {subj.split(" ")[0]} {subj.split(" ")[1]}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-emerald-400/15 pt-2.5 text-[11px]">
                  <span className="text-slate-300">Conducted vs Attended:</span>
                  <span className="font-bold text-emerald-400">
                    {attendanceStats.attendedDays} / {attendanceStats.workingDays} Days ({attendanceStats.attendancePercentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-4">
              <span className="font-mono text-xs text-emerald-300">
                Safe Leaves: +{attendanceStats.safeLeavesForNormal} days
              </span>
              <button
                type="button"
                onClick={() => onNavigate("attendance")}
                className="lockin-press inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-300 uppercase hover:text-[#ECFDF5]"
              >
                <span>Open Tracker</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bento Card 2 (5 cols): Focus Timer & Ambient Sound */}
          <div className="lockin-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 transition-all duration-200 hover:border-emerald-400 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  Module 02 · Deep Study
                </span>
                <Clock className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>

              <h3 className="mt-3 font-display-block text-2xl font-bold tracking-tight text-[#ECFDF5]">
                Focus Timer, Breaks &amp; Sound
              </h3>

              <p className="mt-2 text-sm text-slate-300">
                1–10 hour focus blocks with timed 10m/15m compulsory pause recharge intervals,
                built-in rain and lo-fi audio, full-screen clock, and study streak tracking.
              </p>

              {/* Graphic Sound Wave Equalizer + Streak Visual */}
              <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/75 p-4">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Soundscapes &amp; Streaks</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-orange-400">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Active Streak</span>
                  </span>
                </div>
                {/* SVG soundwave equalizer animation */}
                <div className="mt-3 flex h-8 items-end justify-center gap-1.5">
                  {[40, 75, 55, 90, 65, 85, 45, 95, 60, 80, 50, 70].map((h, i) => (
                    <div
                      key={i}
                      className="w-1.5 rounded-full bg-emerald-400"
                      style={{
                        height: `${h}%`,
                        opacity: 0.5 + (h / 200),
                        animation: `lockinGlowPulse ${1.2 + (i % 4) * 0.3}s ease-in-out infinite alternate`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-4">
              <span className="font-mono text-xs text-slate-300">
                {sessionsCount} sessions finished
              </span>
              <button
                type="button"
                onClick={() => onNavigate("deadlines")}
                className="lockin-press inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-300 uppercase hover:text-[#ECFDF5]"
              >
                <span>Open Timer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bento Card 3 (5 cols): Exams & Formula Vault */}
          <div className="lockin-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 transition-all duration-200 hover:border-emerald-400 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  Module 03 · Exams &amp; Notes
                </span>
                <BookMarked className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>

              <h3 className="mt-3 font-display-block text-2xl font-bold tracking-tight text-[#ECFDF5]">
                Midterm Countdowns &amp; Formula Vault
              </h3>

              <p className="mt-2 text-sm text-slate-300">
                Click any subject to launch an active countdown timer immediately, plus keep
                formulas and exam room reminders pinned in local storage.
              </p>

              {/* Live Formula Snippet with 1-Click Copy */}
              <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/75 p-3.5 font-mono text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>Pinned Formula Example:</span>
                  <button
                    type="button"
                    onClick={handleCopySampleFormula}
                    className="lockin-press inline-flex items-center gap-1 text-emerald-300 hover:text-[#ECFDF5]"
                    title="Copy to clipboard"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{formulaCopied ? "Copied!" : "Copy"}</span>
                  </button>
                </div>
                <p className="mt-1.5 truncate text-[12px] text-emerald-200">
                  Taylor Series: f(x) = ∑ [f^(n)(a)/n!] * (x - a)^n
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-4">
              <span className="font-mono text-xs text-slate-300">
                {examsCount} deadlines tracked
              </span>
              <button
                type="button"
                onClick={() => onNavigate("campus")}
                className="lockin-press inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-300 uppercase hover:text-[#ECFDF5]"
              >
                <span>Open Exams</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bento Card 4 (7 cols): 1st-Year Engineering Quiz Portal */}
          <div className="lockin-glass group relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 transition-all duration-200 hover:border-emerald-400 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  Module 04 · MCQ Practice
                </span>
                <GraduationCap className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>

              <h3 className="mt-3 font-display-block text-2xl font-bold tracking-tight text-[#ECFDF5] sm:text-3xl">
                1st-Year Engineering Quiz Portal
              </h3>

              <p className="mt-2 text-sm text-slate-300">
                Practice curated questions for Engineering Math, Physics, Chemistry, Electrical,
                Electronics, C/Python, and Graphics with instant validation and answer reviews.
              </p>

              {/* Interactive Teaser Question */}
              <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/75 p-4 text-xs">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
                  <span>Interactive Sample · Engineering Mathematics I</span>
                  <span className="text-emerald-400">Question Teaser</span>
                </div>
                <p className="mt-2 font-medium text-[#ECFDF5]">
                  What is the rank of an identity matrix of order n?
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
                  {["0", "1", "n (Correct)", "n - 1"].map((opt, optIdx) => {
                    const isSelected = teaserSelected === optIdx;
                    const isCorrect = optIdx === 2;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTeaserSelected(optIdx)}
                        className={`lockin-press flex items-center gap-2 rounded-xl border p-2 text-left transition-colors ${
                          isSelected
                            ? isCorrect
                              ? "border-emerald-400 bg-emerald-500/25 text-emerald-200 font-bold"
                              : "border-red-400 bg-red-950/40 text-red-200"
                            : "border-emerald-400/20 bg-[#050A0C]/90 text-slate-300 hover:text-[#ECFDF5]"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 text-[10px]">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="truncate">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {teaserSelected !== null && (
                  <p className="mt-2.5 font-mono text-[11px] text-emerald-300">
                    {teaserSelected === 2
                      ? "✓ Correct! An n×n identity matrix has n linearly independent rows."
                      : "✕ Not quite. An n×n identity matrix is full rank, meaning its rank equals n."}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-4">
              <span className="font-mono text-xs text-slate-300">
                {quizQuestionsCount} questions available · {quizAttemptsCount} attempts
              </span>
              <button
                type="button"
                onClick={() => onNavigate("quiz")}
                className="lockin-press inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-300 uppercase hover:text-[#ECFDF5]"
              >
                <span>Launch Quiz Portal</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: 6-CARD INTERACTIVE MEDIA SHOWCASE & SHARED-ELEMENT ZOOM-IN MODAL */}
      <InteractiveCardShowcase onNavigate={onNavigate} />

      {/* SECTION 5: SCROLL-LINKED STEPPED DEEP DIVE ("How LOCKIN Works") */}
      <section className="mt-14 border-t border-emerald-400/15 pt-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              Stepped Architecture
            </p>
            <h2 className="mt-1 font-display-block text-3xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-4xl">
              How LOCKIN Operates
            </h2>
          </div>
          <p className="max-w-md text-xs text-slate-300">
            Click through the three workflow stages to inspect how your attendance, focus, and exams sync.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {workflowSteps.map((step, idx) => {
            const isCurrent = activeStep === idx;
            return (
              <button
                key={step.index}
                type="button"
                onClick={() => setActiveStep(idx as 0 | 1 | 2)}
                className={`lockin-glass group flex flex-col justify-between rounded-3xl p-6 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isCurrent
                    ? "border-emerald-400 bg-emerald-950/25 shadow-[0_8px_30px_rgba(16,185,129,0.15)]"
                    : "hover:border-emerald-400/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      {step.index}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {step.kicker}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display-block text-xl font-bold tracking-wide text-[#ECFDF5]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {step.body}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-3.5">
                  <span
                    className={`font-mono text-[11px] font-semibold uppercase ${
                      isCurrent ? "text-emerald-300" : "text-slate-400 group-hover:text-emerald-300"
                    }`}
                  >
                    Stage {idx + 1} of 3
                  </span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate(step.actionPage);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300 underline hover:text-[#ECFDF5]"
                  >
                    <span>{step.actionLabel}</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: QUANTITATIVE SOCIAL PROOF & STANDARDS BAND */}
      <section className="mt-14 rounded-3xl border border-emerald-400/20 bg-[#050A0C]/85 p-8 backdrop-blur-xl">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase text-center">
          Academic Rigor &amp; Campus Standards
        </p>
        <h3 className="mt-2 text-center font-display-block text-2xl font-bold text-[#ECFDF5] sm:text-3xl">
          Built to Match Engineering Regulations
        </h3>

        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div className="lockin-glass-subtle rounded-2xl p-5 text-center">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-emerald-400 sm:text-4xl">
              75%
            </span>
            <p className="mt-1 font-mono text-xs font-semibold text-[#ECFDF5]">
              Mandatory Buffer
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Calibrated to standard university attendance criteria
            </p>
          </div>

          <div className="lockin-glass-subtle rounded-2xl p-5 text-center">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-emerald-400 sm:text-4xl">
              100%
            </span>
            <p className="mt-1 font-mono text-xs font-semibold text-[#ECFDF5]">
              Local-First &amp; Private
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Zero cloud tracking; operates in halls with poor signal
            </p>
          </div>

          <div className="lockin-glass-subtle rounded-2xl p-5 text-center">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-emerald-400 sm:text-4xl">
              28+
            </span>
            <p className="mt-1 font-mono text-xs font-semibold text-[#ECFDF5]">
              Engineering MCQs
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Preloaded across 7 foundation freshman courses
            </p>
          </div>

          <div className="lockin-glass-subtle rounded-2xl p-5 text-center">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-emerald-400 sm:text-4xl">
              1–10h
            </span>
            <p className="mt-1 font-mono text-xs font-semibold text-[#ECFDF5]">
              Continuous Study
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              With auto-resuming 10m/15m compulsory pause breaks
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 6: DATA BACKUP & PORTABLE EXPORT VAULT */}
      <section className="lockin-glass mt-10 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs tracking-widest text-emerald-400 uppercase">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Offline Data Vault</span>
            </div>
            <h2 className="mt-1 font-display-block text-2xl font-bold text-[#ECFDF5]">
              Back Up or Restore Your Semester
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Download a complete JSON snapshot or CSV report before clearing browser cookies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onExportJson();
                setBackupBanner("Full JSON backup saved to your downloads.");
              }}
              className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Backup</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onExportCsv();
                setBackupBanner("CSV report saved to your downloads.");
              }}
              className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download CSV</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-slate-200 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore from File</span>
            </button>
          </div>
        </div>
        {backupBanner && (
          <p className="mt-3 font-mono text-xs text-emerald-300">{backupBanner}</p>
        )}
      </section>
    </main>
  );
};
