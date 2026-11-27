interface StatusPulseBadgeProps {
  label?: string;
}

export function StatusPulseBadge({
  label = 'ZERO-EGRESS PROTOCOL · V1.0 LOCAL ENGINE',
}: StatusPulseBadgeProps) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-[#00f3ff]/30 bg-[#00f3ff]/10 px-4 py-1.5 backdrop-blur-md">
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00f3ff] opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00f3ff]" />
      </span>
      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
        {label}
      </span>
    </div>
  );
}
