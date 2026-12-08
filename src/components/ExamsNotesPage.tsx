import React, { useState } from "react";
import {
  BookMarked,
  CalendarClock,
  CheckCircle2,
  Copy,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Search,
  Timer,
  Trash2,
} from "lucide-react";
import {
  ExamCountdownItem,
  FormulaNoteItem,
  SubjectCourse,
  addDaysLocalYyyyMmDd,
  daysUntilDate,
  formatCountdownClock,
} from "../utils/campus";
import { SubjectCountdownState } from "./CountdownMiniBar";

interface ExamsNotesPageProps {
  exams: ExamCountdownItem[];
  notes: FormulaNoteItem[];
  subjects: SubjectCourse[];
  onAddExam: (item: Omit<ExamCountdownItem, "id">) => void;
  onDeleteExam: (id: string) => void;
  onAddNote: (item: Omit<FormulaNoteItem, "id" | "updatedAt">) => void;
  onTogglePinNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  subjectCountdown: SubjectCountdownState | null;
  onStartSubjectCountdown: (opts: {
    subject: string;
    examTitle?: string;
    examTargetHours?: number;
    durationSeconds: number;
  }) => void;
  onToggleSubjectCountdown: () => void;
  onResetSubjectCountdown: () => void;
  onUpdateSubjectCountdownDuration: (durationSeconds: number) => void;
}

