import type { DsaQuestion, DsaSheet, MarkdownDocument } from '../types';

const sheetJsonModules = import.meta.glob('../../../../content/dsa/sheets/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const markdownModules = {
  ...(import.meta.glob('../../../../content/**/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  }) as Record<string, string>),
  ...(import.meta.glob('../../../../planning/**/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  }) as Record<string, string>),
  ...(import.meta.glob('../../../../career/**/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  }) as Record<string, string>),
  ...(import.meta.glob('../../../../docs/**/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  }) as Record<string, string>),
};

const solutionModules = import.meta.glob('../../../../solutions/**/*', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

function normalizeRepoPath(globPath: string): string {
  return globPath.replace(/^(\.\.\/)+/, '');
}

function extractTitle(content: string, fallbackPath: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  if (match) return match[1].trim();
  const filename = fallbackPath.split('/').pop() ?? fallbackPath;
  return filename.replace(/\.md$/i, '').replace(/[-_]/g, ' ');
}

// Build question catalog and sheets from JSON
const questionsByIdMap = new Map<string, DsaQuestion>();
const sheetsList: DsaSheet[] = [];

for (const [rawPath, data] of Object.entries(sheetJsonModules)) {
  const repoPath = normalizeRepoPath(rawPath);
  if (repoPath.endsWith('/questions.json')) {
    if (Array.isArray(data)) {
      for (const q of data as DsaQuestion[]) {
        if (q && typeof q.id === 'string') {
          questionsByIdMap.set(q.id, q);
        }
      }
    }
  } else if (data && typeof data === 'object' && 'id' in data && 'name' in data) {
    const sheet = data as DsaSheet;
    if (Array.isArray(sheet.questions)) {
      for (const q of sheet.questions) {
        if (q && typeof q.id === 'string') {
          questionsByIdMap.set(q.id, q);
        }
      }
    }
    sheetsList.push({
      id: sheet.id,
      name: sheet.name,
      description: sheet.description ?? '',
      topicOrder: Array.isArray(sheet.topicOrder) ? sheet.topicOrder : [],
      questionIds: Array.isArray(sheet.questionIds)
        ? sheet.questionIds
        : Array.isArray(sheet.questions)
          ? sheet.questions.map((q) => q.id)
          : [],
    });
  }
}

const SHEET_PRIORITY: Record<string, number> = {
  'blind-75': 1,
  'neetcode-150': 2,
  'striver-a2z': 3,
  'custom-revision': 4,
};

sheetsList.sort((a, b) => {
  const pa = SHEET_PRIORITY[a.id] ?? 99;
  const pb = SHEET_PRIORITY[b.id] ?? 99;
  if (pa !== pb) return pa - pb;
  return a.name.localeCompare(b.name);
});

export function getAllQuestions(): DsaQuestion[] {
  return Array.from(questionsByIdMap.values());
}

export function getQuestionById(id: string): DsaQuestion | undefined {
  return questionsByIdMap.get(id);
}

export function getAllSheets(): DsaSheet[] {
  return sheetsList;
}

export function getQuestionsForSheet(sheetId: string): DsaQuestion[] {
  if (sheetId === 'all') {
    return getAllQuestions();
  }
  const sheet = sheetsList.find((s) => s.id === sheetId);
  if (!sheet) return [];
  const result: DsaQuestion[] = [];
  for (const qId of sheet.questionIds) {
    const q = questionsByIdMap.get(qId);
    if (q) result.push(q);
  }
  return result;
}

export function getSolutionSource(solutionPath?: string): string | null {
  if (!solutionPath) return null;
  const normalized = solutionPath.replace(/^\//, '');
  for (const [globPath, source] of Object.entries(solutionModules)) {
    if (normalizeRepoPath(globPath) === normalized) {
      return source;
    }
  }
  return null;
}

const allMarkdownDocs: MarkdownDocument[] = Object.entries(markdownModules)
  .map(([globPath, content]) => {
    const path = normalizeRepoPath(globPath);
    const parts = path.split('/');
    const section = parts.slice(0, -1).join('/');
    return {
      path,
      section,
      title: extractTitle(content, path),
      content,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

export function getMarkdownDocsByPrefix(prefix: string): MarkdownDocument[] {
  const clean = prefix.replace(/\/$/, '');
  return allMarkdownDocs.filter((doc) => doc.path.startsWith(clean + '/') || doc.path === clean);
}

export function getAllMarkdownDocs(): MarkdownDocument[] {
  return allMarkdownDocs;
}
