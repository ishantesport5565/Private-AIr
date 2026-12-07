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
    text: 'text-emerald-400',
    badge: 'border-emerald-500/45 bg-emerald-500/12 text-emerald-400',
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
    text: 'text-rose-400',
    badge: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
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
    <section className="cobalt-panel px-4 py-3.5 sm:px-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Category Counts */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-center gap-1.5 rounded border border-white/15 bg-[#040711] px-3 py-1 font-jb text-xs">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#4f86ff]" />
            <span className="text-[#9aa2b4]">Hidden:</span>
            <strong className="text-white">{maskedCount}</strong>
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
                className={`ui-btn flex items-center gap-1.5 border px-2.5 py-1 font-jb text-xs ${
                  disabled
                    ? 'border-white/15 bg-[#040711] text-[#9aa2b4] line-through opacity-55 hover:opacity-90'
                    : `${theme.chipBg} ${theme.chipText} ${theme.chipBorder} hover:brightness-110`
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    disabled ? 'bg-slate-600' : theme.dotColor
                  }`}
                />
                <span>{theme.shortLabel}</span>
                <span className="font-bold">{count}</span>
              </button>
            );
          })}

          {detection.rejectedCandidates.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSkippedList((prev) => !prev)}
              className="ui-btn flex items-center gap-1 border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1 font-jb text-xs text-emerald-400 hover:bg-emerald-500/20"
              title="Non-card / non-Aadhaar IDs safely preserved"
            >
              <Filter className="h-3 w-3" />
              <span>
                Safe IDs:{' '}
                <strong>{detection.rejectedCandidates.length}</strong>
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
          <div className="flex items-center gap-2 rounded border border-white/15 bg-[#040711] px-3 py-1 font-jb text-xs">
            <span className="text-[#9aa2b4]">Risk</span>
            <span className={`font-bold ${riskStyle.text}`}>
              {risk.score}/100
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-bold ${riskStyle.badge}`}
            >
              {risk.level}
            </span>
          </div>

          {risk.frameworks.map((fw) => (
            <span
              key={fw}
              className="rounded border border-[#4f86ff]/35 bg-[#2557ff]/12 px-2.5 py-1 font-jb text-[11px] text-[#9ec0ff]"
            >
              {fw}
            </span>
          ))}
        </div>
      </div>

      {/* Low-Risk Privacy Advisory */}
      {showLowRiskAdvisory && (
        <div
          className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs ${
            hasDisabledWithMatches
              ? 'border-rose-500/45 bg-rose-500/10'
              : 'border-[#4f86ff]/35 bg-[#2557ff]/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {hasDisabledWithMatches ? (
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#6ea0ff]" />
              )}
              <span className="font-jb text-[12px] text-[#d8e1f5]">
                {hasDisabledWithMatches ? (
                  <>
                    <strong className="text-white">Filters paused:</strong>{' '}
                    re-enable them to hide all detected info.
                  </>
                ) : (
                  <>
                    <strong className="text-white">Low risk:</strong> for strict
                    privacy, remove names/addresses manually and use{' '}
                    <code>[REDACTED]</code>.
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {disabledCategories.size > 0 && (
                <button
                  type="button"
                  onClick={onEnableAllCategories}
                  className="ui-btn border border-rose-500/50 bg-rose-500/20 px-3 py-1 font-sg text-[11px] font-medium text-white hover:bg-rose-500/30"
                >
                  Re-enable Filters
                </button>
              )}
              {!isStrictMode && (
                <button
                  type="button"
                  onClick={onApplyStrictPrivacy}
                  className="btn-cobalt inline-flex items-center gap-1 px-3 py-1 font-sg text-[11px] font-medium"
                >
                  <Lock className="h-3 w-3" />
                  <span>Use Strict [REDACTED]</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPrivacyTips((p) => !p)}
                className="ui-btn inline-flex items-center gap-1 border border-white/15 bg-[#040711] px-2.5 py-1 font-jb text-[11px] text-[#9aa2b4] hover:text-white"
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
            <ul className="mt-2.5 grid gap-2 border-t border-white/10 pt-2.5 font-jb text-[11px] text-[#9aa2b4] sm:grid-cols-2 lg:grid-cols-4">
              <li className="rounded border border-white/10 bg-[#040711] px-2.5 py-2">
                <strong className="text-white">1. Mask manually:</strong>{' '}
                Remove full names, home addresses, and birth dates.
              </li>
              <li className="rounded border border-white/10 bg-[#040711] px-2.5 py-2">
                <strong className="text-white">2. Use [REDACTED]:</strong>{' '}
                Avoid partial digits when pasting into public AI tools.
              </li>
              <li className="rounded border border-white/10 bg-[#040711] px-2.5 py-2">
                <strong className="text-white">3. Check Safe IDs:</strong>{' '}
                Strip order or tracking IDs if correlation isn&apos;t wanted.
              </li>
              <li className="rounded border border-white/10 bg-[#040711] px-2.5 py-2">
                <strong className="text-white">4. Keep maps offline:</strong>{' '}
                Never share <code>pseudonym-map.json</code> alongside text.
              </li>
            </ul>
          )}
        </div>
      )}

      {/* Expandable False-Positive Audit Drawer */}
      {showSkippedList && detection.rejectedCandidates.length > 0 && (
        <div className="mt-3 rounded-lg border border-emerald-500/30 bg-[#040711] p-3">
          <div className="mb-2 font-jb text-[11px] uppercase tracking-wider text-emerald-400">
            Checksum Proof — Non-PII IDs Preserved Unredacted
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {detection.rejectedCandidates.map((rej) => (
              <div
                key={rej.id}
                className="flex flex-col gap-0.5 rounded border border-white/10 bg-[#080d1a] px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="font-jb font-medium text-white">
                    {rej.raw}
                  </code>
                  <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-jb text-[10px] text-emerald-400">
                    {rej.reason}
                  </span>
                </div>
                <span className="font-jb text-[11px] text-[#9aa2b4]">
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
