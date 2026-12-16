import { useMemo, useState } from 'react';
import { FileText } from 'lucide-react';
import { MarkdownViewer } from '../components/MarkdownViewer';
import { getMarkdownDocsByPrefix } from '../lib/contentLoader';

export function MarkdownSectionPage({
  title,
  subtitle,
  prefixes,
}: {
  title: string;
  subtitle: string;
  prefixes: string[];
}) {
  const docs = useMemo(() => {
    const combined = prefixes.flatMap((p) => getMarkdownDocsByPrefix(p));
    const seen = new Set<string>();
    return combined.filter((d) => {
      if (seen.has(d.path)) return false;
      seen.add(d.path);
      return true;
    });
  }, [prefixes]);

  const [selectedPath, setSelectedPath] = useState<string>(docs[0]?.path ?? '');
  const activeDoc = docs.find((d) => d.path === selectedPath) ?? docs[0] ?? null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">{title}</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      </div>

      {docs.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-xs text-zinc-500">
          No Markdown documents found under {prefixes.join(', ')}.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Document List */}
          <div className="lg:col-span-1 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-2 pb-1">
              Documents ({docs.length})
            </div>
            {docs.map((doc) => {
              const isActive = activeDoc?.path === doc.path;
              return (
                <button
                  key={doc.path}
                  onClick={() => setSelectedPath(doc.path)}
                  className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors ${
                    isActive
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <div className="flex items-center gap-2 font-medium truncate">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{doc.title}</span>
                  </div>
                  <div
                    className={`mt-0.5 text-[10px] truncate ${
                      isActive ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400'
                    }`}
                  >
                    {doc.path}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Document Content */}
          <div className="lg:col-span-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
            {activeDoc && (
              <>
                <div className="mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                  <span>{activeDoc.path}</span>
                </div>
                <MarkdownViewer content={activeDoc.content} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
