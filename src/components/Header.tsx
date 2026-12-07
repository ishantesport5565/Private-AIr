import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  ChevronDown,
  FileCode2,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  Lock,
  Menu,
  ShieldCheck,
  Table2,
  Upload,
  WifiOff,
  X,
} from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../engine/samples';
import type { AirlockTelemetry } from '../utils/airlockMonitor';
import type { DashboardViewMode } from './DiffViewer';

type UpperDrawerTab = 'platform' | 'dashboards' | 'examples' | 'security';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  activeDrawer: UpperDrawerTab | null;
  onToggleDrawer: (tab: UpperDrawerTab | null) => void;
  onOpenHowToUse: () => void;
  onOpenPromptLog: () => void;
  onCopyOutput: () => void;
  copied: boolean;
  hasOutput: boolean;
  onSelectPreset: (preset: SamplePreset) => void;
  onSelectDashboard: (view: DashboardViewMode) => void;
  onJumpToSection: (id: string, focusId?: string) => void;
  onApplyStrictPrivacy: () => void;
}

function PrivateAirStarLogo() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M18 3l3.4 8.6L30 8.2l-3.4 8.6L35 20l-8.4 3.2L30 31.8l-8.6-3.4L18 35l-3.4-6.6L6 31.8l3.4-8.6L1 20l8.4-3.2L6 8.2l8.6 3.4z"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18.5" r="3.2" fill="#4f86ff" />
    </svg>
  );
}

const UPPER_TABS: { id: UpperDrawerTab; label: string }[] = [
  { id: 'platform', label: 'Platform' },
  { id: 'dashboards', label: 'Dashboards' },
  { id: 'examples', label: 'Examples' },
  { id: 'security', label: 'Security' },
];

