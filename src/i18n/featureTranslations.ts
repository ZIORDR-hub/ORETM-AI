import type {
  AnimationEffectOption,
  AppFontFamily,
  BubbleStyleOption,
  DesignSystemOption,
  ImageStylePresetId,
  LoadingStyleOption,
  RefreshRateOption,
  ReplyAnimationOption,
  ResponseLanguage,
  SendAnimationOption,
  VoiceModelOption,
  VoicePersonaId,
} from '../types/chat';

export interface FeatureI18n {
  // 4 new smart modes
  mapMode: string;
  mapPlaceholder: string;
  musicMode: string;
  musicPlaceholder: string;
  shoppingMode: string;
  shoppingPlaceholder: string;
  gifMode: string;
  gifPlaceholder: string;
  creatingGif: string;
  openGoogleMaps: string;
  openOsm: string;
  coordinatesLabel: string;
  youtubeMusicBtn: string;
  spotifyBtn: string;
  findProductBtn: string;
  gifPlaying: string;
  gifPaused: string;
  gifFrameOf: string; // "{curr}/{total}"
  downloadGif: string;
  smartToolsHeader: string;

  // Image styles library
  imageStylesNavTitle: string;
  imageStylesNavSubtitle: string;
  imageStylesBannerTitle: string;
  imageStylesBannerDesc: string;
  imageStyleQuickBtn: string;
  imageStyleNone: string;
  imageStyleNoneDesc: string;
  imageStyleCustomTitle: string;
  imageStyleCustomDesc: string;
  imageStyleCustomPlaceholder: string;
  imageStyleCustomSave: string;
  imageStyleCustomSaved: string;
  imageStyleActiveBadge: string;
  imageStyleLabels: Record<Exclude<ImageStylePresetId, 'none' | 'custom'>, { title: string; subtitle: string }>;

  // Design System, Textures & Motion Engine
  designSystemTitle: string;
  designSystemDesc: string;
  designSystems: Record<DesignSystemOption, { title: string; badge: string; desc: string }>;
  texturesTitle: string;
  texturesDesc: string;
  blurAmountTitle: string;
  blurAmountDesc: string;
  glowEffectTitle: string;
  glowEffectDesc: string;
  paperGrainTitle: string;
  paperGrainDesc: string;
  appearAnimTitle: string;
  appearAnimDesc: string;
  replayLabel: string;
  refreshRateDescriptions: Record<RefreshRateOption, { tag: string; desc: string }>;

  // Animations & Effects
  animationsNavTitle: string;
  animationsNavSubtitle: string;
  bubbleStyleTitle: string;
  bubbleStyleDesc: string;
  bubbleStyles: Record<BubbleStyleOption, string>;
  sendAnimTitle: string;
  sendAnims: Record<SendAnimationOption, string>;
  replyAnimTitle: string;
  replyAnims: Record<ReplyAnimationOption, string>;
  refreshRateTitle: string;
  refreshRateDesc: string;
  animEffectTitle: string;
  animEffectDesc: string;
  animEffects: Record<AnimationEffectOption, { label: string; desc: string }>;
  glassBlurTitle: string;
  glassBlurDesc: string;
  prettyEffectsTitle: string;
  prettyEffectsDesc: string;

  // Misc UI localization fixes
  messageMenuLabel: string;
  yourMessageLabel: string;
  attachmentLabel: string;
  videoBetaLabel: string;
  sourceFallback: string;
  showEarlierMessages: string; // uses {count}
  banRemainingMsg: string; // uses {time}
  banLockedNotice: string; // uses {count} and {time}
  fileReadError: string;
  onlyImagesOrDocs: string;
  maxFileSizeNotice: string;
  byteUnit: string;
  kbUnit: string;
  mbUnit: string;
  modelAutoFree: string;
  aiMapBadge: string;
  musicBadge: string;
  shoppingBadge: string;
  gifBadge: string;

  // Desktop Mode & Voice Live
  desktopModeTitle: string;
  desktopModeDesc: string;
  voiceLiveBtnLabel: string;
  voiceLiveTitle: string;
  voiceLiveListening: string;
  voiceLiveThinking: string;
  voiceLiveSpeaking: string;
  voiceLiveMuted: string;
  voiceLiveTapToSpeak: string;
  voiceLiveCameraOn: string;
  voiceLiveCameraOff: string;
  voiceLiveFlipCamera: string;
  voiceLiveMuteLabel: string;
  voiceLiveUnmuteLabel: string;
  voiceLiveWriteMsg: string;
  voiceLiveEndCall: string;
  voiceLiveTypeFallbackPlaceholder: string;
  voiceLivePermissionErr: string;

  // Assistant Voice Settings & Personas
  voiceSectionTitle: string;
  voicePersonaTitle: string;
  voicePersonaDesc: string;
  voicePitchLabel: string;
  voiceAutoSendTitle: string;
  voiceAutoSendDesc: string;
  voiceAutoReadChatTitle: string;
  voiceAutoReadChatDesc: string;
  voicePreviewBtn: string;
  voiceStopPreviewBtn: string;
  voicePreviewSample: string;
  voicePersonas: Record<VoicePersonaId, { title: string; subtitle: string }>;

  // Voice Screen (Android 15 Material You structure)
  voiceModelTitle: string;
  voiceModels: Record<VoiceModelOption, { title: string; desc: string }>;
  voiceRowVoice: string;
  voiceRowLanguage: string;
  voiceLanguageAuto: string;
  voiceRowDictionary: string;
  voiceDictionaryDesc: string;
  voiceDictionaryWordPlaceholder: string;
  voiceDictionaryPronPlaceholder: string;
  voiceDictionaryEmpty: string;
  voiceRowHistory: string;
  voiceHistoryDesc: string;
  voiceHistoryEmpty: string;
  voiceHistoryClearBtn: string;
  voiceBackgroundTitle: string;
  voiceBackgroundDesc: string;
  voiceDefaultAssistantTitle: string;
  voiceDefaultAssistantDesc: string;
  voiceDefaultAssistantStepsTitle: string;
  voiceDefaultAssistantSteps: string[];
  voiceSystemVoiceLabel: string;
  voiceSystemVoicesLoading: string;

  // Security Screen
  securityRecsHeader: string;
  securityPasskeyAddTitle: string;
  securityPasskeyAddedSub: string;
  securityPasskeyMissingSub: string;
  securityDevicesCheckTitle: string;
  securityDevicesCheckSub: string;
  securitySignInHeader: string;
  securityKeysTitle: string;
  securityAddBtn: string;
  securityPasskeyAddedToast: string;
  securityLockedChatsHeader: string;
  securityPinTitle: string;
  securityPinSetSub: string;
  securityPinUnsetSub: string;
  securityPinSetBtn: string;
  securityPinChangeBtn: string;
  securityPinRemoveBtn: string;
  securityPinEnterLabel: string;
  securityPinWrongError: string;
  securityPinUnlockTitle: string;
  securityLockedChatsListTitle: string;
  securityLockedBadge: string;
  securityLockChatBtn: string;
  securityUnlockChatBtn: string;
  securityMfaHeader: string;
  securityMfaAppTitle: string;
  securityMfaSmsTitle: string;
  securityMfaOff: string;
  securityMfaOn: string;
  securityMfaSmsPhonePlaceholder: string;
  securitySessionsHeader: string;
  securityActiveSessionsTitle: string;
  securityCurrentDeviceSub: string;

  // Integrations & Memory Import
  integrationsTitle: string;
  integrationsSubtitle: string;
  integrationsServicesHeader: string;
  integrationsModulesHeader: string;
  integrationEmailTitle: string;
  integrationCalendarTitle: string;
  integrationContactsTitle: string;
  integrationWalletTitle: string;
  integrationPasswordsTitle: string;
  integrationConnectStatus: string;
  integrationConnectedStatus: string;
  integrationSoonBadge: string;
  integrationConnectBtn: string;
  integrationDisconnectBtn: string;
  integrationSaveBtn: string;
  integrationEmailPlaceholder: string;
  integrationEmailHint: string;
  integrationCalendarHint: string;
  integrationContactsHint: string;
  integrationWalletHint: string;
  integrationWalletNotifyBtn: string;
  integrationWalletNotified: string;
  integrationPasswordsHint: string;
  integrationPasswordSitePlaceholder: string;
  integrationPasswordUserPlaceholder: string;
  integrationPasswordSecretPlaceholder: string;
  integrationPasswordAddBtn: string;
  integrationPasswordEmpty: string;
  integrationItemsOne: string;
  integrationItemsFew: string;
  integrationItemsMany: string;
  integrationsMapTitle: string;
  integrationsMapDesc: string;
  integrationsMusicTitle: string;
  integrationsMusicDesc: string;
  integrationsShoppingTitle: string;
  integrationsShoppingDesc: string;
  integrationsCodeTitle: string;
  integrationsCodeDesc: string;
  integrationsNotesTitle: string;
  integrationsNotesDesc: string;
  memoryImportTitle: string;
  memoryImportSubtitle: string;
  memoryImportPasteLabel: string;
  memoryImportPastePlaceholder: string;
  memoryImportFileBtn: string;
  memoryImportApplyBtn: string;
  memoryImportSuccess: string; // uses {count}
  memoryImportFoundBadge: string; // uses {count}
  memoryImportStoredHeader: string; // uses {count}
  memoryImportQuickTemplates: string;

  // Interface Fonts & Incognito Mode
  fontFamilyTitle: string;
  fontFamilyDesc: string;
  fontPreviewSampleTitle: string;
  fontPreviewSampleBody: string;
  fontFamilies: Record<AppFontFamily, { title: string; subtitle: string; badge: string }>;
  loadingStyleTitle: string;
  loadingStyleDesc: string;
  loadingStyles: Record<LoadingStyleOption, { title: string; subtitle: string; badge: string }>;
  incognitoToggleLabel: string;
  incognitoDrawerDesc: string;
  incognitoActiveBadge: string;
  incognitoActiveHint: string;

  // AI Camera (Google Lens style)
  aiCameraBtnLabel: string;
  aiCameraTitle: string;
  aiCameraSubtitle: string;
  aiCameraModeIdentify: string;
  aiCameraModeTranslate: string;
  aiCameraModeSolve: string;
  aiCameraModeCustom: string;
  aiCameraCustomPlaceholder: string;
  aiCameraGalleryBtn: string;
  aiCameraFlipBtn: string;
  aiCameraCaptureBtn: string;
  aiCameraAnalyzing: string;
  aiCameraNewShot: string;
  aiCameraContinueChat: string;
  aiCameraNoAccess: string;
  aiCameraOpenGalleryHint: string;
  aiCameraBadge: string;
}

