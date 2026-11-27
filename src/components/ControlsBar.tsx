import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';
import type { RedactionMode } from '../engine/types';

interface ControlsBarProps {
  mode: RedactionMode;
  onModeChange: (mode: RedactionMode) => void;
  useTypedBlocks: boolean;
  onToggleTypedBlocks: () => void;
  selectedPresetId: string;
  onSelectPreset: (preset: SamplePreset) => void;
  onDownloadSample: (preset: SamplePreset) => void;
  onFileLoaded: (filename: string, content: string, isCsv: boolean) => void;
  onClear: () => void;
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
  hint: string;
  exampleIn: string;
  exampleOut: string;
  typedExampleOut?: string;
  summary: string;
}[] = [
  {
    id: 'full',
    label: 'Hide Completely',
    hint: '[REDACTED]',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: '[REDACTED]',
    typedExampleOut: '[REDACTED_CARD]',
    summary:
      'Maximum privacy: removes every digit and hint before pasting into external tools.',
  },
  {
    id: 'partial',
    label: 'Keep Last 4 Digits',
    hint: 'XXXX-1234',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: 'XXXX-XXXX-XXXX-3454',
    summary:
      'Balanced readability: keeps trailing 4 digits or email domain visible for support tickets.',
  },
  {
    id: 'pseudonymize',
    label: 'Use Fake Labels',
    hint: 'USER_01',
    exampleIn: 'ishant@fintechvault.in',
    exampleOut: 'USER_01',
    summary:
      'Best for AI chats: assigns consistent fake labels so prompts retain identity links safely.',
  },
];

function getPresetShortTitle(label: string): string {
  return label
    .replace(/^\d+\.\s*/, '')
    .replace(/\s*\(.*\)$/, '')
    .replace(/\s*\/.*$/, '');
}

