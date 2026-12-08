import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Clock,
  Coffee,
  Maximize2,
  Minimize2,
  Volume2,
  Flame,
} from "lucide-react";
import { AmbientSoundMode, ambientAudio } from "../utils/ambientAudio";
import { SubjectCourse, toLocalYyyyMmDd } from "../utils/campus";

export interface ExtendedStudySessionRecord {
  id: string;
  subject: string;
  totalPlannedHours: number;
  breakDurationMinutes: number;
  startDateTime: string;
  endDateTime: string;
  completedAt: string;
}

interface PomodoroPageProps {
  sessions: ExtendedStudySessionRecord[];
  subjects: SubjectCourse[];
  onAddSession: (item: Omit<ExtendedStudySessionRecord, "id" | "completedAt">) => void;
  onClearSessions: () => void;
}

export const PomodoroPage: React.FC<PomodoroPageProps> = ({
  sessions,
  subjects,
  onAddSession,
  onClearSessions,
}) => {
  const [subject, setSubject] = useState(
    subjects[0]?.name || "Engineering Mathematics I"
  );
  const [plannedHours, setPlannedHours] = useState<number>(4);
  const [breakChoice, setBreakChoice] = useState<10 | 15>(15);

  const [totalSecondsRemaining, setTotalSecondsRemaining] = useState<number>(4 * 3600);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  // Break state triggered when pause is clicked
  const [isBreakActive, setIsBreakActive] = useState<boolean>(false);
  const [breakSecondsRemaining, setBreakSecondsRemaining] = useState<number>(0);

  // Wall-clock target refs for zero timer drift across throttled tabs
  const focusEndAtRef = useRef<number | null>(null);
  const breakEndAtRef = useRef<number | null>(null);
  const totalRemainingRef = useRef<number>(4 * 3600);
  const hasCompletedRef = useRef<boolean>(false);

  // Ambient Soundscape & Fullscreen Flip Clock
  const [soundMode, setSoundMode] = useState<AmbientSoundMode>("off");
  const [soundVolume, setSoundVolume] = useState<number>(0.25);
  const [isFlipClock, setIsFlipClock] = useState<boolean>(false);

  useEffect(() => {
    totalRemainingRef.current = totalSecondsRemaining;
  }, [totalSecondsRemaining]);

  const formatClock = (sec: number) => {
    const safe = Math.max(0, Math.floor(sec));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    if (hrs > 0) {
      return `${hrs}h ${String(mins).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
    }
    return `${String(mins).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const formatDateTime = (dt: Date) =>
    dt.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  // Stop ambient sound on unmount
  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleSelectSound = (mode: AmbientSoundMode) => {
    setSoundMode(mode);
    if (mode === "off") {
      ambientAudio.stop();
    } else {
      ambientAudio.start(mode, soundVolume);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setSoundVolume(vol);
    ambientAudio.setVolume(vol);
  };

  const toggleFlipClock = () => {
    if (!isFlipClock) {
      setIsFlipClock(true);
      try {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch {
        // ignore if fullscreen blocked in iframe
      }
    } else {
      setIsFlipClock(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {
        // ignore
      }
    }
  };

  const handleStartSession = () => {
    const startingSeconds =
      totalSecondsRemaining <= 0 ? plannedHours * 3600 : totalSecondsRemaining;
    if (totalSecondsRemaining <= 0) {
      setTotalSecondsRemaining(startingSeconds);
      totalRemainingRef.current = startingSeconds;
      setSessionStartTime(new Date());
    } else if (!sessionStartTime) {
      setSessionStartTime(new Date());
    }
    hasCompletedRef.current = false;
    breakEndAtRef.current = null;
    focusEndAtRef.current = Date.now() + startingSeconds * 1000;
    setIsBreakActive(false);
    setBreakSecondsRemaining(0);
    setIsRunning(true);
  };

  const handlePauseSession = () => {
    const exactRemaining = focusEndAtRef.current
      ? Math.max(0, Math.ceil((focusEndAtRef.current - Date.now()) / 1000))
      : totalSecondsRemaining;
    focusEndAtRef.current = null;
    totalRemainingRef.current = exactRemaining;
    setTotalSecondsRemaining(exactRemaining);
    setIsRunning(false);

    const breakTotalSec = breakChoice * 60;
    breakEndAtRef.current = Date.now() + breakTotalSec * 1000;
    setBreakSecondsRemaining(breakTotalSec);
    setIsBreakActive(true);
  };

  const handleResetSession = () => {
    focusEndAtRef.current = null;
    breakEndAtRef.current = null;
    hasCompletedRef.current = false;
    setIsRunning(false);
    setIsBreakActive(false);
    setBreakSecondsRemaining(0);
    const fullSec = plannedHours * 3600;
    totalRemainingRef.current = fullSec;
    setTotalSecondsRemaining(fullSec);
    setSessionStartTime(null);
  };

  // Wall-clock main timer tick
  useEffect(() => {
    if (!isRunning) return;
    if (!focusEndAtRef.current) {
      focusEndAtRef.current = Date.now() + totalRemainingRef.current * 1000;
    }

    const tick = () => {
      if (!focusEndAtRef.current) return;
      const next = Math.max(0, Math.ceil((focusEndAtRef.current - Date.now()) / 1000));
      setTotalSecondsRemaining(next);
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Complete session when main timer reaches 0
  useEffect(() => {
    if (isRunning && totalSecondsRemaining === 0 && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      focusEndAtRef.current = null;
      setIsRunning(false);
      const startStr = sessionStartTime
        ? formatDateTime(sessionStartTime)
        : formatDateTime(new Date());
      const endStr = formatDateTime(new Date());

      onAddSession({
        subject: subject.trim() || "Study Session",
        totalPlannedHours: plannedHours,
        breakDurationMinutes: breakChoice,
        startDateTime: startStr,
        endDateTime: endStr,
      });
      setSessionStartTime(null);
    }
  }, [
    isRunning,
    totalSecondsRemaining,
    plannedHours,
    breakChoice,
    sessionStartTime,
    subject,
    onAddSession,
  ]);

  // Wall-clock break timer tick when paused; auto-resumes focus when done
  useEffect(() => {
    if (!isBreakActive) return;
    if (!breakEndAtRef.current) {
      breakEndAtRef.current = Date.now() + breakChoice * 60 * 1000;
    }

    const tickBreak = () => {
      if (!breakEndAtRef.current) return;
      const next = Math.max(0, Math.ceil((breakEndAtRef.current - Date.now()) / 1000));
      if (next <= 0) {
        breakEndAtRef.current = null;
        setBreakSecondsRemaining(0);
        setIsBreakActive(false);
        if (totalRemainingRef.current > 0) {
          focusEndAtRef.current = Date.now() + totalRemainingRef.current * 1000;
          setIsRunning(true);
        }
      } else {
        setBreakSecondsRemaining(next);
      }
    };

    tickBreak();
    const breakInterval = setInterval(tickBreak, 250);
    return () => clearInterval(breakInterval);
  }, [isBreakActive, breakChoice]);

  const handleHoursChange = (h: number) => {
    if (!isRunning && !isBreakActive && sessionStartTime === null) {
      setPlannedHours(h);
      const nextSec = h * 3600;
      totalRemainingRef.current = nextSec;
      setTotalSecondsRemaining(nextSec);
    }
  };

  const totalCompletedHours = sessions.reduce((sum, s) => sum + s.totalPlannedHours, 0);

  // Study streak & 14-day heatmap + hours per subject
  const { streakDays, heatmapDays, hoursBySubject } = useMemo(() => {
    const dailyMap: Record<string, number> = {};
    const subjMap: Record<string, number> = {};

    for (const s of sessions) {
      const dt = new Date(s.completedAt);
      if (!Number.isNaN(dt.getTime())) {
        const key = toLocalYyyyMmDd(dt);
        dailyMap[key] = (dailyMap[key] || 0) + s.totalPlannedHours;
      }
      const label = s.subject.trim() || "Study Session";
      subjMap[label] = (subjMap[label] || 0) + s.totalPlannedHours;
    }

    const cells: { key: string; label: string; hours: number }[] = [];
    const now = new Date();
    for (let offset = 13; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const key = toLocalYyyyMmDd(d);
      cells.push({
        key,
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        hours: dailyMap[key] || 0,
      });
    }

    let streak = 0;
    for (let i = cells.length - 1; i >= 0; i--) {
      if (cells[i].hours > 0) {
        streak += 1;
      } else if (i === cells.length - 1) {
        continue;
      } else {
        break;
      }
    }

    const breakdown = Object.entries(subjMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      streakDays: streak,
      heatmapDays: cells,
      hoursBySubject: breakdown,
    };
  }, [sessions]);

  const previewStart = sessionStartTime ?? new Date();
  const previewEnd = new Date(previewStart.getTime() + plannedHours * 3600 * 1000);
  const isSessionLocked = isRunning || isBreakActive || sessionStartTime !== null;
  const totalDurationSec = plannedHours * 3600;
  const focusProgress =
    totalDurationSec > 0
      ? Math.min(1, Math.max(0, (totalDurationSec - totalSecondsRemaining) / totalDurationSec))
      : 0;

  const soundOptions: { id: AmbientSoundMode; label: string }[] = [
    { id: "off", label: "Off" },
    { id: "rain", label: "Rain" },
    { id: "brown", label: "Brown Noise" },
    { id: "lofi", label: "Lo-Fi Pad" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* Full-Screen Flip Clock Overlay */}
      {isFlipClock && (
        <div className="lockin-enter fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#030709] p-6 sm:p-12">
          <div className="flex w-full max-w-5xl items-center justify-between">
            <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              LOCKIN · Focus Mode
            </span>
            <button
              type="button"
              onClick={toggleFlipClock}
              className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-[#081115] px-4 py-2 font-mono text-xs text-slate-200 hover:border-emerald-400 hover:text-[#ECFDF5]"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              <span>Exit Full Screen</span>
            </button>
          </div>

          <div className="text-center">
            <p className="font-mono text-sm tracking-widest text-emerald-300 uppercase">
              {isBreakActive
                ? `Break Time · Focus paused at ${formatClock(totalSecondsRemaining)}`
                : subject.trim() || "Study Session"}
            </p>
            <div
              className={`mt-6 rounded-3xl border px-8 py-10 transition-colors sm:px-16 sm:py-14 ${
                isBreakActive
                  ? "border-sky-400/50 bg-sky-950/30 text-sky-200"
                  : "border-emerald-400/35 bg-[#081317] text-[#ECFDF5]"
              }`}
            >
              <span className="font-mono text-6xl font-bold tracking-widest tabular-nums sm:text-8xl">
                {isBreakActive
                  ? formatClock(breakSecondsRemaining)
                  : formatClock(totalSecondsRemaining)}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={handleStartSession}
                  className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isBreakActive
                      ? "Skip Break & Resume"
                      : sessionStartTime
                        ? "Resume Studying"
                        : "Start Studying"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePauseSession}
                  className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause for Break</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {soundOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectSound(opt.id)}
                className={`lockin-press rounded-xl border px-3 py-1.5 font-mono text-xs ${
                  soundMode === opt.id
                    ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                    : "border-emerald-400/20 bg-[#081317] text-slate-300 hover:text-[#ECFDF5]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-emerald-400/15 pb-6">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          Deep Focus, Sounds &amp; Daily Streaks
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display-block text-4xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-5xl">
              Focus Timer &amp; Breaks
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Pick what you&apos;re studying, put on calming background audio, and take
              timed 10- or 15-minute breaks that pick right back up when you&apos;re ready.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleFlipClock}
              className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-emerald-300 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full-Screen Clock</span>
            </button>
            <button
              type="button"
              disabled={sessions.length === 0}
              onClick={onClearSessions}
              className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-slate-300 hover:border-emerald-400 hover:text-[#ECFDF5] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear History</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Inputs */}
        <aside className="space-y-6 lg:col-span-5">
          <section className="lockin-glass rounded-3xl p-6">
            <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
              Set Up Your Session
            </h2>

            <div className="mt-4 space-y-5">
              <div>
                <label htmlFor="topic-input" className="block text-sm text-[#ECFDF5]">
                  What are you studying?
                </label>
                <input
                  id="topic-input"
                  type="text"
                  disabled={isSessionLocked}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Engineering Mathematics I"
                  className="mt-1.5 w-full rounded-2xl border border-emerald-400/25 bg-[#050A0C]/85 px-3.5 py-2.5 text-sm text-[#ECFDF5] placeholder-slate-400 focus:border-emerald-400 focus:outline-none disabled:opacity-60"
                />
                {subjects.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {subjects.slice(0, 7).map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        disabled={isSessionLocked}
                        onClick={() => setSubject(sub.name)}
                        title={sub.name}
                        className={`lockin-press rounded-xl border px-2.5 py-1 font-mono text-[11px] disabled:opacity-50 ${
                          subject === sub.name
                            ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                            : "border-emerald-400/20 bg-[#050A0C]/75 text-slate-300 hover:text-[#ECFDF5]"
                        }`}
                      >
                        {sub.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-slate-300">Study Goal Length</span>
                  <span className="font-bold text-emerald-300">
                    {plannedHours} Hour{plannedHours === 1 ? "" : "s"}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  disabled={isSessionLocked}
                  value={plannedHours}
                  onChange={(e) => handleHoursChange(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-400 disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-sm text-[#ECFDF5]">
                  Break Length When You Pause
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                  <button
                    type="button"
                    disabled={isSessionLocked}
                    onClick={() => setBreakChoice(10)}
                    className={`lockin-press rounded-2xl border py-2.5 disabled:opacity-60 ${
                      breakChoice === 10
                        ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                        : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:text-[#ECFDF5]"
                    }`}
                  >
                    10-Min Break
                  </button>
                  <button
                    type="button"
                    disabled={isSessionLocked}
                    onClick={() => setBreakChoice(15)}
                    className={`lockin-press rounded-2xl border py-2.5 disabled:opacity-60 ${
                      breakChoice === 15
                        ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                        : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:text-[#ECFDF5]"
                    }`}
                  >
                    15-Min Break
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-slate-300">
                  Hitting pause starts a {breakChoice}-minute recharge break, then
                  resumes your study timer right away.
                </p>
              </div>

              {/* Ambient Soundscape */}
              <div className="border-t border-emerald-400/15 pt-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#ECFDF5]">
                    <Volume2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span>Background Sound</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-300 uppercase">
                    {soundMode}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1.5 font-mono text-[11px]">
                  {soundOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectSound(opt.id)}
                      className={`lockin-press rounded-xl border py-2 ${
                        soundMode === opt.id
                          ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                          : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:text-[#ECFDF5]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {soundMode !== "off" && (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="font-mono text-[11px] text-slate-300">Volume</span>
                    <input
                      type="range"
                      min={0.05}
                      max={0.6}
                      step={0.05}
                      value={soundVolume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Study Summary, Streaks & Subject Breakdown */}
          <section className="lockin-glass rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                Study Streaks &amp; Hours
              </h2>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-300">
                <Flame className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                {streakDays}d streak
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="lockin-glass-subtle rounded-2xl p-4">
                <p className="font-mono text-xs text-slate-300">Finished Sessions</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-emerald-400">
                  {sessions.length}
                </p>
              </div>
              <div className="lockin-glass-subtle rounded-2xl p-4">
                <p className="font-mono text-xs text-slate-300">Total Hours</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#ECFDF5]">
                  {totalCompletedHours}{" "}
                  <span className="text-sm text-slate-300">hrs</span>
                </p>
              </div>
            </div>

            {/* 14-Day Activity Grid */}
            <div className="mt-5 border-t border-emerald-400/15 pt-4">
              <p className="font-mono text-[11px] text-slate-300 uppercase">
                Last 14 Days Focus Activity
              </p>
              <div className="mt-2.5 grid grid-cols-7 gap-1.5">
                {heatmapDays.map((cell) => {
                  const tone =
                    cell.hours === 0
                      ? "bg-[#050A0C]/85 border-emerald-400/15"
                      : cell.hours < 3
                        ? "bg-emerald-900/70 border-emerald-400/40"
                        : cell.hours < 6
                          ? "bg-emerald-600/80 border-emerald-300/60"
                          : "bg-emerald-400 border-emerald-200";
                  return (
                    <div
                      key={cell.key}
                      title={`${cell.label}: ${cell.hours}h`}
                      className={`flex h-8 items-center justify-center rounded-lg border font-mono text-[10px] tabular-nums transition-colors ${tone} ${
                        cell.hours >= 6 ? "font-bold text-[#050A0C]" : "text-slate-200"
                      }`}
                    >
                      {cell.hours > 0 ? `${cell.hours}h` : ""}
                    </div>
                  );
                })}
              </div>
            </div>

            {hoursBySubject.length > 0 && (
              <div className="mt-5 border-t border-emerald-400/15 pt-4">
                <p className="font-mono text-[11px] text-slate-300 uppercase">
                  Hours by Subject
                </p>
                <div className="mt-2 space-y-2 font-mono text-xs">
                  {hoursBySubject.map(([subjName, hrs]) => (
                    <div key={subjName} className="flex items-center justify-between gap-2">
                      <span className="truncate text-slate-200">{subjName}</span>
                      <span className="font-bold tabular-nums text-emerald-300 shrink-0">
                        {hrs}h
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </aside>

        {/* Right Timer & Timeline History */}
        <div className="space-y-6 lg:col-span-7">
          <section
            className={`lockin-glass rounded-3xl p-8 text-center transition-colors duration-200 sm:p-12 ${
              isBreakActive
                ? "border-sky-400/60 bg-sky-950/35"
                : "border-emerald-400/30"
            }`}
          >
            {isBreakActive ? (
              <>
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-sky-300 uppercase">
                  <Coffee className="h-4 w-4" aria-hidden="true" />
                  <span>Break Time Active</span>
                </div>
                <div className="mt-4 font-mono text-6xl font-bold tracking-widest tabular-nums text-sky-200 sm:text-7xl">
                  {formatClock(breakSecondsRemaining)}
                </div>
                <p className="mt-3 font-mono text-sm text-slate-300">
                  Study timer paused at{" "}
                  <strong className="text-[#ECFDF5] tabular-nums">
                    {formatClock(totalSecondsRemaining)}
                  </strong>{" "}
                  — resumes as soon as your break finishes.
                </p>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-emerald-400 uppercase">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>Focus Timer ({plannedHours}h Goal)</span>
                </div>
                <div className="mt-4 font-mono text-6xl font-bold tracking-widest tabular-nums text-[#ECFDF5] sm:text-7xl">
                  {formatClock(totalSecondsRemaining)}
                </div>
                <p className="mt-3 font-mono text-sm text-slate-300">
                  Studying:{" "}
                  <strong className="text-[#ECFDF5]">
                    {subject.trim() || "Study Session"}
                  </strong>
                </p>
              </>
            )}

            {/* Smooth session progress bar */}
            <div className="mx-auto mt-5 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-emerald-950/80">
              <div
                className={`h-full w-full origin-left transition-transform duration-300 ease-out ${
                  isBreakActive ? "bg-sky-400" : "bg-emerald-400"
                }`}
                style={{ transform: `scaleX(${focusProgress})` }}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={handleStartSession}
                  className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isBreakActive
                      ? "Skip Break & Resume"
                      : sessionStartTime
                        ? "Resume Studying"
                        : "Start Studying"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePauseSession}
                  className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause for Break</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetSession}
                className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 px-5 py-3.5 font-mono text-xs text-slate-300 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </section>

          {/* Session History with Live Chosen Subject Timeline + Saved Sessions */}
          <section className="lockin-glass rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                  Your Study Log
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Live schedule for your current topic and past completed sessions.
                </p>
              </div>
              <span className="font-mono text-xs text-emerald-400">
                {sessions.length} saved
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              {/* Live Chosen Subject Timeline Preview */}
              <div className="rounded-2xl border border-emerald-400/45 bg-emerald-950/30 p-4 font-mono text-xs">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-sans text-base font-semibold text-[#ECFDF5]">
                      {subject.trim() || "Study Session"}
                    </p>
                    <p className="mt-1 text-emerald-300">
                      Goal: {plannedHours} Hour{plannedHours === 1 ? "" : "s"} (
                      {breakChoice}m break when paused)
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-300 uppercase">
                    {isRunning ? "Running" : sessionStartTime ? "Paused" : "Ready"}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 border-t border-emerald-400/20 pt-3 text-[11px] text-slate-300 sm:grid-cols-2">
                  <div>
                    <strong className="text-[#ECFDF5]">Started:</strong>{" "}
                    {formatDateTime(previewStart)}
                  </div>
                  <div>
                    <strong className="text-[#ECFDF5]">Estimated Finish:</strong>{" "}
                    {formatDateTime(previewEnd)}
                  </div>
                </div>
              </div>

              {sessions.length === 0 ? (
                <div className="lockin-glass-subtle rounded-2xl p-4 text-center font-mono text-xs text-slate-300">
                  No finished sessions yet. Complete a study timer to record it here!
                </div>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    className="lockin-glass-subtle rounded-2xl p-4 font-mono text-xs"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-sans text-base font-semibold text-[#ECFDF5]">
                          {s.subject}
                        </p>
                        <p className="mt-1 text-emerald-300">
                          Goal: {s.totalPlannedHours} Hour
                          {s.totalPlannedHours === 1 ? "" : "s"} ({s.breakDurationMinutes}
                          m break option)
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-emerald-400 uppercase">
                        Done
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 border-t border-emerald-400/15 pt-3 text-[11px] text-slate-300 sm:grid-cols-2">
                      <div>
                        <strong className="text-[#ECFDF5]">Started:</strong>{" "}
                        {s.startDateTime}
                      </div>
                      <div>
                        <strong className="text-[#ECFDF5]">Finished:</strong>{" "}
                        {s.endDateTime}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
