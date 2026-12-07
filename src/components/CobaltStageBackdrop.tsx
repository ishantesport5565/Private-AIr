/**
 * Fixed Obsidian-to-Cobalt atmospheric backdrop matching the cybersecurity
 * hero stage with subtle bottom-right isometric grid geometry (zero purple).
 */
export function CobaltStageBackdrop() {
  return (
    <div className="cobalt-stage-bg" aria-hidden="true">
      <svg
        className="absolute bottom-0 right-0 h-[78vh] w-[75vw] opacity-25"
        viewBox="0 0 900 700"
        preserveAspectRatio="xMaxYMax slice"
      >
        <defs>
          <linearGradient id="iso-line" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9ec0ff" stopOpacity="0" />
            <stop offset="55%" stopColor="#9ec0ff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {/* Subtle isometric blueprint grid */}
        {[120, 240, 360, 480, 600, 720].map((offset) => (
          <line
            key={`a-${offset}`}
            x1={offset - 180}
            y1="700"
            x2={offset + 420}
            y2="160"
            stroke="url(#iso-line)"
            strokeWidth="1"
          />
        ))}
        {[180, 300, 420, 540, 660].map((offset) => (
          <line
            key={`b-${offset}`}
            x1={offset}
            y1="160"
            x2={offset + 560}
            y2="680"
            stroke="url(#iso-line)"
            strokeWidth="1"
          />
        ))}
      </svg>
    </div>
  );
}
