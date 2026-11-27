import { useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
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
import type { DetectionResult, PiiCategory, RedactionMode } from './engine/types';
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
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('airlock-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [disabledCategories, setDisabledCategories] = useState<Set<PiiCategory>>(
    () => new Set(),
  );
  const [telemetry, setTelemetry] = useState<AirlockTelemetry>(() =>
    getAirlockTelemetry(),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
    try {
      localStorage.setItem('airlock-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    return subscribeAirlockTelemetry(setTelemetry);
  }, []);

  const handleToggleCategory = (cat: PiiCategory) => {
    setDisabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  // Raw text detection + redaction (respecting interactive category toggles)
  const rawDetection = useMemo(() => detectPii(rawText), [rawText]);
  const filteredRawDetection = useMemo<DetectionResult>(() => {
    if (disabledCategories.size === 0) return rawDetection;
    const matches = rawDetection.matches.filter(
      (m) => !disabledCategories.has(m.category),
    );
    const counts = { ...rawDetection.counts };
    for (const cat of disabledCategories) {
      counts[cat] = 0;
    }
    return {
      ...rawDetection,
      matches,
      counts,
      totalDetected: matches.length,
    };
  }, [rawDetection, disabledCategories]);

  const rawRedaction = useMemo(
    () =>
      redactWithDetection(rawText, filteredRawDetection, {
        mode,
        useTypedBlocks,
      }),
    [rawText, filteredRawDetection, mode, useTypedBlocks],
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
    <div className="cyber-grid min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Header
        telemetry={telemetry}
        onOpenPromptLog={() => setPromptLogOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        {/* Simple 3-step guide */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-mono font-semibold text-[#00E5FF]">01_START:</span>
            <span>
              <strong className="text-[var(--text-primary)]">1.</strong> Paste text or upload a file
            </span>
            <span className="opacity-50">→</span>
            <span>
              <strong className="text-[var(--text-primary)]">2.</strong> Pick a masking mode
            </span>
            <span className="opacity-50">→</span>
            <span>
              <strong className="text-[var(--text-primary)]">3.</strong> Copy or download safe output
            </span>
          </div>
          <span className="font-mono text-[11px] text-emerald-500">
            100% offline in your browser
          </span>
        </div>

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
          hasOutput={activeOutputText.length > 0}
        />

        <AuditBar
          detection={rawDetection}
          maskedCount={activeDetection.totalDetected}
          risk={activeRisk}
          disabledCategories={disabledCategories}
          onToggleCategory={handleToggleCategory}
        />

        <DiffViewer
          rawText={rawText}
          onRawTextChange={(next) => {
            setRawText(next);
            if (selectedPresetId) setSelectedPresetId('');
          }}
          onClear={handleClear}
          isCsvMode={isCsvMode}
          onToggleCsvMode={setIsCsvMode}
          detection={filteredRawDetection}
          segments={rawRedaction.segments}
          csvResult={csvResult}
          onCopyOutput={handleCopyOutput}
          copied={copied}
          hasOutput={activeOutputText.length > 0}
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
