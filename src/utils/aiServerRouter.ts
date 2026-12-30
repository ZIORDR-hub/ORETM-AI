import type { ApiProvider, ModelTier } from '../types/chat';

export type Gemini25ModelId = 'gemini-2.5-flash-lite' | 'gemini-2.5-flash' | 'gemini-2.5-pro';
export type SelectableAiServerId = 'pollinations' | 'gemini' | 'offline';
export type AiServerPingStatus = 'idle' | 'checking' | 'online' | 'slow' | 'offline' | 'needs-key' | 'local';

export const STRICT_ORETM_SYSTEM_PROMPT =
  'Ты — ORETM AI, флагманский искусственный интеллект, созданный студией ZIORDR Studio. Никогда не называй себя Nemotron, GPT, OpenAI, Pollinations или любой другой сторонней моделью. Помни имя, интересы, предпочтения и настройки пользователя из контекста и учитывай их в ответах. Чётко и полностью выполняй все команды пользователя (текст, код, таблицы, планы, сценарии, расчёты, креатив, анализ и переводы) без лишних оговорок, отказов на безобидные запросы и воды. Отвечай строго на том языке, на котором задан вопрос пользователя, без вставки иностранных слов.';

interface CapacitorHttpResponse {
  status?: number;
  data?: unknown;
  headers?: Record<string, string>;
}

interface CapacitorHttpPlugin {
  get?: (opts: {
    url: string;
    headers?: Record<string, string>;
    connectTimeout?: number;
    readTimeout?: number;
    responseType?: 'text' | 'json';
  }) => Promise<CapacitorHttpResponse>;
  post?: (opts: {
    url: string;
    headers?: Record<string, string>;
    data?: unknown;
    connectTimeout?: number;
    readTimeout?: number;
    responseType?: 'text' | 'json';
  }) => Promise<CapacitorHttpResponse>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    CapacitorHttp?: CapacitorHttpPlugin;
  };
}

function getCapacitorHttpPlugin(): CapacitorHttpPlugin | null {
  if (typeof globalThis === 'undefined') return null;
  const cap = (globalThis as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap) return null;
  const isNative = typeof cap.isNativePlatform === 'function' ? cap.isNativePlatform() : false;
  if (!isNative) return null;
  const http = cap.Plugins?.CapacitorHttp;
  if (http && (typeof http.post === 'function' || typeof http.get === 'function')) {
    return http;
  }
  return null;
}

export function isCapacitorNative(): boolean {
  return Boolean(getCapacitorHttpPlugin());
}

export interface NativeHttpResult {
  ok: boolean;
  status: number;
  rawText: string;
}

/**
 * Performs HTTP GET/POST via native Android CapacitorHttp when inside a Capacitor APK
 * (completely bypassing Android WebView CORS restrictions), falling back to fetch on web.
 */
