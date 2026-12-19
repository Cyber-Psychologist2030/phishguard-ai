import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, BookOpen } from 'lucide-react';
import { getLearningModulesLocal, submitQuizLocal } from '../lib/localStore';
import { useAuth } from '../context/AuthContext';
import { Button, Surface } from '../components/ui/primitives';
import type { LearningModuleItem } from '../types/api';

interface QuizFeedbackResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  rewardUnlocked: boolean;
  feedback: Array<{
    id: string;
    correct: boolean;
    selectedIndex: number;
    correctIndex: number;
    explanation: string;
  }>;
}

export function LearningPage() {
  const { profile, refreshProfile } = useAuth();
  const [version, setVersion] = useState(0);
  const [selected, setSelected] = useState<LearningModuleItem | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<QuizFeedbackResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const modules = useMemo(() => {
    void version;
    return profile ? getLearningModulesLocal(profile.id) : [];
  }, [profile, version]);

  const openModule = (mod: LearningModuleItem) => {
    setSelected(mod);
    setAnswers({});
    setQuizResult(null);
    setError(null);
  };

  const handleSubmitQuiz = () => {
    if (!profile || !selected) return;
    const answerArray = selected.quiz.map((_, idx) => answers[idx]);
    if (answerArray.some((a) => a === undefined)) {
      setError('Please answer every quiz question before submitting.');
      return;
    }
    setError(null);
    const result = submitQuizLocal(profile, selected.id, answerArray);
    setQuizResult(result);
    setVersion((v) => v + 1);
    refreshProfile();
  };

  if (selected) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Modules
        </button>

        <Surface className="p-6 sm:p-8">
          <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
            {selected.category} · {selected.difficulty} · {selected.durationMinutes} min · {selected.points} pts
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {selected.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {selected.summary}
          </p>

          <div className="mt-8 space-y-6 border-t border-slate-200 pt-6 dark:border-[#1B2C47]">
            {selected.sections.map((section, idx) => (
              <div key={idx} className="space-y-2">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {String(idx + 1).padStart(2, '0')}. {section.heading}
                </h2>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {section.body}
                </p>
                {section.example && (
                  <p className="rounded-lg bg-slate-100 px-3.5 py-2 font-mono text-xs text-slate-800 dark:bg-[#08101E] dark:text-cyan-300">
                    {section.example}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Surface>

        <Surface className="p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Knowledge Check
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Score 70% or higher to pass and unlock points saved in local storage.
          </p>

          <div className="mt-6 space-y-6">
            {selected.quiz.map((q, qIdx) => {
              const fb = quizResult?.feedback[qIdx];
              return (
                <div key={q.id} className="space-y-3 border-b border-slate-200 pb-6 last:border-b-0 last:pb-0 dark:border-[#1B2C47]">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isPicked = answers[qIdx] === oIdx;
                      const isCorrect = fb && fb.correctIndex === oIdx;
                      const isWrongPick = fb && isPicked && !fb.correct;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={Boolean(quizResult)}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                            isCorrect
                              ? 'border-teal-500 bg-teal-500/10 text-teal-800 dark:text-teal-200'
                              : isWrongPick
                                ? 'border-red-500 bg-red-500/10 text-red-800 dark:text-red-200'
                                : isPicked
                                  ? 'border-cyan-500 bg-cyan-500/10 text-slate-900 dark:text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#223656] dark:bg-[#08101E] dark:text-slate-300 dark:hover:bg-[#101E35]'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />}
                          {isWrongPick && <XCircle className="h-4 w-4 shrink-0 text-red-500" />}
                        </button>
                      );
                    })}
                  </div>
                  {fb && (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {fb.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {quizResult ? (
            <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1B2C47]">
              <div>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Score: {quizResult.score}/{quizResult.totalQuestions} ({quizResult.percentage}%)
                </p>
                <p className={`text-sm ${quizResult.passed ? 'text-teal-600 dark:text-teal-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {quizResult.passed
                    ? quizResult.rewardUnlocked
                      ? 'Passed! New reward badge and points added to your profile.'
                      : 'Passed! Great review.'
                    : 'Below 70% — review the explanations above and try again.'}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setAnswers({});
                  setQuizResult(null);
                }}
              >
                Retake Quiz
              </Button>
            </div>
          ) : (
            <div className="mt-6 flex justify-end">
              <Button type="button" onClick={handleSubmitQuiz}>
                Submit Quiz
              </Button>
            </div>
          )}
        </Surface>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Awareness & Learning Center
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Practical lessons and short quizzes to recognize phishing tactics before they cause harm.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => (
          <Surface key={mod.id} className="flex flex-col justify-between p-6">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {mod.category} · {mod.difficulty} · {mod.durationMinutes} min
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {mod.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {mod.summary}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-[#1B2C47]">
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {mod.passed ? (
                  <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Passed ({mod.bestPercentage}%)
                  </span>
                ) : (
                  `${mod.points} pts`
                )}
              </span>
              <Button
                type="button"
                size="sm"
                variant={mod.passed ? 'secondary' : 'primary'}
                onClick={() => openModule(mod)}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {mod.passed ? 'Review' : 'Start Module'}
              </Button>
            </div>
          </Surface>
        ))}
      </div>
    </div>
  );
}
