import { useState } from 'react';
import {
  Activity,
  BookOpen,
  FileText,
  Lock,
  Menu,
  Moon,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  onOpenHowToUse: () => void;
  onOpenPromptLog: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

function AirlockLogo() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00f3ff]/35 bg-[#00f3ff]/10 shadow-[0_0_16px_rgba(0,243,255,0.18)] backdrop-blur-md">
      <svg
        viewBox="0 0 64 64"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path
          d="M32 4 54 12v18c0 14.5-9.4 25.4-22 30C19.4 55.4 10 44.5 10 30V12L32 4Z"
          fill="#050505"
          stroke="#00f3ff"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M25 30v-4.5a7 7 0 0 1 14 0V30"
          fill="none"
          stroke="#00ff9c"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <rect
          x="21"
          y="30"
          width="22"
          height="15"
          rx="3"
          fill="#00f3ff"
          fillOpacity="0.18"
          stroke="#00f3ff"
          strokeWidth="2.2"
        />
        <circle cx="32" cy="36" r="2.2" fill="#00ff9c" />
        <path
          d="M32 38v3.2"
          stroke="#00ff9c"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

const NAV_LINKS = [
  { href: '#workbench', label: 'Privacy Tool' },
  { href: '#validators', label: 'What It Finds' },
  { href: '#airlock-lab', label: 'Privacy Check' },
];

export function Header({
  telemetry,
  onOpenHowToUse,
  onOpenPromptLog,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-md transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#050505]/75' : 'bg-[#eef4fa]/85'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
        {/* Left: Shield-Lock Glass Logo & Wordmark */}
        <a href="#hero" className="flex items-center gap-3">
          <AirlockLogo />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-black tracking-tight text-[var(--text-primary)] sm:text-xl">
                AIRLOCK<span className="text-[var(--accent-cyan)]">_PII</span>
              </span>
              <span
                className={`hidden rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest sm:inline-flex ${
                  theme === 'dark'
                    ? 'border-[#00ff9c]/35 bg-[#00ff9c]/10 text-[#00ff9c]'
                    : 'border-[#0284c7]/35 bg-[#0284c7]/10 text-[#0284c7]'
                }`}
              >
                100% OFFLINE
              </span>
            </div>
            <p className="hidden text-[11px] font-light text-[var(--text-muted)] sm:block">
              Hide personal info safely in your browser
            </p>
          </div>
        </a>

        {/* Center: Uppercase Nav Links with #00f3ff Underline Hover */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] transition-colors duration-300 hover:text-[var(--text-primary)] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#00f3ff] after:transition-all after:duration-300 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenHowToUse}
            className="relative flex items-center gap-1.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-cyan)] transition-colors duration-300 hover:opacity-85 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#00f3ff] after:transition-all after:duration-300 hover:after:w-full"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>How to Use</span>
          </button>
          <button
            type="button"
            onClick={onOpenPromptLog}
            className="relative py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] transition-colors duration-300 hover:text-[var(--text-primary)] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#00f3ff] after:transition-all after:duration-300 hover:after:w-full"
          >
            Prompt Log
          </button>
        </nav>

        {/* Right: Theme Pill, Egress Proof Pill & Menu Pill */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="pill-btn flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-md hover:border-[#00f3ff]/50"
            title={
              theme === 'dark'
                ? 'Switch to Light Cyber Lab Mode'
                : 'Switch to Tech-Noir Dark Mode'
            }
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#0284c7]" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {/* Zero-Network Airlock Proof Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProofDetails((prev) => !prev)}
              className="pill-btn flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400 backdrop-blur-md hover:border-emerald-400/70"
              title="Click to inspect runtime Zero-Network Airlock proof"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <WifiOff className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono">
                {telemetry.bytesSentExternally === 0
                  ? '100% Private (0B Sent)'
                  : `${telemetry.bytesSentExternally}B Sent`}
              </span>
            </button>

            {showProofDetails && (
              <div className="glass-card absolute right-0 mt-3 w-80 rounded-3xl bg-[var(--bg-card-solid)]/95 p-4 text-xs shadow-2xl shadow-black/60">
                <div className="mb-2.5 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                    <Lock className="h-3.5 w-3.5" />
                    Zero-Network Airlock Proof
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                    {telemetry.active ? 'HOOKS ARMED' : 'OFFLINE'}
                  </span>
                </div>
                <dl className="space-y-1.5 text-[var(--text-primary)]">
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">Blocked Probes:</dt>
                    <dd className="font-mono text-emerald-400">
                      {telemetry.externalRequestsBlockedOrAttempted}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">Bytes Transmitted:</dt>
                    <dd className="font-mono text-emerald-400">
                      {telemetry.bytesSentExternally} B
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">Runtime Guards:</dt>
                    <dd className="font-mono text-[var(--text-primary)]">
                      fetch · XHR · sendBeacon
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 flex items-start gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-cyan)]" />
                  <span>{telemetry.lastEvent}</span>
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPromptLog}
            className="pill-btn hidden items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-md hover:border-[#00f3ff]/60 hover:text-[var(--accent-cyan)] lg:inline-flex"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            <span>Prompt Log</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="pill-btn inline-flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-md hover:border-[#00f3ff]/60 lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4 text-[var(--accent-cyan)]" />
            ) : (
              <Menu className="h-4 w-4 text-[var(--accent-cyan)]" />
            )}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile Glass Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-card-solid)]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenHowToUse();
              }}
              className="rounded-2xl border border-[#00f3ff]/35 bg-[#00f3ff]/10 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]"
            >
              How to Use (Guide)
            </button>
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)] hover:border-[#00f3ff]/50"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPromptLog();
              }}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-cyan)]"
            >
              <span>Prompt Log</span>
              <FileText className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
