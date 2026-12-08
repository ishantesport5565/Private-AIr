import { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import { CyberButton } from './CyberButton';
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
        className="glass-panel flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden bg-[#08080a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-[#ff2d2d]" />
            <h2 className="font-mono text-sm font-bold text-white">
              PROMPT_LOG.md — Build &amp; Architecture Record
            </h2>
          </div>
          <CyberButton
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close Prompt Log"
            className="!px-2.5"
          >
            <X className="h-4 w-4" />
          </CyberButton>
        </div>

        <div className="overflow-auto bg-black/85 p-6">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#e4e4e7]">
            {promptLogContent}
          </pre>
        </div>
      </div>
    </div>
  );
}