const RU_FEATURES: FeatureI18n = {
  mapMode: 'ИИ-Карта',
  mapPlaceholder: 'Введите адрес, город или место (например: Кафе во Фрайберге)...',
  musicMode: 'Музыка',
  musicPlaceholder: 'Найдите трек, исполнителя или похожую музыку...',
  shoppingMode: 'Магазины',
  shoppingPlaceholder: 'Какой товар сравнить или в каком магазине найти?...',
  gifMode: 'Создать GIF',
  gifPlaceholder: 'Опишите анимацию или стикер-GIF...',
  creatingGif: 'Генерирую кадры анимации GIF...',
  openGoogleMaps: 'Открыть в Google Картах',
  openOsm: 'OpenStreetMap',
  coordinatesLabel: 'Координаты',
  youtubeMusicBtn: 'YouTube Music',
  spotifyBtn: 'Spotify',
  findProductBtn: 'Найти товар',
  gifPlaying: 'GIF воспроизводится',
  gifPaused: 'Пауза',
  gifFrameOf: 'Кадр {curr}/{total}',
  downloadGif: 'Скачать GIF',
  smartToolsHeader: 'Умный поиск и GIF',

  imageStylesNavTitle: 'Создать изображение',
  imageStylesNavSubtitle: 'Библиотека из 18 стилей генерации',
  imageStylesBannerTitle: 'Библиотека стилей (18 стилей)',
  imageStylesBannerDesc: 'Выбранный стиль автоматически добавляет профессиональные теги к запросу при создании фото или GIF.',
  imageStyleQuickBtn: 'Стиль',
  imageStyleNone: 'Без стиля (Просто описание)',
  imageStyleNoneDesc: 'Отправляет ваш запрос напрямую в генератор без лишних тегов',
  imageStyleCustomTitle: 'Свой стиль',
  imageStyleCustomDesc: 'Опишите ваш собственный стиль — он сохранится как пресет',
  imageStyleCustomPlaceholder: 'Например: в стиле советских открыток, масляная живопись, теплый свет',
  imageStyleCustomSave: 'Сохранить пресет',
  imageStyleCustomSaved: 'Пресет сохранён',
  imageStyleActiveBadge: 'Выбран',
  imageStyleLabels: {
    stickers: { title: 'Стикеры', subtitle: 'Белая обводка, вырезка, вектор' },
    schema: { title: 'В виде схемы', subtitle: 'Инфографика, чертёж, структура' },
    timeline: { title: 'Хронология', subtitle: 'Таймлайн-иллюстрация по шагам' },
    anime: { title: 'Аниме', subtitle: 'Выразительный японский арт' },
    graffiti: { title: 'Граффити', subtitle: 'Уличный стрит-арт и спрей' },
    graphics: { title: 'Графика', subtitle: 'Современный цифровой арт' },
    handdrawn: { title: 'От руки', subtitle: 'Живой авторский скетч' },
    pencil: { title: 'Карандаш', subtitle: 'Графитовый рисунок на бумаге' },
    pen: { title: 'Ручка', subtitle: 'Чёткий чернильный скетч' },
    cartoon: { title: 'Мультяшный стиль', subtitle: '3D-анимация Pixar / Disney' },
    cutaway: { title: 'В разрезе', subtitle: 'Изометрический разрез объекта' },
    threeD: { title: '3D', subtitle: 'Объёмный Octane Render' },
    upscale: { title: 'Улучшение качества', subtitle: '8K Ultra HD и высокая детализация' },
    retro90s: { title: 'Стиль 90-х', subtitle: 'Ретро VHS и тёплая эстетика 90-х' },
    cyberpunk: { title: 'Киберпанк', subtitle: 'Неон, дождь и футуризм' },
    pixelart: { title: 'Пиксель-арт', subtitle: 'Чёткая ретро-пиксельная сцена' },
    watercolor: { title: 'Акварель', subtitle: 'Воздушные переливы краски' },
    cinematic: { title: 'Кинематографичный кадр', subtitle: 'Киноплёнка 35мм и драматичный свет' },
  },

  designSystemTitle: 'Стиль Помощника',
  designSystemDesc: 'Фирменная оболочка ОС с мгновенной перестройкой интерфейса и пресетом текстур',
  designSystems: {
    'material-you': {
      title: 'Material You',
      badge: 'Android 15',
      desc: 'Матовые пастельные карточки, крупное скругление 24px, мягкие контуры без теней.',
    },
    'ios-liquid-glass': {
      title: 'iOS 18 / 26',
      badge: 'Liquid Glass',
      desc: 'Полупрозрачное матовое стекло, тонкие блики по краям панелей и «хвостики» пузырей.',
    },
    hyperos: {
      title: 'HyperOS 3 / 4',
      badge: 'Xiaomi',
      desc: 'Сверхгладкие скругления 28px, динамические ореолы вокруг кнопок и воздушная типографика.',
    },
    harmonyos: {
      title: 'HarmonyOS',
      badge: 'Huawei',
      desc: 'Чистый пространственный минимализм, контрастные карточки, акцентные кольца и плавная инерция.',
    },
  },
  texturesTitle: 'Текстуры дизайна',
  texturesDesc: 'Глубина стекла, диффузное свечение и тактильная бумага',
  blurAmountTitle: 'Сила блюра (Blur)',
  blurAmountDesc: 'Регулировка размытия под шапкой, шторкой и капсулой ввода (0–30 px)',
  glowEffectTitle: 'Глюр / Неоновое свечение',
  glowEffectDesc: 'Мягкое акцентное сияние вокруг активных кнопок и поля ввода',
  paperGrainTitle: 'Зернистость / Текстура бумаги',
  paperGrainDesc: 'Деликатный тактильный микрошум поверх фона приложения',
  appearAnimTitle: 'Анимация появления сообщений и окон',
  appearAnimDesc: 'Живой характер появления пузырей чата, диалогов и карточек',
  replayLabel: 'Повторить',
  refreshRateDescriptions: {
    60: { tag: 'Экономия', desc: 'Чёткие и быстрые переходы · 150 мс' },
    90: { tag: 'Баланс', desc: 'Мягкая повседневная плавность · 240 мс' },
    120: { tag: 'Ультра', desc: 'Шёлковая пружина + GPU · 360 мс' },
    144: { tag: 'Максимум', desc: 'Флагманская кривая + GPU · 360 мс' },
  },

  animationsNavTitle: 'Анимация и движок',
  animationsNavSubtitle: 'Пузыри, переходы, 60–144 Гц и эффекты',
  bubbleStyleTitle: 'Стиль пузырей чата',
  bubbleStyleDesc: 'Форма и фактура сообщений в диалоге',
  bubbleStyles: {
    'material-you': 'Стандартные капсулы',
    messenger: 'С хвостиком',
    minimal: 'Минималистичные карточки',
    glass: 'Объемное стекло',
    neon: 'Неон',
    cyberpunk: 'Киберпанк',
    gradient: 'Градиенты',
    soft: 'Мягкий',
    sharp: 'Чёткий',
    classic: 'Классический',
  },
  sendAnimTitle: 'Анимация отправления текста',
  sendAnims: {
    slide: 'Плавное всплытие',
    pop: 'Пружина (Bounce)',
    'fade-scale': 'Растворение (Scale)',
    glide: 'Плавное скольжение',
    none: 'Без анимации',
  },
  replyAnimTitle: 'Анимация ответа ИИ',
  replyAnims: {
    'fade-slide': 'Плавное всплытие',
    'fade-scale': 'Растворение (Scale)',
    'type-glow': 'Волна свечения',
    pop: 'Пружина (Bounce)',
    none: 'Без анимации',
  },
  refreshRateTitle: 'Плавность / Герцы (Hz)',
  refreshRateDesc: 'Скорость, кривая и GPU-ускорение под частоту вашего экрана',
  animEffectTitle: 'Эффект анимаций',
  animEffectDesc: 'Характер кривой движения во всём приложении',
  animEffects: {
    soft: { label: 'Мягкий', desc: 'Спокойное замедление без резких скачков' },
    pleasant: { label: 'Приятный', desc: 'Лёгкий живой отскок Material You' },
    smooth: { label: 'Плавный', desc: 'Длинное шёлковое скольжение' },
    flat: { label: 'Плоский', desc: 'Быстрый и строгий отклик без отскока' },
    classic: { label: 'Классический', desc: 'Стандартная кривая Android 15' },
  },
  glassBlurTitle: 'Эффект стекла и Блюр',
  glassBlurDesc: 'Матовое полупрозрачное стекло для шапки, шторки и панели ввода',
  prettyEffectsTitle: 'Красивые Эффекты',
  prettyEffectsDesc: 'Мягкое акцентное свечение фона, объёмные блики и глубина карточек',

  messageMenuLabel: 'Меню сообщения',
  yourMessageLabel: 'Ваше сообщение',
  attachmentLabel: 'Вложение',
  videoBetaLabel: 'Бета-тест генерации видео',
  sourceFallback: 'Источник',
  showEarlierMessages: 'Показать ранние сообщения ({count})',
  banRemainingMsg: 'Генерация заблокирована за нарушение правил. Осталось: {time}',
  banLockedNotice: 'Генерация заблокирована за нарушения ({count}). Осталось: {time}',
  fileReadError: 'Не удалось прочитать файл',
  onlyImagesOrDocs: 'Поддерживаются изображения, видео и текстовые документы (.txt, .md, .csv, .json).',
  maxFileSizeNotice: 'Файл слишком большой (макс. 20 МБ).',
  byteUnit: 'Б',
  kbUnit: 'КБ',
  mbUnit: 'МБ',
  modelAutoFree: 'Авто (Бесплатно)',
  aiMapBadge: 'ИИ-Карта',
  musicBadge: 'Музыка',
  shoppingBadge: 'Покупки',
  gifBadge: 'GIF-анимация',

  desktopModeTitle: 'Адаптация под ПК (Широкий экран)',
  desktopModeDesc: 'Постоянная боковая панель чатов слева и широкая рабочая область по центру',
  voiceLiveBtnLabel: 'Голосовой помощник Live',
  voiceLiveTitle: 'ORETM Live',
  voiceLiveListening: 'Слушаю вас...',
  voiceLiveThinking: 'Думаю над ответом...',
  voiceLiveSpeaking: 'Отвечаю голосом...',
  voiceLiveMuted: 'Микрофон выключен',
  voiceLiveTapToSpeak: 'Нажмите, чтобы говорить',
  voiceLiveCameraOn: 'Камера вкл',
  voiceLiveCameraOff: 'Видеокамера',
  voiceLiveFlipCamera: 'Переключить камеру',
  voiceLiveMuteLabel: 'Выключить звук',
  voiceLiveUnmuteLabel: 'Включить звук',
  voiceLiveWriteMsg: 'Написать сообщение',
  voiceLiveEndCall: 'Завершить',
  voiceLiveTypeFallbackPlaceholder: 'Спросите голосом или введите фразу...',
  voiceLivePermissionErr: 'Нет доступа к микрофону или камере — можно вводить текст ниже.',

  voiceSectionTitle: 'Голос помощника',
  voicePersonaTitle: 'Характер озвучки',
  voicePersonaDesc: 'Меняет высоту тона, скорость, тембр синтезатора и манеру ответов в Live-режиме',
  voicePitchLabel: 'Высота тона (Pitch)',
  voiceAutoSendTitle: 'Авто-отправка после паузы',
  voiceAutoSendDesc: 'Отправлять речь сразу после паузы; если выключено — текст попадёт в поле проверки',
  voiceAutoReadChatTitle: 'Озвучивать ответы в обычном чате',
  voiceAutoReadChatDesc: 'Автоматически читать вслух завершённые ответы ИИ в текстовом диалоге',
  voicePreviewBtn: 'Прослушать пример',
  voiceStopPreviewBtn: 'Остановить',
  voicePreviewSample: 'Привет! Я твой голосовой помощник ORETM AI. Вот так звучит выбранный характер и тембр речи.',
  voicePersonas: {
    'classic-woman': { title: 'Классический (Женщина)', subtitle: 'Мягкий женский голос · pitch 1.15, rate 1.0' },
    man: { title: 'Мужчина', subtitle: 'Глубокий мужской голос · pitch 0.72, rate 0.95' },
    robot: { title: 'Робот', subtitle: 'Механический с эхо-модуляцией · pitch 0.85' },
    child: { title: 'Ребёнок', subtitle: 'Высокий звонкий тон · pitch 1.6, rate 1.1' },
    spongebob: { title: 'Губка Боб', subtitle: 'Высокий, звонкий и быстрый · pitch 1.75' },
    patrick: { title: 'Патрик', subtitle: 'Низкий добродушный бас · pitch 0.55, rate 0.78' },
    president: { title: 'Президент', subtitle: 'Уверенный официальный тон · pitch 0.68' },
    british: { title: 'Британец', subtitle: 'Аристократичная подача (en-GB) · pitch 0.95' },
    'news-anchor': { title: 'Диктор новостей', subtitle: 'Бодрая чёткая дикция · pitch 0.96, rate 1.14' },
    whisper: { title: 'Шёпот (ASMR)', subtitle: 'Тихая расслабляющая мягкая подача' },
    'cyber-ai': { title: 'Кибер-ИИ', subtitle: 'Футуристичный бортовой нейроассистент' },
  },

  voiceModelTitle: 'Модель голоса',
  voiceModels: {
    live: { title: 'Live (активна)', desc: 'Сверхнизкая задержка, живые эмоции и характер' },
    enhanced: { title: 'Расширенный', desc: 'Улучшенная выразительность и интонации речи' },
    standard: { title: 'Стандартный', desc: 'Чёткая экономичная дикция без задержек' },
  },
  voiceRowVoice: 'Голос',
  voiceRowLanguage: 'Язык',
  voiceLanguageAuto: 'Автоопределение',
  voiceRowDictionary: 'Словарь',
  voiceDictionaryDesc: 'Добавьте сложные слова или имена для точного распознавания и произношения',
  voiceDictionaryWordPlaceholder: 'Слово или имя (напр.: ORETM)',
  voiceDictionaryPronPlaceholder: 'Как произносить (напр.: Оре́тм)',
  voiceDictionaryEmpty: 'Словарь пока пуст — добавьте имена, термины или бренды.',
  voiceRowHistory: 'История диктовки',
  voiceHistoryDesc: 'Последние голосовые запросы в Live-режиме',
  voiceHistoryEmpty: 'Пока нет голосовых запросов. Откройте ORETM Live и скажите фразу.',
  voiceHistoryClearBtn: 'Очистить историю',
  voiceBackgroundTitle: 'Фоновые разговоры',
  voiceBackgroundDesc: 'Сохранять активное прослушивание и контекст при сворачивании окна',
  voiceDefaultAssistantTitle: 'Использовать в качестве помощника по умолчанию',
  voiceDefaultAssistantDesc: 'Инструкция для назначения ORETM AI системным помощником Android',
  voiceDefaultAssistantStepsTitle: 'Как включить на Android 14 / 15',
  voiceDefaultAssistantSteps: [
    'Откройте Настройки телефона -> Приложения -> Приложения по умолчанию.',
    'Нажмите «Цифровой помощник» (или «Голосовой ввод и помощь»).',
    'Установите ORETM AI (или добавленный ярлык PWA на главный экран) как помощника по умолчанию.',
  ],
  voiceSystemVoiceLabel: 'Системный голос',
  voiceSystemVoicesLoading: 'Определяется голос устройства...',

  securityRecsHeader: 'Рекомендации по безопасности',
  securityPasskeyAddTitle: 'Добавить ключ доступа (Passkey)',
  securityDevicesCheckTitle: 'Проверить, на каких устройствах выполнен вход',
  securityPasskeyAddedSub: 'Настроен быстрый вход без пароля',
  securityPasskeyMissingSub: 'Добавьте Passkey для усиленной защиты',
  securityDevicesCheckSub: '1 активное устройство · текущая сессия подтверждена',
  securitySignInHeader: 'Вход в систему',
  securityKeysTitle: 'Ключи безопасности и ключи доступа',
  securityAddBtn: 'Добавить',
  securityPasskeyAddedToast: 'Ключ доступа сохранён',
  securityLockedChatsHeader: 'Закрытые чаты',
  securityPinTitle: 'PIN-код учетной записи',
  securityPinSetSub: 'Защита задана (••••) — можно ставить замок на чаты',
  securityPinUnsetSub: 'Задайте 4-значный PIN-код для блокировки секретных чатов',
  securityPinSetBtn: 'Задать PIN',
  securityPinChangeBtn: 'Изменить PIN',
  securityPinRemoveBtn: 'Сбросить',
  securityPinEnterLabel: 'Введите 4-значный PIN-код',
  securityPinWrongError: 'Неверный PIN-код. Попробуйте снова.',
  securityPinUnlockTitle: 'Чат защищён PIN-кодом',
  securityLockedChatsListTitle: 'Замок на секретные чаты',
  securityLockedBadge: 'Замок',
  securityLockChatBtn: 'Поставить замок',
  securityUnlockChatBtn: 'Снять замок',
  securityMfaHeader: 'Многофакторная аутентификация',
  securityMfaAppTitle: 'Приложение для аутентификации',
  securityMfaSmsTitle: 'Текстовое сообщение',
  securityMfaOff: 'Выкл.',
  securityMfaOn: 'Вкл.',
  securityMfaSmsPhonePlaceholder: '+7 (999) 000-00-00',
  securitySessionsHeader: 'Сеансы',
  securityActiveSessionsTitle: 'Активные сеансы',
  securityCurrentDeviceSub: '1 текущее устройство',

  integrationsTitle: 'Интеграции',
  integrationsSubtitle: 'Сервисы аккаунта, пароли, карты, музыка и модули чата',
  integrationsServicesHeader: 'Подключённые сервисы',
  integrationsModulesHeader: 'Умные модули и инструменты',
  integrationEmailTitle: 'Электронная почта',
  integrationCalendarTitle: 'Календарь',
  integrationContactsTitle: 'Контакты',
  integrationWalletTitle: 'Кошелёк',
  integrationPasswordsTitle: 'Пароли',
  integrationConnectStatus: 'Подключиться',
  integrationConnectedStatus: 'Подключено',
  integrationSoonBadge: 'Скоро',
  integrationConnectBtn: 'Подключить',
  integrationDisconnectBtn: 'Отключить',
  integrationSaveBtn: 'Сохранить',
  integrationEmailPlaceholder: 'name@example.com',
  integrationEmailHint: 'Привяжите адрес электронной почты, чтобы ORETM AI мог учитывать почтовые задачи, черновики и быстрые уведомления в контексте.',
  integrationCalendarHint: 'Синхронизация расписания, встреч и напоминаний с умным планировщиком ORETM AI.',
  integrationContactsHint: 'Умные подсказки адресатов и быстрый доступ к списку контактов для писем и напоминаний.',
  integrationWalletHint: 'Безопасное хранение скидочных карт, подписок и быстрая оплата ORETM Премиум появятся в ближайшем обновлении.',
  integrationWalletNotifyBtn: 'Сообщить о запуске',
  integrationWalletNotified: 'Вы в списке раннего доступа',
  integrationPasswordsHint: 'Локальный сейф паролей хранится только в вашем браузере для быстрого доступа в текущей сессии.',
  integrationPasswordSitePlaceholder: 'Сервис или сайт (например: github.com)',
  integrationPasswordUserPlaceholder: 'Логин или email',
  integrationPasswordSecretPlaceholder: 'Пароль',
  integrationPasswordAddBtn: 'Добавить пароль',
  integrationPasswordEmpty: 'Пока нет сохранённых паролей (0 элементов)',
  integrationItemsOne: 'элемент',
  integrationItemsFew: 'элемента',
  integrationItemsMany: 'элементов',
  integrationsMapTitle: 'ИИ-Карта и OpenStreetMap',
  integrationsMapDesc: 'Интерактивные карточки адресов, координат и маршрутов',
  integrationsMusicTitle: 'Поиск музыки (YouTube Music / Spotify)',
  integrationsMusicDesc: 'Быстрые карточки треков и переходы в стриминги',
  integrationsShoppingTitle: 'Умный поиск товаров и магазинов',
  integrationsShoppingDesc: 'Сравнение товаров, цен и площадок в чате',
  integrationsCodeTitle: 'Code Studio (Live-песочница)',
  integrationsCodeDesc: 'Запуск HTML, CSS, JS и Python прямо из ответов ИИ',
  integrationsNotesTitle: 'ORETM Заметки',
  integrationsNotesDesc: 'Быстрые цветные заметки и сохранение идей',
  memoryImportTitle: 'Импорт памяти',
  memoryImportSubtitle: 'Перенесите факты, заметки или экспорт из ChatGPT / Gemini (.txt / .json)',
  memoryImportPasteLabel: 'Вставьте текст, заметку или факты о себе',
  memoryImportPastePlaceholder: 'Например:\nЯ frontend-разработчик из Фрайберга.\nЛюблю лаконичные ответы с примерами кода на TypeScript.\nОтвечай на русском языке.',
  memoryImportFileBtn: 'Загрузить файл (.txt, .json)',
  memoryImportApplyBtn: 'Импортировать в память ORETM AI',
  memoryImportSuccess: 'Добавлено фактов в память: {count}',
  memoryImportFoundBadge: 'Найдено фактов для импорта: {count}',
  memoryImportStoredHeader: 'В постоянной памяти ORETM AI ({count})',
  memoryImportQuickTemplates: 'Быстрые шаблоны',

  fontFamilyTitle: 'Шрифт интерфейса',
  fontFamilyDesc: 'Живой предпросмотр — мгновенно меняет шрифт заголовков и текста во всём приложении',
  fontPreviewSampleTitle: 'ORETM AI · Живой предпросмотр шрифта',
  fontPreviewSampleBody: 'Удобное чтение длинных ответов, кода и заметок 0123456789 — стиль Material You.',
  fontFamilies: {
    standard: {
      title: 'Обычный',
      subtitle: 'Google Sans / Roboto — стандартный чистый шрифт Android',
      badge: 'Android',
    },
    'mi-sans': {
      title: 'Mi Sans (Xiaomi)',
      subtitle: 'MiSans / Plus Jakarta Sans + Inter — геометрический гротеск HyperOS',
      badge: 'HyperOS',
    },
    classic: {
      title: 'Классический',
      subtitle: 'Lora / Merriweather — элегантный книжный шрифт с засечками',
      badge: 'Serif',
    },
    tech: {
      title: 'Киберпанк / Моно',
      subtitle: 'JetBrains Mono + Space Grotesk — футуристичный моно-стиль',
      badge: 'Mono',
    },
    rounded: {
      title: 'Округлый',
      subtitle: 'Nunito — дружелюбный, мягкий и округлый шрифт',
      badge: 'Soft',
    },
    elegant: {
      title: 'Элегантный',
      subtitle: 'Montserrat — чёткий современный журнальный стиль',
      badge: 'Editorial',
    },
    handwritten: {
      title: 'Рукописный',
      subtitle: 'Caveat — живой каллиграфический стиль от руки',
      badge: 'Script',
    },
  },
  loadingStyleTitle: 'Индикатор загрузки ИИ',
  loadingStyleDesc: 'Анимация меню ожидания пока ORETM AI формирует ответ',
  loadingStyles: {
    minimal: {
      title: 'Минимал',
      subtitle: 'Чистые плавные столбики Material You',
      badge: 'Classic',
    },
    'neon-wave': {
      title: 'Неон-волна',
      subtitle: 'Переливающийся неоновый градиент с сиянием',
      badge: 'Neon',
    },
    'ziordr-pulse': {
      title: 'Пульс ZIORDR',
      subtitle: 'Фирменное пульсирующее ядро ZIORDR Studio',
      badge: 'ZIORDR',
    },
    matrix: {
      title: 'Матрица',
      subtitle: 'Зелёный поток бинарного кода в реальном времени',
      badge: 'Code',
    },
  },
  incognitoToggleLabel: 'Инкогнито',
  incognitoDrawerDesc: 'Без сохранения переписки и памяти',
  incognitoActiveBadge: 'Режим Инкогнито активен',
  incognitoActiveHint: 'История чата и память не сохраняются · дневные лимиты генераций работают как обычно',
  aiCameraBtnLabel: 'ИИ-Камера',
  aiCameraTitle: 'ИИ-Камера',
  aiCameraSubtitle: 'Объектив · OpenRouter Vision',
  aiCameraModeIdentify: 'Распознать объект',
  aiCameraModeTranslate: 'Перевести текст',
  aiCameraModeSolve: 'Решить задачу',
  aiCameraModeCustom: 'Свой вопрос',
  aiCameraCustomPlaceholder: 'Что спросить об объекте в кадре?...',
  aiCameraGalleryBtn: 'Галерея',
  aiCameraFlipBtn: 'Сменить камеру',
  aiCameraCaptureBtn: 'Снять и спросить ИИ',
  aiCameraAnalyzing: 'ИИ изучает изображение…',
  aiCameraNewShot: 'Новое фото',
  aiCameraContinueChat: 'Продолжить в чате',
  aiCameraNoAccess: 'Камера недоступна или доступ отклонён. Выберите готовое фото из галереи.',
  aiCameraOpenGalleryHint: 'Выбрать фото из галереи',
  aiCameraBadge: 'ИИ-Камера',
};

