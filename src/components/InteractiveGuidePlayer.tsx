import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Languages,
  Music,
  Pause,
  Play,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CyberButton } from './CyberButton';

type GuideLang = 'en' | 'hi';

interface WalkthroughScene {
  id: string;
  tag: string;
  sectionHintEn: string;
  sectionHintHi: string;
  titleEn: string;
  titleHi: string;
  durationMs: number;
  linesEn: string[];
  linesHi: string[];
  visualType: 'security' | 'detection' | 'ai-roundtrip' | 'photo' | 'comparison';
}

const SCENES: WalkthroughScene[] = [
  {
    id: 'security',
    tag: '01 // UPLOAD & PASTE',
    sectionHintEn: 'Section 01 · Drop a file or paste text',
    sectionHintHi: 'सेक्शन 01 · फ़ाइल डालें या टेक्स्ट पेस्ट करें',
    titleEn: 'Step 1: Drop Your File or Paste Text Here',
    titleHi: 'पहला कदम: यहाँ अपनी फ़ाइल डालें या टेक्स्ट पेस्ट करें',
    durationMs: 11000,
    linesEn: [
      'Hey! Let me show you how easy Private-Air is to use.',
      'Scroll to Section 01 Upload, and just drop any text file, CSV, or paste your message right into the box.',
      'Everything runs inside your own browser tab, so not a single byte ever leaves your device.',
    ],
    linesHi: [
      'नमस्ते! आइए देखते हैं Private-Air को इस्तेमाल करना कितना आसान है।',
      'बस सेक्शन 01 Upload पर जाएं, और अपनी कोई भी फ़ाइल डालें या टेक्स्ट बॉक्स में पेस्ट कर दें।',
      'यह सब आपके ही ब्राउज़र में चलता है, तो आपका एक भी अक्षर बाहर किसी सर्वर पर नहीं जाता।',
    ],
    visualType: 'security',
  },
  {
    id: 'detection',
    tag: '02 // MASKING CONTROLS',
    sectionHintEn: 'Section 02 · Pick how you want info hidden',
    sectionHintHi: 'सेक्शन 02 · चुनें कि जानकारी कैसे छुपानी है',
    titleEn: 'Step 2: Pick a Masking Style in One Click',
    titleHi: 'दूसरा कदम: एक क्लिक में छुपाने का तरीका चुनें',
    durationMs: 11500,
    linesEn: [
      'Next, move to Section 02 Controls and pick how you want your details hidden — Full Redact, Partial Mask, or Fake Labels.',
      'Private-Air automatically catches PAN, Aadhaar, cards, UPI IDs, and bank IFSC codes.',
      'And because it verifies real math checksums, your normal order numbers stay completely untouched!',
    ],
    linesHi: [
      'अब सेक्शन 02 Controls में जाकर चुनें कि डेटा कैसे छुपाना है — Full Redact, Partial Mask, या Fake Labels।',
      'Private-Air अपने-आप आपका पैन, आधार, कार्ड, यूपीआई और बैंक IFSC पकड़ लेता है।',
      'और असली गणित की जांच की वजह से आपके सामान्य ऑर्डर नंबर बिल्कुल सही सलामत रहते हैं!',
    ],
    visualType: 'detection',
  },
  {
    id: 'ai-roundtrip',
    tag: '03 // SAFE AI ROUND-TRIP',
    sectionHintEn: 'Section 03 · Copy safe text & restore AI replies',
    sectionHintHi: 'सेक्शन 03 · सुरक्षित टेक्स्ट कॉपी करें और जवाब वापस पाएं',
    titleEn: 'Step 3: Use ChatGPT or Gemini Without Leaking Data',
    titleHi: 'तीसरा कदम: बिना डेटा लीक किए ChatGPT या Gemini चलाएं',
    durationMs: 12000,
    linesEn: [
      'Want to ask ChatGPT or Gemini for help without sharing your real name or PAN?',
      'Select Fake Labels, hit Copy Safe Text in Section 03, and paste that safe version into any AI chat.',
      'When the AI replies, paste the answer back into AI Rehydrator and click Restore — your real details come back locally!',
    ],
    linesHi: [
      'क्या आप अपना असली नाम या पैन बताए बिना ChatGPT या Gemini से मदद लेना चाहते हैं?',
      'बस Fake Labels चुनें, सेक्शन 03 से Copy Safe Text दबाएं, और उस सुरक्षित टेक्स्ट को AI में पेस्ट कर दें।',
      'फिर AI का जवाब वापस AI Rehydrator में डालें और Restore दबाएं — आपके असली विवरण यहीं वापस आ जाएंगे!',
    ],
    visualType: 'ai-roundtrip',
  },
  {
    id: 'photo',
    tag: '04 // PHOTO & ID SHIELD',
    sectionHintEn: 'Hero / Section 01 · Blur ID cards & add watermark',
    sectionHintHi: 'हीरो / सेक्शन 01 · आईडी कार्ड धुंधला करें और वॉटरमार्क लगाएं',
    titleEn: 'Step 4: Blur ID Photos & Stamp a Watermark',
    titleHi: 'चौथा कदम: आईडी फ़ोटो धुंधली करें और वॉटरमार्क लगाएं',
    durationMs: 11500,
    linesEn: [
      'Need to send an Aadhaar or PAN photo for rent, hostel, or verification?',
      'Click Protect Photo or ID at the top, drag your mouse to blur sensitive numbers, and type a watermark like For Rent KYC Only.',
      'When you click Save Safe PNG, hidden GPS location tags are wiped automatically!',
    ],
    linesHi: [
      'किराए, हॉस्टल या वेरिफिकेशन के लिए आधार या पैन की फ़ोटो भेजनी है?',
      'ऊपर Protect Photo या ID पर क्लिक करें, माउस से ज़रूरी नंबर धुंधले करें, और उस पर अपना वॉटरमार्क लिख दें।',
      'जैसे ही आप Save Safe PNG दबाएंगे, फ़ोटो की छिपी हुई GPS लोकेशन भी अपने-आप हट जाएगी!',
    ],
    visualType: 'photo',
  },
  {
    id: 'comparison',
    tag: '05 // GUARD & EXPORT',
    sectionHintEn: 'Section 05 · Test zero-upload guard & download',
    sectionHintHi: 'सेक्शन 05 · ज़ीरो-अपलोड गार्ड जांचें और डाउनलोड करें',
    titleEn: 'Step 5: Verify Zero-Upload & Save Safely',
    titleHi: 'पांचवां कदम: सुरक्षा की जांच करें और सुरक्षित फ़ाइल सेव करें',
    durationMs: 11000,
    linesEn: [
      'Finally, scroll down to Section 05 Guard and click Trigger Guard Probe to test our network blocker live.',
      'You will see every external request get blocked on the spot, keeping outbound traffic at zero bytes.',
      'Now go ahead — click Save Safe .txt or Copy Safe Text and try it yourself!',
    ],
    linesHi: [
      'आख़िर में सेक्शन 05 Guard पर जाएं और Trigger Guard Probe दबाकर खुद जांच लें कि कोई डेटा बाहर नहीं जा रहा।',
      'आप देखेंगे कि हर बाहरी रिक्वेस्ट तुरंत ब्लॉक हो जाती है और बाहर जाने वाला डेटा ज़ीरो रहता है।',
      'तो चलिए, अब Save Safe .txt या Copy Safe Text दबाएं और खुद आज़माकर देखें!',
    ],
    visualType: 'comparison',
  },
];

