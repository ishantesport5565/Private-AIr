import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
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
  onFileLoaded: (filename: string, content: string, isCsv: boolean) => void;
  onClear: () => void;
  onCopyOutput: () => void;
  copied: boolean;
  onDownloadOutput: () => void;
  isCsvMode: boolean;
  activeFilename: string;
  hasOutput: boolean;
}

const MODE_OPTIONS: {
  id: RedactionMode;
  label: string;
  hint: string;
}[] = [
  {
    id: 'full',
    label: 'Full Mask',
    hint: '[REDACTED]',
  },
  {
    id: 'partial',
    label: 'Partial Mask',
    hint: 'XXXX-1234',
  },
  {
    id: 'pseudonymize',
    label: 'Pseudonymize',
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
  isCsvMode,
  activeFilename,
  hasOutput,
}: ControlsBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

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
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 shadow-xl shadow-black/30">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Redaction Mode Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Redaction Strategy
            </span>
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/80 p-1">
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onModeChange(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-left transition ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                        : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="font-mono text-[10px] opacity-75">
                      {opt.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {mode === 'full' && (
            <label className="mt-4 flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300 transition hover:border-slate-700">
              <input
                type="checkbox"
                checked={useTypedBlocks}
                onChange={onToggleTypedBlocks}
                className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 text-cyan-400 focus:ring-cyan-500/40"
              />
              <span>
                Typed blocks{' '}
                <code className="text-[11px] text-cyan-300">[REDACTED_CARD]</code>
              </span>
            </label>
          )}
        </div>

        {/* Sample Loader, Upload & Export Actions */}
        <div className="flex flex-wrap items-end gap-2.5">
          {/* Sample Dropdown */}
          <div>
            <label
              htmlFor="sample-preset-select"
              className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
            >
              <Sparkles className="h-3 w-3 text-cyan-400" />
              1-Click Sample Loader
            </label>
            <select
              id="sample-preset-select"
              value={selectedPresetId}
              onChange={(e) => {
                const found = SAMPLE_PRESETS.find((p) => p.id === e.target.value);
                if (found) onSelectPreset(found);
              }}
              className="h-9 rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs font-medium text-slate-200 outline-none transition focus:border-cyan-500"
            >
              <option value="">-- Choose noisy sample --</option>
              {SAMPLE_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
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
              className={`flex h-9 items-center gap-1.5 rounded-lg border border-dashed px-3 text-xs font-medium transition ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200'
              }`}
              title="Upload or drag-and-drop a .txt or .csv file (stays 100% in browser memory)"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-400" />
              <span>Upload / Drop .txt .csv</span>
            </button>
          </div>

          {/* Active Format Pill */}
          <div className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 text-xs text-slate-400">
            {isCsvMode ? (
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <span className="max-w-[130px] truncate font-mono text-[11px] text-slate-300">
              {activeFilename}
            </span>
          </div>

          {/* Copy AI-Safe Text (AAA contrast: #090D16 on #00E5FF) */}
          <button
            type="button"
            disabled={!hasOutput}
            onClick={onCopyOutput}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#00E5FF] px-3.5 text-xs font-bold text-[#090D16] shadow-[0_0_14px_rgba(0,229,255,0.3)] transition hover:bg-[#33ECFF] hover:shadow-[0_0_20px_rgba(0,229,255,0.45)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#090D16]" />
                Copied AI-Safe!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy AI-Safe Text
              </>
            )}
          </button>

          {/* Download Sanitized File */}
          <button
            type="button"
            disabled={!hasOutput}
            onClick={onDownloadOutput}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download {isCsvMode ? '.csv' : '.txt'}
          </button>

          <button
            type="button"
            onClick={onClear}
            className="flex h-9 items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 text-xs text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
            title="Clear input"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
