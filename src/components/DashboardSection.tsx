import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  FileCode2,
  Filter,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Lock,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import { AiRehydratorPanel } from './AiRehydratorPanel';
import { CyberButton } from './CyberButton';
import { PhotoShieldStudio } from './PhotoShieldStudio';
import { PseudonymTable } from './PseudonymTable';
import { SectionHeader } from './SectionHeader';
import { RevealSection } from './TiltCard';
import { CATEGORY_ORDER, CATEGORY_THEME } from './categoryTheme';
import type { CsvSanitizationResult } from '../engine/csvHandler';
import type {
  DetectionResult,
  PiiCategory,
  PiiMatch,
  PseudonymEntry,
  RedactedSegment,
  RedactionMode,
  RejectedCandidate,
  RiskSummary,
} from '../engine/types';

export type DashboardViewMode = 'diff' | 'graph' | 'table' | 'cards' | 'photo';

interface DashboardSectionProps {
  rawText: string;
  onRawTextChange: (next: string) => void;
  onClear: () => void;
  rawDetection: DetectionResult;
  detection: DetectionResult;
  segments: RedactedSegment[];
  risk: RiskSummary;
  mode: RedactionMode;
  useTypedBlocks: boolean;
  disabledCategories: ReadonlySet<PiiCategory>;
  onToggleCategory: (cat: PiiCategory) => void;
  onEnableAllCategories: () => void;
  onApplyStrictPrivacy: () => void;
  isCsvMode: boolean;
  onToggleCsvMode: (next: boolean) => void;
  csvResult: CsvSanitizationResult | null;
  onCopyOutput: () => void;
  copied: boolean;
  hasOutput: boolean;
  pseudonymEntries: PseudonymEntry[];
  onDownloadPseudonymMap: () => void;
  viewMode?: DashboardViewMode;
  onViewModeChange?: (next: DashboardViewMode) => void;
  photoFile?: File | null;
  onClearPhotoFile?: () => void;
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

const RISK_STYLES: Record<
  RiskSummary['level'],
  { text: string; badge: string }
> = {
  LOW: {
    text: 'text-[#00e5a0]',
    badge: 'border-[#00e5a0]/45 bg-[#00e5a0]/12 text-[#00e5a0]',
  },
  MODERATE: {
    text: 'text-amber-400',
    badge: 'border-amber-500/45 bg-amber-500/12 text-amber-400',
  },
  HIGH: {
    text: 'text-orange-400',
    badge: 'border-orange-500/45 bg-orange-500/12 text-orange-400',
  },
  CRITICAL: {
    text: 'text-[#ff7575]',
    badge: 'border-[#ff2d2d] bg-[#ff2d2d]/20 text-white',
  },
};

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

function LineGutter({ lineCount }: { lineCount: number }) {
  const count = Math.max(1, lineCount);
  return (
    <div
      aria-hidden="true"
      className="w-11 shrink-0 select-none border-r border-white/10 bg-[#050507] py-4 pr-2.5 text-right font-mono text-[11px] leading-6 text-[#6b7280]"
    >
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx + 1}>{idx + 1}</div>
      ))}
    </div>
  );
}

