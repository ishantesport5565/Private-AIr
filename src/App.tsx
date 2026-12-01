import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { AirlockLabSection } from './components/AirlockLabSection';
import { AuditBar } from './components/AuditBar';
import { ControlsBar } from './components/ControlsBar';
import { DiffViewer } from './components/DiffViewer';
import { Header } from './components/Header';
import { HowToUseModal } from './components/HowToUseModal';
import { ParticleField } from './components/ParticleField';
import { PromptLogModal } from './components/PromptLogModal';
import { PseudonymTable } from './components/PseudonymTable';
import { ValidatorGrid } from './components/ValidatorGrid';
import { sanitizeCsv } from './engine/csvHandler';
import { detectPii } from './engine/detector';
import {
  filterDetectionByCategories,
  redactWithDetection,
} from './engine/redactor';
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
  const [howToUseOpen, setHowToUseOpen] = useState<boolean>(false);
  const [promptLogOpen, setPromptLogOpen] = useState<boolean>(false);
  const [showDetailsPanels, setShowDetailsPanels] = useState<boolean>(false);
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

  const rawDetection = useMemo(() => detectPii(rawText), [rawText]);
  const filteredRawDetection = useMemo<DetectionResult>(
    () => filterDetectionByCategories(rawDetection, disabledCategories),
    [rawDetection, disabledCategories],
  );

  const rawRedaction = useMemo(
    () =>
      redactWithDetection(rawText, filteredRawDetection, {
        mode,
        useTypedBlocks,
      }),
    [rawText, filteredRawDetection, mode, useTypedBlocks],
  );

  const csvResult = useMemo(() => {
    if (!isCsvMode) return null;
    return sanitizeCsv(rawText, { mode, useTypedBlocks, disabledCategories });
  }, [isCsvMode, rawText, mode, useTypedBlocks, disabledCategories]);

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
      note: 'PrivateAir local-only pseudonymization key. Never upload to external LLMs.',
      entries: activePseudonymMap,
    };
    downloadClientBlob(
      JSON.stringify(payload, null, 2),
      'pseudonym-map.json',
      'application/json;charset=utf-8',
    );
  };

  const handleDownloadAuditReport = () => {
    const base = activeFilename.replace(/\.(txt|csv|log)$/i, '') || 'sanitized';
    const report = {
      tool: 'PrivateAir v1.0 (100% Client-Side)',
      generatedAt: new Date().toISOString(),
      sourceFile: activeFilename,
      redactionMode: mode,
      totalItemsMasked: activeDetection.totalDetected,
      countsByCategory: activeDetection.counts,
      falsePositivesPreserved: {
        luhnSkippedCount: activeDetection.luhnSkippedCount,
        verhoeffSkippedCount: activeDetection.verhoeffSkippedCount,
      },
      privacyRisk: activeRisk,
      zeroNetworkAirlock: {
        externalRequestsAttempted: telemetry.externalRequestsBlockedOrAttempted,
        bytesSentExternally: telemetry.bytesSentExternally,
      },
      note: 'This audit report contains zero raw PII or secret values.',
    };
    downloadClientBlob(
      JSON.stringify(report, null, 2),
      `${base}.audit-report.json`,
      'application/json;charset=utf-8',
    );
  };

  const handleDownloadSample = (preset: SamplePreset) => {
    const mime =
      preset.format === 'csv'
        ? 'text/csv;charset=utf-8'
        : 'text/plain;charset=utf-8';
    downloadClientBlob(preset.content, preset.filename, mime);
  };

  const handleEnableAllCategories = () => {
    setDisabledCategories(new Set());
  };

  const handleApplyStrictPrivacy = () => {
    setDisabledCategories(new Set());
    setMode('full');
    setUseTypedBlocks(false);
  };

  const handleLaunchSanitizer = () => {
    const workbench = document.getElementById('workbench');
    workbench?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      document.getElementById('raw-input-textarea')?.focus();
    }, 350);
  };

  return (
    <div className="cyber-grid relative min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* 3500-Point Interactive WebGL Particle Field */}
      <ParticleField theme={theme} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          telemetry={telemetry}
          onOpenHowToUse={() => setHowToUseOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />

        {/* Immediate, Zero-Fuss Workbench */}
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3.5 px-4 py-5 sm:px-6">
          <div id="workbench" className="scroll-mt-20 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                Paste text or drop a file below — PrivateAir hides sensitive info inside your browser with{' '}
                <strong className="font-semibold text-emerald-500">0 uploads</strong>.
              </p>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                File: <strong className="text-[var(--text-primary)]">{activeFilename}</strong>
              </span>
            </div>

            <ControlsBar
              mode={mode}
              onModeChange={setMode}
              useTypedBlocks={useTypedBlocks}
              onToggleTypedBlocks={() => setUseTypedBlocks((p) => !p)}
              selectedPresetId={selectedPresetId}
              onSelectPreset={handleSelectPreset}
              onDownloadSample={handleDownloadSample}
              onFileLoaded={handleFileLoaded}
              onClear={handleClear}
              onCopyOutput={handleCopyOutput}
              copied={copied}
              onDownloadOutput={handleDownloadOutput}
              onDownloadAuditReport={handleDownloadAuditReport}
              isCsvMode={isCsvMode}
              hasOutput={activeOutputText.length > 0}
            />

            <AuditBar
              detection={rawDetection}
              maskedCount={activeDetection.totalDetected}
              risk={activeRisk}
              mode={mode}
              useTypedBlocks={useTypedBlocks}
              disabledCategories={disabledCategories}
              onToggleCategory={handleToggleCategory}
              onEnableAllCategories={handleEnableAllCategories}
              onApplyStrictPrivacy={handleApplyStrictPrivacy}
            />

            <DiffViewer
              rawText={rawText}
              onRawTextChange={(next) => {
                setRawText(next);
                if (selectedPresetId) setSelectedPresetId('');
              }}
              onClear={handleClear}
              rawDetection={rawDetection}
              isCsvMode={isCsvMode}
              onToggleCsvMode={setIsCsvMode}
              detection={filteredRawDetection}
              segments={rawRedaction.segments}
              risk={activeRisk}
              disabledCategories={disabledCategories}
              onToggleCategory={handleToggleCategory}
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
          </div>

          {/* Optional Under-the-Hood Validators & Zero-Network Lab */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowDetailsPanels((p) => !p)}
              className="pill-btn inline-flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:border-[#00f3ff]/50 hover:text-[var(--text-primary)]"
            >
              <span>
                {showDetailsPanels
                  ? 'Hide technical details & zero-network guard'
                  : 'See how PrivateAir detects info & blocks uploads'}
              </span>
              {showDetailsPanels ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showDetailsPanels && (
              <div className="mt-4 space-y-6">
                <ValidatorGrid onLoadPreset={handleSelectPreset} />
                <AirlockLabSection telemetry={telemetry} />
              </div>
            )}
          </div>
        </main>

        {/* Slim Single-Row Footer */}
        <footer className="mt-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <Lock className="h-3.5 w-3.5 text-emerald-500" />
              PrivateAir v1.0 · Runs 100% locally in your browser · {telemetry.bytesSentExternally}B sent
            </span>
            <button
              type="button"
              onClick={() => setPromptLogOpen(true)}
              className="font-mono text-[11px] text-[var(--accent-cyan)] hover:underline"
            >
              Build Prompt Log
            </button>
          </div>
        </footer>
      </div>

      <HowToUseModal
        open={howToUseOpen}
        onClose={() => setHowToUseOpen(false)}
        onStartUsing={handleLaunchSanitizer}
      />

      <PromptLogModal
        open={promptLogOpen}
        onClose={() => setPromptLogOpen(false)}
      />
    </div>
  );
}

export default App;
