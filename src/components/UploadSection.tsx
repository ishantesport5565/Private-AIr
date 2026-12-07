import { useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';

interface UploadSectionProps {
  selectedPresetId: string;
  activeFilename: string;
  hasInput: boolean;
  onSelectPreset: (preset: SamplePreset) => void;
  onDownloadSample: (preset: SamplePreset) => void;
  onFileLoaded: (filename: string, content: string, isCsv: boolean) => void;
  onClear: () => void;
}

function getPresetShortTitle(label: string): string {
  return label
    .replace(/^\d+\.\s*/, '')
    .replace(/\s*\(.*\)$/, '')
    .replace(/\s*\/.*$/, '');
}

export function UploadSection({
  selectedPresetId,
  activeFilename,
  hasInput,
  onSelectPreset,
  onDownloadSample,
  onFileLoaded,
  onClear,
}: UploadSectionProps) {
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
    <section
      id="upload-section"
      className="cobalt-panel scroll-mt-20 space-y-5 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div>
          <span className="font-jb text-[11px] uppercase tracking-[0.2em] text-[#6ea0ff]">
            01 // DATA INPUT &amp; FILE UPLOAD
          </span>
          <h2 className="font-sg mt-1 text-xl font-bold text-white">
            Upload a File or Choose a Sample
          </h2>
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasInput}
          className="ui-btn inline-flex min-h-[38px] items-center gap-2 border border-white/15 bg-white/[0.04] px-4 py-2 font-jb text-xs text-[#e6e6e6] hover:border-rose-400/60 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear Input</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Dedicated Spacious Drag & Drop / File Upload Zone */}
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
          className={`flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition lg:col-span-5 ${
            isDragging
              ? 'border-[#4f86ff] bg-[#2557ff]/18'
              : 'border-white/20 bg-[#040711]/90 hover:border-[#4f86ff]/55'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.log,.csv,.json,text/plain,text/csv,application/json"
            className="hidden"
            aria-label="Upload text or CSV file"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
          />

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-[#4f86ff]/50 bg-[#2557ff]/15">
            <Upload className="h-5 w-5 text-[#6ea0ff]" />
          </div>

          <div className="font-sg text-base font-bold text-white">
            Drop a .txt, .log, .csv, or .json file here
          </div>
          <p className="mt-1.5 max-w-xs font-jb text-xs text-[#9aa2b4]">
            Reads locally in browser memory — never sent over the internet. Current:{' '}
            <span className="text-white">{activeFilename}</span>
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-cobalt mt-4 inline-flex min-h-[42px] items-center gap-2 px-5 py-2.5 font-sg text-xs font-medium"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Browse File from Device</span>
          </button>
        </div>

        {/* Clean Un-Congested Example Cards */}
        <div className="lg:col-span-7">
          <div className="mb-3 font-jb text-xs uppercase tracking-wider text-[#9aa2b4]">
            Or click any sample file to test immediately:
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {SAMPLE_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`flex flex-col justify-between rounded-lg border p-3.5 transition ${
                    active
                      ? 'border-[#4f86ff] bg-[#2557ff]/15'
                      : 'border-white/12 bg-[#040711]/90 hover:border-white/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-jb text-[10px] text-[#9aa2b4]">
                      <span className="inline-flex items-center gap-1 truncate text-[#c9d4e8]">
                        {preset.format === 'csv' ? (
                          <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#6ea0ff]" />
                        ) : (
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#6ea0ff]" />
                        )}
                        <span className="truncate">{preset.filename}</span>
                      </span>
                      <span className="rounded border border-white/15 px-1.5 py-0.5 uppercase">
                        .{preset.format}
                      </span>
                    </div>

                    <div className="mt-2 font-sg text-sm font-bold text-white">
                      {getPresetShortTitle(preset.label)}
                    </div>
                    <p className="mt-1 font-jb text-[11px] leading-snug text-[#9aa2b4]">
                      {preset.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectPreset(preset)}
                      className={`ui-btn min-h-[34px] flex-1 px-3 py-1.5 font-sg text-xs font-medium ${
                        active
                          ? 'btn-cobalt'
                          : 'border border-white/15 bg-white/[0.04] text-white hover:border-[#4f86ff]/60'
                      }`}
                    >
                      {active ? 'Loaded' : 'Load Sample'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadSample(preset)}
                      className="ui-btn flex h-[34px] w-[34px] items-center justify-center border border-white/15 bg-white/[0.04] text-[#9aa2b4] hover:border-white/40 hover:text-white"
                      title={`Save ${preset.filename}`}
                      aria-label={`Save ${preset.filename}`}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
