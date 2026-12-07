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
    <section className="cobalt-panel p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-4 w-4 text-[#6ea0ff]" />
          <h2 className="font-sg text-sm font-bold uppercase tracking-wide text-white">
            Local Deterministic Pseudonym Map
          </h2>
          <span className="rounded border border-[#4f86ff]/35 bg-[#2557ff]/15 px-2.5 py-0.5 font-jb text-[11px] text-[#9ec0ff]">
            {entries.length} unique entities
          </span>
        </div>

        <button
          type="button"
          disabled={entries.length === 0}
          onClick={onDownloadMap}
          className="btn-cobalt flex items-center gap-1.5 px-4 py-1.5 font-sg text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download pseudonym-map.json</span>
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="font-jb text-xs text-[#9aa2b4]">
          No PII entities mapped yet. Load a sample or paste text to generate deterministic pseudonym tokens.
        </p>
      ) : (
        <div className="max-h-60 overflow-auto rounded-lg border border-white/12 bg-[#040711]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[#080d1a] font-jb text-[11px] uppercase tracking-wider text-[#9aa2b4]">
              <tr>
                <th className="border-b border-white/12 px-3.5 py-2.5">Token</th>
                <th className="border-b border-white/12 px-3.5 py-2.5">Category</th>
                <th className="border-b border-white/12 px-3.5 py-2.5">
                  Normalized Key
                </th>
                <th className="border-b border-white/12 px-3.5 py-2.5">
                  Sample Original
                </th>
                <th className="border-b border-white/12 px-3.5 py-2.5 text-right">
                  Hits
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-jb">
              {entries.map((entry) => {
                const theme = CATEGORY_THEME[entry.category];
                return (
                  <tr key={entry.token} className="hover:bg-white/[0.03]">
                    <td className="px-3.5 py-2 font-bold text-[#84adff]">
                      {entry.token}
                    </td>
                    <td className="px-3.5 py-2">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                      >
                        {theme.shortLabel}
                      </span>
                    </td>
                    <td className="px-3.5 py-2 text-[#e6e6e6]">
                      {entry.normalized}
                    </td>
                    <td className="px-3.5 py-2 text-[#9aa2b4]">
                      {entry.sampleOriginal}
                    </td>
                    <td className="px-3.5 py-2 text-right font-semibold text-white">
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
