import { useMemo, useState } from 'react';
import { DsaAnalytics } from '../components/DsaAnalytics';
import { MarkdownViewer } from '../components/MarkdownViewer';
import { useProgress } from '../hooks/useProgress';
import { getMarkdownDocsByPrefix } from '../lib/contentLoader';

export function AnalyticsPage() {
  const { progress } = useProgress();
  const planningDocs = useMemo(() => getMarkdownDocsByPrefix('planning'), []);
  const [selectedDocPath, setSelectedDocPath] = useState(planningDocs[0]?.path ?? '');
  const activeDoc = planningDocs.find((d) => d.path === selectedDocPath) ?? planningDocs[0];

  const totalStudyMinutes = useMemo(
    () => progress.studySessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    [progress.studySessions],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Progress &amp; Analytics
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Real preparation metrics calculated from your LocalStorage records, alongside planning
          documents.
        </p>
      </div>

      {/* Consistency Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">Total Study Hours</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {(totalStudyMinutes / 60).toFixed(1)}h
          </div>
          <div className="text-[11px] text-zinc-500">
            Across {progress.studySessions.length} logged sessions
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">Total DSA Attempts Logged</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {Object.values(progress.questionProgress).reduce(
              (acc, q) => acc + q.attempts.length,
              0,
            )}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500">Deadlines Completed</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {progress.deadlines.filter((d) => d.completed).length} / {progress.deadlines.length}
          </div>
        </div>
      </div>

      <DsaAnalytics />

      {/* Planning Docs */}
      {planningDocs.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Planning &amp; Roadmap Documents
          </h2>
          <div className="flex flex-wrap gap-2">
            {planningDocs.map((doc) => (
              <button
                key={doc.path}
                onClick={() => setSelectedDocPath(doc.path)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border ${
                  activeDoc?.path === doc.path
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {doc.title}
              </button>
            ))}
          </div>
          {activeDoc && (
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
              <div className="mb-3 pb-2 border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-500">
                {activeDoc.path}
              </div>
              <MarkdownViewer content={activeDoc.content} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