export function DashboardSection({
  rawText,
  onRawTextChange,
  onClear,
  rawDetection,
  detection,
  segments,
  risk,
  mode,
  useTypedBlocks,
  disabledCategories,
  onToggleCategory,
  onEnableAllCategories,
  onApplyStrictPrivacy,
  isCsvMode,
  onToggleCsvMode,
  csvResult,
  onCopyOutput,
  copied,
  hasOutput,
  pseudonymEntries,
  onDownloadPseudonymMap,
  viewMode: controlledViewMode,
  onViewModeChange,
  photoFile = null,
  onClearPhotoFile,
}: DashboardSectionProps) {
  const [internalViewMode, setInternalViewMode] = useState<DashboardViewMode>('diff');
  const viewMode = controlledViewMode ?? internalViewMode;
  const setViewMode = (next: DashboardViewMode) => {
    setInternalViewMode(next);
    onViewModeChange?.(next);
  };
  const [leftTab, setLeftTab] = useState<'edit' | 'inspect'>('edit');
  const [inspected, setInspected] = useState<InspectedItem | null>(null);
  const [showOriginalInTable, setShowOriginalInTable] = useState(false);
  const [showSkippedList, setShowSkippedList] = useState(false);
  const [showPrivacyTips, setShowPrivacyTips] = useState(false);
  const [softWrap, setSoftWrap] = useState(false);

  // Clear stale Span Inspector details whenever source text changes or clears
  useEffect(() => {
    setInspected(null);
  }, [rawText]);

  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const editGutterRef = useRef<HTMLDivElement | null>(null);
  const syncingRef = useRef<'left' | 'right' | null>(null);

  const riskStyle = RISK_STYLES[risk.level];
  const hasDisabledWithMatches = Array.from(disabledCategories).some(
    (cat) => rawDetection.counts[cat] > 0,
  );
  const showLowRiskAdvisory = risk.level === 'LOW' || hasDisabledWithMatches;
  const isStrictMode =
    mode === 'full' && !useTypedBlocks && disabledCategories.size === 0;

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
      source === 'left'
        ? leftTab === 'edit'
          ? textareaRef.current
          : leftScrollRef.current
        : rightScrollRef.current;
    const toEl =
      source === 'left'
        ? rightScrollRef.current
        : leftTab === 'edit'
          ? textareaRef.current
          : leftScrollRef.current;

    if (source === 'left' && leftTab === 'edit' && editGutterRef.current && fromEl) {
      editGutterRef.current.scrollTop = fromEl.scrollTop;
    }
    if (source === 'right' && leftTab === 'edit' && editGutterRef.current && fromEl) {
      editGutterRef.current.scrollTop = fromEl.scrollTop;
    }

    if (!fromEl || !toEl) return;
    syncingRef.current = source;
    toEl.scrollTop = fromEl.scrollTop;
    toEl.scrollLeft = fromEl.scrollLeft;
    requestAnimationFrame(() => {
      syncingRef.current = null;
    });
  };

  const rawLines = rawText.length > 0 ? rawText.split('\n').length : 1;
  const outputLines = useMemo(() => {
    const text = segments.map((s) => s.text).join('');
    return text.length > 0 ? text.split('\n').length : 1;
  }, [segments]);

  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutTotal = activeTotalMasked + pausedItemsCount + keptSafeCount;
  const hiddenArc =
    donutTotal > 0 ? (activeTotalMasked / donutTotal) * donutCircumference : 0;
  const safeArc =
    donutTotal > 0 ? (keptSafeCount / donutTotal) * donutCircumference : 0;
  const pausedArc =
    donutTotal > 0 ? (pausedItemsCount / donutTotal) * donutCircumference : 0;

  const tabs: { id: DashboardViewMode; label: string; icon: typeof FileCode2 }[] = [
    { id: 'diff', label: 'Text Diff', icon: FileCode2 },
    { id: 'photo', label: 'Photo / ID Shield', icon: ImageIcon },
    { id: 'graph', label: 'Charts', icon: BarChart3 },
    { id: 'table', label: isCsvMode ? 'CSV Table' : 'Table', icon: Table2 },
    { id: 'cards', label: 'By Type', icon: LayoutGrid },
  ];

  return (
    <RevealSection id="workbench" className="space-y-6">
      <div className="glass-panel p-6 sm:p-8">
        <SectionHeader
          step="03"
          label="LIVE SANITIZATION WORKBENCH"
          title="Live Privacy Diff & Telemetry Dashboard"
          description="Toggle category filters, inspect Luhn/Verhoeff checksum proofs, or review synchronized input and safe output."
        />

        {/* Integrated Category Audit Strip & Filters */}
        <div className="mb-6 border border-white/10 bg-black/65 p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 border border-white/15 bg-black px-3 py-1 font-mono text-xs">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#ff2d2d]" />
                <span className="text-[#9ca3af]">Hidden:</span>
                <strong className="text-white">{activeTotalMasked}</strong>
              </div>

              {CATEGORY_ORDER.map((cat) => {
                const theme = CATEGORY_THEME[cat];
                const count = rawDetection.counts[cat];
                if (count === 0) return null;
                const disabled = disabledCategories.has(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onToggleCategory(cat)}
                    title={
                      disabled
                        ? `Click to hide ${theme.label}`
                        : `Click to keep ${theme.label} visible`
                    }
                    className={`flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs transition ${
                      disabled
                        ? 'border-white/15 bg-black text-[#9ca3af] line-through opacity-55 hover:opacity-90'
                        : `${theme.chipBg} ${theme.chipText} ${theme.chipBorder} hover:brightness-110`
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 ${
                        disabled ? 'bg-zinc-600' : theme.dotColor
                      }`}
                    />
                    <span>{theme.shortLabel}</span>
                    <span className="font-bold">{count}</span>
                  </button>
                );
              })}

              {rawDetection.rejectedCandidates.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSkippedList((prev) => !prev)}
                  className="flex items-center gap-1.5 border border-[#00e5a0]/45 bg-[#00e5a0]/10 px-2.5 py-1 font-mono text-xs text-[#00e5a0] hover:bg-[#00e5a0]/20"
                  title="Non-card / non-Aadhaar IDs safely preserved"
                >
                  <Filter className="h-3 w-3" />
                  <span>
                    Safe IDs: <strong>{rawDetection.rejectedCandidates.length}</strong>
                  </span>
                  {showSkippedList ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              )}
            </div>

            {/* Risk Score & Compliance Frameworks */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5 xl:border-t-0 xl:pt-0">
              <div className="flex items-center gap-2 border border-white/15 bg-black px-3 py-1 font-mono text-xs">
                <span className="text-[#9ca3af]">Risk</span>
                <span className={`font-bold ${riskStyle.text}`}>
                  {risk.score}/100
                </span>
                <span className={`border px-2 py-0.5 text-[10px] font-bold ${riskStyle.badge}`}>
                  {risk.level}
                </span>
              </div>

              {risk.frameworks.map((fw) => (
                <span
                  key={fw}
                  className="border border-white/15 bg-black px-2.5 py-1 font-mono text-[11px] text-[#e4e4e7]"
                >
                  {fw}
                </span>
              ))}
            </div>
          </div>

          {showLowRiskAdvisory && (
            <div
              className={`mt-3 border px-3.5 py-2.5 text-xs ${
                hasDisabledWithMatches
                  ? 'border-[#ff2d2d] bg-[#ff2d2d]/12'
                  : 'border-white/15 bg-black/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {hasDisabledWithMatches ? (
                    <ShieldAlert className="h-4 w-4 shrink-0 text-[#ff2d2d]" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#00e5a0]" />
                  )}
                  <span className="font-sans text-sm text-[#e4e4e7]">
                    {hasDisabledWithMatches ? (
                      <>
                        <strong className="text-white">Filters paused:</strong>{' '}
                        re-enable them to hide all detected info.
                      </>
                    ) : (
                      <>
                        <strong className="text-white">Low risk:</strong> for strict
                        privacy, remove names/addresses manually and use{' '}
                        <code className="font-mono text-white">[REDACTED]</code>.
                      </>
                    )}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {disabledCategories.size > 0 && (
                    <CyberButton
                      variant="secondary"
                      size="sm"
                      onClick={onEnableAllCategories}
                    >
                      Re-enable Filters
                    </CyberButton>
                  )}
                  {!isStrictMode && (
                    <CyberButton
                      variant="primary"
                      size="sm"
                      onClick={onApplyStrictPrivacy}
                      leftIcon={<Lock className="h-3 w-3" />}
                    >
                      Use Strict [REDACTED]
                    </CyberButton>
                  )}
                  <CyberButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPrivacyTips((p) => !p)}
                    rightIcon={
                      showPrivacyTips ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )
                    }
                  >
                    {showPrivacyTips ? 'Hide tips' : 'Tips'}
                  </CyberButton>
                </div>
              </div>

              {showPrivacyTips && (
                <ul className="mt-3 grid gap-2 border-t border-white/10 pt-3 font-sans text-xs text-[#a1a1aa] sm:grid-cols-2 lg:grid-cols-4">
                  <li className="border border-white/10 bg-[#050507] px-3 py-2">
                    <strong className="text-white">1. Mask manually:</strong>{' '}
                    Remove full names, home addresses, and birth dates.
                  </li>
                  <li className="border border-white/10 bg-[#050507] px-3 py-2">
                    <strong className="text-white">2. Use [REDACTED]:</strong>{' '}
                    Avoid partial digits when pasting into public AI tools.
                  </li>
                  <li className="border border-white/10 bg-[#050507] px-3 py-2">
                    <strong className="text-white">3. Check Safe IDs:</strong>{' '}
                    Strip order or tracking IDs if correlation isn&apos;t wanted.
                  </li>
                  <li className="border border-white/10 bg-[#050507] px-3 py-2">
                    <strong className="text-white">4. Keep maps offline:</strong>{' '}
                    Never share <code className="font-mono">pseudonym-map.json</code> alongside text.
                  </li>
                </ul>
              )}
            </div>
          )}

          {showSkippedList && rawDetection.rejectedCandidates.length > 0 && (
            <div className="mt-3 border border-[#00e5a0]/35 bg-black/85 p-3.5">
              <div className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#00e5a0]">
                Checksum Proof — Non-PII IDs Preserved Unredacted
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {rawDetection.rejectedCandidates.map((rej) => (
                  <div
                    key={rej.id}
                    className="flex flex-col gap-0.5 border border-white/10 bg-[#08080a] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-mono font-medium text-white">
                        {rej.raw}
                      </code>
                      <span className="border border-[#00e5a0]/30 bg-[#00e5a0]/10 px-2 py-0.5 font-mono text-[10px] text-[#00e5a0]">
                        {rej.reason}
                      </span>
                    </div>
                    <span className="font-sans text-xs text-[#9ca3af]">
                      {rej.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Single-Row Stat Chips (Wrap on Mobile) */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="glass-subpanel px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
              Items Hidden
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white">
              {activeTotalMasked}
            </div>
          </div>
          <div className="glass-subpanel px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
              Kept Safe IDs
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#00e5a0]">
              {keptSafeCount}
            </div>
          </div>
          <div className="glass-subpanel px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
              Paused Filters
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#ff2d2d]">
              {pausedItemsCount}
            </div>
          </div>
          <div className="glass-subpanel px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
              Risk Score
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-white">
                {risk.score}
              </span>
              <span className="font-mono text-[11px] text-[#9ca3af]">
                / 100 · {risk.level}
              </span>
            </div>
          </div>
        </div>

        {/* Animated Sliding Indicator Tab Switcher & Span Inspector */}
        <div className="border border-white/10 bg-[#050507]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-white">
                <ArrowLeftRight className="h-4 w-4 text-[#ff2d2d]" />
                <span>Live Sanitization Diff</span>
              </div>

              <div
                role="tablist"
                aria-label="Sanitization dashboard view"
                className="relative inline-flex flex-wrap border border-white/15 bg-black p-1 text-xs"
              >
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = viewMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setViewMode(tab.id)}
                      className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 font-display font-medium transition-colors ${
                        active ? 'text-white' : 'text-[#9ca3af] hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="dashboardTabIndicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 bg-[#ff2d2d] shadow-[0_0_14px_rgba(255,45,45,0.45)]"
                        />
                      )}
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex min-h-[28px] flex-wrap items-center gap-2 text-xs">
              {inspected ? (
                inspected.kind === 'match' ? (
                  <div className="flex flex-wrap items-center gap-2 border border-white/15 bg-black px-3 py-1 font-mono">
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-bold ${
                        CATEGORY_THEME[inspected.category].chipBg
                      } ${CATEGORY_THEME[inspected.category].chipText} ${
                        CATEGORY_THEME[inspected.category].chipBorder
                      }`}
                    >
                      {CATEGORY_THEME[inspected.category].label}
                    </span>
                    <span className="text-[#9ca3af]">{inspected.note}</span>
                    <span className="text-[#9ca3af]">→</span>
                    <code className="font-semibold text-white">
                      {inspected.replacement}
                    </code>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 border border-[#00e5a0]/45 bg-[#00e5a0]/10 px-3 py-1 font-mono">
                    <span className="bg-[#00e5a0]/20 px-2 py-0.5 text-[10px] font-bold text-[#00e5a0]">
                      {inspected.reason}
                    </span>
                    <span className="text-[#00e5a0]">{inspected.note}</span>
                  </div>
                )
              ) : (
                <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#9ca3af]">
                  <Info className="h-3.5 w-3.5 text-[#ff2d2d]" />
                  Switch views or hover highlights to inspect checks
                </span>
              )}
            </div>
          </div>

          {/* VIEW 1: TEXT DIFF (EQUAL-HEIGHT SYNCED PANES WITH LINE NUMBERS) */}
          {viewMode === 'diff' && (
            <div className="grid min-w-0 divide-y divide-white/10 overflow-hidden lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* Left Pane: Input */}
              <div
                data-guide="input-pane"
                className="flex h-[420px] max-h-[420px] min-w-0 flex-col overflow-hidden bg-[#040406]"
              >
                <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b0b0f] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
                  <div className="flex items-center gap-2.5">
                    <span>Your Input</span>
                    <div className="inline-flex border border-white/15 bg-black p-0.5 text-[10px] normal-case">
                      <button
                        type="button"
                        data-guide="edit-tab"
                        onClick={() => setLeftTab('edit')}
                        className={`flex items-center gap-1 px-2.5 py-0.5 font-medium transition ${
                          leftTab === 'edit'
                            ? 'bg-[#ff2d2d] text-white'
                            : 'text-[#9ca3af] hover:text-white'
                        }`}
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        data-guide="highlight-tab"
                        onClick={() => setLeftTab('inspect')}
                        className={`flex items-center gap-1 px-2.5 py-0.5 font-medium transition ${
                          leftTab === 'inspect'
                            ? 'bg-[#00e5a0]/20 text-[#00e5a0]'
                            : 'text-[#9ca3af] hover:text-white'
                        }`}
                      >
                        <Eye className="h-3 w-3" />
                        <span>Highlight PII ({detection.totalDetected})</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSoftWrap((p) => !p)}
                      className={`border px-2.5 py-0.5 text-[10px] font-medium normal-case transition ${
                        softWrap
                          ? 'border-[#00e5a0]/55 bg-[#00e5a0]/15 text-[#00e5a0]'
                          : 'border-white/15 bg-black text-[#9ca3af] hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {softWrap ? 'Wrapped' : 'Wrap'}
                    </button>
                    {rawText.length > 0 && (
                      <button
                        type="button"
                        onClick={onClear}
                        className="border border-white/15 bg-black px-2.5 py-0.5 text-[10px] font-medium normal-case text-[#9ca3af] hover:border-[#ff2d2d] hover:text-[#ff2d2d]"
                      >
                        Clear &amp; Paste
                      </button>
                    )}
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium normal-case text-[#9ca3af]">
                      <input
                        type="checkbox"
                        checked={isCsvMode}
                        onChange={(e) => onToggleCsvMode(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#ff2d2d]"
                      />
                      <span>CSV mode</span>
                    </label>
                  </div>
                </div>

                {leftTab === 'edit' ? (
                  <div className="flex min-h-0 flex-1 overflow-hidden">
                    {!softWrap && (
                      <div
                        ref={editGutterRef}
                        className="overflow-hidden bg-[#050507]"
                      >
                        <LineGutter lineCount={rawLines} />
                      </div>
                    )}
                    <textarea
                      ref={textareaRef}
                      id="raw-input-textarea"
                      data-guide="input-box"
                      value={rawText}
                      onChange={(e) => onRawTextChange(e.target.value)}
                      onScroll={() => handleSyncScroll('left')}
                      spellCheck={false}
                      wrap={softWrap ? 'soft' : 'off'}
                      placeholder="Paste raw logs, customer CSV, KYC records, or clinical notes here..."
                      className={`h-full w-full resize-none overflow-auto bg-[#040406] p-4 font-mono text-[13px] leading-6 text-white outline-none placeholder:text-[#71717a] focus:ring-1 focus:ring-inset focus:ring-[#ff2d2d] ${
                        softWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                      }`}
                    />
                  </div>
                ) : (
                  <div
                    ref={leftScrollRef}
                    onScroll={() => handleSyncScroll('left')}
                    className="flex min-h-0 flex-1 overflow-auto font-mono text-[13px] leading-6 text-[#e4e4e7]"
                  >
                    {!softWrap && <LineGutter lineCount={rawLines} />}
                    <div
                      className={`min-w-0 flex-1 p-4 ${
                        softWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                      }`}
                    >
                      {rawText.length === 0 ? (
                        <span className="italic text-[#9ca3af]">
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
                                className="cursor-pointer border-b-2 border-dashed border-[#00e5a0]/75 bg-[#00e5a0]/12 px-0.5 text-[#00e5a0] transition hover:bg-[#00e5a0]/22"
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
                              className={`cursor-pointer border px-1 py-0.5 text-white transition ${theme.highlightBg} ${theme.highlightBorder}`}
                              title={`${theme.label}: ${m.validationNote}`}
                            >
                              {m.raw}
                            </mark>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Pane: Sanitized Output */}
              <div
                data-guide="result-panel"
                className="flex h-[420px] max-h-[420px] min-w-0 flex-col overflow-hidden bg-[#040406]"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0b0b0f] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-white">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#00e5a0]" />
                    <span>Safe Output · Ready to Share</span>
                  </span>
                  <CyberButton
                    variant={copied ? 'safe' : 'primary'}
                    size="sm"
                    data-guide="copy-btn"
                    disabled={!hasOutput}
                    onClick={onCopyOutput}
                    leftIcon={
                      copied ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )
                    }
                    className="!min-h-[30px] !px-3 !py-1 !text-[11px]"
                  >
                    {copied ? 'COPIED ✓' : 'Copy'}
                  </CyberButton>
                </div>

                <div
                  ref={rightScrollRef}
                  onScroll={() => handleSyncScroll('right')}
                  className="flex min-h-0 flex-1 overflow-auto font-mono text-[13px] leading-6 text-[#e4e4e7]"
                >
                  {!softWrap && <LineGutter lineCount={outputLines} />}
                  <div
                    className={`min-w-0 flex-1 p-4 ${
                      softWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                    }`}
                  >
                    {rawText.length === 0 ? (
                      <span className="italic text-[#9ca3af]">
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
                            className={`inline-block cursor-pointer border px-1 font-semibold ${theme.redactedBg}`}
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
            </div>
          )}

          {/* VIEW 2: CHARTS & ANALYTICS */}
          {viewMode === 'graph' && (
            <div className="grid gap-5 p-5 lg:grid-cols-3">
              <div className="border border-white/10 bg-black/70 p-5 lg:col-span-2">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Detected Data Breakdown by Category
                    </h3>
                    <p className="font-sans text-sm text-[#9ca3af]">
                      Click any category bar to toggle masking live
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#9ca3af]">
                    Total scanned: {totalRawMatches}
                  </span>
                </div>

                {totalRawMatches === 0 ? (
                  <div className="border border-dashed border-white/15 p-6 text-center font-sans text-sm text-[#9ca3af]">
                    No sensitive patterns detected yet. Try loading an example file above.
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
                          className={`block w-full p-1.5 text-left transition ${
                            count === 0
                              ? 'cursor-default opacity-35'
                              : 'cursor-pointer hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between font-mono text-xs">
                            <span className="flex items-center gap-2 text-white">
                              <span
                                className="h-2.5 w-2.5"
                                style={{ backgroundColor: theme.barHex }}
                              />
                              <span className={disabled ? 'line-through opacity-60' : ''}>
                                {theme.label}
                              </span>
                              {disabled && count > 0 && (
                                <span className="border border-[#ff2d2d] bg-[#ff2d2d]/20 px-1.5 py-0.5 text-[9px] text-white">
                                  PAUSED
                                </span>
                              )}
                            </span>
                            <span className="font-bold text-white">{count}</span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden bg-white/10">
                            <div
                              className="h-full transition-all duration-500"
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

              <div className="flex flex-col justify-between border border-white/10 bg-black/70 p-5">
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Protection Coverage Mix
                  </h3>
                  <p className="font-sans text-sm text-[#9ca3af]">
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
                            stroke="#ffffff"
                            strokeWidth="14"
                            strokeDasharray={`${hiddenArc} ${donutCircumference}`}
                            strokeDashoffset={0}
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r={donutRadius}
                            fill="none"
                            stroke="#00e5a0"
                            strokeWidth="14"
                            strokeDasharray={`${safeArc} ${donutCircumference}`}
                            strokeDashoffset={-hiddenArc}
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r={donutRadius}
                            fill="none"
                            stroke="#ff2d2d"
                            strokeWidth="14"
                            strokeDasharray={`${pausedArc} ${donutCircumference}`}
                            strokeDashoffset={-(hiddenArc + safeArc)}
                          />
                        </>
                      )}
                    </svg>
                    <div className="absolute text-center">
                      <div className="font-mono text-xl font-bold text-white">
                        {donutTotal}
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-[#9ca3af]">
                        Checked
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#9ca3af]">
                      <span className="h-2.5 w-2.5 bg-white" />
                      Hidden Items
                    </span>
                    <span className="font-bold text-white">{activeTotalMasked}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#9ca3af]">
                      <span className="h-2.5 w-2.5 bg-[#00e5a0]" />
                      Kept Safe IDs
                    </span>
                    <span className="font-bold text-white">{keptSafeCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#9ca3af]">
                      <span className="h-2.5 w-2.5 bg-[#ff2d2d]" />
                      Paused (Exposed)
                    </span>
                    <span className="font-bold text-white">{pausedItemsCount}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: TABLE / CSV TABLE */}
          {viewMode === 'table' &&
            (isCsvMode && csvResult ? (
              <div className="p-5">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-xs text-[#9ca3af]">
                    Parsed{' '}
                    <strong className="text-white">{csvResult.rows.length}</strong>{' '}
                    data rows ×{' '}
                    <strong className="text-white">{csvResult.headers.length}</strong>{' '}
                    columns via RFC-4180 client-side parser
                  </div>
                  <CyberButton
                    variant={showOriginalInTable ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setShowOriginalInTable((prev) => !prev)}
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                  >
                    {showOriginalInTable
                      ? 'Showing Original Cells'
                      : 'Compare Original Cells'}
                  </CyberButton>
                </div>

                <div className="max-h-[420px] overflow-auto border border-white/10 bg-black">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-[#0b0b0f] font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
                      <tr>
                        <th className="border-b border-r border-white/10 px-3 py-2.5">
                          #
                        </th>
                        {csvResult.headers.map((header, idx) => (
                          <th
                            key={`${header}-${idx}`}
                            className="border-b border-r border-white/10 px-3 py-2.5 font-semibold whitespace-nowrap last:border-r-0"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 font-mono">
                      {csvResult.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-white/[0.03]">
                          <td className="border-r border-white/10 px-3 py-2 text-[#9ca3af]">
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
                                          className={`inline-block border px-1 py-0.5 text-[11px] font-semibold ${
                                            CATEGORY_THEME[seg.category].redactedBg
                                          }`}
                                        >
                                          {seg.text}
                                        </span>
                                      ) : (
                                        <span key={sIdx} className="text-[#e4e4e7]">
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
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9ca3af]">
                  <span>
                    Structured view of{' '}
                    <strong className="text-white">{entityRows.length}</strong> hidden
                    item(s) and{' '}
                    <strong className="text-[#00e5a0]">
                      {rawDetection.rejectedCandidates.length}
                    </strong>{' '}
                    checksum-verified safe ID(s)
                  </span>
                  <CyberButton
                    variant={copied ? 'safe' : 'primary'}
                    size="sm"
                    data-guide="copy-btn"
                    disabled={!hasOutput}
                    onClick={onCopyOutput}
                    leftIcon={copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  >
                    {copied ? 'COPIED ✓' : 'Copy Safe Text'}
                  </CyberButton>
                </div>

                {entityRows.length === 0 ? (
                  <div className="border border-dashed border-white/15 bg-black p-6 text-center font-sans text-sm text-[#9ca3af]">
                    No hidden entities to list yet. Paste text or choose an example above.
                  </div>
                ) : (
                  <div className="max-h-[420px] overflow-auto border border-white/10 bg-black">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 z-10 bg-[#0b0b0f] font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
                        <tr>
                          <th className="border-b border-white/10 px-3.5 py-2.5">#</th>
                          <th className="border-b border-white/10 px-3.5 py-2.5">Category</th>
                          <th className="border-b border-white/10 px-3.5 py-2.5">Original Input</th>
                          <th className="border-b border-white/10 px-3.5 py-2.5">Safe Replacement</th>
                          <th className="border-b border-white/10 px-3.5 py-2.5">Verification Proof</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 font-mono">
                        {entityRows.map((row, idx) => {
                          const theme = CATEGORY_THEME[row.category];
                          return (
                            <tr key={row.id} className="hover:bg-white/[0.03]">
                              <td className="px-3.5 py-2 text-[#9ca3af]">{idx + 1}</td>
                              <td className="px-3.5 py-2">
                                <span
                                  className={`inline-flex border px-2 py-0.5 text-[10px] font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                                >
                                  {theme.shortLabel}
                                </span>
                              </td>
                              <td className="px-3.5 py-2 text-amber-400">
                                {row.original}
                              </td>
                              <td className="px-3.5 py-2 font-semibold text-white">
                                {row.replacement}
                              </td>
                              <td className="px-3.5 py-2 text-[11px] text-[#9ca3af]">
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
            ))}

          {/* VIEW 4: GROUPED BY TYPE */}
          {viewMode === 'cards' && (
            <div className="p-5">
              {entityRows.length === 0 ? (
                <div className="border border-dashed border-white/15 bg-black p-6 text-center font-sans text-sm text-[#9ca3af]">
                  No hidden entities found yet. Paste logs, emails, or choose an example above.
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
                          className="flex flex-col border border-white/10 bg-black/75 p-4"
                        >
                          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                            <span
                              className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-mono text-xs font-semibold ${theme.chipBg} ${theme.chipText} ${theme.chipBorder}`}
                            >
                              <span className={`h-2 w-2 ${theme.dotColor}`} />
                              {theme.label}
                            </span>
                            <span className="font-mono text-xs font-bold text-white">
                              {items.length}×
                            </span>
                          </div>
                          <ul className="max-h-52 space-y-2 overflow-auto text-xs">
                            {items.map((item) => (
                              <li
                                key={item.id}
                                className="border border-white/10 bg-[#08080a] p-2.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[11px]">
                                  <span className="truncate text-amber-400">
                                    {item.original}
                                  </span>
                                  <span className="text-[#9ca3af]">→</span>
                                  <span className="font-semibold text-white">
                                    {item.replacement}
                                  </span>
                                </div>
                                <div className="mt-1 font-mono text-[10px] text-[#9ca3af]">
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
          {/* VIEW 5: PHOTO & ID SHIELD */}
          {viewMode === 'photo' && (
            <PhotoShieldStudio
              externalFile={photoFile}
              onClearExternalFile={onClearPhotoFile}
            />
          )}
        </div>
      </div>

      {mode === 'pseudonymize' && (
        <>
          <AiRehydratorPanel entries={pseudonymEntries} />
          <PseudonymTable
            entries={pseudonymEntries}
            onDownloadMap={onDownloadPseudonymMap}
          />
        </>
      )}
    </RevealSection>
  );
}
