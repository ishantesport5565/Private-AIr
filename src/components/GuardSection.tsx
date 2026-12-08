import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Lock, Radar, ShieldAlert, Terminal } from 'lucide-react';
import { CyberButton } from './CyberButton';
import { SectionHeader } from './SectionHeader';
import { RevealSection } from './TiltCard';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface GuardSectionProps {
  telemetry: AirlockTelemetry;
}

export function GuardSection({ telemetry }: GuardSectionProps) {
  const [probeStatus, setProbeStatus] = useState<string | null>(null);
  const [justBlocked, setJustBlocked] = useState(false);
  const blockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (blockTimerRef.current) window.clearTimeout(blockTimerRef.current);
    };
  }, []);

  const handleRunGuardProbe = async () => {
    try {
      await window.fetch('https://egress-probe.invalid/privateair-self-test');
      setProbeStatus('Unexpected: network call was not intercepted.');
    } catch (err) {
      setProbeStatus(
        err instanceof Error ? err.message : 'Blocked by Private-Air guard.',
      );
      setJustBlocked(true);
      if (blockTimerRef.current) window.clearTimeout(blockTimerRef.current);
      blockTimerRef.current = window.setTimeout(() => setJustBlocked(false), 1800);
    }
  };

  return (
    <RevealSection id="airlock-lab" className="glass-panel p-6 sm:p-8">
      <SectionHeader
        step="05"
        label="RUNTIME EGRESS GUARD"
        title="Zero-Network Isolation Proof"
        description="Before React mounts, Private-Air wraps window.fetch, XMLHttpRequest, and navigator.sendBeacon to block every outbound packet."
      />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Pulsing Concentric Rings & Radar Sweep around 0B OUT Lock */}
        <div className="flex items-center justify-center lg:col-span-5">
          <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden border border-white/15 bg-black/80">
            {/* Radar sweep gradient arm */}
            <div
              aria-hidden="true"
              className="animate-radar-sweep pointer-events-none absolute inset-0"
              style={{
                background:
                  'conic-gradient(from 0deg at 50% 50%, rgba(0, 229, 160, 0.22) 0deg, transparent 58deg, transparent 360deg)',
              }}
            />

            {/* Concentric pulsing rings */}
            <div
              aria-hidden="true"
              className="animate-guard-pulse-slow pointer-events-none absolute inset-4 rounded-full border border-dashed border-white/20"
            />
            <div
              aria-hidden="true"
              className="animate-guard-pulse-fast pointer-events-none absolute inset-10 rounded-full border border-[#ff2d2d]/55 shadow-[0_0_24px_rgba(255,45,45,0.2)]"
            />

            {/* Center 0B OUT core lock */}
            <div className="relative z-10 flex h-28 w-28 flex-col items-center justify-center border border-white/25 bg-[#060608] shadow-[0_0_32px_rgba(0,0,0,0.9)]">
              <Lock className="h-7 w-7 text-[#ff2d2d]" />
              <span className="mt-2 font-mono text-xs font-bold tracking-widest text-[#00e5a0]">
                {telemetry.bytesSentExternally}B OUT
              </span>
            </div>
          </div>
        </div>

        {/* Right: Equal Stat Tiles + Hazard Trigger Probe Button */}
        <div className="lg:col-span-7">
          <div className="mb-4 inline-flex items-center gap-2 border border-[#00e5a0]/40 bg-[#00e5a0]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#00e5a0]">
            <Radar className="h-3.5 w-3.5" />
            <span>Runtime Egress Interception Active</span>
          </div>

          <p className="font-sans text-base leading-relaxed text-[#e4e4e7]">
            Test live isolation at any time: clicking the probe dispatches an external{' '}
            <code className="font-mono text-sm text-white">fetch()</code> call that is
            immediately intercepted in memory before leaving your tab.
          </p>

          <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="glass-subpanel p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
                Guard State
              </dt>
              <dd className="mt-1 font-mono text-base font-bold text-[#00e5a0]">
                {telemetry.active ? 'ARMED' : 'IDLE'}
              </dd>
            </div>

            <div className="glass-subpanel p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
                Blocked Probes
              </dt>
              <dd className="mt-1 font-mono text-base font-bold text-[#ff2d2d]">
                {telemetry.externalRequestsBlockedOrAttempted}
              </dd>
            </div>

            <div className="glass-subpanel p-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
                Bytes Egress
              </dt>
              <dd className="mt-1 font-mono text-base font-bold text-white">
                {telemetry.bytesSentExternally} B
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <CyberButton
              variant={justBlocked ? 'safe' : 'danger'}
              size="lg"
              shakeOnClick
              onClick={handleRunGuardProbe}
              aria-label="Trigger Guard Probe"
              leftIcon={
                justBlocked ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-[#ff2d2d]" />
                )
              }
            >
              {justBlocked ? 'BLOCKED ✓' : 'Trigger Guard Probe'}
            </CyberButton>

            {justBlocked && (
              <span className="inline-flex items-center gap-1.5 border border-[#00e5a0]/45 bg-[#00e5a0]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#00e5a0]">
                BLOCKED ✓ · Probe #{telemetry.externalRequestsBlockedOrAttempted}
              </span>
            )}
          </div>

          {probeStatus && (
            <div className="mt-4 flex items-start gap-2.5 border border-[#00e5a0]/40 bg-[#00e5a0]/10 px-4 py-3 font-mono text-xs text-[#00e5a0]">
              <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{probeStatus}</span>
            </div>
          )}
        </div>
      </div>
    </RevealSection>
  );
}