export function Header({
  telemetry,
  activeDrawer,
  onToggleDrawer,
  onOpenHowToUse,
  onOpenPromptLog,
  onCopyOutput,
  copied,
  hasOutput,
  onSelectPreset,
  onSelectDashboard,
  onJumpToSection,
  onApplyStrictPrivacy,
}: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleDrawer(null);
        setShowProofDetails(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        headerWrapRef.current &&
        !headerWrapRef.current.contains(e.target as Node)
      ) {
        onToggleDrawer(null);
        setShowProofDetails(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [onToggleDrawer]);

  const handleDrawerAction = (fn: () => void) => {
    onToggleDrawer(null);
    fn();
  };

  return (
    <div ref={headerWrapRef} className="sticky top-0 z-40">
      <header className="border-b border-white/10 bg-[#02040a]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
          {/* Left: Brand Logo */}
          <a href="#intro" className="flex items-center gap-2.5">
            <PrivateAirStarLogo />
            <span className="font-sg text-lg font-bold tracking-tight text-white">
              PrivateAir
            </span>
          </a>

          {/* Center: Upper Interactive Slide-Down Drawer Triggers */}
          <nav
            aria-label="Upper workspace menu"
            className="hidden items-center gap-6 lg:flex"
          >
            {UPPER_TABS.map((tab) => {
              const isOpen = activeDrawer === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => onToggleDrawer(isOpen ? null : tab.id)}
                  className={`inline-flex items-center gap-1 font-sg text-sm transition-colors ${
                    isOpen
                      ? 'text-[#6ea0ff]'
                      : 'text-[#b8c1d4] hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#6ea0ff]' : ''
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: 0B Status, Dark 'Guide' Button, Crisp White 'Copy Safe Text' CTA */}
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProofDetails((prev) => !prev)}
                className="ui-btn flex items-center gap-1.5 border border-white/15 bg-white/[0.04] px-3 py-1.5 font-jb text-xs text-emerald-400 hover:border-white/30"
                title="Inspect runtime zero-network guard telemetry"
              >
                <WifiOff className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  {telemetry.bytesSentExternally === 0
                    ? '0B Sent'
                    : `${telemetry.bytesSentExternally}B Sent`}
                </span>
              </button>

              {showProofDetails && (
                <div className="cobalt-panel absolute right-0 mt-2 w-80 bg-[#060a16]/95 p-4 font-jb text-xs shadow-2xl shadow-black">
                  <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                      <Lock className="h-3.5 w-3.5" />
                      ZERO-EGRESS GUARD
                    </span>
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-400">
                      {telemetry.active ? 'ARMED' : 'IDLE'}
                    </span>
                  </div>
                  <dl className="space-y-1.5 text-white">
                    <div className="flex justify-between">
                      <dt className="text-[#9aa2b4]">Blocked Probes:</dt>
                      <dd className="text-emerald-400">
                        {telemetry.externalRequestsBlockedOrAttempted}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9aa2b4]">Bytes Sent:</dt>
                      <dd className="text-emerald-400">
                        {telemetry.bytesSentExternally} B
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 flex items-start gap-1.5 rounded border border-white/10 bg-[#03060f] p-2.5 text-[11px] leading-relaxed text-[#9aa2b4]">
                    <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4f86ff]" />
                    <span>{telemetry.lastEvent}</span>
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenHowToUse}
              className="ui-btn hidden border border-white/15 bg-white/[0.06] px-4 py-1.5 font-sg text-xs font-medium text-white hover:bg-white/[0.12] sm:inline-flex"
            >
              Guide
            </button>

            <button
              type="button"
              disabled={!hasOutput}
              onClick={onCopyOutput}
              className="ui-btn hidden bg-white px-4 py-1.5 font-sg text-xs font-semibold text-[#040711] hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
            >
              {copied ? 'Copied!' : 'Copy Safe Text'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="ui-btn flex h-9 w-9 items-center justify-center border border-white/15 bg-white/[0.05] text-white lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Upper Slide-Down Interactive Drawer Panel */}
      {activeDrawer && (
        <div
          className="animate-drawer-down border-b border-[#4f86ff]/35 bg-[#050814]/95 shadow-2xl shadow-black/80 backdrop-blur-xl"
          role="region"
          aria-label="Upper quick-action panel"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-jb text-[11px] uppercase tracking-[0.2em] text-[#6ea0ff]">
                {activeDrawer === 'platform' && 'QUICK ACTIONS // PLATFORM'}
                {activeDrawer === 'dashboards' && 'SWITCH VIEW // DASHBOARDS'}
                {activeDrawer === 'examples' && 'LOAD REAL SAMPLES // EXAMPLES'}
                {activeDrawer === 'security' && 'PRIVACY & GUARD // SECURITY'}
              </span>
              <button
                type="button"
                onClick={() => onToggleDrawer(null)}
                className="ui-btn inline-flex items-center gap-1 border border-white/15 bg-white/[0.04] px-2.5 py-1 font-jb text-[11px] text-[#9aa2b4] hover:text-white"
              >
                <X className="h-3 w-3" />
                <span>Close</span>
              </button>
            </div>

            {activeDrawer === 'platform' && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() =>
                    handleDrawerAction(() =>
                      onJumpToSection('upload-section', 'raw-input-textarea'),
                    )
                  }
                  className="ui-btn flex items-start gap-3 border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                >
                  <Upload className="mt-0.5 h-5 w-5 shrink-0 text-[#4f86ff]" />
                  <div>
                    <div className="font-sg text-sm font-bold text-white">
                      Upload File or Paste Text
                    </div>
                    <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                      Jump to the dedicated dropzone (.txt, .log, .csv, .json)
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDrawerAction(() => onJumpToSection('controls-section'))
                  }
                  className="ui-btn flex items-start gap-3 border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                >
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4f86ff]" />
                  <div>
                    <div className="font-sg text-sm font-bold text-white">
                      Masking Style &amp; Export
                    </div>
                    <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                      Switch Hide Completely, Keep Last 4, or Fake Labels
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDrawerAction(onOpenHowToUse)}
                  className="ui-btn flex items-start gap-3 border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                >
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#4f86ff]" />
                  <div>
                    <div className="font-sg text-sm font-bold text-white">
                      30-Second Guide
                    </div>
                    <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                      Plain-English walkthrough &amp; masking mode guide
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDrawerAction(onOpenPromptLog)}
                  className="ui-btn flex items-start gap-3 border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                >
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#4f86ff]" />
                  <div>
                    <div className="font-sg text-sm font-bold text-white">
                      Build Prompt Log
                    </div>
                    <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                      Inspect architecture notes &amp; engineering decisions
                    </div>
                  </div>
                </button>
              </div>
            )}

            {activeDrawer === 'dashboards' && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    {
                      id: 'diff',
                      title: 'Text Diff',
                      desc: 'Synced Input ↔ Safe Output with span inspector',
                      icon: FileCode2,
                    },
                    {
                      id: 'graph',
                      title: 'Charts & Risk',
                      desc: 'Category bar chart & coverage donut mix',
                      icon: BarChart3,
                    },
                    {
                      id: 'table',
                      title: 'Audit / CSV Table',
                      desc: 'Structured entity audit rows & CSV cell viewer',
                      icon: Table2,
                    },
                    {
                      id: 'cards',
                      title: 'By Type',
                      desc: 'Grouped cards for cards, secrets, emails & PAN',
                      icon: LayoutGrid,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleDrawerAction(() => {
                          onSelectDashboard(item.id);
                          onJumpToSection('workbench');
                        })
                      }
                      className="ui-btn flex items-start gap-3 border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                    >
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#4f86ff]" />
                      <div>
                        <div className="font-sg text-sm font-bold text-white">
                          {item.title}
                        </div>
                        <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {activeDrawer === 'examples' && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      handleDrawerAction(() => {
                        onSelectPreset(preset);
                        onJumpToSection('workbench');
                      })
                    }
                    className="ui-btn flex flex-col justify-between border border-white/10 bg-white/[0.03] p-3.5 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-jb text-[10px] text-[#6ea0ff]">
                        {preset.format === 'csv' ? (
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                        ) : (
                          <FileText className="h-3.5 w-3.5" />
                        )}
                        <span className="truncate">{preset.filename}</span>
                      </div>
                      <div className="mt-1.5 font-sg text-xs font-bold text-white">
                        {preset.label.replace(/^\d+\.\s*/, '')}
                      </div>
                    </div>
                    <span className="mt-2 font-jb text-[10px] text-[#9aa2b4]">
                      Click to load →
                    </span>
                  </button>
                ))}
              </div>
            )}

            {activeDrawer === 'security' && (
              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() =>
                    handleDrawerAction(() => onJumpToSection('validators'))
                  }
                  className="ui-btn border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                >
                  <div className="font-sg text-sm font-bold text-white">
                    Zero-ML Checksum Engines
                  </div>
                  <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                    Luhn Mod-10, UIDAI Verhoeff &amp; PAN verification modules
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDrawerAction(() => onJumpToSection('airlock-lab'))
                  }
                  className="ui-btn border border-white/10 bg-white/[0.03] p-4 text-left hover:border-[#4f86ff]/60 hover:bg-[#2557ff]/10"
                >
                  <div className="font-sg text-sm font-bold text-white">
                    Runtime Zero-Network Guard
                  </div>
                  <div className="mt-1 font-jb text-[11px] text-[#9aa2b4]">
                    Test live fetch / XHR / sendBeacon blocking at 0B egress
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDrawerAction(() => {
                      onApplyStrictPrivacy();
                      onJumpToSection('workbench');
                    })
                  }
                  className="btn-cobalt p-4 text-left"
                >
                  <div className="font-sg text-sm font-bold text-white">
                    Enable Strict [REDACTED] Mode
                  </div>
                  <div className="mt-1 font-jb text-[11px] text-white/85">
                    Re-enable all filters &amp; mask with zero trailing hints
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="border-b border-white/15 bg-[#040711]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-2 font-sg text-sm">
            {[
              { id: 'upload-section', label: 'Upload & Samples' },
              { id: 'controls-section', label: 'Masking Controls' },
              { id: 'workbench', label: 'Dashboards' },
              { id: 'validators', label: 'Validators' },
              { id: 'airlock-lab', label: 'Zero-Network Guard' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onJumpToSection(item.id);
                }}
                className="ui-btn border border-white/10 bg-white/[0.03] px-4 py-2.5 text-left text-white hover:border-[#4f86ff]/50"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenHowToUse();
              }}
              className="ui-btn border border-white/15 bg-white/[0.06] px-4 py-2.5 text-left text-[#6ea0ff]"
            >
              30-Second Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
