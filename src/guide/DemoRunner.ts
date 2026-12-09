import type { GuideAction } from './guideScript';

export interface DemoRunnerCallbacks {
  onMoveCursor: (x: number, y: number) => void;
  onClickPulse: () => void;
  onHighlight: (selector: string) => void;
  onSetInputText: (text: string) => void;
  isPaused: () => boolean;
  isCancelled: () => boolean;
  waitWhilePaused: () => Promise<void>;
}

function prefersReducedMotionOrMobile(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.innerWidth < 768) return true;
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
  );
}

async function pausableSleep(
  ms: number,
  cb: DemoRunnerCallbacks,
): Promise<void> {
  const stepMs = 40;
  let elapsed = 0;
  while (elapsed < ms) {
    if (cb.isCancelled()) return;
    if (cb.isPaused()) {
      await cb.waitWhilePaused();
      if (cb.isCancelled()) return;
    }
    const chunk = Math.min(stepMs, ms - elapsed);
    await new Promise((resolve) => window.setTimeout(resolve, chunk));
    elapsed += chunk;
  }
}

export async function runDemoActions(
  actions: GuideAction[],
  speedMultiplier: number,
  cb: DemoRunnerCallbacks,
): Promise<void> {
  const skipCursor = prefersReducedMotionOrMobile();
  const safeSpeed = Math.max(0.5, speedMultiplier);

  for (const action of actions) {
    if (cb.isCancelled()) return;
    if (cb.isPaused()) {
      await cb.waitWhilePaused();
      if (cb.isCancelled()) return;
    }

    try {
      if (action.type === 'wait') {
        await pausableSleep(action.ms / safeSpeed, cb);
      } else if (action.type === 'scrollTo') {
        const el = document.querySelector(action.target);
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({
            behavior: skipCursor ? 'auto' : 'smooth',
            block: 'center',
          });
          await pausableSleep(320 / safeSpeed, cb);
        }
      } else if (action.type === 'highlight') {
        if (document.querySelector(action.target)) {
          cb.onHighlight(action.target);
        }
      } else if (action.type === 'moveCursorTo') {
        if (skipCursor) continue;
        const el = document.querySelector(action.target);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const targetX = rect.left + Math.min(rect.width * 0.48, 120);
        const targetY = rect.top + Math.min(rect.height * 0.5, 36);
        // Subtle natural midpoint arc before settling on target
        cb.onMoveCursor(targetX - 18, targetY - 12);
        await pausableSleep(160 / safeSpeed, cb);
        cb.onMoveCursor(targetX, targetY);
        await pausableSleep(280 / safeSpeed, cb);
      } else if (action.type === 'click') {
        const el = document.querySelector<HTMLElement>(action.target);
        if (!el) continue;
        if (!skipCursor) {
          const rect = el.getBoundingClientRect();
          cb.onMoveCursor(
            rect.left + Math.min(rect.width * 0.48, 120),
            rect.top + Math.min(rect.height * 0.5, 36),
          );
          await pausableSleep(140 / safeSpeed, cb);
          cb.onClickPulse();
        }
        el.click();
        await pausableSleep(220 / safeSpeed, cb);
      } else if (action.type === 'setSampleData') {
        cb.onSetInputText(action.text);
      } else if (action.type === 'type') {
        const el = document.querySelector<HTMLTextAreaElement | HTMLInputElement>(
          action.target,
        );
        if (el && typeof el.focus === 'function') {
          el.focus();
        }
        const baseDelay = (action.speedMs ?? 24) / safeSpeed;
        cb.onSetInputText('');
        // Type in small 3-char bursts so typing looks natural without saturating PII regex re-renders
        const chunkSize = 3;
        for (let i = chunkSize; i <= action.text.length + chunkSize - 1; i += chunkSize) {
          if (cb.isCancelled()) return;
          if (cb.isPaused()) {
            await cb.waitWhilePaused();
            if (cb.isCancelled()) return;
          }
          const end = Math.min(i, action.text.length);
          cb.onSetInputText(action.text.slice(0, end));
          const jitter = Math.random() * 16;
          await pausableSleep(baseDelay * 2 + jitter, cb);
        }
      }
    } catch {
      // Gracefully skip any failed DOM action so tour never crashes
    }
  }
}
