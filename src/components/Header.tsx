import { useState } from 'react';
import {
  Activity,
  FileText,
  Lock,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  onOpenPromptLog: () => void;
}

export function Header({ telemetry, onOpenPromptLog }: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/20 to-emerald-500/10 shadow-lg shadow-cyan-500/10">
            <ShieldCheck className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                Airlock<span className="text-cyan-400">PII</span>
              </h1>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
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
              className="group flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/60 hover:bg-emerald-500/15"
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
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-emerald-500/30 bg-slate-900/95 p-3.5 text-xs shadow-2xl shadow-black/60 backdrop-blur-md">
                <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
                    <Lock className="h-3.5 w-3.5" />
                    Zero-Network Airlock Proof
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    {telemetry.active ? 'HOOKS ARMED' : 'OFFLINE'}
                  </span>
                </div>
                <dl className="space-y-1.5 text-slate-300">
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
                    <dd className="font-mono text-slate-200">
                      fetch · XHR · sendBeacon
                    </dd>
                  </div>
                </dl>
                <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-slate-950/80 p-2 text-[11px] leading-relaxed text-slate-400">
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span>{telemetry.lastEvent}</span>
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPromptLog}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:bg-slate-800 hover:text-cyan-200"
          >
            <FileText className="h-3.5 w-3.5 text-cyan-400" />
            Prompt Log
          </button>
        </div>
      </div>
    </header>
  );
}
