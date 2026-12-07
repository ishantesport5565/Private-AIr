import { useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { AirlockLabSection } from './components/AirlockLabSection';
import { AuditBar } from './components/AuditBar';
import { CobaltStageBackdrop } from './components/CobaltStageBackdrop';
import { ControlsBar } from './components/ControlsBar';
import { DiffViewer, type DashboardViewMode } from './components/DiffViewer';
import { Header } from './components/Header';
import { HowToUseModal } from './components/HowToUseModal';
import { IntroStage } from './components/IntroStage';
import { PromptLogModal } from './components/PromptLogModal';
import { PseudonymTable } from './components/PseudonymTable';
import { UploadSection } from './components/UploadSection';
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
  const [activeDrawer, setActiveDrawer] = useState<
    'platform' | 'dashboards' | 'examples' | 'security' | null
  >(null);
  const [dashboardView, setDashboardView] = useState<DashboardViewMode>('diff');
  const [disabledCategories, setDisabledCategories] = useState<Set<PiiCategory>>(
    () => new Set(),
  );
  const [telemetry, setTelemetry] = useState<AirlockTelemetry>(() =>
    getAirlockTelemetry(),
  );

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

  const scrollToElement = (id: string, focusId?: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    if (focusId) {
      setTimeout(() => {
        document.getElementById(focusId)?.focus();
      }, 250);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#02040a] text-white">
      <CobaltStageBackdrop />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          telemetry={telemetry}
          activeDrawer={activeDrawer}
          onToggleDrawer={setActiveDrawer}
          onOpenHowToUse={() => setHowToUseOpen(true)}
          onOpenPromptLog={() => setPromptLogOpen(true)}
          onCopyOutput={handleCopyOutput}
          copied={copied}
          hasOutput={activeOutputText.length > 0}
          onSelectPreset={handleSelectPreset}
          onSelectDashboard={setDashboardView}
          onJumpToSection={scrollToElement}
          onApplyStrictPrivacy={handleApplyStrictPrivacy}
        />

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-6 sm:px-8">
          {/* Obsidian-Cobalt Sentry-Inspired Intro Stage */}
          <IntroStage
            maskedCount={activeDetection.totalDetected}
            riskScore={activeRisk.score}
            bytesSentExternally={telemetry.bytesSentExternally}
            activeFilename={activeFilename}
            onStartUploadOrPaste={() =>
              scrollToElement('upload-section', 'raw-input-textarea')
            }
            onOpenQuickPanel={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setActiveDrawer((prev) => (prev ? null : 'platform'));
            }}
          />

          {/* Dedicated File Upload & Sample Selector Section */}
          <UploadSection
            selectedPresetId={selectedPresetId}
            activeFilename={activeFilename}
            hasInput={rawText.length > 0}
            onSelectPreset={handleSelectPreset}
            onDownloadSample={handleDownloadSample}
            onFileLoaded={handleFileLoaded}
            onClear={handleClear}
          />

          {/* Clean Masking & Export Controls */}
          <ControlsBar
            mode={mode}
            onModeChange={setMode}
            useTypedBlocks={useTypedBlocks}
            onToggleTypedBlocks={() => setUseTypedBlocks((p) => !p)}
            onCopyOutput={handleCopyOutput}
            copied={copied}
            onDownloadOutput={handleDownloadOutput}
            onDownloadAuditReport={handleDownloadAuditReport}
            isCsvMode={isCsvMode}
            hasOutput={activeOutputText.length > 0}
          />

          {/* Privacy Audit & Interactive Category Filters */}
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

          {/* Interactive Multi-Dashboard Workspace */}
          <div id="workbench" className="scroll-mt-20 space-y-6">
            <DiffViewer
              viewMode={dashboardView}
              onViewModeChange={setDashboardView}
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

          {/* Interactive Validation Subsystems & Zero-Network Guard Sections */}
          <ValidatorGrid onLoadPreset={handleSelectPreset} />
          <AirlockLabSection telemetry={telemetry} />
        </main>

        <footer className="mt-6 border-t border-white/10 bg-[#02040a]/90 px-4 py-4 sm:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 font-jb text-[11px] text-[#9aa2b4]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              PrivateAir v1.0 · Client-side browser execution · {telemetry.bytesSentExternally}B sent
            </span>
            <button
              type="button"
              onClick={() => setPromptLogOpen(true)}
              className="text-[#c9d4e8] hover:text-[#6ea0ff] hover:underline"
            >
              Build Prompt Log
            </button>
          </div>
        </footer>
      </div>

      <HowToUseModal
        open={howToUseOpen}
        onClose={() => setHowToUseOpen(false)}
        onStartUsing={() => scrollToElement('workbench', 'raw-input-textarea')}
      />

      <PromptLogModal
        open={promptLogOpen}
        onClose={() => setPromptLogOpen(false)}
      />
    </div>
  );
}

export default App;