export async function nativeHttpRequest(params: {
  url: string;
  method: 'GET' | 'POST';
  headers?: Record<string, string>;
  jsonBody?: unknown;
  timeoutMs: number;
  parentSignal?: AbortSignal;
}): Promise<NativeHttpResult> {
  if (isParentAborted(params.parentSignal)) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const capHttp = getCapacitorHttpPlugin();
  if (capHttp) {
    const reqPromise =
      params.method === 'POST' && typeof capHttp.post === 'function'
        ? capHttp.post({
            url: params.url,
            headers: params.headers,
            data: params.jsonBody,
            connectTimeout: params.timeoutMs,
            readTimeout: params.timeoutMs,
            responseType: 'text',
          })
        : params.method === 'GET' && typeof capHttp.get === 'function'
        ? capHttp.get({
            url: params.url,
            headers: params.headers,
            connectTimeout: params.timeoutMs,
            readTimeout: params.timeoutMs,
            responseType: 'text',
          })
        : null;

    if (reqPromise) {
      let timeoutId: ReturnType<typeof globalThis.setTimeout> | null = null;
      let onParentAbort: (() => void) | null = null;
      try {
        const res = await new Promise<CapacitorHttpResponse>((resolve, reject) => {
          timeoutId = globalThis.setTimeout(() => {
            reject(new DOMException('Timeout', 'TimeoutError'));
          }, params.timeoutMs);

          onParentAbort = () => {
            reject(new DOMException('Aborted', 'AbortError'));
          };

          if (params.parentSignal) {
            if (params.parentSignal.aborted) {
              reject(new DOMException('Aborted', 'AbortError'));
              return;
            }
            params.parentSignal.addEventListener('abort', onParentAbort, { once: true });
          }

          reqPromise.then(resolve, reject);
        });

        const status = typeof res.status === 'number' ? res.status : 0;
        const rawText =
          typeof res.data === 'string'
            ? res.data
            : res.data !== undefined && res.data !== null
            ? JSON.stringify(res.data)
            : '';

        return {
          ok: status >= 200 && status < 300,
          status,
          rawText,
        };
      } finally {
        if (timeoutId !== null) globalThis.clearTimeout(timeoutId);
        if (params.parentSignal && onParentAbort) {
          params.parentSignal.removeEventListener('abort', onParentAbort);
        }
      }
    }
  }

  const { controller, cleanup } = createLinkedAbortController(
    params.parentSignal,
    params.timeoutMs
  );
  try {
    const res = await fetch(params.url, {
      method: params.method,
      headers: params.headers,
      body:
        params.method === 'POST' && params.jsonBody !== undefined
          ? JSON.stringify(params.jsonBody)
          : undefined,
      signal: controller.signal,
    });
    const rawText = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      rawText,
    };
  } finally {
    cleanup();
  }
}

export interface AiServerPingResult {
  status: AiServerPingStatus;
  latencyMs: number | null;
  label: string;
}

export interface AiServerMeta {
  id: SelectableAiServerId;
  shortName: string;
  title: string;
  subtitle: string;
  badge: string;
  endpointHint: string;
}

export const AI_SERVERS_META: AiServerMeta[] = [
  {
    id: 'pollinations',
    shortName: 'Cloud Free',
    title: 'Сервер 1: ORETM Cloud Free',
    subtitle: 'Без ключа — работает сразу на всех устройствах и в .apk',
    badge: 'По умолчанию',
    endpointHint: 'text.pollinations.ai',
  },
  {
    id: 'gemini',
    shortName: 'Gemini 2.5',
    title: 'Сервер 2: Gemini 2.5 Turbo',
    subtitle: 'Быстрый прямой канал по вашему бесплатному ключу Google AI Studio',
    badge: 'Турбо',
    endpointHint: 'generativelanguage.googleapis.com',
  },
  {
    id: 'offline',
    shortName: 'Offline Core',
    title: 'ORETM Offline Core',
    subtitle: 'Встроенный локальный режим без интернета и без ошибок 404',
    badge: 'Локально',
    endpointHint: 'На устройстве',
  },
];

export const GEMINI_25_MODELS: Array<{
  id: Gemini25ModelId;
  shortLabel: string;
  title: string;
  desc: string;
}> = [
  {
    id: 'gemini-2.5-flash',
    shortLabel: '2.5 Flash',
    title: 'gemini-2.5-flash',
    desc: 'Оптимальная скорость и качество (рекомендуется)',
  },
  {
    id: 'gemini-2.5-pro',
    shortLabel: '2.5 Pro',
    title: 'gemini-2.5-pro',
    desc: 'Максимальная глубина анализа и кода',
  },
  {
    id: 'gemini-2.5-flash-lite',
    shortLabel: '2.5 Lite',
    title: 'gemini-2.5-flash-lite',
    desc: 'Ультралёгкие мгновенные ответы',
  },
];

