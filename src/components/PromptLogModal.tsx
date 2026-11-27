import { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import promptLogContent from '../../PROMPT_LOG.md?raw';

interface PromptLogModalProps {
  open: boolean;
  onClose: () => void;
}

export function PromptLogModal({ open, onClose }: PromptLogModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Prompt Log"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">
              PROMPT_LOG.md — Build &amp; Architecture Record
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition hover:border-slate-600 hover:text-white"
            aria-label="Close Prompt Log"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-auto p-5">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
            {promptLogContent}
          </pre>
        </div>
      </div>
    </div>
  );
}
