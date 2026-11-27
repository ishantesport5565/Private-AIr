import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCheck2,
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
}[] = [
  {
    id: 'full',
    label: 'Hide Completely',
    hint: '[REDACTED]',
  },
  {
    id: 'partial',
    label: 'Keep Last 4 Digits',
    hint: 'XXXX-1234',
  },
  {
    id: 'pseudonymize',
    label: 'Use Fake Labels',
    hint: 'USER_01',
  },
];

export function ControlsBar({
  mode,
  onModeChange,
  useTypedBlocks,
  onToggleTypedBlocks,
  selectedPresetId,
  onSelectPreset,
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
    <section className="glass-card rounded-3xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        {/* Redaction Mode Selector */}
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <span className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              How should we hide your info?
            </span>
            <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-1">
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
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

        {/* Sample Loader, Upload & Export Actions */}
        <div className="flex flex-wrap items-end gap-2.5">
          {/* 1-Click Sample Pills */}
          <div>
            <span className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              <Sparkles className="h-3 w-3 text-[var(--accent-cyan)]" />
              Try an Example
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_PRESETS.map((preset) => {
                const active = selectedPresetId === preset.id;
                const shortName = preset.label
                  .replace(/^\d+\.\s*/, '')
                  .replace(/\s*\(.*\)$/, '')
                  .replace(/\s*\/.*$/, '');
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    className={`pill-btn h-9 border px-3.5 text-xs font-medium ${
                      active
                        ? 'border-[#00f3ff]/60 bg-[#00f3ff]/15 text-[var(--accent-cyan)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-primary)] hover:border-[#00f3ff]/45'
                    }`}
                  >
                    {shortName}
                  </button>
                );
              })}
            </div>
          </div>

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
            className="group pill-btn flex h-9 items-center gap-1.5 border border-emerald-500/45 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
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
            className="group pill-btn flex h-9 items-center gap-1.5 border border-[#8b5cf6]/45 bg-[#8b5cf6]/15 px-3.5 text-xs font-semibold text-[#a78bfa] hover:bg-[#8b5cf6]/25 disabled:cursor-not-allowed disabled:opacity-40"
            title="Download a PII-free security & compliance audit summary (JSON)"
          >
            {auditExported ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#c4b5fd]" />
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
    </section>
  );
}
