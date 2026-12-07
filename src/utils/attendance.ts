export type AttendanceStatus = "critical" | "danger" | "normal" | "best" | "no worries";

export interface AttendanceThresholds {
  /** Below this percentage -> "critical" */
  critical: number;
  /** From critical up to below normal -> "danger"; >= normal -> at least "normal" */
  normal: number;
  /** From best up to below noWorries -> "best" */
  best: number;
  /** >= noWorries -> "no worries" */
  noWorries: number;
}

export interface AttendanceComputation {
  workingDays: number;
  attendedDays: number;
  leaveDays: number;
  attendancePercentage: number;
  status: AttendanceStatus;
  safeLeavesForNormal: number;
  percentageAfterSafeLeaves: number;
  recoveryDaysForNormal: number;
  daysToReachBest: number;
  daysToReachNoWorries: number;
  impossibleRecoveryToNormal: boolean;
}

export interface ProjectionPoint {
  dayOffset: number;
  label: string;
  allPresentPct: number;
  allLeavePct: number;
  balancedPct: number;
}

export const DEFAULT_THRESHOLDS: AttendanceThresholds = {
  critical: 65,
  normal: 75,
  best: 90,
  noWorries: 95,
};

export function normalizeThresholds(input: AttendanceThresholds): AttendanceThresholds {
  const normal = Math.min(99, Math.max(10, Math.round(input.normal)));
  const critical = Math.min(normal - 1, Math.max(1, Math.round(input.critical)));
  const best = Math.min(99, Math.max(normal + 1, Math.round(input.best)));
  const noWorries = Math.min(100, Math.max(best + 1, Math.round(input.noWorries)));

  return { critical, normal, best, noWorries };
}

export function classifyAttendanceStatus(
  percentage: number,
  thresholds: AttendanceThresholds
): AttendanceStatus {
  const eps = 1e-9;
  if (percentage + eps >= thresholds.noWorries) {
    return "no worries";
  }
  if (percentage + eps >= thresholds.best) {
    return "best";
  }
  if (percentage + eps >= thresholds.normal) {
    return "normal";
  }
  if (percentage + eps >= thresholds.critical) {
    return "danger";
  }
  return "critical";
}

export function computeAttendanceStats(
  workingDaysInput: number,
  leaveDaysInput: number,
  rawThresholds: AttendanceThresholds
): AttendanceComputation {
  const workingDays = Math.max(1, Math.floor(workingDaysInput));
  const leaveDays = Math.min(workingDays, Math.max(0, Math.floor(leaveDaysInput)));
  const attendedDays = workingDays - leaveDays;
  const thresholds = normalizeThresholds(rawThresholds);
  const attendancePercentage = (attendedDays / workingDays) * 100;
  const status = classifyAttendanceStatus(attendancePercentage, thresholds);

  const eps = 1e-9;

  // Additional future leave days (L) keeping attendedDays / (workingDays + L) >= normal / 100
  let safeLeavesForNormal = 0;
  if (attendancePercentage + eps >= thresholds.normal && thresholds.normal > 0) {
    const maxTotalDays = (100 * attendedDays) / thresholds.normal + eps;
    safeLeavesForNormal = Math.max(0, Math.floor(maxTotalDays - workingDays));
  }

  const totalAfterSafeLeaves = workingDays + safeLeavesForNormal;
  const percentageAfterSafeLeaves =
    totalAfterSafeLeaves > 0 ? (attendedDays / totalAfterSafeLeaves) * 100 : attendancePercentage;

  // Consecutive working days needed without leave to reach a target cutoff
  const computeDaysToTarget = (targetPct: number): { days: number; impossible: boolean } => {
    if (attendancePercentage + eps >= targetPct) {
      return { days: 0, impossible: false };
    }
    if (targetPct >= 100) {
      return { days: 0, impossible: leaveDays > 0 };
    }
    const numerator = targetPct * workingDays - 100 * attendedDays;
    const denominator = 100 - targetPct;
    const needed = Math.ceil((numerator - eps) / denominator);
    return { days: Math.max(0, needed), impossible: false };
  };

  const normalRecovery = computeDaysToTarget(thresholds.normal);
  const bestRecovery = computeDaysToTarget(thresholds.best);
  const noWorriesRecovery = computeDaysToTarget(thresholds.noWorries);

  return {
    workingDays,
    attendedDays,
    leaveDays,
    attendancePercentage,
    status,
    safeLeavesForNormal,
    percentageAfterSafeLeaves,
    recoveryDaysForNormal: normalRecovery.days,
    daysToReachBest: bestRecovery.days,
    daysToReachNoWorries: noWorriesRecovery.days,
    impossibleRecoveryToNormal: normalRecovery.impossible,
  };
}

export function buildAttendanceProjection(
  workingDays: number,
  attendedDays: number,
  horizon = 20
): ProjectionPoint[] {
  const points: ProjectionPoint[] = [];
  let balancedAttended = attendedDays;

  for (let d = 0; d <= horizon; d++) {
    if (d > 0 && d % 5 !== 0) {
      balancedAttended += 1;
    }
    const total = workingDays + d;
    points.push({
      dayOffset: d,
      label: d === 0 ? "Now" : `+${d}d`,
      allPresentPct: ((attendedDays + d) / total) * 100,
      allLeavePct: (attendedDays / total) * 100,
      balancedPct: (balancedAttended / total) * 100,
    });
  }

  return points;
}

export interface StatusMeta {
  label: AttendanceStatus;
  title: string;
  description: string;
  accentHex: string;
  surfaceTint: string;
  borderTint: string;
}

export function getStatusMeta(status: AttendanceStatus): StatusMeta {
  switch (status) {
    case "no worries":
      return {
        label: "no worries",
        title: "No Worries",
        description: "Exceptional buffer above every institutional benchmark.",
        accentHex: "#34D399",
        surfaceTint: "bg-teal-950/40",
        borderTint: "border-emerald-300/50",
      };
    case "best":
      return {
        label: "best",
        title: "Best Standing",
        description: "High academic reliability with healthy leave flexibility.",
        accentHex: "#38BDF8",
        surfaceTint: "bg-sky-950/40",
        borderTint: "border-sky-400/40",
      };
    case "normal":
      return {
        label: "normal",
        title: "Normal Standing",
        description: "Compliant with standard requirement; monitor leave margin closely.",
        accentHex: "#10B981",
        surfaceTint: "bg-emerald-950/35",
        borderTint: "border-emerald-400/45",
      };
    case "danger":
      return {
        label: "danger",
        title: "Danger Zone",
        description: "Below normal threshold; consecutive attendance needed to recover.",
        accentHex: "#F97316",
        surfaceTint: "bg-orange-950/45",
        borderTint: "border-orange-500/50",
      };
    case "critical":
      return {
        label: "critical",
        title: "Critical Standing",
        description: "Severe attendance deficit requiring immediate corrective attendance.",
        accentHex: "#EF4444",
        surfaceTint: "bg-red-950/50",
        borderTint: "border-red-500/55",
      };
  }
}
