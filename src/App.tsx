import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { AirlockLabSection } from './components/AirlockLabSection';
import { AuditBar } from './components/AuditBar';
import { ControlsBar } from './components/ControlsBar';
import { DiffViewer } from './components/DiffViewer';
import { Header } from './components/Header';
import { HowToUseModal } from './components/HowToUseModal';
import { PromptLogModal } from './components/PromptLogModal';
import { PseudonymTable } from './components/PseudonymTable';
import { ValidatorGrid } from './components/ValidatorGrid';
import { VideoBackdrop } from './components/VideoBackdrop';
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
  const [disabledCategories, setDisabledCategories] = useState<Set<PiiCategory>>(
    () => new Set(),
  );
  const [telemetry, setTelemetry] = useState<AirlockTelemetry>(() =>
    getAirlockTelemetry(),
  );

  const stageHeadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return subscribeAirlockTelemetry(setTelemetry);
  }, []);

  // One-shot WAAPI entrance choreography (skipped cleanly under reduced motion)
  useEffect(() => {
    const container = stageHeadRef.current;
    if (!container || typeof container.animate !== 'function') return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const anims: Animation[] = [];
    const lines = container.querySelectorAll<HTMLElement>('.ln > span');
    const sub = container.querySelector<HTMLElement>('.stage-sub');
    const stats = container.querySelectorAll<HTMLElement>('.stage-stat');

    lines.forEach((el, idx) => {
      anims.push(
        el.animate(
          [
            { transform: 'translateY(120%)' },
            { transform: 'translateY(0)' },
          ],
          {
            duration: 620,
            delay: idx * 75,
            easing: 'cubic-bezier(0.22, 0.85, 0.24, 1)',
            fill: 'backwards',
          },
        ),
      );
    });

    if (sub) {
      anims.push(
        sub.animate(
          [
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 520,
            delay: 180,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          },
        ),
      );
    }

    stats.forEach((el, idx) => {
      anims.push(
        el.animate(
          [
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 460,
            delay: 240 + idx * 70,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          },
        ),
      );
    });

    const cleanupTimer = window.setTimeout(() => {
      anims.forEach((a) => a.cancel());
    }, 1500);

    return () => {
      window.clearTimeout(cleanupTimer);
      anims.forEach((a) => a.cancel());
    };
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
    }, 250);
  };

  const handleJumpToSection = (id: string) => {
    setShowDetailsPanels(true);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="relative min-h-screen bg-black text-white">
      {/* Dual Graded CloudFront Video Atmosphere */}
      <VideoBackdrop />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          telemetry={telemetry}
          onOpenHowToUse={() => setHowToUseOpen(true)}
          onCopyOutput={handleCopyOutput}
          copied={copied}
          hasOutput={activeOutputText.length > 0}
          onOpenValidators={() => handleJumpToSection('validators')}
          onOpenGuardLab={() => handleJumpToSection('airlock-lab')}
        />

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-5 sm:px-8">
          {/* Compact Left-Locked Cybersecurity Stage Header & Stats */}
          <div
            ref={stageHeadRef}
            className="flex flex-col justify-between gap-4 border-b border-white/15 pb-4 lg:flex-row lg:items-end"
          >
            <div>
              <h1 className="font-sg text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-white sm:text-4xl">
                <span className="ln">
                  <span>Security built into</span>
                </span>
                <span className="ln">
                  <span>every text layer</span>
                </span>
              </h1>
              <p className="stage-sub mt-2 font-jb text-xs tracking-[-0.02em] text-[#e6e6e6] sm:text-sm">
                Engineered to stay resilient, controlled, and 100% offline under pressure.
              </p>
            </div>

            {/* Horizontal Stats with Vertical Gradient Rules */}
            <div className="flex flex-wrap items-center gap-5 sm:gap-7">
              <div className="stage-stat">
                <div className="font-jb text-xl font-medium text-white sm:text-2xl">
                  {activeDetection.totalDetected}
                </div>
                <div className="font-sg text-xs tracking-[-0.02em] text-[#949494]">
                  Masked Items
                </div>
              </div>

              <div className="stat-rule h-10" aria-hidden="true" />

              <div className="stage-stat">
                <div className="font-jb text-xl font-medium text-white sm:text-2xl">
                  100%
                </div>
                <div className="font-sg text-xs tracking-[-0.02em] text-[#949494]">
                  Local Execution
                </div>
              </div>

              <div className="stat-rule h-10" aria-hidden="true" />

              <div className="stage-stat">
                <div className="font-jb text-xl font-medium text-white sm:text-2xl">
                  {telemetry.bytesSentExternally}B
                </div>
                <div className="font-sg text-xs tracking-[-0.02em] text-[#949494]">
                  External Egress
                </div>
              </div>
            </div>
          </div>

          {/* Primary Working Sanitizer */}
          <div id="workbench" className="scroll-mt-20 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-jb text-xs text-[#949494]">
              <span>
                Paste text or upload a file below — PrivateAir masks sensitive data directly in browser memory.
              </span>
              <span>
                FILE: <strong className="text-white">{activeFilename}</strong>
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

          {/* Expandable Technical Modules & Zero-Network Guard */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowDetailsPanels((p) => !p)}
              className="sharp-btn inline-flex items-center gap-2 border border-white/20 bg-black/90 px-4 py-2 font-jb text-xs text-[#e6e6e6] hover:border-[#c81b1c] hover:text-white"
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

        {/* Sharp Single-Row Footer */}
        <footer className="mt-4 border-t border-white/15 bg-black/90 px-4 py-3.5 sm:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 font-jb text-[11px] text-[#949494]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              PrivateAir v1.0 · Client-side browser execution · {telemetry.bytesSentExternally}B sent
            </span>
            <button
              type="button"
              onClick={() => setPromptLogOpen(true)}
              className="text-[#e6e6e6] hover:text-[#c81b1c] hover:underline"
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
