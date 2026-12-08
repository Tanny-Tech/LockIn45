import React from "react";
import { ArrowUpRight, Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import { formatCountdownClock } from "../utils/campus";

export interface SubjectCountdownState {
  subject: string;
  examTitle?: string;
  examTargetHours?: number;
  durationSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  hasStarted: boolean;
  completed: boolean;
}

interface CountdownMiniBarProps {
  countdown: SubjectCountdownState | null;
  isOnExamsPage: boolean;
  onTogglePlayPause: () => void;
  onReset: () => void;
  onDismiss: () => void;
  onOpenExamsPage: () => void;
}

export const CountdownMiniBar: React.FC<CountdownMiniBarProps> = ({
  countdown,
  isOnExamsPage,
  onTogglePlayPause,
  onReset,
  onDismiss,
  onOpenExamsPage,
}) => {
  if (!countdown) return null;

  const progressPct =
    countdown.durationSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((countdown.durationSeconds - countdown.remainingSeconds) /
              countdown.durationSeconds) *
              100
          )
        )
      : 0;

  return (
    <aside
      aria-label="Active subject countdown"
      className="lockin-pop fixed right-4 bottom-4 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-emerald-400/40 bg-[#071216]/92 p-3.5 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
            <Timer className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#ECFDF5]">
              {countdown.subject}
            </p>
            <p className="font-mono text-[11px] text-emerald-300 tabular-nums">
              {countdown.completed
                ? "Done! Session saved"
                : countdown.isRunning
                  ? "Running"
                  : countdown.hasStarted
                    ? "Paused"
                    : "Ready"}{" "}
              · {formatCountdownClock(countdown.remainingSeconds)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!countdown.completed && (
            <button
              type="button"
              aria-label={countdown.isRunning ? "Pause countdown" : "Resume countdown"}
              onClick={onTogglePlayPause}
              className="lockin-press inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400 bg-emerald-500 text-[#050A0C] hover:bg-emerald-400"
            >
              {countdown.isRunning ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}

          <button
            type="button"
            aria-label="Reset countdown"
            onClick={onReset}
            className="lockin-press inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 text-slate-300 hover:border-emerald-400 hover:text-[#ECFDF5]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {!isOnExamsPage && (
            <button
              type="button"
              aria-label="Open Exams & Notes"
              onClick={onOpenExamsPage}
              className="lockin-press inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 text-emerald-300 hover:border-emerald-400 hover:text-[#ECFDF5]"
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            aria-label="Close mini timer"
            onClick={onDismiss}
            className="lockin-press inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/20 text-slate-400 hover:border-red-400/50 hover:text-red-300"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Smooth progress bar using GPU scaleX */}
      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-emerald-950/80">
        <div
          className="h-full w-full origin-left bg-emerald-400 transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>
    </aside>
  );
};
