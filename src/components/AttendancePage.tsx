import React, { useEffect, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  AttendanceComputation,
  AttendanceStatus,
  AttendanceThresholds,
  classifyAttendanceStatus,
  computeAttendanceStats,
  getStatusMeta,
} from "../utils/attendance";
import {
  DayOfWeek,
  SubjectCourse,
  WEEKDAYS,
  addDaysLocalYyyyMmDd,
  computeSubjectStats,
  getDayOfWeekLabel,
  simulateDateRangeBunk,
  toLocalYyyyMmDd,
} from "../utils/campus";

interface AttendancePageProps {
  workingDays: number;
  leaveDays: number;
  thresholds: AttendanceThresholds;
  stats: AttendanceComputation;
  onUpdateWorkingDays: (val: number) => void;
  onUpdateLeaveDays: (val: number) => void;
  onUpdateAttendedDays: (val: number) => void;
  subjects: SubjectCourse[];
  onAddSubject: (sub: Omit<SubjectCourse, "id">) => void;
  onUpdateSubject: (id: string, patch: Partial<SubjectCourse>) => void;
  onDeleteSubject: (id: string) => void;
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
  subjects,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
}) => {
  const [activeTab, setActiveTab] = useState<"overall" | "subjects" | "bunk">("overall");
  const [inputMode, setInputMode] = useState<"leave" | "attended">("leave");
  const [workingDaysDraft, setWorkingDaysDraft] = useState<string>(String(workingDays));

  useEffect(() => {
    setWorkingDaysDraft(String(workingDays));
  }, [workingDays]);

  // Overall Simulator state
  const [plannedDays, setPlannedDays] = useState<number>(10);
  const [plannedLeaves, setPlannedLeaves] = useState<number>(2);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  // Check-In Day selector & cancelled tracking
  const todayDay = getDayOfWeekLabel(new Date()) ?? "Mon";
  const [checkInDay, setCheckInDay] = useState<DayOfWeek>(todayDay);
  const [checkInStatus, setCheckInStatus] = useState<
    Record<string, "attended" | "bunked" | "cancelled">
  >({});

  // Add Subject Form state
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newConducted, setNewConducted] = useState(20);
  const [newAttended, setNewAttended] = useState(16);
  const [newTarget, setNewTarget] = useState(75);
  const [newDays, setNewDays] = useState<DayOfWeek[]>(["Mon", "Wed", "Fri"]);

  // Long-Weekend / Mass-Bunk Planner state (local dates)
  const todayStr = toLocalYyyyMmDd();
  const plus3Str = addDaysLocalYyyyMmDd(3);
  const [bunkStartDate, setBunkStartDate] = useState(todayStr);
  const [bunkEndDate, setBunkEndDate] = useState(plus3Str);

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

  const todaysClasses = subjects.filter((s) => s.scheduleDays.includes(checkInDay));
  const bunkImpactRows = simulateDateRangeBunk(subjects, bunkStartDate, bunkEndDate);

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const safeConducted = Math.max(1, Math.floor(newConducted));
    const safeAttended = Math.min(safeConducted, Math.max(0, Math.floor(newAttended)));
    onAddSubject({
      name: newName.trim(),
      code: newCode.trim().toUpperCase() || "COURSE",
      conducted: safeConducted,
      attended: safeAttended,
      targetPct: Math.min(99, Math.max(50, Math.round(newTarget))),
      scheduleDays: newDays.length > 0 ? newDays : ["Mon"],
    });
    setNewName("");
    setNewCode("");
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* Header */}
      <header className="border-b border-emerald-400/15 pb-6">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          Attendance Calculator, Courses &amp; Bunk Planner
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h1 className="font-display-block text-4xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-5xl">
            Check Your Attendance
          </h1>

          {/* Mode Tabs */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 p-1.5"
            role="tablist"
            aria-label="Attendance views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "overall"}
              onClick={() => setActiveTab("overall")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                activeTab === "overall"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              Overall ({stats.attendancePercentage.toFixed(1)}%)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "subjects"}
              onClick={() => setActiveTab("subjects")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                activeTab === "subjects"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              By Subject &amp; Check-In ({subjects.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "bunk"}
              onClick={() => setActiveTab("bunk")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                activeTab === "bunk"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              Trip &amp; Bunk Planner
            </button>
          </div>
        </div>
      </header>

      {activeTab === "subjects" && (
        <div key="tab-subjects" className="lockin-enter mt-8 space-y-8">
          {/* Today's Classes Quick Check-In */}
          <section className="lockin-glass rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-emerald-400/15 pb-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  1-Tap Daily Timetable
                </p>
                <h2 className="mt-1 font-display-block text-2xl font-bold text-[#ECFDF5] sm:text-3xl">
                  Daily Class Check-In
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 p-1">
                {WEEKDAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setCheckInDay(day)}
                    className={`rounded-xl px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                      checkInDay === day
                        ? "bg-emerald-500 font-bold text-[#050A0C]"
                        : "text-slate-300 hover:text-[#ECFDF5]"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {todaysClasses.length === 0 ? (
              <p className="mt-5 font-mono text-xs text-slate-300">
                No classes on {checkInDay} — enjoy the free day, or pick another day above.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {todaysClasses.map((course) => {
                  const key = `${checkInDay}-${course.id}`;
                  const marked = checkInStatus[key];
                  const pct =
                    course.conducted > 0
                      ? (course.attended / course.conducted) * 100
                      : 100;
                  return (
                    <div
                      key={course.id}
                      className="lockin-glass-subtle flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-mono text-xs text-emerald-300">
                          {course.code} · {pct.toFixed(1)}% (Target {course.targetPct}%)
                        </p>
                        <p className="mt-0.5 text-base font-semibold text-[#ECFDF5]">
                          {course.name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateSubject(course.id, {
                              conducted: course.conducted + 1,
                              attended: course.attended + 1,
                            });
                            setCheckInStatus((prev) => ({ ...prev, [key]: "attended" }));
                          }}
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            marked === "attended"
                              ? "border-emerald-400 bg-emerald-500 text-[#050A0C]"
                              : "border-emerald-400/35 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-500 hover:text-[#050A0C]"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Attended</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateSubject(course.id, {
                              conducted: course.conducted + 1,
                            });
                            setCheckInStatus((prev) => ({ ...prev, [key]: "bunked" }));
                          }}
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            marked === "bunked"
                              ? "border-red-400 bg-red-500 text-[#050A0C]"
                              : "border-red-400/35 bg-red-950/35 text-red-300 hover:bg-red-500 hover:text-[#050A0C]"
                          }`}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Bunked</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckInStatus((prev) => ({ ...prev, [key]: "cancelled" }))
                          }
                          className={`rounded-xl border px-3 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                            marked === "cancelled"
                              ? "border-slate-300 bg-slate-300 font-bold text-[#050A0C]"
                              : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:text-[#ECFDF5]"
                          }`}
                        >
                          Cancelled
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Add Subject Form */}
            <section className="lockin-glass rounded-3xl p-6 lg:col-span-4">
              <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                Add Subject Course
              </h2>
              <form onSubmit={handleCreateSubject} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="sub-name" className="block text-xs text-slate-300">
                    Subject Name
                  </label>
                  <input
                    id="sub-name"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Engineering Physics"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sub-code" className="block text-xs text-slate-300">
                      Course Code
                    </label>
                    <input
                      id="sub-code"
                      type="text"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      placeholder="PH101"
                      className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sub-target" className="block text-xs text-slate-300">
                      Target %
                    </label>
                    <input
                      id="sub-target"
                      type="number"
                      min={50}
                      max={99}
                      value={newTarget}
                      onChange={(e) => setNewTarget(Number(e.target.value) || 75)}
                      className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sub-cond" className="block text-xs text-slate-300">
                      Classes Held
                    </label>
                    <input
                      id="sub-cond"
                      type="number"
                      min={1}
                      value={newConducted}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setNewConducted(val);
                        setNewAttended((p) => Math.min(val, p));
                      }}
                      className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sub-att" className="block text-xs text-slate-300">
                      Attended
                    </label>
                    <input
                      id="sub-att"
                      type="number"
                      min={0}
                      max={newConducted}
                      value={newAttended}
                      onChange={(e) =>
                        setNewAttended(
                          Math.min(newConducted, Math.max(0, Number(e.target.value) || 0))
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <span className="block text-xs text-slate-300">Class Schedule Days</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {WEEKDAYS.map((day) => {
                      const active = newDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setNewDays((prev) =>
                              prev.includes(day)
                                ? prev.filter((d) => d !== day)
                                : [...prev, day]
                            )
                          }
                          className={`lockin-press rounded-xl border px-2.5 py-1 font-mono text-xs ${
                            active
                              ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                              : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="submit"
                  className="lockin-press inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Course</span>
                </button>
              </form>
            </section>

            {/* Per-Subject Cards */}
            <section className="space-y-4 lg:col-span-8">
              {subjects.length === 0 ? (
                <div className="lockin-glass rounded-3xl p-8 text-center font-mono text-sm text-slate-300">
                  No subjects added yet. Create your first course on the left.
                </div>
              ) : (
                subjects.map((sub) => {
                  const subStats = computeSubjectStats(sub);
                  const subMeta = getStatusMeta(subStats.status);
                  return (
                    <div
                      key={sub.id}
                      className={`lockin-glass rounded-3xl p-6 ${subMeta.borderTint}`}
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <p className="font-mono text-xs text-slate-300">
                            {sub.code} · {sub.scheduleDays.join(" / ")} · Target{" "}
                            {sub.targetPct}%
                          </p>
                          <h3 className="mt-1 font-display-block text-2xl font-bold text-[#ECFDF5]">
                            {sub.name}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-mono text-3xl font-bold tabular-nums text-[#ECFDF5]">
                              {subStats.attendancePercentage.toFixed(1)}%
                            </p>
                            <p
                              className="font-mono text-xs font-bold uppercase"
                              style={{ color: subMeta.accentHex }}
                            >
                              {subStats.status}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete ${sub.name}`}
                            onClick={() => onDeleteSubject(sub.id)}
                            className="rounded-xl border border-emerald-400/20 p-2 text-slate-400 transition-colors hover:border-red-400 hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-emerald-400/15 pt-4">
                        <p className="font-mono text-xs text-slate-300">
                          {sub.attended} / {sub.conducted} classes ·{" "}
                          {subStats.attendancePercentage >= sub.targetPct ? (
                            <span className="text-emerald-300">
                              +{subStats.safeLeavesForNormal} safe bunk
                              {subStats.safeLeavesForNormal === 1 ? "" : "s"}
                            </span>
                          ) : (
                            <span className="text-orange-300">
                              Need {subStats.recoveryDaysForNormal} straight present
                            </span>
                          )}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubject(sub.id, {
                                conducted: sub.conducted + 1,
                                attended: sub.attended + 1,
                              })
                            }
                            className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-[#050A0C] whitespace-nowrap shrink-0"
                          >
                            +1 Present
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSubject(sub.id, {
                                conducted: sub.conducted + 1,
                              })
                            }
                            className="rounded-xl border border-red-400/40 bg-red-950/35 px-3 py-1.5 font-mono text-xs font-semibold text-red-300 hover:bg-red-500 hover:text-[#050A0C] whitespace-nowrap shrink-0"
                          >
                            +1 Leave
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === "bunk" && (
        <div key="tab-bunk" className="lockin-enter mt-8 space-y-6">
          <section className="lockin-glass rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-emerald-400/15 pb-5 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  Trip &amp; Holiday Impact
                </p>
                <h2 className="mt-1 font-display-block text-3xl font-bold text-[#ECFDF5]">
                  Trip &amp; Long-Weekend Planner
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Pick dates you plan to be away to see how each subject&apos;s percentage changes.
                </p>
              </div>
              <CalendarRange className="h-7 w-7 text-emerald-400 shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bunk-start" className="block text-xs text-slate-300">
                  Leave Start Date
                </label>
                <input
                  id="bunk-start"
                  type="date"
                  value={bunkStartDate}
                  onChange={(e) => setBunkStartDate(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-emerald-400/25 bg-[#050A0C]/85 px-4 py-2.5 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="bunk-end" className="block text-xs text-slate-300">
                  Leave End Date
                </label>
                <input
                  id="bunk-end"
                  type="date"
                  value={bunkEndDate}
                  onChange={(e) => setBunkEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-emerald-400/25 bg-[#050A0C]/85 px-4 py-2.5 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            {bunkImpactRows.length === 0 ? (
              <p className="mt-6 font-mono text-xs text-orange-300">
                Select a valid date range (end date on or after start date) and add at least one subject.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-emerald-400/20 text-slate-300 uppercase">
                      <th className="py-3 pr-4">Subject</th>
                      <th className="py-3 pr-4 text-right">Missed Classes</th>
                      <th className="py-3 pr-4 text-right">Current</th>
                      <th className="py-3 pr-4 text-right">After Trip</th>
                      <th className="py-3 text-right">Status vs Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-400/10">
                    {bunkImpactRows.map((row) => (
                      <tr key={row.subject.id}>
                        <td className="py-3.5 pr-4 font-sans text-sm font-medium text-[#ECFDF5]">
                          {row.subject.name}{" "}
                          <span className="font-mono text-xs text-slate-400">
                            ({row.subject.targetPct}%)
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-right tabular-nums text-slate-200">
                          {row.missedClasses}
                        </td>
                        <td className="py-3.5 pr-4 text-right tabular-nums text-slate-200">
                          {row.currentPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 pr-4 text-right font-bold tabular-nums text-[#ECFDF5]">
                          {row.projectedPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 text-right font-bold uppercase">
                          {row.staysSafe ? (
                            <span className="text-emerald-400">Safe</span>
                          ) : (
                            <span className="text-red-400">Below Target</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "overall" && (
        <div key="tab-overall" className="lockin-enter">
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
              Interactive What-If Check
            </p>
            <h2 className="mt-1 font-display-block text-3xl font-bold text-[#ECFDF5] sm:text-4xl">
              What-If Simulator: Can You Take Days Off?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Slide to test upcoming classes and days off before you skip.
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
        </div>
      )}
    </main>
  );
};
