import { Download, KeyRound } from 'lucide-react';
import { CyberButton } from './CyberButton';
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
    <div className="glass-panel p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-4 w-4 text-[#ff2d2d]" />
          <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
            Local Deterministic Pseudonym Map
          </h3>
          <span className="border border-white/15 bg-black/80 px-2.5 py-0.5 font-mono text-[11px] text-[#e4e4e7]">
            {entries.length} unique entities
          </span>
        </div>

        <CyberButton
          variant="primary"
          size="sm"
          disabled={entries.length === 0}
          onClick={onDownloadMap}
          leftIcon={<Download className="h-3.5 w-3.5" />}
        >
          Download pseudonym-map.json
        </CyberButton>
      </div>

      {entries.length === 0 ? (
        <p className="font-sans text-sm text-[#9ca3af]">
          No PII entities mapped yet. Load a sample or paste text to generate deterministic pseudonym tokens.
        </p>
      ) : (
        <div className="max-h-60 overflow-auto border border-white/10 bg-black">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[#0b0b0f] font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
              <tr>
                <th className="border-b border-white/10 px-3.5 py-2.5">Token</th>
                <th className="border-b border-white/10 px-3.5 py-2.5">Category</th>
                <th className="border-b border-white/10 px-3.5 py-2.5">
                  Normalized Key
                </th>
                <th className="border-b border-white/10 px-3.5 py-2.5">
                  Sample Original
                </th>
                <th className="border-b border-white/10 px-3.5 py-2.5 text-right">
                  Hits
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-mono">
              {entries.map((entry) => {
                const theme = CATEGORY_THEME[entry.category];
                return (
                  <tr key={entry.token} className="hover:bg-white/[0.03]">
                    <td className="px-3.5 py-2 font-bold text-white">
                      {entry.token}
                    </td>
                    <td className="px-3.5 py-2">
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                      >
                        {theme.shortLabel}
                      </span>
                    </td>
                    <td className="px-3.5 py-2 text-[#e4e4e7]">
                      {entry.normalized}
                    </td>
                    <td className="px-3.5 py-2 text-[#9ca3af]">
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
    </div>
  );
}
