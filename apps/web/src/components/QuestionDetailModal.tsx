import React, { useMemo, useState } from 'react';
import { ExternalLink, FileCode2, History, Plus, X } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { getSolutionSource } from '../lib/contentLoader';
import { todayIsoDate } from '../lib/storage';
import type { DsaQuestion, ProblemStatus } from '../types';
import { DifficultyBadge, StatusBadge } from './StatusBadge';

const STATUSES: ProblemStatus[] = ['Not Started', 'Attempted', 'Solved', 'Revisit', 'Mastered'];

export function QuestionDetailModal({
  question,
  onClose,
}: {
  question: DsaQuestion | null;
  onClose: () => void;
}) {
  const { progress, addQuestionAttempt, updateQuestionNotes, setQuestionRevisionDate } =
    useProgress();

  const [attemptDate, setAttemptDate] = useState(todayIsoDate());
  const [timeTaken, setTimeTaken] = useState('30');
  const [hintsNeeded, setHintsNeeded] = useState(false);
  const [mistakes, setMistakes] = useState('');
  const [attemptNotes, setAttemptNotes] = useState('');
  const [nextRevisionDate, setNextRevisionDate] = useState('');
  const [statusAfter, setStatusAfter] = useState<ProblemStatus>('Solved');
  const [showSolution, setShowSolution] = useState(false);

  const qProgress = question ? progress.questionProgress[question.id] : undefined;
  const solutionSource = useMemo(
    () => (question?.solutionPath ? getSolutionSource(question.solutionPath) : null),
    [question?.solutionPath],
  );

  if (!question) return null;

  const handleAddAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Number(timeTaken) || 1);
    addQuestionAttempt(question.id, question.name, {
      date: attemptDate,
      timeTakenMinutes: mins,
      hintsNeeded,
      mistakes,
      notes: attemptNotes,
      nextRevisionDate: nextRevisionDate || null,
      statusAfterAttempt: statusAfter,
    });
    setMistakes('');
    setAttemptNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {question.name}
              </h2>
              <DifficultyBadge difficulty={question.difficulty} />
              <StatusBadge status={qProgress?.status ?? 'Not Started'} />
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {question.platform} · {question.topic} / {question.subtopic} · ID:{' '}
              <code className="text-[11px]">{question.id}</code>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Links & Revision Date */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <a
                href={question.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open on {question.platform}
              </a>
              {question.solutionPath && (
                <button
                  onClick={() => setShowSolution((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  {showSolution ? 'Hide C++ Solution' : 'View C++ Solution'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label className="text-zinc-500 dark:text-zinc-400">Next Revision:</label>
              <input
                type="date"
                value={qProgress?.nextRevisionDate ?? ''}
                onChange={(e) =>
                  setQuestionRevisionDate(question.id, question.name, e.target.value || null)
                }
                className="px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          {showSolution && (
            <div className="rounded-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <div className="px-3 py-1.5 text-[11px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-700">
                {question.solutionPath}
              </div>
              {solutionSource ? (
                <pre className="p-3 text-xs overflow-x-auto bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200">
                  <code>{solutionSource}</code>
                </pre>
              ) : (
                <div className="p-3 text-xs text-zinc-500">
                  Solution file not found at <code>{question.solutionPath}</code>.
                </div>
              )}
            </div>
          )}

          {/* General Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Personal Notes
            </label>
            <textarea
              rows={2}
              value={qProgress?.notes ?? ''}
              onChange={(e) => updateQuestionNotes(question.id, e.target.value)}
              placeholder="Key insight, time/space complexity, edge cases..."
              className="w-full px-3 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
            />
          </div>

          {/* Record New Attempt */}
          <form
            onSubmit={handleAddAttempt}
            className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-3"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
              Record New Attempt
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Attempt Date</label>
                <input
                  type="date"
                  value={attemptDate}
                  onChange={(e) => setAttemptDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Time Taken (min)</label>
                <input
                  type="number"
                  min={1}
                  value={timeTaken}
                  onChange={(e) => setTimeTaken(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">Status After Attempt</label>
                <select
                  value={statusAfter}
                  onChange={(e) => setStatusAfter(e.target.value as ProblemStatus)}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Next Revision Date (optional)
                </label>
                <input
                  type="date"
                  value={nextRevisionDate}
                  onChange={(e) => setNextRevisionDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={hintsNeeded}
                    onChange={(e) => setHintsNeeded(e.target.checked)}
                  />
                  <span>Hints / Editorial needed</span>
                </label>
              </div>
            </div>

            <input
              type="text"
              value={mistakes}
              onChange={(e) => setMistakes(e.target.value)}
              placeholder="Mistakes made (e.g., off-by-one, missed empty input)"
              className="w-full px-2.5 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            />

            <textarea
              rows={2}
              value={attemptNotes}
              onChange={(e) => setAttemptNotes(e.target.value)}
              placeholder="Notes for this attempt..."
              className="w-full px-2.5 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            />

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              <Plus className="w-3.5 h-3.5" />
              Save Attempt
            </button>
          </form>

          {/* Attempt History */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <History className="w-3.5 h-3.5" />
              <span>Attempt History ({qProgress?.attempts.length ?? 0})</span>
            </div>

            {!qProgress || qProgress.attempts.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No attempts recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {qProgress.attempts.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        Attempt #{a.attemptNumber} · {a.date} · {a.timeTakenMinutes} min
                      </span>
                      <div className="flex items-center gap-2">
                        {a.hintsNeeded && (
                          <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                            Hints used
                          </span>
                        )}
                        <StatusBadge status={a.statusAfterAttempt} />
                      </div>
                    </div>
                    {a.mistakes && (
                      <div className="text-rose-700 dark:text-rose-300">
                        <strong>Mistakes:</strong> {a.mistakes}
                      </div>
                    )}
                    {a.notes && <div className="text-zinc-600 dark:text-zinc-400">{a.notes}</div>}
                    {a.nextRevisionDate && (
                      <div className="text-[11px] text-zinc-500">
                        Scheduled revision: {a.nextRevisionDate}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
