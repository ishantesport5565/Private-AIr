import { useEffect, useMemo, useState } from 'react';
import { Lock, Terminal } from 'lucide-react';
import { AuditBar } from './components/AuditBar';
import { ControlsBar } from './components/ControlsBar';
import { DiffViewer } from './components/DiffViewer';
import { Header } from './components/Header';
import { PromptLogModal } from './components/PromptLogModal';
import { PseudonymTable } from './components/PseudonymTable';
import { sanitizeCsv } from './engine/csvHandler';
import { detectPii } from './engine/detector';
import { redactWithDetection } from './engine/redactor';
import { SAMPLE_PRESETS, type SamplePreset } from './engine/samples';
import type { RedactionMode } from './engine/types';
import {
  getAirlockTelemetry,
  subscribeAirlockTelemetry,
  type AirlockTelemetry,
} from './utils/airlockMonitor';

function downloadClientBlob(
  content: string,
  filename: string,
  mimeType: string,
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function App() {
  const initialPreset = SAMPLE_PRESETS[0];
  const [rawText, setRawText] = useState<string>(initialPreset.content);
  const [mode, setMode] = useState<RedactionMode>('partial');
  const [useTypedBlocks, setUseTypedBlocks] = useState<boolean>(true);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialPreset.id,
  );
  const [isCsvMode, setIsCsvMode] = useState<boolean>(false);
  const [activeFilename, setActiveFilename] = useState<string>(
    initialPreset.filename,
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [promptLogOpen, setPromptLogOpen] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<AirlockTelemetry>(() =>
    getAirlockTelemetry(),
  );

  useEffect(() => {
    return subscribeAirlockTelemetry(setTelemetry);
  }, []);

  // Raw text detection + redaction (used for txt & Raw Diff View)
  const rawDetection = useMemo(() => detectPii(rawText), [rawText]);
  const rawRedaction = useMemo(
    () =>
      redactWithDetection(rawText, rawDetection, {
        mode,
        useTypedBlocks,
      }),
    [rawText, rawDetection, mode, useTypedBlocks],
  );

  // RFC-4180 CSV sanitization (when .csv preset or upload is active)
  const csvResult = useMemo(() => {
    if (!isCsvMode) return null;
    return sanitizeCsv(rawText, { mode, useTypedBlocks });
  }, [isCsvMode, rawText, mode, useTypedBlocks]);

  const activeDetection = csvResult
    ? csvResult.aggregatedDetection
    : rawRedaction.detection;
  const activeRisk = csvResult ? csvResult.risk : rawRedaction.risk;
  const activePseudonymMap = csvResult
    ? csvResult.pseudonymMap
    : rawRedaction.pseudonymMap;
  const activeOutputText = csvResult
    ? csvResult.sanitizedCsv
    : rawRedaction.sanitizedText;

  const handleSelectPreset = (preset: SamplePreset) => {
    setSelectedPresetId(preset.id);
    setRawText(preset.content);
    setIsCsvMode(preset.format === 'csv');
    setActiveFilename(preset.filename);
  };

  const handleFileLoaded = (
    filename: string,
    content: string,
    csvDetected: boolean,
  ) => {
    setSelectedPresetId('');
    setRawText(content);
    setIsCsvMode(csvDetected);
    setActiveFilename(filename);
  };

  const handleClear = () => {
    setSelectedPresetId('');
    setRawText('');
    setIsCsvMode(false);
    setActiveFilename('pasted-input.txt');
  };

  const handleCopyOutput = async () => {
    if (!activeOutputText) return;
    try {
      await navigator.clipboard.writeText(activeOutputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback
      const area = document.createElement('textarea');
      area.value = activeOutputText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadOutput = () => {
    if (!activeOutputText) return;
    const base = activeFilename.replace(/\.(txt|csv|log)$/i, '') || 'sanitized';
    const ext = isCsvMode ? 'csv' : 'txt';
    const mime = isCsvMode
      ? 'text/csv;charset=utf-8'
      : 'text/plain;charset=utf-8';
    downloadClientBlob(activeOutputText, `${base}.sanitized.${ext}`, mime);
  };

  const handleDownloadPseudonymMap = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      sourceFile: activeFilename,
      note: 'AirlockPII local-only pseudonymization key. Never upload to external LLMs.',
      entries: activePseudonymMap,
    };
    downloadClientBlob(
      JSON.stringify(payload, null, 2),
      'pseudonym-map.json',
      'application/json;charset=utf-8',
    );
  };

  return (
    <div className="cyber-grid min-h-screen bg-slate-950 text-slate-100">
      <Header
        telemetry={telemetry}
        onOpenPromptLog={() => setPromptLogOpen(true)}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        <ControlsBar
          mode={mode}
          onModeChange={setMode}
          useTypedBlocks={useTypedBlocks}
          onToggleTypedBlocks={() => setUseTypedBlocks((p) => !p)}
          selectedPresetId={selectedPresetId}
          onSelectPreset={handleSelectPreset}
          onFileLoaded={handleFileLoaded}
          onClear={handleClear}
          onCopyOutput={handleCopyOutput}
          copied={copied}
          onDownloadOutput={handleDownloadOutput}
          isCsvMode={isCsvMode}
          activeFilename={activeFilename}
          hasOutput={activeOutputText.length > 0}
        />

        {/* Raw Input Paste Box */}
        <section className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-3.5 shadow-xl shadow-black/30">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="raw-input-textarea"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-400" />
              Raw Sensitive Input (Paste Logs, KYC Docs, or CSV)
            </label>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={isCsvMode}
                  onChange={(e) => setIsCsvMode(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-950 text-emerald-400"
                />
                <span>Parse as RFC-4180 CSV</span>
              </label>
              <span className="font-mono text-slate-500">
                {rawText.length.toLocaleString()} chars ·{' '}
                {rawText ? rawText.split(/\r?\n/).length : 0} lines
              </span>
            </div>
          </div>

          <textarea
            id="raw-input-textarea"
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (selectedPresetId) setSelectedPresetId('');
            }}
            rows={5}
            spellCheck={false}
            placeholder="Paste raw production logs, customer CSV, KYC records, or clinical notes here..."
            className="w-full resize-y rounded-xl border border-slate-800 bg-slate-950/90 p-3 font-mono text-xs leading-5 text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-cyan-500/60"
          />
        </section>

        <AuditBar detection={activeDetection} risk={activeRisk} />

        <DiffViewer
          rawText={rawText}
          detection={rawDetection}
          segments={rawRedaction.segments}
          isCsvMode={isCsvMode}
          csvResult={csvResult}
        />

        {mode === 'pseudonymize' && (
          <PseudonymTable
            entries={activePseudonymMap}
            onDownloadMap={handleDownloadPseudonymMap}
          />
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-emerald-400" />
            AirlockPII processes 100% of data in volatile browser memory — zero telemetry, zero API calls, zero server persistence.
          </span>
          <span className="font-mono">
            Luhn Mod-10 · UIDAI Verhoeff · PAN Structure · RFC-4180 CSV
          </span>
        </footer>
      </main>

      <PromptLogModal
        open={promptLogOpen}
        onClose={() => setPromptLogOpen(false)}
      />
    </div>
  );
}

export default App;
