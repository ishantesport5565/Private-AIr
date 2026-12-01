import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Filter,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORY_ORDER, CATEGORY_THEME } from './categoryTheme';
import type {
  DetectionResult,
  PiiCategory,
  RedactionMode,
  RiskSummary,
} from '../engine/types';

interface AuditBarProps {
  detection: DetectionResult;
  maskedCount: number;
  risk: RiskSummary;
  mode: RedactionMode;
  useTypedBlocks: boolean;
  disabledCategories: ReadonlySet<PiiCategory>;
  onToggleCategory: (cat: PiiCategory) => void;
  onEnableAllCategories: () => void;
  onApplyStrictPrivacy: () => void;
}

const RISK_STYLES: Record<
  RiskSummary['level'],
  { text: string; badge: string }
> = {
  LOW: {
    text: 'text-emerald-500',
    badge: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500',
  },
  MODERATE: {
    text: 'text-[var(--accent-amber)]',
    badge: 'border-amber-500/35 bg-amber-500/10 text-[var(--accent-amber)]',
  },
  HIGH: {
    text: 'text-orange-400',
    badge: 'border-orange-500/35 bg-orange-500/10 text-orange-400',
  },
  CRITICAL: {
    text: 'text-[#ff00c1]',
    badge: 'border-[#ff00c1]/40 bg-[#ff00c1]/15 text-[#ff00c1]',
  },
};

export function AuditBar({
  detection,
  maskedCount,
  risk,
  mode,
  useTypedBlocks,
  disabledCategories,
  onToggleCategory,
  onEnableAllCategories,
  onApplyStrictPrivacy,
}: AuditBarProps) {
  const [showSkippedList, setShowSkippedList] = useState(false);
  const [showPrivacyTips, setShowPrivacyTips] = useState(false);
  const riskStyle = RISK_STYLES[risk.level];

  const hasDisabledWithMatches = Array.from(disabledCategories).some(
    (cat) => detection.counts[cat] > 0,
  );
  const showLowRiskAdvisory = risk.level === 'LOW' || hasDisabledWithMatches;
  const isStrictMode =
    mode === 'full' && !useTypedBlocks && disabledCategories.size === 0;

  return (
    <section className="glass-card rounded-2xl px-4 py-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Category Counts */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="mr-1 flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-1 text-xs">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            <span className="text-[var(--text-muted)]">Hidden:</span>
            <strong className="font-mono text-[var(--text-primary)]">
              {maskedCount}
            </strong>
          </div>

          {CATEGORY_ORDER.map((cat) => {
            const theme = CATEGORY_THEME[cat];
            const count = detection.counts[cat];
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
                className={`pill-btn flex items-center gap-1.5 border px-2.5 py-1 text-xs ${
                  disabled
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-muted)] line-through opacity-55 hover:opacity-90'
                    : `${theme.chipBg} ${theme.chipText} ${theme.chipBorder} hover:brightness-110`
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    disabled ? 'bg-slate-500' : theme.dotColor
                  }`}
                />
                <span>{theme.shortLabel}</span>
                <span className="font-mono font-bold">{count}</span>
              </button>
            );
          })}

          {detection.rejectedCandidates.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSkippedList((prev) => !prev)}
              className="pill-btn flex items-center gap-1 border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500 hover:bg-emerald-500/20"
              title="Non-card / non-Aadhaar IDs safely preserved"
            >
              <Filter className="h-3 w-3" />
              <span>
                Safe IDs:{' '}
                <strong className="font-mono">
                  {detection.rejectedCandidates.length}
                </strong>
              </span>
              {showSkippedList ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          )}
        </div>

        {/* Compact Risk Score & Frameworks */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5 xl:border-t-0 xl:pt-0">
          <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-1 text-xs">
            <span className="text-[var(--text-muted)]">Risk</span>
            <span className={`font-mono font-bold ${riskStyle.text}`}>
              {risk.score}/100
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${riskStyle.badge}`}
            >
              {risk.level}
            </span>
          </div>

          {risk.frameworks.map((fw) => (
            <span
              key={fw}
              className="rounded-full border border-[#00f3ff]/30 bg-[#00f3ff]/10 px-2.5 py-1 text-[11px] font-medium text-[var(--accent-cyan)]"
            >
              {fw}
            </span>
          ))}
        </div>
      </div>

      {/* Calm 1-Line Low-Risk Advisory (Expandable Checklist) */}
      {showLowRiskAdvisory && (
        <div
          className={`mt-2.5 rounded-xl border px-3.5 py-2 text-xs ${
            hasDisabledWithMatches
              ? 'border-[#ff00c1]/35 bg-[#ff00c1]/10'
              : 'border-[#00f3ff]/30 bg-[#00f3ff]/[0.06]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {hasDisabledWithMatches ? (
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#ff00c1]" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
              )}
              <span className="text-[var(--text-primary)]">
                {hasDisabledWithMatches ? (
                  <>
                    <strong>Some filters are paused:</strong> re-enable them to hide all detected info.
                  </>
                ) : (
                  <>
                    <strong>Low risk detected:</strong> for high privacy, also remove names/addresses manually and use strict{' '}
                    <code>[REDACTED]</code> mode.
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {disabledCategories.size > 0 && (
                <button
                  type="button"
                  onClick={onEnableAllCategories}
                  className="pill-btn border border-[#ff00c1]/50 bg-[#ff00c1]/15 px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[#ff00c1]/25"
                >
                  Re-enable Filters
                </button>
              )}
              {!isStrictMode && (
                <button
                  type="button"
                  onClick={onApplyStrictPrivacy}
                  className="pill-btn inline-flex items-center gap-1 bg-[#00f3ff] px-3 py-1 text-[11px] font-bold text-[#050505] hover:bg-[#47f6ff]"
                >
                  <Lock className="h-3 w-3" />
                  <span>Use Strict [REDACTED]</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPrivacyTips((p) => !p)}
                className="pill-btn inline-flex items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <span>{showPrivacyTips ? 'Hide tips' : 'Tips'}</span>
                {showPrivacyTips ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>

          {showPrivacyTips && (
            <ul className="mt-2.5 grid gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)] sm:grid-cols-2 lg:grid-cols-4">
              <li className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-2">
                <strong className="text-[var(--text-primary)]">1. Mask manually:</strong>{' '}
                Remove full names, home addresses, and dates of birth before sharing.
              </li>
              <li className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-2">
                <strong className="text-[var(--text-primary)]">2. Use [REDACTED]:</strong>{' '}
                Avoid partial digits when pasting into public AI chats.
              </li>
              <li className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-2">
                <strong className="text-[var(--text-primary)]">3. Check Safe IDs:</strong>{' '}
                Delete order or tracking IDs if you don&apos;t want records correlated.
              </li>
              <li className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-2">
                <strong className="text-[var(--text-primary)]">4. Keep maps offline:</strong>{' '}
                Never share <code>pseudonym-map.json</code> with sanitized text.
              </li>
            </ul>
          )}
        </div>
      )}

      {/* Expandable False-Positive Audit Drawer */}
      {showSkippedList && detection.rejectedCandidates.length > 0 && (
        <div className="mt-2.5 rounded-xl border border-emerald-500/30 bg-[var(--bg-terminal)] p-3">
          <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
            Checksum Proof — Non-PII IDs Preserved Unredacted
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {detection.rejectedCandidates.map((rej) => (
              <div
                key={rej.id}
                className="flex flex-col gap-0.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono font-semibold text-[var(--text-primary)]">
                    {rej.raw}
                  </code>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-500">
                    {rej.reason}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {rej.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
