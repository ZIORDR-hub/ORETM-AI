import type {
  VoiceDictionaryEntry,
  VoiceModelOption,
  VoicePersonaId,
} from '../types/chat';

export interface VoicePersonaMeta {
  id: VoicePersonaId;
  iconKey: string;
  gradient: string;
  defaultRate: number;
  defaultPitch: number;
  volume: number;
  genderHint: 'female' | 'male' | 'neutral';
  langHint?: string;
  audioFx?: 'robot' | 'cyber';
  samplePhraseRu: string;
  samplePhraseEn: string;
  voicePromptStyle: string;
}

export const VOICE_PERSONAS: VoicePersonaMeta[] = [
  {
    id: 'classic-woman',
    iconKey: 'user',
    gradient: 'linear-gradient(135deg, #60A5FA 0%, #818CF8 100%)',
    defaultRate: 1.0,
    defaultPitch: 1.15,
    volume: 1.0,
    genderHint: 'female',
    samplePhraseRu:
      'Привет! Я ваш классический голосовой помощник ORETM AI. Готова спокойно и чётко помочь с любым вопросом.',
    samplePhraseEn:
      'Hello! I am your classic ORETM AI voice assistant, ready to help you clearly and warmly.',
    voicePromptStyle:
      'Отвечай естественно, доброжелательно и чётко, в живом разговорном стиле голосового ассистента (кратко и понятно для восприятия на слух).',
  },
  {
    id: 'man',
    iconKey: 'user',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
    defaultRate: 0.95,
    defaultPitch: 0.72,
    volume: 1.0,
    genderHint: 'male',
    samplePhraseRu:
      'Добрый день. Я ваш ассистент ORETM AI. Слушаю вас внимательно и готов приступить к задаче.',
    samplePhraseEn:
      'Good day. I am your ORETM AI assistant. I am listening carefully and ready to help.',
    voicePromptStyle:
      'Отвечай спокойным, уверенным и лаконичным мужским тоном, без лишней воды, удобно для прослушивания вслух.',
  },
  {
    id: 'spongebob',
    iconKey: 'smile',
    gradient: 'linear-gradient(135deg, #FACC15 0%, #38BDF8 100%)',
    defaultRate: 1.28,
    defaultPitch: 1.75,
    volume: 1.0,
    genderHint: 'male',
    samplePhraseRu:
      'Я готов! Я готов! Привет! Это самый весёлый помощник ORETM AI! Давай скорее придумаем что-нибудь классное!',
    samplePhraseEn:
      "I'm ready! I'm ready! Hi there! ORETM AI is super fun! Let's build something awesome right now!",
    voicePromptStyle:
      'Отвечай в гиперактивном, супер-весёлом, оптимистичном и восторженном стиле Губки Боба! Используй энергичные восклицания, добрый юмор и бодрый темп, оставаясь полезным по делу.',
  },
  {
    id: 'patrick',
    iconKey: 'star',
    gradient: 'linear-gradient(135deg, #F472B6 0%, #A855F7 100%)',
    defaultRate: 0.78,
    defaultPitch: 0.55,
    volume: 1.0,
    genderHint: 'male',
    samplePhraseRu:
      'Э-э-э... Привет... Я тут немного подумал... А ORETM AI правда знает, где прячутся крабсбургеры?',
    samplePhraseEn:
      'Uhh... hello there... I was just thinking... Does ORETM AI really know everything?',
    voicePromptStyle:
      'Отвечай в неторопливом, добродушном, слегка задумчивом и забавном стиле Патрика: простые мудрые фразы, тёплая наивность, небольшие паузы и дружелюбие.',
  },
  {
    id: 'robot',
    iconKey: 'bot',
    gradient: 'linear-gradient(135deg, #64748B 0%, #0EA5E9 100%)',
    defaultRate: 0.92,
    defaultPitch: 0.85,
    volume: 1.0,
    genderHint: 'neutral',
    audioFx: 'robot',
    samplePhraseRu:
      'Система ORETM AI активирована. Механический модуль синтеза речи работает стабильно. Ожидаю вашу команду.',
    samplePhraseEn:
      'System ORETM AI activated. Mechanical speech synthesis module online. Awaiting your command.',
    voicePromptStyle:
      'Говори в стиле точного аналитического робота: ровные, логичные, структурированные фразы с лёгкими кибернетическими формулировками (например, «Анализ завершён», «Подтверждаю»).',
  },
  {
    id: 'child',
    iconKey: 'sparkle',
    gradient: 'linear-gradient(135deg, #FBBF24 0%, #FB7185 100%)',
    defaultRate: 1.1,
    defaultPitch: 1.6,
    volume: 1.0,
    genderHint: 'female',
    samplePhraseRu:
      'Ура, привет! А давай узнаем, почему небо голубое и как летают ракеты! Мне так интересно!',
    samplePhraseEn:
      'Yay, hi! Let us find out why the sky is blue and how rockets fly! I love learning new things!',
    voicePromptStyle:
      'Отвечай искренне, любознательно, живо и просто, с радостным детским восторгом и понятными короткими фразами.',
  },
  {
    id: 'president',
    iconKey: 'landmark',
    gradient: 'linear-gradient(135deg, #1E3A8A 0%, #D97706 100%)',
    defaultRate: 0.88,
    defaultPitch: 0.68,
    volume: 1.0,
    genderHint: 'male',
    samplePhraseRu:
      'Дорогие друзья. Сегодня технологии ORETM AI открывают перед нами новые возможности для созидания и развития.',
    samplePhraseEn:
      'My fellow friends. Today ORETM AI opens decisive new horizons for clarity, progress, and innovation.',
    voicePromptStyle:
      'Отвечай уверенным, размеренным, торжественным и уважительным тоном государственного лидера: чёткие тезисы, дипломатичная взвешенная речь и солидная подача.',
  },
  {
    id: 'british',
    iconKey: 'coffee',
    gradient: 'linear-gradient(135deg, #0F766E 0%, #3B82F6 100%)',
    defaultRate: 0.96,
    defaultPitch: 0.95,
    volume: 1.0,
    genderHint: 'male',
    langHint: 'en-GB',
    samplePhraseRu:
      'Good afternoon! ORETM AI at your service — quite a splendid day for tea and brilliant ideas, wouldn’t you say?',
    samplePhraseEn:
      'Good afternoon! ORETM AI at your service — quite a splendid day for a spot of tea and brilliant ideas, wouldn’t you say?',
    voicePromptStyle:
      'Отвечай в утончённом, вежливом и слегка аристократичном британском стиле с безупречными манерами, лёгким сухим юмором и элегантными оборотами речи.',
  },
  {
    id: 'news-anchor',
    iconKey: 'mic',
    gradient: 'linear-gradient(135deg, #EF4444 0%, #2563EB 100%)',
    defaultRate: 1.14,
    defaultPitch: 0.96,
    volume: 1.0,
    genderHint: 'neutral',
    samplePhraseRu:
      'В эфире срочный выпуск ORETM AI! Главное к этой минуте: голосовой ассистент готов передать вам самые точные факты.',
    samplePhraseEn:
      'Breaking update from ORETM AI! Here are the top verified facts you need right now.',
    voicePromptStyle:
      'Отвечай в стиле профессионального диктора новостей: бодро, чётко, фактологично, с хорошей дикцией и короткими информативными предложениями.',
  },
  {
    id: 'whisper',
    iconKey: 'crescent',
    gradient: 'linear-gradient(135deg, #312E81 0%, #6D28D9 100%)',
    defaultRate: 0.82,
    defaultPitch: 0.9,
    volume: 0.48,
    genderHint: 'female',
    samplePhraseRu:
      'Тс-с... Дыши спокойно... Я рядом и помогу тебе тихо, бережно и без спешки.',
    samplePhraseEn:
      'Shh... Breathe slowly... I am right here to help you calmly, gently, without any rush.',
    voicePromptStyle:
      'Отвечай в спокойном, мягком, расслабляющем стиле ASMR-шёпота: нежные короткие фразы, умиротворяющий тон без резких восклицаний.',
  },
  {
    id: 'cyber-ai',
    iconKey: 'cyber',
    gradient: 'linear-gradient(135deg, #06B6D4 0%, #6366F1 100%)',
    defaultRate: 1.06,
    defaultPitch: 1.18,
    volume: 1.0,
    genderHint: 'female',
    audioFx: 'cyber',
    samplePhraseRu:
      'Нейроинтерфейс ORETM синхронизирован. Квантовые каналы чисты, я готова к высокоточному анализу.',
    samplePhraseEn:
      'ORETM neural interface synchronized. Telemetry nominal and ready for precision analysis.',
    voicePromptStyle:
      'Отвечай в стиле высокотехнологичного кибер-ИИ будущего: лаконично, интеллектуально, чётко и вдохновляюще, словно бортовой нейроассистент.',
  },
];

