import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createDefaultProgress,
  loadPreImportBackup,
  loadProgress,
  savePreImportBackup,
  saveProgress,
} from '../lib/storage';
import type {
  ActivityEntry,
  AttemptRecord,
  ProblemStatus,
  QuestionProgress,
  UserProgressData,
} from '../types';

interface AddAttemptInput {
  date: string;
  timeTakenMinutes: number;
  hintsNeeded: boolean;
  mistakes: string;
  notes: string;
  nextRevisionDate: string | null;
  statusAfterAttempt: ProblemStatus;
}

interface ProgressContextValue {
  progress: UserProgressData;
  hasBackup: boolean;
  updateProfile: (objective: string, currentPhase: string) => void;
  addPriority: (text: string) => void;
  togglePriority: (id: string) => void;
  deletePriority: (id: string) => void;
  addDeadline: (title: string, date: string, category: string) => void;
  toggleDeadline: (id: string) => void;
  deleteDeadline: (id: string) => void;
  addStudySession: (date: string, durationMinutes: number, topic: string, notes: string) => void;
  updateQuestionStatus: (questionId: string, questionName: string, status: ProblemStatus) => void;
  addQuestionAttempt: (questionId: string, questionName: string, input: AddAttemptInput) => void;
  updateQuestionNotes: (questionId: string, notes: string) => void;
  setQuestionRevisionDate: (questionId: string, questionName: string, nextRevisionDate: string | null) => void;
  completeRevision: (
    questionId: string,
    questionName: string,
    nextRevisionDate: string | null,
    newStatus: ProblemStatus,
  ) => void;
  importProgress: (incoming: UserProgressData, mode: 'replace' | 'merge') => void;
  restorePreImportBackup: () => boolean;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function makeId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function appendActivity(
  activities: ActivityEntry[],
  type: ActivityEntry['type'],
  description: string,
): ActivityEntry[] {
  const next: ActivityEntry = {
    id: makeId(),
    timestamp: new Date().toISOString(),
    type,
    description,
  };
  return [next, ...activities].slice(0, 100);
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgress());
  const [hasBackup, setHasBackup] = useState<boolean>(() => loadPreImportBackup() !== null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const updateProfile = useCallback((objective: string, currentPhase: string) => {
    setProgress((prev) => ({
      ...prev,
      profile: { objective, currentPhase },
      activities: appendActivity(prev.activities, 'system', 'Updated preparation objective & phase'),
    }));
  }, []);

  const addPriority = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setProgress((prev) => ({
      ...prev,
      priorities: [
        { id: makeId(), text: trimmed, done: false, createdAt: new Date().toISOString() },
        ...prev.priorities,
      ],
    }));
  }, []);

  const togglePriority = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      priorities: prev.priorities.map((p) => (p.id === id ? { ...p, done: !p.done } : p)),
    }));
  }, []);

  const deletePriority = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      priorities: prev.priorities.filter((p) => p.id !== id),
    }));
  }, []);

  const addDeadline = useCallback((title: string, date: string, category: string) => {
    const trimmed = title.trim();
    if (!trimmed || !date) return;
    setProgress((prev) => ({
      ...prev,
      deadlines: [
        ...prev.deadlines,
        { id: makeId(), title: trimmed, date, category: category.trim() || 'General', completed: false },
      ],
      activities: appendActivity(prev.activities, 'deadline', `Added deadline: ${trimmed} (${date})`),
    }));
  }, []);

  const toggleDeadline = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      deadlines: prev.deadlines.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d)),
    }));
  }, []);

  const deleteDeadline = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      deadlines: prev.deadlines.filter((d) => d.id !== id),
    }));
  }, []);

  const addStudySession = useCallback(
    (date: string, durationMinutes: number, topic: string, notes: string) => {
      if (!date || durationMinutes <= 0) return;
      const cleanTopic = topic.trim() || 'General Preparation';
      setProgress((prev) => ({
        ...prev,
        studySessions: [
          {
            id: makeId(),
            date,
            durationMinutes,
            topic: cleanTopic,
            notes: notes.trim(),
          },
          ...prev.studySessions,
        ],
        activities: appendActivity(
          prev.activities,
          'session',
          `Logged ${durationMinutes} min study session: ${cleanTopic}`,
        ),
      }));
    },
    [],
  );

  const updateQuestionStatus = useCallback(
    (questionId: string, questionName: string, status: ProblemStatus) => {
      setProgress((prev) => {
        const existing: QuestionProgress = prev.questionProgress[questionId] ?? {
          questionId,
          status: 'Not Started',
          nextRevisionDate: null,
          lastUpdated: new Date().toISOString(),
          notes: '',
          attempts: [],
        };
        return {
          ...prev,
          questionProgress: {
            ...prev.questionProgress,
            [questionId]: {
              ...existing,
              status,
              lastUpdated: new Date().toISOString(),
            },
          },
          activities: appendActivity(prev.activities, 'status', `${questionName} → ${status}`),
        };
      });
    },
    [],
  );

  const addQuestionAttempt = useCallback(
    (questionId: string, questionName: string, input: AddAttemptInput) => {
      setProgress((prev) => {
        const existing: QuestionProgress = prev.questionProgress[questionId] ?? {
          questionId,
          status: 'Not Started',
          nextRevisionDate: null,
          lastUpdated: new Date().toISOString(),
          notes: '',
          attempts: [],
        };
        const attemptNumber = existing.attempts.length + 1;
        const record: AttemptRecord = {
          id: makeId(),
          date: input.date,
          timeTakenMinutes: input.timeTakenMinutes,
          attemptNumber,
          hintsNeeded: input.hintsNeeded,
          mistakes: input.mistakes.trim(),
          notes: input.notes.trim(),
          nextRevisionDate: input.nextRevisionDate,
          statusAfterAttempt: input.statusAfterAttempt,
        };
        return {
          ...prev,
          questionProgress: {
            ...prev.questionProgress,
            [questionId]: {
              ...existing,
              status: input.statusAfterAttempt,
              nextRevisionDate: input.nextRevisionDate ?? existing.nextRevisionDate,
              lastUpdated: new Date().toISOString(),
              notes: input.notes.trim() || existing.notes,
              attempts: [record, ...existing.attempts],
            },
          },
          activities: appendActivity(
            prev.activities,
            'attempt',
            `Attempt #${attemptNumber} on ${questionName} (${input.timeTakenMinutes}m, ${input.statusAfterAttempt})`,
          ),
        };
      });
    },
    [],
  );

  const updateQuestionNotes = useCallback((questionId: string, notes: string) => {
    setProgress((prev) => {
      const existing: QuestionProgress = prev.questionProgress[questionId] ?? {
        questionId,
        status: 'Not Started',
        nextRevisionDate: null,
        lastUpdated: new Date().toISOString(),
        notes: '',
        attempts: [],
      };
      return {
        ...prev,
        questionProgress: {
          ...prev.questionProgress,
          [questionId]: {
            ...existing,
            notes,
            lastUpdated: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const setQuestionRevisionDate = useCallback(
    (questionId: string, questionName: string, nextRevisionDate: string | null) => {
      setProgress((prev) => {
        const existing: QuestionProgress = prev.questionProgress[questionId] ?? {
          questionId,
          status: 'Not Started',
          nextRevisionDate: null,
          lastUpdated: new Date().toISOString(),
          notes: '',
          attempts: [],
        };
        return {
          ...prev,
          questionProgress: {
            ...prev.questionProgress,
            [questionId]: {
              ...existing,
              nextRevisionDate,
              lastUpdated: new Date().toISOString(),
            },
          },
          activities: appendActivity(
            prev.activities,
            'revision',
            nextRevisionDate
              ? `Scheduled revision for ${questionName} on ${nextRevisionDate}`
              : `Cleared revision date for ${questionName}`,
          ),
        };
      });
    },
    [],
  );

  const completeRevision = useCallback(
    (
      questionId: string,
      questionName: string,
      nextRevisionDate: string | null,
      newStatus: ProblemStatus,
    ) => {
      setProgress((prev) => {
        const existing: QuestionProgress = prev.questionProgress[questionId] ?? {
          questionId,
          status: 'Revisit',
          nextRevisionDate: null,
          lastUpdated: new Date().toISOString(),
          notes: '',
          attempts: [],
        };
        return {
          ...prev,
          questionProgress: {
            ...prev.questionProgress,
            [questionId]: {
              ...existing,
              status: newStatus,
              nextRevisionDate,
              lastUpdated: new Date().toISOString(),
            },
          },
          activities: appendActivity(
            prev.activities,
            'revision',
            `Completed revision for ${questionName} → ${newStatus}${
              nextRevisionDate ? ` (next: ${nextRevisionDate})` : ''
            }`,
          ),
        };
      });
    },
    [],
  );

  const importProgress = useCallback((incoming: UserProgressData, mode: 'replace' | 'merge') => {
    setProgress((prev) => {
      savePreImportBackup(prev);
      setHasBackup(true);

      if (mode === 'replace') {
        return {
          ...incoming,
          activities: appendActivity(
            incoming.activities,
            'system',
            'Imported progress backup (replaced previous records; backup saved)',
          ),
        };
      }

      // Merge mode: combine questionProgress by keeping entries with more attempts or newer lastUpdated
      const mergedQuestions: Record<string, QuestionProgress> = { ...prev.questionProgress };
      for (const [qId, incEntry] of Object.entries(incoming.questionProgress)) {
        const curEntry = mergedQuestions[qId];
        if (!curEntry) {
          mergedQuestions[qId] = incEntry;
        } else {
          const existingAttemptIds = new Set(curEntry.attempts.map((a) => a.id));
          const combinedAttempts = [
            ...curEntry.attempts,
            ...incEntry.attempts.filter((a) => !existingAttemptIds.has(a.id)),
          ].sort((a, b) => b.date.localeCompare(a.date));

          const useIncomingMeta = incEntry.lastUpdated > curEntry.lastUpdated;
          mergedQuestions[qId] = {
            questionId: qId,
            status: useIncomingMeta ? incEntry.status : curEntry.status,
            nextRevisionDate: useIncomingMeta
              ? incEntry.nextRevisionDate
              : curEntry.nextRevisionDate,
            lastUpdated: useIncomingMeta ? incEntry.lastUpdated : curEntry.lastUpdated,
            notes: useIncomingMeta ? incEntry.notes || curEntry.notes : curEntry.notes || incEntry.notes,
            attempts: combinedAttempts,
          };
        }
      }

      const existingSessionIds = new Set(prev.studySessions.map((s) => s.id));
      const mergedSessions = [
        ...prev.studySessions,
        ...incoming.studySessions.filter((s) => !existingSessionIds.has(s.id)),
      ];

      const existingDeadlineIds = new Set(prev.deadlines.map((d) => d.id));
      const mergedDeadlines = [
        ...prev.deadlines,
        ...incoming.deadlines.filter((d) => !existingDeadlineIds.has(d.id)),
      ];

      const existingPriorityIds = new Set(prev.priorities.map((p) => p.id));
      const mergedPriorities = [
        ...prev.priorities,
        ...incoming.priorities.filter((p) => !existingPriorityIds.has(p.id)),
      ];

      return {
        version: Math.max(prev.version, incoming.version),
        profile: prev.profile,
        priorities: mergedPriorities,
        deadlines: mergedDeadlines,
        studySessions: mergedSessions,
        questionProgress: mergedQuestions,
        activities: appendActivity(prev.activities, 'system', 'Merged imported progress records'),
      };
    });
  }, []);

  const restorePreImportBackup = useCallback((): boolean => {
    const backup = loadPreImportBackup();
    if (!backup) return false;
    setProgress({
      ...backup,
      activities: appendActivity(backup.activities, 'system', 'Restored pre-import backup'),
    });
    return true;
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress((prev) => {
      savePreImportBackup(prev);
      setHasBackup(true);
      return createDefaultProgress();
    });
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        hasBackup,
        updateProfile,
        addPriority,
        togglePriority,
        deletePriority,
        addDeadline,
        toggleDeadline,
        deleteDeadline,
        addStudySession,
        updateQuestionStatus,
        addQuestionAttempt,
        updateQuestionNotes,
        setQuestionRevisionDate,
        completeRevision,
        importProgress,
        restorePreImportBackup,
        resetAllProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
