import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

export type CyberButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'safe'
  | 'danger';

export type CyberButtonSize = 'sm' | 'md' | 'lg';

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

export interface CyberButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: CyberButtonVariant;
  size?: CyberButtonSize;
  magnetic?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  shakeOnClick?: boolean;
  children: ReactNode;
}

const SIZE_CLASSES: Record<CyberButtonSize, string> = {
  sm: 'min-h-[36px] px-4 py-1.5 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-[15px]',
};

const VARIANT_CLASSES: Record<CyberButtonVariant, string> = {
  primary:
    'cyber-btn-primary bg-[#ff2d2d] text-white border border-[#ff5252]/70 shadow-[0_0_20px_rgba(255,45,45,0.34)] hover:bg-[#ff3b3b] hover:shadow-[0_0_30px_rgba(255,45,45,0.58),0_8px_20px_rgba(0,0,0,0.6)]',
  secondary:
    'bg-[#0a0a0e]/90 text-white border border-white/18 hover:border-[#ff2d2d]/70',
  ghost:
    'bg-black/45 text-[#e4e4e7] border border-white/12 hover:border-white/35 hover:text-white',
  safe:
    'bg-[#051812]/90 text-[#00e5a0] border border-[#00e5a0]/55 shadow-[0_0_18px_rgba(0,229,160,0.2)] hover:text-white hover:border-[#00e5a0] hover:shadow-[0_0_26px_rgba(0,229,160,0.42)]',
  danger:
    'cyber-hazard bg-[#180709]/95 text-white border border-[#ff2d2d]/80 shadow-[0_0_20px_rgba(255,45,45,0.28)] hover:bg-[#2a0a0d] hover:shadow-[0_0_28px_rgba(255,45,45,0.5)]',
};

export const CyberButton = forwardRef<HTMLButtonElement, CyberButtonProps>(
  function CyberButton(
    {
      variant = 'secondary',
      size = 'md',
      magnetic,
      leftIcon,
      rightIcon,
      shakeOnClick = false,
      className = '',
      children,
      disabled,
      onClick,
      onMouseMove,
      onMouseLeave,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const internalRef = useRef<HTMLButtonElement | null>(null);
    const timersRef = useRef<number[]>([]);
    const [ripples, setRipples] = useState<RippleItem[]>([]);
    const [shaking, setShaking] = useState(false);

    useEffect(() => {
      return () => {
        timersRef.current.forEach((t) => window.clearTimeout(t));
        timersRef.current = [];
      };
    }, []);

    const setMergedRef = (node: HTMLButtonElement | null) => {
      internalRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    const isMagnetic =
      magnetic ?? (variant === 'primary' || variant === 'danger');

    const handlePointerMove = (e: MouseEvent<HTMLButtonElement>) => {
      onMouseMove?.(e);
      if (disabled || !isMagnetic) return;
      const el = internalRef.current;
      if (!el) return;
      if (
        typeof window !== 'undefined' &&
        (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
          !window.matchMedia('(hover: hover) and (pointer: fine)').matches)
      ) {
        return;
      }
      const rect = el.getBoundingClientRect();
      const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 8;
      const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 8;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };

    const handlePointerLeave = (e: MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(e);
      if (internalRef.current) {
        internalRef.current.style.transform = '';
      }
    };

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;
      const el = internalRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
        const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
        const id = Date.now() + Math.random();
        setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
        const rippleTimer = window.setTimeout(() => {
          setRipples((prev) => prev.filter((item) => item.id !== id));
        }, 520);
        timersRef.current.push(rippleTimer);
      }

      if (shakeOnClick || variant === 'danger') {
        setShaking(true);
        const shakeTimer = window.setTimeout(() => setShaking(false), 340);
        timersRef.current.push(shakeTimer);
      }

      onClick?.(e);
    };

    const strokeColor =
      variant === 'safe'
        ? '#00e5a0'
        : variant === 'ghost'
          ? 'rgba(255,255,255,0.65)'
          : '#ff2d2d';

    return (
      <button
        ref={setMergedRef}
        type={type}
        disabled={disabled}
        onClick={handleClick}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        className={`cyber-btn font-display font-medium tracking-[-0.015em] ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${
          shaking ? 'animate-danger-shake' : ''
        } ${className}`}
        {...rest}
      >
        {/* Corner brackets */}
        <span className="cyber-bracket-tl" aria-hidden="true" />
        <span className="cyber-bracket-br" aria-hidden="true" />

        {/* Scanline sheen */}
        <span className="cyber-sheen" aria-hidden="true" />

        {/* Rising surface fill on secondary / safe */}
        {(variant === 'secondary' || variant === 'safe') && (
          <span
            aria-hidden="true"
            className={`cyber-rise-fill ${
              variant === 'safe'
                ? 'bg-[#00e5a0]/16'
                : 'bg-[#ff2d2d]/14'
            }`}
          />
        )}

        {/* Animated border draw trace on secondary / ghost / safe */}
        {(variant === 'secondary' || variant === 'ghost' || variant === 'safe') && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <rect
              x="1"
              y="1"
              width="calc(100% - 2px)"
              height="calc(100% - 2px)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.5"
              className="cyber-trace-rect"
            />
          </svg>
        )}

        {/* Click ripples */}
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="cyber-ripple"
            style={{ left: r.x, top: r.y }}
          />
        ))}

        {/* Content */}
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {leftIcon && <span className="shrink-0">{leftIcon}</span>}
          <span className="cyber-label">{children}</span>
          {rightIcon && (
            <span className="cyber-arrow shrink-0">{rightIcon}</span>
          )}
        </span>
      </button>
    );
  },
);
