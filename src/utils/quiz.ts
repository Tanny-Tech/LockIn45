export interface QuizQuestion {
  id: string;
  subject: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation?: string;
  isCustom?: boolean;
}

export interface QuizSubjectProgress {
  subject: string;
  attempts: number;
  bestScore: number;
  bestTotal: number;
  lastScore: number;
  lastTotal: number;
  lastPracticedAt: string;
}

export const STARTER_QUIZ_QUESTIONS: QuizQuestion[] = [
  // Engineering Mathematics I
  {
    id: "q-ma1-1",
    subject: "Engineering Mathematics I",
    question: "If A is an n x n matrix and det(A) = 0, then A is called:",
    options: [
      "Singular matrix",
      "Orthogonal matrix",
      "Identity matrix",
      "Skew-symmetric matrix",
    ],
    correctIndex: 0,
    explanation: "A square matrix with determinant zero has no inverse and is called singular.",
  },
  {
    id: "q-ma1-2",
    subject: "Engineering Mathematics I",
    question: "The sum of the eigenvalues of a square matrix equals its:",
    options: ["Determinant", "Rank", "Trace", "Nullity"],
    correctIndex: 2,
    explanation: "The trace (sum of main diagonal elements) equals the sum of all eigenvalues.",
  },
  {
    id: "q-ma1-3",
    subject: "Engineering Mathematics I",
    question: "According to Euler's theorem, if z is homogeneous of degree n, then x(dz/dx) + y(dz/dy) equals:",
    options: ["0", "n * z", "z / n", "n * (x + y)"],
    correctIndex: 1,
    explanation: "Euler's theorem states x(dz/dx) + y(dz/dy) = n*z for degree n.",
  },
  {
    id: "q-ma1-4",
    subject: "Engineering Mathematics I",
    question: "In Maclaurin's series, f(x) is expanded about which point?",
    options: ["x = 1", "x = -1", "x = pi", "x = 0"],
    correctIndex: 3,
    explanation: "Maclaurin series is a special case of Taylor series centered at x = 0.",
  },

  // Engineering Physics
  {
    id: "q-ph1-1",
    subject: "Engineering Physics",
    question: "In Newton's rings experiment, the central spot seen by reflected light is normally:",
    options: ["Bright", "Dark", "Red", "Violet"],
    correctIndex: 1,
    explanation: "A phase change of pi occurs on reflection at the lower denser glass surface, making the center dark.",
  },
  {
    id: "q-ph1-2",
    subject: "Engineering Physics",
    question: "What property makes LASER light suitable for optical fiber communication?",
    options: [
      "High coherence and monochromaticity",
      "Low frequency",
      "Random phase spread",
      "Zero divergence in vacuum only",
    ],
    correctIndex: 0,
    explanation: "LASER light is coherent, monochromatic, and highly directional.",
  },
  {
    id: "q-ph1-3",
    subject: "Engineering Physics",
    question: "Total internal reflection inside an optical fiber occurs when light travels from:",
    options: [
      "Cladding to core",
      "Rarer medium to denser medium",
      "Core (higher n) to cladding (lower n) above critical angle",
      "Air directly into cladding",
    ],
    correctIndex: 2,
    explanation: "Light must travel from higher refractive index core to lower refractive index cladding at i > ic.",
  },
  {
    id: "q-ph1-4",
    subject: "Engineering Physics",
    question: "The de Broglie wavelength lambda of a particle with momentum p is given by:",
    options: ["p / h", "h * p", "h / p", "h / p^2"],
    correctIndex: 2,
    explanation: "de Broglie's relation gives wavelength lambda = h / p.",
  },

  // Engineering Chemistry
  {
    id: "q-ch1-1",
    subject: "Engineering Chemistry",
    question: "Temporary hardness of water is mainly caused by the presence of:",
    options: [
      "Bicarbonates of Ca and Mg",
      "Chlorides of Ca and Mg",
      "Sulfates of Na and K",
      "Nitrates of Fe",
    ],
    correctIndex: 0,
    explanation: "Dissolved Ca(HCO3)2 and Mg(HCO3)2 cause temporary hardness and can be removed by boiling.",
  },
  {
    id: "q-ch1-2",
    subject: "Engineering Chemistry",
    question: "In EDTA titration for water hardness, which indicator is commonly used at pH ~10?",
    options: [
      "Phenolphthalein",
      "Eriochrome Black-T (EBT)",
      "Methyl orange",
      "Starch",
    ],
    correctIndex: 1,
    explanation: "EBT forms a wine-red complex with Ca2+/Mg2+ and turns steel blue at the endpoint.",
  },
  {
    id: "q-ch1-3",
    subject: "Engineering Chemistry",
    question: "Which metal acts as the sacrificial anode in cathodic protection of iron pipelines?",
    options: ["Copper", "Silver", "Magnesium", "Gold"],
    correctIndex: 2,
    explanation: "More electropositive metals like Mg or Zn corrode preferentially to protect iron.",
  },
  {
    id: "q-ch1-4",
    subject: "Engineering Chemistry",
    question: "A polymer formed by linking monomers without losing small molecules like H2O is made by:",
    options: [
      "Addition polymerization",
      "Condensation polymerization",
      "Vulcanization",
      "Saponification",
    ],
    correctIndex: 0,
    explanation: "Addition (chain-growth) polymerization joins unsaturated monomers with no byproduct.",
  },

  // Basic Electrical Engineering
  {
    id: "q-ee1-1",
    subject: "Basic Electrical Engineering",
    question: "Kirchhoff's Current Law (KCL) is a direct consequence of conservation of:",
    options: ["Energy", "Electric charge", "Magnetic flux", "Momentum"],
    correctIndex: 1,
    explanation: "Charge cannot accumulate at an ideal circuit node, so algebraic sum of currents = 0.",
  },
  {
    id: "q-ee1-2",
    subject: "Basic Electrical Engineering",
    question: "In a purely inductive AC circuit, the current:",
    options: [
      "Leads voltage by 90 degrees",
      "Is in phase with voltage",
      "Lags voltage by 90 degrees",
      "Lags voltage by 45 degrees",
    ],
    correctIndex: 2,
    explanation: "In an ideal inductor, current lags the applied AC voltage by 90 degrees (pi/2).",
  },
  {
    id: "q-ee1-3",
    subject: "Basic Electrical Engineering",
    question: "A transformer works on the principle of:",
    options: [
      "Self-capacitance",
      "Mutual electromagnetic induction",
      "Electrostatic attraction",
      "Thermoelectric effect",
    ],
    correctIndex: 1,
    explanation: "Alternating flux in the core links primary and secondary windings via mutual induction.",
  },
  {
    id: "q-ee1-4",
    subject: "Basic Electrical Engineering",
    question: "For a balanced 3-phase star (Y) connected load, line voltage VL relates to phase voltage Vph as:",
    options: ["VL = Vph", "VL = Vph / sqrt(3)", "VL = sqrt(3) * Vph", "VL = 3 * Vph"],
    correctIndex: 2,
    explanation: "In a balanced star connection, VL = sqrt(3) * Vph and IL = Iph.",
  },

  // Basic Electronics Engineering
  {
    id: "q-ec1-1",
    subject: "Basic Electronics Engineering",
    question: "The barrier potential of a silicon PN junction diode at room temperature is roughly:",
    options: ["0.3 V", "0.7 V", "1.5 V", "5.0 V"],
    correctIndex: 1,
    explanation: "Silicon diodes have a knee/barrier voltage near 0.7 V (Germanium is ~0.3 V).",
  },
  {
    id: "q-ec1-2",
    subject: "Basic Electronics Engineering",
    question: "A Zener diode is primarily used as a voltage regulator when operated in:",
    options: [
      "Forward bias region",
      "Zero bias",
      "Reverse breakdown region",
      "Saturation mode",
    ],
    correctIndex: 2,
    explanation: "Zener diodes maintain a nearly constant voltage across them in reverse breakdown.",
  },
  {
    id: "q-ec1-3",
    subject: "Basic Electronics Engineering",
    question: "Which logic gate outputs HIGH (1) only when all of its inputs are HIGH (1)?",
    options: ["OR gate", "NAND gate", "XOR gate", "AND gate"],
    correctIndex: 3,
    explanation: "An AND gate outputs 1 if and only if every input is 1.",
  },
  {
    id: "q-ec1-4",
    subject: "Basic Electronics Engineering",
    question: "In an NPN bipolar junction transistor operating in active mode, the emitter-base junction is:",
    options: [
      "Forward biased",
      "Reverse biased",
      "Open circuited",
      "Shorted to collector",
    ],
    correctIndex: 0,
    explanation: "Active amplification requires emitter-base forward biased and collector-base reverse biased.",
  },

  // Programming in C / Python
  {
    id: "q-cs1-1",
    subject: "Programming in C / Python",
    question: "In C, which operator gives the memory address of a variable?",
    options: ["*", "&", "->", "%"],
    correctIndex: 1,
    explanation: "The address-of operator & returns the memory address of a variable in C.",
  },
  {
    id: "q-cs1-2",
    subject: "Programming in C / Python",
    question: "In Python, which built-in data type is immutable (cannot be modified after creation)?",
    options: ["list", "dict", "set", "tuple"],
    correctIndex: 3,
    explanation: "Tuples are immutable sequences in Python, unlike lists, sets, or dictionaries.",
  },
  {
    id: "q-cs1-3",
    subject: "Programming in C / Python",
    question: "Which loop in C is guaranteed to execute its body at least once?",
    options: ["for loop", "while loop", "do-while loop", "None of these"],
    correctIndex: 2,
    explanation: "A do-while loop checks its condition after running the loop body once.",
  },
  {
    id: "q-cs1-4",
    subject: "Programming in C / Python",
    question: "What does len('LOCKIN') return in Python?",
    options: ["5", "6", "7", "Error"],
    correctIndex: 1,
    explanation: "'LOCKIN' has 6 characters, so len('LOCKIN') returns 6.",
  },

  // Engineering Graphics
  {
    id: "q-me1-1",
    subject: "Engineering Graphics",
    question: "In first-angle orthographic projection, the top view is drawn:",
    options: [
      "Above the front view",
      "Below the front view",
      "To the left of the side view only",
      "Inside an auxiliary circle",
    ],
    correctIndex: 1,
    explanation: "In first-angle projection (standard in engineering drawing), top view sits below the front view.",
  },
  {
    id: "q-me1-2",
    subject: "Engineering Graphics",
    question: "Which line style is used in engineering drawings to represent hidden edges?",
    options: [
      "Continuous thick line",
      "Dashed (short-dash) thin line",
      "Chain thin double-dash",
      "Freehand wavy line",
    ],
    correctIndex: 1,
    explanation: "Hidden edges and outlines not directly visible are shown with medium/thin dashed lines.",
  },
  {
    id: "q-me1-3",
    subject: "Engineering Graphics",
    question: "In an isometric projection, the three principal axes are spaced at what angle to each other?",
    options: ["90 degrees", "60 degrees", "120 degrees", "45 degrees"],
    correctIndex: 2,
    explanation: "Isometric axes are drawn 120 degrees apart in the 2D projection plane.",
  },
  {
    id: "q-me1-4",
    subject: "Engineering Graphics",
    question: "When a cone is cut by a section plane parallel to one of its generators, the true shape is a:",
    options: ["Circle", "Ellipse", "Parabola", "Hyperbola"],
    correctIndex: 2,
    explanation: "Cutting a cone parallel to a generator produces a parabola (eccentricity e = 1).",
  },
];

export function isValidQuizQuestion(item: unknown): item is QuizQuestion {
  if (!item || typeof item !== "object") return false;
  const q = item as QuizQuestion;
  return (
    typeof q.id === "string" &&
    typeof q.subject === "string" &&
    typeof q.question === "string" &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((opt) => typeof opt === "string") &&
    (q.correctIndex === 0 ||
      q.correctIndex === 1 ||
      q.correctIndex === 2 ||
      q.correctIndex === 3)
  );
}

export function isValidQuizProgress(item: unknown): item is QuizSubjectProgress {
  if (!item || typeof item !== "object") return false;
  const p = item as QuizSubjectProgress;
  return (
    typeof p.subject === "string" &&
    typeof p.attempts === "number" &&
    Number.isFinite(p.attempts) &&
    typeof p.bestScore === "number" &&
    Number.isFinite(p.bestScore) &&
    typeof p.bestTotal === "number" &&
    Number.isFinite(p.bestTotal) &&
    typeof p.lastScore === "number" &&
    Number.isFinite(p.lastScore) &&
    typeof p.lastTotal === "number" &&
    Number.isFinite(p.lastTotal)
  );
}