export function ControlsBar({
  mode,
  onModeChange,
  useTypedBlocks,
  onToggleTypedBlocks,
  selectedPresetId,
  onSelectPreset,
  onDownloadSample,
  onFileLoaded,
  onClear,
  onCopyOutput,
  copied,
  onDownloadOutput,
  onDownloadAuditReport,
  isCsvMode,
  hasOutput,
}: ControlsBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [auditExported, setAuditExported] = useState(false);
  const [showAllExamples, setShowAllExamples] = useState(false);

  const activeModeOption =
    MODE_OPTIONS.find((opt) => opt.id === mode) ?? MODE_OPTIONS[0];
  const activeModeExampleOut =
    mode === 'full' && useTypedBlocks && activeModeOption.typedExampleOut
      ? activeModeOption.typedExampleOut
      : activeModeOption.exampleOut;

  const activePreset =
    SAMPLE_PRESETS.find((p) => p.id === selectedPresetId) ?? null;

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

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      onFileLoaded(file.name, content, isCsv);
    };
    reader.readAsText(file);
  };

  return (
    <section className="glass-card space-y-4 rounded-3xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        {/* Redaction Mode Selector with Built-In Live Example */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <span className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                How should we hide your info?
              </span>
              <div className="inline-flex flex-wrap rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-1 sm:rounded-full">
                {MODE_OPTIONS.map((opt) => {
                  const active = mode === opt.id;
                  const optOut =
                    opt.id === 'full' && useTypedBlocks && opt.typedExampleOut
                      ? opt.typedExampleOut
                      : opt.exampleOut;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onModeChange(opt.id)}
                      className={`pill-btn px-4 py-1.5 text-left ${
                        active
                          ? 'bg-[#00f3ff]/15 text-[var(--accent-cyan)] ring-1 ring-[#00f3ff]/55'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                      title={`${opt.summary} Example: ${opt.exampleIn} → ${optOut}`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className="font-mono text-[10px] opacity-80">
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {mode === 'full' && (
              <label className="pill-btn flex cursor-pointer items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3.5 py-2 text-xs text-[var(--text-primary)] hover:border-[#00f3ff]/45">
                <input
                  type="checkbox"
                  checked={useTypedBlocks}
                  onChange={onToggleTypedBlocks}
                  className="h-3.5 w-3.5 rounded border-[var(--border-subtle)] bg-[var(--bg-card-solid)] text-[#00f3ff] focus:ring-[#00f3ff]/40"
                />
                <span>
                  Typed blocks{' '}
                  <code className="text-[11px] text-[var(--accent-cyan)]">
                    [REDACTED_CARD]
                  </code>
                </span>
              </label>
            )}
          </div>

          {/* Active Hiding Style Example Callout */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3.5 py-2 text-[11px]">
            <span className="font-mono font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
              Example:
            </span>
            <code className="rounded bg-[var(--bg-card-solid)] px-1.5 py-0.5 font-mono text-[var(--text-muted)]">
              {activeModeOption.exampleIn}
            </code>
            <span className="font-mono text-[var(--text-muted)]">→</span>
            <code className="rounded border border-[#00f3ff]/35 bg-[#00f3ff]/10 px-1.5 py-0.5 font-mono font-semibold text-[var(--accent-cyan)]">
              {activeModeExampleOut}
            </code>
            <span className="text-[var(--text-muted)]">
              · {activeModeOption.summary}
            </span>
          </div>
        </div>

        {/* Upload & Export Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Drag & Drop / File Uploader */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.log,.csv,text/plain,text/csv"
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`pill-btn flex h-9 items-center gap-1.5 border border-dashed px-4 text-xs font-medium ${
                isDragging
                  ? 'border-[#00f3ff] bg-[#00f3ff]/20 text-[var(--accent-cyan)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-primary)] hover:border-[#00f3ff]/60 hover:text-[var(--accent-cyan)]'
              }`}
              title="Upload or drag-and-drop a .txt or .csv file (stays 100% in browser memory)"
            >
              <Upload className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              <span>Upload File</span>
            </button>
          </div>

          {/* Copy Safe Text */}
          <button
            type="button"
            disabled={!hasOutput}
            onClick={onCopyOutput}
            className="pill-btn flex h-9 items-center gap-1.5 bg-[#00f3ff] px-4 text-xs font-bold text-[#050505] shadow-[0_0_16px_rgba(0,243,255,0.28)] hover:bg-[#47f6ff] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#050505]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Safe Text</span>
              </>
            )}
          </button>

          {/* Download Sanitized File */}
          <button
            type="button"
            disabled={!hasOutput}
            onClick={handleDownloadClick}
            className="group pill-btn flex h-9 items-center gap-1.5 border border-emerald-500/45 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-y-0.5" />
                <span>Download {isCsvMode ? '.csv' : '.txt'}</span>
              </>
            )}
          </button>

          {/* Export PII-Free Compliance Audit Report */}
          <button
            type="button"
            disabled={!hasOutput}
            onClick={handleAuditClick}
            className="group pill-btn flex h-9 items-center gap-1.5 border border-sky-500/45 bg-sky-500/15 px-3.5 text-xs font-semibold text-sky-400 hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            title="Download a PII-free security & compliance audit summary (JSON)"
          >
            {auditExported ? (
              <>
                <Check className="h-3.5 w-3.5 text-sky-300" />
                <span>Exported!</span>
              </>
            ) : (
              <>
                <FileCheck2 className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-110" />
                <span>Audit Report</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClear}
            className="pill-btn flex h-9 w-9 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-muted)] hover:border-[#ff00c1]/55 hover:text-[#ff00c1]"
            title="Clear input"
            aria-label="Clear input"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Try an Example — Every Example File Shown Clearly with Details & Download */}
      <div className="border-t border-[var(--border-subtle)] pt-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            Try an Example — Sample Files
          </span>
          <button
            type="button"
            onClick={() => setShowAllExamples((prev) => !prev)}
            className="pill-btn border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-cyan)] hover:border-[#00f3ff]/55"
          >
            {showAllExamples
              ? 'Compact Example Strip'
              : `Inspect All ${SAMPLE_PRESETS.length} Example Files`}
          </button>
        </div>

        {showAllExamples ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {SAMPLE_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              const previewLine =
                preset.content.split(/\r?\n/).find((l) => l.trim().length > 0) ??
                '';
              return (
                <div
                  key={preset.id}
                  className={`flex flex-col justify-between rounded-2xl border p-3 transition ${
                    active
                      ? 'border-[#00f3ff]/60 bg-[#00f3ff]/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] hover:border-[#00f3ff]/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--accent-cyan)]">
                        {preset.format === 'csv' ? (
                          <FileSpreadsheet className="h-3 w-3 shrink-0" />
                        ) : (
                          <FileText className="h-3 w-3 shrink-0" />
                        )}
                        <span className="truncate">{preset.filename}</span>
                      </span>
                      <span className="rounded-full border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[9px] uppercase text-[var(--text-muted)]">
                        .{preset.format}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-bold text-[var(--text-primary)]">
                      {getPresetShortTitle(preset.label)}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
                      {preset.description}
                    </p>
                    <code className="mt-2 block truncate rounded-lg bg-[var(--bg-card-solid)] px-2 py-1 font-mono text-[10px] text-[var(--text-muted)]">
                      {previewLine}
                    </code>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPreset(preset)}
                      className={`pill-btn flex-1 px-2.5 py-1.5 text-[11px] font-semibold ${
                        active
                          ? 'bg-[#00f3ff] text-[#050505]'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] text-[var(--text-primary)] hover:border-[#00f3ff]/50'
                      }`}
                    >
                      {active ? 'Loaded' : 'Load File'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadSample(preset)}
                      className="pill-btn border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-1.5 text-[var(--text-muted)] hover:border-[#00f3ff]/50 hover:text-[var(--accent-cyan)]"
                      title={`Download ${preset.filename}`}
                      aria-label={`Download ${preset.filename}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_PRESETS.map((preset) => {
                const active = selectedPresetId === preset.id;
                const shortName = getPresetShortTitle(preset.label);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    title={`${preset.filename} — ${preset.description}`}
                    className={`pill-btn flex h-9 items-center gap-1.5 border px-3.5 text-xs font-medium ${
                      active
                        ? 'border-[#00f3ff]/60 bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-primary)] hover:border-[#00f3ff]/45'
                    }`}
                  >
                    <span>{shortName}</span>
                    <span className="rounded-full border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[9px] uppercase opacity-75">
                      .{preset.format}
                    </span>
                  </button>
                );
              })}
            </div>

            {activePreset && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3.5 py-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--accent-cyan)]">
                    {activePreset.format === 'csv' ? (
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
                    {activePreset.filename}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    — {activePreset.description}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDownloadSample(activePreset)}
                  className="pill-btn inline-flex items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--text-primary)] hover:border-[#00f3ff]/55 hover:text-[var(--accent-cyan)]"
                >
                  <Download className="h-3 w-3" />
                  <span>Save Example File</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
