import React from "react";

export type AppPage = "overview" | "attendance" | "deadlines";

export const LOCKIN_ICON_PATH =
  "/assets/aistudio/Gemini_Generated_Image_w67d2dw67d2dw67d_15f58ca0.png";

interface NavbarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  const navItems: { id: AppPage; label: string }[] = [
    { id: "overview", label: "Home" },
    { id: "attendance", label: "Attendance" },
    { id: "deadlines", label: "Focus Timer" },
  ];

  const primaryCtaTarget: AppPage = activePage === "attendance" ? "deadlines" : "attendance";
  const primaryCtaLabel =
    activePage === "attendance" ? "Focus Timer" : "Check Attendance";

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-400/20 bg-[#050A0C]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => onNavigate("overview")}
          className="flex shrink-0 items-center gap-3 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <img
            src={LOCKIN_ICON_PATH}
            alt="LOCKIN Logo"
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-xl border border-emerald-400/40 object-cover"
          />
          <span className="font-display-block text-2xl font-extrabold tracking-wider text-[#ECFDF5] whitespace-nowrap shrink-0">
            LOCKIN
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-8">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium tracking-wide transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm ${
                  isActive
                    ? "font-semibold text-emerald-300"
                    : "text-slate-300 hover:text-[#ECFDF5]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-0.5 bg-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden shrink-0 items-center sm:flex">
          <button
            type="button"
            onClick={() => onNavigate(primaryCtaTarget)}
            className="rounded-xl border border-emerald-400 bg-emerald-500 px-4 py-2 font-mono text-xs font-bold tracking-wider text-[#050A0C] uppercase transition-colors duration-150 hover:bg-emerald-400 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ECFDF5]"
          >
            {primaryCtaLabel}
          </button>
        </div>
      </div>
    </header>
  );
};