const EN_VOICE_PRIORITY = [
  'natural',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'guy',
  'samantha',
  'ava',
  'allison',
  'google us english',
  'google uk english',
  'ravi',
  'heera',
  'zira',
];

const HI_VOICE_PRIORITY = [
  'natural',
  'swara',
  'madhur',
  'google हिन्दी',
  'hindi',
  'kalpana',
  'hemant',
  'lekha',
];

function scoreVoiceForLang(voice: SpeechSynthesisVoice, targetLang: GuideLang): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  const isTarget =
    targetLang === 'hi' ? lang.startsWith('hi') : lang.startsWith('en');
  let score = isTarget ? 120 : 0;

  const priorityList = targetLang === 'hi' ? HI_VOICE_PRIORITY : EN_VOICE_PRIORITY;
  for (let i = 0; i < priorityList.length; i += 1) {
    if (name.includes(priorityList[i])) {
      score += 100 - i * 5;
      break;
    }
  }
  if (name.includes('online') || name.includes('neural')) {
    score += 35;
  }
  return score;
}

function pickBestVoiceForLang(
  voices: SpeechSynthesisVoice[],
  targetLang: GuideLang,
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const ranked = [...voices].sort(
    (a, b) => scoreVoiceForLang(b, targetLang) - scoreVoiceForLang(a, targetLang),
  );
  return ranked[0] ?? null;
}

