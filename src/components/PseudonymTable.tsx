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
    <section className="rounded-2xl border border-cyan-500/30 bg-slate-900/75 p-4 shadow-xl shadow-black/30">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">
            Local Deterministic Pseudonym Map
          </h2>
          <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
            {entries.length} unique entities
          </span>
        </div>

        <button
          type="button"
          disabled={entries.length === 0}
          onClick={onDownloadMap}
          className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Download pseudonym-map.json
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-slate-400">
          No PII entities mapped yet. Load a sample or paste text to generate deterministic pseudonym tokens.
        </p>
      ) : (
        <div className="max-h-60 overflow-auto rounded-xl border border-slate-800 bg-slate-950/80">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-900 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="border-b border-slate-800 px-3 py-2">Token</th>
                <th className="border-b border-slate-800 px-3 py-2">Category</th>
                <th className="border-b border-slate-800 px-3 py-2">
                  Normalized Key
                </th>
                <th className="border-b border-slate-800 px-3 py-2">
                  Sample Original
                </th>
                <th className="border-b border-slate-800 px-3 py-2 text-right">
                  Hits
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {entries.map((entry) => {
                const theme = CATEGORY_THEME[entry.category];
                return (
                  <tr key={entry.token} className="hover:bg-slate-900/50">
                    <td className="px-3 py-2 font-mono font-bold text-cyan-300">
                      {entry.token}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                      >
                        {theme.shortLabel}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {entry.normalized}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-400">
                      {entry.sampleOriginal}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-slate-200">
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
