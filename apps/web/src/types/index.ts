export type Platform =
  | 'LeetCode'
  | 'Codeforces'
  | 'GeeksforGeeks'
  | 'HackerRank'
  | 'AtCoder'
  | 'Other';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemStatus =
  | 'Not Started'
  | 'Attempted'
  | 'Solved'
  | 'Revisit'
  | 'Mastered';

export interface DsaQuestion {
  id: string;
  name: string;
  platform: Platform;
  url: string;
  difficulty: Difficulty;
  topic: string;
  subtopic: string;
  solutionPath?: string;
}

export interface DsaSheet {
  id: string;
  name: string;
  description: string;
  topicOrder: string[];
  questionIds: string[];
  questions?: DsaQuestion[];
}

export interface AttemptRecord {
  id: string;
  date: string; // YYYY-MM-DD
  timeTakenMinutes: number;
  attemptNumber: number;
  hintsNeeded: boolean;
  mistakes: string;
  notes: string;
  nextRevisionDate: string | null;
  statusAfterAttempt: ProblemStatus;
}

export interface QuestionProgress {
  questionId: string;
  status: ProblemStatus;
  nextRevisionDate: string | null; // YYYY-MM-DD
  lastUpdated: string; // ISO string
  notes: string;
  attempts: AttemptRecord[];
}

export interface DailyPriority {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

export interface DeadlineItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  completed: boolean;
}

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  topic: string;
  notes: string;
}

export interface ActivityEntry {
  id: string;
  timestamp: string; // ISO string
  type: 'status' | 'attempt' | 'revision' | 'session' | 'deadline' | 'system';
  description: string;
}

export interface UserProgressData {
  version: number;
  exportedAt?: string;
  profile: {
    objective: string;
    currentPhase: string;
  };
  priorities: DailyPriority[];
  deadlines: DeadlineItem[];
  studySessions: StudySession[];
  questionProgress: Record<string, QuestionProgress>;
  activities: ActivityEntry[];
}

export interface MarkdownDocument {
  path: string; // relative to repo root, e.g. content/core-cs/operating-systems/README.md
  title: string;
  section: string;
  content: string;
}
