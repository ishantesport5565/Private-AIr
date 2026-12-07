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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Prompt Log"
    >
      <div
        className="sharp-panel flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden bg-[#070707] shadow-2xl shadow-black"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-[#c81b1c]" />
            <h2 className="font-jb text-sm font-bold text-white">
              PROMPT_LOG.md — Build &amp; Architecture Record
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sharp-btn border border-white/20 bg-black p-2 text-[#949494] hover:border-[#c81b1c] hover:text-white"
            aria-label="Close Prompt Log"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-auto bg-black p-6">
          <pre className="whitespace-pre-wrap font-jb text-xs leading-relaxed text-[#e6e6e6]">
            {promptLogContent}
          </pre>
        </div>
      </div>
    </div>
  );
}
