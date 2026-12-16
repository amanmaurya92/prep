import { useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, ExternalLink } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { getQuestionById } from '../lib/contentLoader';
import { todayIsoDate } from '../lib/storage';
import type { DsaQuestion, ProblemStatus, QuestionProgress } from '../types';
import { DifficultyBadge, StatusBadge } from './StatusBadge';

interface RevisionItem {
  question: DsaQuestion;
  progress: QuestionProgress;
}

export function RevisionQueue({ onSelectQuestion }: { onSelectQuestion: (q: DsaQuestion) => void }) {
  const { progress, completeRevision, setQuestionRevisionDate } = useProgress();
  const [rescheduleDates, setRescheduleDates] = useState<Record<string, string>>({});
  const today = todayIsoDate();

  const { overdue, dueToday, upcoming, unscheduledRevisit } = useMemo(() => {
    const overdueList: RevisionItem[] = [];
    const dueTodayList: RevisionItem[] = [];
    const upcomingList: RevisionItem[] = [];
    const unscheduledList: RevisionItem[] = [];

    for (const qp of Object.values(progress.questionProgress)) {
      const q = getQuestionById(qp.questionId);
      if (!q) continue;

      if (qp.nextRevisionDate) {
        if (qp.nextRevisionDate < today) {
          overdueList.push({ question: q, progress: qp });
        } else if (qp.nextRevisionDate === today) {
          dueTodayList.push({ question: q, progress: qp });
        } else {
          upcomingList.push({ question: q, progress: qp });
        }
      } else if (qp.status === 'Revisit') {
        unscheduledList.push({ question: q, progress: qp });
      }
    }

    const byDate = (a: RevisionItem, b: RevisionItem) =>
      (a.progress.nextRevisionDate ?? '').localeCompare(b.progress.nextRevisionDate ?? '');

    overdueList.sort(byDate);
    dueTodayList.sort(byDate);
    upcomingList.sort(byDate);

    return {
      overdue: overdueList,
      dueToday: dueTodayList,
      upcoming: upcomingList,
      unscheduledRevisit: unscheduledList,
    };
  }, [progress.questionProgress, today]);

  const handleComplete = (item: RevisionItem, nextStatus: ProblemStatus) => {
    const nextDate = rescheduleDates[item.question.id] || null;
    completeRevision(item.question.id, item.question.name, nextDate, nextStatus);
  };

  const renderGroup = (title: string, badgeClass: string, items: RevisionItem[]) => (
    <section className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 text-xs font-medium rounded border ${badgeClass}`}>
            {title}
          </span>
          <span className="text-xs text-zinc-500">{items.length}</span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-4 text-xs text-zinc-500 dark:text-zinc-400">No questions in this queue.</div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {items.map((item) => (
            <div
              key={item.question.id}
              className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => onSelectQuestion(item.question)}
                    className="text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:underline text-left"
                  >
                    {item.question.name}
                  </button>
                  <DifficultyBadge difficulty={item.question.difficulty} />
                  <StatusBadge status={item.progress.status} />
                  <a
                    href={item.question.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    aria-label="Open problem"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="text-xs text-zinc-500">
                  {item.question.topic} · Scheduled:{' '}
                  {item.progress.nextRevisionDate ?? 'Unscheduled (marked Revisit)'}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={rescheduleDates[item.question.id] ?? ''}
                  onChange={(e) =>
                    setRescheduleDates((prev) => ({ ...prev, [item.question.id]: e.target.value }))
                  }
                  title="Optional next revision date"
                  className="px-2 py-1 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
                />
                {!item.progress.nextRevisionDate ? (
                  <button
                    onClick={() => {
                      const d = rescheduleDates[item.question.id];
                      if (d) setQuestionRevisionDate(item.question.id, item.question.name, d);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    Schedule
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => handleComplete(item, 'Solved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:opacity-90"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Done (Solved)
                    </button>
                    <button
                      onClick={() => handleComplete(item, 'Mastered')}
                      className="px-2.5 py-1.5 text-xs font-medium rounded border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 hover:opacity-90"
                    >
                      Mark Mastered
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-4">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Revision queue is driven by your manually selected revision dates. Pick a future date in the
        date box before clicking &ldquo;Done&rdquo; to schedule the next review cycle.
      </p>
      {renderGroup(
        'Overdue',
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900',
        overdue,
      )}
      {renderGroup(
        'Due Today',
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
        dueToday,
      )}
      {renderGroup(
        'Upcoming',
        'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900',
        upcoming,
      )}
      {unscheduledRevisit.length > 0 &&
        renderGroup(
          'Marked Revisit (No Date)',
          'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
          unscheduledRevisit,
        )}
    </div>
  );
}
