import { useState } from 'react';
import {
  Activity,
  BookOpen,
  Lock,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  onOpenHowToUse: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

/**
 * Custom PrivateAir emblem: stealth cyber shield housing an aerodynamic
 * delta air-wing vector, twin airflow streams, and an isolated lock core.
 */
function PrivateAirLogo() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00f3ff]/35 bg-[#00f3ff]/10 backdrop-blur-md">
      <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
        <path
          d="M32 5 54 14.5V31.5C54 45.2 44.5 55.2 32 59C19.5 55.2 10 45.2 10 31.5V14.5L32 5Z"
          fill="#050505"
          stroke="#00f3ff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 21h9M15 44h11"
          stroke="#00ff9c"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.78"
        />
        <path
          d="M17 34 46 18 35 46 29.5 34.5 Z"
          fill="#00f3ff"
          fillOpacity="0.2"
          stroke="#00f3ff"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M29.5 34.5 46 18"
          stroke="#00ff9c"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle
          cx="32"
          cy="31.5"
          r="4.2"
          fill="#050505"
          stroke="#00ff9c"
          strokeWidth="2.2"
        />
        <circle cx="32" cy="31.5" r="1.5" fill="#00ff9c" />
      </svg>
    </div>
  );
}

export function Header({
  telemetry,
  onOpenHowToUse,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-md transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#050505]/80' : 'bg-[#eef4fa]/88'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <PrivateAirLogo />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-black tracking-tight text-[var(--text-primary)]">
                Private<span className="text-[var(--accent-cyan)]">Air</span>
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                  theme === 'dark'
                    ? 'border-[#00ff9c]/35 bg-[#00ff9c]/10 text-[#00ff9c]'
                    : 'border-[#0284c7]/35 bg-[#0284c7]/10 text-[#0284c7]'
                }`}
              >
                {theme === 'dark' ? 'SOC_CONSOLE' : 'CYBER_LAB'}
              </span>
            </div>
            <p className="hidden text-[11px] text-[var(--text-muted)] sm:block">
              Hide private details 100% offline inside your browser
            </p>
          </div>
        </div>

        {/* Minimal Action Pills */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="pill-btn flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#00f3ff]/50"
            title={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#0284c7]" />
                <span>Dark</span>
              </>
            )}
          </button>

          {/* Zero-Network PrivateAir Proof Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProofDetails((prev) => !prev)}
              className="pill-btn flex items-center gap-1.5 border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500 hover:border-emerald-400/70"
              title="Click to inspect runtime Zero-Network proof"
            >
              <WifiOff className="h-3.5 w-3.5 text-emerald-500" />
              <span className="font-mono">
                {telemetry.bytesSentExternally === 0
                  ? '0B Sent'
                  : `${telemetry.bytesSentExternally}B Sent`}
              </span>
            </button>

            {showProofDetails && (
              <div className="glass-card absolute right-0 mt-2.5 w-72 rounded-2xl bg-[var(--bg-card-solid)]/95 p-3.5 text-xs shadow-2xl shadow-black/50">
                <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-500">
                    <Lock className="h-3.5 w-3.5" />
                    Zero-Network Proof
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-500">
                    {telemetry.active ? 'ARMED' : 'OFFLINE'}
                  </span>
                </div>
                <dl className="space-y-1 text-[var(--text-primary)]">
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">Blocked Probes:</dt>
                    <dd className="font-mono text-emerald-500">
                      {telemetry.externalRequestsBlockedOrAttempted}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">Bytes Sent:</dt>
                    <dd className="font-mono text-emerald-500">
                      {telemetry.bytesSentExternally} B
                    </dd>
                  </div>
                </dl>
                <p className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-2 text-[11px] text-[var(--text-muted)]">
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-cyan)]" />
                  <span>{telemetry.lastEvent}</span>
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenHowToUse}
            className="pill-btn flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#00f3ff]/50 hover:text-[var(--accent-cyan)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            <span>Help</span>
          </button>
        </div>
      </div>
    </header>
  );
}
