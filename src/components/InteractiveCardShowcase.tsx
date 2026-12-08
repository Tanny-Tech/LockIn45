import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { AppPage } from "./Navbar";

export interface ShowcaseCard {
  id: string;
  category: string;
  code: string;
  title: string;
  description: string;
  longDescription: string;
  keyConcepts: string[];
  gradientTheme: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  targetPage: AppPage;
  targetActionLabel: string;
}

const SHOWCASE_CARDS: ShowcaseCard[] = [
  {
    id: "math",
    category: "MATHEMATICS & LINEAR SYSTEMS",
    code: "MA101",
    title: "Engineering Mathematics I",
    description:
      "Matrices, eigenvalues, multivariable calculus, and partial derivatives powering physical simulations.",
    longDescription:
      "Deep dive into rank of matrices, Cayley-Hamilton theorem, Rolle's and Mean Value theorems, Taylor and Maclaurin expansions for two variables, and vector calculus. Essential mathematical foundations for computer graphics, physics modeling, and structural mechanics.",
    keyConcepts: [
      "Matrix Rank & Eigenvalues",
      "Taylor & Maclaurin Series",
      "Euler's Theorem on Homogeneous Functions",
      "Maxima & Minima for Two Variables",
    ],
    gradientTheme: "from-emerald-500/35 via-teal-900/40 to-[#050A0C]",
    Icon: Layers,
    targetPage: "quiz",
    targetActionLabel: "Practice MA101 Quiz",
  },
  {
    id: "physics",
    category: "QUANTUM & APPLIED OPTICS",
    code: "PH101",
    title: "Engineering Physics",
    description:
      "Wave-particle duality, laser emissions, fiber optics, and semiconductor band theory.",
    longDescription:
      "Investigate de Broglie matter waves, Heisenberg's uncertainty principle, one-dimensional Schrödinger wave equations, stimulated emission in He-Ne and Semiconductor lasers, and optical fiber attenuation shaping next-gen communication.",
    keyConcepts: [
      "Schrödinger Wave Equation",
      "He-Ne & Semiconductor Lasers",
      "Optical Fiber Numerical Aperture",
      "Dielectrics & Band Gap Physics",
    ],
    gradientTheme: "from-sky-500/35 via-cyan-900/40 to-[#050A0C]",
    Icon: Zap,
    targetPage: "quiz",
    targetActionLabel: "Practice PH101 Quiz",
  },
  {
    id: "chemistry",
    category: "ELECTRO & NANO MATERIALS",
    code: "CH101",
    title: "Engineering Chemistry",
    description:
      "Electrochemical cells, corrosion prevention, water hardness, and polymer engineering.",
    longDescription:
      "Explore Nernst equation calculations, galvanic corrosion mechanisms and cathodic protection, EDTA titration for water hardness, carbon nanotubes, and conducting polymers utilized in lithium-ion energy storage systems.",
    keyConcepts: [
      "Nernst Equation & EMF",
      "Galvanic Corrosion & Sacrificial Anodes",
      "EDTA Water Hardness Titration",
      "Conducting Polymers & Nanomaterials",
    ],
    gradientTheme: "from-emerald-600/35 via-emerald-950/45 to-[#050A0C]",
    Icon: Sparkles,
    targetPage: "quiz",
    targetActionLabel: "Practice CH101 Quiz",
  },
  {
    id: "electrical",
    category: "CIRCUITS & AC NETWORKS",
    code: "EE101",
    title: "Basic Electrical Engineering",
    description:
      "DC circuit theorems, sinusoidal AC steady-state analysis, and transformer efficiency.",
    longDescription:
      "Analyze mesh and nodal circuits, Superposition and Thevenin equivalent theorems, series and parallel RLC resonance, power factor improvement, and single-phase transformer equivalent circuits governing smart grids.",
    keyConcepts: [
      "Thevenin & Norton Equivalent Circuits",
      "Series & Parallel RLC Resonance",
      "Active, Reactive & Apparent Power",
      "Single-Phase Transformer EMF Equation",
    ],
    gradientTheme: "from-amber-500/35 via-orange-950/45 to-[#050A0C]",
    Icon: Flame,
    targetPage: "quiz",
    targetActionLabel: "Practice EE101 Quiz",
  },
  {
    id: "electronics",
    category: "SEMICONDUCTORS & LOGIC",
    code: "EC101",
    title: "Basic Electronics Engineering",
    description:
      "PN junction diodes, BJT transistor amplifiers, op-amps, and Boolean digital logic.",
    longDescription:
      "Covers forward/reverse bias diode equations, half-wave and full-wave bridge rectifiers, Zener diode voltage regulation, common-emitter BJT output characteristics, inverting/non-inverting op-amp summing circuits, and De Morgan's logic minimization.",
    keyConcepts: [
      "Zener Diode Voltage Regulation",
      "BJT Common Emitter Current Gain",
      "Op-Amp Inverting & Virtual Ground",
      "Universal Logic Gates (NAND/NOR)",
    ],
    gradientTheme: "from-purple-500/35 via-violet-950/45 to-[#050A0C]",
    Icon: Cpu,
    targetPage: "quiz",
    targetActionLabel: "Practice EC101 Quiz",
  },
  {
    id: "programming",
    category: "ALGORITHMS & COMPUTATION",
    code: "CS101",
    title: "Programming in C / Python",
    description:
      "Pointers, dynamic memory allocation, asymptotic complexity, and modular software architectures.",
    longDescription:
      "Master pointers and pointer arithmetic, recursive stack frames, dynamic memory management with malloc/free, struct definitions, Big-O algorithmic complexity analysis, and Python scripting for engineering automation.",
    keyConcepts: [
      "Pointers & Memory Addressing",
      "Recursion & Call Stack Behavior",
      "Dynamic Memory (malloc / calloc / free)",
      "Time Complexity & Big-O Notation",
    ],
    gradientTheme: "from-teal-500/35 via-emerald-950/45 to-[#050A0C]",
    Icon: BookOpen,
    targetPage: "quiz",
    targetActionLabel: "Practice CS101 Quiz",
  },
];