/**
 * Warm, low-volume felt-piano style chord progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
 * with soft lowpass filtering, keeping total gain gentle (~0.04).
 */
function startAmbientMusic(audioCtx: AudioContext): () => void {
  let stopped = false;

  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + 1.0);

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(540, audioCtx.currentTime);
  filter.Q.setValueAtTime(0.7, audioCtx.currentTime);

  filter.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  const chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ];

  let step = 0;
  const activeOscs = new Set<OscillatorNode>();

  const playChordStep = () => {
    if (stopped || audioCtx.state === 'closed') return;
    const now = audioCtx.currentTime;
    const chord = chords[step % chords.length];
    step += 1;

    chord.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3, now);

      const startOffset = idx * 0.08;
      noteGain.gain.setValueAtTime(0.0001, now + startOffset);
      noteGain.gain.exponentialRampToValueAtTime(
        0.22 / chord.length,
        now + startOffset + 0.45,
      );
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

      osc.connect(noteGain);
      noteGain.connect(filter);

      activeOscs.add(osc);
      osc.onended = () => activeOscs.delete(osc);
      osc.start(now + startOffset);
      osc.stop(now + 3.6);
    });
  };

  playChordStep();
  const intervalId = window.setInterval(playChordStep, 3500);

  return () => {
    stopped = true;
    window.clearInterval(intervalId);
    try {
      masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.18);
      window.setTimeout(() => {
        activeOscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        activeOscs.clear();
      }, 240);
    } catch {
      // ignore closed context
    }
  };
}

/**
 * Live 60fps HTML5 Canvas UI Walkthrough Video Renderer.
 * Draws an animated cursor, clicks, typing, masking toggles, AI round-trip,
 * photo blur/watermark, and guard probe animations for the active scene.
 */