export const ExamsNotesPage: React.FC<ExamsNotesPageProps> = ({
  exams,
  notes,
  subjects,
  onAddExam,
  onDeleteExam,
  onAddNote,
  onTogglePinNote,
  onDeleteNote,
  subjectCountdown,
  onStartSubjectCountdown,
  onToggleSubjectCountdown,
  onResetSubjectCountdown,
  onUpdateSubjectCountdownDuration,
}) => {
  const [tab, setTab] = useState<"exams" | "vault">("exams");

  // Default quick duration in minutes for click-to-start cards
  const [defaultMinutes, setDefaultMinutes] = useState<number>(45);
  const [customMinutes, setCustomMinutes] = useState<string>("30");

  // Exam form
  const [examTitle, setExamTitle] = useState("");
  const [examSubject, setExamSubject] = useState(subjects[0]?.name || "General");
  const [examDate, setExamDate] = useState(addDaysLocalYyyyMmDd(7));
  const [targetHours, setTargetHours] = useState(12);
  const [examNotes, setExamNotes] = useState("");

  // Vault form & search
  const [noteTitle, setNoteTitle] = useState("");
  const [noteSubject, setNoteSubject] = useState(subjects[0]?.name || "General");
  const [noteContent, setNoteContent] = useState("");
  const [noteQuery, setNoteQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAddExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examDate) return;
    onAddExam({
      title: examTitle.trim(),
      subject: examSubject.trim() || "General",
      examDate,
      targetStudyHours: Math.max(1, targetHours),
      notes: examNotes.trim(),
    });
    setExamTitle("");
    setExamNotes("");
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    onAddNote({
      title: noteTitle.trim(),
      subject: noteSubject.trim() || "General",
      content: noteContent.trim(),
      pinned: false,
    });
    setNoteTitle("");
    setNoteContent("");
  };

  const handleCopyNote = async (note: FormulaNoteItem) => {
    try {
      await navigator.clipboard.writeText(`${note.title}\n${note.content}`);
      setCopiedId(note.id);
      setTimeout(() => setCopiedId((prev) => (prev === note.id ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const triggerCardCountdown = (exam: ExamCountdownItem, customSec?: number) => {
    const durationSec = customSec ?? defaultMinutes * 60;
    onStartSubjectCountdown({
      subject: exam.subject,
      examTitle: exam.title,
      examTargetHours: exam.targetStudyHours,
      durationSeconds: durationSec,
    });
  };

  const sortedExams = [...exams].sort((a, b) => a.examDate.localeCompare(b.examDate));

  const filteredNotes = [...notes]
    .filter((n) => {
      const q = noteQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const countdownProgressPct =
    subjectCountdown && subjectCountdown.durationSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((subjectCountdown.durationSeconds - subjectCountdown.remainingSeconds) /
              subjectCountdown.durationSeconds) *
              100
          )
        )
      : 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="border-b border-emerald-400/15 pb-6">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          Exams, Deadlines &amp; Quick Notes
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display-block text-4xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-5xl">
              Exams &amp; Study Notes
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Click any subject name on an exam card to launch a live study countdown right away.
            </p>
          </div>
          <div
            className="inline-flex items-center gap-1 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 p-1.5"
            role="tablist"
            aria-label="Exams and Study Notes sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "exams"}
              onClick={() => setTab("exams")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                tab === "exams"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              Exam Countdowns ({exams.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "vault"}
              onClick={() => setTab("vault")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                tab === "vault"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              Quick Notes &amp; Formulas ({notes.length})
            </button>
          </div>
        </div>
      </header>

      {tab === "exams" ? (
        <div key="exams-tab" className="lockin-enter mt-8 space-y-6">
          {/* Active Subject Study Countdown Bar / Panel */}
          <section className="lockin-glass rounded-3xl p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 uppercase">
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {subjectCountdown
                      ? subjectCountdown.isRunning
                        ? "Live Subject Countdown"
                        : subjectCountdown.completed
                          ? "Session Complete"
                          : "Countdown Paused"
                      : "Quick Study Countdown"}
                  </span>
                </div>

                {subjectCountdown ? (
                  <>
                    <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5] sm:text-3xl">
                      {subjectCountdown.subject}
                      {subjectCountdown.examTitle && (
                        <span className="ml-2 text-base font-normal text-slate-300">
                          · {subjectCountdown.examTitle}
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-slate-300">
                      {subjectCountdown.completed
                        ? "Great work — this session was added to your Study Timeline."
                        : "Stays running while you switch tabs. Adjust length anytime below."}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                      Pick a duration, then tap any subject below
                    </h2>
                    <p className="text-sm text-slate-300">
                      Clicking a subject name (or &ldquo;Start Timer&rdquo;) starts your
                      study clock immediately.
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                {subjectCountdown && (
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-mono text-4xl font-bold tracking-wider tabular-nums text-[#ECFDF5] sm:text-5xl">
                      {formatCountdownClock(subjectCountdown.remainingSeconds)}
                    </span>
                    <div className="flex items-center gap-2">
                      {!subjectCountdown.completed && (
                        <button
                          type="button"
                          onClick={onToggleSubjectCountdown}
                          className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-5 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                        >
                          {subjectCountdown.isRunning ? (
                            <>
                              <Pause className="h-4 w-4" aria-hidden="true" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4" aria-hidden="true" />
                              <span>{subjectCountdown.hasStarted ? "Resume" : "Start"}</span>
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onResetSubjectCountdown}
                        className="lockin-press inline-flex items-center gap-1.5 rounded-2xl border border-emerald-400/25 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-slate-200 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Preset + Custom Duration Picker */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: "25m", mins: 25 },
                    { label: "45m", mins: 45 },
                    { label: "1h", mins: 60 },
                    { label: "2h", mins: 120 },
                  ].map((preset) => {
                    const isSelected = subjectCountdown
                      ? subjectCountdown.durationSeconds === preset.mins * 60
                      : defaultMinutes === preset.mins;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setDefaultMinutes(preset.mins);
                          if (subjectCountdown) {
                            onUpdateSubjectCountdownDuration(preset.mins * 60);
                          }
                        }}
                        className={`lockin-press rounded-xl border px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 ${
                          isSelected
                            ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                            : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:border-emerald-400/50 hover:text-[#ECFDF5]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}

                  {subjectCountdown?.examTargetHours && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSubjectCountdownDuration(
                          subjectCountdown.examTargetHours! * 3600
                        )
                      }
                      className={`lockin-press rounded-xl border px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 ${
                        subjectCountdown.durationSeconds ===
                        subjectCountdown.examTargetHours * 3600
                          ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                          : "border-emerald-400/20 bg-[#050A0C]/80 text-emerald-300 hover:border-emerald-400"
                      }`}
                    >
                      Goal ({subjectCountdown.examTargetHours}h)
                    </button>
                  )}

                  <div className="flex items-center gap-1 rounded-xl border border-emerald-400/20 bg-[#050A0C]/80 px-2 py-1">
                    <input
                      type="number"
                      min={1}
                      max={600}
                      aria-label="Custom minutes"
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                      className="w-12 bg-transparent text-center font-mono text-xs text-[#ECFDF5] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const m = Math.max(
                          1,
                          Math.min(600, parseInt(customMinutes, 10) || 25)
                        );
                        setDefaultMinutes(m);
                        if (subjectCountdown) {
                          onUpdateSubjectCountdownDuration(m * 60);
                        }
                      }}
                      className="rounded-lg bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-[#050A0C]"
                    >
                      Set min
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {subjectCountdown && (
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/80">
                <div
                  className="h-full w-full origin-left bg-emerald-400 transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${countdownProgressPct / 100})` }}
                />
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="lockin-glass rounded-3xl p-6 lg:col-span-4">
              <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 uppercase">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                <span>Add Exam or Submission</span>
              </div>
              <form onSubmit={handleAddExamSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="exam-title" className="block text-xs text-slate-300">
                    Exam or Assignment Name
                  </label>
                  <input
                    id="exam-title"
                    type="text"
                    required
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="e.g., Engineering Chemistry Midterm"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="exam-subj" className="block text-xs text-slate-300">
                    Subject Name (clickable on card)
                  </label>
                  <input
                    id="exam-subj"
                    type="text"
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    placeholder="e.g., Engineering Physics"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="exam-date" className="block text-xs text-slate-300">
                      Exam Date
                    </label>
                    <input
                      id="exam-date"
                      type="date"
                      required
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="exam-hrs" className="block text-xs text-slate-300">
                      Study Goal (hrs)
                    </label>
                    <input
                      id="exam-hrs"
                      type="number"
                      min={1}
                      max={200}
                      value={targetHours}
                      onChange={(e) => setTargetHours(Math.max(1, Number(e.target.value) || 1))}
                      className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="exam-notes" className="block text-xs text-slate-300">
                    Topics to Cover
                  </label>
                  <textarea
                    id="exam-notes"
                    rows={3}
                    value={examNotes}
                    onChange={(e) => setExamNotes(e.target.value)}
                    placeholder="Chapters, lab modules, or reminders"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="lockin-press inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Save Exam</span>
                </button>
              </form>
            </section>

            <section className="space-y-4 lg:col-span-8">
              {sortedExams.length === 0 ? (
                <div className="lockin-glass rounded-3xl p-8 text-center font-mono text-sm text-slate-300">
                  No exams or deadlines saved yet. Add your next test or submission on the left!
                </div>
              ) : (
                sortedExams.map((exam) => {
                  const daysLeft = daysUntilDate(exam.examDate);
                  const dailyTarget =
                    daysLeft > 0
                      ? (exam.targetStudyHours / daysLeft).toFixed(1)
                      : exam.targetStudyHours.toFixed(1);
                  const urgencyColor =
                    daysLeft < 0
                      ? "text-red-400"
                      : daysLeft <= 2
                        ? "text-orange-400"
                        : daysLeft <= 5
                          ? "text-sky-400"
                          : "text-emerald-400";
                  const borderColor =
                    daysLeft < 0
                      ? "border-red-500/45"
                      : daysLeft <= 2
                        ? "border-orange-400/45"
                        : "border-emerald-400/25";

                  const isThisActive =
                    subjectCountdown?.subject === exam.subject &&
                    subjectCountdown?.examTitle === exam.title;

                  return (
                    <article
                      key={exam.id}
                      className={`lockin-glass rounded-3xl p-6 transition-all duration-150 hover:border-emerald-400/50 ${
                        isThisActive ? "border-emerald-400/70" : borderColor
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-300">
                            <button
                              type="button"
                              onClick={() => triggerCardCountdown(exam)}
                              title={`Click to start a ${defaultMinutes}-minute study timer for ${exam.subject}`}
                              className="lockin-press inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-300 hover:border-emerald-400 hover:bg-emerald-500 hover:text-[#050A0C]"
                            >
                              <Play className="h-3 w-3" aria-hidden="true" />
                              <span>{exam.subject}</span>
                            </button>
                            <span aria-hidden="true">·</span>
                            <span>{exam.examDate}</span>
                          </div>
                          <h3 className="mt-2 font-display-block text-2xl font-bold text-[#ECFDF5]">
                            {exam.title}
                          </h3>
                          {exam.notes && (
                            <p className="mt-2 text-sm text-slate-300">{exam.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <p
                              className={`font-mono text-2xl font-bold tabular-nums ${urgencyColor}`}
                            >
                              {daysLeft < 0
                                ? `${Math.abs(daysLeft)}d past`
                                : daysLeft === 0
                                  ? "Today!"
                                  : `${daysLeft}d left`}
                            </p>
                            <p className="font-mono text-xs text-slate-300 tabular-nums">
                              Aim for {dailyTarget}h/day ({exam.targetStudyHours}h goal)
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Delete ${exam.title}`}
                            onClick={() => onDeleteExam(exam.id)}
                            className="lockin-press rounded-xl border border-emerald-400/20 p-2 text-slate-400 hover:border-red-400 hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-400/15 pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isThisActive) {
                                onToggleSubjectCountdown();
                              } else {
                                triggerCardCountdown(exam);
                              }
                            }}
                            className="lockin-press inline-flex items-center gap-1.5 rounded-xl border border-emerald-400 bg-emerald-500 px-3.5 py-2 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                          >
                            {isThisActive && subjectCountdown?.isRunning ? (
                              <>
                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Pause Countdown</span>
                              </>
                            ) : isThisActive ? (
                              <>
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Resume Countdown</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Start Countdown ({defaultMinutes}m)</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              triggerCardCountdown(exam, exam.targetStudyHours * 3600)
                            }
                            className="lockin-press rounded-xl border border-emerald-400/30 bg-[#050A0C]/80 px-3 py-2 font-mono text-xs text-emerald-300 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
                          >
                            Use {exam.targetStudyHours}h Goal
                          </button>
                        </div>

                        {isThisActive && (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-300 tabular-nums">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              Active: {formatCountdownClock(subjectCountdown!.remainingSeconds)}
                            </span>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </div>
        </div>
      ) : (
        <div key="vault-tab" className="lockin-enter mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="lockin-glass rounded-3xl p-6 lg:col-span-4">
            <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 uppercase">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
              <span>Save a Quick Note or Formula</span>
            </div>
            <form onSubmit={handleAddNoteSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="note-title" className="block text-xs text-slate-300">
                  Note Title
                </label>
                <input
                  id="note-title"
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g., KVL & KCL Circuit Laws"
                  className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="note-subj" className="block text-xs text-slate-300">
                  Subject
                </label>
                <input
                  id="note-subj"
                  type="text"
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  placeholder="Subject"
                  className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="note-body" className="block text-xs text-slate-300">
                  Formulas, Office Hours, or Reminders
                </label>
                <textarea
                  id="note-body"
                  rows={5}
                  required
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write equations, room numbers, or key revision points..."
                  className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 font-mono text-xs text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="lockin-press inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Save Note</span>
              </button>
            </form>
          </section>

          <section className="space-y-4 lg:col-span-8">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={noteQuery}
                onChange={(e) => setNoteQuery(e.target.value)}
                placeholder="Search formulas, subjects, or keywords..."
                className="w-full rounded-2xl border border-emerald-400/25 bg-[#050A0C]/85 py-3 pr-4 pl-11 text-sm text-[#ECFDF5] placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            {filteredNotes.length === 0 ? (
              <div className="lockin-glass rounded-3xl p-8 text-center font-mono text-sm text-slate-300">
                No notes matched that search. Save a formula or quick note on the left!
              </div>
            ) : (
              filteredNotes.map((note) => (
                <article
                  key={note.id}
                  className={`lockin-glass rounded-3xl p-6 transition-all duration-150 hover:border-emerald-400/45 ${
                    note.pinned ? "border-emerald-400/50" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-emerald-300">
                        {note.subject}
                        {note.pinned ? " · Pinned" : ""}
                      </p>
                      <h3 className="mt-1 font-display-block text-2xl font-bold text-[#ECFDF5]">
                        {note.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label="Copy note"
                        onClick={() => handleCopyNote(note)}
                        className="lockin-press inline-flex items-center gap-1 rounded-xl border border-emerald-400/20 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 hover:border-emerald-400 hover:text-[#ECFDF5]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copiedId === note.id ? "Copied" : "Copy"}</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Pin note"
                        onClick={() => onTogglePinNote(note.id)}
                        className={`lockin-press rounded-xl border p-1.5 ${
                          note.pinned
                            ? "border-emerald-400 bg-emerald-500 text-[#050A0C]"
                            : "border-emerald-400/20 text-slate-300 hover:border-emerald-400"
                        }`}
                      >
                        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${note.title}`}
                        onClick={() => onDeleteNote(note.id)}
                        className="lockin-press rounded-xl border border-emerald-400/20 p-1.5 text-slate-400 hover:border-red-400 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-2xl border border-emerald-400/15 bg-[#050A0C]/75 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-200">
                    {note.content}
                  </pre>
                </article>
              ))
            )}
          </section>
        </div>
      )}
    </main>
  );
};
