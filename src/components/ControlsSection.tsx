import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Download, FileCheck2 } from 'lucide-react';
import { CyberButton } from './CyberButton';
import { SectionHeader } from './SectionHeader';
import { RevealSection } from './TiltCard';
import type { RedactionMode } from '../engine/types';

interface ControlsSectionProps {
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

export function ControlsSection({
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
}: ControlsSectionProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [auditExported, setAuditExported] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const activeModeOption =
    MODE_OPTIONS.find((opt) => opt.id === mode) ?? MODE_OPTIONS[0];
  const activeModeExampleOut =
    mode === 'full' && useTypedBlocks && activeModeOption.typedExampleOut
      ? activeModeOption.typedExampleOut
      : activeModeOption.exampleOut;

  const handleDownloadClick = () => {
    onDownloadOutput();
    setDownloaded(true);
    timersRef.current.push(window.setTimeout(() => setDownloaded(false), 1800));
  };

  const handleAuditClick = () => {
    onDownloadAuditReport();
    setAuditExported(true);
    timersRef.current.push(window.setTimeout(() => setAuditExported(false), 1800));
  };

  return (
    <RevealSection id="controls-section" className="glass-panel p-6 sm:p-8">
      <SectionHeader
        step="02"
        label="MASKING STYLE & EXPORT"
        title="Configure Redaction Mode & Export Safe Output"
        description="Choose how detected fields are transformed in memory, then copy or export PII-free files."
        action={
          mode === 'full' ? (
            <label className="flex cursor-pointer items-center gap-2.5 border border-white/15 bg-black/75 px-3.5 py-2 font-mono text-xs text-[#e4e4e7] hover:border-white/35">
              <input
                type="checkbox"
                checked={useTypedBlocks}
                onChange={onToggleTypedBlocks}
                className="h-3.5 w-3.5 accent-[#ff2d2d]"
              />
              <span>Include Category Label ([REDACTED_CARD])</span>
            </label>
          ) : null
        }
      />

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left: Segmented Radio-Card Selector + Live Preview Line */}
        <div className="space-y-4 lg:col-span-7">
          <div
            role="radiogroup"
            aria-label="Masking style options"
            className="grid gap-3 sm:grid-cols-3"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onModeChange(opt.id)}
                  className={`relative flex min-h-[76px] flex-col items-start justify-center border px-4 py-3 text-left transition-all ${
                    active
                      ? 'border-[#ff2d2d] bg-[#ff2d2d]/16 text-white shadow-[0_0_24px_rgba(255,45,45,0.28)]'
                      : 'border-white/15 bg-black/65 text-[#e4e4e7] hover:border-white/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-white">
                      {opt.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 border ${
                        active
                          ? 'border-[#ff2d2d] bg-[#ff2d2d] shadow-[0_0_8px_rgba(255,45,45,0.9)]'
                          : 'border-white/30 bg-transparent'
                      }`}
                    />
                  </div>
                  <span className="mt-1 font-sans text-xs text-[#a1a1aa]">
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border border-white/10 bg-black/75 px-4 py-2.5 font-mono text-xs text-[#9ca3af]">
            <span className="uppercase tracking-wider text-[#ff2d2d]">Preview:</span>
            <code className="text-[#e4e4e7]">{activeModeOption.exampleIn}</code>
            <span>→</span>
            <code className="font-semibold text-[#00e5a0]">
              {activeModeExampleOut}
            </code>
          </div>
        </div>

        {/* Right: Export Actions Grouped on Right (Stacking Cleanly on Mobile) */}
        <div className="flex flex-col gap-3 border-t border-white/10 pt-5 lg:col-span-5 lg:items-end lg:border-t-0 lg:pt-0">
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
            <CyberButton
              variant={copied ? 'safe' : 'primary'}
              size="lg"
              disabled={!hasOutput}
              onClick={onCopyOutput}
              rightIcon={
                copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )
              }
            >
              {copied ? 'COPIED ✓' : 'Copy Safe Text'}
            </CyberButton>

            <CyberButton
              variant="safe"
              size="lg"
              disabled={!hasOutput}
              onClick={handleDownloadClick}
              leftIcon={
                downloaded ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )
              }
            >
              {downloaded ? 'Saved!' : `Save ${isCsvMode ? '.csv' : '.txt'}`}
            </CyberButton>

            <CyberButton
              variant="secondary"
              size="lg"
              disabled={!hasOutput}
              onClick={handleAuditClick}
              title="Download a PII-free audit summary (JSON)"
              leftIcon={
                auditExported ? (
                  <Check className="h-4 w-4 text-[#00e5a0]" />
                ) : (
                  <FileCheck2 className="h-4 w-4" />
                )
              }
            >
              {auditExported ? 'Exported!' : 'Export Audit JSON'}
            </CyberButton>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
