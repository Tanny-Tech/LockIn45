import { useCallback, useEffect, useState } from "react";
import { AppPage, Navbar } from "./components/Navbar";
import { OverviewPage } from "./components/OverviewPage";
import { AttendancePage } from "./components/AttendancePage";
import { ExtendedStudySessionRecord, PomodoroPage } from "./components/PomodoroPage";
import {
  DEFAULT_THRESHOLDS,
  computeAttendanceStats,
} from "./utils/attendance";

const BACKDROP_IMAGE_URL = "/src/assets/images/lockin_ambient_bg_1796669424756.jpg";

const STORAGE_KEYS = {
  attendance: "academora_attendance_v3",
  pomodoro: "academora_extended_sessions_v1",
};

function createInitialSessions(): ExtendedStudySessionRecord[] {
  return [
    {
      id: "pom-1",
      subject: "Advanced Calculus II Review",
      totalPlannedHours: 3,
      breakDurationMinutes: 15,
      startDateTime: "Dec 7, 2026, 6:00 AM",
      endDateTime: "Dec 7, 2026, 9:00 AM",
      completedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    },
    {
      id: "pom-2",
      subject: "Econometrics Problem Set",
      totalPlannedHours: 2,
      breakDurationMinutes: 10,
      startDateTime: "Dec 7, 2026, 7:00 AM",
      endDateTime: "Dec 7, 2026, 9:00 AM",
      completedAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ];
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>("overview");

  // Attendance State (persisted)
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

  const thresholds = DEFAULT_THRESHOLDS;

  // Extended Focus Sessions State (persisted)
  const [pomodoroSessions, setPomodoroSessions] = useState<ExtendedStudySessionRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.pomodoro);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (item): item is ExtendedStudySessionRecord =>
              Boolean(item) &&
              typeof item.id === "string" &&
              typeof item.subject === "string" &&
              typeof item.totalPlannedHours === "number" &&
              typeof item.breakDurationMinutes === "number" &&
              typeof item.startDateTime === "string" &&
              typeof item.endDateTime === "string"
          );
        }
      }
    } catch {
      // ignore
    }
    return createInitialSessions();
  });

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

  const handleNavigate = (page: AppPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="relative flex min-h-screen flex-col text-[#ECFDF5]">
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

      <div className="flex-1">
        {activePage === "overview" && (
          <OverviewPage
            onNavigate={handleNavigate}
            attendanceStats={attendanceStats}
            sessionsCount={pomodoroSessions.length}
          />
        )}

        {activePage === "attendance" && (
          <AttendancePage
            workingDays={workingDays}
            leaveDays={leaveDays}
            thresholds={thresholds}
            stats={attendanceStats}
            onUpdateWorkingDays={handleUpdateWorkingDays}
            onUpdateLeaveDays={handleUpdateLeaveDays}
            onUpdateAttendedDays={handleUpdateAttendedDays}
          />
        )}

        {activePage === "deadlines" && (
          <PomodoroPage
            sessions={pomodoroSessions}
            onAddSession={handleAddPomodoroSession}
            onClearSessions={handleClearPomodoroSessions}
          />
        )}
      </div>

      {/* Quiet Footer */}
      <footer className="mt-16 border-t border-emerald-400/15 bg-[#050A0C]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-300 sm:flex-row sm:px-8">
          <p className="font-mono">
            LOCKIN · Attendance Tracker &amp; Focus Timer
          </p>
          <div className="flex items-center gap-6 font-mono">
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
          </div>
        </div>
      </footer>
    </div>
  );
}
