import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

const MARQUEE_ITEMS = [
  'LUHN MOD-10 VALIDATION',
  'UIDAI VERHOEFF CHECKSUM',
  'PAN ENTITY CLASSIFIER',
  'RFC-4180 CSV SANITIZER',
  '0 BYTES EXTERNAL EGRESS',
  'LOCAL PSEUDONYM VAULT',
];

export function MarqueeBanner() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className="marquee-container relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-card)] py-5 backdrop-blur-md"
      aria-label="Core Sanitization Capabilities"
    >
      <div
        className={`animate-marquee flex items-center gap-10 whitespace-nowrap ${
          paused ? 'paused' : ''
        }`}
      >
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((phrase, idx) => (
          <div key={`${phrase}-${idx}`} className="flex items-center gap-10">
            <span
              className={`font-display text-3xl font-black uppercase tracking-tighter sm:text-5xl ${
                idx % 2 === 0
                  ? 'text-[var(--text-primary)] opacity-[0.09]'
                  : 'text-transparent [-webkit-text-stroke:1px_var(--marquee-stroke)]'
              }`}
            >
              {phrase}
            </span>
            <span
              className="h-2 w-2 rounded-full bg-[#00f3ff]/35"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="pill-btn absolute right-4 top-1/2 z-10 flex -translate-y-1/2 items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-terminal)]/90 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] backdrop-blur-md hover:border-[#00f3ff]/50 hover:text-[var(--accent-cyan)]"
        aria-label={paused ? 'Resume ticker' : 'Pause ticker'}
      >
        {paused ? (
          <>
            <Play className="h-3 w-3" />
            <span>Play</span>
          </>
        ) : (
          <>
            <Pause className="h-3 w-3" />
            <span>Pause</span>
          </>
        )}
      </button>
    </div>
  );
}
