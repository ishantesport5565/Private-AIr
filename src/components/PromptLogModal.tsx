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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Prompt Log"
    >
      <div
        className="glass-card flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[var(--bg-card-solid)]/95 shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-[var(--accent-cyan)]" />
            <h2 className="font-mono text-sm font-bold text-[var(--text-primary)]">
              PROMPT_LOG.md — Build &amp; Architecture Record
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pill-btn border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-2 text-[var(--text-muted)] hover:border-[#00f3ff]/50 hover:text-[var(--text-primary)]"
            aria-label="Close Prompt Log"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-auto bg-[var(--bg-terminal)] p-6">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            {promptLogContent}
          </pre>
        </div>
      </div>
    </div>
  );
}
