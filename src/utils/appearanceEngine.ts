import type {
  AiDepthOption,
  AnimationEffectOption,
  AppFontFamily,
  AppSettings,
  BubbleRadiusOption,
  BubbleStyleOption,
  DesignSystemOption,
  FontSizeOption,
  LoadingStyleOption,
  OretmPersonaId,
  RefreshRateOption,
  ReplyAnimationOption,
  SendAnimationOption,
  ShellStyleOption,
  UiDensityOption,
} from '../types/chat';

export const APP_FONT_FAMILIES: AppFontFamily[] = [
  'standard',
  'tech',
  'handwritten',
  'rounded',
  'mi-sans',
  'classic',
  'elegant',
];

export const LOADING_STYLE_OPTIONS: LoadingStyleOption[] = [
  'minimal',
  'neon-wave',
  'ziordr-pulse',
  'matrix',
];

export const FONT_FAMILY_STACKS: Record<
  AppFontFamily,
  { display: string; body: string; mono: string }
> = {
  standard: {
    display:
      "'Google Sans', 'Roboto', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Roboto', 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  'mi-sans': {
    display:
      "'MiSans', 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'MiSans', 'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  classic: {
    display: "'Lora', 'Merriweather', Georgia, 'Times New Roman', serif",
    body: "'Merriweather', 'Lora', Georgia, 'Times New Roman', serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  tech: {
    display: "'JetBrains Mono', 'Space Grotesk', ui-monospace, monospace",
    body: "'Space Grotesk', 'JetBrains Mono', 'Inter', sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  rounded: {
    display: "'Nunito', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Nunito', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  elegant: {
    display: "'Montserrat', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Montserrat', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  handwritten: {
    display: "'Caveat', 'Nunito', cursive, sans-serif",
    body: "'Caveat', 'Nunito', cursive, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
};

export function normalizeFontFamily(raw: unknown): AppFontFamily {
  if (
    raw === 'mi-sans' ||
    raw === 'classic' ||
    raw === 'tech' ||
    raw === 'rounded' ||
    raw === 'elegant' ||
    raw === 'handwritten'
  ) {
    return raw;
  }
  return 'standard';
}

export function normalizeLoadingStyle(raw: unknown): LoadingStyleOption {
  if (
    raw === 'neon-wave' ||
    raw === 'ziordr-pulse' ||
    raw === 'matrix'
  ) {
    return raw;
  }
  return 'minimal';
}

export function normalizeDesignSystem(raw: unknown): DesignSystemOption {
  if (
    raw === 'ios-liquid-glass' ||
    raw === 'hyperos' ||
    raw === 'harmonyos'
  ) {
    return raw;
  }
  return 'material-you';
}

export function normalizeBubbleStyle(raw: unknown): BubbleStyleOption {
  if (
    raw === 'messenger' ||
    raw === 'minimal' ||
    raw === 'glass' ||
    raw === 'neon' ||
    raw === 'cyberpunk' ||
    raw === 'gradient' ||
    raw === 'soft' ||
    raw === 'sharp' ||
    raw === 'classic'
  ) {
    return raw;
  }
  return 'material-you';
}

export function normalizeSendAnimation(raw: unknown): SendAnimationOption {
  if (raw === 'pop' || raw === 'fade-scale' || raw === 'glide' || raw === 'none') {
    return raw;
  }
  return 'slide';
}

export function normalizeReplyAnimation(raw: unknown): ReplyAnimationOption {
  if (
    raw === 'fade-scale' ||
    raw === 'type-glow' ||
    raw === 'pop' ||
    raw === 'none'
  ) {
    return raw;
  }
  return 'fade-slide';
}

export function normalizeRefreshRateHz(raw: unknown): RefreshRateOption {
  if (raw === 90 || raw === 120 || raw === 144) return raw;
  return 60;
}

export function normalizeAnimationEffect(raw: unknown): AnimationEffectOption {
  if (
    raw === 'pleasant' ||
    raw === 'smooth' ||
    raw === 'flat' ||
    raw === 'classic'
  ) {
    return raw;
  }
  return 'soft';
}

export function normalizeBlurAmount(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(30, Math.max(0, Math.round(raw)));
  }
  return 18;
}

export function normalizeShellStyle(
  raw: unknown,
  fallbackDesignSystem?: DesignSystemOption
): ShellStyleOption {
  if (raw === 'dola-dark') return 'dola-dark';
  if (raw === 'liquid-glass' || fallbackDesignSystem === 'ios-liquid-glass') {
    return 'liquid-glass';
  }
  return 'material-you';
}

export function normalizeBubbleRadius(raw: unknown): BubbleRadiusOption {
  if (raw === 'sharp' || raw === 'smooth') return raw;
  return 'standard';
}

