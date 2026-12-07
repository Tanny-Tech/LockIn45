import React from "react";
import { ArrowRight, BarChart3, Clock, ShieldCheck } from "lucide-react";
import { LOCKIN_ICON_PATH, AppPage } from "./Navbar";
import { AttendanceComputation, getStatusMeta } from "../utils/attendance";

interface OverviewPageProps {
  onNavigate: (page: AppPage) => void;
  attendanceStats: AttendanceComputation;
  sessionsCount: number;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigate,
  attendanceStats,
  sessionsCount,
}) => {
  const statusMeta = getStatusMeta(attendanceStats.status);

  const workflowSteps = [
    {
      index: "01.",
      title: "Check Your Attendance",
      body: "Enter your conducted days and leave days to immediately view your attendance percentage and status level.",
    },
    {
      index: "02.",
      title: "Calculate Safe Leave Days",
      body: "See exactly how many extra leaves you can take without falling below the 75% standard, or test future weeks in the simulator.",
    },
    {
      index: "03.",
      title: "Focus Timer & Session Log",
      body: "Set study goals from 1 to 10 hours with compulsory rest breaks on pause and persistent start-to-end timelines.",
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="lockin-glass flex flex-col justify-between rounded-3xl p-7 sm:p-10 lg:col-span-7">
          <div>
            <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              Student Attendance &amp; Focus Hub
            </p>
            <h1 className="mt-3 font-display-block text-5xl leading-[1.02] font-extrabold tracking-tight text-[#ECFDF5] sm:text-6xl">
              LOCKIN
            </h1>
            <p className="mt-2 font-display-block text-2xl font-semibold tracking-wide text-emerald-300 sm:text-3xl">
              Smart Attendance &amp; Study Companion
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Track your exact attendance percentage, plan safe leave days with the
              What-If Simulator, and stay locked in with an extended study timer and
              persistent session timeline.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate("attendance")}
              className="inline-flex items-center gap-2.5 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ECFDF5]"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Check Attendance</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("deadlines")}
              className="inline-flex items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-[#0A161A]/80 px-6 py-3.5 font-mono text-xs font-semibold tracking-wider text-[#ECFDF5] uppercase transition-colors hover:border-emerald-400 hover:bg-[#0F2229] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Clock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Focus Timer</span>
            </button>
          </div>
        </div>

        {/* Right Hero Emblem */}
        <div className="lockin-glass flex flex-col justify-between rounded-3xl p-7 sm:p-10 lg:col-span-5">
          <div className="flex flex-col items-center text-center">
            <div className="relative rounded-3xl border border-emerald-400/40 bg-[#050A0C]/90 p-3 shadow-2xl">
              <img
                src={LOCKIN_ICON_PATH}
                alt="LOCKIN Emblem"
                referrerPolicy="no-referrer"
                className="h-40 w-40 rounded-2xl object-cover sm:h-44 sm:w-44"
              />
            </div>
            <p className="mt-5 font-display-block text-xl font-bold tracking-wider text-[#ECFDF5]">
              STUDENT DASHBOARD
            </p>
            <p className="mt-1.5 text-sm text-slate-300">
              Your attendance status and study sessions saved automatically.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-emerald-400/20 pt-6">
            <div>
              <p className="font-mono text-xs text-slate-300">Current Attendance</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#ECFDF5]">
                {attendanceStats.attendancePercentage.toFixed(1)}%
              </p>
              <p
                className="mt-0.5 font-mono text-xs font-semibold uppercase"
                style={{ color: statusMeta.accentHex }}
              >
                {statusMeta.label}
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-slate-300">Safe Leave Buffer</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-400">
                +{attendanceStats.safeLeavesForNormal} days
              </p>
              <p className="mt-0.5 font-mono text-xs text-slate-300">
                {sessionsCount} study session{sessionsCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="mt-12 border-t border-emerald-400/15 pt-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
              Simple 3-Step Guide
            </p>
            <h2 className="mt-1 font-display-block text-3xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-4xl">
              How LOCKIN Helps You
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-300">
            Clear percentages, instant leave buffers, and focused study timers.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
          {workflowSteps.map((step) => (
            <article
              key={step.index}
              className="lockin-glass flex flex-col justify-between rounded-3xl p-6 transition-colors hover:border-emerald-400/50"
            >
              <div>
                <span className="font-mono text-sm font-semibold text-emerald-400">
                  {step.index}
                </span>
                <h3 className="mt-2 font-display-block text-2xl font-bold tracking-wide text-[#ECFDF5]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {step.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Module Cards */}
      <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate("attendance")}
          className="lockin-glass group flex flex-col justify-between rounded-3xl p-7 text-left transition-colors hover:border-emerald-400 hover:bg-[#0D1C22]/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                Module 01
              </span>
              <ShieldCheck
                className="h-5 w-5 text-emerald-400 transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
            </div>
            <h3 className="mt-3 font-display-block text-3xl font-bold tracking-wide text-[#ECFDF5]">
              Attendance &amp; Leave Simulator
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Check your exact attendance percentage, see how many safe leaves remain, and
              test future attendance scenarios before taking days off.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-4 font-mono text-xs text-emerald-300">
            <span>Current standing: {attendanceStats.attendancePercentage.toFixed(1)}%</span>
            <span className="inline-flex items-center gap-1.5 font-semibold uppercase">
              Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("deadlines")}
          className="lockin-glass group flex flex-col justify-between rounded-3xl p-7 text-left transition-colors hover:border-emerald-400 hover:bg-[#0D1C22]/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                Module 02
              </span>
              <Clock
                className="h-5 w-5 text-emerald-400 transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
            </div>
            <h3 className="mt-3 font-display-block text-3xl font-bold tracking-wide text-[#ECFDF5]">
              Focus Timer &amp; Study Sessions
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Set focus hours with compulsory rest breaks on pause, and view your
              persistent session timeline with start and end dates.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-emerald-400/15 pt-4 font-mono text-xs text-emerald-300">
            <span>{sessionsCount} session{sessionsCount === 1 ? "" : "s"} saved</span>
            <span className="inline-flex items-center gap-1.5 font-semibold uppercase">
              Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </button>
      </section>
    </main>
  );
};