const EN_FEATURES: FeatureI18n = {
  mapMode: 'AI Map',
  mapPlaceholder: 'Enter an address, city, or place (e.g. Cafes in Freiberg)...',
  musicMode: 'Music',
  musicPlaceholder: 'Search tracks, artists, or similar music...',
  shoppingMode: 'Shopping',
  shoppingPlaceholder: 'Which product to compare or store to find?...',
  gifMode: 'Create GIF',
  gifPlaceholder: 'Describe an animated sticker or GIF scene...',
  creatingGif: 'Generating GIF animation frames...',
  openGoogleMaps: 'Open in Google Maps',
  openOsm: 'OpenStreetMap',
  coordinatesLabel: 'Coordinates',
  youtubeMusicBtn: 'YouTube Music',
  spotifyBtn: 'Spotify',
  findProductBtn: 'Find product',
  gifPlaying: 'Playing GIF',
  gifPaused: 'Paused',
  gifFrameOf: 'Frame {curr}/{total}',
  downloadGif: 'Download GIF',
  smartToolsHeader: 'Smart Search & GIF',

  imageStylesNavTitle: 'Create Image',
  imageStylesNavSubtitle: 'Library of 18 generation styles',
  imageStylesBannerTitle: 'Style Library (18 styles)',
  imageStylesBannerDesc: 'Selected style automatically appends curated visual tags to image and GIF generation prompts.',
  imageStyleQuickBtn: 'Style',
  imageStyleNone: 'No Style (Pure description)',
  imageStyleNoneDesc: 'Sends your prompt directly to the generator without extra tags',
  imageStyleCustomTitle: 'Custom Style',
  imageStyleCustomDesc: 'Write your own style tags — saved as a reusable preset',
  imageStyleCustomPlaceholder: 'e.g. vintage oil painting, warm golden lighting, editorial film',
  imageStyleCustomSave: 'Save preset',
  imageStyleCustomSaved: 'Preset saved',
  imageStyleActiveBadge: 'Active',
  imageStyleLabels: {
    stickers: { title: 'Stickers', subtitle: 'White outline, die-cut, vector' },
    schema: { title: 'Schematic Diagram', subtitle: 'Infographic, blueprint layout' },
    timeline: { title: 'Timeline', subtitle: 'Sequential illustrated timeline' },
    anime: { title: 'Anime', subtitle: 'Expressive Japanese artwork' },
    graffiti: { title: 'Graffiti', subtitle: 'Urban street-art spray mural' },
    graphics: { title: 'Graphics', subtitle: 'Modern digital graphic art' },
    handdrawn: { title: 'Hand-drawn', subtitle: 'Lively freehand sketchbook look' },
    pencil: { title: 'Pencil', subtitle: 'Graphite shading on paper' },
    pen: { title: 'Ink Pen', subtitle: 'Crisp fineliner linework' },
    cartoon: { title: 'Cartoon Style', subtitle: 'Pixar / Disney 3D look' },
    cutaway: { title: 'Cutaway', subtitle: 'Isometric cross-section view' },
    threeD: { title: '3D', subtitle: 'Octane Render volumetric depth' },
    upscale: { title: 'Quality Upscale', subtitle: '8K Ultra HD crisp detail' },
    retro90s: { title: '90s Retro', subtitle: 'Vintage VHS & 90s aesthetic' },
    cyberpunk: { title: 'Cyberpunk', subtitle: 'Neon reflections & sci-fi' },
    pixelart: { title: 'Pixel Art', subtitle: 'Crisp retro 16-bit scene' },
    watercolor: { title: 'Watercolor', subtitle: 'Airy pigment washes' },
    cinematic: { title: 'Cinematic Frame', subtitle: '35mm film & dramatic light' },
  },

  designSystemTitle: 'Assistant Design System',
  designSystemDesc: 'Instant OS shell transformation with curated textures and motion defaults',
  designSystems: {
    'material-you': {
      title: 'Material You',
      badge: 'Android 15',
      desc: 'Matte pastel cards, 24px rounded corners, clean contours without heavy drop shadows.',
    },
    'ios-liquid-glass': {
      title: 'iOS 18 / 26',
      badge: 'Liquid Glass',
      desc: 'Translucent frosted glass, luminous edge highlights, and classic messenger bubble tails.',
    },
    hyperos: {
      title: 'HyperOS 3 / 4',
      badge: 'Xiaomi',
      desc: 'Ultra-smooth 28px squircles, dynamic accent halos on buttons, and airy typography.',
    },
    harmonyos: {
      title: 'HarmonyOS',
      badge: 'Huawei',
      desc: 'Spatial minimalism, high-contrast cards, crisp accent rings, and smooth inertia.',
    },
  },
  texturesTitle: 'Surface Textures',
  texturesDesc: 'Glass refraction depth, accent glow, and tactile grain',
  blurAmountTitle: 'Backdrop Blur Intensity',
  blurAmountDesc: 'Adjusts frosted blur under top bar, drawer, and input capsule (0–30 px)',
  glowEffectTitle: 'Glow & Glare',
  glowEffectDesc: 'Soft diffused accent light around active controls and the input capsule',
  paperGrainTitle: 'Paper Grain Texture',
  paperGrainDesc: 'Subtle tactile micro-noise overlay across the canvas',
  appearAnimTitle: 'Messages & Windows Motion',
  appearAnimDesc: 'Transition style when chat bubbles and sheets appear',
  replayLabel: 'Replay',
  refreshRateDescriptions: {
    60: { tag: 'Battery', desc: 'Crisp fast transitions · 150 ms' },
    90: { tag: 'Balanced', desc: 'Smooth everyday pacing · 240 ms' },
    120: { tag: 'Ultra', desc: 'Silky spring + GPU · 360 ms' },
    144: { tag: 'Flagship', desc: 'Pro motion curve + GPU · 360 ms' },
  },

  animationsNavTitle: 'Motion & Engine',
  animationsNavSubtitle: 'Bubbles, transitions, 60–144 Hz & effects',
  bubbleStyleTitle: 'Chat Bubble Style',
  bubbleStyleDesc: 'Shape and surface feel of chat messages',
  bubbleStyles: {
    'material-you': 'Standard Capsules',
    messenger: 'With Tail',
    minimal: 'Minimal Cards',
    glass: 'Volumetric Glass',
    neon: 'Neon Glow',
    cyberpunk: 'Cyberpunk',
    gradient: 'Gradients',
    soft: 'Soft',
    sharp: 'Sharp',
    classic: 'Classic',
  },
  sendAnimTitle: 'Message Send Animation',
  sendAnims: {
    slide: 'Slide Up',
    pop: 'Spring Bounce',
    'fade-scale': 'Fade Scale',
    glide: 'Smooth Glide',
    none: 'None',
  },
  replyAnimTitle: 'AI Reply Animation',
  replyAnims: {
    'fade-slide': 'Slide Up',
    'fade-scale': 'Fade Scale',
    'type-glow': 'Glow Wave',
    pop: 'Spring Bounce',
    none: 'None',
  },
  refreshRateTitle: 'Smoothness (Hz)',
  refreshRateDesc: 'Animation frame pacing & GPU acceleration tailored to display Hz',
  animEffectTitle: 'Animation Curve Effect',
  animEffectDesc: 'Motion easing curve across the interface',
  animEffects: {
    soft: { label: 'Soft', desc: 'Gentle deceleration with zero harshness' },
    pleasant: { label: 'Pleasant', desc: 'Subtle playful Material You bounce' },
    smooth: { label: 'Smooth', desc: 'Silky extended glide transitions' },
    flat: { label: 'Flat', desc: 'Crisp, fast linear-like response' },
    classic: { label: 'Classic', desc: 'Standard Android 15 motion curve' },
  },
  glassBlurTitle: 'Glass & Blur',
  glassBlurDesc: 'Frosted translucent glass for header, drawer, and input capsule',
  prettyEffectsTitle: 'Pretty Effects',
  prettyEffectsDesc: 'Ambient accent aura, luminous surface depth, and soft highlights',

  messageMenuLabel: 'Message menu',
  yourMessageLabel: 'Your message',
  attachmentLabel: 'Attachment',
  videoBetaLabel: 'Video generation beta',
  sourceFallback: 'Source',
  showEarlierMessages: 'Show earlier messages ({count})',
  banRemainingMsg: 'Generation blocked for rule violation. Remaining: {time}',
  banLockedNotice: 'Generation locked ({count} violations). Remaining: {time}',
  fileReadError: 'Failed to read file',
  onlyImagesOrDocs: 'Supported formats: images, videos, and text documents (.txt, .md, .csv, .json).',
  maxFileSizeNotice: 'File is too large (max 20 MB).',
  byteUnit: 'B',
  kbUnit: 'KB',
  mbUnit: 'MB',
  modelAutoFree: 'Auto (Free)',
  aiMapBadge: 'AI Map',
  musicBadge: 'Music',
  shoppingBadge: 'Shopping',
  gifBadge: 'GIF Animation',

  desktopModeTitle: 'Desktop Adaptation (Wide Screen)',
  desktopModeDesc: 'Docked persistent sidebar on the left with a spacious centered workspace',
  voiceLiveBtnLabel: 'Voice Assistant Live',
  voiceLiveTitle: 'ORETM Live',
  voiceLiveListening: 'Listening...',
  voiceLiveThinking: 'Thinking...',
  voiceLiveSpeaking: 'Speaking...',
  voiceLiveMuted: 'Microphone muted',
  voiceLiveTapToSpeak: 'Tap to speak',
  voiceLiveCameraOn: 'Camera On',
  voiceLiveCameraOff: 'Camera',
  voiceLiveFlipCamera: 'Flip camera',
  voiceLiveMuteLabel: 'Mute',
  voiceLiveUnmuteLabel: 'Unmute',
  voiceLiveWriteMsg: 'Write message',
  voiceLiveEndCall: 'End call',
  voiceLiveTypeFallbackPlaceholder: 'Speak naturally or type a quick prompt...',
  voiceLivePermissionErr: 'Microphone or camera access unavailable — you can still type below.',

  voiceSectionTitle: 'Assistant Voice',
  voicePersonaTitle: 'Voice Character',
  voicePersonaDesc: 'Adjusts speech pitch, speed, synthesizer timbre, and AI spoken manner in Voice Live',
  voicePitchLabel: 'Pitch',
  voiceAutoSendTitle: 'Auto-send after pause',
  voiceAutoSendDesc: 'Send voice turns automatically on pause; turn off to review speech text first',
  voiceAutoReadChatTitle: 'Read replies aloud in regular chat',
  voiceAutoReadChatDesc: 'Automatically speak completed AI responses in text chat',
  voicePreviewBtn: 'Listen to sample',
  voiceStopPreviewBtn: 'Stop',
  voicePreviewSample: 'Hello! I am your ORETM AI voice assistant. This is how the selected voice character sounds.',
  voicePersonas: {
    'classic-woman': { title: 'Classic (Woman)', subtitle: 'Warm natural female voice · pitch 1.15, rate 1.0' },
    man: { title: 'Man', subtitle: 'Deep male voice · pitch 0.72, rate 0.95' },
    robot: { title: 'Robot', subtitle: 'Metallic cadence with echo modulation · pitch 0.85' },
    child: { title: 'Child', subtitle: 'High bright voice · pitch 1.6, rate 1.1' },
    spongebob: { title: 'SpongeBob', subtitle: 'High, fast, hyperactive & cheerful · pitch 1.75' },
    patrick: { title: 'Patrick', subtitle: 'Low, slow, good-natured bass · pitch 0.55' },
    president: { title: 'President', subtitle: 'Measured official tone · pitch 0.68, rate 0.88' },
    british: { title: 'British', subtitle: 'Aristocratic en-GB delivery · pitch 0.95' },
    'news-anchor': { title: 'News Anchor', subtitle: 'Crisp broadcast diction · pitch 0.96, rate 1.14' },
    whisper: { title: 'Whisper (ASMR)', subtitle: 'Quiet soothing gentle delivery' },
    'cyber-ai': { title: 'Cyber AI', subtitle: 'Futuristic neural co-pilot tone' },
  },

  voiceModelTitle: 'Voice model',
  voiceModels: {
    live: { title: 'Live (active)', desc: 'Ultra-low latency expressive real-time dialogue' },
    enhanced: { title: 'Enhanced', desc: 'Richer prosody and natural intonation' },
    standard: { title: 'Standard', desc: 'Direct fast synthesis with minimal overhead' },
  },
  voiceRowVoice: 'Voice',
  voiceRowLanguage: 'Language',
  voiceLanguageAuto: 'Auto-detect',
  voiceRowDictionary: 'Dictionary',
  voiceDictionaryDesc: 'Add custom words or names for accurate recognition and pronunciation',
  voiceDictionaryWordPlaceholder: 'Word or name (e.g. ORETM)',
  voiceDictionaryPronPlaceholder: 'Pronunciation hint (optional)',
  voiceDictionaryEmpty: 'Dictionary is empty — add custom names or technical terms.',
  voiceRowHistory: 'Dictation history',
  voiceHistoryDesc: 'Recent spoken queries from Voice Live',
  voiceHistoryEmpty: 'No dictation history yet. Open ORETM Live to start speaking.',
  voiceHistoryClearBtn: 'Clear history',
  voiceBackgroundTitle: 'Background conversations',
  voiceBackgroundDesc: 'Preserve active voice context while navigating across screens',
  voiceDefaultAssistantTitle: 'Use as default digital assistant',
  voiceDefaultAssistantDesc: 'Android guide for setting ORETM AI as your default assistant',
  voiceDefaultAssistantStepsTitle: 'How to enable on Android 14 / 15',
  voiceDefaultAssistantSteps: [
    'Open Device Settings -> Apps -> Default apps.',
    'Tap "Digital assistant app" (or Voice input).',
    'Select ORETM AI (or your installed Home Screen PWA) as your default assistant.',
  ],
  voiceSystemVoiceLabel: 'System voice',
  voiceSystemVoicesLoading: 'Detecting device voice...',

  securityRecsHeader: 'Security recommendations',
  securityPasskeyAddTitle: 'Add a passkey',
  securityDevicesCheckTitle: 'Review signed-in devices',
  securityPasskeyAddedSub: 'Passwordless passkey protection is configured',
  securityPasskeyMissingSub: 'Add a passkey for faster, stronger sign-in',
  securityDevicesCheckSub: '1 active device · current session verified',
  securitySignInHeader: 'Sign-in',
  securityKeysTitle: 'Security keys & passkeys',
  securityAddBtn: 'Add',
  securityPasskeyAddedToast: 'Passkey saved',
  securityLockedChatsHeader: 'Locked chats',
  securityPinTitle: 'Account PIN code',
  securityPinSetSub: 'PIN is set (••••) — lock secret chats anytime',
  securityPinUnsetSub: 'Set a 4-digit PIN code to lock private chats',
  securityPinSetBtn: 'Set PIN',
  securityPinChangeBtn: 'Change PIN',
  securityPinRemoveBtn: 'Remove',
  securityPinEnterLabel: 'Enter 4-digit PIN code',
  securityPinWrongError: 'Incorrect PIN code. Please try again.',
  securityPinUnlockTitle: 'Chat locked with PIN',
  securityLockedChatsListTitle: 'Lock secret chats',
  securityLockedBadge: 'Locked',
  securityLockChatBtn: 'Lock chat',
  securityUnlockChatBtn: 'Unlock chat',
  securityMfaHeader: 'Multi-factor authentication',
  securityMfaAppTitle: 'Authenticator app',
  securityMfaSmsTitle: 'Text message',
  securityMfaOff: 'Off',
  securityMfaOn: 'On',
  securityMfaSmsPhonePlaceholder: '+1 (555) 000-0000',
  securitySessionsHeader: 'Sessions',
  securityActiveSessionsTitle: 'Active sessions',
  securityCurrentDeviceSub: '1 current device',

  integrationsTitle: 'Integrations',
  integrationsSubtitle: 'Connected services, password vault, maps, music, and chat modules',
  integrationsServicesHeader: 'Connected services',
  integrationsModulesHeader: 'Smart modules & studio tools',
  integrationEmailTitle: 'Email',
  integrationCalendarTitle: 'Calendar',
  integrationContactsTitle: 'Contacts',
  integrationWalletTitle: 'Wallet',
  integrationPasswordsTitle: 'Passwords',
  integrationConnectStatus: 'Connect',
  integrationConnectedStatus: 'Connected',
  integrationSoonBadge: 'Soon',
  integrationConnectBtn: 'Connect',
  integrationDisconnectBtn: 'Disconnect',
  integrationSaveBtn: 'Save',
  integrationEmailPlaceholder: 'name@example.com',
  integrationEmailHint: 'Link your email address so ORETM AI can reference drafts, schedules, and inbox reminders locally.',
  integrationCalendarHint: 'Sync calendar events and reminders with ORETM AI smart scheduling.',
  integrationContactsHint: 'Quick recipient suggestions and local contact context for messages and reminders.',
  integrationWalletHint: 'Loyalty cards, passes, and instant ORETM Premium checkout are arriving in an upcoming release.',
  integrationWalletNotifyBtn: 'Notify me at launch',
  integrationWalletNotified: 'On the early-access list',
  integrationPasswordsHint: 'Your local password vault stays strictly in this browser for quick access during your session.',
  integrationPasswordSitePlaceholder: 'Website or app (e.g. github.com)',
  integrationPasswordUserPlaceholder: 'Username or email',
  integrationPasswordSecretPlaceholder: 'Password',
  integrationPasswordAddBtn: 'Add password',
  integrationPasswordEmpty: 'No saved passwords yet (0 items)',
  integrationItemsOne: 'item',
  integrationItemsFew: 'items',
  integrationItemsMany: 'items',
  integrationsMapTitle: 'AI Map & OpenStreetMap',
  integrationsMapDesc: 'Interactive place cards, coordinates, and route links',
  integrationsMusicTitle: 'Music Search (YouTube Music / Spotify)',
  integrationsMusicDesc: 'Track cards and streaming launch buttons',
  integrationsShoppingTitle: 'Smart Shopping & Stores',
  integrationsShoppingDesc: 'Compare products, prices, and stores in chat',
  integrationsCodeTitle: 'Code Studio (Live Sandbox)',
  integrationsCodeDesc: 'Run HTML, CSS, JS, and Python directly from AI replies',
  integrationsNotesTitle: 'ORETM Notes',
  integrationsNotesDesc: 'Color-coded Keep-style quick notes',
  memoryImportTitle: 'Import Memory',
  memoryImportSubtitle: 'Transfer facts, notes, or exports from ChatGPT / Gemini (.txt / .json)',
  memoryImportPasteLabel: 'Paste text, notes, or facts about yourself',
  memoryImportPastePlaceholder: 'Example:\nI am a developer based in Freiberg.\nKeep code examples concise and practical in TypeScript.\nPrefer direct step-by-step answers.',
  memoryImportFileBtn: 'Upload file (.txt, .json)',
  memoryImportApplyBtn: 'Import to ORETM AI memory',
  memoryImportSuccess: 'Imported facts into memory: {count}',
  memoryImportFoundBadge: 'Detected facts ready to import: {count}',
  memoryImportStoredHeader: 'Stored in ORETM AI memory ({count})',
  memoryImportQuickTemplates: 'Quick templates',

  fontFamilyTitle: 'Interface Font',
  fontFamilyDesc: 'Live preview — switches headings and body typography across the entire app',
  fontPreviewSampleTitle: 'ORETM AI · Live Font Preview',
  fontPreviewSampleBody: 'Effortless reading for long answers, notes, and numbers 0123456789 in Material You style.',
  fontFamilies: {
    standard: {
      title: 'Standard',
      subtitle: 'Google Sans / Roboto — clean native Android typography',
      badge: 'Android',
    },
    'mi-sans': {
      title: 'Mi Sans (Xiaomi)',
      subtitle: 'MiSans / Plus Jakarta Sans + Inter — geometric HyperOS grotesk',
      badge: 'HyperOS',
    },
    classic: {
      title: 'Classic',
      subtitle: 'Lora / Merriweather — refined editorial book serif',
      badge: 'Serif',
    },
    tech: {
      title: 'Cyberpunk / Mono',
      subtitle: 'JetBrains Mono + Space Grotesk — futuristic monospace aesthetic',
      badge: 'Mono',
    },
    rounded: {
      title: 'Rounded',
      subtitle: 'Nunito — friendly, smooth rounded letterforms',
      badge: 'Soft',
    },
    elegant: {
      title: 'Elegant',
      subtitle: 'Montserrat — crisp contemporary editorial sans',
      badge: 'Editorial',
    },
    handwritten: {
      title: 'Handwritten',
      subtitle: 'Caveat — expressive flowing script typography',
      badge: 'Script',
    },
  },
  loadingStyleTitle: 'AI Loading Animation',
  loadingStyleDesc: 'Thinking indicator displayed while ORETM AI composes a reply',
  loadingStyles: {
    minimal: {
      title: 'Minimal',
      subtitle: 'Clean Material You rhythmic equalizer bars',
      badge: 'Classic',
    },
    'neon-wave': {
      title: 'Neon Wave',
      subtitle: 'Iridescent glowing neon gradient wave',
      badge: 'Neon',
    },
    'ziordr-pulse': {
      title: 'ZIORDR Pulse',
      subtitle: 'Signature glowing ZIORDR Studio neural core',
      badge: 'ZIORDR',
    },
    matrix: {
      title: 'Matrix',
      subtitle: 'Cascading emerald binary telemetry',
      badge: 'Code',
    },
  },
  incognitoToggleLabel: 'Incognito',
  incognitoDrawerDesc: 'History & memory are not saved',
  incognitoActiveBadge: 'Incognito mode active',
  incognitoActiveHint: 'Chat history and memory are not saved · daily generation limits remain active',
  aiCameraBtnLabel: 'AI Camera',
  aiCameraTitle: 'AI Camera',
  aiCameraSubtitle: 'Lens · OpenRouter Vision',
  aiCameraModeIdentify: 'Identify object',
  aiCameraModeTranslate: 'Translate text',
  aiCameraModeSolve: 'Solve task',
  aiCameraModeCustom: 'Custom question',
  aiCameraCustomPlaceholder: 'Ask anything about what is in frame...',
  aiCameraGalleryBtn: 'Gallery',
  aiCameraFlipBtn: 'Switch camera',
  aiCameraCaptureBtn: 'Capture & analyze',
  aiCameraAnalyzing: 'AI is analyzing the frame…',
  aiCameraNewShot: 'New shot',
  aiCameraContinueChat: 'Continue in chat',
  aiCameraNoAccess: 'Camera unavailable or permission denied. Choose a photo from your gallery instead.',
  aiCameraOpenGalleryHint: 'Choose photo from gallery',
  aiCameraBadge: 'AI Camera',
};

