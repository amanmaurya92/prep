import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { exportProgressJson, validateImportedProgress } from '../lib/storage';
import type { UserProgressData } from '../types';

export function BackupModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { progress, hasBackup, importProgress, restorePreImportBackup } = useProgress();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pendingImport, setPendingImport] = useState<UserProgressData | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [downloadBackupFirst, setDownloadBackupFirst] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validation = validateImportedProgress(parsed);
        if (!validation.valid) {
          setError(validation.error);
          setPendingImport(null);
          return;
        }
        setPendingImport(validation.data);
      } catch {
        setError('Could not parse file as valid JSON.');
        setPendingImport(null);
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    if (downloadBackupFirst) {
      exportProgressJson(progress, 'intern-practice-pre-import-backup');
    }
    importProgress(pendingImport, importMode);
    setPendingImport(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setMessage(
      importMode === 'merge'
        ? 'Progress merged successfully. A local backup was saved before importing.'
        : 'Progress replaced successfully. A local backup was saved before importing.',
    );
  };

  const handleRestore = () => {
    const ok = restorePreImportBackup();
    if (ok) {
      setMessage('Restored the pre-import backup.');
      setError(null);
    } else {
      setError('No pre-import backup found.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Data Persistence &amp; Backup
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              LocalStorage is browser-specific. Export JSON to back up or move across devices.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="flex items-start gap-2 p-3 rounded-md border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Export Current Progress
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Do not commit personal progress exports to the public GitHub repository.
            </p>
            <button
              onClick={() => exportProgressJson(progress)}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              <Download className="w-3.5 h-3.5" />
              Export Progress JSON
            </button>
          </div>

          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Import Progress JSON
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="block w-full text-xs text-zinc-600 dark:text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-zinc-200 dark:file:border-zinc-700 file:text-xs file:font-medium file:bg-zinc-50 dark:file:bg-zinc-800 file:text-zinc-800 dark:file:text-zinc-200 hover:file:bg-zinc-100"
            />

            {pendingImport && (
              <div className="p-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-3">
                <div className="text-xs text-zinc-700 dark:text-zinc-300">
                  Validated import file: <strong>{Object.keys(pendingImport.questionProgress).length}</strong> question
                  records, <strong>{pendingImport.studySessions.length}</strong> study sessions,{' '}
                  <strong>{pendingImport.deadlines.length}</strong> deadlines.
                </div>

                <div className="flex flex-col gap-1.5 text-xs">
                  <label className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'merge'}
                      onChange={() => setImportMode('merge')}
                    />
                    <span>Merge with existing progress (recommended)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                    />
                    <span>Replace existing progress</span>
                  </label>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <input
                    type="checkbox"
                    checked={downloadBackupFirst}
                    onChange={(e) => setDownloadBackupFirst(e.target.checked)}
                  />
                  <span>Download a JSON backup of current progress before importing</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    onClick={confirmImport}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Confirm Import
                  </button>
                  <button
                    onClick={() => {
                      setPendingImport(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {hasBackup && (
            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex items-center justify-between">
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                A pre-import local backup is available.
              </span>
              <button
                onClick={handleRestore}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Backup
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
