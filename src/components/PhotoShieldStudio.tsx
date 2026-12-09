import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Download,
  Eraser,
  Image as ImageIcon,
  ShieldCheck,
  Stamp,
  Undo2,
  Upload,
} from 'lucide-react';
import { CyberButton } from './CyberButton';

type CensorStyle = 'black' | 'blur' | 'pixelate';

interface RedactBox {
  x: number;
  y: number;
  w: number;
  h: number;
  style: CensorStyle;
}

interface PhotoShieldStudioProps {
  externalFile: File | null;
  onClearExternalFile?: () => void;
}

const WATERMARK_PRESETS = [
  'FOR RENT / HOSTEL KYC ONLY',
  'FOR JOB APPLICATION ONLY',
  'FOR BANK VERIFICATION ONLY',
];

export function PhotoShieldStudio({
  externalFile,
  onClearExternalFile,
}: PhotoShieldStudioProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const [filename, setFilename] = useState<string>('');
  const [hasImage, setHasImage] = useState<boolean>(false);
  const [censorStyle, setCensorStyle] = useState<CensorStyle>('blur');
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [draftBox, setDraftBox] = useState<RedactBox | null>(null);
  const [watermarkEnabled, setWatermarkEnabled] = useState<boolean>(true);
  const [watermarkText, setWatermarkText] = useState<string>(
    WATERMARK_PRESETS[0],
  );
  const [downloaded, setDownloaded] = useState<boolean>(false);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);

  const loadImageFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const img = new window.Image();
      img.onload = () => {
        loadedImageRef.current = img;
        setFilename(file.name);
        setBoxes([]);
        setDraftBox(null);
        setHasImage(true);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  useEffect(() => {
    if (externalFile) {
      loadImageFile(externalFile);
    }
  }, [externalFile, loadImageFile]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxW = 960;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const allBoxes = draftBox ? [...boxes, draftBox] : boxes;
    for (const rawBox of allBoxes) {
      const bx = rawBox.w < 0 ? rawBox.x + rawBox.w : rawBox.x;
      const by = rawBox.h < 0 ? rawBox.y + rawBox.h : rawBox.y;
      const bw = Math.abs(rawBox.w);
      const bh = Math.abs(rawBox.h);
      if (bw < 4 || bh < 4) continue;

      if (rawBox.style === 'black') {
        ctx.fillStyle = '#050507';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#ff2d2d';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, bw, bh);
      } else if (rawBox.style === 'blur') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, by, bw, bh);
        ctx.clip();
        ctx.filter = 'blur(12px)';
        ctx.drawImage(img, 0, 0, w, h);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255, 45, 45, 0.7)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, bw, bh);
      } else {
        // Pixelate block mosaic
        const block = Math.max(8, Math.round(Math.min(bw, bh) / 5));
        const off = document.createElement('canvas');
        off.width = Math.max(1, Math.floor(bw / block));
        off.height = Math.max(1, Math.floor(bh / block));
        const octx = off.getContext('2d');
        if (octx) {
          octx.drawImage(canvas, bx, by, bw, bh, 0, 0, off.width, off.height);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(off, 0, 0, off.width, off.height, bx, by, bw, bh);
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(255, 45, 45, 0.7)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, bw, bh);
      }
    }

    // Diagonal anti-misuse purpose watermark
    if (watermarkEnabled && watermarkText.trim().length > 0) {
      const today = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const stamp = `${watermarkText.trim()} · ${today}`;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.42);
      const fontSize = Math.max(14, Math.round(w / 32));
      ctx.font = `700 ${fontSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 45, 45, 0.36)';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = 2;

      for (let y = -h; y <= h; y += fontSize * 4.5) {
        for (let x = -w; x <= w; x += fontSize * 16) {
          ctx.strokeText(stamp, x, y);
          ctx.fillText(stamp, x, y);
        }
      }
      ctx.restore();
    }
  }, [boxes, draftBox, watermarkEnabled, watermarkText]);

  useEffect(() => {
    if (hasImage) {
      drawCanvas();
    }
  }, [hasImage, drawCanvas]);

  const toCanvasCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!hasImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toCanvasCoords(e);
    dragOriginRef.current = pt;
    setDraftBox({ x: pt.x, y: pt.y, w: 0, h: 0, style: censorStyle });
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragOriginRef.current) return;
    const pt = toCanvasCoords(e);
    setDraftBox({
      x: dragOriginRef.current.x,
      y: dragOriginRef.current.y,
      w: pt.x - dragOriginRef.current.x,
      h: pt.y - dragOriginRef.current.y,
      style: censorStyle,
    });
  };

  const handlePointerUp = () => {
    if (draftBox && Math.abs(draftBox.w) >= 6 && Math.abs(draftBox.h) >= 6) {
      setBoxes((prev) => [...prev, draftBox]);
    }
    dragOriginRef.current = null;
    setDraftBox(null);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasImage) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const base = filename.replace(/\.(png|jpe?g|webp)$/i, '') || 'protected-id';
      const a = document.createElement('a');
      a.href = url;
      a.download = `${base}.safe-share.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 1800);
    }, 'image/png');
  };

  return (
    <div className="space-y-5 p-5">
      {/* Top Info + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#00e5a0]/30 bg-[#00e5a0]/8 px-4 py-3">
        <div className="flex items-center gap-2.5 text-sm text-[#e4e4e7]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#00e5a0]" />
          <span>
            <strong className="text-white">Offline Photo &amp; ID Shield:</strong>{' '}
            Drag over Aadhaar/PAN/phone details to blur or black-out, stamp an
            anti-scam watermark, and automatically strip hidden GPS metadata.
          </span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#00e5a0]">
          EXIF / GPS Auto-Stripped · 0B Uploaded
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        className="hidden"
        aria-label="Upload photo or ID screenshot"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) loadImageFile(f);
          e.target.value = '';
        }}
      />

      {!hasImage ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f && f.type.startsWith('image/')) loadImageFile(f);
          }}
          className="flex min-h-[280px] flex-col items-center justify-center border border-dashed border-white/20 bg-black/65 p-8 text-center"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#ff2d2d]/60 bg-[#ff2d2d]/15">
            <ImageIcon className="h-5 w-5 text-[#ff2d2d]" />
          </div>
          <h3 className="font-display text-lg font-bold text-white">
            Upload Any Photo or ID Card Screenshot (.png, .jpg)
          </h3>
          <p className="mt-2 max-w-md font-sans text-sm text-[#a1a1aa]">
            Ideal before sending PAN, Aadhaar, receipts, or college IDs on WhatsApp or
            email for rent, hostels, or job KYC.
          </p>
          <div className="mt-5">
            <CyberButton
              variant="primary"
              size="md"
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<Upload className="h-4 w-4" />}
            >
              Choose Photo from Device
            </CyberButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Canvas Editor */}
          <div className="flex flex-col border border-white/15 bg-black/80 p-3 lg:col-span-8">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9ca3af]">
              <span>
                Drag on the image to add <strong className="text-white">{censorStyle}</strong> boxes ({boxes.length} added)
              </span>
              <span className="text-white">{filename}</span>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#040406] p-2">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="max-h-[420px] w-auto max-w-full cursor-crosshair touch-none border border-white/10"
              />
            </div>
          </div>

          {/* Right Tools & Watermark */}
          <div className="flex flex-col gap-4 border border-white/15 bg-black/75 p-4 lg:col-span-4">
            <div>
              <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
                1. Drag Brush Style
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'blur', label: 'Blur' },
                    { id: 'pixelate', label: 'Pixelate' },
                    { id: 'black', label: 'Black Box' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCensorStyle(item.id)}
                    className={`border px-2.5 py-2 font-display text-xs font-semibold transition ${
                      censorStyle === item.id
                        ? 'border-[#ff2d2d] bg-[#ff2d2d]/20 text-white'
                        : 'border-white/15 bg-black text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-3">
              <label className="mb-2 flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-white">
                <input
                  type="checkbox"
                  checked={watermarkEnabled}
                  onChange={(e) => setWatermarkEnabled(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#ff2d2d]"
                />
                <Stamp className="h-3.5 w-3.5 text-[#ff2d2d]" />
                <span>2. Purpose Watermark</span>
              </label>

              {watermarkEnabled && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="e.g. SHARED FOR RENT ONLY"
                    className="w-full border border-white/15 bg-[#040406] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#ff2d2d]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {WATERMARK_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setWatermarkText(preset)}
                        className="border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-[#a1a1aa] hover:border-white/35 hover:text-white"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-auto space-y-2.5 border-t border-white/10 pt-4">
              <div className="grid grid-cols-2 gap-2">
                <CyberButton
                  variant="ghost"
                  size="sm"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes((prev) => prev.slice(0, -1))}
                  leftIcon={<Undo2 className="h-3.5 w-3.5" />}
                >
                  Undo Box
                </CyberButton>
                <CyberButton
                  variant="ghost"
                  size="sm"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes([])}
                  leftIcon={<Eraser className="h-3.5 w-3.5" />}
                >
                  Clear Boxes
                </CyberButton>
              </div>

              <CyberButton
                variant="safe"
                size="md"
                onClick={handleDownloadPng}
                leftIcon={<Download className="h-4 w-4" />}
                className="w-full"
              >
                {downloaded ? 'Saved Clean PNG!' : 'Download Protected PNG'}
              </CyberButton>

              <CyberButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setHasImage(false);
                  loadedImageRef.current = null;
                  setBoxes([]);
                  onClearExternalFile?.();
                  fileInputRef.current?.click();
                }}
                className="w-full"
              >
                Choose Another Photo
              </CyberButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
