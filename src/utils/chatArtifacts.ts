import type { LiveArtifactData } from '../types/chat';

interface FencedCodeBlock {
  lang: string;
  code: string;
}

function extractFencedCodeBlocks(markdown: string): FencedCodeBlock[] {
  const blocks: FencedCodeBlock[] = [];
  const regex = /```([a-zA-Z0-9_-]*)[ \t]*\r?\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null = regex.exec(markdown);
  while (match !== null) {
    blocks.push({
      lang: (match[1] || '').toLowerCase().trim(),
      code: match[2] || '',
    });
    match = regex.exec(markdown);
  }
  return blocks;
}

function sanitizeTitleText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

function inferTitleFromHtml(html: string, fallback = 'Живой Артефакт'): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch?.[1]) {
    const cleaned = sanitizeTitleText(titleMatch[1]);
    if (cleaned) return cleaned;
  }
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match?.[1]) {
    const cleaned = sanitizeTitleText(h1Match[1]);
    if (cleaned) return cleaned;
  }
  const h2Match = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
  if (h2Match?.[1]) {
    const cleaned = sanitizeTitleText(h2Match[1]);
    if (cleaned) return cleaned;
  }
  return fallback;
}

function wrapFragmentIntoStandaloneHtml(bodyHtml: string, extraCss = '', extraJs = '', title = 'ORETM Live Artifact'): string {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #f8fafc;
    }
    body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;
    }
    ${extraCss}
  </style>
</head>
<body>
${bodyHtml}
${extraJs ? `<script>\n${extraJs}\n</script>` : ''}
</body>
</html>`;
}

function isRunnableHtmlSnippet(code: string, lang: string, forceDetect = false): boolean {
  const trimmed = code.trim();
  if (!trimmed || trimmed.length < 24) return false;
  if (lang === 'oretm_map' || lang === 'oretm_music' || lang === 'oretm_shopping') {
    return false;
  }
  const hasFullDoc = /<!doctype\s+html|<html[\s>]/i.test(trimmed);
  const hasInteractiveMarkup =
    /<(div|main|section|canvas|button|input|form|svg|table|h1|h2|style|script)\b/i.test(trimmed);

  if (lang === 'html' || lang === 'htm') {
    return hasFullDoc || hasInteractiveMarkup;
  }
  if (lang === 'svg' || lang === 'xml') {
    return /<svg[\s>]/i.test(trimmed);
  }
  if (forceDetect && !lang) {
    return hasFullDoc || (hasInteractiveMarkup && /<\/[a-z]+>/i.test(trimmed));
  }
  return false;
}

export function extractLiveArtifactFromText(
  text: string,
  options?: { idSeed?: string; artifactModeHint?: boolean }
): LiveArtifactData | null {
  if (!text || text.trim().length < 20) return null;

  const blocks = extractFencedCodeBlocks(text);
  const id = options?.idSeed || `artifact-${Date.now()}`;

  // 1. Direct HTML / SVG block
  const htmlBlock = blocks.find((b) =>
    isRunnableHtmlSnippet(b.code, b.lang, Boolean(options?.artifactModeHint))
  );

  // Also grab optional companion CSS / JS blocks if the model split HTML + CSS + JS
  const cssBlocks = blocks.filter((b) => b.lang === 'css').map((b) => b.code);
  const jsBlocks = blocks
    .filter((b) => b.lang === 'js' || b.lang === 'javascript')
    .map((b) => b.code);

  if (htmlBlock) {
    const raw = htmlBlock.code.trim();
    if (htmlBlock.lang === 'svg' || /^<svg[\s>]/i.test(raw)) {
      const wrappedSvg = wrapFragmentIntoStandaloneHtml(
        `<div style="display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 32px);">${raw}</div>`,
        cssBlocks.join('\n'),
        jsBlocks.join('\n'),
        'SVG Визуализация'
      );
      return {
        id,
        title: 'Интерактивная SVG-графика',
        html: wrappedSvg,
        rawCode: raw,
        language: 'svg',
      };
    }

    const isFullDocument = /<!doctype\s+html|<html[\s>]/i.test(raw);
    let compiledHtml = raw;
    if (!isFullDocument) {
      compiledHtml = wrapFragmentIntoStandaloneHtml(
        raw,
        cssBlocks.join('\n'),
        jsBlocks.join('\n'),
        inferTitleFromHtml(raw)
      );
    } else if (cssBlocks.length > 0 || jsBlocks.length > 0) {
      if (cssBlocks.length > 0 && compiledHtml.includes('</head>')) {
        compiledHtml = compiledHtml.replace(
          '</head>',
          `<style>\n${cssBlocks.join('\n')}\n</style>\n</head>`
        );
      }
      if (jsBlocks.length > 0 && compiledHtml.includes('</body>')) {
        compiledHtml = compiledHtml.replace(
          '</body>',
          `<script>\n${jsBlocks.join('\n')}\n</script>\n</body>`
        );
      }
    }

    const combinedRaw = [
      raw,
      ...cssBlocks.map((c) => `/* CSS */\n${c}`),
      ...jsBlocks.map((j) => `// JS\n${j}`),
    ].join('\n\n');

    return {
      id,
      title: inferTitleFromHtml(compiledHtml, 'Интерактивный веб-артефакт'),
      html: compiledHtml,
      rawCode: combinedRaw,
      language: cssBlocks.length > 0 || jsBlocks.length > 0 ? 'web' : 'html',
    };
  }

  // 2. Fallback: raw unfenced <!DOCTYPE html> ... </html> inside artifact response
  if (options?.artifactModeHint) {
    const docMatch = text.match(/(<!doctype\s+html[\s\S]*?<\/html>)/i);
    if (docMatch?.[1]) {
      const html = docMatch[1].trim();
      return {
        id,
        title: inferTitleFromHtml(html, 'Живой Артефакт'),
        html,
        rawCode: html,
        language: 'html',
      };
    }
  }

  return null;
}

export function stripPrimaryArtifactBlockForSummary(text: string): string {
  const withoutHtml = text
    .replace(/```(?:html|htm|svg)[ \t]*\r?\n[\s\S]*?```/gi, '')
    .replace(/<!doctype\s+html[\s\S]*?<\/html>/gi, '')
    .trim();
  return withoutHtml;
}