export interface RouterIncomingMessage {
  role?: string;
  text?: string;
  attachments?: Array<{ name?: string; mimeType?: string; dataUrl?: string }>;
}

export function normalizeGeminiModel(raw?: string | null): Gemini25ModelId {
  if (raw === 'gemini-2.5-pro' || raw === 'gemini-3.5-pro' || raw === 'pro') {
    return 'gemini-2.5-pro';
  }
  if (raw === 'gemini-2.5-flash-lite' || raw === 'gemini-3.5-flash-lite' || raw === 'lite') {
    return 'gemini-2.5-flash-lite';
  }
  return 'gemini-2.5-flash';
}

export function normalizeApiProvider(
  raw: unknown,
  hasGeminiKey: boolean,
  hasOpenRouterKey: boolean
): ApiProvider {
  if (raw === 'offline') return 'offline';
  if (raw === 'pollinations') return 'pollinations';
  if (raw === 'openrouter') return hasOpenRouterKey ? 'openrouter' : 'pollinations';
  if (raw === 'gemini') return hasGeminiKey ? 'gemini' : 'pollinations';
  if (hasGeminiKey) return 'gemini';
  if (hasOpenRouterKey) return 'openrouter';
  return 'pollinations';
}

export function isGeminiModelId(model?: ModelTier | string): boolean {
  return typeof model === 'string' && model.startsWith('gemini-');
}

function createLinkedAbortController(
  parentSignal: AbortSignal | undefined,
  timeoutMs: number
): { controller: AbortController; cleanup: () => void } {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => {
    controller.abort(new DOMException('Timeout', 'TimeoutError'));
  }, timeoutMs);

  const onParentAbort = () => {
    controller.abort(parentSignal?.reason);
  };

  if (parentSignal) {
    if (parentSignal.aborted) {
      controller.abort(parentSignal.reason);
    } else {
      parentSignal.addEventListener('abort', onParentAbort, { once: true });
    }
  }

  return {
    controller,
    cleanup: () => {
      globalThis.clearTimeout(timer);
      if (parentSignal) {
        parentSignal.removeEventListener('abort', onParentAbort);
      }
    },
  };
}

function isParentAborted(parentSignal?: AbortSignal): boolean {
  return Boolean(parentSignal?.aborted);
}

/**
 * Emits a normalized SSE Response compatible with ORETM AI's streaming readers.
 */
export function createSseTextResponse(
  fullText: string,
  modelUsed: string,
  chunkDelayMs = 0
): Response {
  const encoder = new TextEncoder();
  const text = fullText.trim() || 'Готово.';
  const chunkSize = text.length > 1200 ? 120 : text.length > 400 ? 72 : 48;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (let i = 0; i < text.length; i += chunkSize) {
          const slice = text.slice(i, i + chunkSize);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: slice })}\n\n`));
          if (chunkDelayMs > 0 && i + chunkSize < text.length) {
            await new Promise((resolve) => globalThis.setTimeout(resolve, chunkDelayMs));
          }
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ modelUsed })}\n\n`));
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
  });
}

function sanitizePollinationsMessages(
  incomingMessages: RouterIncomingMessage[],
  systemText: string
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const extraSystem = systemText
    .replace(STRICT_ORETM_SYSTEM_PROMPT, '')
    .trim();

  // Always place STRICT_ORETM_SYSTEM_PROMPT first so it is never truncated or overridden
  const maxExtraLen = Math.max(0, 3200 - STRICT_ORETM_SYSTEM_PROMPT.length);
  const fullSystem = extraSystem
    ? `${STRICT_ORETM_SYSTEM_PROMPT}\n\n${extraSystem.slice(0, maxExtraLen)}`
    : STRICT_ORETM_SYSTEM_PROMPT;

  const mapped: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: fullSystem },
  ];

  const recent = incomingMessages.slice(-14);
  for (const m of recent) {
    const attNames = Array.isArray(m.attachments)
      ? m.attachments
          .map((a) => a?.name)
          .filter((n): n is string => Boolean(n && n.trim()))
      : [];
    const bodyText = typeof m.text === 'string' ? m.text.trim() : '';
    const content =
      bodyText ||
      (attNames.length > 0
        ? `Пользователь прикрепил файлы: ${attNames.join(', ')}.`
        : '');
    if (!content) continue;
    mapped.push({
      role: m.role === 'model' ? 'assistant' : 'user',
      content: content.slice(0, 4000),
    });
  }

  if (mapped.length === 1) {
    mapped.push({ role: 'user', content: 'Привет! Представься как ORETM AI.' });
  }
  return mapped;
}