export function normalizeUiDensity(raw: unknown): UiDensityOption {
  if (raw === 'compact' || raw === 'spacious') return raw;
  return 'normal';
}

export function normalizeFontSizeOption(raw: unknown): FontSizeOption {
  if (raw === 'small' || raw === 'large') return raw;
  return 'medium';
}

export function normalizeAiDepth(raw: unknown): AiDepthOption {
  if (raw === 'fast' || raw === 'deep') return raw;
  return 'balanced';
}

export function normalizeOretmPersona(raw: unknown): OretmPersonaId {
  if (
    raw === 'standard' ||
    raw === 'universal-genius' ||
    raw === 'programmer' ||
    raw === 'translator' ||
    raw === 'ziordr-comedian' ||
    raw === 'denis-geographer' ||
    raw === 'artem-astronomer' ||
    raw === 'toxic-critic' ||
    raw === 'mentor' ||
    raw === 'techno-genius' ||
    raw === 'philosopher'
  ) {
    return raw;
  }
  return 'classic';
}

const EFFECT_TIMING: Record<
  AnimationEffectOption,
  { bezierCss: string; bezierTuple: [number, number, number, number]; scale: number }
> = {
  soft: {
    bezierCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
    bezierTuple: [0.22, 1, 0.36, 1],
    scale: 1.0,
  },
  pleasant: {
    bezierCss: 'cubic-bezier(0.34, 1.38, 0.64, 1)',
    bezierTuple: [0.34, 1.38, 0.64, 1],
    scale: 1.04,
  },
  smooth: {
    bezierCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
    bezierTuple: [0.22, 1, 0.36, 1],
    scale: 1.08,
  },
  flat: {
    bezierCss: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bezierTuple: [0.4, 0, 0.2, 1],
    scale: 0.85,
  },
  classic: {
    bezierCss: 'cubic-bezier(0.2, 0, 0, 1)',
    bezierTuple: [0.2, 0, 0, 1],
    scale: 1.0,
  },
};

export function getMotionDurationSeconds(
  hz: RefreshRateOption,
  effect: AnimationEffectOption
): number {
  // 60Hz -> 150ms crisp battery-saver, 90Hz -> 240ms balanced, 120/144Hz -> 360ms silky
  const baseSec = hz === 144 || hz === 120 ? 0.36 : hz === 90 ? 0.24 : 0.15;
  const multiplier = EFFECT_TIMING[effect]?.scale ?? 1.0;
  return Number((baseSec * multiplier).toFixed(3));
}

export function getMotionEaseTuple(
  effect: AnimationEffectOption,
  hz?: RefreshRateOption
): [number, number, number, number] {
  if (hz === 120 || hz === 144) {
    if (effect === 'pleasant') return [0.34, 1.38, 0.64, 1];
    return [0.22, 1, 0.36, 1];
  }
  if (hz === 60 && effect === 'soft') {
    return [0.4, 0, 0.2, 1];
  }
  return EFFECT_TIMING[effect]?.bezierTuple ?? [0.22, 1, 0.36, 1];
}

export function getDesignSystemPresetDefaults(
  ds: DesignSystemOption
): Partial<AppSettings> {
  switch (ds) {
    case 'ios-liquid-glass':
      return {
        designSystem: ds,
        bubbleStyle: 'messenger',
        glassBlur: true,
        blurAmount: 20,
        glowEffect: true,
        prettyEffects: true,
        sendAnimation: 'pop',
        replyAnimation: 'fade-scale',
      };
    case 'hyperos':
      return {
        designSystem: ds,
        bubbleStyle: 'material-you',
        glassBlur: true,
        blurAmount: 16,
        glowEffect: true,
        prettyEffects: true,
        sendAnimation: 'slide',
        replyAnimation: 'fade-slide',
      };
    case 'harmonyos':
      return {
        designSystem: ds,
        bubbleStyle: 'minimal',
        glassBlur: false,
        blurAmount: 10,
        glowEffect: false,
        prettyEffects: false,
        sendAnimation: 'fade-scale',
        replyAnimation: 'fade-scale',
      };
    case 'material-you':
    default:
      return {
        designSystem: 'material-you',
        bubbleStyle: 'material-you',
        glassBlur: false,
        blurAmount: 14,
        glowEffect: true,
        prettyEffects: true,
        sendAnimation: 'slide',
        replyAnimation: 'fade-slide',
      };
  }
}