type PartialFeature = Partial<
  Omit<
    FeatureI18n,
    | 'imageStyleLabels'
    | 'bubbleStyles'
    | 'sendAnims'
    | 'replyAnims'
    | 'animEffects'
    | 'designSystems'
    | 'refreshRateDescriptions'
    | 'voicePersonas'
    | 'voiceModels'
    | 'fontFamilies'
    | 'loadingStyles'
  >
> & {
  imageStyleLabels?: Partial<FeatureI18n['imageStyleLabels']>;
  bubbleStyles?: Partial<FeatureI18n['bubbleStyles']>;
  sendAnims?: Partial<FeatureI18n['sendAnims']>;
  replyAnims?: Partial<FeatureI18n['replyAnims']>;
  animEffects?: Partial<FeatureI18n['animEffects']>;
  designSystems?: Partial<FeatureI18n['designSystems']>;
  refreshRateDescriptions?: Partial<FeatureI18n['refreshRateDescriptions']>;
  voicePersonas?: Partial<FeatureI18n['voicePersonas']>;
  voiceModels?: Partial<FeatureI18n['voiceModels']>;
  fontFamilies?: Partial<FeatureI18n['fontFamilies']>;
  loadingStyles?: Partial<FeatureI18n['loadingStyles']>;
};

function mergeFeature(ov: PartialFeature): FeatureI18n {
  return {
    ...EN_FEATURES,
    ...ov,
    imageStyleLabels: { ...EN_FEATURES.imageStyleLabels, ...(ov.imageStyleLabels ?? {}) },
    bubbleStyles: { ...EN_FEATURES.bubbleStyles, ...(ov.bubbleStyles ?? {}) },
    sendAnims: { ...EN_FEATURES.sendAnims, ...(ov.sendAnims ?? {}) },
    replyAnims: { ...EN_FEATURES.replyAnims, ...(ov.replyAnims ?? {}) },
    animEffects: { ...EN_FEATURES.animEffects, ...(ov.animEffects ?? {}) },
    designSystems: { ...EN_FEATURES.designSystems, ...(ov.designSystems ?? {}) },
    refreshRateDescriptions: {
      ...EN_FEATURES.refreshRateDescriptions,
      ...(ov.refreshRateDescriptions ?? {}),
    },
    voicePersonas: {
      ...EN_FEATURES.voicePersonas,
      ...(ov.voicePersonas ?? {}),
    },
    voiceModels: {
      ...EN_FEATURES.voiceModels,
      ...(ov.voiceModels ?? {}),
    },
    fontFamilies: {
      ...EN_FEATURES.fontFamilies,
      ...(ov.fontFamilies ?? {}),
    },
    loadingStyles: {
      ...EN_FEATURES.loadingStyles,
      ...(ov.loadingStyles ?? {}),
    },
  };
}