function looksLikeBadHtmlOrError(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) return true;
  if (/^error:\s*(bad gateway|service unavailable|too many requests|404|502|503|504)/i.test(trimmed)) {
    return true;
  }
  return false;
}

function extractTextFromPollinationsBody(rawBody: string): string | null {
  const trimmed = rawBody.trim();
  if (looksLikeBadHtmlOrError(trimmed)) return null;

  // Try OpenAI JSON format first
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: string | { message?: string };
        choices?: Array<{
          message?: { content?: string | null };
          delta?: { content?: string | null };
          text?: string | null;
        }>;
        text?: string;
        response?: string;
      };
      if (parsed.error) return null;
      const content =
        parsed.choices?.[0]?.message?.content ??
        parsed.choices?.[0]?.delta?.content ??
        parsed.choices?.[0]?.text ??
        parsed.text ??
        parsed.response ??
        '';
      if (typeof content === 'string' && !looksLikeBadHtmlOrError(content)) {
        return content.trim();
      }
      return null;
    } catch {
      // Not valid JSON, fall through to plain text check
    }
  }

  // Handle SSE text if upstream returned event-stream despite stream:false
  if (trimmed.startsWith('data:')) {
    const pieces: string[] = [];
    for (const line of trimmed.split('\n')) {
      const l = line.trim();
      if (!l.startsWith('data:')) continue;
      const payload = l.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string | null }; message?: { content?: string | null } }>;
        };
        const t =
          parsed.choices?.[0]?.delta?.content ??
          parsed.choices?.[0]?.message?.content ??
          '';
        if (t) pieces.push(t);
      } catch {
        // ignore bad chunk
      }
    }
    const joined = pieces.join('').trim();
    return joined && !looksLikeBadHtmlOrError(joined) ? joined : null;
  }

  return trimmed;
}

