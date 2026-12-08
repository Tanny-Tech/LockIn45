import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react";
import { FIRST_YEAR_ENGINEERING_SUBJECTS, SubjectCourse } from "../utils/campus";
import {
  QuizQuestion,
  QuizSubjectProgress,
  STARTER_QUIZ_QUESTIONS,
} from "../utils/quiz";

interface QuizPageProps {
  subjects: SubjectCourse[];
  customQuestions: QuizQuestion[];
  progressList: QuizSubjectProgress[];
  onAddCustomQuestion: (q: Omit<QuizQuestion, "id" | "isCustom">) => void;
  onDeleteCustomQuestion: (id: string) => void;
  onRecordProgress: (subject: string, score: number, total: number) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export const QuizPage: React.FC<QuizPageProps> = ({
  subjects,
  customQuestions,
  progressList,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
  onRecordProgress,
}) => {
  const [view, setView] = useState<"portal" | "custom">("portal");

  // Active quiz portal state
  const [quizPhase, setQuizPhase] = useState<"browse" | "active" | "results">("browse");
  const [activeSubject, setActiveSubject] = useState<string>(
    FIRST_YEAR_ENGINEERING_SUBJECTS[0]
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Custom question form state
  const [formSubject, setFormSubject] = useState<string>(
    FIRST_YEAR_ENGINEERING_SUBJECTS[0]
  );
  const [formQuestion, setFormQuestion] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctIndex, setCorrectIndex] = useState<0 | 1 | 2 | 3>(0);
  const [formExplanation, setFormExplanation] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Merge all starter + custom questions
  const allQuestions = useMemo(
    () => [...STARTER_QUIZ_QUESTIONS, ...customQuestions],
    [customQuestions]
  );

  // Build unique subject list prioritizing 1st-year engineering subjects
  const availableSubjects = useMemo(() => {
    const ordered: string[] = [...FIRST_YEAR_ENGINEERING_SUBJECTS];
    for (const s of subjects) {
      if (s.name.trim() && !ordered.includes(s.name.trim())) {
        ordered.push(s.name.trim());
      }
    }
    for (const q of customQuestions) {
      if (q.subject.trim() && !ordered.includes(q.subject.trim())) {
        ordered.push(q.subject.trim());
      }
    }
    return ordered;
  }, [subjects, customQuestions]);

  const progressBySubject = useMemo(() => {
    const map: Record<string, QuizSubjectProgress> = {};
    for (const p of progressList) {
      map[p.subject] = p;
    }
    return map;
  }, [progressList]);

  const questionsForActive = useMemo(
    () =>
      allQuestions.filter(
        (q) => q.subject.toLowerCase() === activeSubject.toLowerCase()
      ),
    [allQuestions, activeSubject]
  );

  const startQuizForSubject = (subj: string) => {
    setActiveSubject(subj);
    setCurrentIndex(0);
    setAnswers({});
    setView("portal");
    setQuizPhase("active");
  };

  const currentQuestion = questionsForActive[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const hasAnsweredCurrent = selectedOption !== undefined;

  const currentScore = useMemo(
    () =>
      questionsForActive.reduce((sum, q) => {
        return sum + (answers[q.id] === q.correctIndex ? 1 : 0);
      }, 0),
    [questionsForActive, answers]
  );

  const handleSelectAnswer = (optIdx: number) => {
    if (!currentQuestion || hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
  };

  const handleNextOrFinish = () => {
    if (currentIndex + 1 < questionsForActive.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onRecordProgress(activeSubject, currentScore, questionsForActive.length);
      setQuizPhase("results");
    }
  };

  const handleRetryQuiz = () => {
    setCurrentIndex(0);
    setAnswers({});
    setQuizPhase("active");
  };

  const handleCreateCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formSubject.trim() ||
      !formQuestion.trim() ||
      !optA.trim() ||
      !optB.trim() ||
      !optC.trim() ||
      !optD.trim()
    ) {
      return;
    }

    onAddCustomQuestion({
      subject: formSubject.trim(),
      question: formQuestion.trim(),
      options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
      correctIndex,
      explanation: formExplanation.trim() || undefined,
    });

    setSavedNotice(`Saved to ${formSubject.trim()}!`);
    setFormQuestion("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setFormExplanation("");
    setCorrectIndex(0);
  };

  const totalAttempts = progressList.reduce((sum, p) => sum + p.attempts, 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* Header */}
      <header className="border-b border-emerald-400/15 pb-6">
        <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          1st-Year Engineering Quiz Portal
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display-block text-4xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-5xl">
              GPT &amp; Marks
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Pick a 1st-year engineering subject to jump right into a practice quiz,
              check answers immediately, or add your own custom questions.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-2xl border border-emerald-400/20 bg-[#050A0C]/80 p-1.5"
            role="tablist"
            aria-label="Quiz sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "portal"}
              onClick={() => setView("portal")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                view === "portal"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              Quiz Portal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "custom"}
              onClick={() => setView("custom")}
              className={`lockin-press rounded-xl px-4 py-2 font-mono text-xs whitespace-nowrap shrink-0 ${
                view === "custom"
                  ? "bg-emerald-500 font-bold text-[#050A0C]"
                  : "text-slate-300 hover:text-[#ECFDF5]"
              }`}
            >
              Add Custom Questions ({customQuestions.length})
            </button>
          </div>
        </div>
      </header>

      {view === "portal" ? (
        <div key="quiz-portal" className="lockin-enter mt-8">
          {quizPhase === "browse" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5] sm:text-3xl">
                    Choose a Subject to Start Practicing
                  </h2>
                  <p className="mt-1 text-xs text-slate-300">
                    {allQuestions.length} total questions ready · {totalAttempts} quiz
                    attempt{totalAttempts === 1 ? "" : "s"} completed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView("custom")}
                  className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-[#050A0C]/80 px-4 py-2 font-mono text-xs text-emerald-300 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Question</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {availableSubjects.map((subj) => {
                  const qCount = allQuestions.filter(
                    (q) => q.subject.toLowerCase() === subj.toLowerCase()
                  ).length;
                  const customCount = customQuestions.filter(
                    (q) => q.subject.toLowerCase() === subj.toLowerCase()
                  ).length;
                  const prog = progressBySubject[subj];
                  const bestPct =
                    prog && prog.bestTotal > 0
                      ? Math.round((prog.bestScore / prog.bestTotal) * 100)
                      : null;

                  return (
                    <article
                      key={subj}
                      className="lockin-glass flex flex-col justify-between rounded-3xl p-6 transition-colors hover:border-emerald-400/55"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-xs text-emerald-300">
                          <span>
                            {qCount} question{qCount === 1 ? "" : "s"}
                            {customCount > 0 ? ` (${customCount} custom)` : ""}
                          </span>
                          {bestPct !== null && (
                            <span className="text-sky-300 tabular-nums">
                              Best: {prog.bestScore}/{prog.bestTotal} ({bestPct}%)
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 font-display-block text-2xl font-bold text-[#ECFDF5]">
                          {subj}
                        </h3>
                        <p className="mt-2 font-mono text-xs text-slate-300">
                          {prog
                            ? `Practiced ${prog.attempts} time${
                                prog.attempts === 1 ? "" : "s"
                              } · Last score ${prog.lastScore}/${prog.lastTotal}`
                            : "Starter MCQs ready — jump in anytime."}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center gap-2 border-t border-emerald-400/15 pt-4">
                        {qCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => startQuizForSubject(subj)}
                            className="lockin-press inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap"
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Start Quiz</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setFormSubject(subj);
                              setView("custom");
                            }}
                            className="lockin-press inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald-400/35 bg-[#050A0C]/80 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 hover:border-emerald-400 whitespace-nowrap"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add Questions First</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {quizPhase === "active" && (
            <div key={`active-${activeSubject}-${currentIndex}`} className="lockin-enter mx-auto max-w-3xl">
              {questionsForActive.length === 0 || !currentQuestion ? (
                <section className="lockin-glass rounded-3xl p-8 text-center">
                  <HelpCircle
                    className="mx-auto h-10 w-10 text-emerald-400"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 font-display-block text-2xl font-bold text-[#ECFDF5]">
                    No questions for {activeSubject} yet
                  </h2>
                  <p className="mt-2 text-sm text-slate-300">
                    Add your first custom question for this subject to practice it here.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubject(activeSubject);
                        setView("custom");
                      }}
                      className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-5 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Question</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuizPhase("browse")}
                      className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-[#050A0C]/80 px-5 py-2.5 font-mono text-xs text-slate-200 hover:border-emerald-400"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Back to Subjects</span>
                    </button>
                  </div>
                </section>
              ) : (
                <section className="lockin-glass rounded-3xl p-6 sm:p-8">
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-400/15 pb-4">
                    <button
                      type="button"
                      onClick={() => setQuizPhase("browse")}
                      className="lockin-press inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-[#050A0C]/80 px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-emerald-400 hover:text-[#ECFDF5]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>All Subjects</span>
                    </button>

                    <div className="flex items-center gap-4 font-mono text-xs">
                      <span className="text-emerald-300">
                        Question {currentIndex + 1} / {questionsForActive.length}
                      </span>
                      <span className="font-bold text-[#ECFDF5] tabular-nums">
                        Score: {currentScore}
                      </span>
                    </div>
                  </div>

                  {/* Smooth GPU Progress Strip */}
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/80">
                    <div
                      className="h-full w-full origin-left bg-emerald-400 transition-transform duration-300 ease-out"
                      style={{
                        transform: `scaleX(${
                          (currentIndex + (hasAnsweredCurrent ? 1 : 0)) /
                          questionsForActive.length
                        })`,
                      }}
                    />
                  </div>

                  <div className="mt-5">
                    <p className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
                      {activeSubject}
                      {currentQuestion.isCustom ? " · Custom Question" : ""}
                    </p>
                    <h2 className="mt-2 font-display-block text-2xl leading-snug font-bold text-[#ECFDF5] sm:text-3xl">
                      {currentQuestion.question}
                    </h2>
                  </div>

                  {/* Answer Choices */}
                  <div className="mt-6 space-y-3">
                    {currentQuestion.options.map((opt, idx) => {
                      const isCorrect = idx === currentQuestion.correctIndex;
                      const isPicked = idx === selectedOption;

                      let tone =
                        "border-emerald-400/25 bg-[#050A0C]/80 text-[#ECFDF5] hover:border-emerald-400 hover:bg-emerald-950/35";
                      if (hasAnsweredCurrent) {
                        if (isCorrect) {
                          tone =
                            "border-emerald-400 bg-emerald-500/25 text-[#ECFDF5]";
                        } else if (isPicked) {
                          tone = "border-red-400 bg-red-500/20 text-red-200";
                        } else {
                          tone =
                            "border-emerald-400/15 bg-[#050A0C]/55 text-slate-400";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={hasAnsweredCurrent}
                          onClick={() => handleSelectAnswer(idx)}
                          className={`lockin-press flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm transition-colors ${tone}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-[#050A0C]/80 font-mono text-xs font-bold text-emerald-300">
                              {OPTION_LETTERS[idx]}
                            </span>
                            <span className="font-medium">{opt}</span>
                          </div>
                          {hasAnsweredCurrent && isCorrect && (
                            <CheckCircle2
                              className="h-5 w-5 shrink-0 text-emerald-400"
                              aria-hidden="true"
                            />
                          )}
                          {hasAnsweredCurrent && isPicked && !isCorrect && (
                            <XCircle
                              className="h-5 w-5 shrink-0 text-red-400"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant Feedback & Next */}
                  {hasAnsweredCurrent && (
                    <div className="lockin-pop mt-6 rounded-2xl border border-emerald-400/25 bg-[#050A0C]/85 p-4">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <p
                            className={`font-mono text-xs font-bold uppercase ${
                              selectedOption === currentQuestion.correctIndex
                                ? "text-emerald-400"
                                : "text-orange-300"
                            }`}
                          >
                            {selectedOption === currentQuestion.correctIndex
                              ? "Nice! That's right."
                              : `Close — Answer is ${
                                  OPTION_LETTERS[currentQuestion.correctIndex]
                                }: ${currentQuestion.options[currentQuestion.correctIndex]}`}
                          </p>
                          {currentQuestion.explanation && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-300">
                              {currentQuestion.explanation}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={handleNextOrFinish}
                          className="lockin-press inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-5 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap shrink-0"
                        >
                          <span>
                            {currentIndex + 1 < questionsForActive.length
                              ? "Next Question"
                              : "See Results"}
                          </span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {quizPhase === "results" && (
            <div key="quiz-results" className="lockin-pop mx-auto max-w-3xl space-y-6">
              <section className="lockin-glass rounded-3xl p-8 text-center">
                <Award
                  className="mx-auto h-12 w-12 text-emerald-400"
                  aria-hidden="true"
                />
                <p className="mt-3 font-mono text-xs tracking-widest text-emerald-400 uppercase">
                  {activeSubject} · Quiz Complete
                </p>
                <div className="mt-2 font-mono text-5xl font-bold tabular-nums text-[#ECFDF5] sm:text-6xl">
                  {currentScore} / {questionsForActive.length}
                </div>
                <p className="mt-2 font-mono text-sm text-emerald-300 tabular-nums">
                  {questionsForActive.length > 0
                    ? Math.round((currentScore / questionsForActive.length) * 100)
                    : 0}
                  % score · Progress saved on your device
                </p>
                <p className="mx-auto mt-3 max-w-md text-sm text-slate-300">
                  {currentScore === questionsForActive.length
                    ? "Awesome job — you nailed every single question!"
                    : currentScore >= Math.ceil(questionsForActive.length / 2)
                      ? "Solid effort! Review any missed items below or retry to hit 100%."
                      : "Good warm-up! Check the answers below and give it another try."}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-6 py-3 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Retry Quiz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizPhase("browse")}
                    className="lockin-press inline-flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-[#050A0C]/80 px-6 py-3 font-mono text-xs text-slate-200 hover:border-emerald-400 hover:text-[#ECFDF5] whitespace-nowrap"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Pick Another Subject</span>
                  </button>
                </div>
              </section>

              {/* Review Answers */}
              <section className="lockin-glass rounded-3xl p-6">
                <h3 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                  Answer Review
                </h3>
                <div className="mt-4 space-y-3">
                  {questionsForActive.map((q, idx) => {
                    const picked = answers[q.id];
                    const isRight = picked === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="lockin-glass-subtle rounded-2xl p-4 text-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-semibold text-[#ECFDF5]">
                            {idx + 1}. {q.question}
                          </p>
                          {isRight ? (
                            <CheckCircle2
                              className="h-5 w-5 shrink-0 text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="h-5 w-5 shrink-0 text-red-400"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p className="mt-2 font-mono text-xs text-emerald-300">
                          Correct: {OPTION_LETTERS[q.correctIndex]}.{" "}
                          {q.options[q.correctIndex]}
                        </p>
                        {!isRight && picked !== undefined && (
                          <p className="mt-1 font-mono text-xs text-red-300">
                            Your pick: {OPTION_LETTERS[picked]}. {q.options[picked]}
                          </p>
                        )}
                        {q.explanation && (
                          <p className="mt-1.5 text-xs text-slate-300">
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      ) : (
        <div key="quiz-custom" className="lockin-enter mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Add Custom Question Form */}
          <section className="lockin-glass rounded-3xl p-6 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 uppercase">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Custom Quiz Question</span>
            </div>

            <form onSubmit={handleCreateCustomQuestion} className="mt-4 space-y-4">
              <div>
                <label htmlFor="q-subject" className="block text-xs text-slate-300">
                  1st-Year Subject
                </label>
                <input
                  id="q-subject"
                  type="text"
                  required
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  placeholder="e.g., Engineering Physics"
                  className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FIRST_YEAR_ENGINEERING_SUBJECTS.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setFormSubject(subj)}
                      className={`lockin-press rounded-xl border px-2.5 py-1 font-mono text-[11px] ${
                        formSubject === subj
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-emerald-400/20 bg-[#050A0C]/75 text-slate-300 hover:text-[#ECFDF5]"
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="q-prompt" className="block text-xs text-slate-300">
                  Question Prompt
                </label>
                <textarea
                  id="q-prompt"
                  rows={3}
                  required
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  placeholder="Write your practice question here..."
                  className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-opt-a" className="block text-[11px] text-slate-300">
                    Option A
                  </label>
                  <input
                    id="q-opt-a"
                    type="text"
                    required
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="Choice A"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-1.5 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="q-opt-b" className="block text-[11px] text-slate-300">
                    Option B
                  </label>
                  <input
                    id="q-opt-b"
                    type="text"
                    required
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="Choice B"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-1.5 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="q-opt-c" className="block text-[11px] text-slate-300">
                    Option C
                  </label>
                  <input
                    id="q-opt-c"
                    type="text"
                    required
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    placeholder="Choice C"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-1.5 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="q-opt-d" className="block text-[11px] text-slate-300">
                    Option D
                  </label>
                  <input
                    id="q-opt-d"
                    type="text"
                    required
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    placeholder="Choice D"
                    className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-1.5 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs text-slate-300">Correct Answer</span>
                <div className="mt-1.5 grid grid-cols-4 gap-2 font-mono text-xs">
                  {([0, 1, 2, 3] as const).map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCorrectIndex(idx)}
                      className={`lockin-press rounded-xl border py-2 ${
                        correctIndex === idx
                          ? "border-emerald-400 bg-emerald-500 font-bold text-[#050A0C]"
                          : "border-emerald-400/20 bg-[#050A0C]/80 text-slate-300 hover:text-[#ECFDF5]"
                      }`}
                    >
                      Option {OPTION_LETTERS[idx]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="q-exp" className="block text-xs text-slate-300">
                  Short Explanation (optional)
                </label>
                <input
                  id="q-exp"
                  type="text"
                  value={formExplanation}
                  onChange={(e) => setFormExplanation(e.target.value)}
                  placeholder="Why this answer is right..."
                  className="mt-1 w-full rounded-xl border border-emerald-400/25 bg-[#050A0C]/85 px-3 py-2 text-sm text-[#ECFDF5] focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="lockin-press inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-[#050A0C] uppercase hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Save Question</span>
              </button>

              {savedNotice && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/35 px-3 py-2 font-mono text-xs text-emerald-300">
                  <span>{savedNotice}</span>
                  <button
                    type="button"
                    onClick={() => startQuizForSubject(formSubject.trim())}
                    className="font-bold text-[#ECFDF5] underline hover:text-emerald-300"
                  >
                    Start Quiz
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* Saved Custom Questions List */}
          <section className="lockin-glass rounded-3xl p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display-block text-2xl font-bold text-[#ECFDF5]">
                  Your Custom Questions
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Custom questions appear inside their subject quiz automatically.
                </p>
              </div>
              <span className="font-mono text-xs text-emerald-400">
                {customQuestions.length} custom
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {customQuestions.length === 0 ? (
                <div className="lockin-glass-subtle rounded-2xl p-6 text-center font-mono text-xs text-slate-300">
                  No custom questions added yet. Create one on the left to add it to your
                  1st-year engineering quiz bank!
                </div>
              ) : (
                customQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="lockin-glass-subtle flex items-start justify-between gap-3 rounded-2xl p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs text-emerald-300">{q.subject}</p>
                      <p className="mt-1 font-semibold text-[#ECFDF5]">{q.question}</p>
                      <p className="mt-1.5 font-mono text-xs text-slate-300">
                        Answer: {OPTION_LETTERS[q.correctIndex]}.{" "}
                        {q.options[q.correctIndex]}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${q.question}`}
                      onClick={() => onDeleteCustomQuestion(q.id)}
                      className="lockin-press rounded-xl border border-emerald-400/20 p-2 text-slate-400 hover:border-red-400 hover:text-red-400 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