function WalkthroughVideoCanvas({
  visualType,
  playing,
  activeLineIdx,
}: {
  visualType: WalkthroughScene['visualType'];
  playing: boolean;
  activeLineIdx: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const drawCursor = (c: CanvasRenderingContext2D, x: number, y: number, clicking: boolean) => {
      c.save();
      if (clicking) {
        c.beginPath();
        c.arc(x, y, 14, 0, Math.PI * 2);
        c.strokeStyle = 'rgba(255,45,45,0.85)';
        c.lineWidth = 2;
        c.stroke();
      }
      c.translate(x, y);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, 16);
      c.lineTo(4.5, 12.5);
      c.lineTo(8, 19);
      c.lineTo(10.5, 17.5);
      c.lineTo(7, 11);
      c.lineTo(12, 11);
      c.closePath();
      c.fillStyle = '#ffffff';
      c.fill();
      c.strokeStyle = '#ff2d2d';
      c.lineWidth = 1.4;
      c.stroke();
      c.restore();
    };

    const drawRoundBox = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      fill: string,
      stroke: string,
    ) => {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
      c.strokeStyle = stroke;
      c.lineWidth = 1;
      c.strokeRect(x, y, w, h);
    };

    const renderFrame = (now: number) => {
      const elapsed = playing ? (now - startMs) / 1000 : 1.6 + activeLineIdx * 1.4;
      const t = (elapsed % 8) / 8; // normalized 0..1 loop per 8s

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background grid
      ctx.fillStyle = '#060609';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Top browser chrome bar
      drawRoundBox(ctx, 12, 10, w - 24, 24, '#0f1016', 'rgba(255,255,255,0.12)');
      ctx.fillStyle = '#ff2d2d';
      ctx.beginPath();
      ctx.arc(24, 22, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00e5a0';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('private-air.local  |  0B OUTBOUND', 38, 25);

      if (visualType === 'security') {
        // Scene 1: Drop file / paste text in Section 01 Upload
        drawRoundBox(ctx, 20, 44, w - 40, 126, '#0b0c12', 'rgba(255,255,255,0.14)');
        ctx.fillStyle = '#ff2d2d';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('01 // UPLOAD OR PASTE TEXT', 32, 62);

        // Animated dropped file sliding in
        const dropProgress = Math.min(1, t * 2.2);
        const fileX = 36 + (1 - dropProgress) * 90;
        const fileY = 74;
        drawRoundBox(ctx, fileX, fileY, 175, 44, 'rgba(0,229,160,0.1)', '#00e5a0');
        ctx.fillStyle = '#ffffff';
        ctx.font = '11px monospace';
        ctx.fillText('salary-kyc.txt', fileX + 12, fileY + 19);
        ctx.fillStyle = '#00e5a0';
        ctx.font = '10px monospace';
        ctx.fillText(dropProgress > 0.85 ? '✓ Loaded in browser RAM' : 'Dropping locally...', fileX + 12, fileY + 35);

        // Blocked upload bar on right
        drawRoundBox(ctx, 225, 74, 120, 44, 'rgba(255,45,45,0.08)', 'rgba(255,45,45,0.45)');
        ctx.fillStyle = '#ff8585';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('SERVER UPLOAD', 237, 92);
        ctx.fillStyle = '#00e5a0';
        ctx.fillText('0 BYTES SENT ✓', 237, 108);

        // Typed snippet preview
        drawRoundBox(ctx, 32, 126, w - 64, 34, '#050508', 'rgba(255,255,255,0.1)');
        const typedChars = Math.floor(Math.min(1, Math.max(0, (t - 0.2) * 1.8)) * 34);
        const sample = 'PAN: DOKPC6191B | Order #9988-7766';
        ctx.fillStyle = '#e4e4e7';
        ctx.font = '11px monospace';
        ctx.fillText(sample.slice(0, typedChars) + (Math.floor(elapsed * 3) % 2 === 0 ? '|' : ''), 42, 147);

        drawCursor(ctx, 110 + Math.sin(t * Math.PI * 2) * 35, 96 + Math.cos(t * Math.PI * 2) * 12, t > 0.35 && t < 0.45);
      } else if (visualType === 'detection') {
        // Scene 2: Section 02 Masking Style Buttons & Checksum Filter
        ctx.fillStyle = '#ff2d2d';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('02 // CLICK MASKING STYLE', 22, 54);

        const styles = ['Full Redact', 'Partial Mask', 'Fake Labels'];
        const activeBtn = Math.floor(t * 3) % 3;
        styles.forEach((label, idx) => {
          const bx = 22 + idx * 114;
          const isActive = idx === activeBtn;
          drawRoundBox(
            ctx,
            bx,
            62,
            106,
            28,
            isActive ? 'rgba(255,45,45,0.22)' : '#0b0c12',
            isActive ? '#ff2d2d' : 'rgba(255,255,255,0.16)',
          );
          ctx.fillStyle = isActive ? '#ffffff' : '#9ca3af';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(label, bx + 14, 80);
        });

        // Live transformed rows
        const panMasked = activeBtn === 0 ? '[REDACTED_PAN]' : activeBtn === 1 ? 'DOKPC****B' : 'PAN_01';
        const upiMasked = activeBtn === 0 ? '[REDACTED_UPI]' : activeBtn === 1 ? 'aa***@okicici' : 'UPI_01';

        drawRoundBox(ctx, 22, 100, w - 44, 24, '#0b0c12', 'rgba(255,255,255,0.12)');
        ctx.fillStyle = '#fbbf24';
        ctx.font = '11px monospace';
        ctx.fillText('DOKPC6191B', 32, 116);
        ctx.fillStyle = '#00e5a0';
        ctx.fillText(`→  ${panMasked}`, 150, 116);

        drawRoundBox(ctx, 22, 128, w - 44, 24, '#0b0c12', 'rgba(255,255,255,0.12)');
        ctx.fillStyle = '#fb923c';
        ctx.fillText('aarav@okicici', 32, 144);
        ctx.fillStyle = '#00e5a0';
        ctx.fillText(`→  ${upiMasked}`, 150, 144);

        drawRoundBox(ctx, 22, 156, w - 44, 24, 'rgba(0,229,160,0.09)', 'rgba(0,229,160,0.4)');
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Order #9988-7766', 32, 172);
        ctx.fillStyle = '#00e5a0';
        ctx.fillText('→  Kept Safe ✓ (Math Check)', 150, 172);

        const cursorX = 68 + activeBtn * 114;
        drawCursor(ctx, cursorX, 78, (t * 3) % 1 < 0.25);
      } else if (visualType === 'ai-roundtrip') {
        // Scene 3: Safe AI Round-trip
        ctx.fillStyle = '#00e5a0';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('03 // COPY SAFE TEXT  →  AI CHAT  →  RESTORE', 22, 54);

        // Step A: Copy Safe Text
        drawRoundBox(ctx, 22, 64, 156, 52, '#0b0c12', 'rgba(255,255,255,0.15)');
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText('1. Safe Prompt:', 30, 80);
        ctx.fillStyle = '#00e5a0';
        ctx.fillText('Verify USER_01 & PAN_01', 30, 98);

        // Animated packet moving to AI box
        const packetX = 182 + ((t * 1.5) % 1) * 24;
        ctx.fillStyle = '#ff2d2d';
        ctx.fillText('▶', packetX, 92);

        // Step B: AI Chat
        drawRoundBox(ctx, 204, 64, 154, 52, '#0b0c12', 'rgba(255,45,45,0.35)');
        ctx.fillStyle = '#ff8585';
        ctx.fillText('2. ChatGPT / Gemini:', 212, 80);
        ctx.fillStyle = '#e4e4e7';
        ctx.fillText('"PAN_01 looks valid"', 212, 98);

        // Step C: Rehydrator
        const restored = t > 0.45;
        drawRoundBox(
          ctx,
          22,
          126,
          w - 44,
          48,
          restored ? 'rgba(0,229,160,0.12)' : '#0b0c12',
          restored ? '#00e5a0' : 'rgba(255,255,255,0.15)',
        );
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('3. Paste Reply in AI Rehydrator → Click [Restore Real Values]', 32, 144);
        ctx.fillStyle = restored ? '#00e5a0' : '#9ca3af';
        ctx.font = '11px monospace';
        ctx.fillText(
          restored ? '✓ Restored Locally: "DOKPC6191B looks valid"' : 'Waiting to restore tokens...',
          32,
          163,
        );

        drawCursor(ctx, restored ? 295 : 110, restored ? 142 : 95, t > 0.42 && t < 0.55);
      } else if (visualType === 'photo') {
        // Scene 4: Photo & ID Shield
        ctx.fillStyle = '#ff2d2d';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('04 // PHOTO & ID SHIELD (BLUR + WATERMARK)', 22, 54);

        // Mock PAN Card inside canvas
        drawRoundBox(ctx, 32, 64, 210, 108, '#13141c', 'rgba(255,255,255,0.22)');
        ctx.fillStyle = '#e4e4e7';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('INCOME TAX / PAN CARD', 44, 82);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText('NAME: ISHANT CHAUDHARI', 44, 102);
        ctx.fillText('PAN : DOKPC6191B', 44, 122);

        // Animated drag-blur box over PAN number
        const blurW = Math.min(110, Math.max(20, t * 180));
        ctx.fillStyle = 'rgba(0,0,0,0.92)';
        ctx.fillRect(82, 110, blurW, 18);
        ctx.strokeStyle = '#ff2d2d';
        ctx.strokeRect(82, 110, blurW, 18);

        // Animated diagonal watermark
        if (t > 0.35) {
          ctx.save();
          ctx.translate(135, 130);
          ctx.rotate(-0.18);
          ctx.fillStyle = 'rgba(255,45,45,0.85)';
          ctx.font = 'bold 11px monospace';
          ctx.fillText('FOR RENT KYC ONLY', -60, 0);
          ctx.restore();
        }

        // Right EXIF & Save panel
        drawRoundBox(ctx, 254, 64, 104, 108, '#0b0c12', 'rgba(0,229,160,0.4)');
        ctx.fillStyle = '#00e5a0';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('EXIF GPS:', 264, 86);
        ctx.fillText('STRIPPED ✓', 264, 102);
        drawRoundBox(ctx, 262, 124, 88, 28, '#00e5a0', '#00e5a0');
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('Save PNG', 280, 142);

        drawCursor(ctx, 82 + blurW, 120, t < 0.5);
      } else {
        // Scene 5: Guard Probe & Safe Download
        ctx.fillStyle = '#ff2d2d';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('05 // TEST NETWORK GUARD & SAVE FILE', 22, 54);

        // Radar ring
        const pulseR = 16 + ((elapsed * 18) % 24);
        ctx.beginPath();
        ctx.arc(82, 116, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0,229,160,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(82, 116, 22, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,229,160,0.12)';
        ctx.fill();
        ctx.strokeStyle = '#00e5a0';
        ctx.stroke();
        ctx.fillStyle = '#00e5a0';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('0B OUT', 63, 120);

        // Trigger Guard Probe button + Blocked status
        const probed = t > 0.35;
        drawRoundBox(
          ctx,
          144,
          72,
          208,
          34,
          probed ? 'rgba(0,229,160,0.14)' : 'rgba(255,45,45,0.18)',
          probed ? '#00e5a0' : '#ff2d2d',
        );
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(probed ? '✓ PROBE BLOCKED (0B SENT)' : 'Click: Trigger Guard Probe', 158, 93);

        // Export buttons
        drawRoundBox(ctx, 144, 122, 100, 32, 'rgba(0,229,160,0.16)', '#00e5a0');
        ctx.fillStyle = '#00e5a0';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('Save Safe .txt', 152, 142);

        drawRoundBox(ctx, 252, 122, 100, 32, 'rgba(255,45,45,0.16)', '#ff2d2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Copy Safe', 274, 142);

        drawCursor(ctx, probed ? 195 : 225, probed ? 138 : 89, t > 0.3 && t < 0.42);
      }

      if (playing) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());
    if (playing) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [visualType, playing, activeLineIdx]);

  return (
    <div className="relative overflow-hidden border border-white/15 bg-black">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0c0d13] px-3 py-1.5 font-mono text-[10px] text-[#9ca3af]">
        <span className="flex items-center gap-1.5 text-white">
          <Video className="h-3 w-3 text-[#ff2d2d]" />
          <span>AI UI WALKTHROUGH VIDEO</span>
        </span>
        <span className={playing ? 'text-[#00e5a0]' : 'text-[#9ca3af]'}>
          {playing ? '● PLAYING LIVE DEMO' : 'PAUSED · CLICK PLAY'}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        width={380}
        height={190}
        aria-label={`Animated UI walkthrough video for ${visualType}`}
        className="block h-[190px] w-full bg-[#060609] object-contain"
      />
    </div>
  );
}

