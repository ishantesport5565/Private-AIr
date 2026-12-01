import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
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
  exampleIn: string;
  exampleOut: string;
  typedExampleOut?: string;
  summary: string;
}[] = [
  {
    id: 'full',
    label: 'Hide Completely',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: '[REDACTED]',
    typedExampleOut: '[REDACTED_CARD]',
    summary: 'Removes every digit.',
  },
  {
    id: 'partial',
    label: 'Keep Last 4',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: 'XXXX-XXXX-XXXX-3454',
    summary: 'Keeps last 4 digits readable.',
  },
  {
    id: 'pseudonymize',
    label: 'Fake Labels',
    exampleIn: 'ishant@fintechvault.in',
    exampleOut: 'USER_01',
    summary: 'Consistent labels for AI chats.',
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
    <section className="glass-card space-y-3 rounded-2xl p-4">
      {/* Row 1: Hiding Style + Main Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Hide style:
          </span>
          <div className="inline-flex flex-wrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-1">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(opt.id)}
                  className={`pill-btn px-3.5 py-1 text-xs font-semibold ${
                    active
                      ? 'bg-[#00f3ff]/15 text-[var(--accent-cyan)] ring-1 ring-[#00f3ff]/50'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {mode === 'full' && (
            <label className="pill-btn flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-1 text-xs text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={useTypedBlocks}
                onChange={onToggleTypedBlocks}
                className="h-3.5 w-3.5 rounded text-[#00f3ff]"
              />
              <span>Label type</span>
            </label>
          )}

          <span className="hidden items-center gap-1.5 text-xs text-[var(--text-muted)] xl:inline-flex">
            <code>{activeModeOption.exampleIn}</code>
            <span>→</span>
            <code className="font-semibold text-[var(--accent-cyan)]">
              {activeModeExampleOut}
            </code>
          </span>
        </div>

        {/* Upload & Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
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
              className={`pill-btn flex h-9 items-center gap-1.5 border border-dashed px-3.5 text-xs font-medium ${
                isDragging
                  ? 'border-[#00f3ff] bg-[#00f3ff]/20 text-[var(--accent-cyan)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-primary)] hover:border-[#00f3ff]/60'
              }`}
              title="Upload or drop a .txt, .log, or .csv file"
            >
              <Upload className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              <span>Upload</span>
            </button>
          </div>

          <button
            type="button"
            disabled={!hasOutput}
            onClick={onCopyOutput}
            className="pill-btn flex h-9 items-center gap-1.5 bg-[#00f3ff] px-4 text-xs font-bold text-[#050505] hover:bg-[#47f6ff] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Safe Text</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!hasOutput}
            onClick={handleDownloadClick}
            className="pill-btn flex h-9 items-center gap-1.5 border border-emerald-500/40 bg-emerald-500/12 px-3.5 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                <span>Save {isCsvMode ? '.csv' : '.txt'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!hasOutput}
            onClick={handleAuditClick}
            className="pill-btn flex h-9 items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 text-xs font-medium text-[var(--text-muted)] hover:border-[#00f3ff]/50 hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
            title="Download a PII-free audit summary (JSON)"
          >
            {auditExported ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>Audit JSON</span>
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

      {/* Row 2: Simple Sample Switcher + Quiet 1-Line File Context */}
      <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-[var(--text-muted)]">
              Examples:
            </span>
            {SAMPLE_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  title={`${preset.filename} — ${preset.description}`}
                  className={`pill-btn flex items-center gap-1 border px-3 py-1 text-xs font-medium ${
                    active
                      ? 'border-[#00f3ff]/60 bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-primary)] hover:border-[#00f3ff]/45'
                  }`}
                >
                  <span>{getPresetShortTitle(preset.label)}</span>
                  <span className="font-mono text-[10px] opacity-70">
                    .{preset.format}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAllExamples((p) => !p)}
            className="text-xs font-medium text-[var(--accent-cyan)] hover:underline"
          >
            {showAllExamples
              ? 'Hide example details'
              : `Inspect all ${SAMPLE_PRESETS.length} files`}
          </button>
        </div>

        {showAllExamples ? (
          <div className="grid gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-5">
            {SAMPLE_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              const previewLine =
                preset.content.split(/\r?\n/).find((l) => l.trim().length > 0) ??
                '';
              return (
                <div
                  key={preset.id}
                  className={`flex flex-col justify-between rounded-2xl border p-3 text-xs ${
                    active
                      ? 'border-[#00f3ff]/60 bg-[#00f3ff]/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--accent-cyan)]">
                      {preset.format === 'csv' ? (
                        <FileSpreadsheet className="h-3 w-3 shrink-0" />
                      ) : (
                        <FileText className="h-3 w-3 shrink-0" />
                      )}
                      <span className="truncate">{preset.filename}</span>
                    </div>
                    <div className="mt-1 font-bold text-[var(--text-primary)]">
                      {getPresetShortTitle(preset.label)}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
                      {preset.description}
                    </p>
                    <code className="mt-2 block truncate rounded bg-[var(--bg-card-solid)] px-2 py-1 font-mono text-[10px] text-[var(--text-muted)]">
                      {previewLine}
                    </code>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPreset(preset)}
                      className={`pill-btn flex-1 px-2.5 py-1 text-[11px] font-semibold ${
                        active
                          ? 'bg-[#00f3ff] text-[#050505]'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] text-[var(--text-primary)]'
                      }`}
                    >
                      {active ? 'Loaded' : 'Load'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadSample(preset)}
                      className="pill-btn border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-1 text-[var(--text-muted)] hover:text-[var(--accent-cyan)]"
                      title={`Save ${preset.filename}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          activePreset && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
              <span>
                <strong className="font-mono text-[var(--text-primary)]">
                  {activePreset.filename}
                </strong>{' '}
                — {activePreset.description}
              </span>
              <button
                type="button"
                onClick={() => onDownloadSample(activePreset)}
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--accent-cyan)] hover:underline"
              >
                <Download className="h-3 w-3" />
                <span>Save sample file</span>
              </button>
            </div>
          )
        )}
      </div>
    </section>
  );
}
