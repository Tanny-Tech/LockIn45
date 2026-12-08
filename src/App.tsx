import { useCallback, useEffect, useRef, useState } from "react";
import { AppPage, Navbar } from "./components/Navbar";
import { OverviewPage } from "./components/OverviewPage";
import { AttendancePage } from "./components/AttendancePage";
import { ExtendedStudySessionRecord, PomodoroPage } from "./components/PomodoroPage";
import { ExamsNotesPage } from "./components/ExamsNotesPage";
import { QuizPage } from "./components/QuizPage";
import { OfflineIndicator } from "./components/PWAInstallButton";
import { CountdownMiniBar, SubjectCountdownState } from "./components/CountdownMiniBar";
import { DEFAULT_THRESHOLDS, computeAttendanceStats } from "./utils/attendance";
import {
  ExamCountdownItem,
  FormulaNoteItem,
  INITIAL_EXAMS,
  INITIAL_NOTES,
  INITIAL_SUBJECTS,
  SubjectCourse,
  isValidExamItem,
  isValidNoteItem,
  isValidSubjectCourse,
  toLocalYyyyMmDd,
} from "./utils/campus";
import {
  QuizQuestion,
  QuizSubjectProgress,
  STARTER_QUIZ_QUESTIONS,
  isValidQuizProgress,
  isValidQuizQuestion,
} from "./utils/quiz";

const BACKDROP_IMAGE_URL = "/src/assets/images/lockin_ambient_bg_1796669424756.jpg";

const STORAGE_KEYS = {
  attendance: "academora_attendance_v3",
  pomodoro: "academora_extended_sessions_v1",
  subjects: "lockin_subjects_v1",
  exams: "lockin_exams_v1",
  notes: "lockin_notes_v1",
  quizQuestions: "lockin_quiz_questions_v1",
  quizProgress: "lockin_quiz_progress_v1",
};

function isValidSessionRecord(item: unknown): item is ExtendedStudySessionRecord {
  if (!item || typeof item !== "object") return false;
  const s = item as ExtendedStudySessionRecord;
  return (
    typeof s.id === "string" &&
    typeof s.subject === "string" &&
    typeof s.totalPlannedHours === "number" &&
    Number.isFinite(s.totalPlannedHours) &&
    typeof s.breakDurationMinutes === "number" &&
    Number.isFinite(s.breakDurationMinutes) &&
    typeof s.startDateTime === "string" &&
    typeof s.endDateTime === "string"
  );
}

