import { useState } from 'react';
import {
  Activity,
  FileText,
  Lock,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  onOpenPromptLog: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

function AirlockLogo() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-10 w-10 shrink-0 drop-shadow-[0_0_8px_rgba(0,229,255,0.28)]"
      aria-hidden="true"
    >
      {/* Cyber shield outer frame */}
      <path
        d="M32 4 54 12v18c0 14.5-9.4 25.4-22 30C19.4 55.4 10 44.5 10 30V12L32 4Z"
        fill="#04070D"
        stroke="#00E5FF"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner circuit nodes */}
      <path
        d="M17 18h6m18 0h6M32 10v4"
        stroke="#00FF9C"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Padlock shackle */}
      <path
        d="M25 30v-4.5a7 7 0 0 1 14 0V30"
        fill="none"
        stroke="#00FF9C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Padlock body */}
      <rect
        x="21"
        y="30"
        width="22"
        height="15"
        rx="3"
        fill="#00E5FF"
        fillOpacity="0.16"
        stroke="#00E5FF"
        strokeWidth="2"
      />
      {/* Binary 01 keyhole detail */}
      <circle cx="32" cy="36" r="2.1" fill="#00FF9C" />
      <path
        d="M32 38v3.2"
        stroke="#00FF9C"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Header({
  telemetry,
  onOpenPromptLog,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <AirlockLogo />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-mono text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                AIRLOCK<span className="text-[#00E5FF]">_PII</span>
              </h1>
              <span className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                LOCAL_NODE
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Zero-Network Browser PII Sanitization &amp; Checksum Engine
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[#00E5FF]/60"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Cyber Mode'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>Dark</span>
              </>
            )}
          </button>

          {/* Zero-Network Airlock Proof Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProofDetails((prev) => !prev)}
              className="group flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-[var(--bg-terminal)] px-3 py-1.5 text-xs font-medium text-emerald-400 transition hover:border-emerald-400/70"
              title="Click to inspect runtime Zero-Network Airlock proof"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <WifiOff className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono">
                AIRLOCK: {telemetry.bytesSentExternally}B egress
              </span>
            </button>

            {showProofDetails && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 text-xs shadow-2xl shadow-black/50">
                <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                    <Lock className="h-3.5 w-3.5" />
                    Zero-Network Airlock Proof
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                    {telemetry.active ? 'HOOKS ARMED' : 'OFFLINE'}
                  </span>
                </div>
                <dl className="space-y-1.5 text-[var(--text-primary)]">
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">External Requests:</dt>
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
                <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                  <span>{telemetry.lastEvent}</span>
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPromptLog}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[#00E5FF]/60 hover:text-[#00E5FF]"
          >
            <FileText className="h-3.5 w-3.5 text-[#00E5FF]" />
            Prompt Log
          </button>
        </div>
      </div>
    </header>
  );
}
