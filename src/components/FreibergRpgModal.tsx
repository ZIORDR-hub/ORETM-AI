import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bus,
  Camera,
  Car,
  CheckCircle2,
  Compass,
  Cpu,
  Flashlight,
  Gamepad2,
  Globe2,
  Headphones,
  Heart,
  Home,
  KeyRound,
  Lightbulb,
  Map as MapIcon,
  Monitor,
  Moon,
  Music,
  Plane,
  Play,
  Radio,
  Rocket,
  RotateCcw,
  Save,
  ScrollText,
  Send,
  ShieldAlert,
  Shuffle,
  Skull,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  TrainFront,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ARTEM_SPACE_QUIZ,
  ARTEM_SPACE_TOPICS,
  CHAR_TO_TILE,
  CHINESE_MENU_DISHES,
  CORE_BOSS_IDS,
  createInitialRpgSave,
  DENIS_COUNTRIES,
  DENIS_EXE_QUESTIONS,
  DENIS_QUIZ_QUESTIONS,
  DENIS_TECH_TOPICS,
  evaluateNpcFreeText,
  FREIBERG_LORE_NOTES,
  FreibergRpgSaveState,
  getLevelSpecForExp,
  INITIAL_MAP_CRATES,
  loadFreibergRpgSave,
  ROAD_TRAFFIC_LANES,
  RPG_BOSSES,
  RPG_BUS_STOPS,
  RPG_CUTSCENES,
  RPG_ITEMS,
  RPG_LEVEL_TABLE,
  RPG_MAPS,
  RPG_QUEST_LOG,
  RpgBossId,
  RpgCutsceneId,
  RpgDialogueChoice,
  RpgDirection,
  RpgEndingId,
  RpgInteractable,
  RpgItemId,
  RpgMood,
  RpgSavedAudioMode,
  saveFreibergRpgSave,
  SOLID_TILES,
  WORLD_FLIGHT_DESTINATIONS,
  WORLD_MAP_LOCATIONS,
} from '../utils/freibergRpgData';
import type { RpgMapId, RpgTileKind, ZiordrPhonePhoto } from '../utils/freibergRpgTypes';
import { FreibergPhoneModal } from './FreibergPhoneModal';
import {
  freibergAudio,
  RPG_MP3_TRACK_ORDER,
  RPG_MP3_TRACKS,
  type RpgBgmTrackKey,
} from '../utils/freibergRpgAudio';
import {
  BATTLE_BOX,
  BattleProjectile,
  CANVAS_H,
  CANVAS_W,
  drawBossBattleScene,
  drawFlightCabinScene,
  drawFnafCctvFeed,
  drawOverworldScene,
  drawPortraitToCanvas,
  drawRpgMinimapToCanvas,
  FNAF_CAMERAS,
  OVERWORLD_H,
  OVERWORLD_W,
  PORTRAIT_SIZE,
  type OverworldExtraFx,
} from '../utils/freibergRpgPixelArt';
import {
  drawAnimatedDenisExe,
  drawTrainWindowScene,
} from '../utils/freibergRpgExpansionArt';

interface FreibergRpgModalProps {
  open: boolean;
  profileId: string;
  musicVolume?: number;
  sfxVolume?: number;
  onClose: () => void;
  onFinalBossDefeated: () => void;
  onDenisExeDefeated?: () => void;
}

interface ActiveDialogue {
  interactableId?: string;
  isNpc?: boolean;
  speaker: string;
  portrait: RpgInteractable['portrait'];
  mood?: RpgMood;
  lineMoods?: RpgMood[];
  voicePitch: number;
  lines: string[];
  lineIndex: number;
  choices?: RpgDialogueChoice[];
  choiceIndex: number;
}

interface ActiveCutscene {
  id: RpgCutsceneId;
  beatIndex: number;
  startBossAfter?: RpgBossId;
}

type BattlePhase =
  | 'menu'
  | 'act'
  | 'item'
  | 'attack_bar'
  | 'enemy_turn'
  | 'denis_question'
  | 'victory'
  | 'defeat';

interface ActiveBattle {
  bossId: RpgBossId;
  enemyHp: number;
  enemyMaxHp: number;
  phase: BattlePhase;
  menuIndex: number;
  subIndex: number;
  message: string;
  actRespectBonus: number;
  actPoints: number;
  attackBarPos: number;
  attackBarResolved: boolean;
  oretmPhase: 1 | 2 | 3;
  zhenyaSummons?: {
    denis: boolean;
    timofey: boolean;
    artem: boolean;
  };
}

const HEART_SPEED = 122; // px/sec inside 272x122 battle box
const HEART_FOCUS_SPEED = 72; // px/sec precision focus dodge with Shift/toggle
const HERO_WALK_SPEED = 4.7; // tiles/sec continuous Undertale movement
const HERO_SPRINT_SPEED = 6.9; // tiles/sec sprint movement with Shift/toggle

interface PropInspectSpec {
  label: string;
  speaker: string;
  portrait: RpgInteractable['portrait'];
  mood: RpgMood;
  lines: string[];
  sfx?: 'tv' | 'coin' | 'splash' | 'honk';
}

const PROP_INSPECT_SPECS: Partial<Record<RpgTileKind, PropInspectSpec>> = {
  poster: {
    label: 'Настенный постер / Картина',
    speaker: 'Армин · Осмотр стены',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Чёткий 32-битный постер в рамке: неоновые горы Саксонии, звёзды Фрайберга и эмблема старого 16-битного картриджа!'],
  },
  puddle: {
    label: 'Блестящая лужа на мостовой',
    speaker: 'Армин · Отражение',
    portrait: 'hero',
    mood: 'surprised',
    sfx: 'splash',
    lines: ['В зеркальной воде отражаются уличные фонари, окна домов и ночное небо. Ощущение прямо как в OneShot!'],
  },
  sofa: {
    label: 'Мягкий диван',
    speaker: 'Армин · Интерьер',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Удобный плюшевый диван с подушками. Идеально, чтобы перевести дух после беготни по Фрайбергу!'],
  },
  bed: {
    label: 'Уютная кровать',
    speaker: 'Армин · Спальня',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Аккуратно заправленная кровать с мягким одеялом. Пахнет свежим зимним вечером и домом.'],
  },
  pc: {
    label: 'Двухмониторный компьютер',
    speaker: 'Армин · Рабочий стол',
    portrait: 'tv',
    mood: 'smirk',
    sfx: 'tv',
    lines: ['На двух мониторах крутятся строки кода 16/32-битного движка и график сигнала ORETM_CORE.'],
  },
  tv: {
    label: 'Широкий телевизор',
    speaker: 'Армин · Экран ТВ',
    portrait: 'tv',
    mood: 'neutral',
    sfx: 'tv',
    lines: ['По экрану бегут ретро-новости Саксонии и заставка ночного прогноза погоды.'],
  },
  console: {
    label: 'Игровая ретро-консоль',
    speaker: 'Армин · Геймпад',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Подключена к экрану с двумя джойстиками. Денис «PLAY +» точно поставил бы на ней мировой рекорд!'],
  },
  shelf: {
    label: 'Шкаф / Книжный стеллаж',
    speaker: 'Армин · Полки',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['Плотно заставлен книгами, атласами городов мира, старыми тетрадями и коробочками с деталями.'],
  },
  closet: {
    label: 'Высокий платяной шкаф',
    speaker: 'Армин · Укрытие',
    portrait: 'hero',
    mood: 'serious',
    lines: ['Внутри тихо и темно — отличное место для одежды... или чтобы спрятаться от Rush!'],
  },
  desk: {
    label: 'Письменный стол с лампой',
    speaker: 'Армин · Стол',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['Тёплая настольная лампа освещает блокнот, ручки и карту маршрута по Фрайбергу и Дрездену.'],
  },
  fridge: {
    label: 'Холодильник',
    speaker: 'Армин · Кухня',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Тихо гудит. На дверце висят магнитики из Турции, Казахстана, Испании и Саксонии.'],
  },
  stove: {
    label: 'Кухонная плита',
    speaker: 'Армин · Кухня',
    portrait: 'hero',
    mood: 'happy',
    lines: ['На конфорке ещё тёплая кастрюля с ароматным бульоном. Надо не забыть перекусить перед боем!'],
  },
  bath: {
    label: 'Ванна с плиткой',
    speaker: 'Армин · Ванная',
    portrait: 'hero',
    mood: 'neutral',
    sfx: 'splash',
    lines: ['Белоснежная ванна и чистый кафель — капли воды тихо блестят под светом лампы.'],
  },
  sink: {
    label: 'Раковина и кран',
    speaker: 'Армин · Умывальник',
    portrait: 'hero',
    mood: 'neutral',
    sfx: 'splash',
    lines: ['Холодная саксонская вода мгновенно бодрит после долгой прогулки по морозу!'],
  },
  mirror: {
    label: 'Зеркало на стене',
    speaker: 'Армин · Отражение',
    portrait: 'hero',
    mood: 'smirk',
    lines: ['Это всё ещё ты, Армин! В чёрном худи, очках и полной готовности дойти до финала.'],
  },
  bench: {
    label: 'Уличная скамейка',
    speaker: 'Армин · Скамейка',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Крепкая деревянная скамейка на чугунных ножках под тёплым светом фонаря.'],
  },
  bin: {
    label: 'Урна / Ящик',
    speaker: 'Армин · Осмотр',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['На этот раз внутри только смятые чеки и фантики — всё ценное уже в надежных руках!'],
  },
  car: {
    label: 'Припаркованный автомобиль',
    speaker: 'Армин · Машина',
    portrait: 'car',
    mood: 'smirk',
    sfx: 'honk',
    lines: ['Кузов блестит от фонарей, стёкла слегка запотели. Главное — соблюдать правила при Polizei!'],
  },
  fountain: {
    label: 'Городской фонтан',
    speaker: 'Армин · Площадь',
    portrait: 'hero',
    mood: 'happy',
    sfx: 'splash',
    lines: ['Каменные борта украшены барельефами, а струи воды переливаются синими огнями.'],
  },
  city_monument: {
    label: 'Монумент и статуя',
    speaker: 'Армин · Достопримечательность',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Величественный памятник на гранитном постаменте — символ города, притягивающий взгляды туристов.'],
  },
  xmas_tree: {
    label: 'Новогодняя ёлка с огнями',
    speaker: 'Армин · Праздник',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Разноцветные гирлянды, золотая звезда на макушке и густой хвойный аромат зимы!'],
  },
  tree: {
    label: 'Заснеженное дерево',
    speaker: 'Армин · Улица',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['Пушистый снег лежит на ветках. Если прислушаться — где-то наверху перекликаются вороны Дениса.'],
  },
  lamp: {
    label: 'Светящийся уличный фонарь',
    speaker: 'Армин · Фонарь',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Тёплый золотистый конус света разгоняет вечерний полумрак, прямо как в уютных кварталах OneShot.'],
  },
  flicker_lamp: {
    label: 'Мигающий фонарь',
    speaker: 'Армин · Настороже',
    portrait: 'hero',
    mood: 'serious',
    lines: ['Лампа нервно потрескивает и мигает... Лучше держаться поближе к шкафу, если рядом бродит сущность!'],
  },
  flowerbed: {
    label: 'Клумба / Декоративные кусты',
    speaker: 'Армин · Флора',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Ухоженные вечнозелёные кустики и яркие цветочки в декоративном обрамлении.'],
  },
  bamboo: {
    label: 'Стебли зелёного бамбука',
    speaker: 'Армин · Декор',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Свежие изумрудные побеги бамбука создают атмосферу тихого восточного дворика.'],
  },
  school_desk: {
    label: 'Школьная парта',
    speaker: 'Армин · Класс Oehain',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['На парте аккуратно лежат учебник географии и конспекты по информатике герра Мюллера.'],
  },
  chalkboard: {
    label: 'Школьная доска',
    speaker: 'Армин · Класс Oehain',
    portrait: 'hero',
    mood: 'smirk',
    lines: ['Мелом выведены: «1168 — основание Фрайберга» и схема векторов для уворота в бою!'],
  },
  locker: {
    label: 'Школьный / Раздевалочный шкафчик',
    speaker: 'Армин · Коридор',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['Металлическая дверца с замочком и наклейкой любимой музыкальной группы.'],
  },
  kebab_counter: {
    label: 'Стеклянная витрина соусов и мяса',
    speaker: 'Армин · Kebab Haus',
    portrait: 'mehmed',
    mood: 'happy',
    lines: ['Свежие овощи, чесночный и острый соус, хрустящий лаваш — аромат просто сбивает с ног!'],
  },
  kebab_spit: {
    label: 'Крутящийся вертел с дёнером',
    speaker: 'Армин · Гриль Азада',
    portrait: 'kurd_worker',
    mood: 'happy',
    lines: ['Золотистый столбик телятины медленно вращается перед раскалённым грилем!'],
  },
  kebab_table: {
    label: 'Столик с горячим ужином',
    speaker: 'Армин · Обеденный зал',
    portrait: 'hero',
    mood: 'happy',
    lines: ['На столе дымятся тарелки, салфетки и стаканчики сладкого турецкого чая.'],
  },
  samovar: {
    label: 'Сияющий турецкий самовар',
    speaker: 'Армин · Чайная',
    portrait: 'mehmed',
    mood: 'happy',
    lines: ['Настоящий медный самовар держит чёрный чай идеально горячим круглые сутки.'],
  },
  wok_counter: {
    label: 'Раскалённая вок-стойка',
    speaker: 'Армин · Кухня бистро',
    portrait: 'waiter_cn',
    mood: 'happy',
    lines: ['Из вок-сковороды взлетают пряные пары имбиря, кунжута и соевого соуса!'],
  },
  lantern_pillar: {
    label: 'Красный китайский фонарь',
    speaker: 'Армин · Декор',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Шёлковый алый фонарь с золотыми кистями бросает тёплое праздничное сияние.'],
  },
  arcade_cabinet: {
    label: 'Игровой автомат Arcade',
    speaker: 'Армин · Игровая',
    portrait: 'npc_gamer',
    mood: 'happy',
    lines: ['Неоновый корпус гудит и мигает пикселями «INSERT COIN»!'],
  },
  vending: {
    label: 'Вендинговый автомат с напитками',
    speaker: 'Армин · Автомат',
    portrait: 'shop',
    mood: 'happy',
    lines: ['За стеклом ровными рядами стоят прохладные баночки газировки и снеки.'],
  },
  coffee_machine: {
    label: 'Кофемашина эспрессо',
    speaker: 'Армин · Кофе-бар',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Аромат свежемолотых зёрен эспрессо бодрит не хуже титанового энергетика!'],
  },
  display_case: {
    label: 'Подсвеченная витрина ТЦ',
    speaker: 'Армин · Витрина',
    portrait: 'hero',
    mood: 'smirk',
    lines: ['За чистым стеклом выставлены коллекционные фигурки, куртки и гаджеты 2026 года!'],
  },
  rack: {
    label: 'Стойка серверов / Оборудование',
    speaker: 'Армин · Техника',
    portrait: 'boss_server',
    mood: 'serious',
    lines: ['Мигают зелёные и янтарные светодиоды. Поток данных не замолкает ни на секунду.'],
  },
  archive_shelf: {
    label: 'Пыльный стеллаж Архива',
    speaker: 'Армин · Архив',
    portrait: 'hero',
    mood: 'serious',
    lines: ['Старые папки ZIORDR с обгоревшими краями и надписями от руки «НЕ ОТКРЫВАТЬ В ОДИНОЧКУ».'],
  },
  traffic_light: {
    label: 'Городской светофор',
    speaker: 'Армин · Переход',
    portrait: 'hero',
    mood: 'neutral',
    lines: ['Чётко переключает красный, жёлтый и зелёный — машины послушно притормаживают у зебры.'],
  },
  diving_board: {
    label: 'Прыжковый трамплин бассейна',
    speaker: 'Армин · Johannisbad',
    portrait: 'lifeguard',
    mood: 'happy',
    lines: ['Упругая доска над бирюзовой водой! Так и хочется сделать сальто в бассейн!'],
  },
  ramp: {
    label: 'Деревянная рампа для скейта',
    speaker: 'Армин · Скейт-парк',
    portrait: 'skater',
    mood: 'happy',
    lines: ['Гладкая фанера с металлическим копингом — идеальный разгон для трюков!'],
  },
  grind_rail: {
    label: 'Стальной гринд-рейл',
    speaker: 'Армин · Скейт-парк',
    portrait: 'skater',
    mood: 'smirk',
    lines: ['Отполированная до блеска труба — следы воска от сотен скольжений!'],
  },
  graffiti: {
    label: 'Яркое стрит-арт граффити',
    speaker: 'Армин · Стрит-арт',
    portrait: 'skater',
    mood: 'happy',
    lines: ['На стене красуется сочный 3D-шрифт «FREIBERG CREW» и пиксельная корона!'],
  },
  escalator: {
    label: 'Движущийся эскалатор',
    speaker: 'Армин · Altmarkt-Galerie',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Мягкая синяя подсветка ступенек и ровный ход между этажами торгового центра.'],
  },
  neon_sign: {
    label: 'Светящаяся неоновая вывеска',
    speaker: 'Армин · Ночной неон',
    portrait: 'hero',
    mood: 'happy',
    lines: ['Лампы приятно гудят и заливают мокрую брусчатку пурпурно-голубым отблеском!'],
  },
};