interface InteractiveCardShowcaseProps {
  onNavigate: (page: AppPage) => void;
}

export const InteractiveCardShowcase: React.FC<InteractiveCardShowcaseProps> = ({
  onNavigate,
}) => {
  const [selectedCard, setSelectedCard] = useState<ShowcaseCard | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStaggeredIn, setIsStaggeredIn] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const closeTimeoutRef = useRef<number | null>(null);
  const staggerTimeoutRef = useRef<number | null>(null);

  const closeModal = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setIsStaggeredIn(false);

    // Fast 200ms zoom-out animation
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = window.setTimeout(() => {
      setSelectedCard(null);
      setIsModalOpen(false);
      setIsClosing(false);
    }, 200);
  }, [isClosing]);

  // Handle ESC key to dismiss modal
  useEffect(() => {
    if (!selectedCard) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCard, closeModal]);

  // Clean up timeouts
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      if (staggerTimeoutRef.current) clearTimeout(staggerTimeoutRef.current);
    };
  }, []);

  const handleCardClick = (card: ShowcaseCard) => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    if (staggerTimeoutRef.current) clearTimeout(staggerTimeoutRef.current);

    setSelectedCard(card);
    setIsClosing(false);
    setIsModalOpen(false);
    setIsStaggeredIn(false);

    // Trigger zoom animation on next frame
    requestAnimationFrame(() => {
      setIsModalOpen(true);
      // Stagger inner content 80ms after zoom begins
      staggerTimeoutRef.current = window.setTimeout(() => {
        setIsStaggeredIn(true);
      }, 80);
    });
  };

  const handleModalActionClick = (card: ShowcaseCard) => {
    closeModal();
    onNavigate(card.targetPage);
  };

  return (
    <section className="mt-14 border-t border-emerald-400/15 pt-10">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-emerald-400 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Interactive Media Showcase</span>
          </div>
          <h2 className="mt-1 font-display-block text-3xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-4xl">
            1st-Year Engineering Modules
          </h2>
        </div>
        <p className="max-w-md text-xs text-slate-300">
          Tap any course card to inspect core concepts, syllabus highlights, and jump straight into quizzes or focus sessions with 60fps shared-element zoom.
        </p>
      </div>

      {/* 3-Column Responsive Card Grid with Scale-105 Hover Micro-interaction */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SHOWCASE_CARDS.map((card) => {
          const CardIcon = card.Icon;
          return (
            <article
              key={card.id}
              onClick={() => handleCardClick(card)}
              className="lockin-glass group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#071216]/85 p-6 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-emerald-400/60 hover:shadow-[0_12px_40px_rgba(16,185,129,0.18)] active:scale-[0.97] motion-reduce:transition-none"
            >
              <div>
                {/* Image Container with Overflow Hidden & Scale-105 Hover Zoom */}
                <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#04080A]">
                  <div
                    className={`h-full w-full bg-gradient-to-br ${card.gradientTheme} p-5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transition-none`}
                  >
                    {/* SVG Graphic Elements & Crosshairs */}
                    <div className="flex h-full flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold tracking-widest text-emerald-300 uppercase">
                          {card.code}
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/35 bg-[#050A0C]/80 text-emerald-300 shadow-sm">
                          <CardIcon className="h-4 w-4" aria-hidden={true} />
                        </div>
                      </div>

                      {/* Technical Blueprint Wireframe Lines */}
                      <div className="space-y-1.5 opacity-75">
                        <div className="h-1 w-2/3 rounded-full bg-emerald-400/40" />
                        <div className="h-1 w-1/2 rounded-full bg-emerald-400/20" />
                        <div className="flex items-center justify-between pt-1 font-mono text-[9px] text-slate-300">
                          <span>CORE SYLLABUS</span>
                          <span>SEMESTER 1 &amp; 2</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category Tag */}
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
                    {card.category}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    Tap to expand
                  </span>
                </div>

                {/* Card Title */}
                <h3 className="mt-2 font-display-block text-xl font-bold tracking-tight text-[#ECFDF5]">
                  {card.title}
                </h3>

                {/* Brief Description */}
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {card.description}
                </p>
              </div>

              {/* Card Footer Indicator */}
              <div className="mt-5 flex items-center justify-between border-t border-emerald-400/15 pt-3.5">
                <span className="font-mono text-[11px] text-slate-300">
                  {card.keyConcepts.length} Key Topics
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-300 transition-transform duration-200 group-hover:translate-x-1">
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Shared-Element Zoom-In Modal */}
      {selectedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedCard.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          {/* Dimmed Blurred Backdrop: bg-black/50 backdrop-blur-md with simultaneous fade */}
          <div
            onClick={closeModal}
            className={`fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity motion-reduce:transition-none ${
              isModalOpen && !isClosing
                ? "opacity-100 duration-320 ease-[cubic-bezier(0.16,1,0.3,1)]"
                : "opacity-0 duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
            }`}
          />

          {/* Centered Modal Card: GPU-accelerated transform: scale() and opacity */}
          <div
            className={`relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-emerald-400/40 bg-[#071216] shadow-2xl backdrop-blur-2xl transition-all motion-reduce:transition-none ${
              isModalOpen && !isClosing
                ? "scale-100 opacity-100 duration-320 ease-[cubic-bezier(0.16,1,0.3,1)]"
                : "scale-[0.92] opacity-0 duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
            }`}
          >
            {/* Modal Hero Visual Banner */}
            <div
              className={`relative h-48 w-full bg-gradient-to-br ${selectedCard.gradientTheme} p-6`}
            >
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="rounded-xl border border-emerald-400/40 bg-[#050A0C]/80 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
                    {selectedCard.code}
                  </span>

                  {/* Close Button: Staggered Fade & Slide */}
                  <button
                    type="button"
                    aria-label="Close modal"
                    onClick={closeModal}
                    className={`lockin-press flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-[#050A0C]/80 text-slate-300 hover:border-emerald-400 hover:text-[#ECFDF5] transition-all motion-reduce:transition-none ${
                      isStaggeredIn && !isClosing
                        ? "translate-y-0 opacity-100 duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        : "-translate-y-2 opacity-0 duration-150"
                    }`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <span className="font-mono text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                    {selectedCard.category}
                  </span>
                  <h3 className="mt-1 font-display-block text-2xl font-bold tracking-tight text-[#ECFDF5] sm:text-3xl">
                    {selectedCard.title}
                  </h3>
                </div>
              </div>
            </div>

            {/* Staggered Modal Inner Content (Text, Bullet Points & CTA): Slides up translate-y-2 to translate-y-0 */}
            <div
              className={`p-6 sm:p-7 transition-all motion-reduce:transition-none ${
                isStaggeredIn && !isClosing
                  ? "translate-y-0 opacity-100 duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  : "translate-y-2 opacity-0 duration-150"
              }`}
            >
              <p className="text-sm leading-relaxed text-slate-300">
                {selectedCard.longDescription}
              </p>

              {/* Key Concept Pills */}
              <div className="mt-5 border-t border-emerald-400/15 pt-4">
                <p className="font-mono text-[11px] text-slate-300 uppercase">
                  Core Topics Tested in Exams:
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedCard.keyConcepts.map((concept) => (
                    <div
                      key={concept}
                      className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-[#050A0C]/75 p-2.5 font-mono text-xs text-slate-200"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{concept}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons: Staggered with Action CTA */}
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-emerald-400/15 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="lockin-press rounded-2xl border border-emerald-400/25 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs text-slate-300 hover:border-emerald-400 hover:text-[#ECFDF5]"
                >
                  Close Window
                </button>

                <button
                  type="button"
                  onClick={() => handleModalActionClick(selectedCard)}
                  className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-5 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
                >
                  <span>{selectedCard.targetActionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
