import { useRef, useState } from 'react';
import {
  Check,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import { CtaArrowSvg } from './Header';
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
}[] = [
  {
    id: 'full',
    label: 'Hide Completely',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: '[REDACTED]',
    typedExampleOut: '[REDACTED_CARD]',
  },
  {
    id: 'partial',
    label: 'Keep Last 4',
    exampleIn: '4532-0155-7812-3454',
    exampleOut: 'XXXX-XXXX-XXXX-3454',
  },
  {
    id: 'pseudonymize',
    label: 'Fake Labels',
    exampleIn: 'ishant@fintechvault.in',
    exampleOut: 'USER_01',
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
    <section className="sharp-panel space-y-3 p-4">
      {/* Row 1: Hiding Style + Sharp Red CTA & Exports */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-jb text-xs uppercase tracking-wider text-[#949494]">
            Hide style:
          </span>
          <div className="inline-flex flex-wrap border border-white/15 bg-black">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(opt.id)}
                  className={`sharp-btn px-3.5 py-1.5 font-sg text-xs font-medium ${
                    active
                      ? 'bg-[#c81b1c] text-white'
                      : 'text-[#949494] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {mode === 'full' && (
            <label className="flex cursor-pointer items-center gap-1.5 border border-white/15 bg-black px-3 py-1.5 font-jb text-xs text-[#e6e6e6] hover:border-white/35">
              <input
                type="checkbox"
                checked={useTypedBlocks}
                onChange={onToggleTypedBlocks}
                className="h-3.5 w-3.5 accent-[#c81b1c]"
              />
              <span>Label type</span>
            </label>
          )}

          <span className="hidden items-center gap-1.5 font-jb text-xs text-[#949494] xl:inline-flex">
            <code>{activeModeOption.exampleIn}</code>
            <span>→</span>
            <code className="font-medium text-white">{activeModeExampleOut}</code>
          </span>
        </div>

        {/* Upload & Export Actions */}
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
              className={`sharp-btn flex h-9 items-center gap-1.5 border border-dashed px-3.5 font-jb text-xs ${
                isDragging
                  ? 'border-[#c81b1c] bg-[#c81b1c]/20 text-white'
                  : 'border-white/25 bg-black text-[#e6e6e6] hover:border-white/60 hover:text-white'
              }`}
              title="Upload or drop a .txt, .log, or .csv file"
            >
              <Upload className="h-3.5 w-3.5 text-[#c81b1c]" />
              <span>Upload</span>
            </button>
          </div>

          <button
            type="button"
            disabled={!hasOutput}
            onClick={onCopyOutput}
            className="cta-red flex h-9 items-center gap-2.5 px-4 font-sg text-xs font-medium tracking-[-0.02em] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{copied ? 'Copied!' : 'Copy Safe Text'}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <CtaArrowSvg />
            )}
          </button>

          <button
            type="button"
            disabled={!hasOutput}
            onClick={handleDownloadClick}
            className="sharp-btn flex h-9 items-center gap-1.5 border border-emerald-500/50 bg-emerald-500/10 px-3.5 font-jb text-xs text-emerald-400 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Saved</span>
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
            className="sharp-btn flex h-9 items-center gap-1.5 border border-white/20 bg-black px-3 font-jb text-xs text-[#949494] hover:border-white/45 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            title="Download a PII-free audit summary (JSON)"
          >
            {auditExported ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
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
            className="sharp-btn flex h-9 w-9 items-center justify-center border border-white/20 bg-black text-[#949494] hover:border-[#c81b1c] hover:text-[#c81b1c]"
            title="Clear input"
            aria-label="Clear input"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Row 2: Sharp Sample Switcher + 1-Line File Context */}
      <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-jb text-xs uppercase tracking-wider text-[#949494]">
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
                  className={`sharp-btn flex items-center gap-1.5 border px-3 py-1 font-sg text-xs font-medium ${
                    active
                      ? 'border-[#c81b1c] bg-[#c81b1c]/20 text-white'
                      : 'border-white/15 bg-black text-[#e6e6e6] hover:border-white/45'
                  }`}
                >
                  <span>{getPresetShortTitle(preset.label)}</span>
                  <span className="font-jb text-[10px] text-[#949494]">
                    .{preset.format}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAllExamples((p) => !p)}
            className="font-jb text-xs text-[#e6e6e6] underline-offset-4 hover:text-[#c81b1c] hover:underline"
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
                  className={`flex flex-col justify-between border p-3 text-xs ${
                    active
                      ? 'border-[#c81b1c] bg-[#c81b1c]/10'
                      : 'border-white/15 bg-black'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1 font-jb text-[10px] text-[#e6e6e6]">
                      {preset.format === 'csv' ? (
                        <FileSpreadsheet className="h-3 w-3 shrink-0 text-[#c81b1c]" />
                      ) : (
                        <FileText className="h-3 w-3 shrink-0 text-[#c81b1c]" />
                      )}
                      <span className="truncate">{preset.filename}</span>
                    </div>
                    <div className="mt-1 font-sg font-bold text-white">
                      {getPresetShortTitle(preset.label)}
                    </div>
                    <p className="mt-1 font-jb text-[11px] leading-snug text-[#949494]">
                      {preset.description}
                    </p>
                    <code className="mt-2 block truncate border border-white/10 bg-[#050505] px-2 py-1 font-jb text-[10px] text-[#949494]">
                      {previewLine}
                    </code>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPreset(preset)}
                      className={`sharp-btn flex-1 px-2.5 py-1 font-sg text-[11px] font-medium ${
                        active
                          ? 'bg-[#c81b1c] text-white'
                          : 'border border-white/20 bg-[#070707] text-white hover:border-white/50'
                      }`}
                    >
                      {active ? 'Loaded' : 'Load'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadSample(preset)}
                      className="sharp-btn border border-white/20 bg-[#070707] p-1 text-[#949494] hover:border-white/50 hover:text-white"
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
            <div className="flex flex-wrap items-center justify-between gap-2 font-jb text-[11px] text-[#949494]">
              <span>
                <strong className="text-white">{activePreset.filename}</strong> —{' '}
                {activePreset.description}
              </span>
              <button
                type="button"
                onClick={() => onDownloadSample(activePreset)}
                className="inline-flex items-center gap-1 text-[#e6e6e6] hover:text-[#c81b1c] hover:underline"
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
