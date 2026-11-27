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

type DashboardViewMode = 'diff' | 'graph' | 'table' | 'cards';

interface DiffViewerProps {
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
  const [viewMode, setViewMode] = useState<DashboardViewMode>('diff');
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

  // Unified entity list (works cleanly for both plain-text and CSV modes)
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

  const activeTotalMasked = isCsvMode && csvResult
    ? csvResult.aggregatedDetection.totalDetected
    : detection.totalDetected;

  const totalRawMatches = isCsvMode && csvResult
    ? csvResult.aggregatedDetection.totalDetected
    : rawDetection.totalDetected;

  const pausedItemsCount = Math.max(0, totalRawMatches - activeTotalMasked);
  const keptSafeCount = isCsvMode && csvResult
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
    const groups = new Map<
      PiiCategory,
      typeof entityRows
    >();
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
    <section className="glass-card overflow-hidden rounded-3xl">
      {/* Diff Toolbar, Dashboard Switcher & Span Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)]">
            <ArrowLeftRight className="h-4 w-4 text-[var(--accent-cyan)]" />
            <span>Live Sanitization Diff</span>
          </div>

          {/* Always-Available Dashboard View Switcher */}
          <div
            role="tablist"
            aria-label="Sanitization dashboard view"
            className="inline-flex flex-wrap rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-0.5 text-xs sm:rounded-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'diff'}
              onClick={() => setViewMode('diff')}
              className={`pill-btn flex items-center gap-1.5 px-3 py-1 font-medium ${
                viewMode === 'diff'
                  ? 'bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Side-by-Side Diff</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'graph'}
              onClick={() => setViewMode('graph')}
              className={`pill-btn flex items-center gap-1.5 px-3 py-1 font-medium ${
                viewMode === 'graph'
                  ? 'bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Graph View</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={`pill-btn flex items-center gap-1.5 px-3 py-1 font-medium ${
                viewMode === 'table'
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>{isCsvMode ? 'CSV Table View' : 'Audit Table'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
              className={`pill-btn flex items-center gap-1.5 px-3 py-1 font-medium ${
                viewMode === 'cards'
                  ? 'bg-[#ff00c1]/15 text-[#ff00c1]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Category Cards</span>
            </button>
          </div>
        </div>

        {/* Interactive Span Inspector Strip */}
        <div className="flex min-h-[28px] flex-wrap items-center gap-2 text-xs">
          {inspected ? (
            inspected.kind === 'match' ? (
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-1">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    CATEGORY_THEME[inspected.category].chipBg
                  } ${CATEGORY_THEME[inspected.category].chipText} ${
                    CATEGORY_THEME[inspected.category].chipBorder
                  }`}
                >
                  {CATEGORY_THEME[inspected.category].label}
                </span>
                <span className="text-[var(--text-muted)]">{inspected.note}</span>
                <span className="font-mono text-[var(--text-muted)]">→</span>
                <code className="font-mono font-semibold text-[var(--accent-cyan)]">
                  {inspected.replacement}
                </code>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1">
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-500">
                  {inspected.reason}
                </span>
                <span className="text-emerald-500">{inspected.note}</span>
              </div>
            )
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Info className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              Switch dashboard views above or hover highlights to inspect checks
            </span>
          )}
        </div>
      </div>

