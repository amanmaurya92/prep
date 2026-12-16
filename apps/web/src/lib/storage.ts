import type { ProblemStatus, UserProgressData } from '../types';

export const STORAGE_KEY = 'intern-practice:progress:v1';
export const BACKUP_KEY = 'intern-practice:progress:pre-import-backup';
export const THEME_KEY = 'intern-practice:theme';

const VALID_STATUSES: ProblemStatus[] = [
  'Not Started',
  'Attempted',
  'Solved',
  'Revisit',
  'Mastered',
];

export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultProgress(): UserProgressData {
  return {
    version: 1,
    profile: {
      objective: 'Secure a 2027 Software Engineering Internship by mastering DSA, Core CS, Systems, and Open Source.',
      currentPhase: 'Phase 1 — DSA Foundations & Daily Consistency',
    },
    priorities: [],
    deadlines: [],
    studySessions: [],
    questionProgress: {},
    activities: [],
  };
}

export function loadProgress(): UserProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    const result = validateImportedProgress(parsed);
    if (result.valid) {
      return result.data;
    }
    return createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(data: UserProgressData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save progress to localStorage:', err);
  }
}

export function savePreImportBackup(current: UserProgressData): void {
  try {
    const backup = {
      ...current,
      backedUpAt: new Date().toISOString(),
    };
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
  } catch (err) {
    console.error('Failed to save pre-import backup:', err);
  }
}

export function loadPreImportBackup(): UserProgressData | null {
  try {
    const raw = localStorage.getItem(BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const result = validateImportedProgress(parsed);
    return result.valid ? result.data : null;
  } catch {
    return null;
  }
}

export function exportProgressJson(data: UserProgressData, filenamePrefix = 'intern-practice-progress'): void {
  const payload: UserProgressData = {
    ...data,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}-${todayIsoDate()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateImportedProgress(
  raw: unknown,
): { valid: true; data: UserProgressData } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid JSON: expected an object at root.' };
  }

  const obj = raw as Record<string, unknown>;
  if (typeof obj.version !== 'number') {
    return { valid: false, error: 'Missing or invalid numeric "version" field.' };
  }

  if (!obj.profile || typeof obj.profile !== 'object') {
    return { valid: false, error: 'Missing "profile" object.' };
  }

  const profile = obj.profile as Record<string, unknown>;
  if (typeof profile.objective !== 'string' || typeof profile.currentPhase !== 'string') {
    return { valid: false, error: 'Invalid "profile.objective" or "profile.currentPhase".' };
  }

  if (!obj.questionProgress || typeof obj.questionProgress !== 'object' || Array.isArray(obj.questionProgress)) {
    return { valid: false, error: 'Missing or invalid "questionProgress" map.' };
  }

  const qProgress = obj.questionProgress as Record<string, unknown>;
  for (const [qId, entry] of Object.entries(qProgress)) {
    if (!entry || typeof entry !== 'object') {
      return { valid: false, error: `Invalid progress entry for question "${qId}".` };
    }
    const e = entry as Record<string, unknown>;
    if (typeof e.status !== 'string' || !VALID_STATUSES.includes(e.status as ProblemStatus)) {
      return { valid: false, error: `Invalid status "${String(e.status)}" for question "${qId}".` };
    }
    if (!Array.isArray(e.attempts)) {
      return { valid: false, error: `Invalid attempts array for question "${qId}".` };
    }
  }

  const defaults = createDefaultProgress();

  const normalized: UserProgressData = {
    version: obj.version,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : undefined,
    profile: {
      objective: profile.objective,
      currentPhase: profile.currentPhase,
    },
    priorities: Array.isArray(obj.priorities) ? obj.priorities : defaults.priorities,
    deadlines: Array.isArray(obj.deadlines) ? obj.deadlines : defaults.deadlines,
    studySessions: Array.isArray(obj.studySessions) ? obj.studySessions : defaults.studySessions,
    questionProgress: qProgress as UserProgressData['questionProgress'],
    activities: Array.isArray(obj.activities) ? obj.activities : defaults.activities,
  };

  return { valid: true, data: normalized };
}
