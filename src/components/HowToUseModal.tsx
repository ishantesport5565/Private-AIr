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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="How to Use PrivateAir"
    >
      <div
        className="glass-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-[var(--bg-card-solid)]/95 shadow-2xl shadow-black"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#00f3ff]/40 bg-[#00f3ff]/15">
              <BookOpen className="h-4 w-4 text-[var(--accent-cyan)]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                How to Use PrivateAir (30-Second Guide)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                No technical background needed — just paste, hide, and copy.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pill-btn border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-2 text-[var(--text-muted)] hover:border-[#00f3ff]/50 hover:text-[var(--text-primary)]"
            aria-label="Close instructions"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="space-y-6 overflow-auto p-6">
          {/* Plain-English Intro */}
          <div className="rounded-2xl border border-[#00f3ff]/30 bg-[#00f3ff]/10 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-cyan)]" />
              <div className="text-sm leading-relaxed text-[var(--text-primary)]">
                <strong>What does this tool do?</strong> Before you paste
                messages, emails, or spreadsheets into ChatGPT or share them
                with someone, PrivateAir automatically hides private details
                (credit cards, phone numbers, emails, Aadhaar, PAN, API secrets,
                and IP addresses) <strong>100% inside your browser</strong> —
                nothing is ever uploaded. You can switch between Side-by-Side
                Diff, Graph View, Audit Table, and Category Cards at any time.
              </div>
            </div>
          </div>

          {/* 3-Step Visual Guide */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00f3ff] font-mono text-xs font-bold text-[#050505]">
                  1
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Add Your Text or File
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Paste any text into the left box, click one of the{' '}
                <strong className="text-[var(--text-primary)]">
                  Try an Example
                </strong>{' '}
                buttons, or click{' '}
                <strong className="text-[var(--text-primary)]">
                  Upload File
                </strong>{' '}
                to load a <code>.txt</code> or <code>.csv</code> spreadsheet.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00ff9c] font-mono text-xs font-bold text-[#050505]">
                  2
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Choose How to Hide It
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Pick one of the 3 masking styles. You can also click any colored
                tag (like <code>Email</code> or <code>Phone</code>) in the bar
                above the text to turn hiding on or off for that item.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white font-mono text-xs font-bold text-[#050505]">
                  3
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Copy or Download Safely
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Check the cleaned preview on the right, then click{' '}
                <strong className="text-[var(--text-primary)]">
                  Copy Safe Text
                </strong>{' '}
                or{' '}
                <strong className="text-[var(--text-primary)]">
                  Download .txt / .csv
                </strong>{' '}
                to use your safe version anywhere.
              </p>
            </div>
          </div>

          {/* Which Hiding Style Should I Pick? */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <Sliders className="h-4 w-4 text-[var(--accent-cyan)]" />
              Which hiding style should I pick?
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5 text-xs">
                <div className="font-bold text-[var(--text-primary)]">
                  Hide Completely
                </div>
                <code className="mt-1 inline-block rounded bg-[#00f3ff]/15 px-1.5 py-0.5 text-[11px] text-[var(--accent-cyan)]">
                  [REDACTED_CARD]
                </code>
                <p className="mt-2 leading-relaxed text-[var(--text-muted)]">
                  Best when you want sensitive details 100% gone with zero
                  hints left behind.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5 text-xs">
                <div className="font-bold text-[var(--text-primary)]">
                  Keep Last 4 Digits
                </div>
                <code className="mt-1 inline-block rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] text-emerald-400">
                  XXXX-XXXX-XXXX-3454
                </code>
                <p className="mt-2 leading-relaxed text-[var(--text-muted)]">
                  Best for support tickets or receipts where you still need to
                  recognize which card or email it was.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5 text-xs">
                <div className="font-bold text-[var(--text-primary)]">
                  Use Fake Labels
                </div>
                <code className="mt-1 inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] text-amber-400">
                  USER_01 · CARD_01
                </code>
                <p className="mt-2 leading-relaxed text-[var(--text-muted)]">
                  Best for ChatGPT or Claude! The same person always gets the
                  same label (<code>USER_01</code>) so AI keeps context.
                </p>
              </div>
            </div>
          </div>

          {/* Helpful Tips & FAQ */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5 text-xs">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <div className="font-bold text-[var(--text-primary)]">
                  Why weren&apos;t my order numbers hidden?
                </div>
                <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                  PrivateAir uses official math checks (Luhn &amp; Verhoeff) to
                  tell real credit cards and Aadhaar numbers apart from normal
                  order or tracking IDs — so your useful reference numbers stay
                  readable!
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5 text-xs">
              <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
              <div>
                <div className="font-bold text-[var(--text-primary)]">
                  Working with Excel / CSV spreadsheets?
                </div>
                <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                  Upload any <code>.csv</code> file (or click{' '}
                  <strong>Customer Data</strong>) and switch to{' '}
                  <strong>Sanitized CSV Table View</strong> to inspect every
                  cell before downloading.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-terminal)]/70 px-6 py-4">
          <span className="flex items-center gap-1.5 text-xs text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            100% offline in your browser — 0 bytes sent anywhere
          </span>
          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1 text-xs text-[var(--text-muted)] sm:inline-flex">
              <MousePointerClick className="h-3.5 w-3.5" />
              Hover any highlight to see why it matched
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartUsing();
              }}
              className="pill-btn inline-flex items-center gap-2 bg-[#00f3ff] px-5 py-2 text-xs font-bold text-[#050505] shadow-[0_0_14px_rgba(0,243,255,0.28)] hover:bg-[#47f6ff]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Got It — Start Using Tool</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
