import { useMemo, useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { CyberButton } from './CyberButton';
import { rehydrateAiReply } from '../engine/redactor';
import type { PseudonymEntry } from '../engine/types';

interface AiRehydratorPanelProps {
  entries: PseudonymEntry[];
}

/**
 * Step-2 AI Round-Trip helper: lets everyday users paste an AI reply
 * containing Fake Labels (USER_01, PAN_01, etc.) and restores the original
 * values locally in browser memory.
 */
export function AiRehydratorPanel({ entries }: AiRehydratorPanelProps) {
  const [aiReply, setAiReply] = useState('');
  const [copiedRestored, setCopiedRestored] = useState(false);

  const { restoredText, replacementsCount } = useMemo(
    () => rehydrateAiReply(aiReply, entries),
    [aiReply, entries],
  );

  const handleCopyRestored = async () => {
    if (!restoredText) return;
    try {
      await navigator.clipboard.writeText(restoredText);
      setCopiedRestored(true);
      window.setTimeout(() => setCopiedRestored(false), 1500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="glass-panel p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00e5a0]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>SAFE AI ROUND-TRIP · STEP 2</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-white">
            Paste AI Reply to Restore Real Details Locally
          </h3>
          <p className="font-sans text-sm text-[#9ca3af]">
            After ChatGPT or Gemini replies using Fake Labels (like{' '}
            <code className="font-mono text-white">USER_01</code> or{' '}
            <code className="font-mono text-white">PAN_01</code>), paste it here to
            swap real details back inside your own tab.
          </p>
        </div>

        <CyberButton
          variant={copiedRestored ? 'safe' : 'secondary'}
          size="sm"
          disabled={!restoredText}
          onClick={handleCopyRestored}
          leftIcon={
            copiedRestored ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )
          }
        >
          {copiedRestored ? 'Copied Restored!' : 'Copy Restored Reply'}
        </CyberButton>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label
            htmlFor="ai-reply-input"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]"
          >
            Paste AI Response (with Fake Labels)
          </label>
          <textarea
            id="ai-reply-input"
            value={aiReply}
            onChange={(e) => setAiReply(e.target.value)}
            rows={4}
            placeholder={
              entries.length > 0
                ? `e.g. Please verify ${entries[0].token} before approving the ticket.`
                : 'Switch to Fake Labels above first so tokens like USER_01 / PAN_01 are generated.'
            }
            className="w-full resize-y border border-white/15 bg-[#040406] p-3 font-mono text-xs leading-relaxed text-white outline-none placeholder:text-[#71717a] focus:border-[#ff2d2d]"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#00e5a0]">
            <span>Restored Final Output (Local Only)</span>
            <span>{replacementsCount} restored</span>
          </div>
          <div className="min-h-[106px] whitespace-pre-wrap break-words border border-[#00e5a0]/35 bg-[#040807] p-3 font-mono text-xs leading-relaxed text-[#e4e4e7]">
            {restoredText || (
              <span className="italic text-[#71717a]">
                Real values will reappear here locally without ever reaching the AI...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