const FEATURE_LOCALES: Record<ResponseLanguage, FeatureI18n> = {
  ru: RU_FEATURES,
  en: EN_FEATURES,
  zh: mergeFeature({
    mapMode: 'AI 地图',
    mapPlaceholder: '输入地址、城市或地点（例如：弗赖贝格附近的咖啡馆）...',
    musicMode: '音乐搜索',
    musicPlaceholder: '搜索歌曲、歌手或相似音乐...',
    shoppingMode: '商店与商品',
    shoppingPlaceholder: '对比哪款商品或寻找哪家商店？...',
    gifMode: '创建 GIF',
    gifPlaceholder: '描述您想生成的动画或贴纸 GIF...',
    creatingGif: '正在生成 GIF 动画帧...',
    openGoogleMaps: '在 Google 地图中打开',
    coordinatesLabel: '坐标',
    findProductBtn: '搜索商品',
    gifPlaying: 'GIF 播放中',
    gifPaused: '已暂停',
    gifFrameOf: '第 {curr}/{total} 帧',
    downloadGif: '下载 GIF',
    smartToolsHeader: '智能搜索与 GIF',
    imageStylesNavTitle: '创建图像',
    imageStylesNavSubtitle: '18 种生图风格库',
    imageStylesBannerTitle: '风格库（18 种风格）',
    imageStylesBannerDesc: '选择风格后，生成图片或 GIF 时会自动附加专业风格标签。',
    imageStyleQuickBtn: '风格',
    imageStyleNone: '无风格（默认）',
    imageStyleNoneDesc: '自由提示词，不额外附加风格标签',
    imageStyleActiveBadge: '已选',
    imageStyleLabels: {
      stickers: { title: '贴纸', subtitle: '白边剪影、矢量风格' },
      schema: { title: '结构图', subtitle: '信息图与工程蓝图' },
      timeline: { title: '时间线', subtitle: '分步骤时间轴插画' },
      anime: { title: '动漫', subtitle: '精致日系二次元画风' },
      graffiti: { title: '涂鸦', subtitle: '街头喷漆艺术' },
      graphics: { title: '数字插画', subtitle: '现代平面艺术' },
      handdrawn: { title: '手绘', subtitle: '灵动手绘草图质感' },
      pencil: { title: '铅笔画', subtitle: '纸面石墨素描' },
      pen: { title: '钢笔素描', subtitle: '精细墨水线条' },
      cartoon: { title: '卡通风格', subtitle: 'Pixar / Disney 3D 质感' },
      cutaway: { title: '剖面图', subtitle: '等距结构剖视展示' },
      threeD: { title: '3D 渲染', subtitle: 'Octane 立体渲染' },
      upscale: { title: '画质增强', subtitle: '8K 超清细腻细节' },
      retro90s: { title: '90 年代复古', subtitle: 'VHS 怀旧胶片美学' },
      cyberpunk: { title: '赛博朋克', subtitle: '霓虹雨夜与科幻' },
      pixelart: { title: '像素艺术', subtitle: '精致复古 16 位像素' },
      watercolor: { title: '水彩画', subtitle: '轻盈晕染水彩质感' },
      cinematic: { title: '电影感镜头', subtitle: '35mm 胶片与戏剧光影' },
    },
    animationsNavTitle: '动画与动效',
    animationsNavSubtitle: '气泡、过渡、60–120 Hz 与特效',
    bubbleStyleTitle: '气泡样式',
    bubbleStyleDesc: '对话气泡的外观与质感',
    bubbleStyles: { 'material-you': 'Material You', glass: '玻璃拟态', soft: '柔和圆润', sharp: '利落几何', classic: '经典' },
    sendAnimTitle: '发送消息动画',
    sendAnims: { slide: '向上滑入', pop: '弹性弹出', glide: '丝滑滑动', none: '无动画' },
    replyAnimTitle: 'AI 回复动画',
    replyAnims: { 'fade-slide': '柔和渐现', 'type-glow': '光波流转', pop: '弹性涌现', none: '无动画' },
    refreshRateTitle: '流畅度 (Hz)',
    refreshRateDesc: '根据屏幕刷新率优化过渡速度',
    animEffectTitle: '动画曲线效果',
    animEffectDesc: '全局界面的运动缓动曲线',
    animEffects: {
      soft: { label: '柔和', desc: '平稳减速，毫无生硬感' },
      pleasant: { label: '悦动', desc: '轻盈灵动的 Material You 回弹' },
      smooth: { label: '丝滑', desc: '顺滑流畅的长距过渡' },
      flat: { label: '利落', desc: '快速克制、无多余回弹' },
      classic: { label: '经典', desc: '标准 Android 15 动画曲线' },
    },
    glassBlurTitle: '模糊与玻璃质感',
    glassBlurDesc: '为顶栏、卡片和菜单开启半透明磨砂玻璃',
    prettyEffectsTitle: '炫彩光影特效',
    prettyEffectsDesc: '柔和环境光晕与卡片高光层次',
    messageMenuLabel: '消息菜单',
    yourMessageLabel: '您的消息',
    attachmentLabel: '附件',
    videoBetaLabel: '视频生成测试版',
    sourceFallback: '来源',
    showEarlierMessages: '显示更早消息 ({count})',
    banRemainingMsg: '因违反规则已暂停生成，剩余时间：{time}',
    banLockedNotice: '因违规 ({count}) 已锁定生成，剩余：{time}',
    fileReadError: '读取文件失败',
    onlyImagesOrDocs: '仅支持图片、视频及文本文件 (.txt, .md, .csv, .json)。',
    maxFileSizeNotice: '文件过大（最大 20 MB）。',
    byteUnit: '字节',
    kbUnit: 'KB',
    mbUnit: 'MB',
    modelAutoFree: '自动（免费）',
    aiMapBadge: 'AI 地图',
    musicBadge: '音乐',
    shoppingBadge: '购物',
    gifBadge: 'GIF 动画',
  }),
  de: mergeFeature({
    mapMode: 'KI-Karte',
    mapPlaceholder: 'Adresse, Stadt oder Ort eingeben (z.B. Cafés in Freiberg)...',
    musicMode: 'Musik',
    musicPlaceholder: 'Songs, Künstler oder ähnliche Musik suchen...',
    shoppingMode: 'Shops',
    shoppingPlaceholder: 'Welches Produkt vergleichen oder Shop finden?...',
    gifMode: 'GIF erstellen',
    gifPlaceholder: 'Beschreibe eine GIF-Animation oder einen Sticker...',
    creatingGif: 'GIF-Animationsframes werden erstellt...',
    openGoogleMaps: 'In Google Maps öffnen',
    coordinatesLabel: 'Koordinaten',
    findProductBtn: 'Produkt finden',
    gifPlaying: 'GIF läuft',
    gifPaused: 'Pausiert',
    gifFrameOf: 'Bild {curr}/{total}',
    downloadGif: 'GIF laden',
    smartToolsHeader: 'Smarte Suche & GIF',
    imageStylesNavTitle: 'Bild erstellen',
    imageStylesNavSubtitle: 'Bibliothek mit 18 Bildstilen',
    imageStylesBannerTitle: 'Stilbibliothek (18 Stile)',
    imageStylesBannerDesc: 'Der gewählte Stil fügt beim Erstellen von Bildern oder GIFs automatisch passende Stil-Tags hinzu.',
    imageStyleQuickBtn: 'Stil',
    imageStyleNone: 'Kein Stil (Standard)',
    imageStyleNoneDesc: 'Freier Prompt ohne Stil-Tags',
    imageStyleActiveBadge: 'Aktiv',
    imageStyleLabels: {
      stickers: { title: 'Sticker', subtitle: 'Weißer Rand, Ausschnitt, Vektor' },
      schema: { title: 'Schema', subtitle: 'Infografik & Bauplan' },
      timeline: { title: 'Zeitleiste', subtitle: 'Illustrierte Chronologie' },
      anime: { title: 'Anime', subtitle: 'Ausdrucksstarker Anime-Stil' },
      graffiti: { title: 'Graffiti', subtitle: 'Urbanes Street-Art-Mural' },
      graphics: { title: 'Grafik', subtitle: 'Moderne Digitalgrafik' },
      handdrawn: { title: 'Handgezeichnet', subtitle: 'Lebendige Skizze' },
      pencil: { title: 'Bleistift', subtitle: 'Graphitzeichnung auf Papier' },
      pen: { title: 'Kugelschreiber', subtitle: 'Präzise Tintenskitze' },
      cartoon: { title: 'Cartoon-Stil', subtitle: 'Pixar / Disney 3D-Look' },
      cutaway: { title: 'Querschnitt', subtitle: 'Isometrische Schnittansicht' },
      threeD: { title: '3D', subtitle: 'Octane Render Optik' },
      upscale: { title: 'Qualitäts-Boost', subtitle: '8K Ultra HD Schärfe' },
      retro90s: { title: '90er-Stil', subtitle: 'Retro VHS & 90s Ästhetik' },
      cyberpunk: { title: 'Cyberpunk', subtitle: 'Neon, Regen & Futurismus' },
      pixelart: { title: 'Pixel-Art', subtitle: 'Klare 16-Bit Retro-Szene' },
      watercolor: { title: 'Aquarell', subtitle: 'Zarte Wasserfarben' },
      cinematic: { title: 'Kinofilm-Frame', subtitle: '35mm Film & dramatisches Licht' },
    },
    animationsNavTitle: 'Animationen',
    animationsNavSubtitle: 'Blasen, 60–120 Hz & Effekte',
    bubbleStyleTitle: 'Blasenstil',
    bubbleStyleDesc: 'Form und Oberfläche der Chat-Blasen',
    bubbleStyles: { 'material-you': 'Material You', glass: 'Glas', soft: 'Weich', sharp: 'Kantig', classic: 'Klassisch' },
    sendAnimTitle: 'Sende-Animation',
    sendAnims: { slide: 'Einschub', pop: 'Pop', glide: 'Gleiten', none: 'Aus' },
    replyAnimTitle: 'KI-Antwort-Animation',
    replyAnims: { 'fade-slide': 'Sanft', 'type-glow': 'Leucht-Welle', pop: 'Feder-Pop', none: 'Aus' },
    refreshRateTitle: 'Bildrate (Hz)',
    refreshRateDesc: 'Geschwindigkeit passend zur Display-Frequenz',
    animEffectTitle: 'Animationseffekt',
    animEffectDesc: 'Bewegungskurve der Benutzeroberfläche',
    animEffects: {
      soft: { label: 'Weich', desc: 'Sanftes Abbremsen ohne Sprünge' },
      pleasant: { label: 'Angenehm', desc: 'Leichter Material-You-Schwung' },
      smooth: { label: 'Flüssig', desc: 'Langes, seidiges Gleiten' },
      flat: { label: 'Flach', desc: 'Schnelle, direkte Reaktion' },
      classic: { label: 'Klassisch', desc: 'Standard-Android-15-Kurve' },
    },
    glassBlurTitle: 'Blur & Glas',
    glassBlurDesc: 'Milchglas-Transparenz für Leisten, Karten und Menüs',
    prettyEffectsTitle: 'Schöne Effekte',
    prettyEffectsDesc: 'Subtiles Umgebungsleuchten und edle Tiefenwirkung',
    messageMenuLabel: 'Nachrichtenmenü',
    yourMessageLabel: 'Deine Nachricht',
    attachmentLabel: 'Anhang',
    videoBetaLabel: 'Video-Generierung Beta',
    sourceFallback: 'Quelle',
    showEarlierMessages: 'Ältere Nachrichten zeigen ({count})',
    banRemainingMsg: 'Generierung wegen Regelverstoß gesperrt. Verbleibend: {time}',
    banLockedNotice: 'Generierung gesperrt ({count}). Verbleibend: {time}',
    fileReadError: 'Datei konnte nicht gelesen werden',
    onlyImagesOrDocs: 'Unterstützt werden Bilder, Videos und Textdokumente (.txt, .md, .csv, .json).',
    maxFileSizeNotice: 'Datei zu groß (max. 20 MB).',
    modelAutoFree: 'Auto (Gratis)',
    aiMapBadge: 'KI-Karte',
    musicBadge: 'Musik',
    shoppingBadge: 'Shopping',
    gifBadge: 'GIF-Animation',
  }),
  tr: mergeFeature({
    mapMode: 'YZ Harita',
    mapPlaceholder: 'Adres, şehir veya yer adı girin (ör. Freiberg kafeleri)...',
    musicMode: 'Müzik',
    musicPlaceholder: 'Şarkı, sanatçı veya benzer müzik arayın...',
    shoppingMode: 'Mağazalar',
    shoppingPlaceholder: 'Hangi ürünü karşılaştırmak veya mağaza bulmak istersiniz?...',
    gifMode: 'GIF Oluştur',
    gifPlaceholder: 'Bir GIF animasyonu veya çıkartma tarif edin...',
    creatingGif: 'GIF animasyon kareleri oluşturuluyor...',
    openGoogleMaps: "Google Haritalar'da Aç",
    coordinatesLabel: 'Koordinatlar',
    findProductBtn: 'Ürünü bul',
    gifPlaying: 'GIF oynatılıyor',
    gifPaused: 'Duraklatıldı',
    gifFrameOf: 'Kare {curr}/{total}',
    downloadGif: 'GIF İndir',
    smartToolsHeader: 'Akıllı Arama ve GIF',
    imageStylesNavTitle: 'Görsel Oluştur',
    imageStylesNavSubtitle: '18 görsel stil kütüphanesi',
    imageStylesBannerTitle: 'Stil Kütüphanesi (18 stil)',
    imageStylesBannerDesc: 'Seçilen stil, fotoğraf veya GIF oluştururken isteme otomatik olarak stil etiketleri ekler.',
    imageStyleQuickBtn: 'Stil',
    imageStyleNone: 'Stil Yok (Varsayılan)',
    imageStyleNoneDesc: 'Ek stil etiketi olmadan serbest istem',
    imageStyleActiveBadge: 'Seçili',
    imageStyleLabels: {
      stickers: { title: 'Çıkartma', subtitle: 'Beyaz çerçeve, kesim, vektör' },
      schema: { title: 'Şema', subtitle: 'İnfografik ve teknik çizim' },
      timeline: { title: 'Zaman Çizelgesi', subtitle: 'Adım adım zaman tüneli' },
      anime: { title: 'Anime', subtitle: 'Etkileyici Japon sanatı' },
      graffiti: { title: 'Grafiti', subtitle: 'Sokak sanatı ve sprey boya' },
      graphics: { title: 'Grafik', subtitle: 'Modern dijital sanat' },
      handdrawn: { title: 'El Çizimi', subtitle: 'Canlı eskiz görünümü' },
      pencil: { title: 'Karakalem', subtitle: 'Kağıt üzerinde grafit çizim' },
      pen: { title: 'Tükenmez Kalem', subtitle: 'Net mürekkep çizgileri' },
      cartoon: { title: 'Çizgi Film', subtitle: 'Pixar / Disney 3D stili' },
      cutaway: { title: 'Kesit Görünüm', subtitle: 'İzometrik iç kesit' },
      threeD: { title: '3D', subtitle: 'Octane Render hacimli derinlik' },
      upscale: { title: 'Kalite Artırma', subtitle: '8K Ultra HD yüksek detay' },
      retro90s: { title: '90’lar Stili', subtitle: 'Retro VHS ve 90’lar estetiği' },
      cyberpunk: { title: 'Siberpunk', subtitle: 'Neon, yağmur ve fütürizm' },
      pixelart: { title: 'Piksel Sanat', subtitle: 'Net 16-bit retro sahne' },
      watercolor: { title: 'Suluboya', subtitle: 'Yumuşak suluboya geçişleri' },
      cinematic: { title: 'Sinematik Kare', subtitle: '35mm film ve dramatik ışık' },
    },
    animationsNavTitle: 'Animasyonlar',
    animationsNavSubtitle: 'Baloncuklar, 60–120 Hz ve efektler',
    bubbleStyleTitle: 'Baloncuk Stili',
    bubbleStyleDesc: 'Sohbet mesajlarının şekli ve dokusu',
    bubbleStyles: { 'material-you': 'Material You', glass: 'Cam', soft: 'Yumuşak', sharp: 'Keskin', classic: 'Klasik' },
    sendAnimTitle: 'Gönderme Animasyonu',
    sendAnims: { slide: 'Aşağıdan kaydır', pop: 'Yaylı Pop', glide: 'Akıcı süzülme', none: 'Yok' },
    replyAnimTitle: 'YZ Yanıt Animasyonu',
    replyAnims: { 'fade-slide': 'Yumuşak geçiş', 'type-glow': 'Parıltı dalgası', pop: 'Elastik Pop', none: 'Yok' },
    refreshRateTitle: 'Akıcılık (Hz)',
    refreshRateDesc: 'Ekran yenileme hızına uygun animasyon süresi',
    animEffectTitle: 'Animasyon Efekti',
    animEffectDesc: 'Arayüz genelindeki hareket eğrisi',
    animEffects: {
      soft: { label: 'Yumuşak', desc: 'Ani sıçrama olmadan nazik yavaşlama' },
      pleasant: { label: 'Hoş', desc: 'Hafif canlı Material You esnemesi' },
      smooth: { label: 'Akıcı', desc: 'İpeksi uzun süzülme geçişleri' },
      flat: { label: 'Düz', desc: 'Hızlı ve net doğrudan tepki' },
      classic: { label: 'Klasik', desc: 'Standart Android 15 hareket eğrisi' },
    },
    glassBlurTitle: 'Bulanıklık ve Cam',
    glassBlurDesc: 'Paneller, başlık ve kartlar için buzlu yarı saydam cam',
    prettyEffectsTitle: 'Güzel Efektler',
    prettyEffectsDesc: 'Hafif ortam parıltısı ve kart derinliği',
    messageMenuLabel: 'Mesaj menüsü',
    yourMessageLabel: 'Mesajınız',
    attachmentLabel: 'Ek',
    videoBetaLabel: 'Video oluşturma beta',
    sourceFallback: 'Kaynak',
    showEarlierMessages: 'Önceki mesajları göster ({count})',
    banRemainingMsg: 'Kural ihlali nedeniyle engellendi. Kalan: {time}',
    banLockedNotice: 'Oluşturma kilitlendi ({count}). Kalan: {time}',
    aiMapBadge: 'YZ Harita',
    musicBadge: 'Müzik',
    shoppingBadge: 'Alışveriş',
    gifBadge: 'GIF Animasyonu',
  }),
  ar: mergeFeature({
    mapMode: 'خريطة الذكاء',
    mapPlaceholder: 'أدخل عنواناً أو مدينة أو مكاناً...',
    musicMode: 'الموسيقى',
    musicPlaceholder: 'ابحث عن أغنية أو فنان أو موسيقى مشابهة...',
    shoppingMode: 'المتاجر',
    shoppingPlaceholder: 'أي منتج تريد مقارنته أو متجر تبحث عنه؟...',
    gifMode: 'إنشاء GIF',
    gifPlaceholder: 'صف حركة GIF أو ملصقاً متحركاً...',
    creatingGif: 'جارٍ إنشاء إطارات GIF المتحركة...',
    openGoogleMaps: 'فتح في خرائط Google',
    coordinatesLabel: 'الإحداثيات',
    findProductBtn: 'بحث عن المنتج',
    downloadGif: 'تنزيل GIF',
    smartToolsHeader: 'البحث الذكي و GIF',
    imageStylesNavTitle: 'إنشاء صورة',
    imageStylesNavSubtitle: 'مكتبة تضم 18 نمطاً للرسم',
    imageStylesBannerTitle: 'مكتبة الأنماط (18 نمطاً)',
    imageStylesBannerDesc: 'يضيف النمط المحدد وسوماً فنية تلقائياً عند توليد الصور أو GIF.',
    imageStyleQuickBtn: 'النمط',
    imageStyleNone: 'بدون نمط (افتراضي)',
    imageStyleActiveBadge: 'نشط',
    animationsNavTitle: 'الحركات والرسوميات',
    animationsNavSubtitle: 'الفقاعات، 60–120 هرتز والمؤثرات',
    bubbleStyleTitle: 'نمط الفقاعة',
    bubbleStyles: { 'material-you': 'Material You', glass: 'زجاجي', soft: 'ناعم', sharp: 'حاد', classic: 'كلاسيكي' },
    sendAnimTitle: 'حركة إرسال النص',
    replyAnimTitle: 'حركة رد الذكاء الاصطناعي',
    refreshRateTitle: 'السلاسة (هرتز)',
    animEffectTitle: 'تأثير الحركة',
    animEffects: {
      soft: { label: 'ناعم', desc: 'تباطؤ لطيف بدون قفزات حادة' },
      pleasant: { label: 'ممتع', desc: 'ارتداد خفيف بأسلوب Material You' },
      smooth: { label: 'سلس', desc: 'انزلاق حريري طويل' },
      flat: { label: 'مسطح', desc: 'استجابة سريعة ومباشرة' },
      classic: { label: 'كلاسيكي', desc: 'منحنى حركة Android 15 القياسي' },
    },
    glassBlurTitle: 'الضبابية والزجاج',
    glassBlurDesc: 'زجاج ضبابي شبه شفاف للأشرطة والبطاقات',
    prettyEffectsTitle: 'تأثيرات جميلة',
    prettyEffectsDesc: 'توهج خفي للخلفية وعمق إضافي للبطاقات',
    messageMenuLabel: 'قائمة الرسالة',
    yourMessageLabel: 'رسالتك',
    attachmentLabel: 'مرفق',
    sourceFallback: 'مصدر',
    showEarlierMessages: 'عرض الرسائل السابقة ({count})',
  }),
  uk: mergeFeature({
    mapMode: 'ШІ-Мапа',
    mapPlaceholder: 'Введіть адресу, місто або місце...',
    musicMode: 'Музика',
    musicPlaceholder: 'Знайдіть трек, виконавця чи схожу музику...',
    shoppingMode: 'Магазини',
    shoppingPlaceholder: 'Який товар порівняти чи в якому магазині знайти?...',
    gifMode: 'Створити GIF',
    gifPlaceholder: 'Опишіть анімацію або стікер-GIF...',
    creatingGif: 'Генерую кадри анімації GIF...',
    openGoogleMaps: 'Відкрити в Google Картах',
    coordinatesLabel: 'Координати',
    findProductBtn: 'Знайти товар',
    downloadGif: 'Завантажити GIF',
    smartToolsHeader: 'Розумний пошук і GIF',
    imageStylesNavTitle: 'Створити зображення',
    imageStylesNavSubtitle: 'Бібліотека з 18 стилів генерації',
    imageStylesBannerTitle: 'Бібліотека стилів (18 стилів)',
    imageStylesBannerDesc: 'Обраний стиль автоматично додає теги до запиту під час генерації фото чи GIF.',
    imageStyleQuickBtn: 'Стиль',
    imageStyleNone: 'Без стилю (Типово)',
    imageStyleActiveBadge: 'Обрано',
    imageStyleLabels: {
      stickers: { title: 'Стікери', subtitle: 'Білий контур, вирізка, вектор' },
      schema: { title: 'У вигляді схеми', subtitle: 'Інфографіка, креслення' },
      timeline: { title: 'Хронологія', subtitle: 'Ілюстрований таймлайн' },
      anime: { title: 'Аніме', subtitle: 'Виразний японський арт' },
      graffiti: { title: 'Графіті', subtitle: 'Вуличний стріт-арт' },
      graphics: { title: 'Графіка', subtitle: 'Сучасний цифровий арт' },
      handdrawn: { title: 'Від руки', subtitle: 'Живий авторський скетч' },
      pencil: { title: 'Олівець', subtitle: 'Графітовий малюнок' },
      pen: { title: 'Ручка', subtitle: 'Чіткий чорнильний скетч' },
      cartoon: { title: 'Мультяшний стиль', subtitle: 'Pixar / Disney 3D' },
      cutaway: { title: 'У розрізі', subtitle: 'Ізометричний розріз об’єкта' },
      threeD: { title: '3D', subtitle: 'Об’ємний Octane Render' },
      upscale: { title: 'Покращення якості', subtitle: '8K Ultra HD деталізація' },
      retro90s: { title: 'Стиль 90-х', subtitle: 'Ретро VHS і естетика 90-х' },
      cyberpunk: { title: 'Кіберпанк', subtitle: 'Неон, дощ і футуризм' },
      pixelart: { title: 'Піксель-арт', subtitle: 'Ретро піксельна сцена' },
      watercolor: { title: 'Акварель', subtitle: 'Повітряні переливи фарби' },
      cinematic: { title: 'Кінематографічний кадр', subtitle: 'Кіноплівка 35мм і світло' },
    },
    animationsNavTitle: 'Анімація',
    animationsNavSubtitle: 'Бульбашки, плавність 60–120 Гц, ефекти',
    bubbleStyleTitle: 'Стиль бульбашки',
    bubbleStyles: { 'material-you': 'Material You', glass: 'Скло', soft: 'М’який', sharp: 'Чіткий', classic: 'Класичний' },
    sendAnimTitle: 'Анімація надсилання тексту',
    replyAnimTitle: 'Анімація відповіді ШІ',
    refreshRateTitle: 'Плавність (Гц)',
    animEffectTitle: 'Ефект анімацій',
    animEffects: {
      soft: { label: 'М’який', desc: 'Спокійне уповільнення без стрибків' },
      pleasant: { label: 'Приємний', desc: 'Легкий відгук Material You' },
      smooth: { label: 'Плавний', desc: 'Довге шовкове ковзання' },
      flat: { label: 'Плоский', desc: 'Швидкий і чіткий відгук' },
      classic: { label: 'Класичний', desc: 'Стандартна крива Android 15' },
    },
    glassBlurTitle: 'Блюр і скло',
    glassBlurDesc: 'Матове напівпрозоре скло для панелей, шапки й карток',
    prettyEffectsTitle: 'Гарні ефекти',
    prettyEffectsDesc: 'М’яке фонове сяйво та глибина карток',
    messageMenuLabel: 'Меню повідомлення',
    yourMessageLabel: 'Ваше повідомлення',
    attachmentLabel: 'Вкладення',
    videoBetaLabel: 'Бета-тест генерації відео',
    sourceFallback: 'Джерело',
    showEarlierMessages: 'Показати попередні повідомлення ({count})',
  }),
  pt: mergeFeature({
    mapMode: 'Mapa IA',
    musicMode: 'Música',
    shoppingMode: 'Lojas',
    gifMode: 'Criar GIF',
    openGoogleMaps: 'Abrir no Google Maps',
    downloadGif: 'Baixar GIF',
    imageStylesNavTitle: 'Criar Imagem',
    imageStylesNavSubtitle: 'Biblioteca com 18 estilos',
    imageStyleQuickBtn: 'Estilo',
    animationsNavTitle: 'Animações',
    bubbleStyleTitle: 'Estilo da Bolha',
    refreshRateTitle: 'Suavidade (Hz)',
    animEffectTitle: 'Efeito de Animação',
    animEffects: {
      soft: { label: 'Suave', desc: 'Desaceleração gentil' },
      pleasant: { label: 'Agradável', desc: 'Salto leve Material You' },
      smooth: { label: 'Fluido', desc: 'Transição sedosa' },
      flat: { label: 'Plano', desc: 'Resposta direta e rápida' },
      classic: { label: 'Clássico', desc: 'Curva padrão Android 15' },
    },
    glassBlurTitle: 'Desfoque e Vidro',
    prettyEffectsTitle: 'Efeitos Bonitos',
  }),
  kk: mergeFeature({
    mapMode: 'ЖИ Карта',
    musicMode: 'Музыка',
    shoppingMode: 'Дүкендер',
    gifMode: 'GIF жасау',
    openGoogleMaps: 'Google Картадан ашу',
    downloadGif: 'GIF жүктеу',
    imageStylesNavTitle: 'Сурет жасау',
    imageStylesNavSubtitle: '18 генерация стилі',
    imageStyleQuickBtn: 'Стиль',
    animationsNavTitle: 'Анимация',
    bubbleStyleTitle: 'Көпіршік стилі',
    refreshRateTitle: 'Тегістік (Гц)',
    animEffectTitle: 'Анимация эффекті',
    animEffects: {
      soft: { label: 'Жұмсақ', desc: 'Бірқалыпты баяулау' },
      pleasant: { label: 'Жағымды', desc: 'Жеңіл серпімділік' },
      smooth: { label: 'Тегіс', desc: 'Жібектей сырғу' },
      flat: { label: 'Тегістелген', desc: 'Жылдам әрі нақты' },
      classic: { label: 'Классикалық', desc: 'Стандартты Android 15' },
    },
    glassBlurTitle: 'Бұлыңғырлық және шыны',
    prettyEffectsTitle: 'Әдемі эффектілер',
  }),
  uz: mergeFeature({
    mapMode: 'AI Xarita',
    musicMode: 'Musiqa',
    shoppingMode: 'Do‘konlar',
    gifMode: 'GIF yaratish',
    openGoogleMaps: 'Google Xaritalarda ochish',
    imageStylesNavTitle: 'Rasm yaratish',
    imageStyleQuickBtn: 'Uslub',
    animationsNavTitle: 'Animatsiya',
    glassBlurTitle: 'Xiralashish va shisha',
    prettyEffectsTitle: 'Chiroyli effektlar',
  }),
  es: mergeFeature({
    mapMode: 'Mapa IA',
    mapPlaceholder: 'Ingresa una dirección, ciudad o lugar...',
    musicMode: 'Música',
    musicPlaceholder: 'Busca canciones, artistas o música similar...',
    shoppingMode: 'Tiendas',
    shoppingPlaceholder: '¿Qué producto comparar o tienda encontrar?...',
    gifMode: 'Crear GIF',
    gifPlaceholder: 'Describe una animación o sticker GIF...',
    creatingGif: 'Generando fotogramas GIF...',
    openGoogleMaps: 'Abrir en Google Maps',
    downloadGif: 'Descargar GIF',
    imageStylesNavTitle: 'Crear imagen',
    imageStylesNavSubtitle: 'Biblioteca de 18 estilos',
    imageStyleQuickBtn: 'Estilo',
    imageStyleNone: 'Sin estilo (Predeterminado)',
    animationsNavTitle: 'Animaciones',
    bubbleStyleTitle: 'Estilo de burbuja',
    bubbleStyles: { 'material-you': 'Material You', glass: 'Cristal', soft: 'Suave', sharp: 'Nítido', classic: 'Clásico' },
    refreshRateTitle: 'Fluidez (Hz)',
    animEffectTitle: 'Efecto de animación',
    animEffects: {
      soft: { label: 'Suave', desc: 'Desaceleración delicada' },
      pleasant: { label: 'Agradable', desc: 'Rebote ligero Material You' },
      smooth: { label: 'Fluido', desc: 'Deslizamiento sedoso' },
      flat: { label: 'Plano', desc: 'Respuesta rápida y directa' },
      classic: { label: 'Clásico', desc: 'Curva estándar Android 15' },
    },
    glassBlurTitle: 'Desenfoque y cristal',
    prettyEffectsTitle: 'Efectos bonitos',
  }),
  ky: mergeFeature({
    mapMode: 'ЖИ Карта',
    musicMode: 'Музыка',
    shoppingMode: 'Дүкөндөр',
    gifMode: 'GIF түзүү',
    openGoogleMaps: 'Google Картадан ачуу',
    imageStylesNavTitle: 'Сүрөт түзүү',
    animationsNavTitle: 'Анимация',
    glassBlurTitle: 'Тунук айнек',
    prettyEffectsTitle: 'Кооз эффекттер',
  }),
  fr: mergeFeature({
    mapMode: 'Carte IA',
    musicMode: 'Musique',
    shoppingMode: 'Boutiques',
    gifMode: 'Créer un GIF',
    openGoogleMaps: 'Ouvrir dans Google Maps',
    downloadGif: 'Télécharger le GIF',
    imageStylesNavTitle: 'Créer une image',
    imageStylesNavSubtitle: 'Bibliothèque de 18 styles',
    imageStyleQuickBtn: 'Style',
    imageStyleNone: 'Sans style (Par défaut)',
    animationsNavTitle: 'Animations',
    bubbleStyleTitle: 'Style de bulle',
    bubbleStyles: { 'material-you': 'Material You', glass: 'Verre', soft: 'Doux', sharp: 'Net', classic: 'Classique' },
    refreshRateTitle: 'Fluidité (Hz)',
    animEffectTitle: 'Effet d’animation',
    animEffects: {
      soft: { label: 'Doux', desc: 'Décélération délicate' },
      pleasant: { label: 'Agréable', desc: 'Léger rebond Material You' },
      smooth: { label: 'Fluide', desc: 'Glissement soyeux' },
      flat: { label: 'Plat', desc: 'Réponse directe et rapide' },
      classic: { label: 'Classique', desc: 'Courbe standard Android 15' },
    },
    glassBlurTitle: 'Flou et verre',
    prettyEffectsTitle: 'Beaux effets',
  }),
  it: mergeFeature({
    mapMode: 'Mappa IA',
    musicMode: 'Musica',
    shoppingMode: 'Negozi',
    gifMode: 'Crea GIF',
    openGoogleMaps: 'Apri in Google Maps',
    downloadGif: 'Scarica GIF',
    imageStylesNavTitle: 'Crea immagine',
    imageStyleQuickBtn: 'Stile',
    animationsNavTitle: 'Animazioni',
    glassBlurTitle: 'Sfocatura e vetro',
    prettyEffectsTitle: 'Effetti visivi',
  }),
  ja: mergeFeature({
    mapMode: 'AIマップ',
    musicMode: '音楽検索',
    shoppingMode: 'ショップ',
    gifMode: 'GIF作成',
    openGoogleMaps: 'Google マップで開く',
    downloadGif: 'GIFを保存',
    imageStylesNavTitle: '画像を作成',
    imageStylesNavSubtitle: '18種類のスタイルライブラリ',
    imageStyleQuickBtn: 'スタイル',
    imageStyleNone: 'スタイルなし（標準）',
    animationsNavTitle: 'アニメーション',
    bubbleStyleTitle: '吹き出しスタイル',
    refreshRateTitle: '滑らかさ (Hz)',
    animEffectTitle: 'モーション効果',
    animEffects: {
      soft: { label: 'ソフト', desc: '滑らかな減速' },
      pleasant: { label: '心地よい', desc: 'Material Youの軽やかな弾み' },
      smooth: { label: 'スムーズ', desc: 'シルクのような連続性' },
      flat: { label: 'フラット', desc: '高速で直線的な応答' },
      classic: { label: 'クラシック', desc: '標準Android 15カーブ' },
    },
    glassBlurTitle: 'ブラー＆ガラス',
    prettyEffectsTitle: '美しいエフェクト',
  }),
  ko: mergeFeature({
    mapMode: 'AI 지도',
    musicMode: '음악 검색',
    shoppingMode: '쇼핑',
    gifMode: 'GIF 만들기',
    openGoogleMaps: 'Google 지도에서 열기',
    downloadGif: 'GIF 다운로드',
    imageStylesNavTitle: '이미지 생성',
    imageStyleQuickBtn: '스타일',
    animationsNavTitle: '애니메이션',
    glassBlurTitle: '블러 및 글래스',
    prettyEffectsTitle: '아름다운 효과',
  }),
  pl: mergeFeature({
    mapMode: 'Mapa AI',
    musicMode: 'Muzyka',
    shoppingMode: 'Sklepy',
    gifMode: 'Utwórz GIF',
    openGoogleMaps: 'Otwórz w Mapach Google',
    downloadGif: 'Pobierz GIF',
    imageStylesNavTitle: 'Utwórz obraz',
    imageStyleQuickBtn: 'Styl',
    animationsNavTitle: 'Animacje',
    glassBlurTitle: 'Rozmycie i szkło',
    prettyEffectsTitle: 'Piękne efekty',
  }),
  nl: mergeFeature({
    mapMode: 'AI Kaart',
    musicMode: 'Muziek',
    shoppingMode: 'Winkels',
    gifMode: 'GIF maken',
    openGoogleMaps: 'Openen in Google Maps',
    imageStylesNavTitle: 'Afbeelding maken',
    animationsNavTitle: 'Animaties',
    glassBlurTitle: 'Vervaging & glas',
    prettyEffectsTitle: 'Mooie effecten',
  }),
  hi: mergeFeature({
    mapMode: 'AI मानचित्र',
    musicMode: 'संगीत',
    shoppingMode: 'खरीदारी',
    gifMode: 'GIF बनाएं',
    openGoogleMaps: 'Google मैप्स में खोलें',
    imageStylesNavTitle: 'छवि बनाएं',
    animationsNavTitle: 'एनीमेशन',
    glassBlurTitle: 'ब्लर और ग्लास',
    prettyEffectsTitle: 'सुंदर प्रभाव',
  }),
  id: mergeFeature({
    mapMode: 'Peta AI',
    musicMode: 'Musik',
    shoppingMode: 'Belanja',
    gifMode: 'Buat GIF',
    openGoogleMaps: 'Buka di Google Maps',
    imageStylesNavTitle: 'Buat Gambar',
    animationsNavTitle: 'Animasi',
    glassBlurTitle: 'Blur & Kaca',
    prettyEffectsTitle: 'Efek Cantik',
  }),
  vi: mergeFeature({
    mapMode: 'Bản đồ AI',
    musicMode: 'Âm nhạc',
    shoppingMode: 'Mua sắm',
    gifMode: 'Tạo GIF',
    openGoogleMaps: 'Mở trong Google Maps',
    imageStylesNavTitle: 'Tạo hình ảnh',
    animationsNavTitle: 'Hiệu ứng động',
    glassBlurTitle: 'Làm mờ & Kính',
    prettyEffectsTitle: 'Hiệu ứng đẹp',
  }),
  th: mergeFeature({
    mapMode: 'แผนที่ AI',
    musicMode: 'เพลง',
    shoppingMode: 'ช้อปปิ้ง',
    gifMode: 'สร้าง GIF',
    openGoogleMaps: 'เปิดใน Google Maps',
    imageStylesNavTitle: 'สร้างภาพ',
    animationsNavTitle: 'แอนิเมชัน',
    glassBlurTitle: 'เบลอและกระจก',
    prettyEffectsTitle: 'เอฟเฟกต์สวยงาม',
  }),
  sv: mergeFeature({
    mapMode: 'AI-Karta',
    musicMode: 'Musik',
    shoppingMode: 'Butiker',
    gifMode: 'Skapa GIF',
    openGoogleMaps: 'Öppna i Google Maps',
    imageStylesNavTitle: 'Skapa bild',
    animationsNavTitle: 'Animationer',
    glassBlurTitle: 'Oskärpa & glas',
    prettyEffectsTitle: 'Vackra effekter',
  }),
  cs: mergeFeature({
    mapMode: 'AI Mapa',
    musicMode: 'Hudba',
    shoppingMode: 'Obchody',
    gifMode: 'Vytvořit GIF',
    openGoogleMaps: 'Otevřít v Mapách Google',
    imageStylesNavTitle: 'Vytvořit obrázek',
    animationsNavTitle: 'Animace',
    glassBlurTitle: 'Rozmazání a sklo',
    prettyEffectsTitle: 'Pěkné efekty',
  }),
  ro: mergeFeature({
    mapMode: 'Hartă AI',
    musicMode: 'Muzică',
    shoppingMode: 'Magazine',
    gifMode: 'Creează GIF',
    openGoogleMaps: 'Deschide în Google Maps',
    imageStylesNavTitle: 'Creează imagine',
    animationsNavTitle: 'Animații',
    glassBlurTitle: 'Estompare și sticlă',
    prettyEffectsTitle: 'Efecte frumoase',
  }),
  el: mergeFeature({
    mapMode: 'Χάρτης AI',
    musicMode: 'Μουσική',
    shoppingMode: 'Αγορές',
    gifMode: 'Δημιουργία GIF',
    openGoogleMaps: 'Άνοιγμα στους Χάρτες Google',
    imageStylesNavTitle: 'Δημιουργία εικόνας',
    animationsNavTitle: 'Κινήσεις',
    glassBlurTitle: 'Θόλωση & Γυαλί',
    prettyEffectsTitle: 'Όμορφα εφέ',
  }),
  he: mergeFeature({
    mapMode: 'מפת AI',
    musicMode: 'מוזיקה',
    shoppingMode: 'חנויות',
    gifMode: 'צור GIF',
    openGoogleMaps: 'פתח במפות Google',
    imageStylesNavTitle: 'צור תמונה',
    animationsNavTitle: 'אנימציות',
    glassBlurTitle: 'טשטוש וזכוכית',
    prettyEffectsTitle: 'אפקטים יפים',
  }),
  az: mergeFeature({
    mapMode: 'Sİ Xəritə',
    musicMode: 'Musiqi',
    shoppingMode: 'Mağazalar',
    gifMode: 'GIF yarat',
    openGoogleMaps: 'Google Xəritədə aç',
    imageStylesNavTitle: 'Şəkil yarat',
    animationsNavTitle: 'Animasiya',
    glassBlurTitle: 'Bulanıqlıq və şüşə',
    prettyEffectsTitle: 'Gözəl effektlər',
  }),
  ka: mergeFeature({
    mapMode: 'AI რუკა',
    musicMode: 'მუსიკა',
    shoppingMode: 'მაღაზიები',
    gifMode: 'GIF შექმნა',
    openGoogleMaps: 'Google Maps-ში გახსნა',
    imageStylesNavTitle: 'სურათის შექმნა',
    animationsNavTitle: 'ანიმაცია',
    glassBlurTitle: 'ბუნდოვანება და მინა',
    prettyEffectsTitle: 'ლამაზი ეფექტები',
  }),
  hy: mergeFeature({
    mapMode: 'ԱԲ Քարտեզ',
    musicMode: 'Երաժշտություն',
    shoppingMode: 'Խանութներ',
    gifMode: 'Ստեղծել GIF',
    openGoogleMaps: 'Բացել Google Քարտեզում',
    imageStylesNavTitle: 'Ստեղծել նկար',
    animationsNavTitle: 'Անիմացիա',
    glassBlurTitle: 'Ապակու էֆեկտ',
    prettyEffectsTitle: 'Գեղեցիկ էֆեկտներ',
  }),
  ms: mergeFeature({
    mapMode: 'Peta AI',
    musicMode: 'Muzik',
    shoppingMode: 'Kedai',
    gifMode: 'Cipta GIF',
    openGoogleMaps: 'Buka di Google Maps',
    imageStylesNavTitle: 'Cipta Imej',
    animationsNavTitle: 'Animasi',
    glassBlurTitle: 'Kabur & Kaca',
    prettyEffectsTitle: 'Kesan Cantik',
  }),
  mn: mergeFeature({
    mapMode: 'AI Газрын зураг',
    musicMode: 'Хөгжим',
    shoppingMode: 'Дэлгүүр',
    gifMode: 'GIF үүсгэх',
    openGoogleMaps: 'Google Газрын зурагт нээх',
    imageStylesNavTitle: 'Зураг үүсгэх',
    animationsNavTitle: 'Анимац',
    glassBlurTitle: 'Шилэн бүрхүүл',
    prettyEffectsTitle: 'Гоёмсог эффект',
  }),
  'zh-TW': mergeFeature({
    mapMode: 'AI 地圖',
    mapPlaceholder: '輸入地址、城市或地點（例如：弗萊貝格附近的咖啡廳）...',
    musicMode: '音樂搜尋',
    musicPlaceholder: '搜尋歌曲、歌手或相似音樂...',
    shoppingMode: '商店與商品',
    shoppingPlaceholder: '想比較哪款商品或尋找哪家商店？...',
    gifMode: '建立 GIF',
    gifPlaceholder: '描述你想產生的動畫或貼圖 GIF...',
    creatingGif: '正在產生 GIF 動畫影格...',
    openGoogleMaps: '在 Google 地圖中開啟',
    coordinatesLabel: '座標',
    findProductBtn: '搜尋商品',
    gifPlaying: 'GIF 播放中',
    gifPaused: '已暫停',
    gifFrameOf: '第 {curr}/{total} 格',
    downloadGif: '下載 GIF',
    smartToolsHeader: '智慧搜尋與 GIF',
    imageStylesNavTitle: '建立圖像',
    imageStylesNavSubtitle: '18 種生圖風格庫',
    animationsNavTitle: '動畫與引擎',
    glassBlurTitle: '毛玻璃效果',
    prettyEffectsTitle: '精緻特效',
    integrationsTitle: '整合服務',
    integrationEmailTitle: '電子郵件',
    integrationCalendarTitle: '日曆',
    integrationContactsTitle: '聯絡人',
    integrationWalletTitle: '錢包',
    integrationPasswordsTitle: '密碼',
    integrationConnectStatus: '連線',
    integrationConnectedStatus: '已連線',
    integrationSoonBadge: '即將推出',
    memoryImportTitle: '匯入記憶',
    memoryImportApplyBtn: '匯入至 ORETM AI 記憶',
  }),
  cy: mergeFeature({
    mapMode: 'Map AI',
    musicMode: 'Cerddoriaeth',
    shoppingMode: 'Siopa',
    gifMode: 'Creu GIF',
    openGoogleMaps: 'Agor yn Google Maps',
    imageStylesNavTitle: 'Creu Delwedd',
    animationsNavTitle: 'Animeiddiad',
    integrationsTitle: 'Integreiddiadau',
    integrationEmailTitle: 'E-bost',
    integrationCalendarTitle: 'Calendr',
    integrationContactsTitle: 'Cysylltiadau',
    integrationWalletTitle: 'Waled',
    integrationPasswordsTitle: 'Cyfrineiriau',
    integrationConnectStatus: 'Cysylltu',
    integrationSoonBadge: 'Cyn bo hir',
    memoryImportTitle: 'Mewnforio Cof',
  }),
  fa: mergeFeature({
    mapMode: 'نقشه هوشمند',
    musicMode: 'موسیقی',
    shoppingMode: 'فروشگاه‌ها',
    gifMode: 'ساخت GIF',
    openGoogleMaps: 'باز کردن در Google Maps',
    imageStylesNavTitle: 'ساخت تصویر',
    animationsNavTitle: 'انیمیشن',
    glassBlurTitle: 'شیشه مات',
    prettyEffectsTitle: 'جلوه‌های زیبا',
    integrationsTitle: 'یکپارچه‌سازی‌ها',
    integrationEmailTitle: 'ایمیل',
    integrationCalendarTitle: 'تقویم',
    integrationContactsTitle: 'مخاطبین',
    integrationWalletTitle: 'کیف پول',
    integrationPasswordsTitle: 'گذرواژه‌ها',
    integrationConnectStatus: 'اتصال',
    integrationConnectedStatus: 'متصل',
    integrationSoonBadge: 'به‌زودی',
    memoryImportTitle: 'ورود حافظه',
    memoryImportApplyBtn: 'وارد کردن به حافظه ORETM AI',
  }),
  ga: mergeFeature({
    mapMode: 'Léarscáil AI',
    musicMode: 'Ceol',
    shoppingMode: 'Siopadóireacht',
    gifMode: 'Cruthaigh GIF',
    openGoogleMaps: 'Oscail i Google Maps',
    imageStylesNavTitle: 'Cruthaigh Íomhá',
    animationsNavTitle: 'Beochan',
    integrationsTitle: 'Comhtháthú',
    integrationEmailTitle: 'Ríomhphost',
    integrationCalendarTitle: 'Féilire',
    integrationContactsTitle: 'Teagmhálaithe',
    integrationWalletTitle: 'Sparán',
    integrationPasswordsTitle: 'Pasfhocail',
    integrationConnectStatus: 'Ceangail',
    integrationSoonBadge: 'Go luath',
    memoryImportTitle: 'Iompórtáil Cuimhne',
  }),
  ps: mergeFeature({
    mapMode: 'هوښیاره نقشه',
    musicMode: 'موسیقي',
    shoppingMode: 'پیرود',
    gifMode: 'GIF جوړول',
    openGoogleMaps: 'په Google Maps کې خلاصول',
    imageStylesNavTitle: 'انځور جوړول',
    animationsNavTitle: 'انیمیشن',
    integrationsTitle: 'ادغامونه',
    integrationEmailTitle: 'برېښنالیک',
    integrationCalendarTitle: 'کلیزه',
    integrationContactsTitle: 'اړیکې',
    integrationWalletTitle: 'بټوه',
    integrationPasswordsTitle: 'پټنومونه',
    integrationConnectStatus: 'نښلول',
    integrationSoonBadge: 'ژر',
    memoryImportTitle: 'حافظه راوستل',
  }),
  lb: mergeFeature({
    mapMode: 'AI-Kaart',
    musicMode: 'Musek',
    shoppingMode: 'Akeef',
    gifMode: 'GIF erstellen',
    openGoogleMaps: 'A Google Maps opmaachen',
    imageStylesNavTitle: 'Bild erstellen',
    animationsNavTitle: 'Animatioun',
    integrationsTitle: 'Integratiounen',
    integrationEmailTitle: 'E-Mail',
    integrationCalendarTitle: 'Kalenner',
    integrationContactsTitle: 'Kontakter',
    integrationWalletTitle: 'Portemonnaie',
    integrationPasswordsTitle: 'Passwierder',
    integrationConnectStatus: 'Verbannen',
    integrationSoonBadge: 'Geschwënn',
    memoryImportTitle: 'Gediechtnes importéieren',
  }),
  tt: mergeFeature({
    mapMode: 'ИИ-Карта',
    musicMode: 'Музыка',
    shoppingMode: 'Кибетләр',
    gifMode: 'GIF ясау',
    openGoogleMaps: 'Google Картада ачу',
    imageStylesNavTitle: 'Рәсем ясау',
    animationsNavTitle: 'Анимация',
    integrationsTitle: 'Интеграцияләр',
    integrationEmailTitle: 'Электрон почта',
    integrationCalendarTitle: 'Календарь',
    integrationContactsTitle: 'Элемтәләр',
    integrationWalletTitle: 'Янчык',
    integrationPasswordsTitle: 'Серсүзләр',
    integrationConnectStatus: 'Тоташу',
    integrationSoonBadge: 'Тиздән',
    memoryImportTitle: 'Хәтер импорты',
    memoryImportApplyBtn: 'ORETM AI хәтеренә импортлау',
  }),
  ne: mergeFeature({
    mapMode: 'AI नक्सा',
    musicMode: 'संगीत',
    shoppingMode: 'किनमेल',
    gifMode: 'GIF बनाउनुहोस्',
    openGoogleMaps: 'Google Maps मा खोल्नुहोस्',
    imageStylesNavTitle: 'तस्वीर बनाउनुहोस्',
    animationsNavTitle: 'एनिमेसन',
    integrationsTitle: 'एकीकरण',
    integrationEmailTitle: 'इमेल',
    integrationCalendarTitle: 'पात्रो',
    integrationContactsTitle: 'सम्पर्कहरू',
    integrationWalletTitle: 'वालेट',
    integrationPasswordsTitle: 'पासवर्डहरू',
    integrationConnectStatus: 'जडान गर्नुहोस्',
    integrationSoonBadge: 'छिट्टै',
    memoryImportTitle: 'मेमोरी आयात',
  }),
  ug: mergeFeature({
    mapMode: 'AI خەرىتە',
    musicMode: 'مۇزىكا',
    shoppingMode: 'سودا',
    gifMode: 'GIF ياساش',
    openGoogleMaps: 'Google خەرىتىدە ئېچىش',
    imageStylesNavTitle: 'رەسىم ياساش',
    animationsNavTitle: 'ئانىماتسىيە',
    integrationsTitle: 'بىرىكتۈرۈشلەر',
    integrationEmailTitle: 'ئېلخەت',
    integrationCalendarTitle: 'كالېندار',
    integrationContactsTitle: 'ئالاقىداشلار',
    integrationWalletTitle: 'ھەميان',
    integrationPasswordsTitle: 'پاروللار',
    integrationConnectStatus: 'ئۇلاش',
    integrationSoonBadge: 'پات يېقىندا',
    memoryImportTitle: 'ئەستە ساقلاشنى ئەكىرىش',
  }),
  be: mergeFeature({
    imageStylesNavTitle: 'Стварыць выяву',
    animationsNavTitle: 'Анімацыі',
    integrationsTitle: 'Інтэграцыі',
    memoryImportTitle: 'Імпарт памяці',
  }),
  bg: mergeFeature({
    imageStylesNavTitle: 'Създай изображение',
    animationsNavTitle: 'Анимации',
    integrationsTitle: 'Интеграции',
    memoryImportTitle: 'Импорт на памет',
  }),
  da: mergeFeature({
    imageStylesNavTitle: 'Opret billede',
    animationsNavTitle: 'Animationer',
    integrationsTitle: 'Integrationer',
    memoryImportTitle: 'Importér hukommelse',
  }),
  fi: mergeFeature({
    imageStylesNavTitle: 'Luo kuva',
    animationsNavTitle: 'Animaatiot',
    integrationsTitle: 'Integraatiot',
    memoryImportTitle: 'Tuo muisti',
  }),
  no: mergeFeature({
    imageStylesNavTitle: 'Lag bilde',
    animationsNavTitle: 'Animasjoner',
    integrationsTitle: 'Integrasjoner',
    memoryImportTitle: 'Importer minne',
  }),
  hu: mergeFeature({
    imageStylesNavTitle: 'Kép készítése',
    animationsNavTitle: 'Animációk',
    integrationsTitle: 'Integrációk',
    memoryImportTitle: 'Memória importálása',
  }),
  sk: mergeFeature({
    imageStylesNavTitle: 'Vytvoriť obrázok',
    animationsNavTitle: 'Animácie',
    integrationsTitle: 'Integrácie',
    memoryImportTitle: 'Import pamäte',
  }),
  hr: mergeFeature({
    imageStylesNavTitle: 'Stvori sliku',
    animationsNavTitle: 'Animacije',
    integrationsTitle: 'Integracije',
    memoryImportTitle: 'Uvoz memorije',
  }),
  sr: mergeFeature({
    imageStylesNavTitle: 'Направи слику',
    animationsNavTitle: 'Анимације',
    integrationsTitle: 'Интеграције',
    memoryImportTitle: 'Увоз меморије',
  }),
  bs: mergeFeature({
    imageStylesNavTitle: 'Napravi sliku',
    animationsNavTitle: 'Animacije',
    integrationsTitle: 'Integracije',
    memoryImportTitle: 'Uvoz memorije',
  }),
  et: mergeFeature({
    imageStylesNavTitle: 'Loo pilt',
    animationsNavTitle: 'Animatsioonid',
    integrationsTitle: 'Integratsioonid',
    memoryImportTitle: 'Impordi mälu',
  }),
  lv: mergeFeature({
    imageStylesNavTitle: 'Izveidot attēlu',
    animationsNavTitle: 'Animācijas',
    integrationsTitle: 'Integrācijas',
    memoryImportTitle: 'Importēt atmiņu',
  }),
  lt: mergeFeature({
    imageStylesNavTitle: 'Sukurti paveikslėlį',
    animationsNavTitle: 'Animacijos',
    integrationsTitle: 'Integracijos',
    memoryImportTitle: 'Importuoti atmintį',
  }),
};

