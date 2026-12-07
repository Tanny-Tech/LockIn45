import React, { useEffect, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  AttendanceComputation,
  AttendanceStatus,
  AttendanceThresholds,
  classifyAttendanceStatus,
  computeAttendanceStats,
  getStatusMeta,
} from "../utils/attendance";

interface AttendancePageProps {
  workingDays: number;
  leaveDays: number;
  thresholds: AttendanceThresholds;
  stats: AttendanceComputation;
  onUpdateWorkingDays: (val: number) => void;
  onUpdateLeaveDays: (val: number) => void;
  onUpdateAttendedDays: (val: number) => void;
}

function StatusIcon({ status }: { status: AttendanceStatus }) {
  switch (status) {
    case "no worries":
      return <Sparkles className="h-5 w-5 text-emerald-400" aria-hidden="true" />;
    case "best":
      return <ShieldCheck className="h-5 w-5 text-sky-400" aria-hidden="true" />;
    case "normal":
      return <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />;
    case "danger":
      return <AlertTriangle className="h-5 w-5 text-orange-400" aria-hidden="true" />;
    case "critical":
      return <AlertOctagon className="h-5 w-5 text-red-400" aria-hidden="true" />;
  }
}

export const AttendancePage: React.FC<AttendancePageProps> = ({
  workingDays,
  leaveDays,
  thresholds,
  stats,
  onUpdateWorkingDays,
  onUpdateLeaveDays,
  onUpdateAttendedDays,
}) => {
  const [inputMode, setInputMode] = useState<"leave" | "attended">("leave");
  const [workingDaysDraft, setWorkingDaysDraft] = useState<string>(String(workingDays));

  useEffect(() => {
    setWorkingDaysDraft(String(workingDays));
  }, [workingDays]);

  // Simulator state
  const [plannedDays, setPlannedDays] = useState<number>(10);
  const [plannedLeaves, setPlannedLeaves] = useState<number>(2);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  const clampedPlannedLeaves = Math.min(plannedDays, Math.max(0, plannedLeaves));
  const simTotalDays = stats.workingDays + plannedDays;
  const simLeaveDays = stats.leaveDays + clampedPlannedLeaves;
  const simStats = computeAttendanceStats(simTotalDays, simLeaveDays, thresholds);
  const simDelta = simStats.attendancePercentage - stats.attendancePercentage;
  const simStatus = classifyAttendanceStatus(simStats.attendancePercentage, thresholds);
  const simStatusMeta = getStatusMeta(simStatus);

  const statusMeta = getStatusMeta(stats.status);

  const ruleRows: {
    status: AttendanceStatus;
    rule: string;
    note: string;
    color: string;
  }[] = [
    {
      status: "critical",
      rule: `< ${thresholds.critical}%`,
      note: "Needs urgent attendance improvement.",
      color: "#EF4444",
    },
    {
      status: "danger",
      rule: `${thresholds.critical}% – ${(thresholds.normal - 0.1).toFixed(1)}%`,
      note: "Below target; attend regularly.",
      color: "#F97316",
    },
    {
      status: "normal",
      rule: `${thresholds.normal}% – ${(thresholds.best - 0.1).toFixed(1)}%`,
      note: "Meets standard attendance goal.",
      color: "#10B981",
    },
    {
      status: "best",
      rule: `${thresholds.best}% – ${(thresholds.noWorries - 0.1).toFixed(1)}%`,
      note: "Strong and reliable attendance.",
      color: "#38BDF8",
    },
    {
      status: "no worries",
      rule: `>= ${thresholds.noWorries}%`,
      note: "Maximum margin above every benchmark.",
      color: "#34D399",
    },
  ];

  const simVerdict =
    simStats.attendancePercentage >= thresholds.normal
      ? `Your attendance becomes ${simStats.attendancePercentage.toFixed(1)}% (${
          simStatusMeta.label
        }), with ${simStats.safeLeavesForNormal} safe leave${
          simStats.safeLeavesForNormal === 1 ? "" : "s"
        } remaining.`
      : `Caution: this drops your attendance to ${simStats.attendancePercentage.toFixed(
          1
        )}% (${simStatusMeta.label}). You would need ${
          simStats.recoveryDaysForNormal
        } straight attended days afterward.`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* Header */}
      <header className="border-b border-emerald-400/15 pb-6">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          Attendance Calculator &amp; Leave Buffer
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-display-block text-4xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-5xl">
            Check Your Attendance
          </h1>
          <p className="max-w-md text-sm text-slate-300">
            Adjust conducted days and leaves to inspect your exact percentage (
            <span className="font-mono text-emerald-300">
              {stats.attendancePercentage.toFixed(2)}%
            </span>
            ) and safe leave allowance.
          </p>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Inputs */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="lockin-glass rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                Attendance Numbers
              </h2>
              <div
                className="flex items-center gap-1 rounded-xl border border-emerald-400/20 bg-[#050A0C]/80 p-1"
                role="group"
                aria-label="Choose input mode"
              >
                <button
                  type="button"
                  onClick={() => setInputMode("leave")}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    inputMode === "leave"
                      ? "bg-emerald-500 font-bold text-[#050A0C]"
                      : "text-slate-300 hover:text-[#ECFDF5]"
                  }`}
                >
                  Leaves
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("attended")}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    inputMode === "attended"
                      ? "bg-emerald-500 font-bold text-[#050A0C]"
                      : "text-slate-300 hover:text-[#ECFDF5]"
                  }`}
                >
                  Attended
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {/* Working Days */}
              <div>
                <label
                  htmlFor="working-days-input"
                  className="block text-sm text-[#ECFDF5]"
                >
                  Total Days Conducted
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease working days"
                    onClick={() => onUpdateWorkingDays(Math.max(1, workingDays - 1))}
                    className="rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 p-2.5 text-[#ECFDF5] transition-colors hover:border-emerald-400"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <input
                    id="working-days-input"
                    type="number"
                    min={1}
                    max={10000}
                    value={workingDaysDraft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setWorkingDaysDraft(raw);
                      const parsed = parseInt(raw, 10);
                      if (!Number.isNaN(parsed) && parsed >= 1) {
                        onUpdateWorkingDays(Math.max(1, Math.min(10000, parsed)));
                      }
                    }}
                    onBlur={() => {
                      const parsed = parseInt(workingDaysDraft, 10);
                      const safeVal = Number.isNaN(parsed)
                        ? workingDays
                        : Math.max(1, Math.min(10000, parsed));
                      onUpdateWorkingDays(safeVal);
                      setWorkingDaysDraft(String(safeVal));
                    }}
                    className="w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 px-3.5 py-2 text-center font-mono text-base font-bold tabular-nums text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase working days"
                    onClick={() => onUpdateWorkingDays(Math.min(10000, workingDays + 1))}
                    className="rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 p-2.5 text-[#ECFDF5] transition-colors hover:border-emerald-400"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Leave Days or Attended Days Slider & Stepper */}
              {inputMode === "leave" ? (
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="leave-days-slider" className="text-[#ECFDF5]">
                      Leave Days Taken
                    </label>
                    <span className="font-mono text-xs font-bold tabular-nums text-red-400">
                      {leaveDays} days
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease leave days"
                      onClick={() => onUpdateLeaveDays(Math.max(0, leaveDays - 1))}
                      className="rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 p-2.5 text-[#ECFDF5] transition-colors hover:border-emerald-400"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <input
                      id="leave-days-slider"
                      type="range"
                      min={0}
                      max={workingDays}
                      value={leaveDays}
                      onChange={(e) => onUpdateLeaveDays(Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                    <button
                      type="button"
                      aria-label="Increase leave days"
                      onClick={() =>
                        onUpdateLeaveDays(Math.min(workingDays, leaveDays + 1))
                      }
                      className="rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 p-2.5 text-[#ECFDF5] transition-colors hover:border-emerald-400"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="attended-days-slider" className="text-[#ECFDF5]">
                      Attended Days
                    </label>
                    <span className="font-mono text-xs font-bold tabular-nums text-emerald-400">
                      {stats.attendedDays} days
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease attended days"
                      onClick={() =>
                        onUpdateAttendedDays(Math.max(0, stats.attendedDays - 1))
                      }
                      className="rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 p-2.5 text-[#ECFDF5] transition-colors hover:border-emerald-400"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <input
                      id="attended-days-slider"
                      type="range"
                      min={0}
                      max={workingDays}
                      value={stats.attendedDays}
                      onChange={(e) => onUpdateAttendedDays(Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                    <button
                      type="button"
                      aria-label="Increase attended days"
                      onClick={() =>
                        onUpdateAttendedDays(Math.min(workingDays, stats.attendedDays + 1))
                      }
                      className="rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 p-2.5 text-[#ECFDF5] transition-colors hover:border-emerald-400"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="grid grid-cols-3 gap-2 border-t border-emerald-400/15 pt-4 text-center font-mono">
                <div>
                  <p className="text-[11px] text-slate-300">Total</p>
                  <p className="mt-0.5 text-sm font-bold tabular-nums text-[#ECFDF5]">
                    {stats.workingDays}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-300">Attended</p>
                  <p className="mt-0.5 text-sm font-bold tabular-nums text-emerald-400">
                    {stats.attendedDays}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-300">Leaves</p>
                  <p className="mt-0.5 text-sm font-bold tabular-nums text-red-400">
                    {stats.leaveDays}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Guide */}
          <section className="lockin-glass rounded-3xl p-6">
            <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
              Status Guide
            </h2>
            <div className="mt-4 divide-y divide-emerald-400/15">
              {ruleRows.map((row) => {
                const isCurrent = row.status === stats.status;
                return (
                  <div
                    key={row.status}
                    className={`py-3 ${isCurrent ? "opacity-100" : "opacity-75"}`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold uppercase" style={{ color: row.color }}>
                        {row.status} {isCurrent ? "· Current" : ""}
                      </span>
                      <span className="tabular-nums text-[#ECFDF5]">{row.rule}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{row.note}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>

        {/* Right Output */}
        <div className="space-y-6 lg:col-span-8">
          {/* Main Percentage Banner */}
          <section
            className={`lockin-glass rounded-3xl p-6 sm:p-8 ${statusMeta.borderTint} ${statusMeta.surfaceTint}`}
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-7">
                <div className="flex items-center gap-2.5">
                  <StatusIcon status={stats.status} />
                  <span
                    className="font-mono text-xs font-bold tracking-widest uppercase"
                    style={{ color: statusMeta.accentHex }}
                  >
                    Standing: {statusMeta.label}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-4">
                  <span className="font-mono text-5xl font-bold tabular-nums text-[#ECFDF5] sm:text-6xl">
                    {stats.attendancePercentage.toFixed(2)}%
                  </span>
                  <span className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                    {statusMeta.title}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                  {statusMeta.description}
                </p>
              </div>

              <div className="border-t border-emerald-400/15 pt-5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                {stats.attendancePercentage >= thresholds.normal ? (
                  <>
                    <p className="font-mono text-xs tracking-wider text-emerald-400 uppercase">
                      Safe Leaves Available
                    </p>
                    <p className="mt-1.5 font-mono text-4xl font-bold tabular-nums text-[#ECFDF5]">
                      +{stats.safeLeavesForNormal}{" "}
                      <span className="text-base font-normal text-slate-300">days</span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      You can take up to{" "}
                      <strong className="text-[#ECFDF5]">
                        {stats.safeLeavesForNormal} more leave
                        {stats.safeLeavesForNormal === 1 ? "" : "s"}
                      </strong>{" "}
                      while staying safely above the {thresholds.normal}% requirement.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-mono text-xs tracking-wider text-orange-300 uppercase">
                      Recovery Needed ({thresholds.normal}%)
                    </p>
                    <p className="mt-1.5 font-mono text-4xl font-bold tabular-nums text-[#ECFDF5]">
                      {stats.impossibleRecoveryToNormal
                        ? "N/A"
                        : stats.recoveryDaysForNormal}{" "}
                      {!stats.impossibleRecoveryToNormal && (
                        <span className="text-base font-normal text-slate-300">days</span>
                      )}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {stats.impossibleRecoveryToNormal ? (
                        <>A 100% target cannot be recovered after taking leave days.</>
                      ) : (
                        <>
                          Attend{" "}
                          <strong className="text-[#ECFDF5]">
                            {stats.recoveryDaysForNormal} straight days
                          </strong>{" "}
                          without leave to return to the {thresholds.normal}% normal target.
                        </>
                      )}
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Clean Deterministic Milestone Breakdown (No AI Insights) */}
          <section className="lockin-glass rounded-3xl p-6 sm:p-8">
            <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              Attendance Milestones &amp; Targets
            </p>
            <h2 className="mt-1 font-display-block text-2xl font-bold text-[#ECFDF5]">
              Next Target Breakdown
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="lockin-glass-subtle rounded-2xl p-4">
                <p className="font-mono text-xs text-slate-300">
                  Normal Goal ({thresholds.normal}%)
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-400">
                  {stats.attendancePercentage >= thresholds.normal
                    ? "Cleared"
                    : `${stats.recoveryDaysForNormal}d needed`}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {stats.attendancePercentage >= thresholds.normal
                    ? `Safe margin: ${stats.safeLeavesForNormal} leave${
                        stats.safeLeavesForNormal === 1 ? "" : "s"
                      }`
                    : "Consecutive days to recover"}
                </p>
              </div>

              <div className="lockin-glass-subtle rounded-2xl p-4">
                <p className="font-mono text-xs text-slate-300">
                  Best Tier ({thresholds.best}%)
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-sky-400">
                  {stats.daysToReachBest === 0
                    ? "Cleared"
                    : `+${stats.daysToReachBest} days`}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {stats.daysToReachBest === 0
                    ? "Currently at or above Best tier"
                    : "Straight present days to reach Best"}
                </p>
              </div>

              <div className="lockin-glass-subtle rounded-2xl p-4">
                <p className="font-mono text-xs text-slate-300">
                  No Worries ({thresholds.noWorries}%)
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-300">
                  {stats.daysToReachNoWorries === 0
                    ? "Cleared"
                    : `+${stats.daysToReachNoWorries} days`}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {stats.daysToReachNoWorries === 0
                    ? "Maximum buffer achieved"
                    : "Straight present days for max buffer"}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Simulator Section */}
      <section className="lockin-glass mt-10 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-400/15 pb-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              Interactive What-If Test
            </p>
            <h2 className="mt-1 font-display-block text-3xl font-bold text-[#ECFDF5] sm:text-4xl">
              Simulator: What If You Take More Leaves?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Drag the sliders to preview your attendance percentage before taking leave days.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPlannedDays(10);
              setPlannedLeaves(2);
              setAppliedBanner(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-slate-300 transition-colors hover:border-emerald-400 hover:text-[#ECFDF5]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Simulator</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#ECFDF5]">Upcoming Days</span>
                <span className="font-mono font-bold text-emerald-300">
                  +{plannedDays} days
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={plannedDays}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setPlannedDays(d);
                  setPlannedLeaves((p) => Math.min(d, p));
                  setAppliedBanner(null);
                }}
                className="mt-2 w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#ECFDF5]">Planned Leaves in that period</span>
                <span className="font-mono font-bold text-red-300">
                  {clampedPlannedLeaves} leaves
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={plannedDays}
                value={clampedPlannedLeaves}
                onChange={(e) => {
                  setPlannedLeaves(Number(e.target.value));
                  setAppliedBanner(null);
                }}
                className="mt-2 w-full accent-red-400"
              />
            </div>
          </div>

          <div
            className={`lockin-glass-subtle rounded-3xl p-6 lg:col-span-6 border ${simStatusMeta.borderTint} ${simStatusMeta.surfaceTint}`}
          >
            <div className="flex items-baseline justify-between border-b border-emerald-400/15 pb-3">
              <span className="font-mono text-xs text-slate-300 uppercase">
                Simulated Result
              </span>
              <span
                className="font-mono text-xs font-bold tabular-nums"
                style={{ color: simDelta >= 0 ? "#10B981" : "#F97316" }}
              >
                {simDelta >= 0 ? `+${simDelta.toFixed(1)}%` : `${simDelta.toFixed(1)}%`}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-mono text-4xl font-bold tabular-nums text-[#ECFDF5]">
                {simStats.attendancePercentage.toFixed(1)}%
              </span>
              <span
                className="font-mono text-xs font-bold uppercase"
                style={{ color: simStatusMeta.accentHex }}
              >
                {simStatusMeta.label}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-200">{simVerdict}</p>

            <button
              type="button"
              onClick={() => {
                onUpdateWorkingDays(simTotalDays);
                onUpdateLeaveDays(stats.leaveDays + clampedPlannedLeaves);
                setAppliedBanner(
                  `Applied! Now at ${simStats.attendancePercentage.toFixed(1)}%.`
                );
              }}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase transition-colors hover:bg-emerald-400"
            >
              <span>Apply to My Attendance</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {appliedBanner && (
              <p className="mt-3 text-center font-mono text-xs text-emerald-300">
                {appliedBanner}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};
