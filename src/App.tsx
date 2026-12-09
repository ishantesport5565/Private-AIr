import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { ControlsSection } from './components/ControlsSection';
import { CursorGlow } from './components/CursorGlow';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import type { DashboardViewMode } from './components/DashboardSection';
import { Intro, shouldShowIntroOnBoot } from './components/Intro';
import { StepRail, useActiveSection } from './components/StepRail';
import { UploadSection } from './components/UploadSection';
import { VideoBackdrop } from './components/VideoBackdrop';
import { VoiceGuide } from './guide/VoiceGuide';

const DashboardSection = lazy(() =>
  import('./components/DashboardSection').then((m) => ({
    default: m.DashboardSection,
  })),
);
const ValidatorsSection = lazy(() =>
  import('./components/ValidatorsSection').then((m) => ({
    default: m.ValidatorsSection,
  })),
);
const GuardSection = lazy(() =>
  import('./components/GuardSection').then((m) => ({
    default: m.GuardSection,
  })),
);
const HowToUseModal = lazy(() =>
  import('./components/HowToUseModal').then((m) => ({
    default: m.HowToUseModal,
  })),
);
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
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntroOnBoot());
  const [rawText, setRawText] = useState<string>(initialPreset.content);
  const [mode, setMode] = useState<RedactionMode>('full');
  const [useTypedBlocks, setUseTypedBlocks] = useState<boolean>(true);
  const [customTerms, setCustomTerms] = useState<string[]>([]);
  const [forceOfflineMatrix, setForceOfflineMatrix] = useState<boolean>(false);
  const [dashboardView, setDashboardView] = useState<DashboardViewMode>('diff');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialPreset.id,
  );
  const [isCsvMode, setIsCsvMode] = useState<boolean>(false);
  const [activeFilename, setActiveFilename] = useState<string>(
    initialPreset.filename,
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [howToUseOpen, setHowToUseOpen] = useState<boolean>(false);
  const [disabledCategories, setDisabledCategories] = useState<Set<PiiCategory>>(
    () => new Set(),
  );
  const [telemetry, setTelemetry] = useState<AirlockTelemetry>(() =>
    getAirlockTelemetry(),
  );

  const activeSectionId = useActiveSection('upload-section');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = subscribeAirlockTelemetry(setTelemetry);
    return () => {
      unsub();
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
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

  const rawDetection = useMemo(
    () => detectPii(rawText, customTerms),
    [rawText, customTerms],
  );
  const filteredRawDetection = useMemo<DetectionResult>(
    () => filterDetectionByCategories(rawDetection, disabledCategories),
    [rawDetection, disabledCategories],
  );

  const rawRedaction = useMemo(
    () =>
      redactWithDetection(rawText, filteredRawDetection, {
        mode,
        useTypedBlocks,
        customTerms,
      }),
    [rawText, filteredRawDetection, mode, useTypedBlocks, customTerms],
  );

  const csvResult = useMemo(() => {
    if (!isCsvMode) return null;
    return sanitizeCsv(rawText, {
      mode,
      useTypedBlocks,
      disabledCategories,
      customTerms,
    });
  }, [isCsvMode, rawText, mode, useTypedBlocks, disabledCategories, customTerms]);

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
    if (csvDetected) {
      setDashboardView('table');
    } else if (dashboardView === 'photo') {
      setDashboardView('diff');
    }
  };

  const handleImageLoaded = (file: File) => {
    setPhotoFile(file);
    setDashboardView('photo');
    scrollToElement('workbench');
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
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      const area = document.createElement('textarea');
      area.value = activeOutputText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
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
      note: 'Private-Air local-only pseudonymization key. Never upload to external LLMs.',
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
      tool: 'Private-Air v1.0 (100% Client-Side)',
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

  const handleAddCustomTerm = (term: string) => {
    setCustomTerms((prev) => {
      const normalized = term.toLowerCase();
      if (prev.some((item) => item.toLowerCase() === normalized)) return prev;
      return [...prev, term];
    });
  };

  const handleRemoveCustomTerm = (term: string) => {
    setCustomTerms((prev) => prev.filter((item) => item !== term));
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
    <div className="relative min-h-screen text-[#e4e4e7]">
      {/* Fixed Matrix-Glitch 3D Background Stage strictly at z-index: -1 */}
      <VideoBackdrop forceOfflineMatrix={forceOfflineMatrix} />
      <CursorGlow />

      {/* First-Load Secure Boot Terminal Intro Overlay */}
      <Intro visible={showIntro} onComplete={() => setShowIntro(false)} />

      {/* Desktop Left Sticky Step-Rail (01–05) */}
      <StepRail
        activeSectionId={activeSectionId}
        onSelectSection={(id) => scrollToElement(id)}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          telemetry={telemetry}
          activeSectionId={activeSectionId}
          forceOfflineMatrix={forceOfflineMatrix}
          onToggleOfflineMatrix={() => setForceOfflineMatrix((p) => !p)}
          onOpenHowToUse={() => setHowToUseOpen(true)}
          onCopyOutput={handleCopyOutput}
          copied={copied}
          hasOutput={activeOutputText.length > 0}
        />

        {/* Strict Section Sequence: Hero -> 01 Upload -> 02 Controls -> 03 Dashboard -> 04 Validators -> 05 Guard */}
        <main className="mx-auto flex w-full max-w-[1280px] min-w-0 flex-1 flex-col gap-14 px-4 pb-16 sm:px-8 xl:pl-20 min-[1480px]:pl-8 lg:gap-24 lg:pb-24">
          <Hero
            introDone={!showIntro}
            maskedCount={activeDetection.totalDetected}
            bytesSentExternally={telemetry.bytesSentExternally}
            activeFilename={activeFilename}
            onStartUploadOrPaste={() =>
              scrollToElement('upload-section', 'raw-input-textarea')
            }
            onJumpToDashboard={() => scrollToElement('workbench')}
            onOpenPhotoShield={() => {
              setDashboardView('photo');
              scrollToElement('workbench');
            }}
            onOpenGuide={() => setHowToUseOpen(true)}
          />

          <UploadSection
            selectedPresetId={selectedPresetId}
            activeFilename={activeFilename}
            hasInput={rawText.length > 0}
            onSelectPreset={handleSelectPreset}
            onDownloadSample={handleDownloadSample}
            onFileLoaded={handleFileLoaded}
            onImageLoaded={handleImageLoaded}
            onClear={handleClear}
          />

          <ControlsSection
            mode={mode}
            onModeChange={setMode}
            useTypedBlocks={useTypedBlocks}
            onToggleTypedBlocks={() => setUseTypedBlocks((p) => !p)}
            customTerms={customTerms}
            onAddCustomTerm={handleAddCustomTerm}
            onRemoveCustomTerm={handleRemoveCustomTerm}
            onCopyOutput={handleCopyOutput}
            copied={copied}
            onDownloadOutput={handleDownloadOutput}
            onDownloadAuditReport={handleDownloadAuditReport}
            isCsvMode={isCsvMode}
            hasOutput={activeOutputText.length > 0}
          />

          <Suspense fallback={<div className="glass-panel h-64 animate-pulse" />}>
            <DashboardSection
              rawText={rawText}
              onRawTextChange={(next) => {
                setRawText(next);
                if (selectedPresetId) setSelectedPresetId('');
              }}
              onClear={handleClear}
              rawDetection={rawDetection}
              detection={filteredRawDetection}
              segments={rawRedaction.segments}
              risk={activeRisk}
              mode={mode}
              useTypedBlocks={useTypedBlocks}
              disabledCategories={disabledCategories}
              onToggleCategory={handleToggleCategory}
              onEnableAllCategories={handleEnableAllCategories}
              onApplyStrictPrivacy={handleApplyStrictPrivacy}
              isCsvMode={isCsvMode}
              onToggleCsvMode={setIsCsvMode}
              csvResult={csvResult}
              onCopyOutput={handleCopyOutput}
              copied={copied}
              hasOutput={activeOutputText.length > 0}
              pseudonymEntries={activePseudonymMap}
              onDownloadPseudonymMap={handleDownloadPseudonymMap}
              viewMode={dashboardView}
              onViewModeChange={setDashboardView}
              photoFile={photoFile}
              onClearPhotoFile={() => setPhotoFile(null)}
            />

            <ValidatorsSection onLoadPreset={handleSelectPreset} />

            <GuardSection telemetry={telemetry} />
          </Suspense>
        </main>

        <Footer bytesSentExternally={telemetry.bytesSentExternally} />
      </div>

      {/* Tiny Bottom-Right Copied Toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            key="copy-toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2 border border-[#00e5a0]/65 bg-[#051812]/95 px-4 py-2.5 font-mono text-xs font-semibold text-[#00e5a0] shadow-[0_0_24px_rgba(0,229,160,0.35)] backdrop-blur-md"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>COPIED SAFE OUTPUT TO CLIPBOARD</span>
          </motion.div>
        )}
      </AnimatePresence>

      <Suspense fallback={null}>
        <HowToUseModal
          open={howToUseOpen}
          onClose={() => setHowToUseOpen(false)}
          onStartUsing={() => scrollToElement('workbench', 'raw-input-textarea')}
        />
      </Suspense>

      <VoiceGuide
        getSnapshot={() => ({
          rawText,
          mode,
          dashboardView,
          isCsvMode,
          selectedPresetId,
          activeFilename,
        })}
        restoreSnapshot={(snap) => {
          setRawText(snap.rawText);
          setMode(snap.mode);
          setDashboardView(snap.dashboardView);
          setIsCsvMode(snap.isCsvMode);
          setSelectedPresetId(snap.selectedPresetId);
          setActiveFilename(snap.activeFilename);
        }}
        setDemoInputText={(text) => {
          setDashboardView('diff');
          setIsCsvMode(false);
          setSelectedPresetId('');
          setActiveFilename('voice-guide-demo.txt');
          setRawText(text);
        }}
      />
    </div>
  );
}

export default App;
