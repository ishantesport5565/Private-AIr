import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import { CyberButton } from './CyberButton';
import { SectionHeader } from './SectionHeader';
import { RevealSection, TiltCard } from './TiltCard';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';

interface UploadSectionProps {
  selectedPresetId: string;
  activeFilename: string;
  hasInput: boolean;
  onSelectPreset: (preset: SamplePreset) => void;
  onDownloadSample: (preset: SamplePreset) => void;
  onFileLoaded: (filename: string, content: string, isCsv: boolean) => void;
  onImageLoaded?: (file: File) => void;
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
  onImageLoaded,
  onClear,
}: UploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadTimerRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
    };
  }, []);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (
      (file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name)) &&
      onImageLoaded
    ) {
      setUploadError(null);
      onImageLoaded(file);
      return;
    }
    if (/\.(pdf|gif|zip|docx?|xlsx?)$/i.test(file.name)) {
      setUploadError(
        `"${file.name}" is a binary file — Private-Air scans plain text (.txt, .log, .csv, .json, .env) or photos (.png, .jpg) locally with zero upload. Copy text from your file and paste below.`,
      );
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      onFileLoaded(file.name, content, isCsv);
    };
    reader.readAsText(file);
  };

  const handlePresetClick = (preset: SamplePreset) => {
    setLoadingPresetId(preset.id);
    onSelectPreset(preset);
    if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
    loadTimerRef.current = window.setTimeout(() => {
      setLoadingPresetId((cur) => (cur === preset.id ? null : cur));
    }, 260);
  };

  return (
    <RevealSection id="upload-section" className="glass-panel p-6 sm:p-8">
      <SectionHeader
        step="01"
        label="DATA INPUT & FILE UPLOAD"
        title="Upload a File or Choose a Sample"
        description="Drop logs, KYC profiles, or CSV spreadsheets directly into volatile browser memory — nothing is uploaded."
        action={
          <CyberButton
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={!hasInput}
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          >
            Clear Input
          </CyberButton>
        }
      />

      {/* Strict 5/7 Equal-Height Split Grid */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Drop Zone (5 cols, min-h 280px, centered) */}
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
          className={`flex min-h-[280px] flex-col items-center justify-center border border-dashed p-6 text-center transition lg:col-span-5 ${
            isDragging
              ? 'border-[#ff2d2d] bg-[#ff2d2d]/12 shadow-[0_0_24px_rgba(255,45,45,0.2)]'
              : 'border-white/15 bg-black/55 hover:border-white/35'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.log,.csv,.json,.env,.md,.yml,.yaml,.xml,.sql,.png,.jpg,.jpeg,.webp,text/plain,text/csv,application/json,image/png,image/jpeg,image/webp"
            className="hidden"
            aria-label="Upload text or CSV file"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
          />

          <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#ff2d2d]/60 bg-[#ff2d2d]/15">
            <Upload className="h-5 w-5 text-[#ff2d2d]" />
          </div>

          <h3 className="font-display text-lg font-bold text-white">
            Drop a text file, CSV, or ID photo (.png / .jpg)
          </h3>
          <p className="mt-2 max-w-xs font-sans text-sm leading-relaxed text-[#a1a1aa]">
            Reads locally in browser memory. Current input:{' '}
            <span className="font-mono text-xs text-white">{activeFilename}</span>
          </p>

          {uploadError && (
            <div
              role="alert"
              className="mt-3 max-w-xs border border-[#ff2d2d]/60 bg-[#ff2d2d]/12 px-3 py-2 font-mono text-[11px] text-[#ff8585]"
            >
              {uploadError}
            </div>
          )}

          <div className="mt-5">
            <CyberButton
              variant="primary"
              size="md"
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<Upload className="h-4 w-4" />}
            >
              Browse File from Device
            </CyberButton>
          </div>
        </div>

        {/* Sample Cards Grid (7 cols, equal-height auto-rows, mt-auto pinned actions) */}
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-3 font-mono text-xs uppercase tracking-wider text-[#9ca3af]">
            Or test immediately with built-in sample payloads:
          </div>
          <div className="grid flex-1 auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {SAMPLE_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              const isLoading = loadingPresetId === preset.id;
              return (
                <TiltCard
                  key={preset.id}
                  className={`p-4 ${
                    active ? 'border-[#ff2d2d]/80 bg-[#ff2d2d]/8' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#9ca3af]">
                    <span className="inline-flex items-center gap-1.5 truncate text-[#e4e4e7]">
                      {preset.format === 'csv' ? (
                        <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#ff2d2d]" />
                      ) : (
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#ff2d2d]" />
                      )}
                      <span className="truncate">{preset.filename}</span>
                    </span>
                    <span className="border border-white/15 bg-black/70 px-1.5 py-0.5 uppercase">
                      .{preset.format}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold text-white">
                    {getPresetShortTitle(preset.label)}
                  </h3>
                  <p className="mt-1.5 font-sans text-sm leading-snug text-[#a1a1aa]">
                    {preset.description}
                  </p>

                  {/* Micro loading sweep bar */}
                  <div className="mt-3 h-[2px] w-full overflow-hidden bg-white/5">
                    {isLoading && (
                      <div className="h-full w-full animate-pulse bg-[#ff2d2d]" />
                    )}
                    {!isLoading && active && (
                      <div className="h-full w-full bg-[#00e5a0]/75" />
                    )}
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-3">
                    <CyberButton
                      variant={active ? 'safe' : 'secondary'}
                      size="sm"
                      onClick={() => handlePresetClick(preset)}
                      leftIcon={active ? <Check className="h-3.5 w-3.5" /> : undefined}
                      className="flex-1"
                    >
                      {active ? 'Loaded' : 'Load Sample'}
                    </CyberButton>

                    <CyberButton
                      variant="ghost"
                      size="sm"
                      onClick={() => onDownloadSample(preset)}
                      title={`Save ${preset.filename}`}
                      aria-label={`Save ${preset.filename}`}
                      className="!px-2.5"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </CyberButton>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
