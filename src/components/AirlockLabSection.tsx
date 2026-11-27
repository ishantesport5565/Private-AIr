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
      className="glass-card glass-card-40 scroll-mt-24 overflow-hidden p-7 sm:p-10"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2">
        {/* Animated Concentric Orbital Verification Visual */}
        <div className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
          {/* Outer dashed spinning ring */}
          <svg
            viewBox="0 0 320 320"
            className="animate-orbit-cw absolute inset-0 h-full w-full text-[#00f3ff]/35"
            aria-hidden="true"
          >
            <circle
              cx="160"
              cy="160"
              r="146"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray="8 10"
            />
            <circle cx="160" cy="14" r="4" fill="#00f3ff" />
            <circle cx="160" cy="306" r="3" fill="#ff00c1" />
          </svg>

          {/* Middle counter-rotating ring */}
          <svg
            viewBox="0 0 240 240"
            className="animate-orbit-ccw absolute h-56 w-56 text-[#00ff9c]/40 sm:h-60 sm:w-60"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r="108"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray="4 8"
            />
            <circle cx="12" cy="120" r="3.5" fill="#00ff9c" />
          </svg>

          {/* Static inner halo */}
          <div
            className="absolute h-36 w-36 rounded-full border border-[#00f3ff]/25 bg-[#00f3ff]/[0.05] shadow-[0_0_40px_rgba(0,243,255,0.18)]"
            aria-hidden="true"
          />

          {/* Pulsating central core box */}
          <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-3xl border border-[#00f3ff]/50 bg-[var(--bg-card-solid)] shadow-[0_0_30px_rgba(0,243,255,0.22)]">
            <Lock className="h-8 w-8 animate-pulse text-[#00f3ff]" />
            <span className="mt-1.5 font-mono text-[10px] font-bold tracking-widest text-[#00ff9c]">
              {telemetry.bytesSentExternally}B OUT
            </span>
          </div>
        </div>

        {/* Interactive Telemetry & Guard Self-Test */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            <Radar className="h-3.5 w-3.5" />
            <span>03 // Runtime Egress Lab</span>
          </div>

          <h2 className="font-display mt-4 text-3xl font-black tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Zero-Network Isolation Proof
          </h2>
          <p className="mt-3 text-sm font-light leading-relaxed text-[var(--text-muted)]">
            Before React mounts, PrivateAir monkey-patches{' '}
            <code className="text-[var(--accent-cyan)]">window.fetch</code>,{' '}
            <code className="text-[var(--accent-cyan)]">XMLHttpRequest</code>, and{' '}
            <code className="text-[var(--accent-cyan)]">navigator.sendBeacon</code>{' '}
            to abort external egress attempts before any packet leaves your tab.
          </p>

          <dl className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Guard State
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-emerald-400">
                {telemetry.active ? 'ARMED' : 'IDLE'}
              </dd>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Blocked Probes
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-[#ff00c1]">
                {telemetry.externalRequestsBlockedOrAttempted}
              </dd>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Bytes Egress
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-[var(--accent-cyan)]">
                {telemetry.bytesSentExternally} B
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRunGuardProbe}
              className="pill-btn inline-flex items-center gap-2 border border-[#00f3ff]/50 bg-[#00f3ff]/15 px-5 py-2.5 text-xs font-bold text-[var(--accent-cyan)] hover:bg-[#00f3ff]/25"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Trigger Guard Probe</span>
            </button>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Attempts an empty fetch() to verify instant client-side block
            </span>
          </div>

          {probeStatus && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-400">
              <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{probeStatus}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
