import type { ApiProvider, ModelTier } from '../types/chat';

export type Gemini25ModelId = 'gemini-2.5-flash-lite' | 'gemini-2.5-flash' | 'gemini-2.5-pro';
export type SelectableAiServerId = 'pollinations' | 'gemini' | 'offline';
export type AiServerPingStatus = 'idle' | 'checking' | 'online' | 'slow' | 'offline' | 'needs-key' | 'local';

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
  chunkDelayMs = 10
): Response {
  const encoder = new TextEncoder();
  const text = fullText.trim() || 'Готово.';
  const chunkSize = text.length > 800 ? 48 : text.length > 260 ? 28 : 16;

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
  const baseSystem = systemText.trim()
    ? systemText.trim()
    : 'Ты — ORETM AI от студии ZIORDR Studio. Отвечай ясно, полезно и структурно в Markdown.';

  const coreSystem = baseSystem.includes('ZIORDR Studio')
    ? baseSystem
    : `Ты — ORETM AI от студии ZIORDR Studio.\n${baseSystem}`;

  const mapped: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: coreSystem.slice(0, 3500) },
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

/**
 * Calls Server 1: ORETM Cloud Free (Pollinations.ai) without requiring any API key.
 * Returns a normalized SSE Response on success, or null so the router can auto-fallback.
 */
export async function callPollinationsFreeStream(
  incomingMessages: RouterIncomingMessage[],
  systemText: string,
  temperature: number,
  parentSignal?: AbortSignal
): Promise<Response | null> {
  const messages = sanitizePollinationsMessages(incomingMessages, systemText);
  const clampedTemp = Math.min(1.5, Math.max(0.1, Number.isFinite(temperature) ? temperature : 0.8));

  const attempts: Array<{
    url: string;
    body: Record<string, unknown>;
    timeoutMs: number;
    label: string;
  }> = [
    {
      url: 'https://text.pollinations.ai/openai',
      body: {
        messages,
        model: 'openai',
        seed: 42,
        temperature: clampedTemp,
        stream: false,
      },
      timeoutMs: 16_000,
      label: 'ORETM Cloud Free',
    },
    {
      url: 'https://text.pollinations.ai/',
      body: {
        messages,
        model: 'openai',
        seed: 42,
      },
      timeoutMs: 14_000,
      label: 'ORETM Cloud Free',
    },
    {
      url: 'https://text.pollinations.ai/openai',
      body: {
        messages: messages.slice(-6),
        model: 'mistral',
        seed: 42,
        stream: false,
      },
      timeoutMs: 12_000,
      label: 'ORETM Cloud Free (Lite)',
    },
  ];

  for (const attempt of attempts) {
    if (isParentAborted(parentSignal)) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const { controller, cleanup } = createLinkedAbortController(parentSignal, attempt.timeoutMs);
    try {
      const res = await fetch(attempt.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(attempt.body),
        signal: controller.signal,
      });

      if (!res.ok) {
        cleanup();
        continue;
      }

      const rawText = await res.text();
      cleanup();

      const extracted = extractTextFromPollinationsBody(rawText);
      if (extracted) {
        return createSseTextResponse(extracted, attempt.label, 8);
      }
    } catch (err) {
      cleanup();
      if (isParentAborted(parentSignal)) {
        throw err instanceof DOMException && err.name === 'AbortError'
          ? err
          : new DOMException('Aborted', 'AbortError');
      }
      // Timeout or network/CORS error -> silently try next endpoint
    }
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
      `Сейчас я отвечаю через встроенный **ORETM Offline Core** (локальный режим). Я могу:\n` +
      `- Решать математические примеры прямо на устройстве (например, \`25 * (14 + 6)\`)\n` +
      `- Подсказать текущую дату и время\n` +
      `- Поделиться готовыми шаблонами кода (HTML, JS, Python)\n` +
      `- Помочь с планированием и структурированием заметок\n\n` +
      `*Для полных ответов нейросети проверьте интернет или переключитесь на **Сервер 1: ORETM Cloud Free** / **Сервер 2: Gemini 2.5 Turbo** в Настройках → «Серверы ИИ».*`
    );
  }

  // Identity
  if (/(кто ты|что ты умеешь|кто тебя создал|ziordr|оретм|oretm ai|who are you)/i.test(lower)) {
    return (
      `Я — **ORETM AI**, умный ассистент от **ZIORDR Studio**.\n\n` +
      `В приложении доступны три канала работы:\n` +
      `1. **Сервер 1: ORETM Cloud Free** — работает без ключа на всех устройствах.\n` +
      `2. **Сервер 2: Gemini 2.5 Turbo** — прямой высокоскоростной доступ по вашему бесплатному ключу Google AI Studio.\n` +
      `3. **ORETM Offline Core** — встроенный офлайн-движок (активен сейчас), который страхует приложение при отсутствии сети или сбое серверов.`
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
      `*Сгенерировано через **ORETM Offline Core** — когда облачный сервер будет доступен, я смогу собрать сложный интерактивный проект под ваши детали.*`
    );
  }

  if (/(python|питон)/i.test(lower) && /(код|скрипт|пример|напиши|функц)/i.test(lower)) {
    return (
      `Вот аккуратный базовый пример на **Python**:\n\n` +
      `\`\`\`python\ndef greet(name: str) -> str:\n    return f"Привет, {name}! ORETM AI на связи."\n\nif __name__ == "__main__":\n    user = input("Как тебя зовут? ").strip() or "друг"\n    print(greet(user))\n\`\`\`\n\n` +
      `*Подключите интернет или свой ключ Gemini 2.5 в **Настройках → Серверы ИИ**, чтобы получить полноценную генерацию скриптов.*`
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
      `*Облачные серверы сейчас недоступны, поэтому выполнена локальная выжимка. Как только сеть восстановится, повторите запрос для глубокого ответа ИИ.*`
    );
  }

  // Helpful general offline answer
  const snippet = query ? `«${query.slice(0, 120)}${query.length > 120 ? '…' : ''}»` : 'ваш запрос';
  return (
    `Я получил ${snippet}, но сейчас облачные серверы ИИ временно недоступны — поэтому сработал резервный **ORETM Offline Core** (без ошибки 404).\n\n` +
    `**Что можно сделать прямо сейчас:**\n` +
    `- Проверить подключение к интернету и нажать **Повторить**\n` +
    `- Открыть **Настройки → Серверы ИИ** и проверить пинг серверов\n` +
    `- Добавить бесплатный ключ **Gemini 2.5 Flash** (за 10 секунд из Google AI Studio) для мгновенных ответов без лимитов облака\n\n` +
    `*Пока нет сети, я могу считать примеры (например, \`128 * 3 / 2\`), показывать время и давать базовые шаблоны кода.*`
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
    const { controller, cleanup } = createLinkedAbortController(parentSignal, 6000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
        {
          method: 'GET',
          signal: controller.signal,
        }
      );
      cleanup();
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
      cleanup();
      return {
        status: 'offline',
        latencyMs: null,
        label: 'Недоступен',
      };
    }
  }

  // Server 1: Pollinations.ai free cloud
  const start = performance.now();
  const { controller, cleanup } = createLinkedAbortController(parentSignal, 6000);
  try {
    const res = await fetch('https://text.pollinations.ai/models', {
      method: 'GET',
      signal: controller.signal,
    });
    cleanup();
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
    cleanup();
    // Fallback lightweight reachability check if CORS blocks /models in a strict WebView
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
