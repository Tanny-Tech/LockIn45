import React from "react";
import {
  BarChart3,
  BookMarked,
  Clock,
  GraduationCap,
  Home,
} from "lucide-react";

export type AppPage = "overview" | "attendance" | "deadlines" | "campus" | "quiz";

export const LOCKIN_ICON_PATH =
  "/assets/aistudio/Gemini_Generated_Image_w67d2dw67d2dw67d_15f58ca0.png";

interface NavbarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
}

const NAV_ITEMS: {
  id: AppPage;
  label: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}[] = [
  { id: "overview", label: "Home", Icon: Home },
  { id: "attendance", label: "Attendance", Icon: BarChart3 },
  { id: "deadlines", label: "Focus Timer", Icon: Clock },
  { id: "campus", label: "Exams & Notes", Icon: BookMarked },
  { id: "quiz", label: "GPT & Marks", Icon: GraduationCap },
];

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activePage)
  );

  const primaryCtaTarget: AppPage =
    activePage === "attendance" ? "deadlines" : "attendance";
  const primaryCtaLabel =
    activePage === "attendance" ? "Focus Timer" : "Check Attendance";

  return (
    <>
      {/* Mobile & Narrow Screens (< md): Compact Sticky Top Header + Scrollable Link Rail */}
      <header className="sticky top-0 z-40 border-b border-emerald-400/20 bg-[#050A0C]/90 backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
          <button
            type="button"
            onClick={() => onNavigate("overview")}
            className="lockin-press flex shrink-0 items-center gap-2.5 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <img
              src={LOCKIN_ICON_PATH}
              alt="LOCKIN Logo"
              referrerPolicy="no-referrer"
              className="lockin-brand-icon h-8 w-8 shrink-0 rounded-xl border border-emerald-400/40 object-cover"
            />
            <span className="font-display-block text-xl font-extrabold tracking-wider text-[#ECFDF5] whitespace-nowrap shrink-0">
              LOCKIN
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(primaryCtaTarget)}
            className="lockin-press rounded-xl border border-emerald-400 bg-emerald-500 px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ECFDF5]"
          >
            {primaryCtaLabel}
          </button>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1.5 overflow-x-auto px-4 pb-2.5"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`lockin-press inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isActive
                    ? "border-emerald-400/60 bg-emerald-500/20 font-semibold text-emerald-300"
                    : "border-transparent text-slate-300 hover:border-emerald-400/20 hover:text-[#ECFDF5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden={true} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Desktop & Tablet (>= md): Sleek Vertical Left Navigation Sidebar */}
      <aside className="hidden md:sticky md:top-0 md:z-30 md:flex md:h-screen md:w-64 lg:w-68 md:shrink-0 md:flex-col md:justify-between md:overflow-y-auto md:border-r md:border-emerald-400/20 md:bg-[#050A0C]/82 md:px-4 md:py-6 md:backdrop-blur-xl">
        <div>
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => onNavigate("overview")}
            className="lockin-press flex w-full items-center gap-3 rounded-2xl border border-transparent px-2.5 py-2 text-left transition-colors hover:border-emerald-400/20 hover:bg-emerald-950/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <img
              src={LOCKIN_ICON_PATH}
              alt="LOCKIN Logo"
              referrerPolicy="no-referrer"
              className="lockin-brand-icon h-10 w-10 shrink-0 rounded-xl border border-emerald-400/40 object-cover"
            />
            <div className="min-w-0">
              <span className="block font-display-block text-2xl leading-none font-extrabold tracking-wider text-[#ECFDF5] whitespace-nowrap">
                LOCKIN
              </span>
              <span className="mt-1 block font-mono text-[10px] tracking-widest text-emerald-300/90 uppercase">
                Campus Companion
              </span>
            </div>
          </button>

          {/* Zone 2: Vertical Navigation Slider with Smooth Sliding Indicator */}
          <nav aria-label="Primary navigation" className="relative mt-7">
            {/* Sliding Active Pill / Indicator (item height 48px + 6px gap = 54px pitch) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 left-0 h-12 rounded-2xl border border-emerald-400/50 bg-emerald-500/18 shadow-[0_6px_24px_rgba(16,185,129,0.16)] transition-transform duration-200 ease-out"
              style={{ transform: `translateY(${activeIndex * 54}px)` }}
            >
              <span className="absolute top-3 bottom-3 left-1.5 w-1 rounded-full bg-emerald-400" />
            </div>

            <div className="relative space-y-1.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavigate(id)}
                    className={`lockin-press group flex h-12 w-full items-center gap-3 rounded-2xl pr-3 pl-4 text-left text-sm tracking-wide transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isActive
                        ? "font-semibold text-[#ECFDF5]"
                        : "font-medium text-slate-300 hover:bg-emerald-950/25 hover:text-[#ECFDF5]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-125 ${
                        isActive
                          ? "text-emerald-300 scale-110"
                          : "text-slate-400 group-hover:text-emerald-300"
                      }`}
                      aria-hidden={true}
                    />
                    <span className="truncate whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Zone 3: Quick Primary Action */}
        <div className="border-t border-emerald-400/15 pt-4">
          <button
            type="button"
            onClick={() => onNavigate(primaryCtaTarget)}
            className="lockin-press w-full rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-3 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase transition-colors duration-150 hover:bg-emerald-400 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ECFDF5]"
          >
            {primaryCtaLabel}
          </button>
        </div>
      </aside>
    </>
  );
};

