import { Download, KeyRound } from 'lucide-react';
import { CATEGORY_THEME } from './categoryTheme';
import type { PseudonymEntry } from '../engine/types';

interface PseudonymTableProps {
  entries: PseudonymEntry[];
  onDownloadMap: () => void;
}

export function PseudonymTable({
  entries,
  onDownloadMap,
}: PseudonymTableProps) {
  return (
    <section className="glass-card rounded-3xl p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-4 w-4 text-[var(--accent-cyan)]" />
          <h2 className="font-display text-sm font-black uppercase tracking-wide text-[var(--text-primary)]">
            Local Deterministic Pseudonym Map
          </h2>
          <span className="rounded-full bg-[#00f3ff]/15 px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-cyan)]">
            {entries.length} unique entities
          </span>
        </div>

        <button
          type="button"
          disabled={entries.length === 0}
          onClick={onDownloadMap}
          className="pill-btn flex items-center gap-1.5 border border-[#00f3ff]/45 bg-[#00f3ff]/15 px-4 py-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:bg-[#00f3ff]/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download pseudonym-map.json</span>
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">
          No PII entities mapped yet. Load a sample or paste text to generate deterministic pseudonym tokens.
        </p>
      ) : (
        <div className="max-h-60 overflow-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[var(--bg-card-solid)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">
                  Token
                </th>
                <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">
                  Category
                </th>
                <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">
                  Normalized Key
                </th>
                <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">
                  Sample Original
                </th>
                <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5 text-right">
                  Hits
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {entries.map((entry) => {
                const theme = CATEGORY_THEME[entry.category];
                return (
                  <tr key={entry.token} className="hover:bg-[var(--bg-card)]">
                    <td className="px-3.5 py-2 font-mono font-bold text-[var(--accent-cyan)]">
                      {entry.token}
                    </td>
                    <td className="px-3.5 py-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                      >
                        {theme.shortLabel}
                      </span>
                    </td>
                    <td className="px-3.5 py-2 font-mono text-[var(--text-primary)]">
                      {entry.normalized}
                    </td>
                    <td className="px-3.5 py-2 font-mono text-[var(--text-muted)]">
                      {entry.sampleOriginal}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono font-semibold text-[var(--text-primary)]">
                      {entry.occurrences}×
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
