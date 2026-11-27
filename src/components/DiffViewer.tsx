import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Eye,
  FileCode2,
  Info,
  Pencil,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import { CATEGORY_THEME } from './categoryTheme';
import type { CsvSanitizationResult } from '../engine/csvHandler';
import type {
  DetectionResult,
  PiiCategory,
  PiiMatch,
  RedactedSegment,
  RejectedCandidate,
} from '../engine/types';

interface DiffViewerProps {
  rawText: string;
  onRawTextChange: (next: string) => void;
  onClear: () => void;
  detection: DetectionResult;
  segments: RedactedSegment[];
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
  detection,
  segments,
  isCsvMode,
  onToggleCsvMode,
  csvResult,
  onCopyOutput,
  copied,
  hasOutput,
}: DiffViewerProps) {
  const [viewMode, setViewMode] = useState<'diff' | 'table'>('diff');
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

  const activeViewMode = isCsvMode ? viewMode : 'diff';

  return (
    <section className="glass-card overflow-hidden rounded-3xl">
      {/* Diff Toolbar & Span Inspector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)]">
            <ArrowLeftRight className="h-4 w-4 text-[var(--accent-cyan)]" />
            <span>Live Sanitization Diff</span>
          </div>

          {isCsvMode && (
            <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('diff')}
                className={`pill-btn flex items-center gap-1.5 px-3 py-1 font-medium ${
                  activeViewMode === 'diff'
                    ? 'bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>Raw Diff View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`pill-btn flex items-center gap-1.5 px-3 py-1 font-medium ${
                  activeViewMode === 'table'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>CSV Table View</span>
              </button>
            </div>
          )}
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
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                  {inspected.reason}
                </span>
                <span className="text-emerald-400">{inspected.note}</span>
              </div>
            )
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Info className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              Hover or click any highlighted span to inspect checksum validation
            </span>
          )}
        </div>
      </div>

      {activeViewMode === 'table' && csvResult ? (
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
                        ? 'bg-emerald-500/20 text-emerald-400'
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
                          className="cursor-pointer rounded border-b-2 border-dashed border-emerald-400/70 bg-emerald-500/10 px-0.5 text-emerald-400 transition hover:bg-emerald-500/20"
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
