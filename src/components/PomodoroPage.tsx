import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Clock, Coffee } from "lucide-react";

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
  onAddSession: (item: Omit<ExtendedStudySessionRecord, "id" | "completedAt">) => void;
  onClearSessions: () => void;
}

export const PomodoroPage: React.FC<PomodoroPageProps> = ({
  sessions,
  onAddSession,
  onClearSessions,
}) => {
  const [subject, setSubject] = useState("Advanced Machine Learning Research");
  const [plannedHours, setPlannedHours] = useState<number>(4);
  const [breakChoice, setBreakChoice] = useState<10 | 15>(15);

  const [totalSecondsRemaining, setTotalSecondsRemaining] = useState<number>(4 * 3600);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  // Break state triggered when pause is clicked
  const [isBreakActive, setIsBreakActive] = useState<boolean>(false);
  const [breakSecondsRemaining, setBreakSecondsRemaining] = useState<number>(0);

  const formatClock = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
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

  const handleStartSession = () => {
    if (totalSecondsRemaining <= 0) {
      setTotalSecondsRemaining(plannedHours * 3600);
      setSessionStartTime(new Date());
    } else if (!sessionStartTime) {
      setSessionStartTime(new Date());
    }
    setIsBreakActive(false);
    setBreakSecondsRemaining(0);
    setIsRunning(true);
  };

  const handlePauseSession = () => {
    setIsRunning(false);
    setBreakSecondsRemaining(breakChoice * 60);
    setIsBreakActive(true);
  };

  const handleResetSession = () => {
    setIsRunning(false);
    setIsBreakActive(false);
    setBreakSecondsRemaining(0);
    setTotalSecondsRemaining(plannedHours * 3600);
    setSessionStartTime(null);
  };

  // Main timer tick
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setTotalSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Complete session when main timer reaches 0
  useEffect(() => {
    if (isRunning && totalSecondsRemaining === 0) {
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

  // Break timer tick when paused
  useEffect(() => {
    if (!isBreakActive) return;
    const breakInterval = setInterval(() => {
      setBreakSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(breakInterval);
  }, [isBreakActive]);

  // Immediately resume main focus timer when break finishes
  useEffect(() => {
    if (isBreakActive && breakSecondsRemaining === 0) {
      setIsBreakActive(false);
      if (totalSecondsRemaining > 0) {
        setIsRunning(true);
      }
    }
  }, [isBreakActive, breakSecondsRemaining, totalSecondsRemaining]);

  const handleHoursChange = (h: number) => {
    if (!isRunning && !isBreakActive && sessionStartTime === null) {
      setPlannedHours(h);
      setTotalSecondsRemaining(h * 3600);
    }
  };

  const totalCompletedHours = sessions.reduce((sum, s) => sum + s.totalPlannedHours, 0);

  const previewStart = sessionStartTime ?? new Date();
  const previewEnd = new Date(previewStart.getTime() + plannedHours * 3600 * 1000);
  const isSessionLocked = isRunning || isBreakActive || sessionStartTime !== null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* Header */}
      <header className="border-b border-emerald-400/15 pb-6">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          Focus Timer &amp; Sessions
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display-block text-4xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-5xl">
              Focus Time &amp; Breaks
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Set focus hours up to 10 hours with compulsory breaks starting when you pause
              the main timer, and view your session timeline.
            </p>
          </div>
          <button
            type="button"
            disabled={sessions.length === 0}
            onClick={onClearSessions}
            className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-slate-300 transition-colors hover:border-emerald-400 hover:text-[#ECFDF5] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset History</span>
          </button>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Inputs */}
        <aside className="space-y-6 lg:col-span-5">
          <section className="lockin-glass rounded-3xl p-6">
            <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
              Set Focus Session
            </h2>

            <div className="mt-4 space-y-5">
              <div>
                <label htmlFor="topic-input" className="block text-sm text-[#ECFDF5]">
                  What topic are you studying?
                </label>
                <input
                  id="topic-input"
                  type="text"
                  disabled={isSessionLocked}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Physics Chapter 3"
                  className="mt-1.5 w-full rounded-2xl border border-emerald-400/25 bg-[#050A0C]/85 px-3.5 py-2.5 text-sm text-[#ECFDF5] placeholder-slate-400 focus:border-emerald-400 focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-slate-300">Total Focus Hours</span>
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
                  Compulsory Break When Paused
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                  <button
                    type="button"
                    disabled={isSessionLocked}
                    onClick={() => setBreakChoice(10)}
                    className={`rounded-2xl border py-2.5 transition-colors disabled:opacity-60 ${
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
                    className={`rounded-2xl border py-2.5 transition-colors disabled:opacity-60 ${
                      breakChoice === 15
                        ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                        : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:text-[#ECFDF5]"
                    }`}
                  >
                    15-Min Break
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-slate-300">
                  Pausing starts a {breakChoice}-minute break, then your main timer resumes
                  automatically.
                </p>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="lockin-glass rounded-3xl p-6">
            <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
              Study Summary
            </h2>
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
          </section>
        </aside>

        {/* Right Timer & Timeline History */}
        <div className="space-y-6 lg:col-span-7">
          <section
            className={`lockin-glass rounded-3xl p-8 text-center transition-all sm:p-12 ${
              isBreakActive
                ? "border-sky-400/60 bg-sky-950/35"
                : "border-emerald-400/30"
            }`}
          >
            {isBreakActive ? (
              <>
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-sky-300 uppercase">
                  <Coffee className="h-4 w-4" aria-hidden="true" />
                  <span>Compulsory Pause Break Active</span>
                </div>
                <div className="mt-4 font-mono text-6xl font-bold tracking-widest tabular-nums text-sky-200 sm:text-7xl">
                  {formatClock(breakSecondsRemaining)}
                </div>
                <p className="mt-3 font-mono text-sm text-slate-300">
                  Focus timer paused at{" "}
                  <strong className="text-[#ECFDF5] tabular-nums">
                    {formatClock(totalSecondsRemaining)}
                  </strong>{" "}
                  — resumes immediately when break ends.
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
                  Topic:{" "}
                  <strong className="text-[#ECFDF5]">
                    {subject.trim() || "Study Session"}
                  </strong>
                </p>
              </>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {!isRunning ? (
                <button
                  type="button"
                  onClick={handleStartSession}
                  className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isBreakActive
                      ? "Skip Break & Resume"
                      : sessionStartTime
                        ? "Resume Focus Timer"
                        : "Start Focus Timer"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePauseSession}
                  className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause &amp; Take Break</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetSession}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 px-5 py-3.5 font-mono text-xs text-slate-300 transition-colors hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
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
                  Session History
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Live schedule for your chosen topic and saved completed sessions.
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
                      {breakChoice}m break on pause)
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-300 uppercase">
                    {isRunning ? "Running" : sessionStartTime ? "Paused" : "Ready"}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 border-t border-emerald-400/20 pt-3 text-[11px] text-slate-300 sm:grid-cols-2">
                  <div>
                    <strong className="text-[#ECFDF5]">Start Time &amp; Date:</strong>{" "}
                    {formatDateTime(previewStart)}
                  </div>
                  <div>
                    <strong className="text-[#ECFDF5]">End Time &amp; Date:</strong>{" "}
                    {formatDateTime(previewEnd)}
                  </div>
                </div>
              </div>

              {sessions.length === 0 ? (
                <div className="lockin-glass-subtle rounded-2xl p-4 text-center font-mono text-xs text-slate-300">
                  No completed sessions recorded yet. Finish a focus session to save it here.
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
                          Goal: {s.totalPlannedHours} Hours (Compulsory{" "}
                          {s.breakDurationMinutes}m break on pause)
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-emerald-400 uppercase">
                        Finished
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 border-t border-emerald-400/15 pt-3 text-[11px] text-slate-300 sm:grid-cols-2">
                      <div>
                        <strong className="text-[#ECFDF5]">Start Time &amp; Date:</strong>{" "}
                        {s.startDateTime}
                      </div>
                      <div>
                        <strong className="text-[#ECFDF5]">End Time &amp; Date:</strong>{" "}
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
