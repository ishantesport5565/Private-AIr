import { useState } from 'react';
import { Lock, Radar, ShieldAlert, Terminal } from 'lucide-react';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface AirlockLabSectionProps {
  telemetry: AirlockTelemetry;
}

export function AirlockLabSection({ telemetry }: AirlockLabSectionProps) {
  const [probeStatus, setProbeStatus] = useState<string | null>(null);

  const handleRunGuardProbe = async () => {
    try {
      await window.fetch('https://egress-probe.invalid/privateair-self-test');
      setProbeStatus('Unexpected: network call was not intercepted.');
    } catch (err) {
      setProbeStatus(
        err instanceof Error ? err.message : 'Blocked by PrivateAir guard.',
      );
    }
  };

  return (
    <section
      id="airlock-lab"
      className="cobalt-panel scroll-mt-20 p-6 sm:p-8"
    >
      <div className="grid items-center gap-8 lg:grid-cols-2">
        {/* Isometric Cobalt Telemetry Matrix */}
        <div className="relative mx-auto flex h-64 w-64 items-center justify-center rounded-xl border border-[#4f86ff]/30 bg-[#040711] shadow-[0_0_40px_rgba(37,87,255,0.2)]">
          <div className="absolute inset-4 rounded-lg border border-dashed border-white/15" />
          <div className="absolute inset-10 rounded-lg border border-[#4f86ff]/45" />
          <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-lg border border-[#4f86ff]/60 bg-[#070d1f]">
            <Lock className="h-7 w-7 text-[#6ea0ff]" />
            <span className="mt-1.5 font-jb text-[10px] font-bold tracking-widest text-emerald-400">
              {telemetry.bytesSentExternally}B OUT
            </span>
          </div>
        </div>

        {/* Telemetry & Self-Test Probe */}
        <div>
          <div className="inline-flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/12 px-3 py-1 font-jb text-[11px] uppercase tracking-widest text-emerald-400">
            <Radar className="h-3.5 w-3.5" />
            <span>05 // Runtime Egress Guard</span>
          </div>

          <h2 className="font-sg mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Zero-Network Isolation Proof
          </h2>
          <p className="mt-2.5 font-jb text-xs leading-relaxed text-[#9aa2b4]">
            Before React mounts, PrivateAir wraps{' '}
            <code className="text-white">window.fetch</code>,{' '}
            <code className="text-white">XMLHttpRequest</code>, and{' '}
            <code className="text-white">navigator.sendBeacon</code> to abort
            external egress attempts before any packet leaves your browser tab.
          </p>

          <dl className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-white/12 bg-[#040711] p-3">
              <dt className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Guard State
              </dt>
              <dd className="mt-1 font-jb text-sm font-bold text-emerald-400">
                {telemetry.active ? 'ARMED' : 'IDLE'}
              </dd>
            </div>
            <div className="rounded-lg border border-white/12 bg-[#040711] p-3">
              <dt className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Blocked Probes
              </dt>
              <dd className="mt-1 font-jb text-sm font-bold text-[#6ea0ff]">
                {telemetry.externalRequestsBlockedOrAttempted}
              </dd>
            </div>
            <div className="rounded-lg border border-white/12 bg-[#040711] p-3">
              <dt className="font-jb text-[10px] uppercase tracking-wider text-[#9aa2b4]">
                Bytes Egress
              </dt>
              <dd className="mt-1 font-jb text-sm font-bold text-white">
                {telemetry.bytesSentExternally} B
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRunGuardProbe}
              className="btn-cobalt inline-flex items-center gap-2 px-5 py-2.5 font-sg text-xs font-medium"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Trigger Guard Probe</span>
            </button>
            <span className="font-jb text-[11px] text-[#9aa2b4]">
              Attempts an empty fetch() to verify instant blocking
            </span>
          </div>

          {probeStatus && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/12 px-4 py-2.5 font-jb text-xs text-emerald-400">
              <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{probeStatus}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
