import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  BarChart2,
  ClipboardList,
  ExternalLink,
  FileCode2,
  ListChecks,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { getAllSheets, getQuestionsForSheet } from '../lib/contentLoader';
import type { Difficulty, DsaQuestion, ProblemStatus } from '../types';
import { DsaAnalytics } from '../components/DsaAnalytics';
import { QuestionDetailModal } from '../components/QuestionDetailModal';
import { RevisionQueue } from '../components/RevisionQueue';
import { DifficultyBadge } from '../components/StatusBadge';

type DsaTab = 'problems' | 'revisions' | 'analytics';
type SortOption = 'sheet' | 'name' | 'difficulty' | 'status' | 'revision';

const STATUSES: ProblemStatus[] = ['Not Started', 'Attempted', 'Solved', 'Revisit', 'Mastered'];
const DIFFICULTY_RANK: Record<Difficulty, number> = { Easy: 1, Medium: 2, Hard: 3 };
const STATUS_RANK: Record<ProblemStatus, number> = {
  'Not Started': 1,
  Attempted: 2,
  Revisit: 3,
  Solved: 4,
  Mastered: 5,
};

export function DsaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as DsaTab) || 'problems';
  const [activeTab, setActiveTab] = useState<DsaTab>(
    ['problems', 'revisions', 'analytics'].includes(initialTab) ? initialTab : 'problems',
  );

  const sheets = useMemo(() => getAllSheets(), []);
  const [selectedSheetId, setSelectedSheetId] = useState<string>(sheets[0]?.id ?? 'all');
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ProblemStatus>('All');
  const [sortBy, setSortBy] = useState<SortOption>('sheet');
  const [selectedQuestion, setSelectedQuestion] = useState<DsaQuestion | null>(null);

  const { progress, updateQuestionStatus } = useProgress();

  const switchTab = (tab: DsaTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'problems' ? {} : { tab });
  };

  const sheetQuestions = useMemo(
    () => getQuestionsForSheet(selectedSheetId),
    [selectedSheetId],
  );

  const currentSheet = useMemo(
    () => sheets.find((s) => s.id === selectedSheetId),
    [sheets, selectedSheetId],
  );

  const topics = useMemo(() => {
    const set = new Set<string>(sheetQuestions.map((q) => q.topic));
    return ['All', ...Array.from(set).sort()];
  }, [sheetQuestions]);

  const sheetStats = useMemo(() => {
    let solvedOrMastered = 0;
    for (const q of sheetQuestions) {
      const st = progress.questionProgress[q.id]?.status;
      if (st === 'Solved' || st === 'Mastered') solvedOrMastered += 1;
    }
    return {
      total: sheetQuestions.length,
      completed: solvedOrMastered,
    };
  }, [sheetQuestions, progress.questionProgress]);

  const filteredQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = sheetQuestions.filter((q) => {
      const st = progress.questionProgress[q.id]?.status ?? 'Not Started';
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (
        query &&
        !q.name.toLowerCase().includes(query) &&
        !q.topic.toLowerCase().includes(query) &&
        !q.subtopic.toLowerCase().includes(query) &&
        !q.id.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'sheet') return list;

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'difficulty') return DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
      if (sortBy === 'status') {
        const sa = progress.questionProgress[a.id]?.status ?? 'Not Started';
        const sb = progress.questionProgress[b.id]?.status ?? 'Not Started';
        return STATUS_RANK[sa] - STATUS_RANK[sb];
      }
      if (sortBy === 'revision') {
        const ra = progress.questionProgress[a.id]?.nextRevisionDate ?? '9999-12-31';
        const rb = progress.questionProgress[b.id]?.nextRevisionDate ?? '9999-12-31';
        return ra.localeCompare(rb);
      }
      return 0;
    });
  }, [
    sheetQuestions,
    progress.questionProgress,
    topicFilter,
    difficultyFilter,
    statusFilter,
    search,
    sortBy,
  ]);

  return (
    <div className="space-y-5">
      {/* Header + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">DSA Workspace</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Manage problem sheets, statuses, attempt history, and spaced revision dates.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
          <button
            onClick={() => switchTab('problems')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded ${
              activeTab === 'problems'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            Sheets &amp; Problems
          </button>
          <button
            onClick={() => switchTab('revisions')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded ${
              activeTab === 'revisions'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Revision Queue
          </button>
          <button
            onClick={() => switchTab('analytics')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded ${
              activeTab === 'analytics'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            Analytics
          </button>
        </div>
      </div>

      {activeTab === 'revisions' && <RevisionQueue onSelectQuestion={setSelectedQuestion} />}
      {activeTab === 'analytics' && <DsaAnalytics />}

      {activeTab === 'problems' && (
        <>
          {/* Sheet Selector */}
          <div className="flex flex-wrap gap-2">
            {sheets.map((sheet) => (
              <button
                key={sheet.id}
                onClick={() => {
                  setSelectedSheetId(sheet.id);
                  setTopicFilter('All');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  selectedSheetId === sheet.id
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                {sheet.name} ({sheet.questionIds.length})
              </button>
            ))}
            <button
              onClick={() => {
                setSelectedSheetId('all');
                setTopicFilter('All');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                selectedSheetId === 'all'
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
            >
              All Questions
            </button>
          </div>

          {/* Sheet Description & Progress */}
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {currentSheet ? currentSheet.name : 'All Questions'}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {currentSheet
                  ? currentSheet.description
                  : 'Complete catalog loaded from content/dsa/sheets/.'}
              </div>
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-300 shrink-0">
              <span className="font-semibold">{sheetStats.completed}</span> / {sheetStats.total}{' '}
              solved or mastered
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problem, topic, subtopic, or ID..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
              />
            </div>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  Topic: {t}
                </option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'All' | Difficulty)}
              className="px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            >
              <option value="All">Difficulty: All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ProblemStatus)}
                className="flex-1 px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
              >
                <option value="All">Status: All</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <button
                onClick={() =>
                  setSortBy((prev) =>
                    prev === 'sheet'
                      ? 'difficulty'
                      : prev === 'difficulty'
                        ? 'status'
                        : prev === 'status'
                          ? 'name'
                          : prev === 'name'
                            ? 'revision'
                            : 'sheet',
                  )
                }
                title={`Sort: ${sortBy}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 shrink-0"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span className="capitalize">{sortBy}</span>
              </button>
            </div>
          </div>

          {/* Questions Table */}
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Problem</th>
                    <th className="px-4 py-2.5 font-medium">Topic</th>
                    <th className="px-4 py-2.5 font-medium">Difficulty</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Attempts</th>
                    <th className="px-4 py-2.5 font-medium">Revision</th>
                    <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {filteredQuestions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                        No questions match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredQuestions.map((q) => {
                      const qp = progress.questionProgress[q.id];
                      const status = qp?.status ?? 'Not Started';
                      return (
                        <tr
                          key={q.id}
                          className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setSelectedQuestion(q)}
                                className="font-medium text-zinc-900 dark:text-zinc-100 hover:underline text-left"
                              >
                                {q.name}
                              </button>
                              <a
                                href={q.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                                title={`Open on ${q.platform}`}
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                              {q.solutionPath && (
                                <button
                                  onClick={() => setSelectedQuestion(q)}
                                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                                  title={`C++ solution: ${q.solutionPath}`}
                                >
                                  <FileCode2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-500">{q.platform}</div>
                          </td>
                          <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                            <div>{q.topic}</div>
                            <div className="text-[11px] text-zinc-500">{q.subtopic}</div>
                          </td>
                          <td className="px-4 py-3">
                            <DifficultyBadge difficulty={q.difficulty} />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={status}
                              onChange={(e) =>
                                updateQuestionStatus(
                                  q.id,
                                  q.name,
                                  e.target.value as ProblemStatus,
                                )
                              }
                              className="px-2 py-1 text-xs rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                            {qp?.attempts.length ?? 0}
                          </td>
                          <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                            {qp?.nextRevisionDate ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => setSelectedQuestion(q)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                            >
                              <ClipboardList className="w-3 h-3" />
                              Details
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <QuestionDetailModal
        question={selectedQuestion}
        onClose={() => setSelectedQuestion(null)}
      />
    </div>
  );
}
