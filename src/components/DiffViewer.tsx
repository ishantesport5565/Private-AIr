import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Check,
  Copy,
  Eye,
  FileCode2,
  Info,
  LayoutGrid,
  Pencil,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import { CATEGORY_ORDER, CATEGORY_THEME } from './categoryTheme';
import type { CsvSanitizationResult } from '../engine/csvHandler';
import type {
  DetectionResult,
  PiiCategory,
  PiiMatch,
  RedactedSegment,
  RejectedCandidate,
  RiskSummary,
} from '../engine/types';

export type DashboardViewMode = 'diff' | 'graph' | 'table' | 'cards';

interface DiffViewerProps {
  viewMode?: DashboardViewMode;
  onViewModeChange?: (mode: DashboardViewMode) => void;
  rawText: string;
  onRawTextChange: (next: string) => void;
  onClear: () => void;
  rawDetection: DetectionResult;
  detection: DetectionResult;
  segments: RedactedSegment[];
  risk: RiskSummary;
  disabledCategories: ReadonlySet<PiiCategory>;
  onToggleCategory: (cat: PiiCategory) => void;
  isCsvMode: boolean;
  onToggleCsvMode: (next: boolean) => void;
  csvResult: CsvSanitizationResult | null;
  onCopyOutput: () => void;
  copied: boolean;
  hasOutput: boolean;
}

type InspectedItem =
  | {
      kind: 'match';
      category: PiiCategory;
      raw: string;
      replacement: string;
      note: string;
    }
  | {
      kind: 'rejected';
      raw: string;
      reason: string;
      note: string;
    };

type OriginalToken =
  | { kind: 'plain'; text: string }
  | { kind: 'match'; match: PiiMatch; replacement: string }
  | { kind: 'rejected'; rejected: RejectedCandidate };

function buildOriginalTokens(
  text: string,
  detection: DetectionResult,
  segments: RedactedSegment[],
): OriginalToken[] {
  const replacementByMatchId = new Map<string, string>();
  for (const seg of segments) {
    if (seg.isRedacted && seg.matchId) {
      replacementByMatchId.set(seg.matchId, seg.text);
    }
  }

  type SpanEvent =
    | { kind: 'match'; start: number; end: number; match: PiiMatch }
    | { kind: 'rejected'; start: number; end: number; rejected: RejectedCandidate };

  const events: SpanEvent[] = [
    ...detection.matches.map((m) => ({
      kind: 'match' as const,
      start: m.start,
      end: m.end,
      match: m,
    })),
    ...detection.rejectedCandidates.map((r) => ({
      kind: 'rejected' as const,
      start: r.start,
      end: r.end,
      rejected: r,
    })),
  ].sort((a, b) => a.start - b.start);

  const tokens: OriginalToken[] = [];
  let cursor = 0;

  for (const ev of events) {
    if (ev.start < cursor) continue;
    if (ev.start > cursor) {
      tokens.push({ kind: 'plain', text: text.slice(cursor, ev.start) });
    }
    if (ev.kind === 'match') {
      tokens.push({
        kind: 'match',
        match: ev.match,
        replacement: replacementByMatchId.get(ev.match.id) ?? '[REDACTED]',
      });
    } else {
      tokens.push({
        kind: 'rejected',
        rejected: ev.rejected,
      });
    }
    cursor = ev.end;
  }

  if (cursor < text.length) {
    tokens.push({ kind: 'plain', text: text.slice(cursor) });
  }

  return tokens;
}