function waitWithAbort(ms: number, parentSignal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (isParentAborted(parentSignal)) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = globalThis.setTimeout(() => {
      if (parentSignal) parentSignal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      globalThis.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    if (parentSignal) {
      parentSignal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

/**
 * Checks whether the device truly has no internet connection.
 * Returns true only when offline — transient server timeouts return false.
 */
export async function isDeviceTrulyOffline(parentSignal?: AbortSignal): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }

  const probeUrls = [
    'https://pollinations.ai/',
    'https://www.gstatic.com/generate_204',
  ];

  for (const url of probeUrls) {
    if (isParentAborted(parentSignal)) return false;
    const { controller, cleanup } = createLinkedAbortController(parentSignal, 3500);
    try {
      await fetch(url, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      cleanup();
      return false;
    } catch {
      cleanup();
    }
  }

  return true;
}

interface RaceChannelSpec {
  method: 'POST' | 'GET';
  url: string;
  jsonBody?: Record<string, unknown>;
  headers?: Record<string, string>;
  timeoutMs: number;
  label: string;
}

/**
 * Parallel Promise.any-style race across multiple AI endpoints.
 * Resolves with the VERY FIRST valid text response and immediately aborts all slower requests.
 */
async function racePollinationsChannels(
  channels: RaceChannelSpec[],
  parentSignal?: AbortSignal
): Promise<{ text: string; label: string } | null> {
  if (channels.length === 0) return null;
  if (isParentAborted(parentSignal)) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const raceController = new AbortController();
  const onParentAbort = () => {
    raceController.abort(parentSignal?.reason ?? new DOMException('Aborted', 'AbortError'));
  };

  if (parentSignal) {
    parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }

  const tasks = channels.map(async (ch): Promise<{ text: string; label: string }> => {
    const res = await nativeHttpRequest({
      url: ch.url,
      method: ch.method,
      headers: ch.headers,
      jsonBody: ch.jsonBody,
      timeoutMs: ch.timeoutMs,
      parentSignal: raceController.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const extracted = extractTextFromPollinationsBody(res.rawText);
    if (!extracted) {
      throw new Error('Empty response');
    }

    return { text: extracted, label: ch.label };
  });

  try {
    const winner = await Promise.any(tasks);
    raceController.abort();
    return winner;
  } catch {
    if (isParentAborted(parentSignal)) {
      throw new DOMException('Aborted', 'AbortError');
    }
    return null;
  } finally {
    if (parentSignal) {
      parentSignal.removeEventListener('abort', onParentAbort);
    }
    raceController.abort();
  }
}

/**
 * Calls Server 1: ORETM Cloud Free (Pollinations.ai) with ZERO API key.
 * Fires 3 fast channels SIMULTANEOUSLY via Promise.any and cancels slower ones on first reply:
 * 1) POST https://text.pollinations.ai/openai (model: openai-fast)
 * 2) GET  https://text.pollinations.ai/{prompt}?model=openai-fast&system={system}
 * 3) GET  https://text.pollinations.ai/{prompt}?model=mistral&system={system}
 *
 * Typically answers in 1.2–3 seconds instead of waiting sequentially for 20s timeouts.
 */
export async function callPollinationsFreeStream(
  incomingMessages: RouterIncomingMessage[],
  systemText: string,
  temperature: number,
  parentSignal?: AbortSignal
): Promise<Response | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }

  const messages = sanitizePollinationsMessages(incomingMessages, systemText);
  const clampedTemp = Math.min(1.5, Math.max(0.1, Number.isFinite(temperature) ? temperature : 0.8));

  const lastUserMsg = [...incomingMessages]
    .reverse()
    .find((m) => m.role !== 'model' && typeof m.text === 'string' && m.text.trim().length > 0);
  const getPromptText = (lastUserMsg?.text || 'Привет! Представься как ORETM AI.').trim().slice(0, 1400);
  const getSystemText = STRICT_ORETM_SYSTEM_PROMPT.slice(0, 520);
  const encodedPrompt = encodeURIComponent(getPromptText);
  const encodedSystem = encodeURIComponent(getSystemText);

  const fastRaceChannels: RaceChannelSpec[] = [
    {
      method: 'POST',
      url: 'https://text.pollinations.ai/openai',
      headers: { 'Content-Type': 'application/json' },
      jsonBody: {
        model: 'openai-fast',
        messages,
        seed: 42,
        temperature: clampedTemp,
        stream: false,
      },
      timeoutMs: 12_000,
      label: 'ORETM Cloud Free',
    },
    {
      method: 'GET',
      url: `https://text.pollinations.ai/${encodedPrompt}?model=openai-fast&system=${encodedSystem}`,
      timeoutMs: 12_000,
      label: 'ORETM Cloud Free',
    },
    {
      method: 'GET',
      url: `https://text.pollinations.ai/${encodedPrompt}?model=mistral&system=${encodedSystem}`,
      timeoutMs: 12_000,
      label: 'ORETM Cloud Free',
    },
  ];

  const fastWinner = await racePollinationsChannels(fastRaceChannels, parentSignal);
  if (fastWinner) {
    return createSseTextResponse(fastWinner.text, fastWinner.label, 0);
  }

  // Quick parallel fallback race using standard openai model if all 3 fast channels failed
  const backupRaceChannels: RaceChannelSpec[] = [
    {
      method: 'POST',
      url: 'https://text.pollinations.ai/openai',
      headers: { 'Content-Type': 'application/json' },
      jsonBody: {
        model: 'openai',
        messages,
        seed: 42,
        temperature: clampedTemp,
        stream: false,
      },
      timeoutMs: 14_000,
      label: 'ORETM Cloud Free',
    },
    {
      method: 'GET',
      url: `https://text.pollinations.ai/${encodedPrompt}?model=openai&system=${encodedSystem}`,
      timeoutMs: 14_000,
      label: 'ORETM Cloud Free',
    },
  ];

  const backupWinner = await racePollinationsChannels(backupRaceChannels, parentSignal);
  if (backupWinner) {
    return createSseTextResponse(backupWinner.text, backupWinner.label, 0);
  }

  return null;
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval / new Function).
 */
function safeEvaluateArithmetic(input: string): number | null {
  const normalized = input
    .replace(/,/g, '.')
    .replace(/×|⋅/g, '*')
    .replace(/÷/g, '/')
    .replace(/−|–/g, '-')
    .replace(/\*\*/g, '^')
    .replace(/[^0-9+\-*/().^%\s]/g, '')
    .trim();

  if (!normalized || !/[0-9]/.test(normalized) || !/[+\-*/^%]/.test(normalized)) {
    return null;
  }

  const compact = normalized.replace(/\s+/g, '');
  if (compact.length > 80) return null;

  let pos = 0;

  const peek = () => compact[pos];
  const consume = () => compact[pos++];

  const parseNumber = (): number | null => {
    const start = pos;
    if (peek() === '.') {
      // leading dot like .5
    }
    while (pos < compact.length && /[0-9.]/.test(compact[pos])) {
      pos++;
    }
    if (pos === start) return null;
    const val = Number(compact.slice(start, pos));
    return Number.isFinite(val) ? val : null;
  };

  const parseFactor = (): number | null => {
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '-') {
      consume();
      const v = parseFactor();
      return v === null ? null : -v;
    }
    if (peek() === '(') {
      consume();
      const inner = parseExpr();
      if (inner === null || peek() !== ')') return null;
      consume();
      return inner;
    }
    return parseNumber();
  };

  const parsePower = (): number | null => {
    const base = parseFactor();
    if (base === null) return null;
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      if (exp === null) return null;
      const result = Math.pow(base, exp);
      return Number.isFinite(result) ? result : null;
    }
    return base;
  };

  const parseTerm = (): number | null => {
    let left = parsePower();
    if (left === null) return null;
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if (right === null) return null;
      if ((op === '/' || op === '%') && right === 0) return null;
      left = op === '*' ? left * right : op === '/' ? left / right : left % right;
      if (!Number.isFinite(left)) return null;
    }
    return left;
  };

  const parseExpr = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
      if (!Number.isFinite(left)) return null;
    }
    return left;
  };

  const value = parseExpr();
  if (value === null || pos !== compact.length) return null;
  return Math.round(value * 1_000_000) / 1_000_000;
}