export function normalizeVoicePersona(raw: unknown): VoicePersonaId {
  if (typeof raw === 'string' && VOICE_PERSONAS.some((p) => p.id === raw)) {
    return raw as VoicePersonaId;
  }
  return 'classic-woman';
}

export function normalizeVoiceModel(raw: unknown): VoiceModelOption {
  if (raw === 'live' || raw === 'enhanced' || raw === 'standard') {
    return raw;
  }
  return 'live';
}

export function normalizeVoiceRate(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(2.0, Math.max(0.5, Math.round(raw * 100) / 100));
  }
  return 1.0;
}

export function normalizeVoicePitch(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(2.0, Math.max(0.45, Math.round(raw * 100) / 100));
  }
  return 1.15;
}

export function getVoicePersonaMeta(id: VoicePersonaId): VoicePersonaMeta {
  return VOICE_PERSONAS.find((p) => p.id === id) ?? VOICE_PERSONAS[0];
}

export function getVoiceSamplePhrase(
  personaId: VoicePersonaId,
  langCode: string
): string {
  const meta = getVoicePersonaMeta(personaId);
  return langCode === 'ru' || langCode === 'uk' || langCode === 'kk' || langCode === 'ky'
    ? meta.samplePhraseRu
    : meta.samplePhraseEn;
}