export function getFeatureI18n(lang: ResponseLanguage): FeatureI18n {
  return FEATURE_LOCALES[lang] ?? EN_FEATURES;
}

export interface UiLanguageChip {
  code: ResponseLanguage;
  short: string;
  label: string;
}

export const UI_LANGUAGE_CHIPS: UiLanguageChip[] = [
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'tr', short: 'TR', label: 'Türkçe' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'kk', short: 'KK', label: 'Қазақша' },
  { code: 'uk', short: 'UK', label: 'Українська' },
  { code: 'zh', short: 'ZH', label: '中文' },
];

export interface PolishedUiI18n {
  navShop: string;
  navPlans: string;
  tabOverview: string;
  tabWardrobe: string;
  tabEvents: string;
  tabInventory: string;
  wardrobeOpenedOf: (owned: number, total: number) => string;
  toStoreBtn: string;
  languageTitle: string;
  languageSubtitle: string;
  avatarsTitle: string;
  framesTitle: string;
  ornamentsTitle: string;
  titlesTitle: string;
  themesTitle: string;
  nickColorsTitle: string;
  uploadPhoto: string;
  removePhoto: string;
  storeHeader: string;
  plansHeader: string;
  promoTab: string;
  subsTab: string;
  tokensOretmikiTab: string;
  chestsJarsTab: string;
  styleTab: string;
  bundlesTitle: string;
  chestsReadyTitle: string;
  jarsReadyTitle: string;
  openAction: string;
  smashAction: string;
  saveProfileBtn: string;
}