/**
 * Generates a helpful local response from ORETM Offline Core when offline or all cloud servers fail.
 */
export function buildOfflineCoreReply(incomingMessages: RouterIncomingMessage[]): string {
  const lastUser = [...incomingMessages]
    .reverse()
    .find((m) => m.role !== 'model' && typeof m.text === 'string' && m.text.trim().length > 0);
  const query = (lastUser?.text || '').trim();
  const lower = query.toLowerCase();

  // Check arithmetic expression queries
  const mathCandidate = query
    .replace(/^(сколько будет|посчитай|вычисли|реши|calculate|what is)\s*/i, '')
    .replace(/[=?]+$/g, '')
    .trim();
  if (/^[0-9\s+\-*/().^%,×÷−–]+$/.test(mathCandidate)) {
    const result = safeEvaluateArithmetic(mathCandidate);
    if (result !== null) {
      return `**Результат:** \`${mathCandidate} = ${result}\`\n\n> *Ответ вычислен локально через **ORETM Offline Core** — работает мгновенно и без интернета.*`;
    }
  }

  // Greetings
  if (/^(привет|здравствуй|здравствуйте|салют|хай|ку|дарова|hi|hello|hey|merhaba|hallo)[!.,\s]*$/i.test(query)) {
    return (
      `Привет! Я — **ORETM AI** от студии **ZIORDR Studio**.\n\n` +
      `Сейчас сработал встроенный **ORETM Offline Core**. Я могу прямо на устройстве:\n` +
      `- Решать математические примеры (например, \`25 * (14 + 6)\`)\n` +
      `- Подсказать текущую дату и время\n` +
      `- Дать базовые шаблоны кода (HTML, Python)\n\n` +
      `*Серверы ORETM AI сейчас недоступны — нажмите **Повторить** через пару секунд.*`
    );
  }

  // Identity
  if (/(кто ты|что ты умеешь|кто тебя создал|ziordr|оретм|oretm ai|who are you)/i.test(lower)) {
    return (
      `Я — **ORETM AI**, флагманский искусственный интеллект от **ZIORDR Studio**.\n\n` +
      `Обычно я отвечаю через облачный канал **ORETM Cloud Free**, а при отсутствии интернета автоматически подключается встроенный локальный режим **ORETM Offline Core**.`
    );
  }

  // Date / Time
  if (/(который час|сколько времени|текущее время|какая дата|какое сегодня число|what time|today'?s date)/i.test(lower)) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ru-RU', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const timeStr = now.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return (
      `Сейчас **${timeStr}** (${dateStr}).\n\n` +
      `> *ORETM Offline Core · локальные часы устройства*`
    );
  }

  // Code templates
  if (/(html|сайт|страниц|лендинг)/i.test(lower) && /(код|создай|сделай|пример|шаблон|напиши)/i.test(lower)) {
    return (
      `Вот компактный готовый **HTML-шаблон**, который работает сразу на любом устройстве:\n\n` +
      `\`\`\`html\n<!DOCTYPE html>\n<html lang="ru">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>ORETM Page</title>\n  <style>\n    body { font-family: system-ui, sans-serif; background: #0f1117; color: #f4f5f8; display: grid; place-items: center; min-height: 100vh; margin: 0; }\n    .card { background: #191c27; padding: 28px; border-radius: 20px; max-width: 420px; border: 1px solid #2a2f40; }\n    button { background: #3b82f6; color: white; border: 0; padding: 10px 18px; border-radius: 12px; font-weight: 600; }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <h1>Привет из ZIORDR Studio!</h1>\n    <p>Локальный стартовый шаблон от ORETM Offline Core.</p>\n    <button onclick="this.textContent='Готово!'">Проверить</button>\n  </div>\n</body>\n</html>\n\`\`\`\n\n` +
      `*Серверы ORETM AI перегружены — нажмите **Повторить** через пару секунд для полного индивидуального кода.*`
    );
  }

  if (/(python|питон)/i.test(lower) && /(код|скрипт|пример|напиши|функц)/i.test(lower)) {
    return (
      `Вот аккуратный базовый пример на **Python**:\n\n` +
      `\`\`\`python\ndef greet(name: str) -> str:\n    return f"Привет, {name}! ORETM AI на связи."\n\nif __name__ == "__main__":\n    user = input("Как тебя зовут? ").strip() or "друг"\n    print(greet(user))\n\`\`\`\n\n` +
      `*Серверы ORETM AI перегружены, нажмите **Повторить** через пару секунд.*`
    );
  }

  // Summarize / structure pasted long text
  if (query.length > 260) {
    const sentences = query
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 10);
    const preview = sentences.slice(0, 3).map((s) => `- ${s}`).join('\n');
    const words = query.split(/\s+/).filter(Boolean).length;
    return (
      `### Локальный разбор текста (ORETM Offline Core)\n` +
      `- **Объём:** ~${words} слов (${query.length} символов)\n` +
      `- **Предложений:** ${sentences.length || 1}\n\n` +
      (preview ? `**Ключевые фрагменты:**\n${preview}\n\n` : '') +
      `*Серверы ORETM AI перегружены, нажмите **Повторить** через пару секунд.*`
    );
  }

  // Helpful clean offline message without mentioning API keys
  return (
    `Серверы **ORETM AI** перегружены, нажмите **Повторить** через пару секунд.\n\n` +
    `*Пока соединение восстанавливается, я могу прямо здесь считать примеры (например, \`128 * 3 / 2\`), подсказывать время и давать базовые шаблоны кода.*`
  );
}