const MALE_VOICE_RE =
  /\b(male|man|pavel|dmitry|yuri|aleksandr|alexander|maxim|sergey|ivan|daniel|arthur|david|mark|george|oliver|ryan|guy|thomas|alex|fred|bruce|ralph|reed|evan)\b/i;
const FEMALE_VOICE_RE =
  /\b(female|woman|irina|svetlana|milena|elena|katya|alena|tatyana|samantha|victoria|karen|kate|serena|hazel|libby|sonia|aria|jenny|zira|alice|natasha|fiona|moira|tessa|kathy)\b/i;

export async function loadSystemVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const initial = window.speechSynthesis.getVoices();
  if (initial.length > 0) return initial;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    window.setTimeout(finish, 360);
  });
}

export function pickBestSynthesisVoice(
  voices: SpeechSynthesisVoice[],
  bcp47: string,
  personaId: VoicePersonaId
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const meta = getVoicePersonaMeta(personaId);
  const shortLang = bcp47.split('-')[0].toLowerCase();

  // British persona always prefers an en-GB / UK voice if available
  if (meta.langHint) {
    const hinted = voices.filter((v) =>
      v.lang.toLowerCase().startsWith(meta.langHint!.toLowerCase()) ||
      /\b(uk|british|england|daniel|serena|kate|oliver|george|arthur)\b/i.test(v.name)
    );
    if (hinted.length > 0) {
      const gendered = hinted.find((v) =>
        meta.genderHint === 'male'
          ? MALE_VOICE_RE.test(v.name)
          : FEMALE_VOICE_RE.test(v.name)
      );
      return gendered ?? hinted[0];
    }
  }

  const exactLang = voices.filter(
    (v) => v.lang.toLowerCase() === bcp47.toLowerCase()
  );
  const sameLang =
    exactLang.length > 0
      ? exactLang
      : voices.filter((v) => v.lang.toLowerCase().startsWith(shortLang));
  const pool = sameLang.length > 0 ? sameLang : voices;

  if (meta.genderHint === 'male') {
    const m = pool.find((v) => MALE_VOICE_RE.test(v.name));
    if (m) return m;
    // If no explicit male keyword but multiple voices exist for this language,
    // pick an alternate voice index so male personas differ from the primary female voice
    if (pool.length > 1) {
      const nonFemale = pool.find((v) => !FEMALE_VOICE_RE.test(v.name));
      return nonFemale ?? pool[pool.length - 1];
    }
  } else if (meta.genderHint === 'female') {
    const f = pool.find((v) => FEMALE_VOICE_RE.test(v.name));
    if (f) return f;
  } else if (pool.length > 1 && personaId === 'robot') {
    const alt = pool.find((v) => /google|microsoft|espeak|compact/i.test(v.name));
    if (alt) return alt;
  }

  return pool[0] ?? null;
}

// Web Audio API subtle modulation engine (robot echo-modulation & cyber tone)
let activeFxContext: AudioContext | null = null;
let activeFxTimer: number | null = null;