const POLISHED_UI_LOCALES: Partial<Record<ResponseLanguage, PolishedUiI18n>> = {
  ru: {
    navShop: 'Магазин',
    navPlans: 'Планы',
    tabOverview: 'Обзор',
    tabWardrobe: 'Гардероб и Стиль',
    tabEvents: 'Ивенты и Колесо',
    tabInventory: 'Инвентарь',
    wardrobeOpenedOf: (o, t) => `Открыто: ${o} из ${t}`,
    toStoreBtn: 'В Магазин',
    languageTitle: 'Язык интерфейса и ответов',
    languageSubtitle: 'Мгновенно переключает язык приложения',
    avatarsTitle: 'Аватарки ORETM (16 стилей + фото)',
    framesTitle: 'Мои рамки аватара',
    ornamentsTitle: 'Корона и украшения',
    titlesTitle: 'Мои титулы',
    themesTitle: 'Мои темы и фон чата',
    nickColorsTitle: 'Цвет и сияние ника',
    uploadPhoto: 'Загрузить фото',
    removePhoto: 'Убрать фото',
    storeHeader: 'Магазин ORETM AI',
    plansHeader: 'Планы и VIP-статус',
    promoTab: 'Акции и Наборы',
    subsTab: 'Подписки',
    tokensOretmikiTab: 'Жетоны и Оретмики',
    chestsJarsTab: 'Сундуки и Банки',
    styleTab: 'Стиль и Темы',
    bundlesTitle: 'Выгодные комбо-наборы',
    chestsReadyTitle: 'Сундуки к открытию',
    jarsReadyTitle: 'Банки для разбития',
    openAction: 'Открыть',
    smashAction: 'Разбить',
    saveProfileBtn: 'Сохранить профиль',
  },
  en: {
    navShop: 'Store',
    navPlans: 'Plans',
    tabOverview: 'Overview',
    tabWardrobe: 'Wardrobe & Style',
    tabEvents: 'Events & Wheel',
    tabInventory: 'Inventory',
    wardrobeOpenedOf: (o, t) => `Unlocked: ${o} of ${t}`,
    toStoreBtn: 'Go to Store',
    languageTitle: 'Interface & Reply Language',
    languageSubtitle: 'Switches app language immediately',
    avatarsTitle: 'ORETM Avatars (16 Styles + Photo)',
    framesTitle: 'Owned Avatar Frames',
    ornamentsTitle: 'Crown & Ornaments',
    titlesTitle: 'Owned Titles',
    themesTitle: 'Owned Themes & Backgrounds',
    nickColorsTitle: 'Nickname Color & Glow',
    uploadPhoto: 'Upload Photo',
    removePhoto: 'Remove Photo',
    storeHeader: 'ORETM AI Store',
    plansHeader: 'Plans & VIP Status',
    promoTab: 'Deals & Bundles',
    subsTab: 'Subscriptions',
    tokensOretmikiTab: 'Tokens & Oretmiki',
    chestsJarsTab: 'Chests & Jars',
    styleTab: 'Style & Themes',
    bundlesTitle: 'Value Combo Bundles',
    chestsReadyTitle: 'Chests Ready to Open',
    jarsReadyTitle: 'Breakable Jars',
    openAction: 'Open',
    smashAction: 'Smash',
    saveProfileBtn: 'Save Profile',
  },
  tr: {
    navShop: 'Mağaza',
    navPlans: 'Planlar',
    tabOverview: 'Genel Bakış',
    tabWardrobe: 'Gardırop ve Stil',
    tabEvents: 'Etkinlik ve Çark',
    tabInventory: 'Envanter',
    wardrobeOpenedOf: (o, t) => `Açılan: ${o} / ${t}`,
    toStoreBtn: 'Mağazaya Git',
    languageTitle: 'Arayüz ve Yanıt Dili',
    languageSubtitle: 'Uygulama dilini anında değiştirir',
    avatarsTitle: 'ORETM Avatarları (16 Stil + Foto)',
    framesTitle: 'Sahip Olunan Çerçeveler',
    ornamentsTitle: 'Taç ve Süslemeler',
    titlesTitle: 'Sahip Olunan Unvanlar',
    themesTitle: 'Temalar ve Sohbet Arka Planı',
    nickColorsTitle: 'Takma Ad Rengi',
    uploadPhoto: 'Fotoğraf Yükle',
    removePhoto: 'Fotoğrafı Kaldır',
    storeHeader: 'ORETM AI Mağazası',
    plansHeader: 'Planlar ve VIP',
    promoTab: 'Fırsatlar ve Paketler',
    subsTab: 'Abonelikler',
    tokensOretmikiTab: 'Jeton ve Oretmik',
    chestsJarsTab: 'Sandıklar ve Kavanozlar',
    styleTab: 'Stil ve Temalar',
    bundlesTitle: 'Avantajlı Kombo Paketler',
    chestsReadyTitle: 'Açılmaya Hazır Sandıklar',
    jarsReadyTitle: 'Kırılacak Kavanozlar',
    openAction: 'Aç',
    smashAction: 'Kır',
    saveProfileBtn: 'Profili Kaydet',
  },
  de: {
    navShop: 'Shop',
    navPlans: 'Pläne',
    tabOverview: 'Übersicht',
    tabWardrobe: 'Garderobe & Stil',
    tabEvents: 'Events & Glücksrad',
    tabInventory: 'Inventar',
    wardrobeOpenedOf: (o, t) => `Freigeschaltet: ${o} von ${t}`,
    toStoreBtn: 'Zum Shop',
    languageTitle: 'Sprache der Oberfläche',
    languageSubtitle: 'Wechselt die App-Sprache sofort',
    avatarsTitle: 'ORETM-Avatare (16 Stile + Foto)',
    framesTitle: 'Eigene Avatar-Rahmen',
    ornamentsTitle: 'Krone & Dekore',
    titlesTitle: 'Eigene Titel',
    themesTitle: 'Eigene Themes & Hintergründe',
    nickColorsTitle: 'Namensfarbe & Glanz',
    uploadPhoto: 'Foto hochladen',
    removePhoto: 'Foto entfernen',
    storeHeader: 'ORETM AI Shop',
    plansHeader: 'Pläne & VIP-Status',
    promoTab: 'Angebote & Pakete',
    subsTab: 'Abos',
    tokensOretmikiTab: 'Tokens & Oretmiki',
    chestsJarsTab: 'Truhen & Gläser',
    styleTab: 'Stil & Themes',
    bundlesTitle: 'Vorteils-Kombi-Pakete',
    chestsReadyTitle: 'Bereite Truhen',
    jarsReadyTitle: 'Gläser zum Zerbrechen',
    openAction: 'Öffnen',
    smashAction: 'Zerbrechen',
    saveProfileBtn: 'Profil speichern',
  },
  kk: {
    navShop: 'Дүкен',
    navPlans: 'Жоспарлар',
    tabOverview: 'Шолу',
    tabWardrobe: 'Гардероб және Стиль',
    tabEvents: 'Ивенттер мен Дөңгелек',
    tabInventory: 'Инвентарь',
    wardrobeOpenedOf: (o, t) => `Ашылды: ${o} / ${t}`,
    toStoreBtn: 'Дүкенге өту',
    languageTitle: 'Интерфейс және жауап тілі',
    languageSubtitle: 'Қолданба тілін бірден ауыстырады',
    avatarsTitle: 'ORETM аватарлары (16 стиль + фото)',
    framesTitle: 'Менің жақтауларым',
    ornamentsTitle: 'Тәж және әшекейлер',
    titlesTitle: 'Менің атақтарым',
    themesTitle: 'Менің тақырыптарым',
    nickColorsTitle: 'Ник түсі мен жарқылы',
    uploadPhoto: 'Фото жүктеу',
    removePhoto: 'Фотоны өшіру',
    storeHeader: 'ORETM AI Дүкені',
    plansHeader: 'Жоспарлар мен VIP',
    promoTab: 'Акциялар мен Жинақтар',
    subsTab: 'Жазылымдар',
    tokensOretmikiTab: 'Жетістер мен Оретмик',
    chestsJarsTab: 'Сандықтар мен Банкалар',
    styleTab: 'Стиль және Тақырыптар',
    bundlesTitle: 'Тиімді комбо-жинақтар',
    chestsReadyTitle: 'Ашуға дайын сандықтар',
    jarsReadyTitle: 'Сындыратын банкалар',
    openAction: 'Ашу',
    smashAction: 'Сындыру',
    saveProfileBtn: 'Профильді сақтау',
  },
  uk: {
    navShop: 'Магазин',
    navPlans: 'Плани',
    tabOverview: 'Огляд',
    tabWardrobe: 'Гардероб і Стиль',
    tabEvents: 'Івенти й Колесо',
    tabInventory: 'Інвентар',
    wardrobeOpenedOf: (o, t) => `Відкрито: ${o} з ${t}`,
    toStoreBtn: 'До Магазину',
    languageTitle: 'Мова інтерфейсу та відповідей',
    languageSubtitle: 'Миттєво перемикає мову застосунку',
    avatarsTitle: 'Аватарки ORETM (16 стилів + фото)',
    framesTitle: 'Мої рамки аватара',
    ornamentsTitle: 'Корона та прикраси',
    titlesTitle: 'Мої титули',
    themesTitle: 'Мої теми та фон чату',
    nickColorsTitle: 'Колір і сяйво ніка',
    uploadPhoto: 'Завантажити фото',
    removePhoto: 'Прибрати фото',
    storeHeader: 'Магазин ORETM AI',
    plansHeader: 'Плани та VIP-статус',
    promoTab: 'Акції та Набори',
    subsTab: 'Підписки',
    tokensOretmikiTab: 'Жетони й Оретміки',
    chestsJarsTab: 'Скрині та Банки',
    styleTab: 'Стиль і Теми',
    bundlesTitle: 'Вигідні комбо-набори',
    chestsReadyTitle: 'Скрині для відкриття',
    jarsReadyTitle: 'Банки для розбиття',
    openAction: 'Відкрити',
    smashAction: 'Розбити',
    saveProfileBtn: 'Зберегти профіль',
  },
  zh: {
    navShop: '商店',
    navPlans: '套餐计划',
    tabOverview: '概览',
    tabWardrobe: '衣橱与风格',
    tabEvents: '活动与转盘',
    tabInventory: '背包库存',
    wardrobeOpenedOf: (o, t) => `已解锁：${o} / ${t}`,
    toStoreBtn: '前往商店',
    languageTitle: '界面与回复语言',
    languageSubtitle: '即时切换应用界面语言',
    avatarsTitle: 'ORETM 头像（16 款 + 自定义）',
    framesTitle: '已拥有的头像框',
    ornamentsTitle: '皇冠与挂饰',
    titlesTitle: '已拥有的称号',
    themesTitle: '已拥有的主题与背景',
    nickColorsTitle: '昵称流光色',
    uploadPhoto: '上传照片',
    removePhoto: '移除照片',
    storeHeader: 'ORETM AI 商店',
    plansHeader: '套餐与 VIP 权益',
    promoTab: '特惠与礼包',
    subsTab: '会员订阅',
    tokensOretmikiTab: '代币与奥雷特米克',
    chestsJarsTab: '宝箱与罐子',
    styleTab: '外观与主题',
    bundlesTitle: '超值组合礼包',
    chestsReadyTitle: '待开启宝箱',
    jarsReadyTitle: '可砸开罐子',
    openAction: '开启',
    smashAction: '砸开',
    saveProfileBtn: '保存个人资料',
  },
};

export function getPolishedUiI18n(lang: ResponseLanguage): PolishedUiI18n {
  return POLISHED_UI_LOCALES[lang] ?? POLISHED_UI_LOCALES.en!;
}

