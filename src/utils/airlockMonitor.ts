export interface AirlockTelemetry {
  active: boolean;
  externalRequestsBlockedOrAttempted: number;
  bytesSentExternally: number;
  lastEvent: string;
}

type Listener = (telemetry: AirlockTelemetry) => void;

const telemetry: AirlockTelemetry = {
  active: false,
  externalRequestsBlockedOrAttempted: 0,
  bytesSentExternally: 0,
  lastEvent: 'Runtime network hooks armed (fetch, XHR, sendBeacon)',
};

const listeners = new Set<Listener>();

function notify() {
  const snapshot = { ...telemetry };
  listeners.forEach((fn) => fn(snapshot));
}

function estimatePayloadBytes(body: unknown): number {
  if (!body) return 0;
  if (typeof body === 'string') return new TextEncoder().encode(body).length;
  if (body instanceof ArrayBuffer) return body.byteLength;
  if (ArrayBuffer.isView(body)) return body.byteLength;
  if (typeof Blob !== 'undefined' && body instanceof Blob) return body.size;
  return 0;
}

function isLocalDevHmrUrl(url: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const parsed = new URL(url, window.location.href);
    const sameOrigin = parsed.origin === window.location.origin;
    const isViteAsset =
      sameOrigin &&
      (parsed.pathname.startsWith('/@') ||
        parsed.pathname.startsWith('/src/') ||
        parsed.pathname.startsWith('/node_modules/'));
    return isViteAsset;
  } catch {
    return false;
  }
}

export function installAirlockNetworkMonitor(): void {
  if (typeof window === 'undefined' || telemetry.active) {
    return;
  }

  telemetry.active = true;

  // Monitor window.fetch
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    if (!isLocalDevHmrUrl(url)) {
      telemetry.externalRequestsBlockedOrAttempted += 1;
      telemetry.bytesSentExternally += estimatePayloadBytes(init?.body);
      telemetry.lastEvent = `Blocked/observed fetch attempt to ${url}`;
      notify();
      throw new Error(`Private-Air Zero-Network Policy blocked fetch(${url})`);
    }
    return originalFetch(input, init);
  };

  // Monitor XMLHttpRequest
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  const xhrUrls = new WeakMap<XMLHttpRequest, string>();

  XMLHttpRequest.prototype.open = function (
    method: string,
    url: string | URL,
    async?: boolean,
    username?: string | null,
    password?: string | null,
  ) {
    xhrUrls.set(this, String(url));
    return origOpen.call(
      this,
      method,
      url,
      async ?? true,
      username ?? null,
      password ?? null,
    );
  };

  XMLHttpRequest.prototype.send = function (
    body?: Document | XMLHttpRequestBodyInit | null,
  ) {
    const targetUrl = xhrUrls.get(this) ?? 'unknown';
    if (!isLocalDevHmrUrl(targetUrl)) {
      telemetry.externalRequestsBlockedOrAttempted += 1;
      telemetry.bytesSentExternally += estimatePayloadBytes(body);
      telemetry.lastEvent = `Blocked/observed XHR send to ${targetUrl}`;
      notify();
      throw new Error(
        `Private-Air Zero-Network Policy blocked XHR(${targetUrl})`,
      );
    }
    return origSend.call(this, body);
  };

  // Monitor navigator.sendBeacon
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      telemetry.externalRequestsBlockedOrAttempted += 1;
      telemetry.bytesSentExternally += estimatePayloadBytes(data);
      telemetry.lastEvent = `Blocked sendBeacon to ${String(url)}`;
      notify();
      return false;
    };
  }

  notify();
}

export function getAirlockTelemetry(): AirlockTelemetry {
  return { ...telemetry };
}

export function subscribeAirlockTelemetry(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...telemetry });
  return () => {
    listeners.delete(listener);
  };
}
