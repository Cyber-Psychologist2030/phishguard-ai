import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { HOME_QUIZ_QUESTIONS } from '../../data/homepageData';
import { cn } from '../../lib/utils';

export function HomeQuiz() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const current = HOME_QUIZ_QUESTIONS[index];
  const progressPct = completed
    ? 100
    : Math.round(((index + (selected !== null ? 1 : 0)) / HOME_QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (optionIdx: number) => {
    if (selected !== null) return;
    setSelected(optionIdx);
    if (optionIdx === current.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= HOME_QUIZ_QUESTIONS.length) {
      setCompleted(true);
    } else {
      setIndex((prev) => prev + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setCompleted(false);
  };

  return (
    <section id="quiz" className="scroll-mt-20 border-t border-slate-200/80 py-20 dark:border-[#16243B]">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            No account required · Interactive knowledge check
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Test your phishing spotting skills
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Six practical questions covering URL traps, HTTPS myths, spoofed headers, and everyday
            online safety habits.
          </p>
        </div>

        <div className="pg-glass mt-8 rounded-2xl border border-slate-200 p-6 shadow-sm sm:p-8 dark:border-[#1B2C47]">
          {/* Progress header */}
          <div className="mb-6 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium tabular-nums">
                {completed
                  ? 'Quiz Complete'
                  : `Question ${index + 1} of ${HOME_QUIZ_QUESTIONS.length}`}
              </span>
              <span className="font-mono tabular-nums text-cyan-700 dark:text-cyan-400">
                Score: {score} / {HOME_QUIZ_QUESTIONS.length}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#162640]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {!completed ? (
            <div className="space-y-5">
              <h3 className="font-display text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-white">
                {current.question}
              </h3>

              <div className="space-y-2.5">
                {current.options.map((option, optIdx) => {
                  const isAnswered = selected !== null;
                  const isCorrect = optIdx === current.correctIndex;
                  const isChosen = optIdx === selected;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(optIdx)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors',
                        !isAnswered &&
                          'border-slate-200 bg-white/80 text-slate-800 hover:border-cyan-500/60 hover:bg-cyan-500/5 dark:border-[#223654] dark:bg-[#081224]/70 dark:text-slate-100',
                        isAnswered &&
                          isCorrect &&
                          'border-teal-500 bg-teal-500/10 text-teal-950 dark:text-teal-100',
                        isAnswered &&
                          isChosen &&
                          !isCorrect &&
                          'border-red-500 bg-red-500/10 text-red-950 dark:text-red-100',
                        isAnswered &&
                          !isCorrect &&
                          !isChosen &&
                          'border-slate-200/70 opacity-60 dark:border-[#1B2C47]',
                      )}
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="flex-1 leading-relaxed">{option}</span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                      )}
                      {isAnswered && isChosen && !isCorrect && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="pg-animate-enter space-y-4 border-t border-slate-200 pt-5 dark:border-[#1B2C47]">
                  <div className="space-y-1">
                    <p
                      className={cn(
                        'text-sm font-semibold',
                        selected === current.correctIndex
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-amber-700 dark:text-amber-400',
                      )}
                    >
                      {selected === current.correctIndex
                        ? 'Correct!'
                        : `Not quite — the correct answer is ${String.fromCharCode(65 + current.correctIndex)}.`}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {current.explanation}
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-medium text-white transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
                    >
                      {index + 1 >= HOME_QUIZ_QUESTIONS.length ? 'View Final Score' : 'Next Question'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="pg-animate-enter space-y-5 py-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <p className="font-mono text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {score} / {HOME_QUIZ_QUESTIONS.length}
                </p>
                <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  {score === HOME_QUIZ_QUESTIONS.length
                    ? 'Sharp instincts — you caught every phishing clue.'
                    : score >= 4
                      ? 'Strong defense foundation. Review the few details you missed.'
                      : 'Good practice run. Try the Awareness Center modules to build confidence.'}
                </p>
                <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-300">
                  Want to save quiz progress and earn training badges? Sign in to open the full
                  6-module Awareness Center inside your workspace.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-[#243857] dark:bg-[#0B1526] dark:text-slate-200 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restart Quiz
                </button>
                <Link
                  to="/app/learning"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-600 px-5 text-sm font-medium text-white hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 whitespace-nowrap"
                >
                  Open Awareness Center
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