export function InteractiveGuidePlayer() {
  const [lang, setLang] = useState<GuideLang>('en');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');

  const sceneTimerRef = useRef<number | null>(null);
  const breathTimerRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopMusicRef = useRef<(() => void) | null>(null);

  const activeScene = SCENES[sceneIdx];

  const langVoices = allVoices
    .filter((v) =>
      lang === 'hi'
        ? v.lang.toLowerCase().startsWith('hi')
        : v.lang.toLowerCase().startsWith('en'),
    )
    .sort((a, b) => scoreVoiceForLang(b, lang) - scoreVoiceForLang(a, lang));

  const displayVoices = langVoices.length > 0 ? langVoices : allVoices;

  // Discover system voices cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices() ?? [];
        setAllVoices(list);
      } catch {
        // ignore unsupported browser
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  // Re-pick best natural voice automatically whenever language changes
  useEffect(() => {
    const best = pickBestVoiceForLang(displayVoices, lang);
    setSelectedVoiceUri(best?.voiceURI ?? '');
  }, [lang, allVoices.length]);

  const cancelSpeechAndTimers = useCallback(() => {
    if (sceneTimerRef.current) {
      window.clearTimeout(sceneTimerRef.current);
      sceneTimerRef.current = null;
    }
    if (breathTimerRef.current) {
      window.clearTimeout(breathTimerRef.current);
      breathTimerRef.current = null;
    }
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelSpeechAndTimers();
      if (stopMusicRef.current) {
        stopMusicRef.current();
        stopMusicRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [cancelSpeechAndTimers]);

  // Manage soft musical chord progression while playing
  useEffect(() => {
    if (playing && musicEnabled) {
      const AudioContextCtor =
        typeof window !== 'undefined'
          ? window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext
          : undefined;
      if (AudioContextCtor) {
        try {
          if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
            audioCtxRef.current = new AudioContextCtor();
          }
          if (audioCtxRef.current.state === 'suspended') {
            void audioCtxRef.current.resume().catch(() => {});
          }
          if (!stopMusicRef.current) {
            stopMusicRef.current = startAmbientMusic(audioCtxRef.current);
          }
        } catch {
          // AudioContext unavailable in headless contexts
        }
      }
    } else if (stopMusicRef.current) {
      stopMusicRef.current();
      stopMusicRef.current = null;
    }
  }, [playing, musicEnabled]);

  const activeTitle = lang === 'hi' ? activeScene.titleHi : activeScene.titleEn;
  const activeHint =
    lang === 'hi' ? activeScene.sectionHintHi : activeScene.sectionHintEn;
  const activeLines = lang === 'hi' ? activeScene.linesHi : activeScene.linesEn;

  // Speak EVERY complete sentence in the scene before advancing — never cut off mid-sentence
  useEffect(() => {
    setActiveLineIdx(0);
    if (!playing) {
      cancelSpeechAndTimers();
      return;
    }

    let cancelled = false;
    const chosenVoice =
      displayVoices.find((v) => v.voiceURI === selectedVoiceUri) ??
      pickBestVoiceForLang(displayVoices, lang);

    const advanceScene = () => {
      if (cancelled) return;
      if (sceneIdx < SCENES.length - 1) {
        setSceneIdx((prev) => prev + 1);
      } else {
        setPlaying(false);
      }
    };

    const hasSpeech =
      voiceEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (hasSpeech) {
      try {
        window.speechSynthesis.cancel();
        let lineIndex = 0;

        const resetSafetyWatchdog = () => {
          if (sceneTimerRef.current) {
            window.clearTimeout(sceneTimerRef.current);
          }
          // Generous per-sentence watchdog (28s) so full Hindi & English sentences always finish
          sceneTimerRef.current = window.setTimeout(advanceScene, 28000);
        };

        const speakNextLine = () => {
          if (cancelled || lineIndex >= activeLines.length) {
            if (!cancelled) {
              breathTimerRef.current = window.setTimeout(advanceScene, 320);
            }
            return;
          }

          setActiveLineIdx(lineIndex);
          resetSafetyWatchdog();

          const utterance = new SpeechSynthesisUtterance(activeLines[lineIndex]);
          activeUtteranceRef.current = utterance;
          utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
          if (chosenVoice) {
            utterance.voice = chosenVoice;
          }
          // Brisk, natural human conversational pace (slightly faster than default TTS)
          utterance.rate = lang === 'hi' ? 1.09 : 1.13;
          utterance.pitch = lineIndex === 0 ? 1.05 : 1.02;
          utterance.volume = 1.0;

          utterance.onend = () => {
            if (cancelled) return;
            lineIndex += 1;
            breathTimerRef.current = window.setTimeout(speakNextLine, 90);
          };
          utterance.onerror = () => {
            if (cancelled) return;
            lineIndex += 1;
            breathTimerRef.current = window.setTimeout(speakNextLine, 120);
          };

          window.speechSynthesis.speak(utterance);
        };

        speakNextLine();
      } catch {
        sceneTimerRef.current = window.setTimeout(advanceScene, activeScene.durationMs);
      }
    } else {
      // Muted visual-only mode: step through lines visually, then advance
      sceneTimerRef.current = window.setTimeout(advanceScene, activeScene.durationMs);
    }

    return () => {
      cancelled = true;
      cancelSpeechAndTimers();
    };
  }, [
    playing,
    sceneIdx,
    lang,
    voiceEnabled,
    activeScene,
    activeLines,
    displayVoices,
    selectedVoiceUri,
    cancelSpeechAndTimers,
  ]);

  const handleTogglePlay = () => {
    if (!playing && sceneIdx === SCENES.length - 1) {
      setSceneIdx(0);
    }
    setPlaying((p) => !p);
  };

  const goToScene = (idx: number) => {
    const bounded = Math.max(0, Math.min(SCENES.length - 1, idx));
    setSceneIdx(bounded);
  };

  return (
    <div className="border border-white/15 bg-[#050508]">
      {/* Top Player Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a0a0f] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#00e5a0]">
          <span
            className={`h-2 w-2 rounded-full ${
              playing ? 'animate-pulse bg-[#ff2d2d]' : 'bg-[#00e5a0]'
            }`}
          />
          <span>
            Interactive Audio-Visual Walkthrough ({sceneIdx + 1}/{SCENES.length})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Language Switcher: English / Hindi */}
          <div
            role="group"
            aria-label="Walkthrough language"
            className="inline-flex items-center border border-white/15 bg-black p-0.5 font-mono text-[10px]"
          >
            <Languages className="mx-1.5 h-3 w-3 text-[#9ca3af]" />
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2 py-0.5 transition ${
                lang === 'en'
                  ? 'bg-[#ff2d2d] font-bold text-white'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              aria-pressed={lang === 'hi'}
              className={`px-2 py-0.5 transition ${
                lang === 'hi'
                  ? 'bg-[#ff2d2d] font-bold text-white'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>

          {displayVoices.length > 0 && (
            <select
              aria-label="Narrator voice"
              value={selectedVoiceUri}
              onChange={(e) => setSelectedVoiceUri(e.target.value)}
              className="max-w-[155px] truncate border border-white/15 bg-black px-2 py-1 font-mono text-[10px] text-[#e4e4e7] outline-none focus:border-[#ff2d2d]"
            >
              {displayVoices.slice(0, 8).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace(/Microsoft |Google /g, '')}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            aria-label={voiceEnabled ? 'Mute Voice' : 'Unmute Voice'}
            className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] transition ${
              voiceEnabled
                ? 'border-[#00e5a0]/50 bg-[#00e5a0]/12 text-[#00e5a0]'
                : 'border-white/15 bg-black text-[#9ca3af]'
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="h-3 w-3" />
            ) : (
              <VolumeX className="h-3 w-3" />
            )}
            <span>{voiceEnabled ? 'Human Voice ON' : 'Voice Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMusicEnabled((m) => !m)}
            aria-label={musicEnabled ? 'Mute Music' : 'Unmute Music'}
            className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] transition ${
              musicEnabled
                ? 'border-[#ff2d2d]/55 bg-[#ff2d2d]/12 text-white'
                : 'border-white/15 bg-black text-[#9ca3af]'
            }`}
          >
            <Music className="h-3 w-3 text-[#ff2d2d]" />
            <span>{musicEnabled ? 'Warm Music ON' : 'Music Muted'}</span>
          </button>
        </div>
      </div>

      {/* Animated Stage Viewport */}
      <div className="relative min-h-[245px] overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(255,45,45,0.14),rgba(4,4,6,0.96)_70%)] p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeScene.id}-${lang}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="grid items-center gap-5 md:grid-cols-12"
          >
            {/* Left Conversational Narration with Active Sentence Highlight */}
            <div className="md:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff2d2d]">
                  {activeScene.tag}
                </span>
                <span className="border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[#00e5a0]">
                  {activeHint}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-white sm:text-xl">
                {activeTitle}
              </h3>
              <div className="mt-2.5 space-y-1.5 font-sans text-sm leading-relaxed">
                {activeLines.map((line, idx) => (
                  <p
                    key={line}
                    className={`transition-colors ${
                      playing && idx === activeLineIdx
                        ? 'font-medium text-white'
                        : 'text-[#a1a1aa]'
                    }`}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* Right Live Animated UI Video Canvas */}
            <div className="md:col-span-6">
              <WalkthroughVideoCanvas
                visualType={activeScene.visualType}
                playing={playing}
                activeLineIdx={activeLineIdx}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls & Scene Scrubber */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0a0a0f] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <CyberButton
            variant={playing ? 'secondary' : 'primary'}
            size="sm"
            onClick={handleTogglePlay}
            leftIcon={
              playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />
            }
          >
            {playing
              ? lang === 'hi'
                ? 'रोकें'
                : 'Pause'
              : lang === 'hi'
                ? 'गाइड चलाएं'
                : 'Play Walkthrough'}
          </CyberButton>

          <button
            type="button"
            onClick={() => goToScene(sceneIdx - 1)}
            disabled={sceneIdx === 0}
            aria-label="Previous scene"
            className="border border-white/15 bg-black p-1.5 text-[#e4e4e7] hover:border-white/40 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => goToScene(sceneIdx + 1)}
            disabled={sceneIdx === SCENES.length - 1}
            aria-label="Next scene"
            className="border border-white/15 bg-black p-1.5 text-[#e4e4e7] hover:border-white/40 disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Scene Dots */}
        <div className="flex items-center gap-1.5">
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goToScene(idx)}
              aria-label={`Jump to scene ${idx + 1}: ${s.titleEn}`}
              className={`h-2 transition-all ${
                idx === sceneIdx
                  ? 'w-6 bg-[#ff2d2d]'
                  : 'w-2 bg-white/25 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