export function DiffViewer({
  viewMode: controlledViewMode,
  onViewModeChange,
  rawText,
  onRawTextChange,
  onClear,
  rawDetection,
  detection,
  segments,
  risk,
  disabledCategories,
  onToggleCategory,
  isCsvMode,
  onToggleCsvMode,
  csvResult,
  onCopyOutput,
  copied,
  hasOutput,
}: DiffViewerProps) {
  const [internalViewMode, setInternalViewMode] =
    useState<DashboardViewMode>('diff');
  const viewMode = controlledViewMode ?? internalViewMode;
  const setViewMode = (next: DashboardViewMode) => {
    setInternalViewMode(next);
    onViewModeChange?.(next);
  };

  const [leftTab, setLeftTab] = useState<'edit' | 'inspect'>('edit');
  const [inspected, setInspected] = useState<InspectedItem | null>(null);
  const [showOriginalInTable, setShowOriginalInTable] = useState(false);

  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const syncingRef = useRef<'left' | 'right' | null>(null);

  const originalTokens = useMemo(
    () => buildOriginalTokens(rawText, detection, segments),
    [rawText, detection, segments],
  );

  const entityRows = useMemo(() => {
    const rows: {
      id: string;
      category: PiiCategory;
      original: string;
      replacement: string;
      note: string;
      source: string;
    }[] = [];

    if (isCsvMode && csvResult) {
      csvResult.rows.forEach((row, rIdx) => {
        row.forEach((cell, cIdx) => {
          cell.segments.forEach((seg, sIdx) => {
            if (seg.isRedacted && seg.category) {
              const colName = csvResult.headers[cIdx] ?? `Col ${cIdx + 1}`;
              rows.push({
                id: `csv-${rIdx}-${cIdx}-${sIdx}`,
                category: seg.category,
                original: seg.original ?? '',
                replacement: seg.text,
                note: seg.validationNote ?? '',
                source: `Row ${rIdx + 1} · ${colName}`,
              });
            }
          });
        });
      });
    } else {
      segments.forEach((seg, idx) => {
        if (seg.isRedacted && seg.category) {
          rows.push({
            id: seg.matchId ?? `seg-${idx}`,
            category: seg.category,
            original: seg.original ?? '',
            replacement: seg.text,
            note: seg.validationNote ?? '',
            source: 'Document',
          });
        }
      });
    }
    return rows;
  }, [isCsvMode, csvResult, segments]);

  const activeCategoryCounts = useMemo(() => {
    if (isCsvMode && csvResult) {
      return csvResult.aggregatedDetection.counts;
    }
    return rawDetection.counts;
  }, [isCsvMode, csvResult, rawDetection]);

  const activeTotalMasked =
    isCsvMode && csvResult
      ? csvResult.aggregatedDetection.totalDetected
      : detection.totalDetected;

  const totalRawMatches =
    isCsvMode && csvResult
      ? csvResult.aggregatedDetection.totalDetected
      : rawDetection.totalDetected;

  const pausedItemsCount = Math.max(0, totalRawMatches - activeTotalMasked);
  const keptSafeCount =
    isCsvMode && csvResult
      ? csvResult.aggregatedDetection.rejectedCandidates.length
      : rawDetection.rejectedCandidates.length;

  const maxCategoryCount = useMemo(() => {
    let max = 1;
    for (const cat of CATEGORY_ORDER) {
      const c = activeCategoryCounts[cat];
      if (c > max) max = c;
    }
    return max;
  }, [activeCategoryCounts]);

  const groupedEntities = useMemo(() => {
    const groups = new Map<PiiCategory, typeof entityRows>();
    for (const row of entityRows) {
      const list = groups.get(row.category) ?? [];
      list.push(row);
      groups.set(row.category, list);
    }
    return groups;
  }, [entityRows]);

  const handleSyncScroll = (source: 'left' | 'right') => {
    if (syncingRef.current && syncingRef.current !== source) {
      return;
    }
    const fromEl =
      source === 'left' ? leftScrollRef.current : rightScrollRef.current;
    const toEl =
      source === 'left' ? rightScrollRef.current : leftScrollRef.current;
    if (!fromEl || !toEl) return;

    syncingRef.current = source;
    toEl.scrollTop = fromEl.scrollTop;
    toEl.scrollLeft = fromEl.scrollLeft;
    requestAnimationFrame(() => {
      syncingRef.current = null;
    });
  };

  // SVG Donut chart geometry
  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutTotal = activeTotalMasked + pausedItemsCount + keptSafeCount;
  const hiddenArc =
    donutTotal > 0 ? (activeTotalMasked / donutTotal) * donutCircumference : 0;
  const safeArc =
    donutTotal > 0 ? (keptSafeCount / donutTotal) * donutCircumference : 0;
  const pausedArc =
    donutTotal > 0 ? (pausedItemsCount / donutTotal) * donutCircumference : 0;

  return (
    <section className="cobalt-panel overflow-hidden">
      {/* Toolbar, Dashboard Switcher & Span Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 font-jb text-xs font-medium uppercase tracking-[0.16em] text-white">
            <ArrowLeftRight className="h-4 w-4 text-[#6ea0ff]" />
            <span>Live Sanitization Diff</span>
          </div>

          <div
            role="tablist"
            aria-label="Sanitization dashboard view"
            className="inline-flex flex-wrap gap-1 rounded-lg border border-white/15 bg-[#040711] p-1 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'diff'}
              onClick={() => setViewMode('diff')}
              className={`ui-btn flex items-center gap-1.5 px-3 py-1.5 font-sg font-medium ${
                viewMode === 'diff'
                  ? 'btn-cobalt'
                  : 'text-[#9aa2b4] hover:text-white'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Text Diff</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'graph'}
              onClick={() => setViewMode('graph')}
              className={`ui-btn flex items-center gap-1.5 px-3 py-1.5 font-sg font-medium ${
                viewMode === 'graph'
                  ? 'btn-cobalt'
                  : 'text-[#9aa2b4] hover:text-white'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Charts</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={`ui-btn flex items-center gap-1.5 px-3 py-1.5 font-sg font-medium ${
                viewMode === 'table'
                  ? 'btn-cobalt'
                  : 'text-[#9aa2b4] hover:text-white'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>{isCsvMode ? 'CSV Table' : 'Table'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
              className={`ui-btn flex items-center gap-1.5 px-3 py-1.5 font-sg font-medium ${
                viewMode === 'cards'
                  ? 'btn-cobalt'
                  : 'text-[#9aa2b4] hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>By Type</span>
            </button>
          </div>
        </div>

        {/* Interactive Span Inspector Strip */}
        <div className="flex min-h-[28px] flex-wrap items-center gap-2 text-xs">
          {inspected ? (
            inspected.kind === 'match' ? (
              <div className="flex flex-wrap items-center gap-2 rounded border border-white/15 bg-[#040711] px-3 py-1 font-jb">
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                    CATEGORY_THEME[inspected.category].chipBg
                  } ${CATEGORY_THEME[inspected.category].chipText} ${
                    CATEGORY_THEME[inspected.category].chipBorder
                  }`}
                >
                  {CATEGORY_THEME[inspected.category].label}
                </span>
                <span className="text-[#9aa2b4]">{inspected.note}</span>
                <span className="text-[#9aa2b4]">→</span>
                <code className="font-semibold text-[#84adff]">
                  {inspected.replacement}
                </code>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/12 px-3 py-1 font-jb">
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  {inspected.reason}
                </span>
                <span className="text-emerald-400">{inspected.note}</span>
              </div>
            )
          ) : (
            <span className="flex items-center gap-1.5 font-jb text-[11px] text-[#9aa2b4]">
              <Info className="h-3.5 w-3.5 text-[#6ea0ff]" />
              Switch views or hover highlights to inspect checks
            </span>
          )}
        </div>
      </div>

      {/* VIEW 1: GRAPH & ANALYTICS */}
      {viewMode === 'graph' && (
        <div className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-white/12 bg-[#040711] p-4">
              <div className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Items Hidden
              </div>
              <div className="mt-1 font-jb text-2xl font-medium text-[#6ea0ff]">
                {activeTotalMasked}
              </div>
            </div>
            <div className="rounded-lg border border-white/12 bg-[#040711] p-4">
              <div className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Kept Safe IDs
              </div>
              <div className="mt-1 font-jb text-2xl font-medium text-emerald-400">
                {keptSafeCount}
              </div>
            </div>
            <div className="rounded-lg border border-white/12 bg-[#040711] p-4">
              <div className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Paused Filters
              </div>
              <div className="mt-1 font-jb text-2xl font-medium text-rose-400">
                {pausedItemsCount}
              </div>
            </div>
            <div className="rounded-lg border border-white/12 bg-[#040711] p-4">
              <div className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Risk Score
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-jb text-2xl font-medium text-white">
                  {risk.score}
                </span>
                <span className="font-jb text-[11px] text-[#9aa2b4]">
                  / 100 · {risk.level}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="rounded-lg border border-white/12 bg-[#040711] p-5 lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-sg text-sm font-bold text-white">
                    Detected Data Breakdown by Category
                  </h3>
                  <p className="font-jb text-[11px] text-[#9aa2b4]">
                    Click any category bar to toggle masking live
                  </p>
                </div>
                <span className="font-jb text-[11px] text-[#9aa2b4]">
                  Total scanned: {totalRawMatches}
                </span>
              </div>

              {totalRawMatches === 0 ? (
                <div className="rounded border border-dashed border-white/15 p-6 text-center font-jb text-xs text-[#9aa2b4]">
                  No sensitive patterns detected yet. Try loading a sample file above.
                </div>
              ) : (
                <div className="space-y-3">
                  {CATEGORY_ORDER.map((cat) => {
                    const count = activeCategoryCounts[cat];
                    const theme = CATEGORY_THEME[cat];
                    const pct = Math.round((count / maxCategoryCount) * 100);
                    const disabled = disabledCategories.has(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onToggleCategory(cat)}
                        disabled={count === 0}
                        className={`block w-full rounded p-1.5 text-left transition ${
                          count === 0
                            ? 'cursor-default opacity-35'
                            : 'cursor-pointer hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between font-jb text-xs">
                          <span className="flex items-center gap-2 text-white">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: theme.barHex }}
                            />
                            <span className={disabled ? 'line-through opacity-60' : ''}>
                              {theme.label}
                            </span>
                            {disabled && count > 0 && (
                              <span className="rounded border border-rose-500/45 bg-rose-500/15 px-1.5 py-0.5 text-[9px] text-rose-300">
                                PAUSED
                              </span>
                            )}
                          </span>
                          <span className="font-bold text-white">{count}</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${count > 0 ? Math.max(pct, 6) : 0}%`,
                              backgroundColor: disabled ? '#52525b' : theme.barHex,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-white/12 bg-[#040711] p-5">
              <div>
                <h3 className="font-sg text-sm font-bold text-white">
                  Protection Coverage Mix
                </h3>
                <p className="font-jb text-[11px] text-[#9aa2b4]">
                  Hidden items vs. checksum-verified safe IDs
                </p>
              </div>

              <div className="my-4 flex items-center justify-center">
                <div className="relative flex h-36 w-36 items-center justify-center">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r={donutRadius}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="14"
                    />
                    {donutTotal > 0 && (
                      <>
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#4f86ff"
                          strokeWidth="14"
                          strokeDasharray={`${hiddenArc} ${donutCircumference}`}
                          strokeDashoffset={0}
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#34d399"
                          strokeWidth="14"
                          strokeDasharray={`${safeArc} ${donutCircumference}`}
                          strokeDashoffset={-hiddenArc}
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#fb7185"
                          strokeWidth="14"
                          strokeDasharray={`${pausedArc} ${donutCircumference}`}
                          strokeDashoffset={-(hiddenArc + safeArc)}
                        />
                      </>
                    )}
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-jb text-xl font-bold text-white">
                      {donutTotal}
                    </div>
                    <div className="font-jb text-[9px] uppercase tracking-wider text-[#9aa2b4]">
                      Checked
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 font-jb text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#9aa2b4]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#4f86ff]" />
                    Hidden Items
                  </span>
                  <span className="font-bold text-white">{activeTotalMasked}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#9aa2b4]">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    Kept Safe IDs
                  </span>
                  <span className="font-bold text-white">{keptSafeCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#9aa2b4]">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    Paused (Exposed)
                  </span>
                  <span className="font-bold text-white">{pausedItemsCount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: TABLE VIEW */}
      {viewMode === 'table' && (
        isCsvMode && csvResult ? (
          <div className="p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="font-jb text-xs text-[#9aa2b4]">
                Parsed{' '}
                <strong className="text-white">{csvResult.rows.length}</strong>{' '}
                data rows ×{' '}
                <strong className="text-white">{csvResult.headers.length}</strong>{' '}
                columns via RFC-4180 client-side parser
              </div>
              <button
                type="button"
                onClick={() => setShowOriginalInTable((prev) => !prev)}
                className={`ui-btn flex items-center gap-1.5 border px-3.5 py-1.5 font-jb text-xs ${
                  showOriginalInTable
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-400'
                    : 'border-white/15 bg-[#040711] text-[#e6e6e6] hover:border-white/40'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>
                  {showOriginalInTable
                    ? 'Showing Original Cells'
                    : 'Compare Original Cells'}
                </span>
              </button>
            </div>

            <div className="max-h-[440px] overflow-auto rounded-lg border border-white/12 bg-[#040711]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[#080d1a] font-jb text-[11px] uppercase tracking-wider text-[#9aa2b4]">
                  <tr>
                    <th className="border-b border-r border-white/12 px-3 py-2.5">
                      #
                    </th>
                    {csvResult.headers.map((header, idx) => (
                      <th
                        key={`${header}-${idx}`}
                        className="border-b border-r border-white/12 px-3 py-2.5 font-semibold whitespace-nowrap last:border-r-0"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 font-jb">
                  {csvResult.rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="hover:bg-white/[0.03]">
                      <td className="border-r border-white/10 px-3 py-2 text-[#9aa2b4]">
                        {rowIdx + 1}
                      </td>
                      {row.map((cell, cellIdx) => {
                        const hasPii = cell.detection.totalDetected > 0;
                        return (
                          <td
                            key={cellIdx}
                            className="border-r border-white/10 px-3 py-2 align-top last:border-r-0"
                          >
                            {showOriginalInTable ? (
                              <span
                                className={
                                  hasPii ? 'text-amber-400' : 'text-white'
                                }
                              >
                                {cell.original}
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center gap-0.5">
                                {cell.segments.map((seg, sIdx) =>
                                  seg.isRedacted && seg.category ? (
                                    <span
                                      key={sIdx}
                                      title={`${seg.category}: ${seg.validationNote ?? ''}`}
                                      className={`inline-block rounded border px-1 py-0.5 text-[11px] font-semibold ${
                                        CATEGORY_THEME[seg.category].redactedBg
                                      }`}
                                    >
                                      {seg.text}
                                    </span>
                                  ) : (
                                    <span key={sIdx} className="text-[#e6e6e6]">
                                      {seg.text}
                                    </span>
                                  ),
                                )}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-jb text-xs text-[#9aa2b4]">
              <span>
                Structured view of{' '}
                <strong className="text-white">{entityRows.length}</strong> hidden
                item(s) and{' '}
                <strong className="text-emerald-400">
                  {rawDetection.rejectedCandidates.length}
                </strong>{' '}
                checksum-verified safe ID(s)
              </span>
              <button
                type="button"
                disabled={!hasOutput}
                onClick={onCopyOutput}
                className="btn-cobalt flex items-center gap-1.5 px-3 py-1.5 font-sg text-[11px] font-medium disabled:opacity-40"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied!' : 'Copy Safe Text'}</span>
              </button>
            </div>

            {entityRows.length === 0 ? (
              <div className="rounded border border-dashed border-white/15 bg-[#040711] p-6 text-center font-jb text-xs text-[#9aa2b4]">
                No hidden entities to list yet. Paste text or choose a sample above.
              </div>
            ) : (
              <div className="max-h-[400px] overflow-auto rounded-lg border border-white/12 bg-[#040711]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-[#080d1a] font-jb text-[11px] uppercase tracking-wider text-[#9aa2b4]">
                    <tr>
                      <th className="border-b border-white/12 px-3.5 py-2.5">#</th>
                      <th className="border-b border-white/12 px-3.5 py-2.5">Category</th>
                      <th className="border-b border-white/12 px-3.5 py-2.5">Original Input</th>
                      <th className="border-b border-white/12 px-3.5 py-2.5">Safe Replacement</th>
                      <th className="border-b border-white/12 px-3.5 py-2.5">Verification Proof</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 font-jb">
                    {entityRows.map((row, idx) => {
                      const theme = CATEGORY_THEME[row.category];
                      return (
                        <tr key={row.id} className="hover:bg-white/[0.03]">
                          <td className="px-3.5 py-2 text-[#9aa2b4]">
                            {idx + 1}
                          </td>
                          <td className="px-3.5 py-2">
                            <span
                              className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                            >
                              {theme.shortLabel}
                            </span>
                          </td>
                          <td className="px-3.5 py-2 text-amber-400">
                            {row.original}
                          </td>
                          <td className="px-3.5 py-2 font-semibold text-[#84adff]">
                            {row.replacement}
                          </td>
                          <td className="px-3.5 py-2 text-[11px] text-[#9aa2b4]">
                            {row.note}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      )}

      {/* VIEW 3: GROUPED BY TYPE */}
      {viewMode === 'cards' && (
        <div className="p-5">
          {entityRows.length === 0 ? (
            <div className="rounded border border-dashed border-white/15 bg-[#040711] p-6 text-center font-jb text-xs text-[#9aa2b4]">
              No hidden entities found yet. Paste logs, emails, or choose a sample above.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {CATEGORY_ORDER.filter((cat) => groupedEntities.has(cat)).map(
                (cat) => {
                  const theme = CATEGORY_THEME[cat];
                  const items = groupedEntities.get(cat) ?? [];
                  return (
                    <div
                      key={cat}
                      className="flex flex-col rounded-lg border border-white/12 bg-[#040711] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-white/12 pb-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-jb text-xs font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${theme.dotColor}`} />
                          {theme.label}
                        </span>
                        <span className="font-jb text-xs font-bold text-white">
                          {items.length}×
                        </span>
                      </div>
                      <ul className="max-h-52 space-y-2 overflow-auto text-xs">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="rounded border border-white/10 bg-[#080d1a] p-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 font-jb text-[11px]">
                              <span className="truncate text-amber-400">
                                {item.original}
                              </span>
                              <span className="text-[#9aa2b4]">→</span>
                              <span className="font-semibold text-[#84adff]">
                                {item.replacement}
                              </span>
                            </div>
                            <div className="mt-1 font-jb text-[10px] text-[#9aa2b4]">
                              {item.note}
                              {item.source !== 'Document' ? ` (${item.source})` : ''}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW 4: TEXT DIFF (DEFAULT) */}
      {viewMode === 'diff' && (
        <div className="grid divide-y divide-white/12 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Left Pane: Input */}
          <div className="flex flex-col bg-[#040711]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#080d1a] px-4 py-2 font-jb text-[11px] uppercase tracking-wider text-[#9aa2b4]">
              <div className="flex items-center gap-2.5">
                <span>Your Input</span>
                <div className="inline-flex rounded border border-white/15 bg-[#040711] p-0.5 text-[10px] normal-case">
                  <button
                    type="button"
                    onClick={() => setLeftTab('edit')}
                    className={`ui-btn flex items-center gap-1 px-2.5 py-0.5 font-medium ${
                      leftTab === 'edit'
                        ? 'btn-cobalt'
                        : 'text-[#9aa2b4] hover:text-white'
                    }`}
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftTab('inspect')}
                    className={`ui-btn flex items-center gap-1 px-2.5 py-0.5 font-medium ${
                      leftTab === 'inspect'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'text-[#9aa2b4] hover:text-white'
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    <span>Highlight PII ({detection.totalDetected})</span>
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {rawText.length > 0 && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="ui-btn border border-white/15 bg-[#040711] px-2.5 py-0.5 text-[10px] font-medium normal-case text-[#9aa2b4] hover:border-rose-400/60 hover:text-rose-300"
                  >
                    Clear &amp; Paste
                  </button>
                )}
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium normal-case text-[#9aa2b4]">
                  <input
                    type="checkbox"
                    checked={isCsvMode}
                    onChange={(e) => onToggleCsvMode(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#2557ff]"
                  />
                  <span>CSV mode</span>
                </label>
              </div>
            </div>
            {leftTab === 'edit' ? (
              <textarea
                id="raw-input-textarea"
                value={rawText}
                onChange={(e) => onRawTextChange(e.target.value)}
                spellCheck={false}
                placeholder="Paste raw logs, customer CSV, KYC records, or clinical notes here..."
                className="h-[390px] w-full resize-none bg-[#040711] p-4 font-jb text-[13px] leading-6 text-white outline-none placeholder:text-[#9aa2b4] focus:ring-1 focus:ring-inset focus:ring-[#4f86ff]/60"
              />
            ) : (
              <div
                ref={leftScrollRef}
                onScroll={() => handleSyncScroll('left')}
                className="h-[390px] overflow-auto p-4 font-jb text-[13px] leading-6 whitespace-pre-wrap break-words text-[#e6e6e6]"
              >
                {rawText.length === 0 ? (
                  <span className="italic text-[#9aa2b4]">
                    Paste logs, KYC text, clinical notes, or upload a .txt / .csv file above to inspect detected PII...
                  </span>
                ) : (
                  originalTokens.map((token, idx) => {
                    if (token.kind === 'plain') {
                      return <span key={idx}>{token.text}</span>;
                    }
                    if (token.kind === 'rejected') {
                      const rej = token.rejected;
                      return (
                        <span
                          key={rej.id}
                          onMouseEnter={() =>
                            setInspected({
                              kind: 'rejected',
                              raw: rej.raw,
                              reason: rej.reason,
                              note: rej.detail,
                            })
                          }
                          onClick={() =>
                            setInspected({
                              kind: 'rejected',
                              raw: rej.raw,
                              reason: rej.reason,
                              note: rej.detail,
                            })
                          }
                          className="cursor-pointer border-b-2 border-dashed border-emerald-400/75 bg-emerald-500/10 px-0.5 text-emerald-400 transition hover:bg-emerald-500/20"
                          title={rej.detail}
                        >
                          {rej.raw}
                        </span>
                      );
                    }
                    const m = token.match;
                    const theme = CATEGORY_THEME[m.category];
                    return (
                      <mark
                        key={m.id}
                        onMouseEnter={() =>
                          setInspected({
                            kind: 'match',
                            category: m.category,
                            raw: m.raw,
                            replacement: token.replacement,
                            note: m.validationNote,
                          })
                        }
                        onClick={() =>
                          setInspected({
                            kind: 'match',
                            category: m.category,
                            raw: m.raw,
                            replacement: token.replacement,
                            note: m.validationNote,
                          })
                        }
                        className={`cursor-pointer rounded border px-1 py-0.5 text-white transition ${theme.highlightBg} ${theme.highlightBorder}`}
                        title={`${theme.label}: ${m.validationNote}`}
                      >
                        {m.raw}
                      </mark>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Right Pane: Sanitized Output */}
          <div className="flex flex-col bg-[#040711]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#080d1a] px-4 py-2 font-jb text-[11px] uppercase tracking-wider text-white">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Safe Output · Ready to Share</span>
              </span>
              <button
                type="button"
                disabled={!hasOutput}
                onClick={onCopyOutput}
                className="btn-cobalt flex items-center gap-1.5 px-3 py-1 font-sg text-[11px] font-medium normal-case disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div
              ref={rightScrollRef}
              onScroll={() => handleSyncScroll('right')}
              className="h-[390px] overflow-auto p-4 font-jb text-[13px] leading-6 whitespace-pre-wrap break-words text-[#e6e6e6]"
            >
              {rawText.length === 0 ? (
                <span className="italic text-[#9aa2b4]">
                  Sanitized output will appear here in real time...
                </span>
              ) : (
                segments.map((seg, idx) => {
                  if (!seg.isRedacted || !seg.category) {
                    return <span key={idx}>{seg.text}</span>;
                  }
                  const theme = CATEGORY_THEME[seg.category];
                  return (
                    <span
                      key={idx}
                      onMouseEnter={() =>
                        setInspected({
                          kind: 'match',
                          category: seg.category!,
                          raw: seg.original ?? '',
                          replacement: seg.text,
                          note: seg.validationNote ?? '',
                        })
                      }
                      className={`inline-block cursor-pointer rounded border px-1 py-0.5 font-semibold ${theme.redactedBg}`}
                      title={`Original: ${seg.original ?? ''}`}
                    >
                      {seg.text}
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
