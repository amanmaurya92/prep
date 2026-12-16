import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  Clock,
  Code2,
  Cpu,
  Edit3,
  FolderGit2,
  GitBranch,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { getAllQuestions } from '../lib/contentLoader';
import { todayIsoDate } from '../lib/storage';

export function DashboardPage() {
  const {
    progress,
    updateProfile,
    addPriority,
    togglePriority,
    deletePriority,
    addDeadline,
    toggleDeadline,
    deleteDeadline,
    addStudySession,
  } = useProgress();

  const [editingProfile, setEditingProfile] = useState(false);
  const [objectiveInput, setObjectiveInput] = useState(progress.profile.objective);
  const [phaseInput, setPhaseInput] = useState(progress.profile.currentPhase);

  const [newPriority, setNewPriority] = useState('');
  const [deadlineTitle, setDeadlineTitle] = useState('');
  const [deadlineDate, setDeadlineDate] = useState(todayIsoDate());
  const [deadlineCategory, setDeadlineCategory] = useState('Application');

  const [sessionTopic, setSessionTopic] = useState('');
  const [sessionMinutes, setSessionMinutes] = useState('60');
  const [sessionNotes, setSessionNotes] = useState('');

  const allQuestions = useMemo(() => getAllQuestions(), []);
  const today = todayIsoDate();

  const stats = useMemo(() => {
    const entries = Object.values(progress.questionProgress);
    const solvedCount = entries.filter((e) => e.status === 'Solved').length;
    const masteredCount = entries.filter((e) => e.status === 'Mastered').length;
    const awaitingRevision = entries.filter(
      (e) =>
        e.status === 'Revisit' ||
        (e.nextRevisionDate !== null && e.nextRevisionDate <= today && e.status !== 'Mastered'),
    ).length;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysStr = sevenDaysAgo.toISOString().slice(0, 10);

    const weeklyMinutes = progress.studySessions
      .filter((s) => s.date >= sevenDaysStr)
      .reduce((acc, s) => acc + s.durationMinutes, 0);

    return {
      totalQuestions: allQuestions.length,
      solvedCount,
      masteredCount,
      awaitingRevision,
      studySessionsCount: progress.studySessions.length,
      weeklyHours: (weeklyMinutes / 60).toFixed(1),
    };
  }, [progress, allQuestions.length, today]);

  const sortedDeadlines = useMemo(
    () => [...progress.deadlines].sort((a, b) => a.date.localeCompare(b.date)),
    [progress.deadlines],
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(objectiveInput.trim() || progress.profile.objective, phaseInput.trim() || progress.profile.currentPhase);
    setEditingProfile(false);
  };

  const handleAddPriority = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPriority.trim()) return;
    addPriority(newPriority);
    setNewPriority('');
  };

  const handleAddDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deadlineTitle.trim() || !deadlineDate) return;
    addDeadline(deadlineTitle, deadlineDate, deadlineCategory);
    setDeadlineTitle('');
  };

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(sessionMinutes);
    if (!Number.isFinite(mins) || mins <= 0) return;
    addStudySession(today, mins, sessionTopic, sessionNotes);
    setSessionTopic('');
    setSessionNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Objective */}
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Preparation Objective
              </span>
              <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                {progress.profile.currentPhase}
              </span>
            </div>
            {!editingProfile ? (
              <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {progress.profile.objective}
              </h1>
            ) : (
              <form onSubmit={handleSaveProfile} className="mt-2 space-y-2">
                <input
                  type="text"
                  value={objectiveInput}
                  onChange={(e) => setObjectiveInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
                  placeholder="Preparation objective"
                />
                <input
                  type="text"
                  value={phaseInput}
                  onChange={(e) => setPhaseInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
                  placeholder="Current preparation phase"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
          {!editingProfile && (
            <button
              onClick={() => {
                setObjectiveInput(progress.profile.objective);
                setPhaseInput(progress.profile.currentPhase);
                setEditingProfile(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">DSA Solved / Mastered</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
              {stats.solvedCount + stats.masteredCount}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">/ {stats.totalQuestions}</span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            {stats.solvedCount} Solved · {stats.masteredCount} Mastered
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Awaiting Revision</span>
          </div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {stats.awaitingRevision}
          </div>
          <Link to="/dsa?tab=revisions" className="mt-1 inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline">
            Open revision queue <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Weekly Prep Hours</span>
          </div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {stats.weeklyHours}h
          </div>
          <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            Last 7 days from study log
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Study Sessions</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {stats.studySessionsCount}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            Total logged sessions
          </div>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/dsa', label: 'DSA Practice', sub: 'Sheets, Attempts & Revisions', icon: Code2 },
          { to: '/core-cs', label: 'Core CS', sub: 'OS, DBMS, CN, OOP, SQL', icon: Cpu },
          { to: '/open-source', label: 'Open Source', sub: 'LLVM PRs & Notes', icon: GitBranch },
          { to: '/projects', label: 'Projects', sub: 'Architecture & Logs', icon: FolderGit2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <Icon className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.label}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{item.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Two Column: Daily Priorities + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Priorities */}
        <section className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Daily Priorities</h2>
            <span className="text-xs text-zinc-500">
              {progress.priorities.filter((p) => p.done).length}/{progress.priorities.length} done
            </span>
          </div>

          <form onSubmit={handleAddPriority} className="flex gap-2">
            <input
              type="text"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              placeholder="Add a priority for today..."
              className="flex-1 px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          {progress.priorities.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 text-center">
              No priorities added yet. Add 1–3 concrete tasks for today.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {progress.priorities.map((p) => (
                <li key={p.id} className="py-2 flex items-center justify-between gap-2">
                  <button
                    onClick={() => togglePriority(p.id)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                  >
                    {p.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                    <span
                      className={`text-xs truncate ${
                        p.done
                          ? 'line-through text-zinc-400 dark:text-zinc-500'
                          : 'text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      {p.text}
                    </span>
                  </button>
                  <button
                    onClick={() => deletePriority(p.id)}
                    className="p-1 text-zinc-400 hover:text-rose-600"
                    aria-label="Delete priority"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming Deadlines */}
        <section className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-zinc-500" />
              <span>Upcoming Deadlines</span>
            </h2>
            <span className="text-xs text-zinc-500">{sortedDeadlines.length} total</span>
          </div>

          <form onSubmit={handleAddDeadline} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={deadlineTitle}
              onChange={(e) => setDeadlineTitle(e.target.value)}
              placeholder="Deadline (e.g., Google STEP App)"
              className="sm:col-span-5 px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
            />
            <input
              type="date"
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              className="sm:col-span-4 px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
            />
            <input
              type="text"
              value={deadlineCategory}
              onChange={(e) => setDeadlineCategory(e.target.value)}
              placeholder="Category"
              className="sm:col-span-2 px-2 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
            />
            <button
              type="submit"
              className="sm:col-span-1 inline-flex items-center justify-center px-2.5 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              aria-label="Add deadline"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>

          {sortedDeadlines.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 py-4 text-center">
              No deadlines tracked yet.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-60 overflow-y-auto">
              {sortedDeadlines.map((d) => (
                <li key={d.id} className="py-2 flex items-center justify-between gap-2">
                  <button
                    onClick={() => toggleDeadline(d.id)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                  >
                    {d.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-xs font-medium truncate ${
                          d.completed ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {d.title}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {d.date} · {d.category}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => deleteDeadline(d.id)}
                    className="p-1 text-zinc-400 hover:text-rose-600"
                    aria-label="Delete deadline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Two Column: Log Study Session + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Log Study Session</h2>
          <form onSubmit={handleAddSession} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={sessionTopic}
                onChange={(e) => setSessionTopic(e.target.value)}
                placeholder="Topic (e.g., Graphs / OS)"
                className="sm:col-span-2 px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
              />
              <input
                type="number"
                min={1}
                value={sessionMinutes}
                onChange={(e) => setSessionMinutes(e.target.value)}
                placeholder="Minutes"
                className="px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Optional session notes..."
                className="flex-1 px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                Log Session
              </button>
            </div>
          </form>

          {progress.studySessions.length > 0 && (
            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 space-y-1.5 max-h-40 overflow-y-auto">
              {progress.studySessions.slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between text-xs">
                  <div className="truncate text-zinc-700 dark:text-zinc-300">
                    <span className="font-medium">{s.topic}</span>
                    {s.notes ? <span className="text-zinc-500"> — {s.notes}</span> : null}
                  </div>
                  <span className="text-zinc-500 shrink-0 ml-2">
                    {s.durationMinutes}m · {s.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Recently Updated Activity</h2>
          {progress.activities.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 py-6 text-center">
              No activity recorded yet. Start solving problems or logging study sessions.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-60 overflow-y-auto">
              {progress.activities.slice(0, 10).map((act) => (
                <li key={act.id} className="py-2 flex items-start justify-between gap-3 text-xs">
                  <span className="text-zinc-700 dark:text-zinc-300">{act.description}</span>
                  <span className="text-[11px] text-zinc-400 shrink-0">
                    {act.timestamp.slice(0, 10)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