      {/* VIEW 1: GRAPH & ANALYTICS DASHBOARD */}
      {viewMode === 'graph' && (
        <div className="space-y-5 p-5">
          {/* Top KPI Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Items Hidden
              </div>
              <div className="mt-1 font-display text-2xl font-black text-[var(--accent-cyan)]">
                {activeTotalMasked}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Kept Safe IDs
              </div>
              <div className="mt-1 font-display text-2xl font-black text-emerald-500">
                {keptSafeCount}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Paused Filters
              </div>
              <div className="mt-1 font-display text-2xl font-black text-[#ff00c1]">
                {pausedItemsCount}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Risk Score
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-2xl font-black text-[var(--text-primary)]">
                  {risk.score}
                </span>
                <span className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                  / 100 · {risk.level}
                </span>
              </div>
            </div>
          </div>

          {/* Bar Chart + Donut Visual */}
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Category Breakdown Bar Chart */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-5 lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Detected Data Breakdown by Category
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Click any category bar to toggle masking on or off live
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Total scanned: {totalRawMatches}
                </span>
              </div>

              {totalRawMatches === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-muted)]">
                  No sensitive patterns detected in the current input. Try loading an example file above.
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
                        className={`block w-full rounded-xl p-1.5 text-left transition ${
                          count === 0
                            ? 'opacity-40 cursor-default'
                            : 'hover:bg-[var(--bg-card-solid)]/60 cursor-pointer'
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: theme.barHex }}
                            />
                            <span className={disabled ? 'line-through opacity-60' : ''}>
                              {theme.label}
                            </span>
                            {disabled && count > 0 && (
                              <span className="rounded-full bg-[#ff00c1]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#ff00c1]">
                                PAUSED
                              </span>
                            )}
                          </span>
                          <span className="font-mono font-bold text-[var(--text-primary)]">
                            {count}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-card-solid)]">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${count > 0 ? Math.max(pct, 6) : 0}%`,
                              backgroundColor: disabled ? '#64748b' : theme.barHex,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SVG Protection Coverage Donut Chart */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-5">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Protection Coverage Mix
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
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
                      stroke="rgba(148, 163, 184, 0.16)"
                      strokeWidth="14"
                    />
                    {donutTotal > 0 && (
                      <>
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#00f3ff"
                          strokeWidth="14"
                          strokeDasharray={`${hiddenArc} ${donutCircumference}`}
                          strokeDashoffset={0}
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#00ff9c"
                          strokeWidth="14"
                          strokeDasharray={`${safeArc} ${donutCircumference}`}
                          strokeDashoffset={-hiddenArc}
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#ff00c1"
                          strokeWidth="14"
                          strokeDasharray={`${pausedArc} ${donutCircumference}`}
                          strokeDashoffset={-(hiddenArc + safeArc)}
                        />
                      </>
                    )}
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-display text-xl font-black text-[var(--text-primary)]">
                      {donutTotal}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
                      Checked
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[var(--text-muted)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00f3ff]" />
                    Hidden Items
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {activeTotalMasked}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[var(--text-muted)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00ff9c]" />
                    Kept Safe IDs
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {keptSafeCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[var(--text-muted)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff00c1]" />
                    Paused (Exposed)
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {pausedItemsCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: TABLE VIEW (CSV CELLS OR STRUCTURED ENTITY AUDIT TABLE) */}
      {viewMode === 'table' && (
        isCsvMode && csvResult ? (
          <div className="p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[var(--text-muted)]">
                Parsed{' '}
                <strong className="text-[var(--text-primary)]">
                  {csvResult.rows.length}
                </strong>{' '}
                data rows ×{' '}
                <strong className="text-[var(--text-primary)]">
                  {csvResult.headers.length}
                </strong>{' '}
                columns via RFC-4180 client-side parser
              </div>
              <button
                type="button"
                onClick={() => setShowOriginalInTable((prev) => !prev)}
                className={`pill-btn flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium ${
                  showOriginalInTable
                    ? 'border-amber-500/45 bg-amber-500/15 text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-primary)] hover:border-[#00f3ff]/45'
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

            <div className="max-h-[440px] overflow-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[var(--bg-card-solid)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="border-b border-r border-[var(--border-subtle)] px-3 py-2.5">
                      #
                    </th>
                    {csvResult.headers.map((header, idx) => (
                      <th
                        key={`${header}-${idx}`}
                        className="border-b border-r border-[var(--border-subtle)] px-3 py-2.5 font-mono font-semibold whitespace-nowrap last:border-r-0"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {csvResult.rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="transition hover:bg-[var(--bg-card)]">
                      <td className="border-r border-[var(--border-subtle)] px-3 py-2 font-mono text-[var(--text-muted)]">
                        {rowIdx + 1}
                      </td>
                      {row.map((cell, cellIdx) => {
                        const hasPii = cell.detection.totalDetected > 0;
                        return (
                          <td
                            key={cellIdx}
                            className="border-r border-[var(--border-subtle)] px-3 py-2 font-mono align-top last:border-r-0"
                          >
                            {showOriginalInTable ? (
                              <span
                                className={
                                  hasPii
                                    ? 'text-[var(--accent-amber)]'
                                    : 'text-[var(--text-primary)]'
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
                                    <span
                                      key={sIdx}
                                      className="text-[var(--text-primary)]"
                                    >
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>
                Structured inspection of{' '}
                <strong className="text-[var(--text-primary)]">
                  {entityRows.length}
                </strong>{' '}
                hidden item(s) and{' '}
                <strong className="text-emerald-500">
                  {rawDetection.rejectedCandidates.length}
                </strong>{' '}
                checksum-verified safe ID(s)
              </span>
              <button
                type="button"
                disabled={!hasOutput}
                onClick={onCopyOutput}
                className="pill-btn flex items-center gap-1 bg-[#00f3ff] px-3 py-1 text-[10px] font-bold text-[#050505] hover:bg-[#47f6ff] disabled:opacity-40"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copied!' : 'Copy Safe Text'}</span>
              </button>
            </div>

            {entityRows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-6 text-center text-xs text-[var(--text-muted)]">
                No hidden entities to list yet. Paste text or choose an example file above.
              </div>
            ) : (
              <div className="max-h-[400px] overflow-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-[var(--bg-card-solid)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <tr>
                      <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">#</th>
                      <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">Category</th>
                      <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">Original Input</th>
                      <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">Safe Replacement</th>
                      <th className="border-b border-[var(--border-subtle)] px-3.5 py-2.5">Verification Proof</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {entityRows.map((row, idx) => {
                      const theme = CATEGORY_THEME[row.category];
                      return (
                        <tr key={row.id} className="hover:bg-[var(--bg-card)]">
                          <td className="px-3.5 py-2 font-mono text-[var(--text-muted)]">
                            {idx + 1}
                          </td>
                          <td className="px-3.5 py-2">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                            >
                              {theme.shortLabel}
                            </span>
                          </td>
                          <td className="px-3.5 py-2 font-mono text-[var(--accent-amber)]">
                            {row.original}
                          </td>
                          <td className="px-3.5 py-2 font-mono font-semibold text-[var(--accent-cyan)]">
                            {row.replacement}
                          </td>
                          <td className="px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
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

      {/* VIEW 3: GROUPED CATEGORY CARDS */}
      {viewMode === 'cards' && (
        <div className="p-5">
          {entityRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-6 text-center text-xs text-[var(--text-muted)]">
              No hidden entities found yet. Paste logs, emails, or choose a sample above to group detected fields by type.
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
                      className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${theme.dotColor}`}
                          />
                          {theme.label}
                        </span>
                        <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                          {items.length}×
                        </span>
                      </div>
                      <ul className="max-h-52 space-y-2 overflow-auto text-xs">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[11px]">
                              <span className="truncate text-[var(--accent-amber)]">
                                {item.original}
                              </span>
                              <span className="text-[var(--text-muted)]">→</span>
                              <span className="font-semibold text-[var(--accent-cyan)]">
                                {item.replacement}
                              </span>
                            </div>
                            <div className="mt-1 text-[10px] text-[var(--text-muted)]">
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

      {/* VIEW 4: SIDE-BY-SIDE DIFF (DEFAULT) */}
      {viewMode === 'diff' && (
        <div className="grid divide-y divide-[var(--border-subtle)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Left Pane: Input (Edit or Inspect PII) */}
          <div className="flex flex-col bg-[var(--bg-terminal)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-card-solid)]/70 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <div className="flex items-center gap-2.5">
                <span>Your Input</span>
                <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-0.5 text-[10px] normal-case">
                  <button
                    type="button"
                    onClick={() => setLeftTab('edit')}
                    className={`pill-btn flex items-center gap-1 px-2.5 py-0.5 font-medium ${
                      leftTab === 'edit'
                        ? 'bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftTab('inspect')}
                    className={`pill-btn flex items-center gap-1 px-2.5 py-0.5 font-medium ${
                      leftTab === 'inspect'
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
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
                    className="pill-btn border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-0.5 text-[10px] font-medium normal-case text-[var(--text-muted)] hover:border-[#ff00c1]/55 hover:text-[#ff00c1]"
                  >
                    Clear &amp; Paste
                  </button>
                )}
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium normal-case text-[var(--text-muted)]">
                  <input
                    type="checkbox"
                    checked={isCsvMode}
                    onChange={(e) => onToggleCsvMode(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-emerald-400"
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
                className="h-[400px] w-full resize-none bg-[var(--bg-terminal)] p-4 font-mono text-[13px] leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:ring-1 focus:ring-inset focus:ring-[#00f3ff]/40"
              />
            ) : (
              <div
                ref={leftScrollRef}
                onScroll={() => handleSyncScroll('left')}
                className="h-[400px] overflow-auto p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap break-words text-[var(--text-primary)]"
              >
                {rawText.length === 0 ? (
                  <span className="text-[var(--text-muted)] italic">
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
                          className="cursor-pointer rounded border-b-2 border-dashed border-emerald-400/70 bg-emerald-500/10 px-0.5 text-emerald-500 transition hover:bg-emerald-500/20"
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
                        className={`cursor-pointer rounded border px-1 py-0.5 text-[var(--text-primary)] transition ${theme.highlightBg} ${theme.highlightBorder}`}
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
          <div className="flex flex-col bg-[var(--bg-terminal)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-card-solid)]/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Safe Output · Ready to Share</span>
              </span>
              <button
                type="button"
                disabled={!hasOutput}
                onClick={onCopyOutput}
                className="pill-btn flex items-center gap-1 bg-[#00f3ff] px-3 py-1 text-[10px] font-bold normal-case text-[#050505] shadow-[0_0_12px_rgba(0,243,255,0.28)] hover:bg-[#47f6ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
              className="h-[400px] overflow-auto p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap break-words text-[var(--text-primary)]"
            >
              {rawText.length === 0 ? (
                <span className="text-[var(--text-muted)] italic">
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
