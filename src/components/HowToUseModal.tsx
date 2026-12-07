import { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  HelpCircle,
  Lock,
  MousePointerClick,
  ShieldCheck,
  Sliders,
  X,
} from 'lucide-react';

interface HowToUseModalProps {
  open: boolean;
  onClose: () => void;
  onStartUsing: () => void;
}

export function HowToUseModal({
  open,
  onClose,
  onStartUsing,
}: HowToUseModalProps) {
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
      aria-label="How to Use PrivateAir"
    >
      <div
        className="sharp-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden bg-[#070707] shadow-2xl shadow-black"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center border border-[#c81b1c] bg-[#c81b1c]/20">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="font-sg text-base font-bold text-white">
                How to Use PrivateAir (30-Second Guide)
              </h2>
              <p className="font-jb text-xs text-[#949494]">
                No setup required — paste, hide, and copy safely.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sharp-btn border border-white/20 bg-black p-2 text-[#949494] hover:border-[#c81b1c] hover:text-white"
            aria-label="Close instructions"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="space-y-6 overflow-auto p-6">
          <div className="border border-white/20 bg-black p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#c81b1c]" />
              <div className="font-jb text-xs leading-relaxed text-[#e6e6e6]">
                <strong className="text-white">What does this tool do?</strong>{' '}
                Before pasting messages, logs, or spreadsheets into external AI tools,
                PrivateAir hides private details (credit cards, phone numbers, emails,
                Aadhaar, PAN, API secrets, and IP addresses){' '}
                <strong className="text-white">100% inside your browser</strong> —
                nothing is ever uploaded. Switch anytime between Text Diff, Charts,
                Table, and By Type views.
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="border border-white/15 bg-black p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center bg-[#c81b1c] font-jb text-xs font-bold text-white">
                  1
                </span>
                <h3 className="font-sg text-sm font-bold text-white">
                  Add Your Text or File
                </h3>
              </div>
              <p className="font-jb text-xs leading-relaxed text-[#949494]">
                Paste any text into the left box, pick an option under{' '}
                <strong className="text-white">Examples</strong>, or click{' '}
                <strong className="text-white">Upload</strong> for a{' '}
                <code>.txt</code> / <code>.csv</code> file.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center bg-white font-jb text-xs font-bold text-black">
                  2
                </span>
                <h3 className="font-sg text-sm font-bold text-white">
                  Choose How to Hide It
                </h3>
              </div>
              <p className="font-jb text-xs leading-relaxed text-[#949494]">
                Select one of the 3 hiding styles, or click any category tag above
                the editor to turn hiding on or off for that field.
              </p>
            </div>

            <div className="border border-white/15 bg-black p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center bg-emerald-500 font-jb text-xs font-bold text-black">
                  3
                </span>
                <h3 className="font-sg text-sm font-bold text-white">
                  Copy or Save Safely
                </h3>
              </div>
              <p className="font-jb text-xs leading-relaxed text-[#949494]">
                Review the output on the right, then click{' '}
                <strong className="text-white">Copy Safe Text</strong> or{' '}
                <strong className="text-white">Save .txt / .csv</strong>.
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 font-sg text-sm font-bold text-white">
              <Sliders className="h-4 w-4 text-[#c81b1c]" />
              Which hiding style should I pick?
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="border border-white/15 bg-black p-3.5 text-xs">
                <div className="font-sg font-bold text-white">Hide Completely</div>
                <code className="mt-1 inline-block border border-[#c81b1c] bg-[#c81b1c]/20 px-1.5 py-0.5 font-jb text-[11px] text-white">
                  [REDACTED_CARD]
                </code>
                <p className="mt-2 font-jb leading-relaxed text-[#949494]">
                  Best for maximum privacy with zero trailing digits or hints left behind.
                </p>
              </div>

              <div className="border border-white/15 bg-black p-3.5 text-xs">
                <div className="font-sg font-bold text-white">Keep Last 4</div>
                <code className="mt-1 inline-block border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-jb text-[11px] text-emerald-400">
                  XXXX-XXXX-XXXX-3454
                </code>
                <p className="mt-2 font-jb leading-relaxed text-[#949494]">
                  Best for support tickets or receipts where last digits aid triage.
                </p>
              </div>

              <div className="border border-white/15 bg-black p-3.5 text-xs">
                <div className="font-sg font-bold text-white">Fake Labels</div>
                <code className="mt-1 inline-block border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-jb text-[11px] text-amber-400">
                  USER_01 · CARD_01
                </code>
                <p className="mt-2 font-jb leading-relaxed text-[#949494]">
                  Best for AI prompts: recurring entities keep matching labels safely.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 border border-white/15 bg-black p-3.5 text-xs">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <div className="font-sg font-bold text-white">
                  Why weren&apos;t order IDs hidden?
                </div>
                <p className="mt-1 font-jb leading-relaxed text-[#949494]">
                  PrivateAir runs Luhn &amp; Verhoeff math checks to distinguish real cards
                  and Aadhaar numbers from normal order or tracking references.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border border-white/15 bg-black p-3.5 text-xs">
              <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[#c81b1c]" />
              <div>
                <div className="font-sg font-bold text-white">
                  Working with CSV spreadsheets?
                </div>
                <p className="mt-1 font-jb leading-relaxed text-[#949494]">
                  Load <strong className="text-white">Customer Data</strong> or upload a{' '}
                  <code>.csv</code> file and switch to{' '}
                  <strong className="text-white">CSV Table</strong> to inspect cells.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-black px-6 py-4">
          <span className="flex items-center gap-1.5 font-jb text-xs text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            100% offline in your browser — 0 bytes sent externally
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1 font-jb text-xs text-[#949494] sm:inline-flex">
              <MousePointerClick className="h-3.5 w-3.5" />
              Hover any highlight to inspect checks
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartUsing();
              }}
              className="cta-red inline-flex items-center gap-2 px-5 py-2 font-sg text-xs font-medium"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Start Using Tool</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