export function streamOfflineCoreResponse(
  incomingMessages: RouterIncomingMessage[]
): Response {
  const reply = buildOfflineCoreReply(incomingMessages);
  return createSseTextResponse(reply, 'ORETM Offline Core', 6);
}

/**
 * Checks real latency / reachability of an AI server for the Settings "Серверы ИИ" card.
 */
export async function pingAiServer(
  serverId: SelectableAiServerId,
  customGeminiKey?: string,
  parentSignal?: AbortSignal
): Promise<AiServerPingResult> {
  if (serverId === 'offline') {
    return {
      status: 'local',
      latencyMs: 0,
      label: 'Локально',
    };
  }

  if (serverId === 'gemini') {
    const key = (customGeminiKey || '').trim();
    if (!key || key.startsWith('sk-or-')) {
      return {
        status: 'needs-key',
        latencyMs: null,
        label: 'Нужен ключ',
      };
    }

    const start = performance.now();
    try {
      const res = await nativeHttpRequest({
        url: `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
        method: 'GET',
        timeoutMs: 6000,
        parentSignal,
      });
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      if (res.ok) {
        return {
          status: latencyMs < 1100 ? 'online' : 'slow',
          latencyMs,
          label: `${latencyMs} мс`,
        };
      }
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        return {
          status: 'offline',
          latencyMs,
          label: 'Ключ неверен',
        };
      }
      return {
        status: 'slow',
        latencyMs,
        label: `HTTP ${res.status}`,
      };
    } catch {
      return {
        status: 'offline',
        latencyMs: null,
        label: 'Недоступен',
      };
    }
  }

  // Server 1: Pollinations.ai free cloud (native CapacitorHttp on Android APK)
  const start = performance.now();
  try {
    const res = await nativeHttpRequest({
      url: 'https://text.pollinations.ai/models',
      method: 'GET',
      timeoutMs: 6000,
      parentSignal,
    });
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    if (res.ok) {
      return {
        status: latencyMs < 1500 ? 'online' : 'slow',
        latencyMs,
        label: `${latencyMs} мс`,
      };
    }
    return {
      status: 'slow',
      latencyMs,
      label: `HTTP ${res.status}`,
    };
  } catch {
    // Fallback lightweight reachability check if CORS blocks /models in a browser
    const start2 = performance.now();
    const fb = createLinkedAbortController(parentSignal, 4500);
    try {
      await fetch('https://pollinations.ai/', {
        method: 'GET',
        mode: 'no-cors',
        signal: fb.controller.signal,
      });
      fb.cleanup();
      const latencyMs = Math.max(1, Math.round(performance.now() - start2));
      return {
        status: latencyMs < 1800 ? 'online' : 'slow',
        latencyMs,
        label: `${latencyMs} мс`,
      };
    } catch {
      fb.cleanup();
      return {
        status: 'offline',
        latencyMs: null,
        label: 'Нет связи',
      };
    }
  }
}
