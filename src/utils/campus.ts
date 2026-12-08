import { AttendanceThresholds, DEFAULT_THRESHOLDS, computeAttendanceStats } from "./attendance";

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

export const WEEKDAYS: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export interface SubjectCourse {
  id: string;
  name: string;
  code: string;
  conducted: number;
  attended: number;
  targetPct: number;
  scheduleDays: DayOfWeek[];
}

export interface ExamCountdownItem {
  id: string;
  title: string;
  subject: string;
  examDate: string; // YYYY-MM-DD
  targetStudyHours: number;
  notes: string;
}

export interface FormulaNoteItem {
  id: string;
  subject: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
}

export const FIRST_YEAR_ENGINEERING_SUBJECTS = [
  "Engineering Mathematics I",
  "Engineering Physics",
  "Engineering Chemistry",
  "Basic Electrical Engineering",
  "Basic Electronics Engineering",
  "Programming in C / Python",
  "Engineering Graphics",
] as const;

export function toLocalYyyyMmDd(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysLocalYyyyMmDd(days: number, base: Date = new Date()): string {
  const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return toLocalYyyyMmDd(dt);
}

export const INITIAL_SUBJECTS: SubjectCourse[] = [
  {
    id: "sub-1",
    name: "Engineering Mathematics I",
    code: "MA101",
    conducted: 32,
    attended: 27,
    targetPct: 75,
    scheduleDays: ["Mon", "Wed", "Fri"],
  },
  {
    id: "sub-2",
    name: "Engineering Physics",
    code: "PH101",
    conducted: 28,
    attended: 24,
    targetPct: 75,
    scheduleDays: ["Tue", "Thu"],
  },
  {
    id: "sub-3",
    name: "Engineering Chemistry",
    code: "CH101",
    conducted: 24,
    attended: 20,
    targetPct: 75,
    scheduleDays: ["Mon", "Thu"],
  },
  {
    id: "sub-4",
    name: "Basic Electrical Engineering",
    code: "EE101",
    conducted: 26,
    attended: 21,
    targetPct: 75,
    scheduleDays: ["Tue", "Fri"],
  },
  {
    id: "sub-5",
    name: "Basic Electronics Engineering",
    code: "EC101",
    conducted: 22,
    attended: 18,
    targetPct: 75,
    scheduleDays: ["Wed", "Sat"],
  },
  {
    id: "sub-6",
    name: "Programming in C / Python",
    code: "CS101",
    conducted: 30,
    attended: 26,
    targetPct: 80,
    scheduleDays: ["Mon", "Wed", "Fri"],
  },
  {
    id: "sub-7",
    name: "Engineering Graphics",
    code: "ME101",
    conducted: 18,
    attended: 15,
    targetPct: 75,
    scheduleDays: ["Tue", "Sat"],
  },
];

export const INITIAL_EXAMS: ExamCountdownItem[] = [
  {
    id: "ex-1",
    title: "Midterm Exam",
    subject: "Engineering Mathematics I",
    examDate: addDaysLocalYyyyMmDd(9),
    targetStudyHours: 18,
    notes: "Matrices, eigenvalues, Taylor series, and partial derivatives.",
  },
  {
    id: "ex-2",
    title: "Physics Practical & Viva",
    subject: "Engineering Physics",
    examDate: addDaysLocalYyyyMmDd(4),
    targetStudyHours: 6,
    notes: "Interference, diffraction grating, laser wavelength, and optical fibers.",
  },
  {
    id: "ex-3",
    title: "Coding Lab Test",
    subject: "Programming in C / Python",
    examDate: addDaysLocalYyyyMmDd(6),
    targetStudyHours: 10,
    notes: "Functions, pointers/lists, recursion, and file handling programs.",
  },
];

export const INITIAL_NOTES: FormulaNoteItem[] = [
  {
    id: "note-1",
    subject: "Engineering Mathematics I",
    title: "Euler & Taylor Series Sheet",
    content:
      "f(x) = f(a) + f'(a)(x-a) + f''(a)(x-a)^2/2! + ...\nEuler's Homogeneous Theorem: x(dz/dx) + y(dz/dy) = n*z",
    pinned: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note-2",
    subject: "Basic Electrical Engineering",
    title: "KVL, KCL & AC Impedance Laws",
    content:
      "Sum of currents at node = 0 (KCL)\nSum of voltages in closed loop = 0 (KVL)\nZ = R + j(XL - XC), Power Factor = cos(phi) = R / Z",
    pinned: false,
    updatedAt: new Date().toISOString(),
  },
];

export function isValidSubjectCourse(item: unknown): item is SubjectCourse {
  if (!item || typeof item !== "object") return false;
  const s = item as SubjectCourse;
  return (
    typeof s.id === "string" &&
    typeof s.name === "string" &&
    typeof s.code === "string" &&
    typeof s.conducted === "number" &&
    Number.isFinite(s.conducted) &&
    typeof s.attended === "number" &&
    Number.isFinite(s.attended) &&
    typeof s.targetPct === "number" &&
    Number.isFinite(s.targetPct) &&
    Array.isArray(s.scheduleDays)
  );
}

export function isValidExamItem(item: unknown): item is ExamCountdownItem {
  if (!item || typeof item !== "object") return false;
  const e = item as ExamCountdownItem;
  return (
    typeof e.id === "string" &&
    typeof e.title === "string" &&
    typeof e.subject === "string" &&
    typeof e.examDate === "string" &&
    typeof e.targetStudyHours === "number" &&
    Number.isFinite(e.targetStudyHours)
  );
}

export function isValidNoteItem(item: unknown): item is FormulaNoteItem {
  if (!item || typeof item !== "object") return false;
  const n = item as FormulaNoteItem;
  return (
    typeof n.id === "string" &&
    typeof n.subject === "string" &&
    typeof n.title === "string" &&
    typeof n.content === "string" &&
    typeof n.pinned === "boolean"
  );
}



export function getDayOfWeekLabel(date: Date): DayOfWeek | null {
  const idx = date.getDay();
  const map: Record<number, DayOfWeek | null> = {
    0: null,
    1: "Mon",
    2: "Tue",
    3: "Wed",
    4: "Thu",
    5: "Fri",
    6: "Sat",
  };
  return map[idx] ?? null;
}

export function computeSubjectStats(subject: SubjectCourse) {
  const conducted = Math.max(1, Math.floor(subject.conducted));
  const attended = Math.min(conducted, Math.max(0, Math.floor(subject.attended)));
  const leaveDays = conducted - attended;
  const target = Math.min(99, Math.max(50, Math.round(subject.targetPct || 75)));

  const customThresholds: AttendanceThresholds = {
    critical: Math.min(target - 10, DEFAULT_THRESHOLDS.critical),
    normal: target,
    best: Math.max(target + 10, 90),
    noWorries: Math.max(target + 15, 95),
  };

  return computeAttendanceStats(conducted, leaveDays, customThresholds);
}

export function simulateDateRangeBunk(
  subjects: SubjectCourse[],
  startDateStr: string,
  endDateStr: string
) {
  if (!startDateStr || !endDateStr) return [];
  const start = new Date(`${startDateStr}T00:00:00`);
  const end = new Date(`${endDateStr}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [];
  }

  const dayCounts: Record<DayOfWeek, number> = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
  };

  const cursor = new Date(start);
  let totalCalendarDays = 0;
  while (cursor <= end && totalCalendarDays < 60) {
    const label = getDayOfWeekLabel(cursor);
    if (label) {
      dayCounts[label] += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
    totalCalendarDays += 1;
  }

  return subjects.map((subject) => {
    const missedClasses = subject.scheduleDays.reduce(
      (sum, d) => sum + (dayCounts[d] || 0),
      0
    );
    const currentPct =
      subject.conducted > 0 ? (subject.attended / subject.conducted) * 100 : 100;
    const projectedConducted = subject.conducted + missedClasses;
    const projectedPct =
      projectedConducted > 0
        ? (subject.attended / projectedConducted) * 100
        : 100;

    return {
      subject,
      missedClasses,
      currentPct,
      projectedPct,
      drop: currentPct - projectedPct,
      staysSafe: projectedPct + 1e-9 >= subject.targetPct,
    };
  });
}

export function daysUntilDate(dateStr: string): number {
  const today = new Date();
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.round((target.getTime() - todayMidnight.getTime()) / 86400000);
}

export function formatCountdownClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
