import { useState } from 'react';
import {
  Activity,
  FileText,
  Lock,
  WifiOff,
} from 'lucide-react';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  onOpenPromptLog: () => void;
}

function AirlockLogo() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-10 w-10 shrink-0 drop-shadow-[0_0_10px_rgba(0,229,255,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="airlock-ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      {/* Outer octagonal airlock frame */}
      <polygon
        points="32,4 54,16 54,48 32,60 10,48 10,16"
        fill="#05080F"
        stroke="url(#airlock-ring)"
        strokeWidth="2.5"
      />
      {/* Inner airlock chamber ring */}
      <circle
        cx="32"
        cy="32"
        r="17"
        fill="none"
        stroke="#1E293B"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      {/* Padlock shackle */}
      <path
        d="M25 29v-4.5a7 7 0 0 1 14 0V29"
        fill="none"
        stroke="#00E5FF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Padlock body */}
      <rect
        x="21"
        y="29"
        width="22"
        height="15"
        rx="3.5"
        fill="#00E5FF"
        fillOpacity="0.16"
        stroke="#00E5FF"
        strokeWidth="2"
      />
      {/* Keyhole */}
      <circle cx="32" cy="35.5" r="2.2" fill="#00E5FF" />
      <path
        d="M32 37.5v3"
        stroke="#00E5FF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Header({ telemetry, onOpenPromptLog }: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#1E293B] bg-[#090D16]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <AirlockLogo />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[#E2E8F0] sm:text-xl">
                Airlock
                <span className="bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] bg-clip-text text-transparent">
                  PII
                </span>
              </h1>
              <span className="rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#00E5FF]">
                v1.0 Local Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              100% Client-Side Browser PII Detection, Checksum Validation &amp; Redaction
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Zero-Network Airlock Proof Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProofDetails((prev) => !prev)}
              className="group flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-[#05080F] px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/70"
              title="Click to inspect runtime Zero-Network Airlock proof"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <WifiOff className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono">
                AIRLOCK: {telemetry.bytesSentExternally} bytes sent externally
              </span>
            </button>

            {showProofDetails && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#1E293B] bg-[#05080F]/95 p-3.5 text-xs shadow-2xl shadow-black/70 backdrop-blur-md">
                <div className="mb-2 flex items-center justify-between border-b border-[#1E293B] pb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
                    <Lock className="h-3.5 w-3.5" />
                    Zero-Network Airlock Proof
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    {telemetry.active ? 'HOOKS ARMED' : 'OFFLINE'}
                  </span>
                </div>
                <dl className="space-y-1.5 text-[#E2E8F0]">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">External Requests:</dt>
                    <dd className="font-mono text-emerald-300">
                      {telemetry.externalRequestsBlockedOrAttempted}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Bytes Transmitted:</dt>
                    <dd className="font-mono text-emerald-300">
                      {telemetry.bytesSentExternally} B
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Runtime Guards:</dt>
                    <dd className="font-mono text-[#E2E8F0]">
                      fetch · XHR · sendBeacon
                    </dd>
                  </div>
                </dl>
                <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-[#1E293B] bg-[#090D16] p-2 text-[11px] leading-relaxed text-slate-400">
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                  <span>{telemetry.lastEvent}</span>
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPromptLog}
            className="flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#05080F] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
          >
            <FileText className="h-3.5 w-3.5 text-[#00E5FF]" />
            Prompt Log
          </button>
        </div>
      </div>
    </header>
  );
}
