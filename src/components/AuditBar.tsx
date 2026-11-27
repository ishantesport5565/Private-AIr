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
  const riskStyle = RISK_STYLES[risk.level];

  const hasDisabledWithMatches = Array.from(disabledCategories).some(
    (cat) => detection.counts[cat] > 0,
  );
  const showLowRiskAdvisory = risk.level === 'LOW' || hasDisabledWithMatches;
  const isStrictMode =
    mode === 'full' && !useTypedBlocks && disabledCategories.size === 0;

  return (
    <section className="glass-card rounded-3xl p-4">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        {/* Category Counts */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3.5 py-1.5">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent-cyan)]" />
            <span className="text-xs text-[var(--text-muted)]">Hidden:</span>
            <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
              {maskedCount} {maskedCount === 1 ? 'item' : 'items'}
            </span>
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
                    ? `Click to enable masking for ${theme.label}`
                    : `Click to pause masking for ${theme.label}`
                }
                className={`pill-btn flex items-center gap-1.5 border px-3 py-1 text-xs ${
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

          {/* Luhn / Verhoeff False Positives Skipped Badge */}
          <button
            type="button"
            onClick={() => setShowSkippedList((prev) => !prev)}
            className={`pill-btn flex items-center gap-1.5 border px-3 py-1 text-xs font-medium ${
              detection.rejectedCandidates.length > 0
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-muted)]'
            }`}
            title="Non-card 13–19 digit IDs rejected by Luhn & invalid 12-digit IDs rejected by Verhoeff"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>
              Kept Safe IDs:{' '}
              <strong className="font-mono">
                {detection.rejectedCandidates.length}
              </strong>
            </span>
            {detection.rejectedCandidates.length > 0 &&
              (showSkippedList ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              ))}
          </button>
        </div>

        {/* Privacy Risk Score (Cyan-Emerald-Pink Ring) & Compliance Frameworks */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-3 xl:border-t-0 xl:pt-0">
          <div className="flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3.5 py-1.5">
            <svg
              viewBox="0 0 36 36"
              className="h-7 w-7 shrink-0 -rotate-90 drop-shadow-[0_0_6px_rgba(0,243,255,0.35)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="risk-ring-grad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#00ff9c" />
                  <stop offset="50%" stopColor="#00f3ff" />
                  <stop offset="100%" stopColor="#ff00c1" />
                </linearGradient>
              </defs>
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="3.5"
              />
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="url(#risk-ring-grad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="87.96"
                strokeDashoffset={
                  87.96 - (87.96 * Math.min(100, Math.max(0, risk.score))) / 100
                }
              />
            </svg>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--text-muted)]">Privacy Risk</span>
              <span className={`font-mono font-bold ${riskStyle.text}`}>
                {risk.score}/100
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${riskStyle.badge}`}
              >
                {risk.level}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {risk.frameworks.length === 0 ? (
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]">
                No Regulated Exposure
              </span>
            ) : (
              risk.frameworks.map((fw) => (
                <span
                  key={fw}
                  className="rounded-full border border-[#00f3ff]/35 bg-[#00f3ff]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-cyan)]"
                >
                  {fw}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Low Privacy Risk -> High-Privacy Guidance & 1-Click Hardening */}
      {showLowRiskAdvisory && (
        <div
          className={`mt-3 rounded-2xl border p-3.5 text-xs ${
            hasDisabledWithMatches
              ? 'border-[#ff00c1]/40 bg-[#ff00c1]/10'
              : 'border-[#00f3ff]/35 bg-[#00f3ff]/[0.07]'
          }`}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-2.5">
              {hasDisabledWithMatches ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#ff00c1]" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
              )}
              <div>
                <div className="font-bold text-[var(--text-primary)]">
                  {hasDisabledWithMatches
                    ? 'Filters Paused — Risk Appears Low Because Some Info Is Still Visible'
                    : 'Privacy Risk Is Low — Steps to Maintain High Personal Privacy'}
                </div>
                <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                  {hasDisabledWithMatches
                    ? 'You turned off hiding for at least one category tag above, so those values remain unmasked in Safe Output.'
                    : 'Even when automated checks show Low Risk, unstructured personal details (names, street addresses, birth dates, or internal IDs) can still identify you.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {disabledCategories.size > 0 && (
                <button
                  type="button"
                  onClick={onEnableAllCategories}
                  className="pill-btn border border-[#ff00c1]/50 bg-[#ff00c1]/15 px-3.5 py-1.5 font-semibold text-[var(--text-primary)] hover:bg-[#ff00c1]/25"
                >
                  Re-enable All Filters
                </button>
              )}
              {!isStrictMode && (
                <button
                  type="button"
                  onClick={onApplyStrictPrivacy}
                  className="pill-btn inline-flex items-center gap-1.5 bg-[#00f3ff] px-3.5 py-1.5 font-bold text-[#050505] shadow-[0_0_14px_rgba(0,243,255,0.25)] hover:bg-[#47f6ff]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Apply Strict [REDACTED] Mode</span>
                </button>
              )}
            </div>
          </div>

          <ul className="mt-3 grid gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)] sm:grid-cols-2 lg:grid-cols-4">
            <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-2">
              <strong className="text-[var(--text-primary)]">1. Mask manually:</strong>{' '}
              Remove full names, home addresses, and birthdays — pattern scanners do not guess names.
            </li>
            <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-2">
              <strong className="text-[var(--text-primary)]">2. Use [REDACTED]:</strong>{' '}
              Switch from &ldquo;Keep Last 4 Digits&rdquo; to strict{' '}
              <code>Hide Completely</code> so zero trailing digits leak.
            </li>
            <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-2">
              <strong className="text-[var(--text-primary)]">3. Scrub Kept Safe IDs:</strong>{' '}
              Order/tracking numbers stay visible by default; delete them if you don&apos;t want correlation.
            </li>
            <li className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-2">
              <strong className="text-[var(--text-primary)]">4. Keep key maps offline:</strong>{' '}
              Never share <code>pseudonym-map.json</code> alongside prompts when using Fake Labels.
            </li>
          </ul>
        </div>
      )}

      {/* Expandable False-Positive Audit Drawer */}
      {showSkippedList && detection.rejectedCandidates.length > 0 && (
        <div className="mt-3 rounded-2xl border border-emerald-500/30 bg-[var(--bg-terminal)] p-3.5">
          <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
            Checksum Validation Proof — False Positives Preserved Unredacted
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {detection.rejectedCandidates.map((rej) => (
              <div
                key={rej.id}
                className="flex flex-col gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3.5 py-2.5 text-xs"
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
