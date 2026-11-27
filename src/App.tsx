import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, BookOpen, Lock, ShieldCheck } from 'lucide-react';
import { AirlockLabSection } from './components/AirlockLabSection';
import { AuditBar } from './components/AuditBar';
import { ControlsBar } from './components/ControlsBar';
import { DiffViewer } from './components/DiffViewer';
import { Header } from './components/Header';
import { HowToUseModal } from './components/HowToUseModal';
import { MarqueeBanner } from './components/MarqueeBanner';
import { ParticleField } from './components/ParticleField';
import { PromptLogModal } from './components/PromptLogModal';
import { PseudonymTable } from './components/PseudonymTable';
import { StatusPulseBadge } from './components/StatusPulseBadge';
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

        {/* Friendly, Clear Hero Section */}
        <section
          id="hero"
          className="mx-auto flex w-full max-w-7xl flex-col justify-center px-4 pt-8 pb-6 sm:px-8"
        >
          <div className="max-w-4xl">
            <StatusPulseBadge />

            <h1
              className={`font-display mt-4 bg-gradient-to-b bg-clip-text text-[clamp(2.2rem,5.5vw,4.25rem)] font-black leading-[1.02] tracking-tight text-transparent ${
                theme === 'dark'
                  ? 'from-white via-white/95 to-white/45'
                  : 'from-slate-950 via-slate-800 to-slate-500'
              }`}
            >
              Hide Sensitive Info Before You Share
            </h1>

            <p className="mt-4 max-w-2xl text-base font-light leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Paste any text, chat, or spreadsheet below. We automatically hide{' '}
              <strong className="font-semibold text-[var(--text-primary)]">
                credit cards, emails, phone numbers, Aadhaar, and PAN
              </strong>{' '}
              right inside your browser —{' '}
              <strong className="font-semibold text-emerald-400">
                nothing is ever uploaded
              </strong>
              .
            </p>

            {/* Hero Pill CTAs + Live Status Pill */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={handleLaunchSanitizer}
                className={`pill-btn inline-flex items-center gap-2 px-6 py-3 text-sm font-bold ${
                  theme === 'dark'
                    ? 'bg-[#00f3ff] text-[#050505] shadow-[0_0_18px_rgba(0,243,255,0.28)] hover:bg-[#47f6ff]'
                    : 'bg-[#0f172a] text-white hover:bg-[#0284c7]'
                }`}
              >
                <span>Start Hiding Info</span>
                <ArrowDownRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setHowToUseOpen(true)}
                className="pill-btn inline-flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-md hover:border-[#00f3ff]/60 hover:text-[var(--accent-cyan)]"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent-cyan)]" />
                <span>How to Use (30s Guide)</span>
              </button>

              <a
                href="#airlock-lab"
                className="pill-btn inline-flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-md hover:border-[#00f3ff]/60 hover:text-[var(--accent-cyan)]"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--accent-cyan)]" />
                <span>How It Keeps Data Private</span>
              </a>

              <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 font-mono text-xs text-[var(--text-muted)] backdrop-blur-md">
                <span className="text-[var(--accent-cyan)]">READY:</span>
                <span>{activeDetection.totalDetected} items hidden</span>
                <span className="opacity-40">·</span>
                <span className="text-emerald-400">
                  {telemetry.bytesSentExternally}B uploaded
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Capability Marquee */}
        <MarqueeBanner />

        {/* Primary Interactive Sanitization Workbench */}
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-10 sm:px-8">
          <div id="workbench" className="scroll-mt-24 flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-cyan)]">
                  3 SIMPLE STEPS
                </span>
                <h2 className="font-display mt-1 text-2xl font-black tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  Paste, Hide, and Copy Safely
                </h2>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Active file: <strong className="text-[var(--text-primary)]">{activeFilename}</strong>
              </span>
            </div>

            {/* Distinct Dark SOC vs Light Cyber Blueprint UX Guide */}
            {theme === 'dark' ? (
              <div className="glass-card flex flex-wrap items-center justify-between gap-2 rounded-full px-5 py-2.5 text-xs text-[var(--text-muted)]">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="font-mono font-semibold text-[#00f3ff]">
                    01_SOC_FLOW:
                  </span>
                  <span>
                    <strong className="text-[var(--text-primary)]">1.</strong> Paste text, pick an example, or upload a file
                  </span>
                  <span className="opacity-50">→</span>
                  <span>
                    <strong className="text-[var(--text-primary)]">2.</strong> Pick how to hide info (or click tags to skip)
                  </span>
                  <span className="opacity-50">→</span>
                  <span>
                    <strong className="text-[var(--text-primary)]">3.</strong> Click Copy Safe Text or download
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#00ff9c]">
                  PRIVATEAIR: 100% OFFLINE
                </span>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="glass-card flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs">
                  <span className="rounded-full bg-[#0284c7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    1
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    Paste text, pick an example, or upload a file
                  </span>
                </div>
                <div className="glass-card flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs">
                  <span className="rounded-full bg-[#059669] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    2
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    Pick how to hide info (or click tags to skip)
                  </span>
                </div>
                <div className="glass-card flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs">
                  <span className="rounded-full bg-[#0f172a] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    3
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    Click <strong>Copy Safe Text</strong> or download
                  </span>
                </div>
              </div>
            )}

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

          {/* 3-Column 40px-Radius Engine Showcase Grid */}
          <ValidatorGrid onLoadPreset={handleSelectPreset} />

          {/* Concentric Orbital Runtime Airlock Lab */}
          <AirlockLabSection telemetry={telemetry} />
        </main>

        {/* 4-Column Tech-Noir Footer */}
        <footer className="mt-12 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
            <div>
              <div className="font-display text-lg font-black tracking-tight text-[var(--text-primary)]">
                Private<span className="text-[var(--accent-cyan)]">Air</span>
              </div>
              <p className="mt-3 text-xs font-light leading-relaxed text-[var(--text-muted)]">
                100% client-side data sanitization workbench running in volatile browser memory — zero API calls, zero telemetry, zero server persistence.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-500">
                <Lock className="h-3.5 w-3.5" />
                <span>PRIVATEAIR: {telemetry.bytesSentExternally}B EGRESS</span>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                Validators
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[var(--text-muted)]">
                <li>Luhn Mod-10 (13–19 digits)</li>
                <li>UIDAI Verhoeff Checksum</li>
                <li>PAN 4th-Char Entity Map</li>
                <li>RFC-4180 CSV &amp; IPv4/IPv6</li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                Compliance
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[var(--text-muted)]">
                <li>PCI-DSS Payment Spans</li>
                <li>India DPDP Act Identifiers</li>
                <li>GDPR Contact &amp; Network IPs</li>
                <li>Deterministic Pseudonyms</li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                Controls
              </h3>
              <div className="mt-3 flex flex-col items-start gap-2.5 text-xs">
                <a
                  href="#workbench"
                  className="text-[var(--text-muted)] transition hover:text-[var(--accent-cyan)]"
                >
                  Jump to Workbench
                </a>
                <a
                  href="#airlock-lab"
                  className="text-[var(--text-muted)] transition hover:text-[var(--accent-cyan)]"
                >
                  Inspect Runtime Guard Lab
                </a>
                <button
                  type="button"
                  onClick={() => setPromptLogOpen(true)}
                  className="text-left text-[var(--text-muted)] transition hover:text-[var(--accent-cyan)]"
                >
                  Open Build Prompt Log
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] px-4 py-4 text-center font-mono text-[11px] text-[var(--text-muted)] sm:px-8">
            PrivateAir v1.0 · Local Deterministic Engine · No External Requests Permitted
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