function PixelPortraitCanvas({
  kind,
  mood = 'neutral',
  isTalking = false,
  className = 'w-14 h-14 sm:w-16 sm:h-16',
}: {
  kind: RpgInteractable['portrait'];
  mood?: RpgMood;
  isTalking?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [blinkClosed, setBlinkClosed] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);

  // Natural idle blinking loop
  useEffect(() => {
    let active = true;
    let blinkTimer: number | null = null;
    let openTimer: number | null = null;

    const scheduleBlink = () => {
      const waitMs = 2400 + Math.floor(Math.random() * 1900);
      blinkTimer = window.setTimeout(() => {
        if (!active) return;
        setBlinkClosed(true);
        openTimer = window.setTimeout(() => {
          if (!active) return;
          setBlinkClosed(false);
          scheduleBlink();
        }, 130);
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      active = false;
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
      if (openTimer !== null) window.clearTimeout(openTimer);
    };
  }, [kind]);

  // Synchronized talking mouth animation while dialogue types out
  useEffect(() => {
    if (!isTalking) {
      setMouthOpen(false);
      return;
    }
    setMouthOpen(true);
    const id = window.setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, 105);
    return () => window.clearInterval(id);
  }, [isTalking, kind, mood]);

  useEffect(() => {
    if (ref.current) {
      drawPortraitToCanvas(ref.current, kind, mood, {
        blinkClosed,
        mouthOpen,
      });
    }
  }, [kind, mood, blinkClosed, mouthOpen]);

  return (
    <canvas
      ref={ref}
      width={PORTRAIT_SIZE}
      height={PORTRAIT_SIZE}
      style={{ imageRendering: 'pixelated' }}
      className={`${className} shrink-0 border-2 border-white bg-black`}
    />
  );
}

function getOretmPhaseForHp(hp: number, maxHp: number): 1 | 2 | 3 {
  const ratio = hp / Math.max(1, maxHp);
  if (ratio <= 0.34) return 3;
  if (ratio <= 0.67) return 2;
  return 1;
}

function computeSceneTrackKey(
  mapId: FreibergRpgSaveState['mapId'],
  tileX: number,
  tileY: number,
  inBattle: boolean,
  polizeiActive = false,
  inTrainCutscene = false,
  inFlightCutscene = false
): RpgBgmTrackKey {
  if (inBattle) return 'boss';
  if (inFlightCutscene) return 'flight';
  if (inTrainCutscene) return 'train';
  if (polizeiActive) return 'polizei';
  if (mapId === 'tschaikowsky' && tileX >= 14) return 'dark_room';
  if (mapId === 'ziordr' && tileY <= 5) return 'wind_ambience';
  if (mapId === 'freiberg' || mapId === 'kebab_haus') return 'town';
  if (mapId === 'bahnhof_freiberg') return 'bahnhof';
  if (mapId === 'dresden_hbf' || mapId === 'dresden_center') return 'dresden';
  if (mapId === 'dresden_mall') return 'mall';
  if (mapId === 'dresden_hotel') return 'hotel';
  if (mapId === 'horror_hotel') return 'horror_hotel';
  if (mapId === 'dresden_airport') return 'airport';
  if (mapId === 'city_istanbul') return 'istanbul';
  if (mapId === 'city_madrid') return 'madrid';
  if (mapId === 'city_shanghai') return 'shanghai_china';
  if (mapId === 'city_almaty') return 'almaty';
  if (mapId === 'city_newyork') return 'newyork';
  if (mapId === 'ziordr_archives') return 'archives';
  if (mapId === 'kaufland') return 'kaufland';
  if (mapId === 'schule_oehain') return 'school';
  if (mapId === 'chinese_restaurant') return 'chinese';
  if (mapId === 'johannisbad') return 'pool';
  if (mapId === 'skate_park') return 'skate';
  if (mapId === 'armin_denis_district' || mapId === 'denis_house') return 'someplace';
  if (
    mapId === 'apartment_yard' ||
    mapId === 'apartment_stairwell' ||
    mapId === 'apartment_floor4'
  ) {
    return 'my_burden';
  }
  return 'remember';
}

export function FreibergRpgModal({
  open,
  profileId,
  musicVolume = 0.72,
  sfxVolume = 0.82,
  onClose,
  onFinalBossDefeated,
  onDenisExeDefeated,
}: FreibergRpgModalProps) {
  const [save, setSave] = useState<FreibergRpgSaveState>(() =>
    loadFreibergRpgSave(profileId)
  );
  const [muted, setMuted] = useState(false);
  const [rpgScreenPhase, setRpgScreenPhase] = useState<'menu' | 'loading' | 'playing'>('menu');
  const [confirmResetMenu, setConfirmResetMenu] = useState(false);
  const [manualTrackKey, setManualTrackKey] = useState<RpgBgmTrackKey | null>(null);
  const [zoneCoords, setZoneCoords] = useState<{ x: number; y: number }>(() => ({
    x: save.x,
    y: save.y,
  }));
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [revealedChars, setRevealedChars] = useState(0);
  const [activeCutscene, setActiveCutscene] = useState<ActiveCutscene | null>(null);
  const [cutsceneChars, setCutsceneChars] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [minimapOpen, setMinimapOpen] = useState(false);
  const [questLogOpen, setQuestLogOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [nearbyInteractableId, setNearbyInteractableId] = useState<string | null>(null);
  const [nearbyPropInspect, setNearbyPropInspect] = useState<{
    key: string;
    tile: RpgTileKind;
    tx: number;
    ty: number;
    label: string;
  } | null>(null);

  // Expansion interactive overlays & driving/rocket state (strictly above early return)
  const [busMenuOpen, setBusMenuOpen] = useState(false);
  const [busTransitLabel, setBusTransitLabel] = useState<string | null>(null);
  const [denisAtlasOpen, setDenisAtlasOpen] = useState(false);
  const [denisTopicTab, setDenisTopicTab] = useState<'geo' | 'geopolitics' | 'tech'>('geo');
  const [selectedCountryId, setSelectedCountryId] = useState<string>(
    DENIS_COUNTRIES[0].id
  );
  const [selectedTechId, setSelectedTechId] = useState<string>(
    DENIS_TECH_TOPICS[0].id
  );
  const [denisQuizOpen, setDenisQuizOpen] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);
  const [chineseMenuOpen, setChineseMenuOpen] = useState(false);
  const [chineseDeckOrder, setChineseDeckOrder] = useState<number[]>(() =>
    CHINESE_MENU_DISHES.map((_, idx) => idx)
  );
  const [chineseLastResult, setChineseLastResult] = useState<{
    mandarin: string;
    reply: string;
    outcome: string;
  } | null>(null);
  const [isDrivingUi, setIsDrivingUi] = useState(false);
  const [polizeiActiveUi, setPolizeiActiveUi] = useState(false);

  // Battle UI state
  const [battle, setBattle] = useState<ActiveBattle | null>(null);
  const [hitFlash, setHitFlash] = useState(false);
  const [battleShakeActive, setBattleShakeActive] = useState(false);

  // Free-text NPC dialogue, Artem Space & Lore Archive, Cinematic FX & Denis.EXE Horror Boss state (strictly above early return)
  const [npcInputText, setNpcInputText] = useState('');
  const [artemSpaceOpen, setArtemSpaceOpen] = useState(false);
  const [selectedArtemTopicId, setSelectedArtemTopicId] = useState(
    ARTEM_SPACE_TOPICS[0].id
  );
  const [artemQuizOpen, setArtemQuizOpen] = useState(false);
  const [artemQuizIndex, setArtemQuizIndex] = useState(0);
  const [artemQuizFeedback, setArtemQuizFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);
  const [loreArchiveOpen, setLoreArchiveOpen] = useState(false);
  const [jumpscareState, setJumpscareState] = useState<{
    active: boolean;
    caption: string;
    introBossAfter?: boolean;
  } | null>(null);
  const [denisExeQuestion, setDenisExeQuestion] = useState<{
    index: number;
    remainingMs: number;
    totalMs: number;
  } | null>(null);
  const [staminaUi, setStaminaUi] = useState(100);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [keypadCode, setKeypadCode] = useState('');

  // World 3 states: World Map, ZIORDR Phone, FNaF CCTV Tablet, Mini Arcade, DOORS Horror Hotel, Shanghai Boombox, Analog Joystick
  const [worldMapOpen, setWorldMapOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [cctvOpen, setCctvOpen] = useState(false);
  const [cctvCamIndex, setCctvCamIndex] = useState(0);
  const [cctvPingPulse, setCctvPingPulse] = useState(0);
  const [miniArcadeOpen, setMiniArcadeOpen] = useState(false);
  const [miniArcadeScore, setMiniArcadeScore] = useState(0);
  const [miniArcadeLives, setMiniArcadeLives] = useState(3);
  const [miniArcadeOver, setMiniArcadeOver] = useState(false);
  const [doorsRoom, setDoorsRoom] = useState(1);
  const [isHidingInCloset, setIsHidingInCloset] = useState(false);
  const [rushWarningUi, setRushWarningUi] = useState(false);
  const [screechUi, setScreechUi] = useState(false);
  const [shanghaiMusicActive, setShanghaiMusicActive] = useState(false);
  const [socialCreditPopup, setSocialCreditPopup] = useState<{
    text: string;
    positive: boolean;
  } | null>(null);
  const [joystickKnob, setJoystickKnob] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  // Canvas & continuous movement refs
  const overworldCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const battleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const jumpscareCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trainCutsceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const flightCutsceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cctvCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const miniArcadeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const joystickPadRef = useRef<HTMLDivElement | null>(null);
  const joystickVecRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const jumpscareTimerRef = useRef<number | null>(null);
  const rpgLoadingTimerRef = useRef<number | null>(null);
  const completedQuestsSeedRef = useRef<Set<string> | null>(null);
  const squareHoldTimerRef = useRef<number | null>(null);
  const squareDidSprintRef = useRef(false);
  const denisExeScreamingUntilRef = useRef(0);
  const doorsRoomRef = useRef(1);
  doorsRoomRef.current = doorsRoom;
  const isHidingInClosetRef = useRef(false);
  isHidingInClosetRef.current = isHidingInCloset;
  const shanghaiMusicActiveRef = useRef(false);
  shanghaiMusicActiveRef.current = shanghaiMusicActive;
  const rushRef = useRef<{
    phase: 'idle' | 'warning' | 'sweep';
    flicker: boolean;
    remainingMs: number;
    cooldownMs: number;
    entityX: number | null;
    hitDealt: boolean;
  }>({
    phase: 'idle',
    flicker: false,
    remainingMs: 0,
    cooldownMs: 7500,
    entityX: null,
    hitDealt: false,
  });
  const screechRef = useRef<{
    active: boolean;
    remainingMs: number;
    cooldownMs: number;
    x: number;
    y: number;
  }>({
    active: false,
    remainingMs: 0,
    cooldownMs: 11000,
    x: 10,
    y: 7,
  });
  const miniArcadeStateRef = useRef<{
    playerX: number;
    stars: Array<{ x: number; y: number; speed: number }>;
    hazards: Array<{ x: number; y: number; speed: number }>;
    score: number;
    lives: number;
    spawnAcc: number;
    invulnMs: number;
    over: boolean;
  }>({
    playerX: 160,
    stars: [],
    hazards: [],
    score: 0,
    lives: 3,
    spawnAcc: 0,
    invulnMs: 0,
    over: false,
  });
  const transitionFxRef = useRef<{
    fadeAlpha: number;
    shakePower: number;
    camZoom: number;
  }>({
    fadeAlpha: 0,
    shakePower: 0,
    camZoom: 1,
  });

  const staminaRef = useRef(100);
  const staminaUiLastRef = useRef(100);
  const dustParticlesRef = useRef<
    Array<{ x: number; y: number; life: number; maxLife: number }>
  >([]);
  const dustSpawnAccRef = useRef(0);
  const trafficLightPhaseRef = useRef<'red' | 'yellow' | 'green'>('green');
  const trafficCarsRef = useRef<
    Array<{
      id: string;
      x: number;
      y: number;
      dir: 'left' | 'right';
      speed: number;
      color: string;
      stopX?: number;
      braking: boolean;
      bubbleText?: string;
      bubbleUntil: number;
      honkedUntil: number;
    }>
  >([]);
  const trafficMapIdRef = useRef<string>('');
  const archiveShadowRef = useRef<{
    x: number;
    y: number;
    dir: 1 | -1;
    cooldownUntil: number;
  }>({
    x: 10,
    y: 7,
    dir: 1,
    cooldownUntil: 0,
  });
  const cratePushCooldownRef = useRef(0);

  const heroPosRef = useRef<{
    x: number;
    y: number;
    facing: RpgDirection;
    walkPhase: number;
    isMoving: boolean;
  }>({
    x: save.x,
    y: save.y,
    facing: save.facing,
    walkPhase: 0,
    isMoving: false,
  });

  const heldDirsRef = useRef<Record<RpgDirection, boolean>>({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  const portalCooldownUntilRef = useRef(0);
  const lastStepSfxRef = useRef(0);
  const lastSirenSfxRef = useRef(0);
  const shiftHeldRef = useRef(false);
  const saveRef = useRef(save);
  saveRef.current = save;

  const drivingStateRef = useRef<{
    active: boolean;
    color: string;
    elapsedMs: number;
    polizeiActive: boolean;
    polizeiX: number;
    polizeiY: number;
  }>({
    active: false,
    color: '#dc2626',
    elapsedMs: 0,
    polizeiActive: false,
    polizeiX: 0,
    polizeiY: 0,
  });

  const rocketSeqRef = useRef<{
    active: boolean;
    elapsedMs: number;
    firedSfx: boolean;
    boomSfx: boolean;
  }>({
    active: false,
    elapsedMs: 0,
    firedSfx: false,
    boomSfx: false,
  });

  const battleRef = useRef<ActiveBattle | null>(null);
  battleRef.current = battle;

  const denisExeQuestionRef = useRef(denisExeQuestion);
  denisExeQuestionRef.current = denisExeQuestion;

  const hitFlashRef = useRef(false);
  hitFlashRef.current = hitFlash;

  const dialogueOpenRef = useRef(false);
  dialogueOpenRef.current = Boolean(
    rpgScreenPhase !== 'playing' ||
      dialogue ||
      activeCutscene ||
      bagOpen ||
      statsOpen ||
      questLogOpen ||
      busMenuOpen ||
      busTransitLabel ||
      denisAtlasOpen ||
      denisQuizOpen ||
      artemSpaceOpen ||
      artemQuizOpen ||
      loreArchiveOpen ||
      keypadOpen ||
      worldMapOpen ||
      phoneOpen ||
      cctvOpen ||
      miniArcadeOpen ||
      jumpscareState?.active ||
      chineseMenuOpen ||
      rocketSeqRef.current.active
  );

  const finalCallbackRef = useRef(onFinalBossDefeated);
  finalCallbackRef.current = onFinalBossDefeated;
  const denisExeCallbackRef = useRef(onDenisExeDefeated);
  denisExeCallbackRef.current = onDenisExeDefeated;

  // Real-time battle simulation refs (60 FPS without React re-render overhead)
  const battleSimRef = useRef<{
    heartX: number;
    heartY: number;
    invulnUntil: number;
    projectiles: BattleProjectile[];
    nextProjId: number;
    waveRemainingMs: number;
    waveTotalMs: number;
    attackBarPos: number;
    spawnAccMs: number;
    specialAccMs: number;
    healAccMs: number;
    waveCount: number;
  }>({
    heartX: BATTLE_BOX.w / 2,
    heartY: BATTLE_BOX.h / 2,
    invulnUntil: 0,
    projectiles: [],
    nextProjId: 1,
    waveRemainingMs: 0,
    waveTotalMs: 13500,
    attackBarPos: 0,
    spawnAccMs: 0,
    specialAccMs: 0,
    healAccMs: 0,
    waveCount: 0,
  });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const unlockEnding = useCallback(
    (endingId: RpgEndingId, bonusCoins = 0, bonusExp = 0, openCutscene = true) => {
      const prevSave = saveRef.current;
      const prevEndings = prevSave.unlockedEndings ?? [];
      const alreadyUnlocked = prevEndings.includes(endingId);
      const grantCoins = alreadyUnlocked ? 0 : bonusCoins;
      const grantExp = alreadyUnlocked ? 0 : bonusExp;
      const prevLv = getLevelSpecForExp(prevSave.exp).level;
      const nextLvSpec = getLevelSpecForExp(prevSave.exp + grantExp);
      if (nextLvSpec.level > prevLv) {
        freibergAudio.playLevelUp();
      }
      setSave((prev) => ({
        ...prev,
        coins: prev.coins + grantCoins,
        exp: prev.exp + grantExp,
        hp:
          nextLvSpec.level > prevLv
            ? nextLvSpec.maxHp
            : Math.min(nextLvSpec.maxHp, prev.hp),
        unlockedEndings: (prev.unlockedEndings ?? []).includes(endingId)
          ? prev.unlockedEndings
          : [...(prev.unlockedEndings ?? []), endingId],
      }));
      if (openCutscene) {
        setActiveCutscene({ id: endingId, beatIndex: 0 });
      }
    },
    []
  );

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Reload per-profile save whenever modal opens or profile switches
  useEffect(() => {
    if (!open) {
      completedQuestsSeedRef.current = null;
      freibergAudio.stopMusic(true);
      return;
    }
    const loaded = loadFreibergRpgSave(profileId);
    completedQuestsSeedRef.current = new Set(
      RPG_QUEST_LOG.filter((q) => q.isCompleted(loaded)).map((q) => q.id)
    );
    setSave(loaded);
    setRpgScreenPhase('menu');
    setConfirmResetMenu(false);
    setZoneCoords({ x: loaded.x, y: loaded.y });
    heroPosRef.current = {
      x: loaded.x,
      y: loaded.y,
      facing: loaded.facing,
      walkPhase: 0,
      isMoving: false,
    };
    heldDirsRef.current = { up: false, down: false, left: false, right: false };
    drivingStateRef.current = {
      active: false,
      color: '#dc2626',
      elapsedMs: 0,
      polizeiActive: false,
      polizeiX: loaded.x,
      polizeiY: loaded.y,
    };
    rocketSeqRef.current = {
      active: false,
      elapsedMs: 0,
      firedSfx: false,
      boomSfx: false,
    };
    setIsDrivingUi(false);
    setPolizeiActiveUi(false);
    setBusMenuOpen(false);
    setBusTransitLabel(null);
    setDenisAtlasOpen(false);
    setDenisQuizOpen(false);
    setArtemSpaceOpen(false);
    setArtemQuizOpen(false);
    setLoreArchiveOpen(false);
    setKeypadOpen(false);
    setKeypadCode('');
    setWorldMapOpen(false);
    setCctvOpen(false);
    setMiniArcadeOpen(false);
    setDoorsRoom(1);
    setIsHidingInCloset(false);
    setRushWarningUi(false);
    setScreechUi(false);
    setShanghaiMusicActive(false);
    setSocialCreditPopup(null);
    rushRef.current = {
      phase: 'idle',
      flicker: false,
      remainingMs: 0,
      cooldownMs: 7500,
      entityX: null,
      hitDealt: false,
    };
    screechRef.current = {
      active: false,
      remainingMs: 0,
      cooldownMs: 11000,
      x: 10,
      y: 7,
    };
    joystickVecRef.current = { x: 0, y: 0, active: false };
    setJoystickKnob({ x: 0, y: 0 });
    setJumpscareState(null);
    setDenisExeQuestion(null);
    staminaRef.current = 100;
    staminaUiLastRef.current = 100;
    setStaminaUi(100);
    dustParticlesRef.current = [];
    trafficCarsRef.current = [];
    trafficMapIdRef.current = '';
    archiveShadowRef.current = { x: 10, y: 7, dir: 1, cooldownUntil: 0 };
    setNpcInputText('');
    setChineseMenuOpen(false);
    setDialogue(null);
    setActiveCutscene(null);
    setBagOpen(false);
    setStatsOpen(false);
    setQuestLogOpen(false);
    setBattle(null);
    setToastMsg(null);
    transitionFxRef.current = { fadeAlpha: 0.9, shakePower: 0, camZoom: 1 };
    freibergAudio.setMusicVolume(musicVolume);
    freibergAudio.setSfxVolume(sfxVolume);
    freibergAudio.setAudioMode(loaded.audioMode ?? 'mp3');
    freibergAudio.setManualTrackOverride(manualTrackKey);
    freibergAudio.setMuted(muted);
    return () => {
      if (jumpscareTimerRef.current !== null) {
        window.clearTimeout(jumpscareTimerRef.current);
        jumpscareTimerRef.current = null;
      }
      if (rpgLoadingTimerRef.current !== null) {
        window.clearTimeout(rpgLoadingTimerRef.current);
        rpgLoadingTimerRef.current = null;
      }
      if (squareHoldTimerRef.current !== null) {
        window.clearTimeout(squareHoldTimerRef.current);
        squareHoldTimerRef.current = null;
      }
      freibergAudio.stopMusic(true);
    };
  }, [open, profileId]);

  // Sync dual audio volumes dynamically when Settings sliders change
  useEffect(() => {
    freibergAudio.setMusicVolume(musicVolume);
    freibergAudio.setSfxVolume(sfxVolume);
  }, [musicVolume, sfxVolume]);

  // Persist save automatically
  useEffect(() => {
    if (!open) return;
    saveFreibergRpgSave(profileId, save);
  }, [open, profileId, save]);

  // Auto-detect newly completed quests and play the crisp reward stinger SFX (loop = false)
  useEffect(() => {
    if (!open) return;
    const nowDone = RPG_QUEST_LOG.filter((q) => q.isCompleted(save)).map((q) => q.id);
    if (!completedQuestsSeedRef.current) {
      completedQuestsSeedRef.current = new Set(nowDone);
      return;
    }
    const newlyCompleted = RPG_QUEST_LOG.filter(
      (q) => nowDone.includes(q.id) && !completedQuestsSeedRef.current!.has(q.id)
    );
    if (newlyCompleted.length > 0) {
      for (const q of newlyCompleted) {
        completedQuestsSeedRef.current.add(q.id);
      }
      freibergAudio.playRewardSfx();
      showToast(`Квест выполнен: ${newlyCompleted[0].title}!`);
    }
  }, [open, save, showToast]);

  const inTrainCutscene =
    activeCutscene?.id === 'train_to_dresden' ||
    activeCutscene?.id === 'train_to_freiberg';
  const inFlightCutscene = Boolean(activeCutscene?.id.startsWith('flight_'));

  const activeSceneTrackKey = useMemo(
    () =>
      computeSceneTrackKey(
        save.mapId,
        zoneCoords.x,
        zoneCoords.y,
        battle !== null,
        polizeiActiveUi,
        inTrainCutscene,
        inFlightCutscene
      ),
    [
      save.mapId,
      zoneCoords.x,
      zoneCoords.y,
      battle !== null,
      polizeiActiveUi,
      inTrainCutscene,
      inFlightCutscene,
    ]
  );

  const desiredTrackKey: RpgBgmTrackKey =
    rpgScreenPhase === 'menu' || rpgScreenPhase === 'loading' || Boolean(busTransitLabel)
      ? 'menu_ambient'
      : activeSceneTrackKey;

  // Switch zone/boss/menu/waiting track, audio mode, or manual OST override cleanly with smooth crossfade
  useEffect(() => {
    if (!open) return;
    freibergAudio.setMuted(muted);
    freibergAudio.setAudioMode(save.audioMode ?? 'mp3');
    freibergAudio.setManualTrackOverride(manualTrackKey);
    if (muted) return;
    freibergAudio.playTrack(desiredTrackKey);
  }, [open, muted, save.audioMode, manualTrackKey, desiredTrackKey]);

  const stopAllHeldDirs = useCallback(() => {
    heldDirsRef.current = { up: false, down: false, left: false, right: false };
    joystickVecRef.current = { x: 0, y: 0, active: false };
    setJoystickKnob({ x: 0, y: 0 });
    shiftHeldRef.current = false;
  }, []);

  useEffect(() => {
    const onBlur = () => stopAllHeldDirs();
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('blur', onBlur);
      stopAllHeldDirs();
    };
  }, [stopAllHeldDirs]);

  const levelSpec = useMemo(() => getLevelSpecForExp(save.exp), [save.exp]);
  const nextLevelSpec = useMemo(
    () => RPG_LEVEL_TABLE.find((row) => row.level === levelSpec.level + 1) ?? null,
    [levelSpec.level]
  );

  const currentMap = RPG_MAPS[save.mapId] ?? RPG_MAPS.tschaikowsky;

  const nearbyInteractable = useMemo(() => {
    if (!nearbyInteractableId) return null;
    return (
      currentMap.interactables.find((i) => i.id === nearbyInteractableId) ?? null
    );
  }, [currentMap, nearbyInteractableId]);

  // Helper: check if a bounding box collides with solid tiles, locked doors, crates, or active interactables
  const canOccupyBox = useCallback(
    (testX: number, testY: number, mapId: FreibergRpgSaveState['mapId'], defeated: RpgBossId[]) => {
      const map = RPG_MAPS[mapId];
      const cur = saveRef.current;
      const doorUnlocked = (cur.solvedPuzzles ?? []).includes('archive_door_unlocked');
      // Foot hitbox in tile space (forgiving margins for crisp doorway entry)
      const left = testX + 0.24;
      const right = testX + 0.76;
      const top = testY + 0.42;
      const bottom = testY + 0.88;

      const corners = [
        [Math.floor(left), Math.floor(top)],
        [Math.floor(right), Math.floor(top)],
        [Math.floor(left), Math.floor(bottom)],
        [Math.floor(right), Math.floor(bottom)],
      ];

      for (const [gx, gy] of corners) {
        if (gx < 0 || gy < 0 || gx >= map.width || gy >= map.height) {
          return false;
        }
        const ch = map.grid[gy]?.[gx] ?? '#';
        const tile = CHAR_TO_TILE[ch] ?? 'wall';
        if (tile === 'locked_door' && !doorUnlocked) {
          return false;
        }
        if (SOLID_TILES.has(tile)) {
          return false;
        }
      }

      for (const item of map.interactables) {
        if (item.kind === 'flashlight_pickup' && cur.hasFlashlight) {
          continue;
        }
        if (item.kind === 'locked_door' && doorUnlocked) {
          continue;
        }
        if (item.bossId) {
          const bSpec = RPG_BOSSES[item.bossId];
          if (!bSpec.isRepeatable && defeated.includes(item.bossId)) {
            continue;
          }
        }
        const iLeft = item.x + 0.14;
        const iRight = item.x + 0.86;
        const iTop = item.y + 0.18;
        const iBottom = item.y + 0.92;
        const overlap =
          left < iRight && right > iLeft && top < iBottom && bottom > iTop;
        if (overlap) return false;
      }

      const mapCrates = cur.cratePositions?.[mapId] ?? [];
      for (const cr of mapCrates) {
        const cLeft = cr.x + 0.08;
        const cRight = cr.x + 0.92;
        const cTop = cr.y + 0.14;
        const cBottom = cr.y + 0.94;
        if (left < cRight && right > cLeft && top < cBottom && bottom > cTop) {
          return false;
        }
      }

      return true;
    },
    []
  );

  // Overworld continuous 60 FPS Canvas + Movement Loop
  useEffect(() => {
    if (!open || battle !== null) return;
    let rafId = 0;
    let lastTs = performance.now();
    let syncAccMs = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const curSave = saveRef.current;
      const map = RPG_MAPS[curSave.mapId] ?? RPG_MAPS.tschaikowsky;
      const hero = heroPosRef.current;
      const drv = drivingStateRef.current;
      const rkt = rocketSeqRef.current;

      // Traffic light cycle: 5s green, 1.5s yellow, 4.5s red
      const tlCycle = now % 11000;
      trafficLightPhaseRef.current =
        tlCycle < 5000 ? 'green' : tlCycle < 6500 ? 'yellow' : 'red';

      // Re-init per-map road traffic vehicles
      if (trafficMapIdRef.current !== map.id) {
        trafficMapIdRef.current = map.id;
        const specs = ROAD_TRAFFIC_LANES[map.id] ?? [];
        trafficCarsRef.current = specs.map((spec, idx) => ({
          id: spec.id,
          x: spec.dir === 'right' ? 2.5 + idx * 9.5 : map.width - 3.5 - idx * 8.5,
          y: spec.y,
          dir: spec.dir,
          speed: spec.speed,
          color: spec.color,
          stopX: spec.stopX,
          braking: false,
          bubbleText: undefined,
          bubbleUntil: 0,
          honkedUntil: 0,
        }));
      }

      // Simulate living road vehicles with traffic light + Hero braking reactions
      if (trafficCarsRef.current.length > 0 && !dialogueOpenRef.current) {
        const tlPhase = trafficLightPhaseRef.current;
        const shouts = [
          'Эй, куда прёшь?!',
          'Осторожнее, Армин!',
          'Торможу! Смотри на светофор!',
          'Зебра же рядом!',
        ];
        for (let ci = 0; ci < trafficCarsRef.current.length; ci++) {
          const car = trafficCarsRef.current[ci];
          let blockedByHero = false;
          if (Math.abs(hero.y - car.y) < 0.88) {
            const ahead = car.dir === 'right' ? hero.x - car.x : car.x - hero.x;
            if (ahead > -0.2 && ahead < 2.15) {
              blockedByHero = true;
            }
          }

          let blockedByCar = false;
          for (let cj = 0; cj < trafficCarsRef.current.length; cj++) {
            if (ci === cj) continue;
            const other = trafficCarsRef.current[cj];
            if (other.dir !== car.dir || Math.abs(other.y - car.y) > 0.4) continue;
            const gap = car.dir === 'right' ? other.x - car.x : car.x - other.x;
            if (gap > 0 && gap < 2.6) {
              blockedByCar = true;
              break;
            }
          }

          let stoppedAtLight = false;
          if ((tlPhase === 'red' || tlPhase === 'yellow') && car.stopX !== undefined) {
            if (car.dir === 'right' && car.x <= car.stopX && car.x >= car.stopX - 1.35) {
              stoppedAtLight = true;
            } else if (
              car.dir === 'left' &&
              car.x >= car.stopX &&
              car.x <= car.stopX + 1.35
            ) {
              stoppedAtLight = true;
            }
          }

          if (blockedByHero) {
            car.braking = true;
            if (now > car.honkedUntil) {
              car.honkedUntil = now + 3200;
              car.bubbleUntil = now + 2200;
              car.bubbleText = shouts[(ci + Math.floor(now / 1000)) % shouts.length];
              freibergAudio.playBrakeScreech();
              freibergAudio.playHonk();
            }
          } else if (stoppedAtLight || blockedByCar) {
            car.braking = true;
          } else {
            car.braking = false;
            car.x += (car.dir === 'right' ? 1 : -1) * car.speed * dt;
            if (car.x > map.width + 1.5) car.x = -1.5;
            else if (car.x < -1.5) car.x = map.width + 1.5;
          }
        }
      }

      // Archive shadow patrol hazard in ziordr_archives
      if (map.id === 'ziordr_archives' && !dialogueOpenRef.current) {
        const sh = archiveShadowRef.current;
        sh.x += sh.dir * 2.15 * dt;
        if (sh.x >= 17.6) {
          sh.x = 17.6;
          sh.dir = -1;
        } else if (sh.x <= 3.4) {
          sh.x = 3.4;
          sh.dir = 1;
        }
        const distSh = Math.hypot(hero.x - sh.x, hero.y - sh.y);
        if (distSh < 0.92 && now > sh.cooldownUntil) {
          sh.cooldownUntil = now + 2300;
          transitionFxRef.current.shakePower = 9;
          freibergAudio.playGlitch();
          freibergAudio.playHurt();
          const knockX = hero.x + (hero.x >= sh.x ? 0.65 : -0.65);
          if (canOccupyBox(knockX, hero.y, map.id, curSave.defeatedBosses)) {
            hero.x = knockX;
          }
          setSave((prev) => ({
            ...prev,
            hp: Math.max(1, prev.hp - 5),
          }));
          showToast('Тень Архива задела тебя (-5 HP)! Включи фонарик [F]!');
        }
      }

      // DOORS Horror Hotel Rush & Screech AI
      if (map.id === 'horror_hotel' && !dialogueOpenRef.current) {
        const dtMs = dt * 1000;
        const rush = rushRef.current;
        if (rush.phase === 'idle') {
          rush.cooldownMs -= dtMs;
          if (rush.cooldownMs <= 0) {
            rush.phase = 'warning';
            rush.remainingMs = 3400;
            rush.flicker = true;
            rush.entityX = null;
            rush.hitDealt = false;
            setRushWarningUi(true);
            freibergAudio.playRushRumble();
            showToast('СВЕТ МИГАЕТ! СПРЯЧЬСЯ В ШКАФ [0] — ПРИБЛИЖАЕТСЯ RUSH!');
          }
        } else if (rush.phase === 'warning') {
          rush.remainingMs -= dtMs;
          rush.flicker = Math.floor(now / 110) % 2 === 0;
          if (rush.remainingMs <= 0) {
            rush.phase = 'sweep';
            rush.remainingMs = 950;
            rush.flicker = true;
            rush.entityX = 1;
            rush.hitDealt = false;
            freibergAudio.playRushRumble();
          }
        } else if (rush.phase === 'sweep') {
          rush.remainingMs -= dtMs;
          const progress = 1 - Math.max(0, rush.remainingMs / 950);
          rush.entityX = 1 + progress * 19;
          if (!rush.hitDealt && rush.entityX >= hero.x - 1.5) {
            if (!isHidingInClosetRef.current) {
              rush.hitDealt = true;
              const charmCount = curSave.inventory.crucifix_charm ?? 0;
              if (charmCount > 0) {
                freibergAudio.playPuzzleSolved();
                setSave((prev) => ({
                  ...prev,
                  exp: prev.exp + 25,
                  inventory: {
                    ...prev.inventory,
                    crucifix_charm: Math.max(0, (prev.inventory.crucifix_charm ?? 1) - 1),
                  },
                }));
                showToast('ОБЕРЕГ-РАСПЯТИЕ ИЗГНАЛ RUSH! (+25 EXP)');
              } else {
                transitionFxRef.current.shakePower = 12;
                freibergAudio.playJumpscareScream();
                freibergAudio.playHurt();
                const nextHp = curSave.hp - 28;
                if (nextHp <= 0) {
                  const maxHp = getLevelSpecForExp(curSave.exp).maxHp;
                  setDoorsRoom(1);
                  setIsHidingInCloset(false);
                  hero.x = 10;
                  hero.y = 12;
                  setSave((prev) => ({
                    ...prev,
                    mapId: 'dresden_hotel',
                    x: 10,
                    y: 11,
                    hp: maxHp,
                  }));
                  showToast('RUSH ПОЙМАЛ ТЕБЯ! Возврат в Отель «Elbe Royal»');
                } else {
                  setSave((prev) => ({ ...prev, hp: Math.max(1, prev.hp - 28) }));
                  showToast('RUSH ЗАДЕЛ ТЕБЯ (-28 HP)! В следующий раз прячься в шкаф!');
                }
              }
            }
          }
          if (rush.remainingMs <= 0) {
            rush.phase = 'idle';
            rush.flicker = false;
            rush.entityX = null;
            rush.cooldownMs = 11500 + Math.random() * 5500;
            setRushWarningUi(false);
            if (isHidingInClosetRef.current) {
              showToast('Rush пролетел мимо шкафа! Можно выходить.');
            }
          }
        }

        const scr = screechRef.current;
        if (!scr.active) {
          scr.cooldownMs -= dtMs;
          if (scr.cooldownMs <= 0) {
            scr.active = true;
            scr.remainingMs = 4200;
            scr.x = Math.max(2, Math.min(19, hero.x + (hero.x > 10 ? -1.4 : 1.4)));
            scr.y = Math.max(2, Math.min(12, hero.y - 0.8));
            setScreechUi(true);
            freibergAudio.playScreechCue();
            showToast('«Пссс!..» Жми [F] или кнопку «ОТПУГНУТЬ SCREECH»!');
          }
        } else {
          scr.remainingMs -= dtMs;
          if (scr.remainingMs <= 0) {
            scr.active = false;
            scr.cooldownMs = 12500 + Math.random() * 5000;
            setScreechUi(false);
            if (!isHidingInClosetRef.current) {
              transitionFxRef.current.shakePower = 8;
              freibergAudio.playHurt();
              setSave((prev) => ({ ...prev, hp: Math.max(1, prev.hp - 12) }));
              showToast('Screech укусил в темноте (-12 HP)! Жми [F] на «Пссс!»');
            }
          }
        }
      } else if (rushRef.current.phase !== 'idle' || screechRef.current.active) {
        rushRef.current.phase = 'idle';
        rushRef.current.flicker = false;
        rushRef.current.entityX = null;
        screechRef.current.active = false;
        setRushWarningUi(false);
        setScreechUi(false);
      }

      // Decay sprint dust particles
      if (dustParticlesRef.current.length > 0) {
        const dtMs = dt * 1000;
        dustParticlesRef.current = dustParticlesRef.current
          .map((p) => ({ ...p, life: p.life - dtMs }))
          .filter((p) => p.life > 0);
      }

      // Cinematic transition fade, camera zoom, & screen shake decay
      const fx = transitionFxRef.current;
      if (fx.fadeAlpha > 0) {
        fx.fadeAlpha = Math.max(0, fx.fadeAlpha - dt * 2.5);
      }
      if (fx.shakePower > 0) {
        fx.shakePower = Math.max(0, fx.shakePower - dt * 16);
      }
      let lookoutInfo: { label: string; zoom: number } | null = null;
      if (map.id === 'city_istanbul' && hero.y <= 3.6) {
        lookoutInfo = { label: '2.5D · НАБЕРЕЖНАЯ БОСФОРА', zoom: 1.09 };
      } else if (map.id === 'city_shanghai' && hero.y <= 3.6) {
        lookoutInfo = { label: '2.5D · ОГНИ ПУДУНА И ЯНЦЗЫ', zoom: 1.09 };
      } else if (map.id === 'city_almaty' && hero.y <= 3.6) {
        lookoutInfo = { label: '2.5D · ПАНОРАМА ТЯНЬ-ШАНЯ', zoom: 1.09 };
      } else if (map.id === 'dresden_center' && hero.y <= 3.4) {
        lookoutInfo = { label: '2.5D · БАРОККО ДРЕЗДЕНА · ALTMARKT', zoom: 1.08 };
      } else if (map.id === 'ziordr_archives' && (hero.y <= 5.5 || hero.y >= 10.8)) {
        lookoutInfo = { label: '2.5D · БЕЗДНА И АРХИВЫ ZIORDR', zoom: 1.07 };
      } else if (map.id === 'apartment_stairwell' && hero.y <= 2.5) {
        lookoutInfo = { label: '2.5D · ЛЕСТНИЦА НА 4-Й ЭТАЖ', zoom: 1.07 };
      } else if ((map.id === 'bahnhof_freiberg' || map.id === 'dresden_hbf') && hero.y <= 4.2) {
        lookoutInfo = { label: '2.5D · Ж/Д ПЛАТФОРМА ЭКСПРЕССА', zoom: 1.07 };
      } else if (map.id === 'dresden_airport' && hero.y <= 3.2) {
        lookoutInfo = { label: '2.5D · ВЫХОД К ЛАЙНЕРАМ DRS', zoom: 1.07 };
      }
      const targetZoom = rkt.active
        ? 1.12
        : activeCutscene
        ? 1.07
        : lookoutInfo
        ? lookoutInfo.zoom
        : 1;
      fx.camZoom += (targetZoom - fx.camZoom) * Math.min(1, dt * 4.5);

      // Rocket launch cinematic sequence (Ending #1)
      let camOverride: { x: number; y: number } | null = null;
      let rocketAnim: OverworldExtraFx['rocketAnim'] = null;
      if (rkt.active) {
        rkt.elapsedMs += dt * 1000;
        if (rkt.elapsedMs < 1200) {
          const tPan = Math.min(1, rkt.elapsedMs / 1200);
          const ease = 1 - Math.pow(1 - tPan, 3);
          camOverride = {
            x: hero.x + (10 - hero.x) * ease,
            y: hero.y + (1.8 - hero.y) * ease,
          };
        } else {
          camOverride = { x: 10, y: 1.8 };
          if (!rkt.firedSfx) {
            rkt.firedSfx = true;
            freibergAudio.playRocketLaunch();
            fx.shakePower = Math.max(fx.shakePower, 4);
          }
          const progress = Math.min(1, (rkt.elapsedMs - 1200) / 1100);
          rocketAnim = {
            active: true,
            startX: 9,
            startY: 10,
            targetX: 10,
            targetY: 0,
            progress,
          };
          if (progress >= 1 && !rkt.boomSfx) {
            rkt.boomSfx = true;
            fx.shakePower = 11;
            freibergAudio.playCinemaBoom();
            freibergAudio.playHit();
            freibergAudio.playPhaseShift();
          }
          if (rkt.elapsedMs >= 2750) {
            rkt.active = false;
            unlockEnding('ending_1_space', 50, 60, true);
          }
        }
      }

      // Driving & Polizei chase state machine
      if (drv.active && !dialogueOpenRef.current) {
        drv.elapsedMs += dt * 1000;
        if (!drv.polizeiActive && drv.elapsedMs >= 10800) {
          drv.polizeiActive = true;
          drv.polizeiX = hero.x < map.width / 2 ? map.width - 1.5 : 0.8;
          drv.polizeiY = Math.max(2, Math.min(map.height - 2.5, hero.y));
          setPolizeiActiveUi(true);
          lastSirenSfxRef.current = now;
          freibergAudio.playPolizeiSiren();
          showToast('ВНИМАНИЕ! За тобой выехал патруль Polizei!');
        }
        if (drv.polizeiActive) {
          if (now - lastSirenSfxRef.current > 2100) {
            lastSirenSfxRef.current = now;
            freibergAudio.playPolizeiSiren();
          }
          const dx = hero.x - drv.polizeiX;
          const dy = hero.y - drv.polizeiY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.01) {
            const pSpeed = 9.4;
            drv.polizeiX += (dx / dist) * pSpeed * dt;
            drv.polizeiY += (dy / dist) * pSpeed * dt;
          }
          if (dist < 0.72 || drv.elapsedMs >= 15200) {
            drv.active = false;
            drv.polizeiActive = false;
            setIsDrivingUi(false);
            setPolizeiActiveUi(false);
            freibergAudio.playPolizeiSiren();
            const nearestStop =
              map.interactables.find((it) => it.kind === 'bus_stop') ?? null;
            const safeX = nearestStop ? nearestStop.x : 3;
            const safeY = nearestStop
              ? Math.min(map.height - 2, nearestStop.y + 1)
              : Math.min(map.height - 2, hero.y);
            hero.x = safeX;
            hero.y = safeY;
            hero.isMoving = false;
            setZoneCoords({ x: safeX, y: safeY });
            const fine = Math.min(8, curSave.coins);
            setSave((prev) => ({
              ...prev,
              coins: Math.max(0, prev.coins - fine),
              x: safeX,
              y: safeY,
            }));
            setDialogue({
              speaker: 'Polizei Фрайберга',
              portrait: 'polizei',
              mood: 'angry',
              voicePitch: 320,
              lines: [
                'СТОЯТЬ! Мигалки включены, права проверяем! Как подросток вообще завёл припаркованную тачку в центре Саксонии?!',
                fine > 0
                  ? `Так и запишем: «Гонял быстрее трамвая». Штраф ${fine} €, а теперь шагом марш к автобусной остановке!`
                  : 'Денег в кармане всё равно ноль — отделываешься устным выговором! Марш к автобусной остановке!',
              ],
              lineIndex: 0,
              choiceIndex: 0,
            });
          }
        }
      }

      if (!dialogueOpenRef.current && !isHidingInClosetRef.current) {
        let mx = 0;
        let my = 0;
        if (heldDirsRef.current.left) mx -= 1;
        if (heldDirsRef.current.right) mx += 1;
        if (heldDirsRef.current.up) my -= 1;
        if (heldDirsRef.current.down) my += 1;
        if (joystickVecRef.current.active) {
          mx += joystickVecRef.current.x;
          my += joystickVecRef.current.y;
        }

        if (Math.hypot(mx, my) > 0.14) {
          if (Math.abs(mx) >= Math.abs(my)) {
            hero.facing = mx < 0 ? 'left' : 'right';
          } else {
            hero.facing = my < 0 ? 'up' : 'down';
          }
          const vecLen = Math.hypot(mx, my);
          if (vecLen > 1) {
            mx /= vecLen;
            my /= vecLen;
          }

          const wantsSprint = shiftHeldRef.current || curSave.autoSprint;
          const sprinting = !drv.active && wantsSprint && staminaRef.current > 1.5;
          if (sprinting) {
            staminaRef.current = Math.max(0, staminaRef.current - dt * 26);
            dustSpawnAccRef.current += dt * 1000;
            if (dustSpawnAccRef.current >= 85) {
              dustSpawnAccRef.current = 0;
              dustParticlesRef.current.push({
                x: hero.x + 0.5 + (Math.random() - 0.5) * 0.28,
                y: hero.y + 0.88,
                life: 360,
                maxLife: 360,
              });
            }
          } else {
            staminaRef.current = Math.min(100, staminaRef.current + dt * 20);
          }

          const moveSpeed = drv.active
            ? 8.8
            : sprinting
            ? HERO_SPRINT_SPEED
            : HERO_WALK_SPEED;

          // Pushable crates logic when Hero walks against a crate
          if (!drv.active && now > cratePushCooldownRef.current) {
            const mapCrates = curSave.cratePositions?.[map.id];
            if (mapCrates && mapCrates.length > 0) {
              const probeX = hero.x + 0.5 + (hero.facing === 'right' ? 0.62 : hero.facing === 'left' ? -0.62 : 0);
              const probeY = hero.y + 0.64 + (hero.facing === 'down' ? 0.45 : hero.facing === 'up' ? -0.45 : 0);
              const hitCrate = mapCrates.find(
                (cr) =>
                  probeX >= cr.x &&
                  probeX <= cr.x + 1 &&
                  probeY >= cr.y &&
                  probeY <= cr.y + 1
              );
              if (hitCrate) {
                const pdx = hero.facing === 'right' ? 1 : hero.facing === 'left' ? -1 : 0;
                const pdy = hero.facing === 'down' ? 1 : hero.facing === 'up' ? -1 : 0;
                const nx = hitCrate.x + pdx;
                const ny = hitCrate.y + pdy;
                if (nx >= 1 && nx <= map.width - 2 && ny >= 1 && ny <= map.height - 2) {
                  const destCh = map.grid[ny]?.[nx] ?? '#';
                  const destTile = CHAR_TO_TILE[destCh] ?? 'wall';
                  const occupiedByCrate = mapCrates.some(
                    (other) => other.id !== hitCrate.id && other.x === nx && other.y === ny
                  );
                  const occupiedByNpc = map.interactables.some(
                    (it) =>
                      it.x === nx &&
                      it.y === ny &&
                      !(it.kind === 'flashlight_pickup' && curSave.hasFlashlight)
                  );
                  if (
                    !SOLID_TILES.has(destTile) &&
                    destTile !== 'locked_door' &&
                    !occupiedByCrate &&
                    !occupiedByNpc
                  ) {
                    cratePushCooldownRef.current = now + 240;
                    freibergAudio.playStep();
                    const nextMapCrates = mapCrates.map((c) =>
                      c.id === hitCrate.id ? { ...c, x: nx, y: ny } : c
                    );
                    const allOnPlates =
                      map.id === 'ziordr_archives' &&
                      nextMapCrates.every(
                        (c) => (CHAR_TO_TILE[map.grid[c.y]?.[c.x] ?? '#'] ?? 'wall') === 'pressure_plate'
                      );
                    const alreadySolved = (curSave.solvedPuzzles ?? []).includes(
                      'archives_crates_solved'
                    );
                    if (allOnPlates && !alreadySolved) {
                      freibergAudio.playPuzzleSolved();
                      showToast(
                        'Плиты активированы! +25 €, +30 EXP · Код замка: 1168!'
                      );
                    }
                    setSave((prev) => {
                      const prevSolved = prev.solvedPuzzles ?? [];
                      const grantPuzzle = allOnPlates && !prevSolved.includes('archives_crates_solved');
                      return {
                        ...prev,
                        coins: grantPuzzle ? prev.coins + 25 : prev.coins,
                        exp: grantPuzzle ? prev.exp + 30 : prev.exp,
                        solvedPuzzles: grantPuzzle
                          ? [...prevSolved, 'archives_crates_solved']
                          : prevSolved,
                        cratePositions: {
                          ...(prev.cratePositions ?? {}),
                          [map.id]: nextMapCrates,
                        },
                      };
                    });
                  }
                }
              }
            }
          }

          const stepX = hero.x + mx * moveSpeed * dt;
          if (canOccupyBox(stepX, hero.y, curSave.mapId, curSave.defeatedBosses)) {
            hero.x = stepX;
          } else if (my === 0) {
            for (const nudge of [0.14, -0.14, 0.26, -0.26]) {
              if (canOccupyBox(stepX, hero.y + nudge, curSave.mapId, curSave.defeatedBosses)) {
                hero.x = stepX;
                hero.y += nudge * 0.45;
                break;
              }
            }
          }
          const stepY = hero.y + my * moveSpeed * dt;
          if (canOccupyBox(hero.x, stepY, curSave.mapId, curSave.defeatedBosses)) {
            hero.y = stepY;
          } else if (mx === 0) {
            for (const nudge of [0.14, -0.14, 0.26, -0.26]) {
              if (canOccupyBox(hero.x + nudge, stepY, curSave.mapId, curSave.defeatedBosses)) {
                hero.y = stepY;
                hero.x += nudge * 0.45;
                break;
              }
            }
          }

          hero.isMoving = true;
          hero.walkPhase = (hero.walkPhase + dt * (sprinting ? 12.5 : 9)) % 4;
          if (!drv.active && now - lastStepSfxRef.current > (sprinting ? 200 : 270)) {
            lastStepSfxRef.current = now;
            const footCh =
              map.grid[Math.floor(hero.y + 0.72)]?.[Math.floor(hero.x + 0.5)] ?? '.';
            const footTile = CHAR_TO_TILE[footCh] ?? 'floor';
            const stepSurface: 'snow' | 'wood' | 'stone' | 'water' | 'metal' =
              footTile === 'snow'
                ? 'snow'
                : footTile === 'wood' || footTile === 'carpet' || footTile === 'dark_carpet'
                ? 'wood'
                : footTile === 'bath_tile' || footTile === 'pool_water' || footTile === 'water'
                ? 'water'
                : footTile === 'platform' ||
                  footTile === 'rail' ||
                  footTile === 'train_track' ||
                  footTile === 'escalator' ||
                  map.theme === 'stairwell' ||
                  map.theme === 'archives'
                ? 'metal'
                : 'stone';
            freibergAudio.playStep(stepSurface);
          }

          // Check portal under hero's feet (disabled while driving a car)
          if (!drv.active && now > portalCooldownUntilRef.current) {
            const tileX = Math.floor(hero.x + 0.5);
            const tileY = Math.floor(hero.y + 0.68);
            const portal = map.portals.find((p) => p.x === tileX && p.y === tileY);
            if (portal) {
              portalCooldownUntilRef.current = now + 520;
              freibergAudio.playDoor();
              freibergAudio.playTransitionWhoosh();
              transitionFxRef.current.fadeAlpha = 1;
              showToast(portal.label);
              hero.x = portal.targetX;
              hero.y = portal.targetY;
              hero.walkPhase = 0;
              hero.isMoving = false;
              setZoneCoords({ x: portal.targetX, y: portal.targetY });
              if (
                portal.targetMap === 'kebab_haus' &&
                !(curSave.claimedEvents ?? []).includes('cutscene_kebab_haus')
              ) {
                setActiveCutscene({ id: 'kebab_haus', beatIndex: 0 });
              }
              setSave((prev) => ({
                ...prev,
                mapId: portal.targetMap,
                x: portal.targetX,
                y: portal.targetY,
                facing: hero.facing,
              }));
            }
          }
        } else {
          staminaRef.current = Math.min(100, staminaRef.current + dt * 32);
          if (hero.isMoving) {
            hero.isMoving = false;
            hero.walkPhase = 0;
            const roundedX = Math.floor(hero.x + 0.5);
            const roundedY = Math.floor(hero.y + 0.5);
            setZoneCoords((prev) =>
              prev.x === roundedX && prev.y === roundedY
                ? prev
                : { x: roundedX, y: roundedY }
            );
            setSave((prev) => ({
              ...prev,
              x: Number(hero.x.toFixed(2)),
              y: Number(hero.y.toFixed(2)),
              facing: hero.facing,
            }));
          }
        }
      } else {
        staminaRef.current = Math.min(100, staminaRef.current + dt * 26);
        hero.isMoving = false;
        hero.walkPhase = 0;
      }

      const roundedStm = Math.round(staminaRef.current);
      if (
        Math.abs(roundedStm - staminaUiLastRef.current) >= 2 ||
        (roundedStm === 100 && staminaUiLastRef.current !== 100) ||
        (roundedStm === 0 && staminaUiLastRef.current !== 0)
      ) {
        staminaUiLastRef.current = roundedStm;
        setStaminaUi(roundedStm);
      }

      // Periodically sync coordinates into save state while walking
      syncAccMs += dt * 1000;
      if (syncAccMs > 360 && hero.isMoving) {
        syncAccMs = 0;
        const roundedX = Math.floor(hero.x + 0.5);
        const roundedY = Math.floor(hero.y + 0.5);
        setZoneCoords((prev) =>
          prev.x === roundedX && prev.y === roundedY
            ? prev
            : { x: roundedX, y: roundedY }
        );
        setSave((prev) => ({
          ...prev,
          x: Number(hero.x.toFixed(2)),
          y: Number(hero.y.toFixed(2)),
          facing: hero.facing,
        }));
      }

      // Detect nearest facing interactable (supports multi-tile objects like 2x2 Christmas Tree, 1x2 Bed, 2x1 Bath)
      const dirDeltas: Record<RpgDirection, { dx: number; dy: number }> = {
        up: { dx: 0, dy: -0.78 },
        down: { dx: 0, dy: 0.78 },
        left: { dx: -0.78, dy: 0 },
        right: { dx: 0.78, dy: 0 },
      };
      const lookX = hero.x + dirDeltas[hero.facing].dx;
      const lookY = hero.y + dirDeltas[hero.facing].dy;
      let bestId: string | null = null;
      let bestDist = 1.28;
      const doorUnlocked = (curSave.solvedPuzzles ?? []).includes('archive_door_unlocked');
      for (const item of map.interactables) {
        if (item.kind === 'flashlight_pickup' && curSave.hasFlashlight) {
          continue;
        }
        if (item.kind === 'locked_door' && doorUnlocked) {
          continue;
        }
        if (item.bossId) {
          const bSpec = RPG_BOSSES[item.bossId];
          if (!bSpec.isRepeatable && curSave.defeatedBosses.includes(item.bossId)) {
            continue;
          }
        }
        const anchorPoints: Array<[number, number]> = item.anchorPoints?.length
          ? [[item.x, item.y], ...item.anchorPoints]
          : [[item.x, item.y]];
        if (item.kind === 'xmas_tree') {
          anchorPoints.push([item.x + 1, item.y], [item.x, item.y - 1], [item.x + 1, item.y - 1]);
        } else if (item.kind === 'bath' || item.kind === 'fountain') {
          anchorPoints.push([item.x + 1, item.y]);
        } else if (item.kind === 'bed') {
          anchorPoints.push([item.x, item.y + 1]);
        } else if (item.id === 'kh_npc_mehmed') {
          anchorPoints.push([item.x, item.y + 1], [item.x + 2, item.y]);
        } else if (item.id === 'kh_samovar') {
          anchorPoints.push([item.x + 1, item.y]);
        } else if (item.kind === 'hotel_desk') {
          anchorPoints.push([item.x - 1, item.y], [item.x + 1, item.y], [item.x + 2, item.y]);
        }

        let minItemScore = Infinity;
        for (const [ax, ay] of anchorPoints) {
          const dLook = Math.hypot(ax - lookX, ay - lookY);
          const dSelf = Math.hypot(ax - hero.x, ay - hero.y);
          const sc = Math.min(dLook, dSelf + 0.24);
          if (sc < minItemScore) minItemScore = sc;
        }

        if (minItemScore < bestDist) {
          bestDist = minItemScore;
          bestId = item.id;
        }
      }
      setNearbyInteractableId((prev) => (prev === bestId ? prev : bestId));

      if (bestId !== null) {
        setNearbyPropInspect((prev) => (prev === null ? prev : null));
      } else {
        const fdx = hero.facing === 'right' ? 1 : hero.facing === 'left' ? -1 : 0;
        const fdy = hero.facing === 'down' ? 1 : hero.facing === 'up' ? -1 : 0;
        const heroTx = Math.floor(hero.x + 0.5);
        const heroTy = Math.floor(hero.y + 0.62);
        const candCoords: Array<[number, number]> = [
          [heroTx + fdx, heroTy + fdy],
          [Math.round(hero.x + dirDeltas[hero.facing].dx), Math.round(hero.y + 0.5 + dirDeltas[hero.facing].dy)],
          [heroTx, heroTy],
        ];
        let foundProp: { key: string; tile: RpgTileKind; tx: number; ty: number; label: string } | null = null;
        for (const [cx, cy] of candCoords) {
          if (cx < 0 || cy < 0 || cx >= map.width || cy >= map.height) continue;
          const tKind = CHAR_TO_TILE[map.grid[cy]?.[cx] ?? '#'] ?? 'wall';
          const spec = PROP_INSPECT_SPECS[tKind];
          if (spec) {
            foundProp = {
              key: `${map.id}:${cx},${cy}:${tKind}`,
              tile: tKind,
              tx: cx,
              ty: cy,
              label: spec.label,
            };
            break;
          }
        }
        setNearbyPropInspect((prev) =>
          prev?.key === foundProp?.key ? prev : foundProp
        );
      }

      // Draw crisp 16/32-bit HD canvas frame
      const canvas = overworldCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const fxNow = transitionFxRef.current;
          const shakeX =
            fxNow.shakePower > 0.2
              ? (Math.random() - 0.5) * 2 * fxNow.shakePower
              : 0;
          const shakeY =
            fxNow.shakePower > 0.2
              ? (Math.random() - 0.5) * 2 * fxNow.shakePower
              : 0;
          const extraFx: OverworldExtraFx = {
            camOverride,
            camZoom: fxNow.camZoom,
            shakeX,
            shakeY,
            fadeAlpha: fxNow.fadeAlpha,
            drivingCar: drv.active
              ? {
                  x: hero.x,
                  y: hero.y,
                  dir: hero.facing,
                  color: drv.color,
                }
              : null,
            polizeiCar: drv.polizeiActive
              ? {
                  active: true,
                  x: drv.polizeiX,
                  y: drv.polizeiY,
                }
              : null,
            rocketAnim,
            trafficLightPhase: trafficLightPhaseRef.current,
            trafficCars: trafficCarsRef.current.map((c) => ({
              id: c.id,
              x: c.x,
              y: c.y,
              dir: c.dir,
              color: c.color,
              braking: c.braking,
              bubbleText: now < c.bubbleUntil ? c.bubbleText : undefined,
            })),
            dustParticles: dustParticlesRef.current.map((p) => ({
              x: p.x,
              y: p.y,
              lifeRatio: Math.max(0, p.life / p.maxLife),
            })),
            cratePositions: curSave.cratePositions?.[map.id] ?? [],
            solvedPuzzles: curSave.solvedPuzzles ?? [],
            flashlightOn: curSave.flashlightOn,
            archiveShadow:
              map.id === 'ziordr_archives'
                ? { x: archiveShadowRef.current.x, y: archiveShadowRef.current.y }
                : null,
            lightsOff: (curSave.lightsOffMaps ?? []).includes(map.id),
            tvOffIds: curSave.tvOffIds ?? [],
            isHidingInCloset: isHidingInClosetRef.current,
            rushFlicker: rushRef.current.flicker,
            rushEntity:
              rushRef.current.entityX !== null
                ? { active: true, x: rushRef.current.entityX, y: 6.5 }
                : null,
            screechEntity: screechRef.current.active
              ? { x: screechRef.current.x, y: screechRef.current.y, active: true }
              : null,
            horrorDoorNumber: map.id === 'horror_hotel' ? doorsRoomRef.current : undefined,
            shanghaiMusicActive: map.id === 'city_shanghai' && shanghaiMusicActiveRef.current,
            lookoutLabel: lookoutInfo?.label,
          };
          drawOverworldScene(
            ctx,
            map,
            hero.x,
            hero.y,
            hero.facing,
            hero.walkPhase,
            hero.isMoving,
            curSave.defeatedBosses,
            now,
            curSave.timeOfDay ?? 'evening',
            extraFx
          );
        }
      }

      if (minimapCanvasRef.current) {
        drawRpgMinimapToCanvas(
          minimapCanvasRef.current,
          map,
          hero.x,
          hero.y,
          curSave.defeatedBosses
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, battle !== null, activeCutscene !== null, canOccupyBox, showToast, unlockEnding]);

  // Typewriter reveal for dialogue
  useEffect(() => {
    if (!dialogue) return;
    const currentLine = dialogue.lines[dialogue.lineIndex] ?? '';
    setRevealedChars(0);
    if (!currentLine) return;
    const voiceTimbre: OscillatorType =
      dialogue.portrait === 'oretm' ||
      dialogue.portrait === 'denis_exe' ||
      dialogue.portrait === 'zhenya' ||
      dialogue.portrait === 'boss_chief' ||
      dialogue.portrait === 'boss_server' ||
      dialogue.portrait === 'boss_warden'
        ? 'sawtooth'
        : dialogue.portrait === 'artem' ||
          dialogue.portrait === 'timofey' ||
          dialogue.portrait === 'max' ||
          dialogue.portrait === 'npc_puffer' ||
          dialogue.portrait === 'waiter_cn' ||
          dialogue.portrait === 'receptionist' ||
          dialogue.portrait === 'lifeguard' ||
          dialogue.portrait === 'madrid_chef' ||
          dialogue.portrait === 'shanghai_guide'
        ? 'triangle'
        : 'square';
    const id = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= currentLine.length) {
          window.clearInterval(id);
          return prev;
        }
        if (prev % 2 === 0) {
          freibergAudio.playVoiceBlip(dialogue.voicePitch, voiceTimbre);
        }
        return prev + 1;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [dialogue?.speaker, dialogue?.lineIndex, dialogue?.lines, dialogue?.portrait, dialogue?.voicePitch]);

  // Typewriter reveal for cinematic cutscenes
  useEffect(() => {
    if (!activeCutscene) return;
    const scene = RPG_CUTSCENES[activeCutscene.id];
    const beat = scene?.beats[activeCutscene.beatIndex];
    const text = beat?.text ?? '';
    setCutsceneChars(0);
    if (!text) return;
    const cutTimbre: OscillatorType =
      beat.portrait === 'oretm' || beat.portrait === 'denis_exe' || beat.portrait === 'zhenya'
        ? 'sawtooth'
        : beat.portrait === 'artem' || beat.portrait === 'timofey' || beat.portrait === 'hero'
        ? 'triangle'
        : 'square';
    const id = window.setInterval(() => {
      setCutsceneChars((prev) => {
        if (prev >= text.length) {
          window.clearInterval(id);
          return prev;
        }
        if (prev % 2 === 0) {
          freibergAudio.playVoiceBlip(beat.voicePitch, cutTimbre);
        }
        return prev + 1;
      });
    }, 21);
    return () => window.clearInterval(id);
  }, [activeCutscene?.id, activeCutscene?.beatIndex]);

  // Start Boss Fight
  const startBossFight = useCallback((bossId: RpgBossId) => {
    const spec = RPG_BOSSES[bossId];
    setDialogue(null);
    setBagOpen(false);
    setStatsOpen(false);
    setDenisExeQuestion(null);
    freibergAudio.playSelect();
    if (bossId === 'denis_exe' || bossId === 'oretm_final') {
      freibergAudio.playCinemaBoom();
    }

    battleSimRef.current = {
      heartX: BATTLE_BOX.w / 2,
      heartY: BATTLE_BOX.h / 2,
      invulnUntil: 0,
      projectiles: [],
      nextProjId: 1,
      waveRemainingMs: spec.waveDurationMs,
      waveTotalMs: spec.waveDurationMs,
      attackBarPos: 0,
      spawnAccMs: 0,
      specialAccMs: 0,
      healAccMs: 0,
      waveCount: 0,
    };

    setBattle({
      bossId,
      enemyHp: spec.maxHp,
      enemyMaxHp: spec.maxHp,
      phase: 'menu',
      menuIndex: 0,
      subIndex: 0,
      message: spec.introLine,
      actRespectBonus: 0,
      actPoints: 0,
      attackBarPos: 0,
      attackBarResolved: false,
      oretmPhase: 1,
      zhenyaSummons:
        bossId === 'boss_zhenya'
          ? { denis: false, timofey: false, artem: false }
          : undefined,
    });
  }, []);

  const triggerJumpscare = useCallback(
    (caption: string, introBossAfter = false) => {
      if (jumpscareTimerRef.current !== null) {
        window.clearTimeout(jumpscareTimerRef.current);
      }
      freibergAudio.playJumpscareScream();
      freibergAudio.playCinemaBoom();
      denisExeScreamingUntilRef.current = performance.now() + 2400;
      setBattleShakeActive(true);
      window.setTimeout(() => setBattleShakeActive(false), 380);
      setJumpscareState({ active: true, caption, introBossAfter });
      jumpscareTimerRef.current = window.setTimeout(() => {
        jumpscareTimerRef.current = null;
        setJumpscareState(null);
        if (introBossAfter) {
          startBossFight('denis_exe');
        }
      }, 2150);
    },
    [startBossFight]
  );

  // Live 60 FPS animated horror canvas inside fullscreen jumpscare overlay
  useEffect(() => {
    if (!jumpscareState?.active) return;
    let rafId = 0;
    const renderLoop = (now: number) => {
      const canvas = jumpscareCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = Math.floor(now / 70) % 2 === 0 ? '#070104' : '#1a0206';
          ctx.fillRect(0, 0, w, h);

          // Intense crimson flash aura
          const grad = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w * 0.55);
          grad.addColorStop(0, 'rgba(220, 38, 38, 0.45)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          const jitterX = (Math.random() - 0.5) * 14;
          const jitterY = (Math.random() - 0.5) * 12;
          drawAnimatedDenisExe(
            ctx,
            w / 2 + jitterX,
            h / 2 + jitterY,
            w * 0.86,
            h * 0.88,
            now,
            {
              screaming: true,
              hitFlash: Math.floor(now / 95) % 4 === 0,
              trackNormX: Math.sin(now / 260) * 0.35,
              trackNormY: Math.cos(now / 340) * 0.2,
            }
          );
        }
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };
    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [jumpscareState?.active]);

  // Live animated train window scenery during express travel cutscenes
  useEffect(() => {
    if (
      !open ||
      (activeCutscene?.id !== 'train_to_dresden' &&
        activeCutscene?.id !== 'train_to_freiberg')
    ) {
      return;
    }
    const dir = activeCutscene.id === 'train_to_dresden' ? 'to_dresden' : 'to_freiberg';
    let rafId = 0;
    const renderTrain = (now: number) => {
      const canvas = trainCutsceneCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawTrainWindowScene(ctx, canvas.width, canvas.height, now, dir);
        }
      }
      rafId = window.requestAnimationFrame(renderTrain);
    };
    rafId = window.requestAnimationFrame(renderTrain);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, activeCutscene?.id]);

  // Live animated Airplane Cabin Flight Cutscene
  useEffect(() => {
    if (!open || !activeCutscene?.id.startsWith('flight_')) return;
    const destLabel =
      activeCutscene.id === 'flight_istanbul'
        ? 'ISTANBUL 🇹🇷'
        : activeCutscene.id === 'flight_madrid'
        ? 'MADRID 🇪🇸'
        : activeCutscene.id === 'flight_shanghai'
        ? 'SHANGHAI 🇨🇳'
        : activeCutscene.id === 'flight_almaty'
        ? 'ALMATY 🇰🇿'
        : activeCutscene.id === 'flight_newyork'
        ? 'NEW YORK 🇺🇸'
        : 'DRESDEN DRS 🇩🇪';
    let rafId = 0;
    const renderFlight = (now: number) => {
      const canvas = flightCutsceneCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawFlightCabinScene(ctx, canvas.width, canvas.height, now, destLabel);
        }
      }
      rafId = window.requestAnimationFrame(renderFlight);
    };
    rafId = window.requestAnimationFrame(renderFlight);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, activeCutscene?.id]);

  // Live FNaF CCTV Camera Feed loop
  useEffect(() => {
    if (!open || !cctvOpen) return;
    let rafId = 0;
    let pulse = cctvPingPulse;
    const renderCctv = (now: number) => {
      const canvas = cctvCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (pulse > 0) pulse = Math.max(0, pulse - 0.02);
          drawFnafCctvFeed(ctx, cctvCamIndex, canvas.width, canvas.height, now, {
            pingPulse: pulse,
          });
        }
      }
      rafId = window.requestAnimationFrame(renderCctv);
    };
    rafId = window.requestAnimationFrame(renderCctv);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, cctvOpen, cctvCamIndex, cctvPingPulse]);

  // Playable Mini-Arcade "STAR DODGE" loop
  useEffect(() => {
    if (!open || !miniArcadeOpen || miniArcadeOver) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tickArcade = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = miniArcadeStateRef.current;
      if (st.over) return;

      let moveX = 0;
      if (heldDirsRef.current.left) moveX -= 1;
      if (heldDirsRef.current.right) moveX += 1;
      if (joystickVecRef.current.active) moveX += joystickVecRef.current.x;
      st.playerX = Math.max(18, Math.min(302, st.playerX + moveX * 195 * dt));

      if (st.invulnMs > 0) st.invulnMs = Math.max(0, st.invulnMs - dt * 1000);

      st.spawnAcc += dt * 1000;
      if (st.spawnAcc >= 480) {
        st.spawnAcc = 0;
        if (Math.random() < 0.56) {
          st.stars.push({
            x: 18 + Math.random() * 284,
            y: -8,
            speed: 78 + Math.min(80, st.score * 0.25),
          });
        } else {
          st.hazards.push({
            x: 18 + Math.random() * 284,
            y: -10,
            speed: 96 + Math.min(100, st.score * 0.35),
          });
        }
      }

      const nextStars: typeof st.stars = [];
      for (const s of st.stars) {
        s.y += s.speed * dt;
        if (Math.hypot(s.x - st.playerX, s.y - 166) < 16) {
          st.score += 15;
          setMiniArcadeScore(st.score);
          freibergAudio.playArcadeBlip(true);
          continue;
        }
        if (s.y < 200) nextStars.push(s);
      }
      st.stars = nextStars;

      const nextHaz: typeof st.hazards = [];
      for (const h of st.hazards) {
        h.y += h.speed * dt;
        if (st.invulnMs <= 0 && Math.hypot(h.x - st.playerX, h.y - 166) < 14) {
          st.lives -= 1;
          st.invulnMs = 950;
          setMiniArcadeLives(st.lives);
          freibergAudio.playHurt();
          if (st.lives <= 0) {
            st.over = true;
            setMiniArcadeOver(true);
            const rewardCoins = Math.floor(st.score / 15);
            setSave((prev) => ({
              ...prev,
              coins: prev.coins + rewardCoins,
              arcadeBestScore: Math.max(prev.arcadeBestScore ?? 0, st.score),
            }));
            if (rewardCoins > 0) {
              freibergAudio.playRewardSfx();
              showToast(`Игра окончена! Счёт ${st.score} (+${rewardCoins} €)`);
            }
            break;
          }
          continue;
        }
        if (h.y < 200) nextHaz.push(h);
      }
      st.hazards = nextHaz;

      const canvas = miniArcadeCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#050816';
          ctx.fillRect(0, 0, 320, 190);
          ctx.fillStyle = '#1e293b';
          for (let gx = 0; gx < 320; gx += 20) ctx.fillRect(gx, 0, 1, 190);
          for (const s of st.stars) {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(Math.round(s.x - 4), Math.round(s.y - 4), 8, 8);
            ctx.fillStyle = '#fef9c3';
            ctx.fillRect(Math.round(s.x - 2), Math.round(s.y - 2), 4, 4);
          }
          for (const h of st.hazards) {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(Math.round(h.x - 5), Math.round(h.y - 5), 10, 10);
            ctx.fillStyle = '#fecaca';
            ctx.fillRect(Math.round(h.x - 2), Math.round(h.y - 2), 4, 4);
          }
          // Armin mini-ship
          if (st.invulnMs <= 0 || Math.floor(now / 80) % 2 === 0) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(Math.round(st.playerX - 10), 162, 20, 10);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(Math.round(st.playerX - 4), 156, 8, 6);
          }
        }
      }

      rafId = window.requestAnimationFrame(tickArcade);
    };

    rafId = window.requestAnimationFrame(tickArcade);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, miniArcadeOpen, miniArcadeOver, showToast]);

  const finishCutscene = useCallback(
    (cs: ActiveCutscene | null) => {
      if (!cs) return;
      const flag = `cutscene_${cs.id}`;
      setSave((prev) => {
        const prevFlags = prev.claimedEvents ?? [];
        return prevFlags.includes(flag)
          ? prev
          : { ...prev, claimedEvents: [...prevFlags, flag] };
      });
      setActiveCutscene(null);
      if (cs.startBossAfter) {
        startBossFight(cs.startBossAfter);
      }
    },
    [startBossFight]
  );

  const dialogueRef = useRef<ActiveDialogue | null>(null);
  dialogueRef.current = dialogue;

  const showDialogueUpdate = useCallback(
    (
      lines: string[],
      mood?: RpgMood,
      speakerOverride?: string,
      preserveChoices = false
    ) => {
      setRevealedChars(0);
      setDialogue((prev) =>
        prev
          ? {
              ...prev,
              speaker: speakerOverride ?? prev.speaker,
              mood: mood ?? prev.mood,
              lineMoods: undefined,
              lines,
              lineIndex: 0,
              choices: preserveChoices ? prev.choices : undefined,
              choiceIndex: 0,
            }
          : null
      );
    },
    []
  );

  const shanghaiTimerRef = useRef<number | null>(null);
  const socialCreditTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shanghaiTimerRef.current !== null) window.clearTimeout(shanghaiTimerRef.current);
      if (socialCreditTimerRef.current !== null) window.clearTimeout(socialCreditTimerRef.current);
    };
  }, []);

  const triggerSocialCreditPopup = useCallback((text: string, positive = true) => {
    if (socialCreditTimerRef.current !== null) {
      window.clearTimeout(socialCreditTimerRef.current);
    }
    setSocialCreditPopup({ text, positive });
    socialCreditTimerRef.current = window.setTimeout(() => {
      setSocialCreditPopup(null);
      socialCreditTimerRef.current = null;
    }, 3400);
  }, []);

  const startMiniArcade = useCallback(() => {
    freibergAudio.playSelect();
    setDialogue(null);
    setBagOpen(false);
    setStatsOpen(false);
    setQuestLogOpen(false);
    setWorldMapOpen(false);
    setPhoneOpen(false);
    setCctvOpen(false);
    miniArcadeStateRef.current = {
      playerX: 160,
      stars: [],
      hazards: [],
      score: 0,
      lives: 3,
      spawnAcc: 0,
      invulnMs: 0,
      over: false,
    };
    setMiniArcadeScore(0);
    setMiniArcadeLives(3);
    setMiniArcadeOver(false);
    setMiniArcadeOpen(true);
  }, []);

  const handleWorldFastTravel = useCallback(
    (entry: (typeof WORLD_MAP_LOCATIONS)[number]) => {
      const unlocked = saveRef.current.unlockedDestinations ?? [];
      if (entry.requiresUnlock && !unlocked.includes(entry.id)) {
        freibergAudio.playCancel();
        showToast('Сначала купи билет и слетай сюда из Аэропорта Дрездена!');
        return;
      }
      freibergAudio.playTransitionWhoosh();
      freibergAudio.playSelect();
      transitionFxRef.current.fadeAlpha = 0.9;
      drivingStateRef.current.active = false;
      drivingStateRef.current.polizeiActive = false;
      setIsDrivingUi(false);
      setPolizeiActiveUi(false);
      setIsHidingInCloset(false);
      setRushWarningUi(false);
      setScreechUi(false);
      setDoorsRoom(1);
      setWorldMapOpen(false);
      heroPosRef.current = {
        x: entry.spawnX,
        y: entry.spawnY,
        facing: 'down',
        walkPhase: 0,
        isMoving: false,
      };
      setZoneCoords({ x: entry.spawnX, y: entry.spawnY });
      setSave((prev) => ({
        ...prev,
        mapId: entry.id,
        x: entry.spawnX,
        y: entry.spawnY,
        facing: 'down',
      }));
      showToast(`Перемещение: ${entry.title}`);
    },
    [showToast]
  );

  const handlePhoneFastTravel = useCallback(
    (mapId: RpgMapId) => {
      const entry = WORLD_MAP_LOCATIONS.find((item) => item.id === mapId);
      if (entry) {
        handleWorldFastTravel(entry);
      }
    },
    [handleWorldFastTravel]
  );

  const handleCaptureWorldPhoto = useCallback(
    (caption?: string): ZiordrPhonePhoto | null => {
      const srcCanvas = overworldCanvasRef.current;
      let dataUrl = '';
      if (srcCanvas) {
        const tmp = document.createElement('canvas');
        tmp.width = 320;
        tmp.height = 218;
        const tctx = tmp.getContext('2d');
        if (tctx) {
          tctx.imageSmoothingEnabled = false;
          tctx.drawImage(srcCanvas, 0, 0, 320, 218);
          dataUrl = tmp.toDataURL('image/jpeg', 0.85);
        }
      }
      if (!dataUrl) {
        freibergAudio.playCancel();
        showToast('Не удалось сделать снимок локации!');
        return null;
      }
      const cur = saveRef.current;
      const locTitle = RPG_MAPS[cur.mapId]?.title ?? cur.mapId;
      const photo: ZiordrPhonePhoto = {
        id: `ph_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        dataUrl,
        mapId: cur.mapId,
        locationName: locTitle,
        caption:
          caption?.trim() ||
          `${locTitle} (${Math.round(heroPosRef.current.x)}, ${Math.round(heroPosRef.current.y)})`,
        timestamp: Date.now(),
      };
      freibergAudio.playCameraSwitch();
      freibergAudio.playCoin();
      setSave((prev) => ({
        ...prev,
        phonePhotos: [photo, ...(prev.phonePhotos ?? [])].slice(0, 12),
      }));
      showToast('Снимок сохранён в Альбом телефона!');
      return photo;
    },
    [showToast]
  );

  const handleDeletePhonePhoto = useCallback(
    (photoId: string) => {
      setSave((prev) => ({
        ...prev,
        phonePhotos: (prev.phonePhotos ?? []).filter((p) => p.id !== photoId),
      }));
      showToast('Фото удалено из Альбома');
    },
    [showToast]
  );

  const handleToggleSocialLike = useCallback((postId: string) => {
    setSave((prev) => {
      const existing = prev.likedSocialPostIds ?? [];
      const has = existing.includes(postId);
      return {
        ...prev,
        likedSocialPostIds: has
          ? existing.filter((id) => id !== postId)
          : [...existing, postId],
      };
    });
  }, []);

  const repelScreech = useCallback(() => {
    if (!screechRef.current.active) return false;
    screechRef.current.active = false;
    screechRef.current.cooldownMs = 11500 + Math.random() * 5500;
    setScreechUi(false);
    freibergAudio.playSwitchClick();
    freibergAudio.playCoin();
    setSave((prev) => ({
      ...prev,
      exp: prev.exp + 8,
    }));
    showToast('SCREECH отпугнут вспышкой! (+8 EXP)');
    return true;
  }, [showToast]);

  const executeDialogueChoice = useCallback(
    (choice: RpgDialogueChoice) => {
      freibergAudio.playSelect();
      if (choice.action === 'close') {
        setDialogue(null);
        return;
      }
      if (choice.action === 'heal_bed') {
        freibergAudio.playHeal();
        setSave((prev) => ({
          ...prev,
          hp: getLevelSpecForExp(prev.exp).maxHp,
        }));
        setDialogue(null);
        showToast('HP полностью восстановлено!');
        return;
      }
      if (choice.action === 'work_kebab_shift') {
        const prevShifts = saveRef.current.workedKebabShifts ?? 0;
        const nextShifts = prevShifts + 1;
        const maxHp = getLevelSpecForExp(saveRef.current.exp).maxHp;
        freibergAudio.playCoin();
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 22,
          hp: Math.min(maxHp, prev.hp + 10),
          workedKebabShifts: (prev.workedKebabShifts ?? 0) + 1,
        }));
        showToast('Смена в Kebab Haus завершена: +22 €!');
        showDialogueUpdate(
          [
            `Отлично поработал у гриля и на кассе! Вот твоя зарплата +22 € и перекус (+10 HP). Всего смен: ${nextShifts}. Реджеп и Мехмед довольны!`,
          ],
          'happy'
        );
        return;
      }

      const curSave = saveRef.current;
      const claimed = curSave.claimedEvents ?? [];

      if (choice.action === 'gift_puffer_snack') {
        if (claimed.includes('puffer_snack')) {
          showDialogueUpdate(
            [
              'Ты уже забрал согревающий пунш и евро! Загляни на ярмарку у Ёлки — там ещё горячий братвурст и пряники продают.',
            ],
            'happy'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 12,
          inventory: {
            ...prev.inventory,
            punch_obermarkt: (prev.inventory.punch_obermarkt ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'puffer_snack'],
        }));
        showToast('Подарок от Макса: Пунш «Обермаркт» и +12 €!');
        showDialogueUpdate(
          [
            'Пей на здоровье, Армин! С этим горячим пуншем (+42 HP в бою) и 12 € ни -20°C в Казахстане, ни зима во Фрайберге не страшны!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'puffer_directions') {
        showDialogueUpdate(
          [
            'Зелёный дом позади меня — это Чайковского 6. Там в тёмной комнате сидит финальный босс ОРЕТМ ИИ (лучше идти с LV 7+).',
            'На запад (влево от площади) — ZIORDR Studio: там два босса и крепкий геймер Денис «PLAY +» с отличным квестом на +5 ATK. Правее зелёного дома — вход в Kebab Haus, а на восток — Фридебург!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'claim_gamer_quest') {
        if (claimed.includes('gamer_quest')) {
          showDialogueUpdate(
            [
              'Награда уже у тебя в кармане (+45 € и +5 ATK)! Иди на Чайковского 6 и разнеси ОРЕТМ ИИ!',
            ],
            'happy'
          );
          return;
        }
        if (curSave.defeatedBosses.length < 1) {
          freibergAudio.playCancel();
          showDialogueUpdate(
            [
              'Сначала победи хотя бы одного босса — например, Тренировочного Дрона слева в зале ZIORDR или Начальника офиса! Тогда сразу выдам награду.',
            ],
            'smirk'
          );
          return;
        }
        freibergAudio.playLevelUp();
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 45,
          atkBonus: (prev.atkBonus ?? 0) + 5,
          claimedEvents: [...(prev.claimedEvents ?? []), 'gamer_quest'],
        }));
        showToast('Квест «PLAY +» выполнен: +45 € и +5 ATK навсегда!');
        showDialogueUpdate(
          [
            'Мощно! Держи 45 € и постоянный буст +5 ATK к каждому удару. С такой атакой и ОРЕТМ ИИ не страшен!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'gamer_oretm_tips') {
        showDialogueUpdate(
          [
            'У ОРЕТМ ИИ три фазы: на 2-й начинаются лазеры и глитчи экрана, а на 3-й сверху падают зелёные искры — лови их красным сердцем для +5 HP!',
            'Секрет про-геймеров: зажимай Shift (или нажми ФОКУС на корпусе), чтобы замедлять сердце в бою и точно пролезать между лазерами!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'claim_tree_gift') {
        if (claimed.includes('xmas_tree_gift')) {
          showDialogueUpdate(
            ['Под ёлкой осталась только тёплая открытка: «Счастливой зимы во Фрайберге!»'],
            'happy'
          );
          return;
        }
        const prevLv = getLevelSpecForExp(curSave.exp).level;
        const nextExp = curSave.exp + 20;
        const nextSpec = getLevelSpecForExp(nextExp);
        if (nextSpec.level > prevLv) {
          freibergAudio.playLevelUp();
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          exp: prev.exp + 20,
          hp: nextSpec.level > prevLv ? nextSpec.maxHp : Math.min(nextSpec.maxHp, prev.hp),
          coins: prev.coins + 25,
          inventory: {
            ...prev.inventory,
            gingerbread_house: (prev.inventory.gingerbread_house ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'xmas_tree_gift'],
        }));
        showToast('Подарок под Ёлкой: Пряник Саксонии, +25 € и +20 EXP!');
        showDialogueUpdate(
          [
            'Ты открыл красивую коробку под ёлкой: внутри расписной Пряник Саксонии (+58 HP), 25 € и праздничный заряд +20 EXP!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'mirror_look') {
        if (claimed.includes('mirror_atk')) {
          showDialogueUpdate(
            ['Отражение уверенно улыбается тебе. Бонус +1 ATK уже пробуждён!'],
            'smirk'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          atkBonus: (prev.atkBonus ?? 0) + 1,
          claimedEvents: [...(prev.claimedEvents ?? []), 'mirror_atk'],
        }));
        showToast('Пасхалка: Решимость в зеркале дала +1 ATK навсегда!');
        showDialogueUpdate(
          ['Ты поправил очки и почувствовал прилив решимости: +1 ATK навсегда!'],
          'happy'
        );
        return;
      }

      if (choice.action === 'retro_console_play') {
        const consoleKey = `console_${dialogueRef.current?.interactableId ?? 'retro'}`;
        if (claimed.includes(consoleKey)) {
          showDialogueUpdate(
            ['Рекорд уже сохранён на картридже! Попробуй найти вторую приставку во Фрайберге.'],
            'neutral'
          );
          return;
        }
        const prevLv = getLevelSpecForExp(curSave.exp).level;
        const nextExp = curSave.exp + 12;
        const nextSpec = getLevelSpecForExp(nextExp);
        if (nextSpec.level > prevLv) {
          freibergAudio.playLevelUp();
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          exp: prev.exp + 12,
          hp: nextSpec.level > prevLv ? nextSpec.maxHp : Math.min(nextSpec.maxHp, prev.hp),
          claimedEvents: [...(prev.claimedEvents ?? []), consoleKey],
        }));
        showToast('Пасхалка: Аркадный уровень пройден (+12 EXP)!');
        showDialogueUpdate(
          ['HIGH SCORE! Ты идеально прошёл бонусный уровень и получил +12 EXP!'],
          'happy'
        );
        return;
      }

      if (choice.action === 'snowman_hat') {
        if (claimed.includes('snowman_hat')) {
          showDialogueUpdate(
            ['Под шляпой снеговика пусто, но он всё равно доволен своей причёской!'],
            'happy'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 15,
          inventory: {
            ...prev.inventory,
            pretzel_saxony: (prev.inventory.pretzel_saxony ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'snowman_hat'],
        }));
        showToast('Пасхалка: +15 € и Саксонский крендель!');
        showDialogueUpdate(
          ['Под шляпой прятались 15 € и тёплый Саксонский крендель! «Держи, пригодится в бою!»'],
          'happy'
        );
        return;
      }

      if (choice.action === 'mateo_dare') {
        if (claimed.includes('mateo_dare')) {
          showDialogueUpdate(
            [
              'Я уже вписал тебя в список смельчаков Обермаркта, Армин! Бонус +1 ATK уже при тебе!',
            ],
            'smirk'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          atkBonus: (prev.atkBonus ?? 0) + 1,
          claimedEvents: [...(prev.claimedEvents ?? []), 'mateo_dare'],
        }));
        showToast('Респект от Матео: +1 ATK навсегда!');
        showDialogueUpdate(
          [
            'Неплохой настрой, Армин! Ладно, держу за тебя кулаки (+1 ATK навсегда). Покажи Контролёру и ОРЕТМ ИИ, кто тут главный!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'arte_address') {
        showDialogueUpdate(['Ой нееее, всё, досвидос!'], 'surprised');
        return;
      }

      if (choice.action === 'timofey_gift') {
        if (claimed.includes('timofey_gift')) {
          showDialogueUpdate(
            [
              'Мой позитивный гостинец уже у тебя в рюкзаке! Если встретишь Каказявру в сугробе — передавай ей привет!',
            ],
            'happy'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 15,
          inventory: {
            ...prev.inventory,
            ayran_fresh: (prev.inventory.ayran_fresh ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'timofey_gift'],
        }));
        showToast('Гостинец от Тимофея: Свежий Айран и +15 €!');
        showDialogueUpdate(
          [
            'Держи Свежий Айран (+45 HP и +2 ATK в бою) и 15 €! С таким зарядом ни одна Каказявра во Фрайберге не страшна!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'recep_vip_kebab') {
        if (claimed.includes('recep_vip_kebab')) {
          showDialogueUpdate(
            [
              'VIP-Кебаб уже в твоём рюкзаке, Армин! Используй его в самый решающий момент боя.',
            ],
            'smirk'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            vip_kebab: (prev.inventory.vip_kebab ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'recep_vip_kebab'],
        }));
        showToast('Подарок от Реджепа: VIP-Кебаб (100% HP +7 ATK)!');
        showDialogueUpdate(
          [
            'Забирай наш фирменный VIP-Кебаб! Он восстанавливает 100% HP и даёт +7 ATK в бою. От души!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'recep_final_boost') {
        if (claimed.includes('recep_final_boost')) {
          showDialogueUpdate(
            [
              'Спонсорское усиление +3 ATK от Kebab Haus уже активно! Вперёд на Чайковского 6!',
            ],
            'smirk'
          );
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          atkBonus: (prev.atkBonus ?? 0) + 3,
          claimedEvents: [...(prev.claimedEvents ?? []), 'recep_final_boost'],
        }));
        showToast('Спонсор Kebab Haus: +3 ATK навсегда!');
        showDialogueUpdate(
          [
            'Деловой подход мне нравится, Армин! Держи спонсорскую поддержку от Kebab Haus: +3 ATK навсегда!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'ask_denis_kebab') {
        showDialogueUpdate(
          [
            'Денис? Это наш постоянный клиент и лучший друг заведения! Он каждый раз рассказывает про Казахстан, Китай и Германию, пока ждёт двойной дёнер!',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'open_bus_menu') {
        setDialogue(null);
        setBusMenuOpen(true);
        return;
      }

      if (choice.action === 'drive_car') {
        const curId = dialogueRef.current?.interactableId;
        const curItem = RPG_MAPS[curSave.mapId]?.interactables.find(
          (it) => it.id === curId
        );
        const carColor = curItem?.spriteColor ?? '#dc2626';
        setDialogue(null);
        drivingStateRef.current = {
          active: true,
          color: carColor,
          elapsedMs: 0,
          polizeiActive: false,
          polizeiX: heroPosRef.current.x,
          polizeiY: heroPosRef.current.y,
        };
        setIsDrivingUi(true);
        setPolizeiActiveUi(false);
        freibergAudio.playHonk();
        showToast('За рулём! WASD — газ, берегись патруля Polizei!');
        return;
      }

      if (choice.action === 'open_denis_atlas') {
        setDialogue(null);
        setDenisTopicTab('geo');
        setSelectedCountryId(DENIS_COUNTRIES[0].id);
        setDenisAtlasOpen(true);
        return;
      }

      if (choice.action === 'open_denis_geopolitics') {
        setDialogue(null);
        setDenisTopicTab('geopolitics');
        setSelectedCountryId(DENIS_COUNTRIES[0].id);
        setDenisAtlasOpen(true);
        return;
      }

      if (choice.action === 'open_denis_tech') {
        setDialogue(null);
        setDenisTopicTab('tech');
        setSelectedTechId(DENIS_TECH_TOPICS[0].id);
        setDenisAtlasOpen(true);
        return;
      }

      if (choice.action === 'open_denis_quiz') {
        setDialogue(null);
        setQuizIndex(0);
        setQuizFeedback(null);
        setDenisQuizOpen(true);
        return;
      }

      if (choice.action === 'open_artem_space') {
        setDialogue(null);
        setSelectedArtemTopicId(ARTEM_SPACE_TOPICS[0].id);
        setArtemSpaceOpen(true);
        return;
      }

      if (choice.action === 'open_artem_quiz') {
        setDialogue(null);
        setArtemQuizIndex(0);
        setArtemQuizFeedback(null);
        setArtemQuizOpen(true);
        return;
      }

      if (choice.action === 'read_lore_note') {
        setDialogue(null);
        setLoreArchiveOpen(true);
        return;
      }

      if (choice.action === 'trigger_denis_exe') {
        setDialogue(null);
        triggerJumpscare('ТЫ ОСКОРБИЛ НАШИ СТРАНЫЫЫ!! ДЕНИС.EXE ПРОБУДИЛСЯ!', true);
        return;
      }

      if (choice.action === 'open_chinese_menu') {
        setDialogue(null);
        setChineseLastResult(null);
        const shuffled = CHINESE_MENU_DISHES.map((_, i) => i);
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setChineseDeckOrder(shuffled);
        setChineseMenuOpen(true);
        return;
      }

      if (choice.action === 'pool_swim_lap') {
        freibergAudio.playWaterSplash();
        const maxHp = getLevelSpecForExp(curSave.exp).maxHp;
        if (claimed.includes('pool_swim_lap')) {
          setSave((prev) => ({ ...prev, hp: maxHp }));
          showToast('Освежающий заплыв: HP 100%!');
          showDialogueUpdate(
            ['Отличный темп, Армин! Бонус +10 EXP ты уже забрал, а водичка всё равно восстановила все силы!'],
            'happy'
          );
          return;
        }
        const prevLv = getLevelSpecForExp(curSave.exp).level;
        const nextLvSpec = getLevelSpecForExp(curSave.exp + 10);
        if (nextLvSpec.level > prevLv) freibergAudio.playLevelUp();
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          exp: prev.exp + 10,
          hp: nextLvSpec.maxHp,
          claimedEvents: [...(prev.claimedEvents ?? []), 'pool_swim_lap'],
        }));
        showToast('Johannisbad: +10 EXP и 100% HP!');
        showDialogueUpdate(
          ['БУЛЬК! Ты проплыл целую 25-метровую дорожку баттерфляем и восстановил 100% HP! (+10 EXP)'],
          'happy'
        );
        return;
      }

      if (choice.action === 'skate_trick_attempt') {
        freibergAudio.playSkateOllie();
        if (claimed.includes('skate_trick_attempt')) {
          showDialogueUpdate(
            ['Чистый кикфлип по перилам! Джонни и Пауль аплодируют!'],
            'happy'
          );
          return;
        }
        const prevLv = getLevelSpecForExp(curSave.exp).level;
        const nextLvSpec = getLevelSpecForExp(curSave.exp + 15);
        if (nextLvSpec.level > prevLv) freibergAudio.playLevelUp();
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          exp: prev.exp + 15,
          hp:
            nextLvSpec.level > prevLv
              ? nextLvSpec.maxHp
              : Math.min(nextLvSpec.maxHp, prev.hp),
          claimedEvents: [...(prev.claimedEvents ?? []), 'skate_trick_attempt'],
        }));
        showToast('Скейт-парк: Кикфлип выполнен (+15 EXP)!');
        showDialogueUpdate(
          ['ЩЁЛК — ГРИНД — ПРИЗЕМЛЕНИЕ! Идеальный кикфлип с первого раза! Пауль снимал на телефон! (+15 EXP)'],
          'happy'
        );
        return;
      }

      if (choice.action === 'pickup_park_launcher') {
        freibergAudio.playSelect();
        setSave((prev) => ({ ...prev, hasRpgLauncher: true }));
        showToast('Подобрана парковая установка!');
        showDialogueUpdate(
          [
            'Ты поднял тяжелую парковую ракетную установку! Теперь нажми на неё снова, чтобы навестись прямо в форточку 4-го этажа Жени!',
          ],
          'smirk'
        );
        return;
      }

      if (choice.action === 'fire_park_launcher') {
        setDialogue(null);
        setSave((prev) => ({ ...prev, hasRpgLauncher: true }));
        rocketSeqRef.current = {
          active: true,
          elapsedMs: 0,
          firedSfx: false,
          boomSfx: false,
        };
        showToast('Наведение на окно 4-го этажа...');
        return;
      }

      if (choice.action === 'ring_zhenya_intercom') {
        freibergAudio.playIntercomRing();
        const nextCount = (curSave.intercomRingCount ?? 0) + 1;
        setSave((prev) => ({ ...prev, intercomRingCount: nextCount }));
        if (nextCount === 1) {
          showDialogueUpdate(
            [
              '*БИИИП!* Из окна 4-го этажа высовывается Женя: «ЭЙ! Кто там снизу в домофон тычет?! Армин, это опять ты?! Отвалите!»',
            ],
            'angry',
            'Женя · Окно 4-го этажа'
          );
        } else if (nextCount === 2) {
          showDialogueUpdate(
            [
              '*БИИИП!* Женя орёт на весь двор: «ХВАТИТ ЗВОНИТЬ, У НАС ДОМОФОН СЕЙЧАС СГОРИТ!!»',
            ],
            'angry',
            'Женя · Окно 4-го этажа'
          );
        } else if (nextCount === 3) {
          showDialogueUpdate(
            [
              '*КЛИК* Трубку берёт брат Дима: «Алло, Армин? Женя уже красный как помидор, лучше прекращай звонить!»',
            ],
            'surprised',
            'Дима · В домофоне'
          );
        } else if (nextCount === 4) {
          showDialogueUpdate(
            [
              '*КЛИК* Дима шёпотом в трубку: «ПОСЛЕДНЕЕ ПРЕДУПРЕЖДЕНИЕ! Пятый звонок разбудит бабку на первом этаже — она выйдет с веником!»',
            ],
            'surprised',
            'Дима · В домофоне'
          );
        } else {
          setDialogue(null);
          unlockEnding('ending_3_babka', 45, 55, true);
        }
        return;
      }

      if (choice.action === 'buy_train_ticket') {
        if (curSave.hasTrainTicket || (curSave.inventory.train_ticket_dresden ?? 0) > 0) {
          showDialogueUpdate(
            [
              'Билет на экспресс RB30 до Дрездена уже у тебя в кармане! Подходи к дверям красного поезда на пути №1!',
            ],
            'happy'
          );
          return;
        }
        if (curSave.coins < 15) {
          freibergAudio.playCancel();
          showToast('Недостаточно денег (нужно 15 €)');
          return;
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - 15,
          hasTrainTicket: true,
          inventory: {
            ...prev.inventory,
            train_ticket_dresden: (prev.inventory.train_ticket_dresden ?? 0) + 1,
          },
        }));
        showToast('Куплен билет DB до Дрездена (-15 €)!');
        showDialogueUpdate(
          [
            '*БЖЖЖ!* Билет на региональный экспресс RB30 напечатан! Посадка — у дверей красного поезда справа.',
          ],
          'happy'
        );
        return;
      }

      if (choice.action === 'board_dresden_train') {
        if (!curSave.hasTrainTicket && (curSave.inventory.train_ticket_dresden ?? 0) <= 0) {
          freibergAudio.playCancel();
          showDialogueUpdate(
            [
              'Без билета проводник Томас не пропустит! Купи билет в красном автомате DB слева на платформе за 15 €.',
            ],
            'serious'
          );
          return;
        }
        freibergAudio.playTrainHorn();
        freibergAudio.playTransitionWhoosh();
        transitionFxRef.current.fadeAlpha = 1;
        setDialogue(null);
        heroPosRef.current = {
          x: 10,
          y: 4,
          facing: 'down',
          walkPhase: 0,
          isMoving: false,
        };
        setZoneCoords({ x: 10, y: 4 });
        setSave((prev) => ({
          ...prev,
          mapId: 'dresden_hbf',
          x: 10,
          y: 4,
          facing: 'down',
          claimedEvents: (prev.claimedEvents ?? []).includes('visited_dresden')
            ? prev.claimedEvents
            : [...(prev.claimedEvents ?? []), 'visited_dresden'],
        }));
        setActiveCutscene({ id: 'train_to_dresden', beatIndex: 0 });
        showToast('Прибытие: Dresden Hauptbahnhof!');
        return;
      }

      if (choice.action === 'board_return_train') {
        freibergAudio.playTrainHorn();
        freibergAudio.playTransitionWhoosh();
        transitionFxRef.current.fadeAlpha = 1;
        setDialogue(null);
        heroPosRef.current = {
          x: 10,
          y: 4,
          facing: 'down',
          walkPhase: 0,
          isMoving: false,
        };
        setZoneCoords({ x: 10, y: 4 });
        setSave((prev) => ({
          ...prev,
          mapId: 'bahnhof_freiberg',
          x: 10,
          y: 4,
          facing: 'down',
        }));
        setActiveCutscene({ id: 'train_to_freiberg', beatIndex: 0 });
        showToast('Возвращение: Вокзал Freiberg (Bahnhof)');
        return;
      }

      if (choice.action === 'pickup_flashlight') {
        freibergAudio.playSwitchClick();
        freibergAudio.playCoin();
        setSave((prev) => ({
          ...prev,
          hasFlashlight: true,
          flashlightOn: true,
          inventory: {
            ...prev.inventory,
            archive_flashlight: (prev.inventory.archive_flashlight ?? 0) + 1,
          },
          solvedPuzzles: Array.from(
            new Set([...(prev.solvedPuzzles ?? []), 'picked_up_flashlight'])
          ),
        }));
        setDialogue(null);
        showToast('Фонарик взят и включён! Клавиша [F] — свет.');
        return;
      }

      if (choice.action === 'toggle_lever') {
        freibergAudio.playSwitchClick();
        const isCurrentlyOn = (curSave.solvedPuzzles ?? []).includes('archive_lever_on');
        setSave((prev) => {
          const prevSolved = prev.solvedPuzzles ?? [];
          return {
            ...prev,
            solvedPuzzles: isCurrentlyOn
              ? prevSolved.filter((k) => k !== 'archive_lever_on')
              : [...prevSolved, 'archive_lever_on'],
          };
        });
        showToast(isCurrentlyOn ? 'Рубильник выключен' : 'Аварийный свет включён!');
        showDialogueUpdate(
          isCurrentlyOn
            ? ['*ЩЁЛК* Резервное освещение у кодового замка отключено.']
            : [
                '*КЛАЦ!* Лампы у кодовой панели зажглись! Подсказка: 4-значный код двери — год основания горных рудников Фрайберга (1168).',
              ],
          'happy'
        );
        return;
      }

      if (choice.action === 'open_keypad') {
        setDialogue(null);
        setKeypadCode('');
        setKeypadOpen(true);
        return;
      }

      if (choice.action === 'open_world_map') {
        setDialogue(null);
        setWorldMapOpen(true);
        return;
      }

      if (choice.action === 'open_cctv_tablet') {
        freibergAudio.playCameraSwitch();
        setDialogue(null);
        setCctvPingPulse(0);
        setCctvOpen(true);
        return;
      }

      if (choice.action === 'open_mini_arcade') {
        startMiniArcade();
        return;
      }

      if (choice.action === 'toggle_room_lights') {
        const mapId = curSave.mapId;
        const currentlyOff = (curSave.lightsOffMaps ?? []).includes(mapId);
        freibergAudio.playLightSwitch(currentlyOff);
        setSave((prev) => {
          const prevOff = prev.lightsOffMaps ?? [];
          return {
            ...prev,
            lightsOffMaps: currentlyOff
              ? prevOff.filter((id) => id !== mapId)
              : [...prevOff, mapId],
          };
        });
        showToast(currentlyOff ? 'Свет в помещении включён!' : 'Свет приглушён!');
        showDialogueUpdate(
          [currentlyOff ? '*ЩЁЛК!* Лампы снова ярко горят!' : '*ЩЁЛК!* Свет выключен — уютный полумрак!'],
          'happy'
        );
        return;
      }

      if (choice.action === 'toggle_tv_power') {
        freibergAudio.playTvStatic();
        const tvId = dialogueRef.current?.interactableId ?? 'tv_main';
        const isOff = (curSave.tvOffIds ?? []).includes(tvId);
        setSave((prev) => {
          const prevOff = prev.tvOffIds ?? [];
          return {
            ...prev,
            tvOffIds: isOff ? prevOff.filter((id) => id !== tvId) : [...prevOff, tvId],
          };
        });
        showToast(isOff ? 'Телевизор включён!' : 'Телевизор выключен!');
        showDialogueUpdate(
          [isOff ? '*Ш-Ш-Ш* Экран засветился: трансляция возобновлена!' : '*КЛИК* Экран погас. Тишина в комнате.'],
          'neutral'
        );
        return;
      }

      if (choice.action === 'toggle_closet_hide') {
        const nextHide = !isHidingInClosetRef.current;
        freibergAudio.playClosetToggle(nextHide);
        setIsHidingInCloset(nextHide);
        setDialogue(null);
        showToast(
          nextHide
            ? 'Ты спрятался в шкафу! Нажми [X] / Отмена чтобы вылезти.'
            : 'Ты вышел из шкафа!'
        );
        return;
      }

      if (choice.action === 'rent_hotel_room') {
        const maxHp = getLevelSpecForExp(curSave.exp).maxHp;
        if (curSave.hotelRoomRented) {
          freibergAudio.playHeal();
          setSave((prev) => ({ ...prev, hp: maxHp }));
          showToast('Номер 204 уже твой! HP 100%!');
          showDialogueUpdate(
            ['Ваш ключ от Номера 204 активен! Все силы восстановлены (100% HP), можете пользоваться шкафом, ТВ и кроватью.'],
            'happy'
          );
          return;
        }
        if (curSave.coins < 15) {
          freibergAudio.playCancel();
          showToast('Недостаточно денег (нужно 15 €)');
          return;
        }
        freibergAudio.playHeal();
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - 15,
          hp: maxHp,
          hotelRoomRented: true,
        }));
        showToast('Номер 204 снят (-15 €) · HP 100%!');
        showDialogueUpdate(
          ['*ДЗЫНЬ!* Ключ от Номера 204 ваш! Можете спать в мягкой кровати, включать ТВ, свет и заглядывать на камеры охраны.'],
          'happy'
        );
        return;
      }

      const flightDest = WORLD_FLIGHT_DESTINATIONS.find(
        (d) => d.buyAction === choice.action
      );
      if (flightDest) {
        const alreadyUnlocked = (curSave.unlockedDestinations ?? []).includes(
          flightDest.id
        );
        if (!alreadyUnlocked && curSave.coins < flightDest.ticketPrice) {
          freibergAudio.playCancel();
          showToast(`Недостаточно денег (нужно ${flightDest.ticketPrice} €)`);
          return;
        }
        freibergAudio.playCaptainChime();
        freibergAudio.playFlightTurbine();
        freibergAudio.playTransitionWhoosh();
        if (!alreadyUnlocked) {
          freibergAudio.playRewardSfx();
        }
        transitionFxRef.current.fadeAlpha = 1;
        setDialogue(null);
        setShanghaiMusicActive(false);
        heroPosRef.current = {
          x: flightDest.spawnX,
          y: flightDest.spawnY,
          facing: 'down',
          walkPhase: 0,
          isMoving: false,
        };
        setZoneCoords({ x: flightDest.spawnX, y: flightDest.spawnY });
        setSave((prev) => ({
          ...prev,
          coins: alreadyUnlocked ? prev.coins : prev.coins - flightDest.ticketPrice,
          mapId: flightDest.id,
          x: flightDest.spawnX,
          y: flightDest.spawnY,
          facing: 'down',
          unlockedDestinations: Array.from(
            new Set([...(prev.unlockedDestinations ?? []), flightDest.id])
          ),
          claimedEvents: Array.from(
            new Set([...(prev.claimedEvents ?? []), 'visited_world_city'])
          ),
        }));
        setActiveCutscene({ id: flightDest.cutsceneId, beatIndex: 0 });
        showToast(`Вылет ORETM Air: ${flightDest.city} ${flightDest.flag}!`);
        return;
      }

      if (choice.action === 'board_return_flight') {
        freibergAudio.playCaptainChime();
        freibergAudio.playFlightTurbine();
        freibergAudio.playTransitionWhoosh();
        transitionFxRef.current.fadeAlpha = 1;
        setDialogue(null);
        setShanghaiMusicActive(false);
        heroPosRef.current = {
          x: 10,
          y: 10,
          facing: 'down',
          walkPhase: 0,
          isMoving: false,
        };
        setZoneCoords({ x: 10, y: 10 });
        setSave((prev) => ({
          ...prev,
          mapId: 'dresden_airport',
          x: 10,
          y: 10,
          facing: 'down',
        }));
        setActiveCutscene({ id: 'flight_return_dresden', beatIndex: 0 });
        showToast('Обратный рейс в Аэропорт Дрездена (DRS)!');
        return;
      }

      if (choice.action === 'play_china_boombox') {
        const firstTime = !claimed.includes('shanghai_boombox');
        freibergAudio.playChinaEasterEggSong();
        freibergAudio.playSocialCreditSound();
        setShanghaiMusicActive(true);
        if (shanghaiTimerRef.current !== null) {
          window.clearTimeout(shanghaiTimerRef.current);
        }
        shanghaiTimerRef.current = window.setTimeout(() => {
          setShanghaiMusicActive(false);
          shanghaiTimerRef.current = null;
        }, 14000);
        triggerSocialCreditPopup('+9999 SOCIAL CREDIT! 🇨🇳★', true);
        setDialogue(null);
        if (firstTime) {
          const prevLv = getLevelSpecForExp(curSave.exp).level;
          const nextSpec = getLevelSpecForExp(curSave.exp + 30);
          if (nextSpec.level > prevLv) freibergAudio.playLevelUp();
          freibergAudio.playRewardSfx();
          setSave((prev) => ({
            ...prev,
            coins: prev.coins + 50,
            exp: prev.exp + 30,
            hp:
              nextSpec.level > prevLv
                ? nextSpec.maxHp
                : Math.min(nextSpec.maxHp, prev.hp),
            claimedEvents: [...(prev.claimedEvents ?? []), 'shanghai_boombox'],
          }));
          showToast('ПАСХАЛКА ШАНХАЯ! +9999 Social Credit, +50 € и +30 EXP!');
        } else {
          showToast('Золотой Бумбокс Шанхая играет! +9999 Social Credit!');
        }
        return;
      }

      if (choice.action === 'horror_enter_next_door') {
        if (rushRef.current.phase !== 'idle') {
          freibergAudio.playCancel();
          showToast('Сначала пережди Rush в шкафу [0]!');
          return;
        }
        const curRoom = doorsRoomRef.current;
        if (curRoom >= 10) {
          freibergAudio.playVictory();
          freibergAudio.playRewardSfx();
          const firstClear = !claimed.includes('doors_hotel_cleared');
          const prevLv = getLevelSpecForExp(curSave.exp).level;
          const bonusExp = firstClear ? 60 : 20;
          const bonusCoins = firstClear ? 75 : 25;
          const nextSpec = getLevelSpecForExp(curSave.exp + bonusExp);
          setDialogue(null);
          setDoorsRoom(1);
          setIsHidingInCloset(false);
          setRushWarningUi(false);
          setScreechUi(false);
          heroPosRef.current = {
            x: 19,
            y: 3,
            facing: 'down',
            walkPhase: 0,
            isMoving: false,
          };
          setZoneCoords({ x: 19, y: 3 });
          setSave((prev) => ({
            ...prev,
            mapId: 'dresden_hotel',
            x: 19,
            y: 3,
            facing: 'down',
            doorsBestRoom: 10,
            coins: prev.coins + bonusCoins,
            exp: prev.exp + bonusExp,
            hp:
              nextSpec.level > prevLv
                ? nextSpec.maxHp
                : Math.min(nextSpec.maxHp, prev.hp),
            openedLootIds: prev.openedLootIds.filter(
              (id) => !id.startsWith('hh_drawer_')
            ),
            claimedEvents: Array.from(
              new Set([...(prev.claimedEvents ?? []), 'doors_hotel_cleared'])
            ),
          }));
          showToast(`Дверь 010 пройдена! +${bonusCoins} € и +${bonusExp} EXP!`);
          return;
        }
        const nextRoom = curRoom + 1;
        freibergAudio.playDoor();
        freibergAudio.playTransitionWhoosh();
        transitionFxRef.current.fadeAlpha = 0.85;
        setDialogue(null);
        setDoorsRoom(nextRoom);
        setIsHidingInCloset(false);
        rushRef.current = {
          phase: 'idle',
          flicker: false,
          remainingMs: 0,
          cooldownMs: 4200 + Math.random() * 5200,
          entityX: null,
          hitDealt: false,
        };
        screechRef.current = {
          active: false,
          remainingMs: 0,
          cooldownMs: 5500 + Math.random() * 5500,
          x: 10,
          y: 7,
        };
        setRushWarningUi(false);
        setScreechUi(false);
        heroPosRef.current = {
          x: 10,
          y: 12,
          facing: 'up',
          walkPhase: 0,
          isMoving: false,
        };
        setZoneCoords({ x: 10, y: 12 });
        setSave((prev) => ({
          ...prev,
          x: 10,
          y: 12,
          exp: prev.exp + 12,
          doorsBestRoom: Math.max(prev.doorsBestRoom ?? 1, nextRoom),
          openedLootIds: prev.openedLootIds.filter(
            (id) => !id.startsWith('hh_drawer_')
          ),
        }));
        showToast(
          `Дверь 00${nextRoom}/10! (+12 EXP · Тумбочки обновлены)`
        );
        return;
      }

      if (choice.action === 'horror_claim_trophy') {
        freibergAudio.playVictory();
        setDialogue(null);
        showToast('DOORS Trophy!');
        return;
      }

      const shopMap: Partial<Record<RpgDialogueChoice['action'], RpgItemId>> = {
        buy_pretzel: 'pretzel_saxony',
        buy_shawarma: 'shawarma_ziordr',
        buy_bratwurst: 'bratwurst_fair',
        buy_soup: 'soup_warm',
        buy_punch: 'punch_obermarkt',
        buy_energy: 'energy_titanium',
        buy_gingerbread: 'gingerbread_house',
        buy_strudel: 'strudel_freiberg',
        buy_doner: 'doner_kebab',
        buy_ayran: 'ayran_fresh',
        buy_tea: 'turkish_tea',
        buy_vip_kebab: 'vip_kebab',
        buy_kaufland_pretzel: 'kaufland_pretzel',
        buy_kaufland_schnitzel: 'kaufland_schnitzel',
        buy_kaufland_juice: 'kaufland_juice',
        buy_kaufland_chocolate: 'kaufland_chocolate',
        buy_kaufland_pizza: 'kaufland_pizza',
        buy_school_bun: 'school_bun',
        buy_school_tea: 'school_tea',
        buy_pool_isotonic: 'pool_isotonic',
        buy_skate_energy: 'skate_energy',
        buy_dresden_stollen: 'dresden_stollen',
        buy_mall_sushi: 'mall_sushi',
        buy_hotel_espresso: 'hotel_espresso',
        buy_battery_pack: 'battery_pack',
        buy_crucifix_charm: 'crucifix_charm',
        buy_istanbul_baklava: 'baklava_istanbul',
        buy_istanbul_simit: 'simit_istanbul',
        buy_madrid_paella: 'madrid_paella',
        buy_madrid_churros: 'madrid_churros',
        buy_shanghai_baozi: 'shanghai_baozi',
        buy_shanghai_boba: 'shanghai_boba',
        buy_almaty_baursak: 'almaty_baursak',
        buy_almaty_apple: 'almaty_apple',
        buy_ny_hotdog: 'ny_hotdog',
        buy_ny_bagel: 'ny_bagel',
      };
      const itemId = shopMap[choice.action];
      if (itemId) {
        const meta = RPG_ITEMS[itemId];
        if (saveRef.current.coins < meta.priceCoins) {
          freibergAudio.playCancel();
          showToast(`Недостаточно денег (нужно ${meta.priceCoins} €)`);
          return;
        }
        if (itemId === 'battery_pack') {
          freibergAudio.playSwitchClick();
        }
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - meta.priceCoins,
          hasFlashlight: itemId === 'battery_pack' ? true : prev.hasFlashlight,
          flashlightOn: itemId === 'battery_pack' ? true : prev.flashlightOn,
          inventory: {
            ...prev.inventory,
            [itemId]: (prev.inventory[itemId] ?? 0) + 1,
          },
        }));
        showToast(
          itemId === 'battery_pack'
            ? `Куплено: ${meta.name} (Фонарик заряжен!)`
            : `Куплено: ${meta.name}`
        );
        return;
      }

      const bossMap: Partial<Record<RpgDialogueChoice['action'], RpgBossId>> = {
        boss_office_chief: 'office_chief',
        boss_overheated_server: 'overheated_server',
        boss_obermarkt_warden: 'obermarkt_warden',
        boss_sparring_drone: 'sparring_drone',
        boss_oretm_final: 'oretm_final',
        boss_zhenya: 'boss_zhenya',
      };
      const bossId = bossMap[choice.action];
      if (bossId) {
        if (
          bossId === 'oretm_final' &&
          !(saveRef.current.claimedEvents ?? []).includes('cutscene_oretm_boss')
        ) {
          setDialogue(null);
          freibergAudio.playSelect();
          setActiveCutscene({
            id: 'oretm_boss',
            beatIndex: 0,
            startBossAfter: 'oretm_final',
          });
          return;
        }
        startBossFight(bossId);
      }
    },
    [
      showToast,
      startBossFight,
      showDialogueUpdate,
      unlockEnding,
      triggerJumpscare,
      startMiniArcade,
      triggerSocialCreditPopup,
    ]
  );

  // Evaluate free-text or quick command input in NPC dialogue
  const submitNpcFreeText = useCallback(
    (overrideText?: string) => {
      const dlg = dialogueRef.current;
      if (!dlg) return;
      const query = (overrideText ?? npcInputText).trim();
      setNpcInputText('');
      const reply = evaluateNpcFreeText(
        dlg.interactableId ?? '',
        dlg.speaker,
        query,
        saveRef.current.discoveredLoreIds ?? []
      );
      if (reply.triggerDenisExe) {
        setDialogue(null);
        triggerJumpscare(
          'ТЫ ОСКОРБИЛ НАШИ СТРАНЫЫЫ!! ЗАПУСК «ДЕНИС.EXE»!',
          true
        );
        return;
      }
      if (reply.sfx === 'coin') freibergAudio.playCoin();
      else if (reply.sfx === 'gong') freibergAudio.playChineseGong();
      else if (reply.sfx === 'splash') freibergAudio.playWaterSplash();
      else if (reply.sfx === 'tv') freibergAudio.playTvStatic();
      else freibergAudio.playSelect();

      showDialogueUpdate(reply.lines, reply.mood, undefined, true);
    },
    [npcInputText, showDialogueUpdate, triggerJumpscare]
  );

  // Trigger interaction in overworld (custom interactables first, universal furniture/prop fallback second)
  const openNearbyInteraction = useCallback(() => {
    if (!nearbyInteractable) {
      if (!nearbyPropInspect) return;
      const spec = PROP_INSPECT_SPECS[nearbyPropInspect.tile];
      if (!spec) return;
      stopAllHeldDirs();
      setNpcInputText('');
      setRevealedChars(0);
      if (spec.sfx === 'honk') freibergAudio.playHonk();
      else if (spec.sfx === 'tv') freibergAudio.playTvStatic();
      else if (spec.sfx === 'splash') freibergAudio.playWaterSplash();
      else if (spec.sfx === 'coin') freibergAudio.playCoin();
      else freibergAudio.playSelect();
      setDialogue({
        interactableId: nearbyPropInspect.key,
        isNpc: false,
        speaker: spec.speaker,
        portrait: spec.portrait,
        mood: spec.mood,
        voicePitch: 365,
        lines: spec.lines,
        lineIndex: 0,
        choiceIndex: 0,
      });
      return;
    }
    stopAllHeldDirs();
    setNpcInputText('');
    setRevealedChars(0);
    if (nearbyInteractable.kind === 'bin' || nearbyInteractable.kind === 'horror_drawer') {
      freibergAudio.playTrashSearch();
    } else if (nearbyInteractable.sfx === 'honk') freibergAudio.playHonk();
    else if (nearbyInteractable.sfx === 'tv') freibergAudio.playTvStatic();
    else if (nearbyInteractable.sfx === 'gong') freibergAudio.playChineseGong();
    else if (nearbyInteractable.sfx === 'splash') freibergAudio.playWaterSplash();
    else freibergAudio.playSelect();

    const alreadyLooted = saveRef.current.openedLootIds.includes(
      nearbyInteractable.id
    );

    if (
      !alreadyLooted &&
      (nearbyInteractable.lootOnceCoins || nearbyInteractable.lootOnceItem)
    ) {
      freibergAudio.playRewardSfx();
      setSave((prev) => {
        const nextInv = { ...prev.inventory };
        if (nearbyInteractable.lootOnceItem) {
          const id = nearbyInteractable.lootOnceItem;
          nextInv[id] = (nextInv[id] ?? 0) + 1;
        }
        return {
          ...prev,
          coins: prev.coins + (nearbyInteractable.lootOnceCoins ?? 0),
          inventory: nextInv,
          openedLootIds: [...prev.openedLootIds, nearbyInteractable.id],
        };
      });
    }

    if (nearbyInteractable.kind === 'npc' || nearbyInteractable.kind === 'boss') {
      const npcId = nearbyInteractable.id;
      if (!(saveRef.current.metNpcIds ?? []).includes(npcId)) {
        setSave((prev) => ({
          ...prev,
          metNpcIds: Array.from(new Set([...(prev.metNpcIds ?? []), npcId])),
        }));
      }
    }

    // Record discovered lore notes across Freiberg locations
    if (nearbyInteractable.kind === 'lore_note') {
      const note =
        FREIBERG_LORE_NOTES.find((n) => n.mapId === saveRef.current.mapId) ??
        FREIBERG_LORE_NOTES.find((n) => n.id === nearbyInteractable.id);
      const loreId = note?.id ?? nearbyInteractable.id;
      const alreadyFoundLore = (saveRef.current.discoveredLoreIds ?? []).includes(
        loreId
      );
      if (!alreadyFoundLore) {
        freibergAudio.playRewardSfx();
        setSave((prev) => ({
          ...prev,
          discoveredLoreIds: Array.from(
            new Set([...(prev.discoveredLoreIds ?? []), loreId])
          ),
        }));
        showToast('Мрачная записка добавлена в Архив лора (/лор)!');
      }
    }

    const isLootedEmpty =
      alreadyLooted &&
      Boolean(nearbyInteractable.lootOnceCoins || nearbyInteractable.lootOnceItem);

    const lines = isLootedEmpty
      ? ['Здесь уже всё собрано!']
      : nearbyInteractable.lines;

    setDialogue({
      interactableId: nearbyInteractable.id,
      isNpc:
        nearbyInteractable.kind === 'npc' ||
        nearbyInteractable.kind === 'boss' ||
        nearbyInteractable.kind === 'lore_note' ||
        nearbyInteractable.kind === 'chinese_menu' ||
        nearbyInteractable.kind === 'pool_edge',
      speaker: nearbyInteractable.speaker,
      portrait: nearbyInteractable.portrait,
      mood: nearbyInteractable.mood ?? 'neutral',
      lineMoods: isLootedEmpty ? undefined : nearbyInteractable.lineMoods,
      voicePitch: nearbyInteractable.voicePitch,
      lines,
      lineIndex: 0,
      choices: nearbyInteractable.choices,
      choiceIndex: 0,
    });
  }, [nearbyInteractable, nearbyPropInspect, showToast]);

  const finishBossVictory = useCallback((bossId: RpgBossId, spared = false) => {
    const spec = RPG_BOSSES[bossId];
    setDenisExeQuestion(null);
    freibergAudio.playVictory();
    freibergAudio.playRewardSfx();

    const prevSave = saveRef.current;
    const prevLv = getLevelSpecForExp(prevSave.exp).level;
    const nextExp = prevSave.exp + spec.expReward;
    const nextLvSpec = getLevelSpecForExp(nextExp);

    if (nextLvSpec.level > prevLv) {
      window.setTimeout(() => freibergAudio.playLevelUp(), 320);
    }

    const willGrantFinal = Boolean(spec.isFinalBoss && !prevSave.finalRewardGranted);
    setSave((prev) => ({
      ...prev,
      exp: prev.exp + spec.expReward,
      hp:
        nextLvSpec.level > prevLv
          ? nextLvSpec.maxHp
          : Math.min(nextLvSpec.maxHp, prev.hp),
      coins: prev.coins + spec.coinsReward,
      tempAtkBuff: 0,
      defeatedBosses: prev.defeatedBosses.includes(bossId)
        ? prev.defeatedBosses
        : [...prev.defeatedBosses, bossId],
      unlockedEndings:
        bossId === 'boss_zhenya' &&
        !(prev.unlockedEndings ?? []).includes('ending_2_raid')
          ? [...(prev.unlockedEndings ?? []), 'ending_2_raid']
          : prev.unlockedEndings,
      finalRewardGranted: prev.finalRewardGranted || Boolean(spec.isFinalBoss),
    }));

    if (willGrantFinal) {
      finalCallbackRef.current();
    }
    if (bossId === 'denis_exe') {
      denisExeCallbackRef.current?.();
    }

    battleSimRef.current.projectiles = [];
    setBattle((prev) =>
      prev
        ? {
            ...prev,
            enemyHp: 0,
            phase: 'victory',
            message: `${spared ? 'Противник пощажён! ' : ''}${spec.victoryLine} (+${spec.expReward} EXP, +${spec.coinsReward} €)`,
          }
        : null
    );
  }, []);

  const beginEnemyWave = useCallback(
    (bossId: RpgBossId, nextEnemyHp: number, message: string, prevOretmPhase: 1 | 2 | 3) => {
      const spec = RPG_BOSSES[bossId];
      const nextPhase =
        bossId === 'oretm_final'
          ? getOretmPhaseForHp(nextEnemyHp, spec.maxHp)
          : 1;

      if (bossId === 'oretm_final' && nextPhase > prevOretmPhase) {
        freibergAudio.playPhaseShift();
      }

      battleSimRef.current.heartX = BATTLE_BOX.w / 2;
      battleSimRef.current.heartY = BATTLE_BOX.h / 2;
      battleSimRef.current.projectiles = [];
      battleSimRef.current.waveTotalMs = spec.waveDurationMs;
      battleSimRef.current.waveRemainingMs = spec.waveDurationMs;
      battleSimRef.current.spawnAccMs = 350;
      battleSimRef.current.specialAccMs = 0;
      battleSimRef.current.healAccMs = 0;
      battleSimRef.current.waveCount += 1;
      setDenisExeQuestion(null);

      const phaseBanner =
        bossId === 'oretm_final' && nextPhase > prevOretmPhase
          ? nextPhase === 2
            ? 'ФАЗА 2: ГЛИТЧИ И ПЕРЕКРЁСТНЫЕ ЛАЗЕРЫ ОРЕТМ!'
            : 'ФАЗА 3: АБСОЛЮТНЫЙ ШТОРМ ЯДРА ОРЕТМ! Собирай зелёные искры!'
          : message;

      setBattle((prev) =>
        prev
          ? {
              ...prev,
              enemyHp: nextEnemyHp,
              attackBarResolved: true,
              oretmPhase: nextPhase,
              phase: 'enemy_turn',
              message: phaseBanner,
            }
          : null
      );
    },
    []
  );

  // Answer a timed Denis.EXE horror interrogation question
  const handleDenisExeAnswer = useCallback(
    (optionIndex: number) => {
      const qState = denisExeQuestionRef.current;
      const b = battleRef.current;
      if (!qState || !b || b.bossId !== 'denis_exe') return;

      setDenisExeQuestion(null);
      const q = DENIS_EXE_QUESTIONS[qState.index % DENIS_EXE_QUESTIONS.length];
      const isWrong = optionIndex < 0 || q.wrongIndices.includes(optionIndex);

      if (isWrong) {
        triggerJumpscare(q.wrongScream, false);
        const nextHp = Math.max(0, saveRef.current.hp - 28);
        setSave((prev) => ({ ...prev, hp: Math.max(0, prev.hp - 28) }));
        if (nextHp <= 0) {
          battleSimRef.current.projectiles = [];
          setBattle((prev) =>
            prev
              ? {
                  ...prev,
                  phase: 'defeat',
                  message:
                    'Сердце разбито вопросами Денис.EXE! Решимость возвращает тебя на Чайковского 6.',
                }
              : null
          );
        } else {
          setBattle((prev) =>
            prev
              ? {
                  ...prev,
                  phase: 'menu',
                  message: `НЕ ПРАВИЛЬНО! ${q.wrongScream} (-28 HP тебе!) Выбери ход!`,
                }
              : null
          );
        }
        return;
      }

      freibergAudio.playAttack();
      setHitFlash(true);
      setBattleShakeActive(true);
      window.setTimeout(() => {
        freibergAudio.playHit();
        setHitFlash(false);
        setBattleShakeActive(false);
      }, 180);

      const nextEnemyHp = Math.max(0, b.enemyHp - 75);
      if (nextEnemyHp <= 0) {
        setBattle((prev) =>
          prev ? { ...prev, enemyHp: 0 } : null
        );
        window.setTimeout(() => {
          finishBossVictory('denis_exe', false);
        }, 260);
        return;
      }

      setBattle((prev) =>
        prev
          ? {
              ...prev,
              phase: 'menu',
              enemyHp: nextEnemyHp,
              message: 'ВЕРНО! Денис.EXE отшатнулся от фактов (-75 HP)! Выбери действие!',
            }
          : null
      );
    },
    [finishBossVictory, triggerJumpscare]
  );

  // Resolve Player Attack Bar
  const resolvePlayerAttack = useCallback(() => {
    const b = battleRef.current;
    if (!b || b.phase !== 'attack_bar' || b.attackBarResolved) return;

    // Boss Zhenya cannot be damaged by solo FIGHT attacks — requires squad summons via ACT
    if (b.bossId === 'boss_zhenya') {
      freibergAudio.playCancel();
      beginEnemyWave(
        'boss_zhenya',
        b.enemyHp,
        'Одиночный удар Армина отскакивает (0 урона)! Открой [ACT] и призови Дениса, Тимофея и Артёма!',
        b.oretmPhase
      );
      return;
    }

    const pos = battleSimRef.current.attackBarPos;
    const distFromCenter = Math.abs(50 - pos);
    const accuracy = Math.max(0.45, 1.45 - distFromCenter / 38);
    const heroAtk =
      getLevelSpecForExp(saveRef.current.exp).atk +
      (saveRef.current.atkBonus ?? 0) +
      (saveRef.current.tempAtkBuff ?? 0);
    const dmg = Math.max(8, Math.round(heroAtk * accuracy));

    freibergAudio.playAttack();
    setHitFlash(true);
    setBattleShakeActive(true);
    window.setTimeout(() => {
      freibergAudio.playHit();
      setHitFlash(false);
      setBattleShakeActive(false);
    }, 180);

    const nextHp = Math.max(0, b.enemyHp - dmg);
    if (nextHp <= 0) {
      setBattle((prev) =>
        prev ? { ...prev, enemyHp: 0, attackBarResolved: true } : null
      );
      window.setTimeout(() => {
        finishBossVictory(b.bossId, false);
      }, 280);
      return;
    }

    beginEnemyWave(
      b.bossId,
      nextHp,
      `Удар на ${dmg} урона! Уклоняйся красным сердцем (${Math.round(RPG_BOSSES[b.bossId].waveDurationMs / 1000)}с)!`,
      b.oretmPhase
    );
  }, [beginEnemyWave, finishBossVictory]);

  // Unified 60 FPS Boss Battle Canvas & Bullet-Hell Engine
  useEffect(() => {
    if (!open || !battle) return;

    let rafId = 0;
    let lastTs = performance.now();
    let endedWave = false;

    const spawnProj = (partial: Omit<BattleProjectile, 'id' | 'ageMs'>) => {
      const sim = battleSimRef.current;
      sim.projectiles.push({
        ...partial,
        id: sim.nextProjId++,
        ageMs: 0,
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      const dtMs = dt * 1000;
      lastTs = now;

      const b = battleRef.current;
      if (!b) return;
      const sim = battleSimRef.current;
      const bossSpec = RPG_BOSSES[b.bossId];

      if (b.phase === 'attack_bar' && !b.attackBarResolved) {
        sim.attackBarPos += dt * 96;
        if (sim.attackBarPos >= 100) {
          sim.attackBarPos = 98;
          resolvePlayerAttack();
        }
      }

      if (b.phase === 'enemy_turn' && !endedWave) {
        sim.waveRemainingMs = Math.max(0, sim.waveRemainingMs - dtMs);

        // Move Soul Heart smoothly inside BATTLE_BOX (Shift or toggle activates Focus slow-step)
        let mx = 0;
        let my = 0;
        if (heldDirsRef.current.left) mx -= 1;
        if (heldDirsRef.current.right) mx += 1;
        if (heldDirsRef.current.up) my -= 1;
        if (heldDirsRef.current.down) my += 1;
        if (joystickVecRef.current.active) {
          mx += joystickVecRef.current.x;
          my += joystickVecRef.current.y;
        }
        const mLen = Math.hypot(mx, my);
        if (mLen > 1) {
          mx /= mLen;
          my /= mLen;
        }
        const focusActive = shiftHeldRef.current || saveRef.current.autoSprint;
        const heartSpd = focusActive ? HEART_FOCUS_SPEED : HEART_SPEED;
        sim.heartX = Math.max(
          10,
          Math.min(BATTLE_BOX.w - 10, sim.heartX + mx * heartSpd * dt)
        );
        sim.heartY = Math.max(
          10,
          Math.min(BATTLE_BOX.h - 10, sim.heartY + my * heartSpd * dt)
        );

        // Spawn boss-unique projectile patterns
        sim.spawnAccMs += dtMs;
        sim.specialAccMs += dtMs;
        sim.healAccMs += dtMs;

        if (b.bossId === 'office_chief') {
          if (sim.spawnAccMs >= 460) {
            sim.spawnAccMs = 0;
            const fromLeft = sim.nextProjId % 2 === 0;
            const py = 14 + Math.random() * (BATTLE_BOX.h - 28);
            spawnProj({
              kind: 'report',
              x: fromLeft ? -10 : BATTLE_BOX.w + 10,
              y: py,
              vx: fromLeft ? 74 : -74,
              vy: (Math.random() - 0.5) * 28,
              w: 14,
              h: 18,
              r: 7,
              ttlMs: 5000,
            });
          }
          if (sim.specialAccMs >= 1050) {
            sim.specialAccMs = 0;
            const isStamp = sim.nextProjId % 3 === 0;
            if (isStamp) {
              freibergAudio.playStamp();
              spawnProj({
                kind: 'stamp',
                x: Math.max(20, Math.min(BATTLE_BOX.w - 20, sim.heartX + (Math.random() - 0.5) * 32)),
                y: -12,
                vx: 0,
                vy: 112,
                w: 22,
                h: 14,
                r: 9,
                ttlMs: 3200,
              });
            } else {
              const sx = Math.random() > 0.5 ? -8 : BATTLE_BOX.w + 8;
              const sy = 16 + Math.random() * 40;
              const ang = Math.atan2(sim.heartY - sy, sim.heartX - sx);
              spawnProj({
                kind: 'stapler',
                x: sx,
                y: sy,
                vx: Math.cos(ang) * 116,
                vy: Math.sin(ang) * 116,
                w: 16,
                h: 8,
                r: 6,
                ttlMs: 3800,
              });
            }
          }
        } else if (b.bossId === 'overheated_server') {
          if (sim.spawnAccMs >= 430) {
            sim.spawnAccMs = 0;
            const isPacket = sim.nextProjId % 2 === 0;
            if (isPacket) {
              spawnProj({
                kind: 'packet',
                x: 16 + Math.random() * (BATTLE_BOX.w - 32),
                y: -10,
                vx: (Math.random() - 0.5) * 30,
                vy: 84,
                w: 14,
                h: 14,
                r: 7,
                ttlMs: 3500,
              });
            } else {
              const left = Math.random() > 0.5;
              spawnProj({
                kind: 'spark',
                x: left ? -8 : BATTLE_BOX.w + 8,
                y: 20 + Math.random() * (BATTLE_BOX.h - 40),
                vx: left ? 95 : -95,
                vy: (Math.random() > 0.5 ? 1 : -1) * 58,
                w: 10,
                h: 10,
                r: 5,
                ttlMs: 4200,
              });
            }
          }
          if (sim.specialAccMs >= 1650) {
            sim.specialAccMs = 0;
            freibergAudio.playLaserCharge();
            const horizontal = sim.nextProjId % 2 === 0;
            spawnProj({
              kind: 'laser_warn',
              x: horizontal ? BATTLE_BOX.w / 2 : 24 + Math.random() * (BATTLE_BOX.w - 48),
              y: horizontal ? 20 + Math.random() * (BATTLE_BOX.h - 40) : BATTLE_BOX.h / 2,
              vx: 0,
              vy: 0,
              w: horizontal ? BATTLE_BOX.w : 12,
              h: horizontal ? 12 : BATTLE_BOX.h,
              r: 6,
              ttlMs: 1180,
              horizontal,
              fired: false,
            });
          }
        } else if (b.bossId === 'obermarkt_warden') {
          if (sim.spawnAccMs >= 410) {
            sim.spawnAccMs = 0;
            const px = 20 + Math.random() * (BATTLE_BOX.w - 40);
            const ang = Math.atan2(sim.heartY - 0, sim.heartX - px) + (Math.random() - 0.5) * 0.4;
            spawnProj({
              kind: 'ticket',
              x: px,
              y: -10,
              vx: Math.cos(ang) * 88,
              vy: Math.sin(ang) * 88,
              w: 16,
              h: 10,
              r: 6,
              ttlMs: 4200,
            });
          }
          if (sim.specialAccMs >= 2100) {
            sim.specialAccMs = 0;
            freibergAudio.playTramBell();
            const laneY = 24 + Math.floor(Math.random() * 4) * 24;
            spawnProj({
              kind: 'rail_warn',
              x: BATTLE_BOX.w / 2,
              y: laneY,
              vx: 0,
              vy: 0,
              w: BATTLE_BOX.w,
              h: 18,
              r: 9,
              ttlMs: 1450,
              horizontal: true,
              fired: false,
            });
          }
        } else if (b.bossId === 'oretm_final') {
          const pwr = b.oretmPhase;
          const spawnStep = pwr === 3 ? 280 : pwr === 2 ? 340 : 410;
          if (sim.spawnAccMs >= spawnStep) {
            sim.spawnAccMs = 0;
            const mode = sim.nextProjId % 3;
            if (mode === 0) {
              const fromLeft = sim.nextProjId % 2 === 0;
              spawnProj({
                kind: 'neon_wave',
                x: fromLeft ? -12 : BATTLE_BOX.w + 12,
                y: 18 + Math.random() * (BATTLE_BOX.h - 36),
                vx: fromLeft ? 88 + pwr * 14 : -(88 + pwr * 14),
                vy: 0,
                w: 18,
                h: 8,
                r: 6,
                phase: Math.random() * Math.PI * 2,
                ttlMs: 4500,
              });
            } else {
              const edge = sim.nextProjId % 4;
              const sx =
                edge === 0 ? 18 + Math.random() * (BATTLE_BOX.w - 36) : edge === 1 ? BATTLE_BOX.w + 8 : edge === 2 ? 18 + Math.random() * (BATTLE_BOX.w - 36) : -8;
              const sy =
                edge === 0 ? -8 : edge === 1 ? 16 + Math.random() * (BATTLE_BOX.h - 32) : edge === 2 ? BATTLE_BOX.h + 8 : 16 + Math.random() * (BATTLE_BOX.h - 32);
              const ang = Math.atan2(sim.heartY - sy, sim.heartX - sx) + (Math.random() - 0.5) * 0.35;
              const spd = 76 + pwr * 14;
              spawnProj({
                kind: 'neon_orb',
                x: sx,
                y: sy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                w: 10,
                h: 10,
                r: 5,
                ttlMs: 4800,
              });
            }
          }
          if (pwr >= 2 && sim.specialAccMs >= (pwr === 3 ? 1350 : 1850)) {
            sim.specialAccMs = 0;
            freibergAudio.playGlitch();
            freibergAudio.playLaserCharge();
            const horizontal = sim.nextProjId % 2 === 0;
            spawnProj({
              kind: 'laser_warn',
              x: horizontal ? BATTLE_BOX.w / 2 : 24 + Math.random() * (BATTLE_BOX.w - 48),
              y: horizontal ? 20 + Math.random() * (BATTLE_BOX.h - 40) : BATTLE_BOX.h / 2,
              vx: 0,
              vy: 0,
              w: horizontal ? BATTLE_BOX.w : 12,
              h: horizontal ? 12 : BATTLE_BOX.h,
              r: 6,
              ttlMs: 1120,
              horizontal,
              fired: false,
            });
          }
          if (pwr >= 2 && sim.healAccMs >= 4600) {
            sim.healAccMs = 0;
            spawnProj({
              kind: 'heal_spark',
              x: 24 + Math.random() * (BATTLE_BOX.w - 48),
              y: -8,
              vx: (Math.random() - 0.5) * 24,
              vy: 48,
              w: 10,
              h: 10,
              r: 6,
              ttlMs: 4200,
            });
          }
        } else if (b.bossId === 'boss_zhenya') {
          if (sim.spawnAccMs >= 370) {
            sim.spawnAccMs = 0;
            const fromLeft = sim.nextProjId % 2 === 0;
            const py = 16 + Math.random() * (BATTLE_BOX.h - 32);
            spawnProj({
              kind: 'sock',
              x: fromLeft ? -10 : BATTLE_BOX.w + 10,
              y: py,
              vx: fromLeft ? 88 : -88,
              vy: (Math.random() - 0.5) * 34,
              w: 14,
              h: 14,
              r: 7,
              ttlMs: 4400,
            });
          }
          if (sim.specialAccMs >= 1380) {
            sim.specialAccMs = 0;
            freibergAudio.playSkateOllie();
            const sx = 24 + Math.random() * (BATTLE_BOX.w - 48);
            const ang = Math.atan2(sim.heartY - 0, sim.heartX - sx);
            spawnProj({
              kind: 'skateboard',
              x: sx,
              y: -12,
              vx: Math.cos(ang) * 108,
              vy: Math.sin(ang) * 108,
              w: 22,
              h: 10,
              r: 8,
              ttlMs: 3600,
            });
          }
          if (sim.healAccMs >= 5200) {
            sim.healAccMs = 0;
            spawnProj({
              kind: 'heal_spark',
              x: 28 + Math.random() * (BATTLE_BOX.w - 56),
              y: -8,
              vx: (Math.random() - 0.5) * 22,
              vy: 50,
              w: 10,
              h: 10,
              r: 6,
              ttlMs: 4000,
            });
          }
        } else if (b.bossId === 'denis_exe') {
          if (sim.spawnAccMs >= 340) {
            sim.spawnAccMs = 0;
            const fromLeft = sim.nextProjId % 2 === 0;
            const sy = 14 + Math.random() * (BATTLE_BOX.h - 28);
            const sx = fromLeft ? -10 : BATTLE_BOX.w + 10;
            const ang = Math.atan2(sim.heartY - sy, sim.heartX - sx) + (Math.random() - 0.5) * 0.35;
            const spd = 92;
            spawnProj({
              kind: sim.nextProjId % 3 === 0 ? 'horror_glitch' : 'horror_crescent',
              x: sx,
              y: sy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              w: 16,
              h: 16,
              r: 7,
              ttlMs: 4500,
            });
          }
          if (sim.specialAccMs >= 1650) {
            sim.specialAccMs = 0;
            freibergAudio.playGlitch();
            freibergAudio.playLaserCharge();
            const horizontal = sim.nextProjId % 2 === 0;
            spawnProj({
              kind: 'laser_warn',
              x: horizontal ? BATTLE_BOX.w / 2 : 24 + Math.random() * (BATTLE_BOX.w - 48),
              y: horizontal ? 20 + Math.random() * (BATTLE_BOX.h - 40) : BATTLE_BOX.h / 2,
              vx: 0,
              vy: 0,
              w: horizontal ? BATTLE_BOX.w : 12,
              h: horizontal ? 12 : BATTLE_BOX.h,
              r: 6,
              ttlMs: 1120,
              horizontal,
              fired: false,
            });
          }
          if (sim.healAccMs >= 5000) {
            sim.healAccMs = 0;
            spawnProj({
              kind: 'heal_spark',
              x: 28 + Math.random() * (BATTLE_BOX.w - 56),
              y: -8,
              vx: (Math.random() - 0.5) * 20,
              vy: 48,
              w: 10,
              h: 10,
              r: 6,
              ttlMs: 4000,
            });
          }
        } else {
          // Sparring drone
          if (sim.spawnAccMs >= 520) {
            sim.spawnAccMs = 0;
            const left = sim.nextProjId % 2 === 0;
            spawnProj({
              kind: 'packet',
              x: left ? -8 : BATTLE_BOX.w + 8,
              y: 16 + Math.random() * (BATTLE_BOX.h - 32),
              vx: left ? 74 : -74,
              vy: (Math.random() - 0.5) * 24,
              w: 12,
              h: 12,
              r: 6,
              ttlMs: 4500,
            });
          }
        }

        // Advance projectiles & handle delayed transforms (warnings -> lasers/trams)
        const nextProjectiles: BattleProjectile[] = [];
        for (const p of sim.projectiles) {
          p.ageMs += dtMs;
          if (p.ageMs >= p.ttlMs) continue;

          if (p.kind === 'laser_warn' && p.ageMs >= 680 && !p.fired) {
            p.fired = true;
            freibergAudio.playLaserFire();
            nextProjectiles.push({
              ...p,
              kind: 'laser_beam',
              ageMs: 0,
              ttlMs: 440,
            });
            continue;
          }

          if (p.kind === 'rail_warn' && p.ageMs >= 740 && !p.fired) {
            p.fired = true;
            const fromLeft = p.id % 2 === 0;
            nextProjectiles.push({
              id: sim.nextProjId++,
              kind: 'tram',
              x: fromLeft ? -26 : BATTLE_BOX.w + 26,
              y: p.y,
              vx: fromLeft ? 225 : -225,
              vy: 0,
              w: 48,
              h: 18,
              r: 9,
              ageMs: 0,
              ttlMs: 2200,
            });
            continue;
          }

          p.x += p.vx * dt;
          p.y += p.vy * dt;

          if (p.kind === 'neon_wave') {
            p.y += Math.sin(p.ageMs / 160 + (p.phase ?? 0)) * 75 * dt;
          }
          if (p.kind === 'spark') {
            if (p.y < 8 || p.y > BATTLE_BOX.h - 8) p.vy = -p.vy;
          }

          nextProjectiles.push(p);
        }
        sim.projectiles = nextProjectiles;

        // Collision & Heal Spark Pickup check
        let tookHit = false;
        const remainingAfterPickups: BattleProjectile[] = [];
        for (const p of sim.projectiles) {
          if (p.kind === 'laser_warn' || p.kind === 'rail_warn') {
            remainingAfterPickups.push(p);
            continue;
          }

          let collides = false;
          if (p.kind === 'laser_beam') {
            if (p.horizontal) {
              collides = Math.abs(sim.heartY - p.y) <= 8;
            } else {
              collides = Math.abs(sim.heartX - p.x) <= 8;
            }
          } else if (p.kind === 'tram') {
            collides =
              Math.abs(sim.heartX - p.x) <= 25 && Math.abs(sim.heartY - p.y) <= 10;
          } else {
            const dx = sim.heartX - p.x;
            const dy = sim.heartY - p.y;
            collides = dx * dx + dy * dy <= (p.r + 4.5) * (p.r + 4.5);
          }

          if (p.kind === 'heal_spark' && collides) {
            freibergAudio.playHeal();
            const maxHp = getLevelSpecForExp(saveRef.current.exp).maxHp;
            setSave((prev) => ({
              ...prev,
              hp: Math.min(maxHp, prev.hp + 5),
            }));
            continue;
          }

          if (collides && now > sim.invulnUntil) {
            tookHit = true;
          }
          remainingAfterPickups.push(p);
        }
        sim.projectiles = remainingAfterPickups;

        if (tookHit) {
          sim.invulnUntil = now + 620;
          freibergAudio.playHurt();
          setBattleShakeActive(true);
          window.setTimeout(() => setBattleShakeActive(false), 200);
          const currentDef = getLevelSpecForExp(saveRef.current.exp).def;
          const dmg = Math.max(
            2,
            bossSpec.atk - Math.floor(currentDef / 2) - (b.actRespectBonus ?? 0)
          );
          const nextHp = Math.max(0, saveRef.current.hp - dmg);
          setSave((prev) => ({ ...prev, hp: Math.max(0, prev.hp - dmg) }));

          if (nextHp <= 0) {
            endedWave = true;
            sim.projectiles = [];
            setDenisExeQuestion(null);
            setBattle((prev) =>
              prev
                ? {
                    ...prev,
                    phase: 'defeat',
                    message: 'HP на нуле! Решимость возвращает тебя на Чайковского 6.',
                  }
                : null
            );
            return;
          }
        }

        if (sim.waveRemainingMs <= 0) {
          endedWave = true;
          sim.projectiles = [];
          if (b.bossId === 'denis_exe') {
            const qIdx = (sim.waveCount - 1) % DENIS_EXE_QUESTIONS.length;
            setDenisExeQuestion({ index: qIdx, remainingMs: 11000, totalMs: 11000 });
            setBattle((prev) =>
              prev && prev.phase === 'enemy_turn'
                ? {
                    ...prev,
                    phase: 'denis_question',
                    actRespectBonus: 0,
                    message: 'ДЕНИС.EXE ОСТАНОВИЛ ВОЛНУ: ОТВЕЧАЙ НА ВОПРОС!',
                  }
                : prev
            );
          } else {
            setDenisExeQuestion(null);
            setBattle((prev) =>
              prev && prev.phase === 'enemy_turn'
                ? {
                    ...prev,
                    phase: 'menu',
                    actRespectBonus: 0,
                    message: `${bossSpec.name} переводит дух. Выбери действие!`,
                  }
                : prev
            );
          }
        }
      }

      // Render battle canvas
      const canvas = battleCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawBossBattleScene(
            ctx,
            {
              bossId: b.bossId,
              enemyHp: b.enemyHp,
              enemyMaxHp: b.enemyMaxHp,
              phase: b.phase,
              hitFlash: hitFlashRef.current,
              oretmPhase: b.oretmPhase,
              heartX: sim.heartX,
              heartY: sim.heartY,
              invulnerable: now < sim.invulnUntil,
              projectiles: sim.projectiles,
              attackBarPos: sim.attackBarPos,
              waveRemainingMs: sim.waveRemainingMs,
              waveTotalMs: sim.waveTotalMs,
              denisExeScreaming: now < denisExeScreamingUntilRef.current,
            },
            now
          );
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      endedWave = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [open, battle?.bossId, battle?.phase, resolvePlayerAttack]);

  // Timed question countdown during Denis.EXE interrogation turn
  useEffect(() => {
    if (
      !open ||
      battle?.bossId !== 'denis_exe' ||
      battle.phase !== 'denis_question' ||
      !denisExeQuestion ||
      jumpscareState?.active
    ) {
      return;
    }
    const id = window.setInterval(() => {
      const cur = denisExeQuestionRef.current;
      if (!cur) return;
      if (cur.remainingMs <= 100) {
        handleDenisExeAnswer(-1);
        return;
      }
      setDenisExeQuestion((prev) =>
        prev
          ? { ...prev, remainingMs: Math.max(0, prev.remainingMs - 100) }
          : null
      );
    }, 100);
    return () => window.clearInterval(id);
  }, [
    open,
    battle?.bossId,
    battle?.phase,
    denisExeQuestion !== null,
    jumpscareState?.active,
    handleDenisExeAnswer,
  ]);

  const inventoryItemsList = useMemo(() => {
    return (Object.keys(RPG_ITEMS) as RpgItemId[])
      .map((id) => ({
        meta: RPG_ITEMS[id],
        count: save.inventory[id] ?? 0,
      }))
      .filter((row) => row.count > 0);
  }, [save.inventory]);

  const useHealingItem = useCallback(
    (itemId: RpgItemId, inBattle: boolean) => {
      const count = saveRef.current.inventory[itemId] ?? 0;
      if (count <= 0) return;
      const meta = RPG_ITEMS[itemId];
      freibergAudio.playHeal();
      const maxHp = getLevelSpecForExp(saveRef.current.exp).maxHp;
      const buffAtk = meta.buffAtk ?? 0;
      setSave((prev) => ({
        ...prev,
        hp: meta.fullHeal ? maxHp : Math.min(maxHp, prev.hp + meta.healHp),
        tempAtkBuff:
          buffAtk > 0
            ? Math.min(18, (prev.tempAtkBuff ?? 0) + buffAtk)
            : prev.tempAtkBuff ?? 0,
        inventory: {
          ...prev.inventory,
          [itemId]: Math.max(0, (prev.inventory[itemId] ?? 1) - 1),
        },
      }));
      const effectText = `${meta.fullHeal ? '100% HP' : `+${meta.healHp} HP`}${
        buffAtk > 0 ? `, +${buffAtk} ATK` : ''
      }`;
      if (inBattle && battleRef.current) {
        const b = battleRef.current;
        beginEnemyWave(
          b.bossId,
          b.enemyHp,
          `Съедено: ${meta.name} (${effectText}). Уклоняйся!`,
          b.oretmPhase
        );
      } else {
        showToast(`${meta.name}: ${effectText}`);
      }
    },
    [beginEnemyWave, showToast]
  );

  const launchFromTitleMenu = useCallback((startFresh: boolean) => {
    freibergAudio.playSelect();
    stopAllHeldDirs();
    setConfirmResetMenu(false);
    setRpgScreenPhase('loading');
    if (rpgLoadingTimerRef.current !== null) {
      window.clearTimeout(rpgLoadingTimerRef.current);
    }
    rpgLoadingTimerRef.current = window.setTimeout(() => {
      rpgLoadingTimerRef.current = null;
      if (startFresh) {
        const fresh = createInitialRpgSave();
        completedQuestsSeedRef.current = new Set();
        heroPosRef.current = {
          x: fresh.x,
          y: fresh.y,
          facing: fresh.facing,
          walkPhase: 0,
          isMoving: false,
        };
        drivingStateRef.current.active = false;
        drivingStateRef.current.polizeiActive = false;
        setIsDrivingUi(false);
        setPolizeiActiveUi(false);
        setZoneCoords({ x: fresh.x, y: fresh.y });
        setSave(fresh);
        setDialogue(null);
        setBagOpen(false);
        setStatsOpen(false);
        setQuestLogOpen(false);
        setRpgScreenPhase('playing');
        setActiveCutscene({ id: 'intro', beatIndex: 0 });
        return;
      }
      const needsIntro = !(saveRef.current.claimedEvents ?? []).includes('cutscene_intro');
      setRpgScreenPhase('playing');
      if (needsIntro) {
        setActiveCutscene({ id: 'intro', beatIndex: 0 });
      }
    }, 420);
  }, [stopAllHeldDirs]);

  // Confirm Button (X / Enter / Space / Z)
  const handlePressConfirm = useCallback(() => {
    if (rpgScreenPhase === 'loading') return;
    if (rpgScreenPhase === 'menu') {
      launchFromTitleMenu(false);
      return;
    }

    if (activeCutscene) {
      const scene = RPG_CUTSCENES[activeCutscene.id];
      const beat = scene?.beats[activeCutscene.beatIndex];
      const text = beat?.text ?? '';
      if (cutsceneChars < text.length) {
        setCutsceneChars(text.length);
        return;
      }
      if (scene && activeCutscene.beatIndex < scene.beats.length - 1) {
        freibergAudio.playSelect();
        setActiveCutscene((prev) =>
          prev ? { ...prev, beatIndex: prev.beatIndex + 1 } : null
        );
        return;
      }
      freibergAudio.playSelect();
      finishCutscene(activeCutscene);
      return;
    }

    if (miniArcadeOpen) {
      if (miniArcadeOver) {
        startMiniArcade();
      }
      return;
    }
    if (cctvOpen) {
      freibergAudio.playCameraSwitch();
      setCctvPingPulse(1);
      showToast('Аудио-приманка активирована!');
      return;
    }
    if (worldMapOpen) {
      freibergAudio.playCancel();
      setWorldMapOpen(false);
      return;
    }
    if (questLogOpen) {
      freibergAudio.playCancel();
      setQuestLogOpen(false);
      return;
    }
    if (statsOpen) {
      freibergAudio.playCancel();
      setStatsOpen(false);
      return;
    }
    if (bagOpen) {
      if (inventoryItemsList.length > 0) {
        useHealingItem(inventoryItemsList[0].meta.id, false);
      } else {
        setBagOpen(false);
      }
      return;
    }

    if (battleRef.current) {
      const b = battleRef.current;
      const spec = RPG_BOSSES[b.bossId];
      if (b.phase === 'attack_bar') {
        resolvePlayerAttack();
        return;
      }
      if (b.phase === 'victory') {
        freibergAudio.playSelect();
        const wonId = b.bossId;
        setBattle(null);
        if (wonId === 'boss_zhenya') {
          setActiveCutscene({ id: 'ending_2_raid', beatIndex: 0 });
        }
        return;
      }
      if (b.phase === 'defeat') {
        freibergAudio.playHeal();
        const maxHp = getLevelSpecForExp(saveRef.current.exp).maxHp;
        setSave((prev) => ({ ...prev, hp: maxHp, tempAtkBuff: 0 }));
        setBattle(null);
        return;
      }
      if (b.phase === 'menu') {
        freibergAudio.playSelect();
        if (b.menuIndex === 0) {
          battleSimRef.current.attackBarPos = 0;
          setBattle((prev) =>
            prev
              ? {
                  ...prev,
                  phase: 'attack_bar',
                  attackBarPos: 0,
                  attackBarResolved: false,
                  message: 'Нажми [X] точно в центре зелёно-золотой зоны!',
                }
              : null
          );
        } else if (b.menuIndex === 1) {
          setBattle((prev) =>
            prev ? { ...prev, phase: 'act', subIndex: 0 } : null
          );
        } else if (b.menuIndex === 2) {
          setBattle((prev) =>
            prev ? { ...prev, phase: 'item', subIndex: 0 } : null
          );
        } else if (b.menuIndex === 3) {
          if (spec.canMercy && (b.actPoints >= 2 || b.enemyHp <= Math.ceil(b.enemyMaxHp * 0.25))) {
            finishBossVictory(b.bossId, true);
          } else if (
            spec.isFinalBoss ||
            b.bossId === 'boss_zhenya' ||
            b.bossId === 'denis_exe'
          ) {
            setBattle((prev) =>
              prev
                ? {
                    ...prev,
                    message:
                      b.bossId === 'denis_exe'
                        ? 'Денис.EXE не знает пощады! Отвечай на его вопросы или бей FIGHT!'
                        : b.bossId === 'boss_zhenya'
                        ? 'Женя смеётся над пощадой! Открой [ACT] и призови Дениса, Тимофея и Артёма!'
                        : 'ОРЕТМ ИИ не принимает пощаду! Выдержи все 3 фазы!',
                  }
                : null
            );
          } else {
            freibergAudio.playCancel();
            setSave((prev) => ({ ...prev, tempAtkBuff: 0 }));
            setBattle(null);
            showToast('Ты отступил из боя.');
          }
        }
        return;
      }
      if (b.phase === 'act') {
        freibergAudio.playSelect();
        if (b.bossId === 'boss_zhenya') {
          const summons = b.zhenyaSummons ?? {
            denis: false,
            timofey: false,
            artem: false,
          };

          if (b.subIndex === 3) {
            const missing: string[] = [];
            if (!summons.denis) missing.push('Дениса');
            if (!summons.timofey) missing.push('Тимофея');
            if (!summons.artem) missing.push('Артёма');
            if (missing.length > 0) {
              freibergAudio.playCancel();
              showToast(`Сначала призови: ${missing.join(', ')}!`);
              setBattle((prev) =>
                prev
                  ? {
                      ...prev,
                      message: `Для Комбо Отряда сначала призови через [ACT]: ${missing.join(', ')}!`,
                    }
                  : null
              );
              return;
            }
            freibergAudio.playAttack();
            setHitFlash(true);
            window.setTimeout(() => setHitFlash(false), 180);
            setBattle((prev) =>
              prev
                ? {
                    ...prev,
                    actPoints: prev.actPoints + 1,
                    actRespectBonus: 4,
                  }
                : null
            );
            finishBossVictory('boss_zhenya', false);
            return;
          }

          let dmg = 120;
          let msg = '';
          let respect = 3;
          const nextSummons = { ...summons };

          if (b.subIndex === 0) {
            nextSummons.denis = true;
            dmg = 120;
            respect = 3;
            msg =
              'Денис выбежал с Атласом 10 стран и разложил Женю по фактам геополитики! (-120 HP Жене)';
          } else if (b.subIndex === 1) {
            nextSummons.timofey = true;
            dmg = 120;
            respect = 3;
            const maxHp = getLevelSpecForExp(saveRef.current.exp).maxHp;
            freibergAudio.playHeal();
            setSave((prev) => ({ ...prev, hp: Math.min(maxHp, prev.hp + 12) }));
            msg =
              'Тимофей в оливковом худи отвлёк Женю байкой про Каказявру! (-120 HP Жене, +12 HP Армину)';
          } else {
            nextSummons.artem = true;
            dmg = 120;
            respect = 4;
            msg =
              'Артём развернул щит сигнала OneShot/VotV и пробил защиту 4-го этажа! (-120 HP Жене и щит отряда)';
          }

          const allThreeReady =
            nextSummons.denis && nextSummons.timofey && nextSummons.artem;
          const nextHp = Math.max(1, b.enemyHp - dmg);
          const readySuffix = allThreeReady
            ? ' ВСЕ ТРОЕ В СБОРЕ — после волны жми [ACT -> Комбо Отряда]!'
            : '';

          setBattle((prev) =>
            prev
              ? {
                  ...prev,
                  actPoints: prev.actPoints + 1,
                  actRespectBonus: respect,
                  zhenyaSummons: nextSummons,
                }
              : null
          );
          beginEnemyWave('boss_zhenya', nextHp, `${msg}${readySuffix}`, b.oretmPhase);
          return;
        }
        if (b.subIndex === 0) {
          beginEnemyWave(
            b.bossId,
            b.enemyHp,
            `Анализ: ${spec.name} · ATK ${spec.atk} · ${spec.bulletFlavor}`,
            b.oretmPhase
          );
        } else if (b.subIndex === 1) {
          setBattle((prev) => (prev ? { ...prev, actPoints: prev.actPoints + 1 } : null));
          beginEnemyWave(b.bossId, b.enemyHp, spec.actJoke, b.oretmPhase);
        } else {
          setBattle((prev) =>
            prev
              ? { ...prev, actPoints: prev.actPoints + 1, actRespectBonus: 2 }
              : null
          );
          beginEnemyWave(b.bossId, b.enemyHp, spec.actRespect, b.oretmPhase);
        }
        return;
      }
      if (b.phase === 'item') {
        const chosen = inventoryItemsList[b.subIndex];
        if (chosen) {
          useHealingItem(chosen.meta.id, true);
        } else {
          freibergAudio.playCancel();
          setBattle((prev) => (prev ? { ...prev, phase: 'menu' } : null));
        }
        return;
      }
      return;
    }

    if (dialogue) {
      const currentLine = dialogue.lines[dialogue.lineIndex] ?? '';
      if (revealedChars < currentLine.length) {
        setRevealedChars(currentLine.length);
        return;
      }
      if (dialogue.lineIndex < dialogue.lines.length - 1) {
        freibergAudio.playSelect();
        setDialogue((prev) =>
          prev ? { ...prev, lineIndex: prev.lineIndex + 1 } : null
        );
        return;
      }
      if (dialogue.choices && dialogue.choices.length > 0) {
        const chosen = dialogue.choices[dialogue.choiceIndex];
        if (chosen) {
          executeDialogueChoice(chosen);
        }
        return;
      }
      freibergAudio.playCancel();
      setDialogue(null);
      return;
    }

    if (!dialogue && isHidingInClosetRef.current) {
      freibergAudio.playClosetToggle(false);
      setIsHidingInCloset(false);
      showToast('Ты вышел из шкафа!');
      return;
    }

    openNearbyInteraction();
  }, [
    rpgScreenPhase,
    launchFromTitleMenu,
    activeCutscene,
    cutsceneChars,
    finishCutscene,
    miniArcadeOpen,
    miniArcadeOver,
    startMiniArcade,
    cctvOpen,
    worldMapOpen,
    questLogOpen,
    statsOpen,
    bagOpen,
    inventoryItemsList,
    useHealingItem,
    resolvePlayerAttack,
    finishBossVictory,
    beginEnemyWave,
    showToast,
    dialogue,
    revealedChars,
    executeDialogueChoice,
    openNearbyInteraction,
  ]);

  const handlePressCancel = useCallback(() => {
    if (rpgScreenPhase === 'loading') return;
    if (rpgScreenPhase === 'menu') {
      freibergAudio.playCancel();
      if (confirmResetMenu) {
        setConfirmResetMenu(false);
      } else {
        onClose();
      }
      return;
    }
    freibergAudio.playCancel();
    if (miniArcadeOpen) {
      setMiniArcadeOpen(false);
      return;
    }
    if (cctvOpen) {
      setCctvOpen(false);
      return;
    }
    if (phoneOpen) {
      setPhoneOpen(false);
      return;
    }
    if (worldMapOpen) {
      setWorldMapOpen(false);
      return;
    }
    if (keypadOpen) {
      setKeypadOpen(false);
      return;
    }
    if (busMenuOpen) {
      setBusMenuOpen(false);
      return;
    }
    if (denisAtlasOpen) {
      setDenisAtlasOpen(false);
      return;
    }
    if (denisQuizOpen) {
      setDenisQuizOpen(false);
      return;
    }
    if (artemSpaceOpen) {
      setArtemSpaceOpen(false);
      return;
    }
    if (artemQuizOpen) {
      setArtemQuizOpen(false);
      return;
    }
    if (loreArchiveOpen) {
      setLoreArchiveOpen(false);
      return;
    }
    if (chineseMenuOpen) {
      setChineseMenuOpen(false);
      return;
    }
    if (activeCutscene) {
      const scene = RPG_CUTSCENES[activeCutscene.id];
      const text = scene?.beats[activeCutscene.beatIndex]?.text ?? '';
      if (cutsceneChars < text.length) {
        setCutsceneChars(text.length);
      } else {
        finishCutscene(activeCutscene);
      }
      return;
    }
    if (questLogOpen) {
      setQuestLogOpen(false);
      return;
    }
    if (bagOpen) {
      setBagOpen(false);
      return;
    }
    if (statsOpen) {
      setStatsOpen(false);
      return;
    }
    if (battleRef.current) {
      const b = battleRef.current;
      if (b.phase === 'act' || b.phase === 'item') {
        setBattle((prev) => (prev ? { ...prev, phase: 'menu' } : null));
      }
      return;
    }
    if (dialogue) {
      const currentLine = dialogue.lines[dialogue.lineIndex] ?? '';
      if (revealedChars < currentLine.length) {
        setRevealedChars(currentLine.length);
      } else {
        setDialogue(null);
      }
      return;
    }
    if (isHidingInClosetRef.current) {
      freibergAudio.playClosetToggle(false);
      setIsHidingInCloset(false);
      showToast('Ты вышел из шкафа!');
    }
  }, [
    rpgScreenPhase,
    confirmResetMenu,
    onClose,
    miniArcadeOpen,
    cctvOpen,
    phoneOpen,
    worldMapOpen,
    keypadOpen,
    busMenuOpen,
    denisAtlasOpen,
    denisQuizOpen,
    artemSpaceOpen,
    artemQuizOpen,
    loreArchiveOpen,
    chineseMenuOpen,
    activeCutscene,
    cutsceneChars,
    finishCutscene,
    questLogOpen,
    bagOpen,
    statsOpen,
    dialogue,
    revealedChars,
    showToast,
  ]);

  const handleDiscreteDirection = useCallback(
    (dir: RpgDirection) => {
      if (
        dialogue &&
        dialogue.choices &&
        dialogue.choices.length > 0 &&
        dialogue.lineIndex === dialogue.lines.length - 1
      ) {
        const len = dialogue.choices.length;
        freibergAudio.playStep();
        if (dir === 'up' || dir === 'left') {
          setDialogue((prev) =>
            prev ? { ...prev, choiceIndex: (prev.choiceIndex - 1 + len) % len } : null
          );
        } else {
          setDialogue((prev) =>
            prev ? { ...prev, choiceIndex: (prev.choiceIndex + 1) % len } : null
          );
        }
        return;
      }

      if (battleRef.current) {
        const b = battleRef.current;
        if (b.phase === 'menu') {
          freibergAudio.playStep();
          const delta = dir === 'left' || dir === 'up' ? -1 : 1;
          setBattle((prev) =>
            prev ? { ...prev, menuIndex: (prev.menuIndex + delta + 4) % 4 } : null
          );
        } else if (b.phase === 'act') {
          freibergAudio.playStep();
          const actCount = b.bossId === 'boss_zhenya' ? 4 : 3;
          const delta = dir === 'left' || dir === 'up' ? -1 : 1;
          setBattle((prev) =>
            prev
              ? { ...prev, subIndex: (prev.subIndex + delta + actCount) % actCount }
              : null
          );
        } else if (b.phase === 'item' && inventoryItemsList.length > 0) {
          freibergAudio.playStep();
          const len = inventoryItemsList.length;
          const delta = dir === 'left' || dir === 'up' ? -1 : 1;
          setBattle((prev) =>
            prev ? { ...prev, subIndex: (prev.subIndex + delta + len) % len } : null
          );
        }
      }
    },
    [dialogue, inventoryItemsList.length]
  );

  // D-Pad pointer hold (drives 60 FPS walking & heart dodging, plus menu step)
  const beginHoldDir = (dir: RpgDirection) => {
    handleDiscreteDirection(dir);
    if (dialogueOpenRef.current && !battleRef.current) return;
    heldDirsRef.current[dir] = true;
  };

  const endHoldDir = (dir: RpgDirection) => {
    heldDirsRef.current[dir] = false;
  };

  const handleExitCar = useCallback(() => {
    if (!drivingStateRef.current.active) return;
    drivingStateRef.current.active = false;
    drivingStateRef.current.polizeiActive = false;
    setIsDrivingUi(false);
    setPolizeiActiveUi(false);
    freibergAudio.playDoor();
    showToast('Ты вышел из машины!');
  }, [showToast]);

  const handleBoardBusStop = useCallback(
    (stop: (typeof RPG_BUS_STOPS)[number]) => {
      if (stop.id === saveRef.current.mapId) {
        setBusMenuOpen(false);
        showToast('Ты уже на этой остановке!');
        return;
      }
      freibergAudio.playBusChime();
      freibergAudio.playTransitionWhoosh();
      setBusMenuOpen(false);
      setBusTransitLabel(stop.title);
      drivingStateRef.current.active = false;
      drivingStateRef.current.polizeiActive = false;
      setIsDrivingUi(false);
      setPolizeiActiveUi(false);
      window.setTimeout(() => {
        transitionFxRef.current.fadeAlpha = 0.92;
        heroPosRef.current = {
          x: stop.x,
          y: stop.y,
          facing: 'down',
          walkPhase: 0,
          isMoving: false,
        };
        setZoneCoords({ x: stop.x, y: stop.y });
        setSave((prev) => ({
          ...prev,
          mapId: stop.id,
          x: stop.x,
          y: stop.y,
          facing: 'down',
        }));
        setBusTransitLabel(null);
        showToast(`Прибытие: ${stop.title}`);
      }, 900);
    },
    [showToast]
  );

  const handleQuickHeal = useCallback(() => {
    if (battleRef.current) return;
    const maxHp = getLevelSpecForExp(saveRef.current.exp).maxHp;
    if (saveRef.current.hp >= maxHp) {
      showToast('HP уже на максимуме!');
      return;
    }
    if (inventoryItemsList.length === 0) {
      freibergAudio.playCancel();
      showToast('В рюкзаке нет еды — загляни на ярмарку!');
      return;
    }
    useHealingItem(inventoryItemsList[0].meta.id, false);
  }, [inventoryItemsList, useHealingItem, showToast]);

  // Keyboard controls
  useEffect(() => {
    if (!open) return;
    const mapKeyToDir = (key: string): RpgDirection | null => {
      const k = key.toLowerCase();
      if (k === 'arrowup' || k === 'w' || k === 'ц') return 'up';
      if (k === 'arrowdown' || k === 's' || k === 'ы') return 'down';
      if (k === 'arrowleft' || k === 'a' || k === 'ф') return 'left';
      if (k === 'arrowright' || k === 'd' || k === 'в') return 'right';
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const activeEl = document.activeElement as HTMLElement | null;
      const isTextInput =
        activeEl?.tagName === 'INPUT' ||
        activeEl?.tagName === 'TEXTAREA' ||
        activeEl?.isContentEditable ||
        targetEl?.tagName === 'INPUT' ||
        targetEl?.tagName === 'TEXTAREA' ||
        targetEl?.isContentEditable;
      const inNpcChatUi = Boolean(
        activeEl?.closest?.('[data-npc-chat-ui]') ||
          targetEl?.closest?.('[data-npc-chat-ui]')
      );
      if (isTextInput || inNpcChatUi) {
        if (e.key === 'Escape') {
          activeEl?.blur();
          targetEl?.blur();
        }
        return;
      }

      if (jumpscareState?.active) return;

      if (rpgScreenPhase !== 'playing') {
        const kMenu = e.key.toLowerCase();
        if (kMenu === 'enter' || kMenu === 'z' || kMenu === ' ') {
          e.preventDefault();
          if (rpgScreenPhase === 'menu') launchFromTitleMenu(false);
        } else if (e.key === 'Escape' || kMenu === 'x') {
          e.preventDefault();
          if (rpgScreenPhase === 'menu') {
            if (confirmResetMenu) setConfirmResetMenu(false);
            else onClose();
          }
        }
        return;
      }

      if (keypadOpen) {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          freibergAudio.playKeypadBeep(true);
          setKeypadCode((prev) => (prev.length < 4 ? prev + e.key : prev));
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setKeypadCode((prev) => prev.slice(0, -1));
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setKeypadOpen(false);
        }
        return;
      }

      if (e.key === 'Shift' || e.shiftKey) {
        shiftHeldRef.current = true;
        if (e.key === 'Shift') return;
      }

      const dir = mapKeyToDir(e.key);
      if (dir) {
        e.preventDefault();
        if (!heldDirsRef.current[dir]) {
          heldDirsRef.current[dir] = true;
          handleDiscreteDirection(dir);
        }
        return;
      }

      const k = e.key.toLowerCase();
      if (k === 'z' || k === 'enter' || k === ' ') {
        e.preventDefault();
        handlePressConfirm();
      } else if (k === 'x' || k === 'backspace') {
        e.preventDefault();
        handlePressCancel();
      } else if (k === 'g' && drivingStateRef.current.active) {
        e.preventDefault();
        handleExitCar();
      } else if (k === 'f' || k === 'а') {
        if (
          saveRef.current.mapId === 'horror_hotel' &&
          screechRef.current.active &&
          !battleRef.current
        ) {
          e.preventDefault();
          repelScreech();
        } else if (
          (saveRef.current.hasFlashlight || saveRef.current.mapId === 'horror_hotel') &&
          !battleRef.current
        ) {
          e.preventDefault();
          freibergAudio.playSwitchClick();
          const nextOn = !saveRef.current.flashlightOn;
          setSave((prev) => ({ ...prev, flashlightOn: nextOn }));
          showToast(nextOn ? 'Фонарик включён [F]' : 'Фонарик выключен [F]');
        } else if (saveRef.current.mapId === 'ziordr_archives' && !battleRef.current) {
          e.preventDefault();
          showToast('Подбери фонарик на ящике у входа в Архивы!');
        }
      } else if (k === 'h' || k === 'р') {
        e.preventDefault();
        handleQuickHeal();
      } else if (k === 'c' || k === 'i') {
        e.preventDefault();
        if (!battleRef.current) {
          setStatsOpen(false);
          setQuestLogOpen(false);
          setBagOpen((v) => !v);
        }
      } else if (k === 'm') {
        e.preventDefault();
        if (!battleRef.current) {
          setBagOpen(false);
          setQuestLogOpen(false);
          setStatsOpen((v) => !v);
        }
      } else if (k === 'r') {
        e.preventDefault();
        if (!battleRef.current) {
          setMinimapOpen((v) => !v);
        }
      } else if (k === 'q') {
        e.preventDefault();
        if (!battleRef.current) {
          setBagOpen(false);
          setStatsOpen(false);
          setQuestLogOpen((v) => !v);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (activeCutscene) {
          finishCutscene(activeCutscene);
        } else if (
          miniArcadeOpen ||
          cctvOpen ||
          phoneOpen ||
          worldMapOpen ||
          keypadOpen ||
          busMenuOpen ||
          denisAtlasOpen ||
          denisQuizOpen ||
          artemSpaceOpen ||
          artemQuizOpen ||
          loreArchiveOpen ||
          chineseMenuOpen ||
          dialogue ||
          bagOpen ||
          statsOpen ||
          questLogOpen ||
          isHidingInClosetRef.current
        ) {
          handlePressCancel();
        } else if (!battleRef.current) {
          onClose();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift' || !e.shiftKey) {
        shiftHeldRef.current = false;
      }
      const dir = mapKeyToDir(e.key);
      if (dir) {
        heldDirsRef.current[dir] = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    open,
    rpgScreenPhase,
    confirmResetMenu,
    launchFromTitleMenu,
    jumpscareState?.active,
    keypadOpen,
    handleDiscreteDirection,
    handlePressConfirm,
    handlePressCancel,
    handleQuickHeal,
    handleExitCar,
    showToast,
    activeCutscene,
    finishCutscene,
    miniArcadeOpen,
    cctvOpen,
    phoneOpen,
    worldMapOpen,
    busMenuOpen,
    denisAtlasOpen,
    denisQuizOpen,
    artemSpaceOpen,
    artemQuizOpen,
    loreArchiveOpen,
    chineseMenuOpen,
    dialogue,
    bagOpen,
    statsOpen,
    questLogOpen,
    repelScreech,
    onClose,
  ]);

  const completedQuestsCount = useMemo(
    () => RPG_QUEST_LOG.filter((q) => q.isCompleted(save)).length,
    [save]
  );

  const activeQuest = useMemo(
    () => RPG_QUEST_LOG.find((q) => !q.isCompleted(save)) ?? null,
    [save]
  );

  const cycleAudioMode = useCallback(() => {
    const order: RpgSavedAudioMode[] = ['mp3', 'oneshot_synth', 'chiptune'];
    const current = saveRef.current?.audioMode ?? 'mp3';
    const next = order[(order.indexOf(current) + 1) % order.length];
    freibergAudio.playSelect();
    setSave((prev) => ({ ...prev, audioMode: next }));
    showToast(
      next === 'mp3'
        ? 'Аудио: Оригинальные MP3 треки OneShot/ORETM'
        : next === 'oneshot_synth'
        ? 'Аудио: Мягкий OneShot Synth'
        : 'Аудио: 8-битный ретро-синт'
    );
  }, [showToast]);

  if (!open) return null;

  const hpPct = Math.max(0, Math.min(100, Math.round((save.hp / levelSpec.maxHp) * 100)));
  const defeatedBossCount = CORE_BOSS_IDS.filter((id) =>
    save.defeatedBosses.includes(id)
  ).length;
  const totalAtk = levelSpec.atk + (save.atkBonus ?? 0) + (save.tempAtkBuff ?? 0);
  const gamerQuestDone = (save.claimedEvents ?? []).includes('gamer_quest');

  const audioModeLabel =
    (save.audioMode ?? 'mp3') === 'mp3'
      ? 'MP3'
      : save.audioMode === 'oneshot_synth'
      ? 'SYNTH'
      : '8-BIT';

  const currentTrackMeta = RPG_MP3_TRACKS[manualTrackKey ?? desiredTrackKey];

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Секретная 16-битная RPG ORETM: Freiberg Quest"
    >
      {/* Retro PSP-style Handheld Shell */}
      <div className="w-full max-w-2xl bg-[#151821] border-2 border-slate-700/80 rounded-[24px] sm:rounded-[28px] shadow-[0_24px_80px_rgba(0,0,0,0.85)] p-1.5 min-[390px]:p-2.5 sm:p-4 flex flex-col gap-1.5 sm:gap-2 max-h-[96dvh] overflow-x-hidden">
        {/* Top Retro Status Header — Clean 2-tier layout (zero overflow on <360px) */}
        <div className="flex flex-col gap-1.5 px-2.5 py-2 bg-black border-2 border-slate-700 rounded-xl font-mono text-white">
          {/* Tier 1: Location & Core Vitals + System Buttons */}
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="min-w-0 flex-1">
              <div className="text-[10px] sm:text-xs font-bold tracking-wider text-amber-300 uppercase truncate">
                ORETM: FREIBERG QUEST · {currentMap.title}
              </div>
              <div className="flex items-center gap-x-2 gap-y-1 text-[10px] sm:text-[11px] text-slate-300 tabular-nums mt-0.5 flex-wrap">
                <span className="font-bold text-white">АРМИН</span>
                <span className="font-bold text-cyan-300">LV {levelSpec.level}/10</span>
                <span className="flex items-center gap-1">
                  <span>HP</span>
                  <span className="inline-block w-10 sm:w-16 h-2 bg-rose-950 border border-rose-500/70">
                    <span
                      style={{ width: `${hpPct}%` }}
                      className="block h-full bg-amber-400 transition-all"
                    />
                  </span>
                  <span className="text-amber-200 font-bold">
                    {save.hp}/{levelSpec.maxHp}
                  </span>
                </span>
                {!battle && (
                  <span className="flex items-center gap-1" title="Выносливость для бега [Shift / удержание □]">
                    <span className="text-sky-300">STM</span>
                    <span className="inline-block w-8 sm:w-12 h-2 bg-slate-900 border border-sky-500/70">
                      <span
                        style={{ width: `${staminaUi}%` }}
                        className={`block h-full transition-all duration-75 ${
                          staminaUi < 25 ? 'bg-rose-400' : 'bg-sky-400'
                        }`}
                      />
                    </span>
                  </span>
                )}
                <span className="text-yellow-300 font-bold">{save.coins} €</span>
                <span className="text-rose-300 font-bold">
                  Конц. {(save.unlockedEndings ?? []).length}/3
                </span>
                {(save.tempAtkBuff ?? 0) > 0 && (
                  <span className="text-emerald-300 font-bold">+{save.tempAtkBuff} ATK</span>
                )}
                <span className="text-violet-300 font-bold hidden md:inline">
                  OST: {currentTrackMeta.title}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {!battle && rpgScreenPhase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    stopAllHeldDirs();
                    setDialogue(null);
                    setBagOpen(false);
                    setStatsOpen(false);
                    setQuestLogOpen(false);
                    setWorldMapOpen(false);
                    setPhoneOpen(false);
                    setBusMenuOpen(false);
                    setConfirmResetMenu(false);
                    setRpgScreenPhase('menu');
                  }}
                  title="Титульное меню RPG"
                  className="min-h-[30px] sm:min-h-[32px] px-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">МЕНЮ</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  saveFreibergRpgSave(profileId, save);
                  freibergAudio.playSelect();
                  showToast('Прогресс сохранён!');
                }}
                title="Сохранить"
                className="min-h-[30px] sm:min-h-[32px] px-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Выйти из игры"
                className="min-h-[30px] min-w-[30px] sm:min-h-[32px] sm:min-w-[32px] rounded-lg border border-rose-500/60 bg-rose-950/60 hover:bg-rose-900 text-rose-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tier 2: Compact Horizontally Scrollable Action & Audio Strip */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-1 border-t border-slate-800/90">
            <button
              type="button"
              onClick={() => {
                freibergAudio.playSelect();
                setSave((prev) => ({ ...prev, autoSprint: !prev.autoSprint }));
              }}
              title="Бег по городу / Фокус-уклонение в бою (или зажмите Shift / кнопку □)"
              className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                save.autoSprint
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>{battle ? 'ФОКУС' : 'БЕГ'}</span>
            </button>
            {!battle && (save.hasFlashlight || save.mapId === 'ziordr_archives') && (
              <button
                type="button"
                onClick={() => {
                  if (!save.hasFlashlight) {
                    showToast('Подбери фонарик на ящике у входа в Архивы!');
                    return;
                  }
                  freibergAudio.playSwitchClick();
                  const nextOn = !save.flashlightOn;
                  setSave((prev) => ({ ...prev, flashlightOn: nextOn }));
                  showToast(nextOn ? 'Фонарик включён [F]' : 'Фонарик выключен [F]');
                }}
                title="Фонарик [F]"
                className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                  save.flashlightOn
                    ? 'bg-amber-400/25 border-amber-300 text-amber-200'
                    : 'bg-slate-800 border-slate-600 text-slate-300'
                }`}
              >
                <Flashlight className="w-3 h-3" />
                <span>F</span>
              </button>
            )}
            {!battle && (
              <>
                <button
                  type="button"
                  onClick={handleQuickHeal}
                  title="Быстрое лечение едой из рюкзака [H]"
                  className="shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border border-emerald-500/50 bg-emerald-950/50 hover:bg-emerald-900/70 text-emerald-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Heart className="w-3 h-3" />
                  <span>ЛЕЧ.</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    const nextLighting =
                      (save.timeOfDay ?? 'evening') === 'evening' ? 'night_neon' : 'evening';
                    setSave((prev) => ({ ...prev, timeOfDay: nextLighting }));
                    showToast(
                      nextLighting === 'night_neon'
                        ? 'Освещение: Ночной неон OneShot'
                        : 'Освещение: Зимний вечер'
                    );
                  }}
                  title="Переключить освещение: Зимний вечер / Ночной неон"
                  className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    (save.timeOfDay ?? 'evening') === 'night_neon'
                      ? 'bg-violet-500/25 border-violet-400 text-violet-200'
                      : 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                  }`}
                >
                  {(save.timeOfDay ?? 'evening') === 'night_neon' ? (
                    <Moon className="w-3 h-3" />
                  ) : (
                    <Sun className="w-3 h-3" />
                  )}
                  <span className="hidden sm:inline">
                    {(save.timeOfDay ?? 'evening') === 'night_neon' ? 'НЕОН' : 'ВЕЧЕР'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    setBagOpen(false);
                    setStatsOpen(false);
                    setQuestLogOpen(false);
                    setBusMenuOpen(false);
                    setCctvOpen(false);
                    setMiniArcadeOpen(false);
                    setPhoneOpen(false);
                    setWorldMapOpen((v) => !v);
                  }}
                  title="Карта Мира и быстрый переезд"
                  className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    worldMapOpen
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <Compass className="w-3 h-3" />
                  <span>МИР</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    stopAllHeldDirs();
                    setBagOpen(false);
                    setStatsOpen(false);
                    setQuestLogOpen(false);
                    setBusMenuOpen(false);
                    setCctvOpen(false);
                    setMiniArcadeOpen(false);
                    setWorldMapOpen(false);
                    setPhoneOpen((v) => !v);
                  }}
                  title="Смартфон ZIORDR Phone: Камера, Карточки, Карта, Лента"
                  className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    phoneOpen
                      ? 'bg-cyan-500/25 border-cyan-300 text-cyan-200'
                      : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-cyan-400/70'
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  <span>ТЕЛЕФОН</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    setBagOpen(false);
                    setStatsOpen(false);
                    setQuestLogOpen(false);
                    setDenisAtlasOpen(false);
                    setDenisQuizOpen(false);
                    setChineseMenuOpen(false);
                    setKeypadOpen(false);
                    setWorldMapOpen(false);
                    setBusMenuOpen((v) => !v);
                  }}
                  title="Городской автобус Фрайберга (остановки)"
                  className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    busMenuOpen
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <Bus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    setMinimapOpen((v) => !v);
                  }}
                  title="Мини-карта локации [R]"
                  className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    minimapOpen
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <MapIcon className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    setBagOpen(false);
                    setStatsOpen(false);
                    setKeypadOpen(false);
                    setQuestLogOpen((v) => !v);
                  }}
                  title="Квест-лог Фрайберга [Q]"
                  className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    questLogOpen
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <ScrollText className="w-3 h-3" />
                  <span className="tabular-nums">
                    {completedQuestsCount}/{RPG_QUEST_LOG.length}
                  </span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={cycleAudioMode}
              title="Режим звука: MP3 / OneShot Synth / 8-Bit"
              className="shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border border-indigo-400/50 bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Headphones className="w-3 h-3" />
              <span>{audioModeLabel}</span>
            </button>
            <select
              value={manualTrackKey ?? 'auto'}
              onChange={(e) => {
                const v = e.target.value;
                setManualTrackKey(v === 'auto' ? null : (v as RpgBgmTrackKey));
              }}
              aria-label="Выбор трека саундтрека"
              title="Выбор трека саундтрека (или Авто по локации)"
              className="shrink-0 min-h-[28px] sm:min-h-[30px] max-w-[104px] px-1.5 rounded-lg border border-slate-600 bg-slate-900 text-[10px] font-bold text-slate-200 cursor-pointer"
            >
              <option value="auto">OST: Авто</option>
              {RPG_MP3_TRACK_ORDER.map((key) => (
                <option key={key} value={key}>
                  {RPG_MP3_TRACKS[key].title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                setSave((prev) => {
                  const next = !prev.crtEnabled;
                  if (typeof window !== 'undefined') {
                    window.localStorage.setItem('oretm_rpg_crt_user_v2', next ? 'on' : 'off');
                  }
                  return { ...prev, crtEnabled: next };
                })
              }
              title="Эффект ЭЛТ 90-х"
              className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                save.crtEnabled
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              <Monitor className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title="Вкл/Выкл звук RPG"
              className={`shrink-0 min-h-[28px] sm:min-h-[30px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                !muted
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-800 border-slate-600 text-slate-400'
              }`}
            >
              {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Active Quest Objective Strip */}
        {!battle && activeQuest && (
          <button
            type="button"
            onClick={() => {
              freibergAudio.playSelect();
              setQuestLogOpen(true);
            }}
            className="w-full min-w-0 px-2.5 py-1 bg-slate-950/90 border border-amber-400/40 rounded-lg font-mono text-[10px] text-amber-200 flex items-center justify-between gap-2 text-left hover:border-amber-300 cursor-pointer"
          >
            <span className="flex items-center gap-1.5 min-w-0 flex-1 truncate">
              <Target className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">
                <strong>Цель:</strong> {activeQuest.title} · {activeQuest.location}
              </span>
            </span>
            <span className="text-[9px] text-cyan-300 shrink-0 font-bold">
              [Q]
            </span>
          </button>
        )}

        {/* CRT Screen Frame */}
        <div
          className={`relative bg-black border-[3px] border-slate-500 rounded-xl overflow-hidden shadow-[inset_0_0_28px_rgba(0,0,0,0.9)] ${
            battleShakeActive ? 'translate-x-[3px] -translate-y-[2px] transition-transform duration-75' : ''
          }`}
        >
          {/* Scanlines Overlay */}
          {save.crtEnabled && (
            <div
              aria-hidden="true"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.26) 0px, rgba(0,0,0,0.26) 1px, transparent 1px, transparent 3px)',
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          )}

          {/* Toast banner */}
          {toastMsg && (
            <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1 bg-black/95 border-2 border-amber-300 text-amber-200 font-mono text-[11px] font-bold max-w-[92%] truncate">
              {toastMsg}
            </div>
          )}

          {/* 16/32-Bit Start / Continue Title Menu & CRT Loading Overlay */}
          {rpgScreenPhase !== 'playing' && (
            <div className="absolute inset-0 z-[35] bg-gradient-to-b from-[#070a14] via-[#0b1020] to-[#05060c] font-mono text-white flex flex-col items-center justify-center p-4 sm:p-6">
              {rpgScreenPhase === 'loading' ? (
                <div className="w-full max-w-sm border-2 border-amber-300/80 bg-black/90 p-5 text-center space-y-3 shadow-[0_0_32px_rgba(251,191,36,0.2)]">
                  <div className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
                    ЗАГРУЗКА МИРА ФРАЙБЕРГА…
                  </div>
                  <div className="w-full h-3 bg-slate-900 border border-slate-700 overflow-hidden p-0.5">
                    <div className="h-full w-full bg-gradient-to-r from-amber-400 via-cyan-300 to-amber-400 animate-pulse" />
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    Локация: {currentMap.title}
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-md border-2 border-amber-300/75 bg-black/92 p-4 sm:p-5 space-y-4 shadow-[0_0_40px_rgba(14,165,233,0.18)]">
                  <div className="flex items-center gap-3.5 border-b border-slate-800 pb-3">
                    <PixelPortraitCanvas
                      kind="hero"
                      mood="happy"
                      isTalking={false}
                      className="w-16 h-16"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[10px] tracking-[0.18em] text-cyan-300 font-bold uppercase">
                        16/32-BIT QUEST EDITION
                      </div>
                      <h2 className="text-base sm:text-lg font-black text-amber-300 tracking-wide truncate">
                        ORETM: FREIBERG QUEST
                      </h2>
                      <p className="text-[11px] text-slate-300 truncate">
                        Фрайберг, Дрезден, Отель DOORS &amp; Мировые города
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] tabular-nums">
                    <div className="border border-slate-700/80 bg-slate-950/70 p-2">
                      <div className="text-[9px] text-slate-400">УРОВЕНЬ</div>
                      <div className="font-bold text-cyan-300">LV {levelSpec.level}/10</div>
                    </div>
                    <div className="border border-slate-700/80 bg-slate-950/70 p-2">
                      <div className="text-[9px] text-slate-400">ДЕНЬГИ (€)</div>
                      <div className="font-bold text-yellow-300">{save.coins} €</div>
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-700/80 bg-slate-950/70 p-2">
                      <div className="text-[9px] text-slate-400">КВЕСТЫ</div>
                      <div className="font-bold text-emerald-300">
                        {completedQuestsCount}/{RPG_QUEST_LOG.length}
                      </div>
                    </div>
                  </div>

                  <div className="px-2.5 py-2 border border-slate-800 bg-slate-950/80 text-[11px] text-slate-200 flex items-center justify-between gap-2">
                    <span className="truncate">
                      <span className="text-slate-400">Локация: </span>
                      <strong className="text-amber-200">{currentMap.title}</strong>
                    </span>
                    <span className="text-[10px] text-violet-300 shrink-0 tabular-nums">
                      Конц. {(save.unlockedEndings ?? []).length}/3
                    </span>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => launchFromTitleMenu(false)}
                      className="w-full min-h-[44px] px-4 border-2 border-amber-300 bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>
                        {save.exp > 0 || (save.claimedEvents ?? []).length > 0
                          ? 'Продолжить игру [Enter]'
                          : 'Начать приключение [Enter]'}
                      </span>
                    </button>

                    {(save.exp > 0 || (save.claimedEvents ?? []).length > 0) && (
                      confirmResetMenu ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => launchFromTitleMenu(true)}
                            className="min-h-[38px] px-3 border border-rose-400 bg-rose-950/70 hover:bg-rose-900 text-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Подтвердить сброс</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              freibergAudio.playCancel();
                              setConfirmResetMenu(false);
                            }}
                            className="min-h-[38px] px-3 border border-slate-600 bg-slate-900 hover:bg-slate-800 text-slate-200 text-[11px] font-bold cursor-pointer"
                          >
                            Отмена
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            freibergAudio.playSelect();
                            setConfirmResetMenu(true);
                          }}
                          className="w-full min-h-[38px] px-4 border border-slate-700 bg-slate-900/75 hover:border-rose-400/70 text-slate-300 hover:text-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Новая игра</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Shanghai Boombox Social Credit Easter Egg Banner */}
          {socialCreditPopup && (
            <div
              className={`pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 border-2 font-mono text-xs sm:text-sm font-black tracking-wider flex items-center gap-2 shadow-2xl animate-bounce ${
                socialCreditPopup.positive
                  ? 'bg-gradient-to-r from-red-900 via-amber-700 to-red-900 border-yellow-300 text-yellow-200'
                  : 'bg-rose-950 border-rose-400 text-rose-200'
              }`}
            >
              <Music className="w-4 h-4 text-yellow-300 shrink-0" />
              <span>{socialCreditPopup.text}</span>
            </div>
          )}

          {/* Cinematic Letterbox Cutscene Overlay */}
          {activeCutscene && (() => {
            const scene = RPG_CUTSCENES[activeCutscene.id];
            const beat = scene?.beats[activeCutscene.beatIndex];
            if (!scene || !beat) return null;
            const isTalking = cutsceneChars < beat.text.length;
            const isLast = activeCutscene.beatIndex >= scene.beats.length - 1;
            const isTrainScene =
              activeCutscene.id === 'train_to_dresden' ||
              activeCutscene.id === 'train_to_freiberg';
            const isFlightScene = activeCutscene.id.startsWith('flight_');
            return (
              <div className="absolute inset-0 z-40 bg-black flex flex-col justify-between font-mono text-white">
                {/* Top cinema letterbox bar */}
                <div className="h-8 sm:h-10 bg-black border-b border-white/15 px-3 flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-[11px] font-bold tracking-widest text-amber-300 truncate flex items-center gap-1.5">
                    {isTrainScene && <TrainFront className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                    {isFlightScene && <Plane className="w-3.5 h-3.5 text-sky-300 shrink-0" />}
                    <span className="truncate">
                      {scene.locationBadge} · {activeCutscene.beatIndex + 1}/{scene.beats.length}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => finishCutscene(activeCutscene)}
                    className="px-2.5 py-1 border border-slate-600 hover:border-white text-[10px] font-bold text-slate-300 hover:text-white cursor-pointer shrink-0"
                  >
                    Пропустить [Esc]
                  </button>
                </div>

                {/* Atmospheric scene middle */}
                <div
                  className={`flex-1 bg-gradient-to-br ${scene.themeColor} p-2.5 sm:p-4 flex flex-col justify-center gap-2.5 overflow-y-auto`}
                >
                  {isTrainScene ? (
                    <canvas
                      ref={trainCutsceneCanvasRef}
                      width={320}
                      height={96}
                      style={{ imageRendering: 'pixelated' }}
                      className="w-full max-w-md mx-auto h-auto border-2 border-slate-400 bg-black shadow-lg"
                    />
                  ) : isFlightScene ? (
                    <canvas
                      ref={flightCutsceneCanvasRef}
                      width={320}
                      height={96}
                      style={{ imageRendering: 'pixelated' }}
                      className="w-full max-w-md mx-auto h-auto border-2 border-sky-400/80 bg-black shadow-lg"
                    />
                  ) : (
                    <div className="text-center space-y-1">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/90 font-bold">
                        Сюжетная сцена
                      </div>
                      <h4 className="text-sm sm:text-base font-black text-white">
                        {beat.title}
                      </h4>
                    </div>
                  )}

                  <div className="bg-black/92 border-[3px] border-white p-2.5 sm:p-3.5 flex items-start gap-3 shadow-2xl">
                    <PixelPortraitCanvas
                      kind={beat.portrait}
                      mood={beat.mood}
                      isTalking={isTalking}
                      className="w-14 h-14 sm:w-18 sm:h-18"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] sm:text-xs font-extrabold text-amber-300">
                        {beat.speaker}
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-slate-100 min-h-[42px]">
                        * {beat.text.slice(0, cutsceneChars)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom cinema letterbox bar */}
                <div className="h-10 sm:h-11 bg-black border-t border-white/15 px-3 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400">
                    [X] / Enter — далее
                  </span>
                  <button
                    type="button"
                    onClick={handlePressConfirm}
                    className="px-3 py-1 border border-amber-300 bg-amber-500/20 text-amber-200 text-[11px] font-bold cursor-pointer"
                  >
                    {isTalking ? 'Показать текст [X]' : isLast ? 'Начать [X]' : 'Далее [X]'}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* BATTLE SCREEN */}
          {battle ? (
            <div className="p-2 sm:p-3 bg-black text-white font-mono flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-amber-300 truncate">
                    {RPG_BOSSES[battle.bossId].name}
                    {battle.bossId === 'oretm_final' ? ` · ФАЗА ${battle.oretmPhase}/3` : ''}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {RPG_BOSSES[battle.bossId].subtitle}
                  </div>
                </div>
                <div className="text-right tabular-nums shrink-0 text-[11px] text-emerald-300 font-bold">
                  {battle.enemyHp} / {battle.enemyMaxHp} HP
                </div>
              </div>

              {/* 16-bit Pixel Battle Canvas */}
              <div className="w-full max-w-[540px] mx-auto border-2 border-slate-700 bg-black">
                <canvas
                  ref={battleCanvasRef}
                  width={CANVAS_W}
                  height={CANVAS_H}
                  style={{ imageRendering: 'pixelated' }}
                  className="w-full h-auto block"
                />
              </div>

              {/* Undertale Battle Dialogue & Command Box */}
              <div className="bg-black border-2 border-white p-2 min-h-[72px] flex flex-col justify-between gap-1.5">
                {battle.phase === 'act' ? (
                  battle.bossId === 'boss_zhenya' ? (() => {
                    const s = battle.zhenyaSummons ?? {
                      denis: false,
                      timofey: false,
                      artem: false,
                    };
                    const allReady = s.denis && s.timofey && s.artem;
                    const actOptions = [
                      {
                        label: `${s.denis ? '✓ ' : ''}Денис (-120 HP)`,
                        ready: s.denis,
                      },
                      {
                        label: `${s.timofey ? '✓ ' : ''}Тимофей (-120/+12 HP)`,
                        ready: s.timofey,
                      },
                      {
                        label: `${s.artem ? '✓ ' : ''}Артём (-120/Щит)`,
                        ready: s.artem,
                      },
                      {
                        label: allReady
                          ? '★ Комбо Отряда (ФИНАЛ!)'
                          : 'Комбо Отряда (нужны все 3)',
                        ready: allReady,
                      },
                    ];
                    return (
                      <div className="space-y-1">
                        <div className="text-[10px] text-amber-200/90 flex items-center justify-between gap-2">
                          <span>Одиночный FIGHT даёт 0 урона — призови всех 3 друзей!</span>
                          <span className="shrink-0 font-bold text-cyan-300">
                            {[s.denis, s.timofey, s.artem].filter(Boolean).length}/3
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {actOptions.map((item, idx) => (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => {
                                setBattle((prev) =>
                                  prev ? { ...prev, subIndex: idx } : null
                                );
                                window.setTimeout(() => handlePressConfirm(), 10);
                              }}
                              className={`min-h-[32px] border px-2 font-bold cursor-pointer text-left truncate ${
                                battle.subIndex === idx
                                  ? 'border-amber-300 text-amber-300 bg-amber-500/15'
                                  : item.ready
                                  ? 'border-emerald-500/70 text-emerald-300 bg-emerald-950/25'
                                  : 'border-slate-700 text-white'
                              }`}
                            >
                              * {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                      {['Осмотреть', 'Пошутить', 'Уважение'].map((actName, idx) => (
                        <button
                          key={actName}
                          type="button"
                          onClick={() => {
                            setBattle((prev) =>
                              prev ? { ...prev, subIndex: idx } : null
                            );
                            window.setTimeout(() => handlePressConfirm(), 10);
                          }}
                          className={`min-h-[38px] border px-2 font-bold cursor-pointer ${
                            battle.subIndex === idx
                              ? 'border-amber-300 text-amber-300 bg-amber-500/15'
                              : 'border-slate-700 text-white'
                          }`}
                        >
                          * {actName}
                        </button>
                      ))}
                    </div>
                  )
                ) : battle.phase === 'item' ? (
                  <div className="space-y-1.5">
                    {inventoryItemsList.length === 0 ? (
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Рюкзак пуст!</span>
                        <button
                          type="button"
                          onClick={handlePressCancel}
                          className="px-2 py-1 border border-white text-white cursor-pointer"
                        >
                          Назад
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {inventoryItemsList.map((row, idx) => (
                          <button
                            key={row.meta.id}
                            type="button"
                            onClick={() => useHealingItem(row.meta.id, true)}
                            className={`min-h-[34px] px-2 border text-left truncate cursor-pointer ${
                              battle.subIndex === idx
                                ? 'border-amber-300 text-amber-200 bg-amber-500/15'
                                : 'border-slate-700 text-white'
                            }`}
                          >
                            {row.meta.name} x{row.count} ({row.meta.fullHeal ? '100% HP' : `+${row.meta.healHp}`}
                            {row.meta.buffAtk ? ` +${row.meta.buffAtk} ATK` : ''})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs leading-relaxed text-white">
                    * {battle.message}
                    {battle.phase === 'victory' && RPG_BOSSES[battle.bossId].isFinalBoss && (
                      <div className="mt-1 text-[11px] text-amber-300 font-bold">
                        Награды зачислены: 3 Сундука, Титановая Банка, 8-бит Рамка, 8-бит Корона и титул THISISNOTTHEENDYET!
                      </div>
                    )}
                    {battle.phase === 'victory' && battle.bossId === 'denis_exe' && (
                      <div className="mt-1 text-[11px] text-rose-300 font-bold">
                        Награды зачислены: титул GEOGRAPHY_SURVIVOR, хоррор-рамка «Денис.EXE 8-Bit» и 1 Редкий сундук!
                      </div>
                    )}
                  </div>
                )}

                {/* Denis.EXE Timed Horror Question Interrogation Box (Dedicated Phase — zero overflow) */}
                {battle.bossId === 'denis_exe' &&
                  battle.phase === 'denis_question' &&
                  denisExeQuestion && (() => {
                    const q =
                      DENIS_EXE_QUESTIONS[
                        denisExeQuestion.index % DENIS_EXE_QUESTIONS.length
                      ];
                    const pct = Math.max(
                      0,
                      Math.min(
                        100,
                        Math.round(
                          (denisExeQuestion.remainingMs / denisExeQuestion.totalMs) *
                            100
                        )
                      )
                    );
                    return (
                      <div className="border-2 border-rose-500 bg-rose-950/60 p-2 space-y-1.5 shadow-[0_0_16px_rgba(225,29,72,0.45)]">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-rose-200">
                          <span className="flex items-center gap-1 min-w-0 truncate">
                            <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span className="truncate">ВОПРОС ДЕНИС.EXE · ОТВЕТЬ ПРАВИЛЬНО!</span>
                          </span>
                          <span className="tabular-nums text-amber-300 shrink-0">
                            {Math.ceil(denisExeQuestion.remainingMs / 1000)}с
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-black border border-rose-500/50">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-rose-500 transition-all duration-100"
                          />
                        </div>
                        <div className="text-[11px] sm:text-xs font-black text-white">
                          {q.question}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {q.options.map((opt, idx) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleDenisExeAnswer(idx)}
                              className="min-h-[30px] px-2 border border-rose-400/80 bg-black/85 hover:bg-rose-900/70 hover:border-amber-300 text-left text-[11px] font-bold text-white cursor-pointer"
                            >
                              &gt; {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                {battle.phase === 'attack_bar' && (
                  <button
                    type="button"
                    onClick={resolvePlayerAttack}
                    className="w-full min-h-[36px] border-2 border-amber-300 bg-amber-500/20 text-amber-200 text-xs font-black tracking-wide cursor-pointer"
                  >
                    НАНЕСТИ УДАР [X]
                  </button>
                )}

                {battle.phase === 'menu' && (
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['FIGHT', 'ACT', 'ITEM', 'MERCY'] as const).map((label, idx) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          setBattle((prev) =>
                            prev ? { ...prev, menuIndex: idx } : null
                          );
                          window.setTimeout(() => handlePressConfirm(), 10);
                        }}
                        className={`min-h-[36px] border-2 text-[11px] font-black tracking-wide cursor-pointer ${
                          battle.menuIndex === idx
                            ? 'border-amber-300 text-amber-300 bg-amber-500/15'
                            : 'border-orange-500/80 text-orange-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                {(battle.phase === 'victory' || battle.phase === 'defeat') && (
                  <button
                    type="button"
                    onClick={handlePressConfirm}
                    className="w-full min-h-[38px] border-2 border-amber-300 bg-amber-500/20 text-amber-200 text-xs font-bold cursor-pointer"
                  >
                    {battle.phase === 'victory'
                      ? 'Продолжить путешествие [X]'
                      : 'Возродиться с полным HP [X]'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* 16/32-BIT HD CANVAS OVERWORLD SCREEN */
            <div className="relative p-2 bg-black">
              <div className="relative w-full max-w-[640px] mx-auto border-2 border-slate-700 bg-black">
                <canvas
                  ref={overworldCanvasRef}
                  width={OVERWORLD_W}
                  height={OVERWORLD_H}
                  style={{ imageRendering: 'pixelated' }}
                  className="w-full h-auto block"
                />

                {/* Live Pixel Minimap HUD Overlay */}
                {minimapOpen && (
                  <div className="absolute top-2 end-2 z-20 bg-black/92 border-2 border-cyan-400/75 p-1.5 font-mono text-white shadow-xl">
                    <div className="flex items-center justify-between gap-2 pb-1 text-[9px] text-cyan-300 font-bold">
                      <span>КАРТА · {currentMap.title}</span>
                      <button
                        type="button"
                        onClick={() => setMinimapOpen(false)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        [R]
                      </button>
                    </div>
                    <canvas
                      ref={minimapCanvasRef}
                      width={132}
                      height={90}
                      style={{ imageRendering: 'pixelated' }}
                      className="block border border-slate-700 bg-[#05070e]"
                    />
                    <div className="mt-1 flex items-center justify-between gap-1.5 text-[8px] text-slate-300">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-emerald-400 inline-block" /> Вы
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-cyan-400 inline-block" /> Выход
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-amber-400 inline-block" /> NPC
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-rose-500 inline-block" /> Босс
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Driving / Polizei Pursuit HUD Strip */}
              {isDrivingUi && (
                <div
                  className={`mt-2 px-2.5 py-1.5 border font-mono text-[11px] flex items-center justify-between gap-2 ${
                    polizeiActiveUi
                      ? 'border-rose-400 bg-gradient-to-r from-rose-950/90 via-slate-900 to-sky-950/90 text-white animate-pulse'
                      : 'border-cyan-400/70 bg-cyan-950/40 text-cyan-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5 font-bold truncate">
                    {polizeiActiveUi ? (
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                    ) : (
                      <Car className="w-4 h-4 text-cyan-300 shrink-0" />
                    )}
                    <span>
                      {polizeiActiveUi
                        ? 'ПОГОНЯ POLIZEI! Уходи по дороге или выпрыгивай!'
                        : 'ЗА РУЛЁМ! WASD — ехать по городу'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleExitCar}
                    className="px-2 py-0.5 border border-white/60 bg-black/70 hover:bg-black text-white text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    Выйти [G]
                  </button>
                </div>
              )}

              {/* DOORS Horror Hotel Live Survival Strip */}
              {save.mapId === 'horror_hotel' && (
                <div
                  className={`mt-2 px-2.5 py-1.5 border font-mono text-[11px] flex items-center justify-between gap-2 flex-wrap ${
                    rushWarningUi
                      ? 'border-rose-400 bg-rose-950/90 text-rose-100 animate-pulse'
                      : screechUi
                      ? 'border-amber-400 bg-amber-950/85 text-amber-100'
                      : 'border-amber-500/50 bg-slate-950/90 text-amber-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5 font-bold">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      DOORS · Дверь {String(doorsRoom).padStart(3, '0')}/010
                      {rushWarningUi
                        ? ' · ⚡ СВЕТ МИГАЕТ! В ШКАФ [0]!'
                        : isHidingInCloset
                        ? ' · В ШКАФУ (БЕЗОПАСНО)'
                        : ''}
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {screechUi && (
                      <button
                        type="button"
                        onClick={() => repelScreech()}
                        className="px-2 py-0.5 border border-amber-300 bg-amber-500/30 hover:bg-amber-500/50 text-white text-[10px] font-black cursor-pointer animate-bounce"
                      >
                        ОТПУГНУТЬ SCREECH [F]
                      </button>
                    )}
                    {isHidingInCloset && (
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playClosetToggle(false);
                          setIsHidingInCloset(false);
                          showToast('Ты вышел из шкафа!');
                        }}
                        className="px-2 py-0.5 border border-cyan-300 bg-cyan-950/70 text-cyan-200 text-[10px] font-bold cursor-pointer"
                      >
                        Вылезти [X]
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Nearby prompt bar (clickable for mouse & touch) */}
              {!dialogue &&
                !bagOpen &&
                !statsOpen &&
                !questLogOpen &&
                !busMenuOpen &&
                !worldMapOpen &&
                !phoneOpen &&
                !cctvOpen &&
                !miniArcadeOpen &&
                !denisAtlasOpen &&
                !denisQuizOpen &&
                !artemSpaceOpen &&
                !artemQuizOpen &&
                !loreArchiveOpen &&
                !keypadOpen &&
                !chineseMenuOpen && (
                <button
                  type="button"
                  onClick={openNearbyInteraction}
                  disabled={!nearbyInteractable && !nearbyPropInspect}
                  className={`w-full min-w-0 mt-2 px-2.5 py-1.5 bg-slate-950 border font-mono text-[11px] flex items-center justify-between gap-2 text-left transition-colors ${
                    nearbyInteractable || nearbyPropInspect
                      ? 'border-amber-400/80 text-amber-200 hover:bg-amber-950/30 cursor-pointer'
                      : 'border-slate-700 text-slate-300 cursor-default'
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate font-bold">
                    {nearbyInteractable
                      ? `[X] ${nearbyInteractable.label}`
                      : nearbyPropInspect
                      ? `[X] Осмотреть: ${nearbyPropInspect.label}`
                      : currentMap.subtitle}
                  </span>
                  <span className="text-[10px] text-cyan-300 shrink-0 tabular-nums">
                    Боссы: {defeatedBossCount}/{CORE_BOSS_IDS.length}
                  </span>
                </button>
              )}

              {/* Numeric Keypad Overlay for ZIORDR Archives (1168) */}
              {keypadOpen && (
                <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-cyan-400 p-3 font-mono text-white flex flex-col items-center justify-center gap-3">
                  <div className="w-full max-w-xs space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                      <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 shrink-0" />
                        <span>КОДОВЫЙ ЗАМОК АРХИВА</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setKeypadOpen(false)}
                        className="text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        [O] Закрыть
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-300 text-center">
                      Подсказка: год основания горных рудников Фрайберга
                    </div>
                    <div className="h-10 bg-slate-950 border-2 border-cyan-400/70 flex items-center justify-center tracking-[0.45em] text-lg font-black text-emerald-300 tabular-nums">
                      {(keypadCode + '____').slice(0, 4)}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map(
                        (btn) => (
                          <button
                            key={btn}
                            type="button"
                            onClick={() => {
                              if (btn === 'C') {
                                freibergAudio.playCancel();
                                setKeypadCode('');
                                return;
                              }
                              if (btn === 'OK') {
                                if (keypadCode === '1168') {
                                  freibergAudio.playDoorUnlock();
                                  freibergAudio.playPuzzleSolved();
                                  const alreadyUnlocked = (save.solvedPuzzles ?? []).includes(
                                    'archive_door_unlocked'
                                  );
                                  setSave((prev) => ({
                                    ...prev,
                                    exp: alreadyUnlocked ? prev.exp : prev.exp + 15,
                                    solvedPuzzles: Array.from(
                                      new Set([
                                        ...(prev.solvedPuzzles ?? []),
                                        'archive_door_unlocked',
                                      ])
                                    ),
                                  }));
                                  setKeypadOpen(false);
                                  showToast('КОД 1168 ПРИНЯТ! Дверь в сейф открыта!');
                                } else {
                                  freibergAudio.playKeypadBeep(false);
                                  setKeypadCode('');
                                  showToast('Неверный код! Вспомни 1168 год.');
                                }
                                return;
                              }
                              freibergAudio.playKeypadBeep(true);
                              setKeypadCode((prev) =>
                                prev.length < 4 ? prev + btn : prev
                              );
                            }}
                            className={`min-h-[36px] border text-sm font-black cursor-pointer ${
                              btn === 'OK'
                                ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900'
                                : btn === 'C'
                                ? 'border-rose-400 bg-rose-950/50 text-rose-200 hover:bg-rose-900'
                                : 'border-slate-600 bg-slate-900 text-white hover:border-cyan-300'
                            }`}
                          >
                            {btn}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Undertale Dialogue Box Overlay */}
              {dialogue && (
                <div className="mt-2 bg-black border-[3px] border-white p-2 sm:p-3 font-mono text-white space-y-2 max-h-[44dvh] overflow-y-auto">
                  <div className="flex items-start gap-2.5">
                    <div className="shrink-0">
                      <PixelPortraitCanvas
                        kind={dialogue.portrait}
                        mood={dialogue.lineMoods?.[dialogue.lineIndex] ?? dialogue.mood}
                        isTalking={revealedChars < (dialogue.lines[dialogue.lineIndex] ?? '').length}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-bold text-amber-300 truncate">
                        {dialogue.speaker}
                      </div>
                      <p className="text-[11px] sm:text-xs leading-relaxed min-h-[36px] break-words">
                        * {(dialogue.lines[dialogue.lineIndex] ?? '').slice(0, revealedChars)}
                      </p>
                    </div>
                  </div>

                  {/* NPC Quick Commands & Free-Text Input */}
                  {dialogue.isNpc && (
                    <div
                      data-npc-chat-ui="true"
                      className="pt-1.5 border-t border-slate-800 space-y-1.5"
                      onKeyDown={(e) => e.stopPropagation()}
                      onKeyUp={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                        {[
                          '/факт',
                          '/шутка',
                          '/вороны',
                          '/женя',
                          '/космос',
                          '/телефоны',
                          '/лор',
                          '/мета',
                        ].map((cmd) => (
                          <button
                            key={cmd}
                            type="button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              stopAllHeldDirs();
                              submitNpcFreeText(cmd);
                            }}
                            className="shrink-0 px-2 py-0.5 border border-cyan-500/50 bg-cyan-950/40 hover:border-amber-300 hover:text-amber-200 text-[10px] font-bold text-cyan-200 cursor-pointer"
                          >
                            {cmd}
                          </button>
                        ))}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          stopAllHeldDirs();
                          submitNpcFreeText();
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={npcInputText}
                          onFocus={() => stopAllHeldDirs()}
                          onChange={(e) => setNpcInputText(e.target.value)}
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === 'Escape') {
                              e.currentTarget.blur();
                            }
                          }}
                          onKeyUp={(e) => e.stopPropagation()}
                          placeholder="Напиши фразу, вопрос или /команду..."
                          className="flex-1 min-w-0 min-h-[32px] px-2 bg-slate-950 border border-slate-600 focus:border-amber-300 outline-none text-[11px] text-white placeholder:text-slate-500 select-text"
                        />
                        <button
                          type="submit"
                          onClick={(e) => {
                            const btn = e.currentTarget;
                            window.setTimeout(() => btn.blur(), 0);
                          }}
                          aria-label="Отправить реплику NPC"
                          className="min-h-[32px] px-2.5 border border-amber-300 bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  )}

                  {dialogue.lineIndex === dialogue.lines.length - 1 &&
                  dialogue.choices &&
                  dialogue.choices.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {dialogue.choices.map((ch, idx) => (
                        <button
                          key={ch.label}
                          type="button"
                          onClick={() => executeDialogueChoice(ch)}
                          className={`min-h-[34px] px-2.5 border text-left text-[11px] font-bold cursor-pointer ${
                            dialogue.choiceIndex === idx
                              ? 'border-amber-300 text-amber-300 bg-amber-500/15'
                              : 'border-slate-700 text-slate-200'
                          }`}
                        >
                          {dialogue.choiceIndex === idx ? '> ' : '  '}
                          {ch.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handlePressConfirm}
                        className="text-[11px] text-amber-300 font-bold cursor-pointer"
                      >
                        Далее [X]
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Bag Modal Inside CRT */}
              {bagOpen && (
                <div className="absolute inset-2 z-20 bg-black/95 border-[3px] border-white p-3 font-mono text-white flex flex-col justify-between gap-2">
                  <div className="space-y-2 overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                      <span className="text-xs font-bold text-emerald-300">
                        РЮКЗАК ГЕРОЯ (Еда и напитки)
                      </span>
                      <button
                        type="button"
                        onClick={() => setBagOpen(false)}
                        className="text-xs text-slate-300 cursor-pointer"
                      >
                        [O] Закрыть
                      </button>
                    </div>
                    {inventoryItemsList.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        Пока пусто! Купи еду на Обермаркте или в автомате ZIORDR.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {inventoryItemsList.map((row) => (
                          <button
                            key={row.meta.id}
                            type="button"
                            onClick={() => useHealingItem(row.meta.id, false)}
                            className="w-full min-h-[42px] px-3 py-1.5 border border-slate-700 hover:border-amber-300 text-left flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div>
                              <div className="text-xs font-bold text-amber-200">
                                {row.meta.name} x{row.count}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {row.meta.description}
                              </div>
                            </div>
                            <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                              {row.meta.fullHeal ? '100% HP' : `+${row.meta.healHp} HP`}
                              {row.meta.buffAtk ? ` · +${row.meta.buffAtk} ATK` : ''}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Hero Status & Map Objectives Inside CRT */}
              {statsOpen && (
                <div className="absolute inset-2 z-20 bg-black/95 border-[3px] border-white p-3 font-mono text-white flex flex-col justify-between gap-2 overflow-y-auto">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                      <span className="text-xs font-bold text-cyan-300">
                        АРМИН · СТАТУС И БОССЫ ФРАЙБЕРГА
                      </span>
                      <button
                        type="button"
                        onClick={() => setStatsOpen(false)}
                        className="text-xs text-slate-300 cursor-pointer"
                      >
                        [O] Закрыть
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] tabular-nums">
                      <div className="border border-slate-700 p-1.5">
                        LV: <strong className="text-cyan-300">{levelSpec.level}/10</strong>
                      </div>
                      <div className="border border-slate-700 p-1.5">
                        ATK:{' '}
                        <strong className="text-amber-300">
                          {totalAtk}
                          {(save.atkBonus ?? 0) + (save.tempAtkBuff ?? 0) > 0
                            ? ` (+${(save.atkBonus ?? 0) + (save.tempAtkBuff ?? 0)})`
                            : ''}
                        </strong>
                      </div>
                      <div className="border border-slate-700 p-1.5">
                        DEF: <strong className="text-emerald-300">{levelSpec.def}</strong>
                      </div>
                      <div className="border border-slate-700 p-1.5">
                        EXP:{' '}
                        <strong className="text-white">
                          {save.exp}
                          {nextLevelSpec ? `/${nextLevelSpec.expRequired}` : ' MAX'}
                        </strong>
                      </div>
                    </div>

                    <div
                      className={`px-2 py-1.5 border text-[11px] flex items-center justify-between gap-2 ${
                        gamerQuestDone
                          ? 'border-emerald-500/60 bg-emerald-950/25 text-emerald-300'
                          : 'border-indigo-500/50 bg-indigo-950/25 text-indigo-200'
                      }`}
                    >
                      <span>Квест Дениса «PLAY +» (ZIORDR)</span>
                      <span className="font-bold shrink-0">
                        {gamerQuestDone ? 'ВЫПОЛНЕН (+5 ATK)' : 'Победи 1 босса'}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="text-slate-400">Главные боссы Фрайберга:</div>
                      {CORE_BOSS_IDS.map((id) => {
                        const b = RPG_BOSSES[id];
                        const done = save.defeatedBosses.includes(id);
                        return (
                          <div
                            key={id}
                            className={`flex items-center justify-between px-2 py-1 border ${
                              done
                                ? 'border-emerald-500/60 text-emerald-300 bg-emerald-950/30'
                                : 'border-slate-800 text-slate-300'
                            }`}
                          >
                            <span>{b.name}</span>
                            <span>
                              {done ? 'ПОБЕЖДЁН' : `Рек. LV ${b.recommendedLv} · ${b.maxHp} HP`}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="text-slate-400">
                        Финальные концовки Жени ({(save.unlockedEndings ?? []).length}/3):
                      </div>
                      {(
                        [
                          {
                            id: 'ending_1_space',
                            title: '№1 · Космический запуск из парка',
                            hint: 'Парковая установка у двора Жени',
                          },
                          {
                            id: 'ending_2_raid',
                            title: '№2 · Командный Рейд-Босс (4-й этаж)',
                            hint: 'Победи Женю с отрядом Дениса, Тимофея и Артёма',
                          },
                          {
                            id: 'ending_3_babka',
                            title: '№3 · Тролль домофона и Бабка с веником',
                            hint: 'Позвони в домофон подъезда 5 раз',
                          },
                        ] as const
                      ).map((end) => {
                        const unlocked = (save.unlockedEndings ?? []).includes(end.id);
                        return (
                          <div
                            key={end.id}
                            className={`flex items-center justify-between px-2 py-1 border gap-2 ${
                              unlocked
                                ? 'border-amber-400/70 text-amber-200 bg-amber-950/25'
                                : 'border-slate-800 text-slate-400'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              {end.id === 'ending_1_space' ? (
                                <Rocket className="w-3 h-3 shrink-0" />
                              ) : (
                                <Trophy className="w-3 h-3 shrink-0" />
                              )}
                              <span className="truncate">{end.title}</span>
                            </span>
                            <span className="shrink-0 font-bold">
                              {unlocked ? 'ОТКРЫТО' : end.hint}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const fresh = createInitialRpgSave();
                        heroPosRef.current = {
                          x: fresh.x,
                          y: fresh.y,
                          facing: fresh.facing,
                          walkPhase: 0,
                          isMoving: false,
                        };
                        drivingStateRef.current.active = false;
                        drivingStateRef.current.polizeiActive = false;
                        setIsDrivingUi(false);
                        setPolizeiActiveUi(false);
                        setZoneCoords({ x: fresh.x, y: fresh.y });
                        setSave(fresh);
                        setStatsOpen(false);
                        showToast('Новая игра начата');
                      }}
                      className="px-3 py-1.5 border border-rose-500/60 text-rose-300 text-[10px] font-bold cursor-pointer"
                    >
                      Сбросить RPG прогресс
                    </button>
                  </div>
                </div>
              )}

              {/* Animated City Bus Transit Overlay */}
              {busTransitLabel && (
                <div className="absolute inset-2 z-30 bg-black/95 border-[3px] border-amber-300 p-4 font-mono text-white flex flex-col items-center justify-center gap-3">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                    <Bus className="w-5 h-5 animate-bounce" />
                    <span>ГОРОДСКОЙ АВТОБУС ФРАЙБЕРГА</span>
                  </div>
                  <div className="w-full max-w-xs h-8 bg-slate-900 border border-slate-700 relative overflow-hidden flex items-center px-3">
                    <div className="w-full border-t-2 border-dashed border-amber-300/60" />
                    <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-center">
                      <span className="px-2 py-0.5 bg-amber-400 text-black text-[10px] font-black animate-pulse">
                        РЕЙС -&gt; {busTransitLabel}
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Следующая остановка: {busTransitLabel}
                  </div>
                </div>
              )}

              {/* City Bus Stop Route Selector */}
              {busMenuOpen && (
                <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-amber-300 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0">
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Bus className="w-4 h-4" />
                      <span>АВТОБУС ФРАЙБЕРГА · ВЫБОР ОСТАНОВКИ</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setBusMenuOpen(false)}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      [O] Закрыть
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
                    {RPG_BUS_STOPS.map((stop) => {
                      const isHere = stop.id === save.mapId;
                      return (
                        <button
                          key={stop.id}
                          type="button"
                          onClick={() => handleBoardBusStop(stop)}
                          className={`p-2 border text-left transition-colors cursor-pointer ${
                            isHere
                              ? 'border-emerald-400 bg-emerald-950/35'
                              : 'border-slate-700 hover:border-amber-300 bg-slate-900/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                            <span className="text-amber-200 truncate">{stop.title}</span>
                            <span className="text-[9px] px-1.5 py-0.5 border border-slate-600 text-slate-300 shrink-0">
                              {isHere ? 'ВЫ ЗДЕСЬ' : stop.tag}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {stop.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Denis 3-Topic Expert Overlay (10 Countries, Geopolitics, Tech & Smartphones) */}
              {denisAtlasOpen && (() => {
                const selectedCountry =
                  DENIS_COUNTRIES.find((c) => c.id === selectedCountryId) ??
                  DENIS_COUNTRIES[0];
                const selectedTech =
                  DENIS_TECH_TOPICS.find((t) => t.id === selectedTechId) ??
                  DENIS_TECH_TOPICS[0];
                return (
                  <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-cyan-300 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0 gap-2">
                      <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                        {denisTopicTab === 'tech' ? (
                          <Cpu className="w-4 h-4 shrink-0" />
                        ) : (
                          <Globe2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>ДЕНИС · 3 ТЕМЫ ЭКСПЕРТА</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setDenisAtlasOpen(false)}
                        className="text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
                      >
                        [O] Закрыть
                      </button>
                    </div>

                    {/* 3 Expert Topic Tabs */}
                    <div className="grid grid-cols-3 gap-1 shrink-0">
                      {[
                        { id: 'geo' as const, label: '1. 10 Стран' },
                        { id: 'geopolitics' as const, label: '2. Геополитика' },
                        { id: 'tech' as const, label: '3. Смартфоны и чипы' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            freibergAudio.playSelect();
                            setDenisTopicTab(tab.id);
                          }}
                          className={`px-2 py-1 border text-[10px] font-bold cursor-pointer ${
                            denisTopicTab === tab.id
                              ? 'border-amber-300 bg-amber-500/20 text-amber-200'
                              : 'border-slate-700 bg-slate-900 text-slate-300'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {denisTopicTab === 'tech' ? (
                      <>
                        <div className="flex flex-wrap gap-1">
                          {DENIS_TECH_TOPICS.map((topic) => (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() => {
                                freibergAudio.playSelect();
                                setSelectedTechId(topic.id);
                              }}
                              className={`px-2 py-1 border text-[10px] font-bold cursor-pointer ${
                                selectedTech.id === topic.id
                                  ? 'border-cyan-300 bg-cyan-500/20 text-cyan-200'
                                  : 'border-slate-700 bg-slate-900 text-slate-300'
                              }`}
                            >
                              {topic.badge}
                            </button>
                          ))}
                        </div>
                        <div className="border border-slate-700 bg-slate-900/75 p-2.5 space-y-1.5 text-[11px]">
                          <div className="text-xs sm:text-sm font-black text-amber-300">
                            {selectedTech.title}
                          </div>
                          <p className="text-slate-200 leading-relaxed">
                            {selectedTech.summary}
                          </p>
                          <ul className="space-y-1 text-[10px] text-cyan-100/95">
                            {selectedTech.highlights.map((line) => (
                              <li key={line}>• {line}</li>
                            ))}
                          </ul>
                          <div className="pt-1 border-t border-slate-800 text-[10px] text-emerald-300">
                            <strong>Совет Дениса: </strong>
                            {selectedTech.denisTip}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-1">
                          {DENIS_COUNTRIES.map((country) => (
                            <button
                              key={country.id}
                              type="button"
                              onClick={() => {
                                freibergAudio.playSelect();
                                setSelectedCountryId(country.id);
                              }}
                              className={`px-2 py-1 border text-[10px] font-bold cursor-pointer ${
                                selectedCountry.id === country.id
                                  ? 'border-cyan-300 bg-cyan-500/20 text-cyan-200'
                                  : 'border-slate-700 bg-slate-900 text-slate-300'
                              }`}
                            >
                              {country.name}
                            </button>
                          ))}
                        </div>
                        <div className="border border-slate-700 bg-slate-900/70 p-2.5 space-y-1.5 text-[11px]">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-sm font-black text-amber-300">
                              {selectedCountry.name}
                            </span>
                            <span className="text-[10px] text-cyan-300">
                              Столица: {selectedCountry.capital} · {selectedCountry.region}
                            </span>
                          </div>
                          {denisTopicTab === 'geo' ? (
                            <>
                              <p className="text-slate-200 leading-relaxed">
                                <strong className="text-emerald-300">География: </strong>
                                {selectedCountry.geographyFact}
                              </p>
                              <p className="text-slate-200 leading-relaxed">
                                <strong className="text-amber-200">История: </strong>
                                {selectedCountry.historyFact}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-slate-200 leading-relaxed">
                                <strong className="text-cyan-300">Геополитика и роль в мире: </strong>
                                {selectedCountry.geopoliticsFact}
                              </p>
                              <p className="text-slate-300 leading-relaxed text-[10px]">
                                <strong className="text-amber-200">Исторический контекст: </strong>
                                {selectedCountry.historyFact}
                              </p>
                            </>
                          )}
                        </div>
                      </>
                    )}

                    <div className="flex justify-end gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setDenisAtlasOpen(false);
                          setQuizIndex(0);
                          setQuizFeedback(null);
                          setDenisQuizOpen(true);
                        }}
                        className="px-3 py-1.5 border border-amber-300 bg-amber-500/20 text-amber-200 text-[11px] font-bold cursor-pointer"
                      >
                        Пройти викторину Дениса
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Denis Geography & History Quiz Overlay */}
              {denisQuizOpen && (() => {
                const q = DENIS_QUIZ_QUESTIONS[quizIndex % DENIS_QUIZ_QUESTIONS.length];
                const claimKey = `quiz_q_${q.id}`;
                const alreadyClaimedQ = (save.claimedEvents ?? []).includes(claimKey);
                return (
                  <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-amber-300 p-3 font-mono text-white flex flex-col justify-between gap-2 overflow-y-auto">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                        <span className="text-xs font-bold text-amber-300">
                          ВИКТОРИНА ДЕНИСА · ВОПРОС {quizIndex + 1}/{DENIS_QUIZ_QUESTIONS.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDenisQuizOpen(false)}
                          className="text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          [O] Закрыть
                        </button>
                      </div>
                      <div className="text-[10px] text-cyan-300 font-bold">
                        Тема: {q.countryName} · Награда:{' '}
                        {alreadyClaimedQ
                          ? 'уже получена (тренировка)'
                          : `+${q.rewardCoins} € и +${q.rewardExp} EXP`}
                      </div>
                      <p className="text-xs font-bold text-white leading-relaxed">
                        {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {q.options.map((opt, idx) => (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizFeedback !== null}
                            onClick={() => {
                              const isCorrect = idx === q.correctIndex;
                              if (isCorrect) {
                                if (!alreadyClaimedQ) {
                                  const prevLv = getLevelSpecForExp(save.exp).level;
                                  const nextLv = getLevelSpecForExp(save.exp + q.rewardExp);
                                  if (nextLv.level > prevLv) freibergAudio.playLevelUp();
                                  freibergAudio.playRewardSfx();
                                  setSave((prev) => ({
                                    ...prev,
                                    coins: prev.coins + q.rewardCoins,
                                    exp: prev.exp + q.rewardExp,
                                    hp:
                                      nextLv.level > prevLv
                                        ? nextLv.maxHp
                                        : Math.min(nextLv.maxHp, prev.hp),
                                    claimedEvents: Array.from(
                                      new Set([
                                        ...(prev.claimedEvents ?? []),
                                        claimKey,
                                        'denis_quiz_done',
                                      ])
                                    ),
                                  }));
                                  setQuizFeedback({
                                    correct: true,
                                    text: `Верно! Денис жмёт руку: +${q.rewardCoins} € и +${q.rewardExp} EXP!`,
                                  });
                                } else {
                                  freibergAudio.playSelect();
                                  setQuizFeedback({
                                    correct: true,
                                    text: 'Точно в цель! Награда за этот вопрос уже в кармане.',
                                  });
                                }
                              } else {
                                freibergAudio.playCancel();
                                setQuizFeedback({
                                  correct: false,
                                  text: `Мимо! Правильный ответ: ${q.options[q.correctIndex]}.`,
                                });
                              }
                            }}
                            className="min-h-[36px] px-2.5 border border-slate-700 hover:border-amber-300 text-left text-[11px] font-bold cursor-pointer disabled:opacity-65"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {quizFeedback && (
                        <div
                          className={`p-2 border text-[11px] font-bold ${
                            quizFeedback.correct
                              ? 'border-emerald-400 bg-emerald-950/35 text-emerald-200'
                              : 'border-rose-400 bg-rose-950/35 text-rose-200'
                          }`}
                        >
                          {quizFeedback.text}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDenisQuizOpen(false);
                          setDenisAtlasOpen(true);
                        }}
                        className="px-2.5 py-1 border border-cyan-400/60 text-cyan-200 text-[10px] font-bold cursor-pointer"
                      >
                        Открыть 3 темы Дениса
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setQuizFeedback(null);
                          setQuizIndex((prev) => (prev + 1) % DENIS_QUIZ_QUESTIONS.length);
                        }}
                        className="px-3 py-1 border border-amber-300 bg-amber-500/20 text-amber-200 text-[11px] font-bold cursor-pointer"
                      >
                        Следующий вопрос
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Chinese Restaurant Mandarin-Only Menu Overlay */}
              {chineseMenuOpen && (() => {
                const orderDishFromChineseMenu = (
                  dish: (typeof CHINESE_MENU_DISHES)[number],
                  overrideCoins?: number
                ) => {
                  const cost = overrideCoins ?? dish.priceCoins;
                  if (save.coins < cost) {
                    freibergAudio.playCancel();
                    showToast(`Нужно ${cost} €!`);
                    return;
                  }
                  freibergAudio.playChineseGong();
                  freibergAudio.playRewardSfx();
                  setSave((prev) => ({
                    ...prev,
                    coins: prev.coins - cost,
                    inventory: {
                      ...prev.inventory,
                      [dish.id]: (prev.inventory[dish.id] ?? 0) + 1,
                    },
                    claimedEvents: (prev.claimedEvents ?? []).includes('chinese_ordered')
                      ? prev.claimedEvents
                      : [...(prev.claimedEvents ?? []), 'chinese_ordered'],
                  }));
                  setChineseLastResult({
                    mandarin: dish.mandarinLabel,
                    reply: dish.waiterReplyMandarin,
                    outcome: dish.funnyOutcome,
                  });
                  showToast(`Заказано: ${dish.mandarinLabel}`);
                };

                const displayedDishes = chineseDeckOrder
                  .map((idx) => CHINESE_MENU_DISHES[idx])
                  .filter((d): d is (typeof CHINESE_MENU_DISHES)[number] => Boolean(d));

                return (
                  <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-rose-400 p-3 font-mono text-white flex flex-col justify-between gap-2 overflow-y-auto">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-rose-500/40 pb-1.5">
                        <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                          <Utensils className="w-4 h-4" />
                          <span>菜单 · 中餐馆 (Только китайские иероглифы!)</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setChineseMenuOpen(false)}
                          className="text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          [O] Закрыть
                        </button>
                      </div>
                      <div className="px-2.5 py-1.5 border border-amber-400/50 bg-rose-950/30 text-[11px] text-amber-200 flex items-center justify-between gap-2 flex-wrap">
                        <span>服务员 Чен: «欢迎光临！请问您想点什么菜？»</span>
                        <button
                          type="button"
                          onClick={() => {
                            const randomDish =
                              CHINESE_MENU_DISHES[
                                Math.floor(Math.random() * CHINESE_MENU_DISHES.length)
                              ];
                            orderDishFromChineseMenu(randomDish, 18);
                          }}
                          className="px-2.5 py-1 border border-amber-300 bg-amber-500/25 hover:bg-amber-500/35 text-amber-100 text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Shuffle className="w-3 h-3" />
                          <span>随便点！Наугад (18 €)</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {displayedDishes.map((dish) => (
                          <button
                            key={dish.id}
                            type="button"
                            onClick={() => orderDishFromChineseMenu(dish)}
                            className="min-h-[38px] px-3 py-1.5 border border-rose-500/60 hover:border-amber-300 bg-rose-950/20 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-sm font-black text-amber-200 tracking-wider">
                              {dish.mandarinLabel}
                            </span>
                            <span className="text-[11px] font-bold text-yellow-300">
                              {dish.priceCoins} €
                            </span>
                          </button>
                        ))}
                      </div>
                      {chineseLastResult && (
                        <div className="p-2 border border-amber-300/70 bg-black/80 space-y-1 text-[11px]">
                          <div className="text-rose-300 font-bold">
                            Чен ({chineseLastResult.mandarin}): «{chineseLastResult.reply}»
                          </div>
                          <div className="text-emerald-300">{chineseLastResult.outcome}</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Artem Space & Astronomy Encyclopedia Overlay */}
              {artemSpaceOpen && (() => {
                const selectedTopic =
                  ARTEM_SPACE_TOPICS.find((t) => t.id === selectedArtemTopicId) ??
                  ARTEM_SPACE_TOPICS[0];
                return (
                  <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-indigo-400 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0 gap-2">
                      <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>АРТЁМ «УМНИК №2» · КОСМОС И ВСЕЛЕННАЯ</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setArtemSpaceOpen(false)}
                        className="text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
                      >
                        [O] Закрыть
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {ARTEM_SPACE_TOPICS.map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            freibergAudio.playSelect();
                            setSelectedArtemTopicId(topic.id);
                          }}
                          className={`px-2 py-1 border text-[10px] font-bold cursor-pointer ${
                            selectedTopic.id === topic.id
                              ? 'border-indigo-300 bg-indigo-500/25 text-indigo-200'
                              : 'border-slate-700 bg-slate-900 text-slate-300'
                          }`}
                        >
                          {topic.badge}
                        </button>
                      ))}
                    </div>

                    <div className="border border-slate-700 bg-slate-900/75 p-2.5 space-y-1.5 text-[11px]">
                      <div className="text-xs sm:text-sm font-black text-amber-300">
                        {selectedTopic.title}
                      </div>
                      <p className="text-slate-200 leading-relaxed">
                        {selectedTopic.summary}
                      </p>
                      <ul className="space-y-1 text-[10px] text-indigo-100/95">
                        {selectedTopic.facts.map((fact) => (
                          <li key={fact}>• {fact}</li>
                        ))}
                      </ul>
                      <div className="pt-1 border-t border-slate-800 text-[10px] text-emerald-300">
                        <strong>Заметка Артёма: </strong>
                        {selectedTopic.artemTip}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setArtemSpaceOpen(false);
                          setArtemQuizIndex(0);
                          setArtemQuizFeedback(null);
                          setArtemQuizOpen(true);
                        }}
                        className="px-3 py-1.5 border border-amber-300 bg-amber-500/20 text-amber-200 text-[11px] font-bold cursor-pointer"
                      >
                        Пройти космический квиз
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Artem Space Quiz Overlay */}
              {artemQuizOpen && (() => {
                const q = ARTEM_SPACE_QUIZ[artemQuizIndex % ARTEM_SPACE_QUIZ.length];
                const claimKey = `artem_quiz_q_${q.id}`;
                const alreadyClaimedQ = (save.claimedEvents ?? []).includes(claimKey);
                return (
                  <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-indigo-400 p-3 font-mono text-white flex flex-col justify-between gap-2 overflow-y-auto">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                        <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>
                            КВИЗ АРТЁМА · ВОПРОС {artemQuizIndex + 1}/{ARTEM_SPACE_QUIZ.length}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setArtemQuizOpen(false)}
                          className="text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          [O] Закрыть
                        </button>
                      </div>
                      <div className="text-[10px] text-cyan-300 font-bold">
                        Раздел: {q.topicName} · Награда:{' '}
                        {alreadyClaimedQ
                          ? 'уже получена (тренировка)'
                          : `+${q.rewardCoins} € и +${q.rewardExp} EXP`}
                      </div>
                      <p className="text-xs font-bold text-white leading-relaxed">
                        {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {q.options.map((opt, idx) => (
                          <button
                            key={opt}
                            type="button"
                            disabled={artemQuizFeedback !== null}
                            onClick={() => {
                              const isCorrect = idx === q.correctIndex;
                              if (isCorrect) {
                                if (!alreadyClaimedQ) {
                                  const prevLv = getLevelSpecForExp(save.exp).level;
                                  const nextLv = getLevelSpecForExp(save.exp + q.rewardExp);
                                  if (nextLv.level > prevLv) freibergAudio.playLevelUp();
                                  freibergAudio.playRewardSfx();
                                  setSave((prev) => ({
                                    ...prev,
                                    coins: prev.coins + q.rewardCoins,
                                    exp: prev.exp + q.rewardExp,
                                    hp:
                                      nextLv.level > prevLv
                                        ? nextLv.maxHp
                                        : Math.min(nextLv.maxHp, prev.hp),
                                    claimedEvents: Array.from(
                                      new Set([
                                        ...(prev.claimedEvents ?? []),
                                        claimKey,
                                      ])
                                    ),
                                  }));
                                  setArtemQuizFeedback({
                                    correct: true,
                                    text: `Точно в орбиту! Артём жмёт руку: +${q.rewardCoins} € и +${q.rewardExp} EXP!`,
                                  });
                                } else {
                                  freibergAudio.playSelect();
                                  setArtemQuizFeedback({
                                    correct: true,
                                    text: 'Верно! Награда за этот космический вопрос уже у тебя.',
                                  });
                                }
                              } else {
                                freibergAudio.playCancel();
                                setArtemQuizFeedback({
                                  correct: false,
                                  text: `Мимо! Правильный ответ: ${q.options[q.correctIndex]}.`,
                                });
                              }
                            }}
                            className="min-h-[36px] px-2.5 border border-slate-700 hover:border-indigo-300 text-left text-[11px] font-bold cursor-pointer disabled:opacity-65"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {artemQuizFeedback && (
                        <div
                          className={`p-2 border text-[11px] font-bold ${
                            artemQuizFeedback.correct
                              ? 'border-emerald-400 bg-emerald-950/35 text-emerald-200'
                              : 'border-rose-400 bg-rose-950/35 text-rose-200'
                          }`}
                        >
                          {artemQuizFeedback.text}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setArtemQuizOpen(false);
                          setArtemSpaceOpen(true);
                        }}
                        className="px-2.5 py-1 border border-indigo-400/60 text-indigo-200 text-[10px] font-bold cursor-pointer"
                      >
                        Энциклопедия Артёма
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setArtemQuizFeedback(null);
                          setArtemQuizIndex((prev) => (prev + 1) % ARTEM_SPACE_QUIZ.length);
                        }}
                        className="px-3 py-1 border border-amber-300 bg-amber-500/20 text-amber-200 text-[11px] font-bold cursor-pointer"
                      >
                        Следующий вопрос
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Freiberg Secret Lore Archive Modal */}
              {loreArchiveOpen && (
                <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-cyan-400 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0">
                    <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>
                        АРХИВ ЛОРА ФРАЙБЕРГА ({(save.discoveredLoreIds ?? []).length}/{FREIBERG_LORE_NOTES.length})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLoreArchiveOpen(false)}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      [O] Закрыть
                    </button>
                  </div>
                  <div className="space-y-1.5 overflow-y-auto pr-0.5">
                    {FREIBERG_LORE_NOTES.map((note) => {
                      const found = (save.discoveredLoreIds ?? []).includes(note.id);
                      return (
                        <div
                          key={note.id}
                          className={`p-2 border text-[11px] space-y-1 ${
                            found
                              ? 'border-cyan-400/70 bg-cyan-950/25'
                              : 'border-slate-800 bg-slate-900/55 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-200">{note.title}</span>
                            <span className="text-[9px] text-cyan-300 shrink-0">
                              {note.locationLabel}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-200 leading-relaxed">
                            {found
                              ? note.text
                              : 'Записка ещё не найдена. Осмотри светящийся листок в этой локации!'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quest Log Overlay Inside CRT */}
              {questLogOpen && (
                <div className="absolute inset-2 z-20 bg-black/96 border-[3px] border-amber-300 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0 gap-2">
                    <span className="text-xs font-bold text-amber-300">
                      КВЕСТ-ЛОГ ФРАЙБЕРГА ({completedQuestsCount}/{RPG_QUEST_LOG.length})
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setQuestLogOpen(false);
                          setLoreArchiveOpen(true);
                        }}
                        className="px-2 py-0.5 border border-cyan-400/70 bg-cyan-950/50 text-cyan-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Лор {(save.discoveredLoreIds ?? []).length}/{FREIBERG_LORE_NOTES.length}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestLogOpen(false)}
                        className="text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        [Q / O] Закрыть
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5 overflow-y-auto pr-0.5">
                    {RPG_QUEST_LOG.map((quest) => {
                      const done = quest.isCompleted(save);
                      return (
                        <div
                          key={quest.id}
                          className={`p-2 border text-[11px] space-y-1 ${
                            done
                              ? 'border-emerald-500/60 bg-emerald-950/25'
                              : quest.kind === 'story'
                              ? 'border-amber-400/50 bg-amber-950/15'
                              : 'border-slate-700 bg-slate-900/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              {done && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              )}
                              <span>{quest.title}</span>
                            </span>
                            <span
                              className={`text-[9px] px-1.5 py-0.5 border font-bold shrink-0 ${
                                done
                                  ? 'border-emerald-400 text-emerald-300'
                                  : quest.kind === 'story'
                                  ? 'border-amber-400 text-amber-200'
                                  : 'border-cyan-500/60 text-cyan-300'
                              }`}
                            >
                              {done
                                ? 'ВЫПОЛНЕН'
                                : quest.kind === 'story'
                                ? 'СЮЖЕТ'
                                : 'ПОБОЧНЫЙ'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 leading-snug">
                            {quest.description}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[9px] text-slate-400">
                            <span>Локация: {quest.location}</span>
                            <span className="text-amber-300 font-bold">
                              Награда: {quest.rewardText}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* World Map / Fast Travel Overlay */}
              {worldMapOpen && (
                <div className="absolute inset-2 z-25 bg-black/96 border-[3px] border-sky-400 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0 gap-2">
                    <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>КАРТА МИРА И ДРЕЗДЕНА · БЫСТРЫЙ ПЕРЕЕЗД</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setWorldMapOpen(false)}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
                    >
                      [O] Закрыть
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
                    {WORLD_MAP_LOCATIONS.map((entry) => {
                      const isHere = entry.id === save.mapId;
                      const isUnlocked =
                        !entry.requiresUnlock ||
                        (save.unlockedDestinations ?? []).includes(entry.id);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => handleWorldFastTravel(entry)}
                          className={`p-2 border text-left transition-colors cursor-pointer ${
                            isHere
                              ? 'border-emerald-400 bg-emerald-950/35'
                              : isUnlocked
                              ? 'border-slate-700 hover:border-sky-300 bg-slate-900/65'
                              : 'border-slate-800 bg-slate-950/65 opacity-75 hover:border-amber-400/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                            <span className="text-amber-200 truncate flex items-center gap-1">
                              {entry.requiresUnlock && <Plane className="w-3 h-3 text-sky-300 shrink-0" />}
                              <span className="truncate">{entry.title}</span>
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 border border-slate-600 text-slate-300 shrink-0">
                              {isHere ? 'ЗДЕСЬ' : isUnlocked ? entry.tag : 'БИЛЕТ DRS'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {entry.region}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* FNaF CCTV Security Camera Tablet Overlay */}
              {cctvOpen && (
                <div className="absolute inset-2 z-25 bg-black/97 border-[3px] border-emerald-400 p-2.5 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-emerald-500/40 pb-1.5 shrink-0 gap-2">
                    <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <Camera className="w-4 h-4 shrink-0" />
                      <span>
                        ПЛАНШЕТ ОХРАНЫ CCTV · {FNAF_CAMERAS[cctvCamIndex]?.id ?? 'CAM 01'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCctvOpen(false)}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
                    >
                      [O] Закрыть
                    </button>
                  </div>
                  <div className="w-full max-w-[340px] mx-auto border-2 border-emerald-500/60 bg-black">
                    <canvas
                      ref={cctvCanvasRef}
                      width={320}
                      height={190}
                      style={{ imageRendering: 'pixelated' }}
                      className="w-full h-auto block"
                    />
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
                    {FNAF_CAMERAS.map((cam, idx) => (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => {
                          freibergAudio.playCameraSwitch();
                          setCctvCamIndex(idx);
                        }}
                        className={`px-1.5 py-1 border text-[10px] font-bold cursor-pointer ${
                          cctvCamIndex === idx
                            ? 'border-emerald-300 bg-emerald-500/25 text-emerald-200'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {cam.id}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px]">
                    <span className="text-slate-300 truncate">
                      {FNAF_CAMERAS[cctvCamIndex]?.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        freibergAudio.playCameraSwitch();
                        setCctvPingPulse(1);
                        showToast('Аудио-приманка прозвучала на камере!');
                      }}
                      className="px-2.5 py-1 border border-amber-300 bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>Аудио-приманка [X]</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Playable Mini-Arcade "STAR DODGE" Overlay */}
              {miniArcadeOpen && (
                <div className="absolute inset-2 z-25 bg-black/97 border-[3px] border-fuchsia-400 p-2.5 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-fuchsia-500/40 pb-1.5 shrink-0 gap-2">
                    <span className="text-xs font-bold text-fuchsia-300 flex items-center gap-1.5">
                      <Gamepad2 className="w-4 h-4 shrink-0" />
                      <span>МИНИ-АРКАДА: STAR DODGE</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMiniArcadeOpen(false)}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer shrink-0"
                    >
                      [O] Закрыть
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-bold px-1 tabular-nums">
                    <span className="text-amber-300">СЧЁТ: {miniArcadeScore}</span>
                    <span className="text-cyan-300">РЕКОРД: {save.arcadeBestScore ?? 0}</span>
                    <span className="text-rose-300">
                      ЖИЗНИ: {'♥'.repeat(Math.max(0, miniArcadeLives))}
                    </span>
                  </div>
                  <div className="relative w-full max-w-[340px] mx-auto border-2 border-fuchsia-500/70 bg-black">
                    <canvas
                      ref={miniArcadeCanvasRef}
                      width={320}
                      height={190}
                      style={{ imageRendering: 'pixelated' }}
                      className="w-full h-auto block"
                    />
                    {miniArcadeOver && (
                      <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center gap-2 p-3 text-center">
                        <div className="text-sm font-black text-rose-400">GAME OVER</div>
                        <div className="text-xs text-amber-200">
                          Итог: {miniArcadeScore} очков (+{Math.floor(miniArcadeScore / 15)} €)
                        </div>
                        <button
                          type="button"
                          onClick={startMiniArcade}
                          className="px-3 py-1.5 border border-amber-300 bg-amber-500/25 text-amber-200 text-xs font-bold cursor-pointer"
                        >
                          Играть ещё раз [X]
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          heldDirsRef.current.left = true;
                        }}
                        onPointerUp={() => {
                          heldDirsRef.current.left = false;
                        }}
                        onPointerLeave={() => {
                          heldDirsRef.current.left = false;
                        }}
                        className="px-4 py-1.5 border border-slate-600 bg-slate-800 active:bg-cyan-600 text-white font-bold cursor-pointer"
                      >
                        &lt; Влево
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          heldDirsRef.current.right = true;
                        }}
                        onPointerUp={() => {
                          heldDirsRef.current.right = false;
                        }}
                        onPointerLeave={() => {
                          heldDirsRef.current.right = false;
                        }}
                        className="px-4 py-1.5 border border-slate-600 bg-slate-800 active:bg-cyan-600 text-white font-bold cursor-pointer"
                      >
                        Вправо &gt;
                      </button>
                    </div>
                    <span className="text-slate-400 hidden sm:inline">
                      Собирай звёзды, избегай красных метеоритов!
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom PSP-Style Handheld Controls */}
        <div className="flex items-center justify-between gap-1 min-[390px]:gap-2 sm:gap-3 px-1 sm:px-4 pt-1 pb-0.5 touch-none overflow-hidden">
          {/* Left: Continuous D-Pad OR Analog Joystick */}
          {(save.controlMode ?? 'dpad') === 'joystick' ? (
            <div
              ref={joystickPadRef}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                const rect = e.currentTarget.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const maxR = rect.width * 0.36;
                const dx = e.clientX - cx;
                const dy = e.clientY - cy;
                const dist = Math.hypot(dx, dy);
                const clamped = Math.min(maxR, dist);
                const angle = Math.atan2(dy, dx);
                const kx = Math.cos(angle) * clamped;
                const ky = Math.sin(angle) * clamped;
                joystickVecRef.current = {
                  x: maxR > 0 ? kx / maxR : 0,
                  y: maxR > 0 ? ky / maxR : 0,
                  active: dist > 4,
                };
                setJoystickKnob({ x: kx, y: ky });
              }}
              onPointerMove={(e) => {
                if (!joystickVecRef.current.active && e.buttons === 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const maxR = rect.width * 0.36;
                const dx = e.clientX - cx;
                const dy = e.clientY - cy;
                const dist = Math.hypot(dx, dy);
                const clamped = Math.min(maxR, dist);
                const angle = Math.atan2(dy, dx);
                const kx = Math.cos(angle) * clamped;
                const ky = Math.sin(angle) * clamped;
                joystickVecRef.current = {
                  x: maxR > 0 ? kx / maxR : 0,
                  y: maxR > 0 ? ky / maxR : 0,
                  active: dist > 4,
                };
                setJoystickKnob({ x: kx, y: ky });
              }}
              onPointerUp={() => {
                joystickVecRef.current = { x: 0, y: 0, active: false };
                setJoystickKnob({ x: 0, y: 0 });
              }}
              onPointerCancel={() => {
                joystickVecRef.current = { x: 0, y: 0, active: false };
                setJoystickKnob({ x: 0, y: 0 });
              }}
              onLostPointerCapture={() => {
                joystickVecRef.current = { x: 0, y: 0, active: false };
                setJoystickKnob({ x: 0, y: 0 });
              }}
              aria-label="Аналоговый джойстик"
              className="relative w-[80px] h-[80px] min-[390px]:w-28 min-[390px]:h-28 sm:w-36 sm:h-36 shrink-0 rounded-full bg-slate-900 border-2 border-cyan-500/60 shadow-[inset_0_0_24px_rgba(0,0,0,0.9)] flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              <div className="absolute inset-4 rounded-full border border-slate-700/80 pointer-events-none" />
              <div
                style={{
                  transform: `translate(${joystickKnob.x}px, ${joystickKnob.y}px)`,
                }}
                className="w-9 h-9 min-[390px]:w-10 min-[390px]:h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-slate-600 to-slate-800 border-2 border-cyan-300 shadow-[0_4px_12px_rgba(0,0,0,0.8)] pointer-events-none flex items-center justify-center"
              >
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-cyan-400/80" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 grid-rows-3 w-[80px] h-[80px] min-[390px]:w-28 min-[390px]:h-28 sm:w-36 sm:h-36 shrink-0 gap-0.5 sm:gap-1">
              <div />
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  beginHoldDir('up');
                }}
                onPointerUp={() => endHoldDir('up')}
                onPointerCancel={() => endHoldDir('up')}
                onLostPointerCapture={() => endHoldDir('up')}
                aria-label="Вверх"
                className="rounded-t-xl bg-slate-800 active:bg-cyan-500 border border-slate-600 text-white font-bold text-sm flex items-center justify-center shadow-inner cursor-pointer"
              >
                ^
              </button>
              <div />
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  beginHoldDir('left');
                }}
                onPointerUp={() => endHoldDir('left')}
                onPointerCancel={() => endHoldDir('left')}
                onLostPointerCapture={() => endHoldDir('left')}
                aria-label="Влево"
                className="rounded-l-xl bg-slate-800 active:bg-cyan-500 border border-slate-600 text-white font-bold text-sm flex items-center justify-center shadow-inner cursor-pointer"
              >
                &lt;
              </button>
              <div className="rounded-md bg-slate-900 border border-slate-700 flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              </div>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  beginHoldDir('right');
                }}
                onPointerUp={() => endHoldDir('right')}
                onPointerCancel={() => endHoldDir('right')}
                onLostPointerCapture={() => endHoldDir('right')}
                aria-label="Вправо"
                className="rounded-r-xl bg-slate-800 active:bg-cyan-500 border border-slate-600 text-white font-bold text-sm flex items-center justify-center shadow-inner cursor-pointer"
              >
                &gt;
              </button>
              <div />
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  beginHoldDir('down');
                }}
                onPointerUp={() => endHoldDir('down')}
                onPointerCancel={() => endHoldDir('down')}
                onLostPointerCapture={() => endHoldDir('down')}
                aria-label="Вниз"
                className="rounded-b-xl bg-slate-800 active:bg-cyan-500 border border-slate-600 text-white font-bold text-sm flex items-center justify-center shadow-inner cursor-pointer"
              >
                v
              </button>
              <div />
            </div>
          )}

          {/* Center Legend & Control Mode Switch */}
          <div className="flex flex-col items-center text-center gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] font-mono text-slate-400 min-w-0 shrink">
            <div className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 font-bold tracking-widest hidden sm:block">
              ORETM PSP-90
            </div>
            <button
              type="button"
              onClick={() => {
                freibergAudio.playSelect();
                stopAllHeldDirs();
                const nextMode =
                  (save.controlMode ?? 'dpad') === 'dpad' ? 'joystick' : 'dpad';
                setSave((prev) => ({ ...prev, controlMode: nextMode }));
                showToast(
                  nextMode === 'joystick'
                    ? 'Управление: Аналоговый джойстик'
                    : 'Управление: Крестовина (D-Pad)'
                );
              }}
              className="px-1.5 min-[390px]:px-2 sm:px-2.5 py-1 rounded-lg border border-cyan-500/60 bg-slate-900 hover:border-amber-300 text-cyan-200 font-bold flex items-center gap-1 cursor-pointer max-w-full"
              title="Переключить Крестовину и Аналоговый джойстик"
            >
              <Gamepad2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">
                <span className="min-[390px]:hidden">
                  {(save.controlMode ?? 'dpad') === 'joystick' ? 'ДЖОЙ' : 'КРЕСТ'}
                </span>
                <span className="hidden min-[390px]:inline">
                  {(save.controlMode ?? 'dpad') === 'joystick' ? 'ДЖОЙСТИК' : 'КРЕСТОВИНА'}
                </span>
              </span>
            </button>
            <div className="hidden sm:block">WASD / Стрелки · Shift: Бег/Фокус</div>
            <div className="hidden sm:block">Z/Enter: Действие · H: Лечение · C/M</div>
          </div>

          {/* Right: PSP Action Diamond (Triangle, Square, Circle, Cross) */}
          <div className="grid grid-cols-3 grid-rows-3 w-[80px] h-[80px] min-[390px]:w-28 min-[390px]:h-28 sm:w-36 sm:h-36 shrink-0 gap-0.5 sm:gap-1">
            <div />
            <button
              type="button"
              onClick={() => {
                if (battleRef.current) return;
                freibergAudio.playSelect();
                setStatsOpen(false);
                setBagOpen((v) => !v);
              }}
              aria-label="Рюкзак (Треугольник)"
              title="Рюкзак"
              className="rounded-full bg-slate-800 active:bg-emerald-600 border-2 border-emerald-400/70 text-emerald-300 flex items-center justify-center cursor-pointer"
            >
              <svg viewBox="0 0 16 16" className="w-4 h-4">
                <polygon
                  points="8,3 13.5,13 2.5,13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div />
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                squareDidSprintRef.current = false;
                if (squareHoldTimerRef.current !== null) {
                  window.clearTimeout(squareHoldTimerRef.current);
                }
                squareHoldTimerRef.current = window.setTimeout(() => {
                  squareDidSprintRef.current = true;
                  shiftHeldRef.current = true;
                }, 220);
              }}
              onPointerUp={() => {
                if (squareHoldTimerRef.current !== null) {
                  window.clearTimeout(squareHoldTimerRef.current);
                  squareHoldTimerRef.current = null;
                }
                shiftHeldRef.current = false;
                if (!squareDidSprintRef.current && !battleRef.current) {
                  freibergAudio.playSelect();
                  setBagOpen(false);
                  setStatsOpen((v) => !v);
                }
                squareDidSprintRef.current = false;
              }}
              onPointerCancel={() => {
                if (squareHoldTimerRef.current !== null) {
                  window.clearTimeout(squareHoldTimerRef.current);
                  squareHoldTimerRef.current = null;
                }
                shiftHeldRef.current = false;
                squareDidSprintRef.current = false;
              }}
              onLostPointerCapture={() => {
                if (squareHoldTimerRef.current !== null) {
                  window.clearTimeout(squareHoldTimerRef.current);
                  squareHoldTimerRef.current = null;
                }
                shiftHeldRef.current = false;
              }}
              aria-label="Статус / Удержание: Бег и Фокус (Квадрат)"
              title="Нажатие: Статус · Удержание: Бег/Фокус"
              className="rounded-full bg-slate-800 active:bg-pink-600 border-2 border-pink-400/70 text-pink-300 flex items-center justify-center cursor-pointer"
            >
              <svg viewBox="0 0 16 16" className="w-4 h-4">
                <rect
                  x="3.5"
                  y="3.5"
                  width="9"
                  height="9"
                  rx="1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
            <div />
            <button
              type="button"
              onClick={handlePressCancel}
              aria-label="Назад / Отмена (Круг)"
              title="Отмена"
              className="rounded-full bg-slate-800 active:bg-rose-600 border-2 border-rose-400/70 text-rose-300 flex items-center justify-center cursor-pointer"
            >
              <svg viewBox="0 0 16 16" className="w-4 h-4">
                <circle
                  cx="8"
                  cy="8"
                  r="4.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
            <div />
            <button
              type="button"
              onClick={handlePressConfirm}
              aria-label="Действие / Атака (Крест)"
              title="Действие / Атака"
              className="rounded-full bg-slate-800 active:bg-sky-600 border-2 border-sky-400/80 text-sky-300 flex items-center justify-center shadow-[0_0_12px_rgba(56,189,248,0.28)] cursor-pointer"
            >
              <svg viewBox="0 0 16 16" className="w-4 h-4">
                <line
                  x1="3.5"
                  y1="3.5"
                  x2="12.5"
                  y2="12.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="12.5"
                  y1="3.5"
                  x2="3.5"
                  y2="12.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <div />
          </div>
        </div>
      </div>

      {/* Fullscreen Animated Денис.EXE Jumpscare Overlay */}
      {jumpscareState?.active && (
        <div
          className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-4 overflow-hidden select-none"
          role="alertdialog"
          aria-live="assertive"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.35),rgba(0,0,0,0.96))] animate-pulse"
          />
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255,0,0,0.16) 0px, rgba(255,0,0,0.16) 1px, transparent 1px, transparent 3px)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div className="relative z-10 flex flex-col items-center gap-3 max-w-lg w-full">
            <div className="flex items-center gap-2 text-rose-400 font-mono text-xs sm:text-sm font-black tracking-[0.22em] uppercase animate-pulse">
              <Skull className="w-5 h-5 text-rose-500" />
              <span>КРИТИЧЕСКОЕ ВТОРЖЕНИЕ · ДЕНИС.EXE</span>
              <Skull className="w-5 h-5 text-rose-500" />
            </div>
            <canvas
              ref={jumpscareCanvasRef}
              width={480}
              height={360}
              style={{ imageRendering: 'pixelated' }}
              className="w-full max-w-[460px] h-auto border-4 border-rose-600 shadow-[0_0_55px_rgba(225,29,72,0.85)] bg-black"
            />
            <div className="px-4 py-2 bg-black/90 border-2 border-rose-500 text-center font-mono text-sm sm:text-lg font-black text-rose-400 tracking-wider uppercase animate-bounce shadow-[0_0_24px_rgba(225,29,72,0.6)]">
              {jumpscareState.caption}
            </div>
          </div>
        </div>
      )}
      <FreibergPhoneModal
        open={phoneOpen}
        save={save}
        currentMapId={save.mapId}
        currentLocationTitle={currentMap.title}
        onClose={() => setPhoneOpen(false)}
        onCapturePhoto={handleCaptureWorldPhoto}
        onDeletePhoto={handleDeletePhonePhoto}
        onToggleLikePost={handleToggleSocialLike}
        onFastTravel={handlePhoneFastTravel}
      />
    </div>
  );
}
