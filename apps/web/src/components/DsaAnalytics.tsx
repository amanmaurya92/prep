import { useMemo } from 'react';
import { useProgress } from '../hooks/useProgress';
import { getAllQuestions } from '../lib/contentLoader';
import type { Difficulty } from '../types';

export function DsaAnalytics() {
  const { progress } = useProgress();
  const questions = useMemo(() => getAllQuestions(), []);

  const summary = useMemo(() => {
    let solved = 0;
    let mastered = 0;
    let revisit = 0;
    let attempted = 0;

    const byDifficulty: Record<Difficulty, { total: number; solvedOrMastered: number }> = {
      Easy: { total: 0, solvedOrMastered: 0 },
      Medium: { total: 0, solvedOrMastered: 0 },
      Hard: { total: 0, solvedOrMastered: 0 },
    };

    const byTopic = new Map<string, { total: number; solved: number; mastered: number }>();

    for (const q of questions) {
      byDifficulty[q.difficulty].total += 1;
      const t = byTopic.get(q.topic) ?? { total: 0, solved: 0, mastered: 0 };
      t.total += 1;

      const status = progress.questionProgress[q.id]?.status ?? 'Not Started';
      if (status === 'Solved') {
        solved += 1;
        t.solved += 1;
        byDifficulty[q.difficulty].solvedOrMastered += 1;
      } else if (status === 'Mastered') {
        mastered += 1;
        t.mastered += 1;
        byDifficulty[q.difficulty].solvedOrMastered += 1;
      } else if (status === 'Revisit') {
        revisit += 1;
      } else if (status === 'Attempted') {
        attempted += 1;
      }

      byTopic.set(q.topic, t);
    }

    return {
      total: questions.length,
      solved,
      mastered,
      revisit,
      attempted,
      byDifficulty,
      topics: Array.from(byTopic.entries()).sort((a, b) => a[0].localeCompare(b[0])),
    };
  }, [questions, progress.questionProgress]);

  const dsaActivities = useMemo(
    () =>
      progress.activities
        .filter((a) => a.type === 'status' || a.type === 'attempt' || a.type === 'revision')
        .slice(0, 10),
    [progress.activities],
  );

  return (
    <div className="space-y-6">
      {/* Top counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">Total Questions</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {summary.total}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">Solved</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
            {summary.solved}
          </div>
          <div className="text-[11px] text-zinc-500">Tracked separately from Mastered</div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">Mastered</div>
          <div className="mt-1 text-2xl font-semibold text-violet-600 dark:text-violet-400">
            {summary.mastered}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">To Revisit</div>
          <div className="mt-1 text-2xl font-semibold text-amber-600 dark:text-amber-400">
            {summary.revisit}
          </div>
        </div>
      </div>

      {/* Difficulty Distribution */}
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Difficulty Distribution (Solved + Mastered)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((diff) => {
            const d = summary.byDifficulty[diff];
            const pct = d.total > 0 ? Math.round((d.solvedOrMastered / d.total) * 100) : 0;
            return (
              <div key={diff} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{diff}</span>
                  <span className="text-zinc-500">
                    {d.solvedOrMastered} / {d.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-zinc-900 dark:bg-zinc-100"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Topic-wise Performance */}
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Topic-wise Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {summary.topics.map(([topic, data]) => {
            const done = data.solved + data.mastered;
            const pct = data.total > 0 ? Math.round((done / data.total) * 100) : 0;
            return (
              <div key={topic} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-800 dark:text-zinc-200 font-medium">{topic}</span>
                  <span className="text-zinc-500">
                    {done}/{data.total} ({data.mastered} mastered)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-zinc-800 dark:bg-zinc-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent DSA Activity */}
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Recent DSA Activity
        </h3>
        {dsaActivities.length === 0 ? (
          <p className="text-xs text-zinc-500">No DSA activity recorded yet.</p>
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {dsaActivities.map((a) => (
              <li key={a.id} className="py-2 flex items-center justify-between text-xs">
                <span className="text-zinc-700 dark:text-zinc-300">{a.description}</span>
                <span className="text-zinc-400 shrink-0 ml-3">{a.timestamp.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