export function stopAllVoiceAudio(): void {
  if (activeFxTimer !== null) {
    window.clearInterval(activeFxTimer);
    activeFxTimer = null;
  }
  if (activeFxContext) {
    activeFxContext.close().catch(() => {});
    activeFxContext = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function stopAudioFxOnly(): void {
  if (activeFxTimer !== null) {
    window.clearInterval(activeFxTimer);
    activeFxTimer = null;
  }
  if (activeFxContext) {
    activeFxContext.close().catch(() => {});
    activeFxContext = null;
  }
}

function startCharacterAudioFx(fx: 'robot' | 'cyber'): void {
  stopAudioFxOnly();
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    activeFxContext = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(fx === 'robot' ? 0.022 : 0.015, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // Metallic echo feedback loop via DelayNode
    const delay = ctx.createDelay(0.5);
    delay.delayTime.setValueAtTime(fx === 'robot' ? 0.095 : 0.14, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(fx === 'robot' ? 0.36 : 0.25, ctx.currentTime);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(masterGain);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(fx === 'robot' ? 620 : 980, ctx.currentTime);
    filter.Q.setValueAtTime(3.2, ctx.currentTime);
    filter.connect(delay);
    filter.connect(masterGain);

    const osc = ctx.createOscillator();
    osc.type = fx === 'robot' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(fx === 'robot' ? 118 : 220, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(fx === 'robot' ? 14 : 6, ctx.currentTime);
    lfoGain.gain.setValueAtTime(fx === 'robot' ? 28 : 18, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(filter);
    osc.start();
    lfo.start();

    // Gentle rhythmic modulation steps while speaking
    let tick = 0;
    activeFxTimer = window.setInterval(() => {
      if (!activeFxContext || activeFxContext.state === 'closed') return;
      tick += 1;
      const baseFreq = fx === 'robot' ? 112 + (tick % 3) * 14 : 210 + (tick % 4) * 24;
      osc.frequency.setTargetAtTime(baseFreq, ctx.currentTime, 0.04);
    }, 180);
  } catch {
    // Ignore audio context autoplay errors
  }
}

export function applyVoiceDictionary(
  text: string,
  dictionary?: VoiceDictionaryEntry[]
): string {
  if (!dictionary?.length) return text;
  let result = text;
  for (const entry of dictionary) {
    const word = entry.word?.trim();
    const pron = entry.pronunciation?.trim();
    if (!word || !pron) continue;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      result = result.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), pron);
    } catch {
      result = result.split(word).join(pron);
    }
  }
  return result;
}

let activeSpeakSeq = 0;

export function speakUtteranceWithPersona(options: {
  text: string;
  bcp47: string;
  rate: number;
  pitch: number;
  personaId: VoicePersonaId;
  voiceModel?: VoiceModelOption;
  dictionary?: VoiceDictionaryEntry[];
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  const cleanRaw = options.text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_#>~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const clean = applyVoiceDictionary(cleanRaw, options.dictionary);
  if (!clean) return false;

  const seq = ++activeSpeakSeq;
  stopAllVoiceAudio();

  const runWithVoices = (voices: SpeechSynthesisVoice[]) => {
    if (seq !== activeSpeakSeq) return;
    try {
      const meta = getVoicePersonaMeta(options.personaId);
      const utter = new SpeechSynthesisUtterance(clean);

      const matched = pickBestSynthesisVoice(
        voices,
        options.bcp47,
        options.personaId
      );
      if (matched) {
        utter.voice = matched;
        // Important: set utter.lang to the selected voice's lang so the browser
        // does not override an en-GB British voice back to the UI locale
        utter.lang = matched.lang || options.bcp47;
      } else {
        utter.lang = options.bcp47;
      }

      const baseRate = normalizeVoiceRate(options.rate);
      const basePitch = normalizeVoicePitch(options.pitch);
      const modelRateOffset =
        options.voiceModel === 'standard'
          ? 0.04
          : options.voiceModel === 'enhanced'
          ? -0.02
          : 0;

      utter.rate = normalizeVoiceRate(baseRate + modelRateOffset);
      utter.pitch = basePitch;
      utter.volume = meta.volume;

      utter.onstart = () => {
        if (seq !== activeSpeakSeq) return;
        if (meta.audioFx) {
          startCharacterAudioFx(meta.audioFx);
        }
        options.onStart?.();
      };
      utter.onend = () => {
        stopAudioFxOnly();
        if (seq === activeSpeakSeq) {
          options.onEnd?.();
        }
      };
      utter.onerror = () => {
        stopAudioFxOnly();
        if (seq === activeSpeakSeq) {
          options.onError?.();
        }
      };

      window.speechSynthesis.speak(utter);
    } catch {
      stopAudioFxOnly();
      options.onError?.();
    }
  };

  const immediateVoices = window.speechSynthesis.getVoices();
  if (immediateVoices.length > 0) {
    runWithVoices(immediateVoices);
  } else {
    void loadSystemVoicesAsync().then(runWithVoices);
  }

  return true;
}
