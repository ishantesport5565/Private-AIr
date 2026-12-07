import { useState } from 'react';
import { ArrowRight, Check, Download, FileCheck2 } from 'lucide-react';
import type { RedactionMode } from '../engine/types';

interface ControlsBarProps {
  mode: RedactionMode;
  onModeChange: (mode: RedactionMode) => void;
  useTypedBlocks: boolean;
  onToggleTypedBlocks: () => void;
  onCopyOutput: () => void;
  copied: boolean;
  onDownloadOutput: () => void;
  onDownloadAuditReport: () => void;
  isCsvMode: boolean;
  hasOutput: boolean;
}

const MODE_OPTIONS: {
  id: RedactionMode;
  label: string;
  exampleIn: string;
  exampleOut: string;
  typedExampleOut?: string;
  hint: string;
}[] = [
  {
    id: 'full',
    label: 'Hide Completely',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: '[REDACTED]',
    typedExampleOut: '[REDACTED_CARD]',
    hint: 'Zero digits left behind',
  },
  {
    id: 'partial',
    label: 'Keep Last 4',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: 'XXXX-XXXX-XXXX-3454',
    hint: 'Keeps last 4 digits readable',
  },
  {
    id: 'pseudonymize',
    label: 'Fake Labels',
    exampleIn: 'ishant@fintechvault.in',
    exampleOut: 'USER_01',
    hint: 'Consistent IDs for AI chat',
  },
];

export function ControlsBar({
  mode,
  onModeChange,
  useTypedBlocks,
  onToggleTypedBlocks,
  onCopyOutput,
  copied,
  onDownloadOutput,
  onDownloadAuditReport,
  isCsvMode,
  hasOutput,
}: ControlsBarProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [auditExported, setAuditExported] = useState(false);

  const activeModeOption =
    MODE_OPTIONS.find((opt) => opt.id === mode) ?? MODE_OPTIONS[0];
  const activeModeExampleOut =
    mode === 'full' && useTypedBlocks && activeModeOption.typedExampleOut
      ? activeModeOption.typedExampleOut
      : activeModeOption.exampleOut;

  const handleDownloadClick = () => {
    onDownloadOutput();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 1800);
  };

  const handleAuditClick = () => {
    onDownloadAuditReport();
    setAuditExported(true);
    setTimeout(() => setAuditExported(false), 1800);
  };

  return (
    <section
      id="controls-section"
      className="cobalt-panel scroll-mt-20 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Clean Spacious Hiding Style Buttons */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-jb text-[11px] uppercase tracking-[0.2em] text-[#6ea0ff]">
              02 // MASKING STYLE
            </span>
            {mode === 'full' && (
              <label className="flex cursor-pointer items-center gap-2 rounded border border-white/15 bg-[#040711] px-3 py-1 font-jb text-xs text-[#c9d4e8] hover:border-[#4f86ff]/50">
                <input
                  type="checkbox"
                  checked={useTypedBlocks}
                  onChange={onToggleTypedBlocks}
                  className="h-3.5 w-3.5 accent-[#2557ff]"
                />
                <span>Include Category Label ([REDACTED_CARD])</span>
              </label>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(opt.id)}
                  className={`ui-btn flex min-h-[58px] flex-col items-start justify-center border px-4 py-2.5 text-left ${
                    active
                      ? 'btn-cobalt border-[#6ea0ff]/70'
                      : 'border-white/15 bg-[#040711] text-white hover:border-white/35'
                  }`}
                >
                  <span className="font-sg text-sm font-bold">{opt.label}</span>
                  <span
                    className={`mt-0.5 font-jb text-[11px] ${
                      active ? 'text-white/90' : 'text-[#9aa2b4]'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded border border-white/10 bg-[#040711] px-3.5 py-2 font-jb text-xs text-[#9aa2b4]">
            <span>Preview:</span>
            <code className="text-[#c9d4e8]">{activeModeOption.exampleIn}</code>
            <span>→</span>
            <code className="font-semibold text-[#6ea0ff]">
              {activeModeExampleOut}
            </code>
          </div>
        </div>

        {/* Right: Spacious Primary & Secondary Output Actions */}
        <div className="space-y-3 border-t border-white/10 pt-5 lg:border-t-0 lg:pt-0">
          <span className="block font-jb text-[11px] uppercase tracking-[0.2em] text-[#9aa2b4]">
            03 // EXPORT SAFE OUTPUT
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-stretch gap-1">
              <button
                type="button"
                disabled={!hasOutput}
                onClick={onCopyOutput}
                className="btn-cobalt inline-flex min-h-[46px] items-center px-5 py-3 font-sg text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? 'Copied Safe Text!' : 'Copy Safe Text'}
              </button>
              <button
                type="button"
                disabled={!hasOutput}
                onClick={onCopyOutput}
                aria-label="Copy safe text action"
                className="btn-cobalt inline-flex min-h-[46px] w-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
              </button>
            </div>

            <button
              type="button"
              disabled={!hasOutput}
              onClick={handleDownloadClick}
              className="ui-btn inline-flex min-h-[46px] items-center gap-2 border border-emerald-500/45 bg-emerald-500/12 px-5 py-3 font-jb text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Save {isCsvMode ? '.csv' : '.txt'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!hasOutput}
              onClick={handleAuditClick}
              className="ui-btn inline-flex min-h-[46px] items-center gap-2 border border-white/15 bg-white/[0.04] px-5 py-3 font-jb text-xs text-[#e6e6e6] hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              title="Download a PII-free audit summary (JSON)"
            >
              {auditExported ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>Exported!</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="h-4 w-4" />
                  <span>Export Audit JSON</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