function createInitialSessions(): ExtendedStudySessionRecord[] {
  return [
    {
      id: "pom-1",
      subject: "Engineering Mathematics I",
      totalPlannedHours: 3,
      breakDurationMinutes: 15,
      startDateTime: "Dec 7, 2026, 6:00 AM",
      endDateTime: "Dec 7, 2026, 9:00 AM",
      completedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    },
    {
      id: "pom-2",
      subject: "Programming in C / Python",
      totalPlannedHours: 2,
      breakDurationMinutes: 10,
      startDateTime: "Dec 6, 2026, 7:00 PM",
      endDateTime: "Dec 6, 2026, 9:00 PM",
      completedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}

function loadJsonArray<T>(key: string, fallback: T[], guard: (item: unknown) => item is T): T[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter(guard);
      }
    }
  } catch {
    // ignore
  }
  return fallback;
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>("overview");

  // Overall Attendance State (persisted)
  const [workingDays, setWorkingDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.attendance);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.workingDays === "number" &&
          Number.isFinite(parsed.workingDays) &&
          parsed.workingDays >= 1
        ) {
          return Math.min(10000, Math.floor(parsed.workingDays));
        }
      }
    } catch {
      // ignore
    }
    return 60;
  });

  const [leaveDays, setLeaveDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.attendance);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.leaveDays === "number" &&
          Number.isFinite(parsed.leaveDays) &&
          parsed.leaveDays >= 0
        ) {
          const maxWorking =
            typeof parsed.workingDays === "number" &&
            Number.isFinite(parsed.workingDays) &&
            parsed.workingDays >= 1
              ? Math.min(10000, Math.floor(parsed.workingDays))
              : 60;
          return Math.min(maxWorking, Math.floor(parsed.leaveDays));
        }
      }
    } catch {
      // ignore
    }
    return 10;
  });

  // Focus Sessions
  const [pomodoroSessions, setPomodoroSessions] = useState<ExtendedStudySessionRecord[]>(
    () => loadJsonArray(STORAGE_KEYS.pomodoro, createInitialSessions(), isValidSessionRecord)
  );

  // Per-Subject Attendance
  const [subjects, setSubjects] = useState<SubjectCourse[]>(() =>
    loadJsonArray(STORAGE_KEYS.subjects, INITIAL_SUBJECTS, isValidSubjectCourse)
  );

  // Exams & Formula Vault
  const [exams, setExams] = useState<ExamCountdownItem[]>(() =>
    loadJsonArray(STORAGE_KEYS.exams, INITIAL_EXAMS, isValidExamItem)
  );

  const [notes, setNotes] = useState<FormulaNoteItem[]>(() =>
    loadJsonArray(STORAGE_KEYS.notes, INITIAL_NOTES, isValidNoteItem)
  );

  // Quiz Custom Questions & Saved Progress
  const [customQuizQuestions, setCustomQuizQuestions] = useState<QuizQuestion[]>(() =>
    loadJsonArray(STORAGE_KEYS.quizQuestions, [], isValidQuizQuestion)
  );

  const [quizProgress, setQuizProgress] = useState<QuizSubjectProgress[]>(() =>
    loadJsonArray(STORAGE_KEYS.quizProgress, [], isValidQuizProgress)
  );

  // Click-to-start Subject / Exam Countdown Timer state (accessible across all pages)
  const [subjectCountdown, setSubjectCountdown] =
    useState<SubjectCountdownState | null>(null);
  const countdownEndAtRef = useRef<number | null>(null);
  const countdownStartAtRef = useRef<Date | null>(null);
  const countdownLoggedRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.attendance,
        JSON.stringify({ workingDays, leaveDays })
      );
    } catch {
      // ignore
    }
  }, [workingDays, leaveDays]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.pomodoro, JSON.stringify(pomodoroSessions));
    } catch {
      // ignore
    }
  }, [pomodoroSessions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
    } catch {
      // ignore
    }
  }, [subjects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.exams, JSON.stringify(exams));
    } catch {
      // ignore
    }
  }, [exams]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.quizQuestions,
        JSON.stringify(customQuizQuestions)
      );
    } catch {
      // ignore
    }
  }, [customQuizQuestions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.quizProgress, JSON.stringify(quizProgress));
    } catch {
      // ignore
    }
  }, [quizProgress]);

  const thresholds = DEFAULT_THRESHOLDS;
  const attendanceStats = computeAttendanceStats(workingDays, leaveDays, thresholds);

  const handleUpdateWorkingDays = (nextWorking: number) => {
    const safeWorking = Math.min(10000, Math.max(1, Math.floor(nextWorking)));
    setWorkingDays(safeWorking);
    setLeaveDays((prev) => Math.min(safeWorking, Math.max(0, prev)));
  };

  const handleUpdateLeaveDays = (nextLeave: number) => {
    setLeaveDays(Math.min(workingDays, Math.max(0, Math.floor(nextLeave))));
  };

  const handleUpdateAttendedDays = (nextAttended: number) => {
    const clampedAttended = Math.min(workingDays, Math.max(0, Math.floor(nextAttended)));
    setLeaveDays(workingDays - clampedAttended);
  };

  const handleAddPomodoroSession = useCallback(
    (item: Omit<ExtendedStudySessionRecord, "id" | "completedAt">) => {
      const created: ExtendedStudySessionRecord = {
        id: `pom-${Date.now()}`,
        ...item,
        completedAt: new Date().toISOString(),
      };
      setPomodoroSessions((prev) => [created, ...prev]);
    },
    []
  );

  const handleClearPomodoroSessions = () => {
    setPomodoroSessions([]);
  };

  // Wall-clock tick for subject countdown
  useEffect(() => {
    if (!subjectCountdown?.isRunning) return;
    if (!countdownEndAtRef.current) {
      countdownEndAtRef.current =
        Date.now() + subjectCountdown.remainingSeconds * 1000;
    }

    const tick = () => {
      if (!countdownEndAtRef.current) return;
      const next = Math.max(0, Math.ceil((countdownEndAtRef.current - Date.now()) / 1000));
      if (next <= 0) {
        countdownEndAtRef.current = null;
        setSubjectCountdown((prev) =>
          prev
            ? { ...prev, remainingSeconds: 0, isRunning: false, completed: true }
            : null
        );
      } else {
        setSubjectCountdown((prev) =>
          prev && prev.remainingSeconds !== next
            ? { ...prev, remainingSeconds: next }
            : prev
        );
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [subjectCountdown?.isRunning, subjectCountdown?.remainingSeconds]);

  // Log completed subject countdown to study log once
  useEffect(() => {
    if (subjectCountdown?.completed && !countdownLoggedRef.current) {
      countdownLoggedRef.current = true;
      const end = new Date();
      const start =
        countdownStartAtRef.current ??
        new Date(end.getTime() - subjectCountdown.durationSeconds * 1000);
      const formatDt = (dt: Date) =>
        dt.toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });

      handleAddPomodoroSession({
        subject: subjectCountdown.subject,
        totalPlannedHours: Math.max(
          0.25,
          Number((subjectCountdown.durationSeconds / 3600).toFixed(2))
        ),
        breakDurationMinutes: 10,
        startDateTime: formatDt(start),
        endDateTime: formatDt(end),
      });
    }
  }, [subjectCountdown, handleAddPomodoroSession]);

  const handleStartSubjectCountdown = (opts: {
    subject: string;
    examTitle?: string;
    examTargetHours?: number;
    durationSeconds: number;
  }) => {
    const safeDur = Math.max(60, Math.round(opts.durationSeconds));
    countdownLoggedRef.current = false;
    countdownStartAtRef.current = new Date();
    countdownEndAtRef.current = Date.now() + safeDur * 1000;
    setSubjectCountdown({
      subject: opts.subject,
      examTitle: opts.examTitle,
      examTargetHours: opts.examTargetHours,
      durationSeconds: safeDur,
      remainingSeconds: safeDur,
      isRunning: true,
      hasStarted: true,
      completed: false,
    });
  };

  const handleToggleSubjectCountdown = () => {
    if (!subjectCountdown || subjectCountdown.completed) return;
    if (subjectCountdown.isRunning) {
      const rem = countdownEndAtRef.current
        ? Math.max(0, Math.ceil((countdownEndAtRef.current - Date.now()) / 1000))
        : subjectCountdown.remainingSeconds;
      countdownEndAtRef.current = null;
      setSubjectCountdown((prev) =>
        prev ? { ...prev, remainingSeconds: rem, isRunning: false } : null
      );
    } else {
      const rem =
        subjectCountdown.remainingSeconds > 0
          ? subjectCountdown.remainingSeconds
          : subjectCountdown.durationSeconds;
      if (subjectCountdown.remainingSeconds <= 0) {
        countdownLoggedRef.current = false;
      }
      if (!countdownStartAtRef.current) {
        countdownStartAtRef.current = new Date();
      }
      countdownEndAtRef.current = Date.now() + rem * 1000;
      setSubjectCountdown((prev) =>
        prev
          ? {
              ...prev,
              remainingSeconds: rem,
              isRunning: true,
              hasStarted: true,
              completed: false,
            }
          : null
      );
    }
  };

  const handleResetSubjectCountdown = () => {
    countdownEndAtRef.current = null;
    countdownStartAtRef.current = null;
    countdownLoggedRef.current = false;
    setSubjectCountdown((prev) =>
      prev
        ? {
            ...prev,
            remainingSeconds: prev.durationSeconds,
            isRunning: false,
            hasStarted: false,
            completed: false,
          }
        : null
    );
  };

  const handleUpdateSubjectCountdownDuration = (durationSeconds: number) => {
    const safeDur = Math.max(60, Math.round(durationSeconds));
    countdownEndAtRef.current = null;
    countdownStartAtRef.current = null;
    countdownLoggedRef.current = false;
    setSubjectCountdown((prev) =>
      prev
        ? {
            ...prev,
            durationSeconds: safeDur,
            remainingSeconds: safeDur,
            isRunning: false,
            hasStarted: false,
            completed: false,
          }
        : null
    );
  };

  const handleDismissSubjectCountdown = () => {
    countdownEndAtRef.current = null;
    countdownStartAtRef.current = null;
    countdownLoggedRef.current = false;
    setSubjectCountdown(null);
  };

  // Backup Export / Import
  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleRecordQuizProgress = useCallback(
    (subject: string, score: number, total: number) => {
      const nowIso = new Date().toISOString();
      setQuizProgress((prev) => {
        const existing = prev.find((item) => item.subject === subject);
        if (!existing) {
          return [
            {
              subject,
              attempts: 1,
              bestScore: score,
              bestTotal: total,
              lastScore: score,
              lastTotal: total,
              lastPracticedAt: nowIso,
            },
            ...prev,
          ];
        }
        const prevBestRatio =
          existing.bestTotal > 0 ? existing.bestScore / existing.bestTotal : 0;
        const currRatio = total > 0 ? score / total : 0;
        const beatBest =
          currRatio > prevBestRatio ||
          (currRatio === prevBestRatio && score >= existing.bestScore);
        return prev.map((item) =>
          item.subject === subject
            ? {
                ...item,
                attempts: item.attempts + 1,
                bestScore: beatBest ? score : item.bestScore,
                bestTotal: beatBest ? total : item.bestTotal,
                lastScore: score,
                lastTotal: total,
                lastPracticedAt: nowIso,
              }
            : item
        );
      });
    },
    []
  );

  const handleExportJson = () => {
    const payload = {
      app: "LOCKIN",
      exportedAt: new Date().toISOString(),
      attendance: { workingDays, leaveDays },
      subjects,
      pomodoroSessions,
      exams,
      notes,
      customQuizQuestions,
      quizProgress,
    };
    triggerDownload(
      `lockin-backup-${toLocalYyyyMmDd()}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
  };

  const handleExportCsv = () => {
    const lines = [
      "Category,Name,Metric 1,Metric 2,Metric 3",
      `Overall Attendance,Summary,Conducted:${workingDays},Attended:${
        workingDays - leaveDays
      },Percent:${attendanceStats.attendancePercentage.toFixed(2)}%`,
      ...subjects.map(
        (s) =>
          `Subject,"${s.name.replace(/"/g, '""')}",Conducted:${s.conducted},Attended:${
            s.attended
          },Percent:${((s.attended / Math.max(1, s.conducted)) * 100).toFixed(1)}%`
      ),
      ...pomodoroSessions.map(
        (p) =>
          `Study Session,"${p.subject.replace(/"/g, '""')}",Hours:${
            p.totalPlannedHours
          },Start:"${p.startDateTime}",End:"${p.endDateTime}"`
      ),
      ...quizProgress.map(
        (qp) =>
          `Quiz Progress,"${qp.subject.replace(/"/g, '""')}",Best:${qp.bestScore}/${
            qp.bestTotal
          },Attempts:${qp.attempts}`
      ),
    ];
    triggerDownload(
      `lockin-report-${toLocalYyyyMmDd()}.csv`,
      lines.join("\n"),
      "text/csv"
    );
  };

  const handleImportJson = (raw: string): { ok: boolean; message: string } => {
    try {
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") {
        return { ok: false, message: "That doesn't look like a valid LOCKIN backup file." };
      }
      if (
        data.attendance &&
        typeof data.attendance.workingDays === "number" &&
        Number.isFinite(data.attendance.workingDays) &&
        typeof data.attendance.leaveDays === "number" &&
        Number.isFinite(data.attendance.leaveDays)
      ) {
        const w = Math.min(10000, Math.max(1, Math.floor(data.attendance.workingDays)));
        const l = Math.min(w, Math.max(0, Math.floor(data.attendance.leaveDays)));
        setWorkingDays(w);
        setLeaveDays(l);
      }
      if (Array.isArray(data.subjects)) {
        setSubjects(data.subjects.filter(isValidSubjectCourse));
      }
      if (Array.isArray(data.pomodoroSessions)) {
        setPomodoroSessions(data.pomodoroSessions.filter(isValidSessionRecord));
      }
      if (Array.isArray(data.exams)) {
        setExams(data.exams.filter(isValidExamItem));
      }
      if (Array.isArray(data.notes)) {
        setNotes(data.notes.filter(isValidNoteItem));
      }
      if (Array.isArray(data.customQuizQuestions)) {
        setCustomQuizQuestions(data.customQuizQuestions.filter(isValidQuizQuestion));
      }
      if (Array.isArray(data.quizProgress)) {
        setQuizProgress(data.quizProgress.filter(isValidQuizProgress));
      }
      return { ok: true, message: "Welcome back! Your data has been restored." };
    } catch {
      return { ok: false, message: "Could not read that JSON file. Please check the file and try again." };
    }
  };

  const handleNavigate = (page: AppPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="relative flex min-h-screen flex-col md:flex-row text-[#ECFDF5]">
      {/* Atmospheric Sanctuary Background Image + Scrim */}
      <div className="pointer-events-none fixed inset-0 -z-20 bg-[#050A0C]">
        <img
          src={BACKDROP_IMAGE_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-[#050A0C]/70 via-[#061115]/78 to-[#04080A]/92"
      />

      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1">
        {activePage === "overview" && (
          <div key="page-overview" className="lockin-enter">
            <OverviewPage
              onNavigate={handleNavigate}
              attendanceStats={attendanceStats}
              sessionsCount={pomodoroSessions.length}
              subjectsCount={subjects.length}
              examsCount={exams.length}
              quizQuestionsCount={STARTER_QUIZ_QUESTIONS.length + customQuizQuestions.length}
              quizAttemptsCount={quizProgress.reduce((sum, p) => sum + p.attempts, 0)}
              onExportJson={handleExportJson}
              onExportCsv={handleExportCsv}
              onImportJson={handleImportJson}
            />
          </div>
        )}

        {activePage === "attendance" && (
          <div key="page-attendance" className="lockin-enter">
            <AttendancePage
              workingDays={workingDays}
              leaveDays={leaveDays}
              thresholds={thresholds}
              stats={attendanceStats}
              onUpdateWorkingDays={handleUpdateWorkingDays}
              onUpdateLeaveDays={handleUpdateLeaveDays}
              onUpdateAttendedDays={handleUpdateAttendedDays}
              subjects={subjects}
              onAddSubject={(sub) =>
                setSubjects((prev) => [{ id: `sub-${Date.now()}`, ...sub }, ...prev])
              }
              onUpdateSubject={(id, patch) =>
                setSubjects((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
                )
              }
              onDeleteSubject={(id) =>
                setSubjects((prev) => prev.filter((item) => item.id !== id))
              }
            />
          </div>
        )}

        {/* Keep Focus Timer mounted so running sessions & background audio persist across tab switches */}
        <div
          className={activePage === "deadlines" ? "lockin-enter block" : "hidden"}
          aria-hidden={activePage !== "deadlines"}
        >
          <PomodoroPage
            sessions={pomodoroSessions}
            subjects={subjects}
            onAddSession={handleAddPomodoroSession}
            onClearSessions={handleClearPomodoroSessions}
          />
        </div>

        {activePage === "campus" && (
          <div key="page-campus" className="lockin-enter">
            <ExamsNotesPage
              exams={exams}
              notes={notes}
              subjects={subjects}
              onAddExam={(item) =>
                setExams((prev) => [{ id: `ex-${Date.now()}`, ...item }, ...prev])
              }
              onDeleteExam={(id) =>
                setExams((prev) => prev.filter((item) => item.id !== id))
              }
              onAddNote={(item) =>
                setNotes((prev) => [
                  { id: `note-${Date.now()}`, ...item, updatedAt: new Date().toISOString() },
                  ...prev,
                ])
              }
              onTogglePinNote={(id) =>
                setNotes((prev) =>
                  prev.map((item) =>
                    item.id === id ? { ...item, pinned: !item.pinned } : item
                  )
                )
              }
              onDeleteNote={(id) =>
                setNotes((prev) => prev.filter((item) => item.id !== id))
              }
              subjectCountdown={subjectCountdown}
              onStartSubjectCountdown={handleStartSubjectCountdown}
              onToggleSubjectCountdown={handleToggleSubjectCountdown}
              onResetSubjectCountdown={handleResetSubjectCountdown}
              onUpdateSubjectCountdownDuration={handleUpdateSubjectCountdownDuration}
            />
          </div>
        )}

        {activePage === "quiz" && (
          <div key="page-quiz" className="lockin-enter">
            <QuizPage
              subjects={subjects}
              customQuestions={customQuizQuestions}
              progressList={quizProgress}
              onAddCustomQuestion={(q) =>
                setCustomQuizQuestions((prev) => [
                  { id: `cq-${Date.now()}`, ...q, isCustom: true },
                  ...prev,
                ])
              }
              onDeleteCustomQuestion={(id) =>
                setCustomQuizQuestions((prev) => prev.filter((item) => item.id !== id))
              }
              onRecordProgress={handleRecordQuizProgress}
            />
          </div>
        )}
        </div>

        {/* Quiet Footer */}
        <footer
          className={`mt-16 border-t border-emerald-400/15 bg-[#050A0C]/80 backdrop-blur-md ${
            subjectCountdown ? "pb-24 md:pb-20" : ""
          }`}
        >
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-300 sm:flex-row sm:px-8">
            <p className="font-mono">LOCKIN · Campus Student Companion</p>
            <div className="flex flex-wrap items-center justify-center gap-5 font-mono">
              <button
                type="button"
                onClick={() => handleNavigate("overview")}
                className="hover:text-emerald-300"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("attendance")}
                className="hover:text-emerald-300"
              >
                Attendance
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("deadlines")}
                className="hover:text-emerald-300"
              >
                Focus Timer
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("campus")}
                className="hover:text-emerald-300"
              >
                Exams &amp; Notes
              </button>
              <button
                type="button"
                onClick={() => handleNavigate("quiz")}
                className="hover:text-emerald-300"
              >
                GPT &amp; Marks
              </button>
            </div>
          </div>
        </footer>
      </div>

      <OfflineIndicator />

      <CountdownMiniBar
        countdown={subjectCountdown}
        isOnExamsPage={activePage === "campus"}
        onTogglePlayPause={handleToggleSubjectCountdown}
        onReset={handleResetSubjectCountdown}
        onDismiss={handleDismissSubjectCountdown}
        onOpenExamsPage={() => handleNavigate("campus")}
      />
    </div>
  );
}