export function applyAppearanceAttributes(
  settings: Pick<
    AppSettings,
    | 'designSystem'
    | 'bubbleStyle'
    | 'refreshRateHz'
    | 'animationEffect'
    | 'glassBlur'
    | 'blurAmount'
    | 'glowEffect'
    | 'paperGrain'
    | 'prettyEffects'
    | 'fontFamily'
    | 'incognitoMode'
    | 'chatBackgroundId'
  > & {
    batterySaver60Hz?: boolean;
    loadingStyle?: LoadingStyleOption;
    shellStyle?: ShellStyleOption;
    bubbleRadius?: BubbleRadiusOption;
    uiDensity?: UiDensityOption;
    fontSize?: FontSizeOption;
    animatedBgId?: string;
    animatedBgScope?: string;
  }
) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const batterySaver = Boolean(settings.batterySaver60Hz);
  const dsRaw = normalizeDesignSystem(settings.designSystem);
  const shellStyle = normalizeShellStyle(settings.shellStyle, dsRaw);
  const ds: DesignSystemOption =
    shellStyle === 'liquid-glass' && dsRaw === 'material-you'
      ? 'ios-liquid-glass'
      : dsRaw;
  const hz = batterySaver ? 60 : normalizeRefreshRateHz(settings.refreshRateHz);
  const effect = normalizeAnimationEffect(settings.animationEffect);
  const bubble = normalizeBubbleStyle(settings.bubbleStyle);
  const bubbleRadius = normalizeBubbleRadius(settings.bubbleRadius);
  const uiDensity = normalizeUiDensity(settings.uiDensity);
  const fontSize = normalizeFontSizeOption(settings.fontSize);
  const fontFamily = normalizeFontFamily(settings.fontFamily);
  const fontStack = FONT_FAMILY_STACKS[fontFamily];
  const blurPx =
    shellStyle === 'liquid-glass'
      ? Math.max(24, normalizeBlurAmount(settings.blurAmount))
      : normalizeBlurAmount(settings.blurAmount);
  const effectiveBlurPx =
    !batterySaver && (settings.glassBlur || shellStyle === 'liquid-glass')
      ? blurPx
      : 0;

  const durationSec = getMotionDurationSeconds(hz, effect);
  const durationMs = Math.round(durationSec * 1000);
  const easeTuple = getMotionEaseTuple(effect, hz);
  const easeCss = `cubic-bezier(${easeTuple.join(', ')})`;

  const cardRadius =
    shellStyle === 'dola-dark'
      ? '22px'
      : ds === 'hyperos'
      ? '28px'
      : ds === 'ios-liquid-glass' || shellStyle === 'liquid-glass'
      ? '24px'
      : ds === 'harmonyos'
      ? '18px'
      : '24px';

  const bubbleRadiusPx =
    bubbleRadius === 'sharp' ? '12px' : bubbleRadius === 'smooth' ? '30px' : '22px';
  const densityScale =
    uiDensity === 'compact' ? '0.86' : uiDensity === 'spacious' ? '1.14' : '1';
  const fontScale =
    fontSize === 'small' ? '0.93' : fontSize === 'large' ? '1.08' : '1';

  root.style.setProperty('--font-display', fontStack.display);
  root.style.setProperty('--font-body', fontStack.body);
  root.style.setProperty('--font-mono', fontStack.mono);
  root.style.setProperty('--m3-anim-duration', `${durationMs}ms`);
  root.style.setProperty('--m3-anim-ease', easeCss);
  root.style.setProperty('--m3-blur-px', `${effectiveBlurPx}px`);
  root.style.setProperty('--m3-card-radius', cardRadius);
  root.style.setProperty('--m3-bubble-radius', bubbleRadiusPx);
  root.style.setProperty('--m3-density-scale', densityScale);
  root.style.setProperty('--m3-font-scale', fontScale);

  root.dataset.fontFamily = fontFamily;
  root.dataset.fontSize = fontSize;
  root.dataset.loadingStyle = normalizeLoadingStyle(settings.loadingStyle);
  root.dataset.incognito = settings.incognitoMode ? 'on' : 'off';
  root.dataset.batterySaver = batterySaver ? 'on' : 'off';
  root.dataset.designSystem = ds;
  root.dataset.shellStyle = shellStyle;
  root.dataset.bubbleRadius = bubbleRadius;
  root.dataset.uiDensity = uiDensity;
  root.dataset.refreshHz = String(hz);
  root.dataset.animationEffect = effect;
  root.dataset.bubbleStyle = bubble;
  root.dataset.glassBlur = effectiveBlurPx > 0 ? 'on' : 'off';
  root.dataset.glowEffect = !batterySaver && settings.glowEffect ? 'on' : 'off';
  root.dataset.paperGrain = !batterySaver && settings.paperGrain ? 'on' : 'off';
  root.dataset.prettyEffects = !batterySaver && settings.prettyEffects ? 'on' : 'off';
  root.dataset.animatedBg =
    !settings.incognitoMode && settings.animatedBgScope && settings.animatedBgScope !== 'off'
      ? settings.animatedBgId || 'aurora-live'
      : 'off';
  root.dataset.chatBg = settings.incognitoMode
    ? 'none'
    : settings.chatBackgroundId || 'none';
}
