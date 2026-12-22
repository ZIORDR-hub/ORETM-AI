import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  BookMarked,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  Heart,
  Image as ImageIcon,
  Lock,
  MapPin,
  MessageCircle,
  Plane,
  Signal,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  getLevelSpecForExp,
  RPG_BOSSES,
  RPG_QUEST_LOG,
  WORLD_FLIGHT_DESTINATIONS,
  WORLD_MAP_LOCATIONS,
} from '../utils/freibergRpgData';
import { freibergAudio } from '../utils/freibergRpgAudio';
import { drawPortraitToCanvas, PORTRAIT_SIZE } from '../utils/freibergRpgPixelArt';
import type {
  FreibergRpgSaveState,
  RpgBossId,
  RpgMapId,
  RpgMood,
  RpgPortraitId,
  ZiordrPhonePhoto,
} from '../utils/freibergRpgTypes';

type PhoneAppId = 'home' | 'camera' | 'cards' | 'map' | 'social';
type DexFilter = 'all' | 'unlocked' | 'bosses';

interface FreibergPhoneModalProps {
  open: boolean;
  save: FreibergRpgSaveState;
  currentMapId: RpgMapId;
  currentLocationTitle: string;
  onClose: () => void;
  onCapturePhoto: (caption?: string) => ZiordrPhonePhoto | null;
  onDeletePhoto: (photoId: string) => void;
  onToggleLikePost: (postId: string) => void;
  onFastTravel?: (mapId: RpgMapId) => void;
}

interface OreDexCard {
  id: string;
  name: string;
  role: string;
  district: string;
  portrait: RpgPortraitId;
  mood: RpgMood;
  kind: 'hero' | 'ally' | 'boss' | 'mystery';
  bio: string;
  secretHint: string;
  isDiscovered: (save: FreibergRpgSaveState) => boolean;
}

interface ZiordrSocialPost {
  id: string;
  authorName: string;
  handle: string;
  portrait: RpgPortraitId;
  mood: RpgMood;
  location: string;
  timeLabel: string;
  text: string;
  baseLikes: number;
  photo?: ZiordrPhonePhoto;
  tagLabel?: string;
}

function PhonePortraitCanvas({
  portrait,
  mood = 'neutral',
  dimmed = false,
}: {
  portrait: RpgPortraitId;
  mood?: RpgMood;
  dimmed?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawPortraitToCanvas(canvas, portrait, mood, {
      blinkClosed: false,
      mouthOpen: false,
    });
  }, [portrait, mood]);

  return (
    <canvas
      ref={canvasRef}
      width={PORTRAIT_SIZE}
      height={PORTRAIT_SIZE}
      style={{ imageRendering: 'pixelated' }}
      className={`w-11 h-11 rounded-xl border border-slate-700 bg-slate-950 shrink-0 ${
        dimmed ? 'grayscale contrast-125 opacity-45' : ''
      }`}
    />
  );
}

const OREDEX_CARDS: OreDexCard[] = [
  {
    id: 'card_armin',
    name: 'Армин',
    role: 'Главный герой · Искатель ORETM',
    district: 'Чайковского, д. 6 / Фрайберг',
    portrait: 'hero',
    mood: 'happy',
    kind: 'hero',
    bio: 'Вооружён очками, чёрным худи, упорством и карманным телефоном ZIORDR. Разбирает заговоры во Фрайберге и подрабатывает в Kebab Haus.',
    secretHint: 'Начальный профиль владельца телефона.',
    isDiscovered: () => true,
  },
  {
    id: 'card_max',
    name: 'Макс',
    role: 'Друг из Казахстана · Знаток Обермаркта',
    district: 'Центр Фрайберга',
    portrait: 'npc_puffer',
    mood: 'happy',
    kind: 'ally',
    bio: 'Носит тёплый пуховик даже в -20°C, угощает горячим пуншем «Обермаркт» и всегда подскажет дорогу к главным точкам города.',
    secretHint: 'Поговори с Максом на площади Обермаркт.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('fg_npc_puffer') ||
      (s.claimedEvents ?? []).includes('puffer_snack'),
  },
  {
    id: 'card_mateo',
    name: 'Матео',
    role: 'Уличный смельчак Обермаркта',
    district: 'Ярмарка · Центр Фрайберга',
    portrait: 'mateo',
    mood: 'smirk',
    kind: 'ally',
    bio: 'Знает все слухи саксонской ярмарки и ценит решительных путешественников — за смелость даёт постоянный бонус +1 ATK.',
    secretHint: 'Встреть Матео рядом с ёлкой на площади Фрайберга.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('fg_npc_mateo') ||
      (s.claimedEvents ?? []).includes('mateo_dare'),
  },
  {
    id: 'card_denis_play',
    name: 'Денис «PLAY +»',
    role: 'Про-геймер и тренер по боссам',
    district: 'Офис ZIORDR Studio',
    portrait: 'npc_gamer',
    mood: 'happy',
    kind: 'ally',
    bio: 'Мастер уклонения и режима фокуса. Выдаёт мощнейший бонус +5 ATK и 45 € за первую победу над боссом.',
    secretHint: 'Посети ZIORDR Studio и поговори с Денисом «PLAY +».',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('zi_npc_gamer') ||
      (s.claimedEvents ?? []).includes('gamer_quest'),
  },
  {
    id: 'card_denis_geo',
    name: 'Денис (Знаток 10 стран)',
    role: 'Энциклопедист географии, техники и политики',
    district: 'Район Армина и Дениса',
    portrait: 'denis',
    mood: 'smirk',
    kind: 'ally',
    bio: 'Готов часами рассказывать о Казахстане, Турции, Китае и современных SoC-чипах. Главное — не шути оскорбительно про страны.',
    secretHint: 'Найди дом Дениса в южном районе Фрайберга.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('ad_npc_denis') ||
      (s.metNpcIds ?? []).includes('dh_npc_denis') ||
      (s.claimedEvents ?? []).includes('denis_quiz_done'),
  },
  {
    id: 'card_artem',
    name: 'Артём «Умник №2»',
    role: 'Астроном и штурман ракет',
    district: 'Район / Скейт-парк',
    portrait: 'artem',
    mood: 'happy',
    kind: 'ally',
    bio: 'Хранит в голове каталог чёрных дыр, орбитальную механику и помогает Армину в финальном штурме 4-го этажа.',
    secretHint: 'Пообщайся с Артёмом и проверь его космический квиз.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).some((id) => id.includes('artem')) ||
      (s.claimedEvents ?? []).some((e) => e.startsWith('artem_quiz')),
  },
  {
    id: 'card_timofey',
    name: 'Тимофей',
    role: 'Душа компании Фридебурга',
    district: 'Фридебург · Снежный квартал',
    portrait: 'timofey',
    mood: 'happy',
    kind: 'ally',
    bio: 'Поддержит боевой дух шуткой про Каказявру, подарит свежий Айран и зарядит 15 € на дорогу.',
    secretHint: 'Дойди до Фридебурга и поговори с Тимофеем.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).some((id) => id.includes('timofey')) ||
      (s.claimedEvents ?? []).includes('timofey_gift'),
  },
  {
    id: 'card_mehmed',
    name: 'Мехмед',
    role: 'Шеф-повар у вертела Kebab Haus',
    district: 'Kebab Haus · Фрайберг',
    portrait: 'mehmed',
    mood: 'happy',
    kind: 'ally',
    bio: 'Крутит лучший дёнер в Саксонии. Всегда рад позвать Армина на оплачиваемую смену у гриля (+22 € за смену).',
    secretHint: 'Зайди в Kebab Haus и поприветствуй Мехмеда.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('kh_npc_mehmed') ||
      (s.workedKebabShifts ?? 0) > 0,
  },
  {
    id: 'card_recep',
    name: 'Реджеп',
    role: 'Директор и спонсор Kebab Haus',
    district: 'Kebab Haus · Прилавок',
    portrait: 'recep',
    mood: 'smirk',
    kind: 'ally',
    bio: 'Управляет легендарной кебабной Фрайберга, ездит на чёрном седане и выписывает Армину зарплату и VIP-Кебаб.',
    secretHint: 'Поговори с директором Реджепом у кассы Kebab Haus.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('kh_npc_recep') ||
      (s.claimedEvents ?? []).includes('recep_vip_kebab') ||
      (s.workedKebabShifts ?? 0) > 0,
  },
  {
    id: 'card_dima_babka',
    name: 'Дима и Бабка с веником',
    role: 'Гроза подъезда 4-го этажа',
    district: 'Подъезд и двор Жени',
    portrait: 'babka',
    mood: 'angry',
    kind: 'mystery',
    bio: 'Если позвонить в домофон 5 раз подряд или устроить шум в подъезде, на пути встанет легендарная Бабка со своим веником.',
    secretHint: 'Проверь домофон во дворе Жени.',
    isDiscovered: (s) =>
      (s.intercomRingCount ?? 0) >= 1 ||
      (s.unlockedEndings ?? []).includes('ending_3_babka') ||
      (s.metNpcIds ?? []).some((id) => id.includes('dima') || id.includes('babka')),
  },
  {
    id: 'card_captain_viktor',
    name: 'Капитан Виктор',
    role: 'Командир авиалайнера ORETM Air',
    district: 'Аэропорт Дрездена (DRS)',
    portrait: 'pilot',
    mood: 'happy',
    kind: 'ally',
    bio: 'Пилотирует рейсы из Дрездена в Стамбул, Мадрид, Шанхай, Алматы и Нью-Йорк с панорамным видом на облака.',
    secretHint: 'Доберись до Аэропорта Дрездена или соверши перелёт.',
    isDiscovered: (s) =>
      (s.metNpcIds ?? []).includes('da_pilot_captain') ||
      (s.unlockedDestinations ?? []).length > 0,
  },
  {
    id: 'card_office_chief',
    name: RPG_BOSSES.office_chief.name,
    role: 'Босс №1 · Бюрократия ZIORDR',
    district: 'ZIORDR Studio',
    portrait: 'boss_chief',
    mood: 'angry',
    kind: 'boss',
    bio: RPG_BOSSES.office_chief.introLine,
    secretHint: 'Победи Начальника офиса в ZIORDR Studio.',
    isDiscovered: (s) =>
      (s.defeatedBosses as RpgBossId[]).includes('office_chief') ||
      (s.metNpcIds ?? []).some((id) => id.includes('chief')),
  },
  {
    id: 'card_overheated_server',
    name: RPG_BOSSES.overheated_server.name,
    role: 'Босс №2 · Серверная стойка 99°C',
    district: 'ZIORDR Studio',
    portrait: 'boss_server',
    mood: 'angry',
    kind: 'boss',
    bio: RPG_BOSSES.overheated_server.introLine,
    secretHint: 'Победи или охлади Перегретый Сервер в ZIORDR Studio.',
    isDiscovered: (s) =>
      (s.defeatedBosses as RpgBossId[]).includes('overheated_server') ||
      (s.metNpcIds ?? []).some((id) => id.includes('server')),
  },
  {
    id: 'card_obermarkt_warden',
    name: RPG_BOSSES.obermarkt_warden.name,
    role: 'Босс №3 · Страж зимней площади',
    district: 'Обермаркт · Фрайберг',
    portrait: 'boss_warden',
    mood: 'serious',
    kind: 'boss',
    bio: RPG_BOSSES.obermarkt_warden.introLine,
    secretHint: 'Брось вызов Контролёру Обермаркта.',
    isDiscovered: (s) =>
      (s.defeatedBosses as RpgBossId[]).includes('obermarkt_warden') ||
      (s.metNpcIds ?? []).some((id) => id.includes('warden')),
  },
  {
    id: 'card_oretm_final',
    name: RPG_BOSSES.oretm_final.name,
    role: 'Финальный Босс · Протокол Чайковского 6',
    district: 'Чайковского, д. 6',
    portrait: 'oretm',
    mood: 'serious',
    kind: 'boss',
    bio: RPG_BOSSES.oretm_final.introLine,
    secretHint: 'Сразись с финальным боссом в доме на Чайковского 6.',
    isDiscovered: (s) =>
      (s.defeatedBosses as RpgBossId[]).includes('oretm_final') ||
      s.finalRewardGranted ||
      (s.metNpcIds ?? []).some((id) => id.includes('oretm')),
  },
  {
    id: 'card_denis_exe',
    name: 'Денис.EXE',
    role: 'Секретный Глитч-Босс',
    district: 'Искажённая реальность',
    portrait: 'denis_exe',
    mood: 'angry',
    kind: 'boss',
    bio: 'Пробуждается, если кто-то оскорбит географию и страны. Проводит жесткую викторину на выживание.',
    secretHint: 'Связано с секретной пасхалкой в диалоге с Денисом.',
    isDiscovered: (s) =>
      (s.defeatedBosses as RpgBossId[]).includes('denis_exe'),
  },
  {
    id: 'card_doors_entities',
    name: 'Rush & Screech (DOORS)',
    role: 'Сущности Хоррор-Отеля 001–010',
    district: 'Служебный лифт «Elbe Royal»',
    portrait: 'rush_entity',
    mood: 'angry',
    kind: 'mystery',
    bio: 'Когда мигает свет — прячься в шкаф от Rush. Если услышишь «Пссс» в темноте — немедленно отпугни Screech вспышкой [F]!',
    secretHint: 'Зайди в Хоррор-Отель DOORS через правый угол Отеля «Elbe Royal».',
    isDiscovered: (s) =>
      (s.doorsBestRoom ?? 0) >= 2 ||
      (s.claimedEvents ?? []).includes('doors_hotel_cleared'),
  },
];

export function FreibergPhoneModal({
  open,
  save,
  currentMapId,
  currentLocationTitle,
  onClose,
  onCapturePhoto,
  onDeletePhoto,
  onToggleLikePost,
  onFastTravel,
}: FreibergPhoneModalProps) {
  const [activeApp, setActiveApp] = useState<PhoneAppId>('home');
  const [dexFilter, setDexFilter] = useState<DexFilter>('all');
  const [selectedCardId, setSelectedCardId] = useState<string>(OREDEX_CARDS[0].id);
  const [photoCaption, setPhotoCaption] = useState('');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [cameraFlash, setCameraFlash] = useState(false);

  const levelSpec = useMemo(() => getLevelSpecForExp(save.exp), [save.exp]);
  const photos = save.phonePhotos ?? [];
  const likedSet = useMemo(
    () => new Set(save.likedSocialPostIds ?? []),
    [save.likedSocialPostIds]
  );

  const discoveredCardsCount = useMemo(
    () => OREDEX_CARDS.filter((c) => c.isDiscovered(save)).length,
    [save]
  );

  const completedQuestsCount = useMemo(
    () => RPG_QUEST_LOG.filter((q) => q.isCompleted(save)).length,
    [save]
  );

  const filteredCards = useMemo(() => {
    return OREDEX_CARDS.filter((card) => {
      if (dexFilter === 'unlocked') return card.isDiscovered(save);
      if (dexFilter === 'bosses') return card.kind === 'boss';
      return true;
    });
  }, [dexFilter, save]);

  const selectedCard = useMemo(
    () => OREDEX_CARDS.find((c) => c.id === selectedCardId) ?? OREDEX_CARDS[0],
    [selectedCardId]
  );

  const selectedPhoto = useMemo(
    () => photos.find((p) => p.id === selectedPhotoId) ?? null,
    [photos, selectedPhotoId]
  );

  const socialPosts = useMemo<ZiordrSocialPost[]>(() => {
    const posts: ZiordrSocialPost[] = [];
    const shifts = save.workedKebabShifts ?? 0;
    const defeatedCount = save.defeatedBosses.length;
    const destCount = (save.unlockedDestinations ?? []).length;
    const bestRoom = save.doorsBestRoom ?? 0;
    const endingsCount = (save.unlockedEndings ?? []).length;

    if (photos.length > 0) {
      const latest = photos[0];
      posts.push({
        id: `post_photo_${latest.id}`,
        authorName: 'Армин',
        handle: '@armin_main',
        portrait: 'hero',
        mood: 'happy',
        location: latest.locationName,
        timeLabel: 'Только что',
        text: latest.caption || `Сделал свежий снимок локации «${latest.locationName}» прямо на свой ZIORDR Phone!`,
        baseLikes: 14 + photos.length * 3,
        photo: latest,
        tagLabel: 'Снимок мира',
      });
    }

    if (endingsCount > 0) {
      posts.push({
        id: 'post_ending_legend',
        authorName: 'ORETM Chronicle',
        handle: '@freiberg_news',
        portrait: 'oretm',
        mood: 'surprised',
        location: 'Фрайберг · Центр',
        timeLabel: 'Сенсация',
        text: `Армин открыл концовок: ${endingsCount}/3! Говорят, после битвы на Чайковского 6 даже серверы ZIORDR наконец-то остыли.`,
        baseLikes: 88,
        tagLabel: 'Финал истории',
      });
    }

    if (shifts > 0) {
      posts.push({
        id: 'post_kebab_shift',
        authorName: 'Реджеп и Мехмед',
        handle: '@kebab_haus_fbg',
        portrait: 'recep',
        mood: 'happy',
        location: 'Kebab Haus · Фрайберг',
        timeLabel: 'Сегодня',
        text: `Армин уже отработал смен у нас на кухне: ${shifts}! Лучшая скорость нарезки дёнера и идеальная чистота кассы (+22 € за каждую смену).`,
        baseLikes: 29 + shifts * 4,
        tagLabel: `Смен: ${shifts}`,
      });
    }

    if (destCount > 0) {
      const destNames = WORLD_FLIGHT_DESTINATIONS.filter((d) =>
        (save.unlockedDestinations ?? []).includes(d.id)
      )
        .map((d) => `${d.flag} ${d.city}`)
        .join(', ');
      posts.push({
        id: 'post_world_travel',
        authorName: 'Денис (Знаток 10 стран)',
        handle: '@denis_geo',
        portrait: 'denis',
        mood: 'happy',
        location: 'Аэропорт DRS -> Мир',
        timeLabel: 'В пути',
        text: `Красавчик, Армин! Маршруты открыты: ${destNames}. Загляни потом на викторину — сверим заметки по странам!`,
        baseLikes: 37 + destCount * 5,
        tagLabel: `Стран: ${destCount}/5`,
      });
    }

    if (bestRoom >= 2) {
      posts.push({
        id: 'post_doors_survivor',
        authorName: 'Клара · Elbe Royal',
        handle: '@elbe_royal_dresden',
        portrait: 'receptionist',
        mood: 'surprised',
        location: 'Хоррор-Отель DOORS',
        timeLabel: 'Тревожно',
        text: `Невероятно... Кто-то реально спустился на старом лифте и дошёл до двери №${String(bestRoom).padStart(3, '0')}! Не забывайте прятаться в шкаф, когда мигает свет!`,
        baseLikes: 42 + bestRoom * 2,
        tagLabel: `Дверь ${String(bestRoom).padStart(3, '0')}`,
      });
    }

    if (defeatedCount > 0) {
      posts.push({
        id: 'post_play_plus',
        authorName: 'Денис «PLAY +»',
        handle: '@denis_playplus',
        portrait: 'npc_gamer',
        mood: 'smirk',
        location: 'ZIORDR Studio',
        timeLabel: 'Топ-игрок',
        text: `Побеждено боссов: ${defeatedCount}. Не забывайте зажимать Shift (или ФОКУС) в сложных атаках — сердце двигается плавнее и точнее!`,
        baseLikes: 31 + defeatedCount * 6,
      });
    }

    posts.push(
      {
        id: 'post_timofey_winter',
        authorName: 'Тимофей',
        handle: '@timofey_fbg',
        portrait: 'timofey',
        mood: 'happy',
        location: 'Фридебург · Снежный квартал',
        timeLabel: '2 ч. назад',
        text: 'Во Фридебурге снег хрустит идеально! Забегайте за свежим Айраном и не кормите Каказявру в сугробах 😂',
        baseLikes: 24,
      },
      {
        id: 'post_artem_sky',
        authorName: 'Артём «Умник №2»',
        handle: '@artem_cosmos',
        portrait: 'artem',
        mood: 'neutral',
        location: 'Обсерватория / Район',
        timeLabel: '3 ч. назад',
        text: 'Сегодня особенно ясно видны звёзды над Саксонией. Кто ещё не прошёл космический квиз — можно поднять солидно € и EXP!',
        baseLikes: 21,
      },
      {
        id: 'post_recep_promo',
        authorName: 'Kebab Haus Freiberg',
        handle: '@kebab_haus_fbg',
        portrait: 'mehmed',
        mood: 'happy',
        location: 'Kebab Haus · Центр',
        timeLabel: 'Всегда открыто',
        text: 'Нужны евро (€) на поезд в Дрезден, отель или авиабилеты? Подходи к Мехмеду или Реджепу на смену — платим +22 € сразу на руки!',
        baseLikes: 46,
      }
    );

    return posts;
  }, [photos, save]);

  if (!open) return null;

  const nowTime = new Date().toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleOpenApp = (app: PhoneAppId) => {
    freibergAudio.playSelect();
    setSelectedPhotoId(null);
    setActiveApp(app);
  };

  const handleTakeScreenshot = () => {
    const captured = onCapturePhoto(photoCaption.trim() || undefined);
    if (captured) {
      setCameraFlash(true);
      setPhotoCaption('');
      setSelectedPhotoId(captured.id);
      window.setTimeout(() => setCameraFlash(false), 260);
    }
  };

  return (
    <div
      data-npc-chat-ui="true"
      className="fixed inset-0 z-[145] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Смартфон ZIORDR Phone"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          freibergAudio.playCancel();
          onClose();
        }
      }}
    >
      {/* Handheld Smartphone Bezel */}
      <div className="relative w-full max-w-[400px] h-[min(90dvh,680px)] rounded-[32px] bg-gradient-to-b from-slate-800 via-slate-900 to-black p-2.5 border-2 border-slate-600/80 shadow-[0_24px_90px_rgba(0,0,0,0.9)] flex flex-col">
        {/* Inner OLED Screen */}
        <div className="relative flex-1 rounded-[24px] bg-slate-950 text-slate-100 overflow-hidden border border-slate-800 flex flex-col">
          {/* Shutter Flash */}
          {cameraFlash && (
            <div className="pointer-events-none absolute inset-0 z-50 bg-white/80 transition-opacity duration-200" />
          )}

          {/* Top Phone Status Bar */}
          <div className="px-4 py-2 bg-slate-900/95 border-b border-slate-800/90 flex items-center justify-between gap-2 text-[11px] font-medium shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {activeApp !== 'home' ? (
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playCancel();
                    setSelectedPhotoId(null);
                    setActiveApp('home');
                  }}
                  className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="На рабочий стол телефона"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Smartphone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              )}
              <span className="font-semibold text-slate-200 truncate">
                {activeApp === 'home'
                  ? 'ZIORDR 5G'
                  : activeApp === 'camera'
                  ? 'Камера и Альбом'
                  : activeApp === 'cards'
                  ? 'ORETM Dex'
                  : activeApp === 'map'
                  ? 'Карта и Тарифы (€)'
                  : 'ZIORDR Gram'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 tabular-nums">
              <span className="text-amber-300 font-bold">{save.coins} €</span>
              <span className="text-slate-400 hidden min-[360px]:inline">{nowTime}</span>
              <Signal className="w-3.5 h-3.5 text-emerald-400" />
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              <button
                type="button"
                onClick={() => {
                  freibergAudio.playCancel();
                  onClose();
                }}
                aria-label="Закрыть телефон"
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-rose-900/80 text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* App Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
            {activeApp === 'home' && (
              <>
                {/* Hero Summary Card */}
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/70 border border-slate-800 p-3.5 space-y-3">
                  <div className="flex items-center gap-3">
                    <PhonePortraitCanvas portrait="hero" mood="happy" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-sky-300 font-medium truncate">
                        ZIORDR OS · Армин
                      </div>
                      <div className="text-sm font-bold text-white truncate">
                        {currentLocationTitle}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        LV {levelSpec.level}/10 · HP {save.hp}/{levelSpec.maxHp} · Смен в Kebab: {save.workedKebabShifts ?? 0}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800/80 text-center tabular-nums">
                    <div>
                      <div className="text-[10px] text-slate-400">Баланс</div>
                      <div className="text-xs font-bold text-amber-300">{save.coins} €</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Карточки</div>
                      <div className="text-xs font-bold text-cyan-300">
                        {discoveredCardsCount}/{OREDEX_CARDS.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Квесты</div>
                      <div className="text-xs font-bold text-emerald-300">
                        {completedQuestsCount}/{RPG_QUEST_LOG.length}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick World Photo Button */}
                <button
                  type="button"
                  onClick={() => {
                    handleTakeScreenshot();
                    setActiveApp('camera');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>Сделать снимок текущей локации</span>
                </button>

                {/* 4 Main Phone Apps Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenApp('camera')}
                    className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/90 hover:border-sky-400/70 text-left space-y-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center">
                        <Camera className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        {photos.length}/12
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Камера и Альбом</div>
                      <div className="text-[10px] text-slate-400 leading-snug">
                        Снимки мира, просмотр и сохранение
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenApp('cards')}
                    className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/90 hover:border-amber-400/70 text-left space-y-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                        <BookMarked className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        {discoveredCardsCount}/{OREDEX_CARDS.length}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Карточки Dex</div>
                      <div className="text-[10px] text-slate-400 leading-snug">
                        Герои Фрайберга, боссы и сущности
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenApp('map')}
                    className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/90 hover:border-emerald-400/70 text-left space-y-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                        <Compass className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        {(save.unlockedDestinations ?? []).length}/5
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Карта и Рейсы</div>
                      <div className="text-[10px] text-slate-400 leading-snug">
                        Маршруты, цены в € и квесты
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenApp('social')}
                    className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/90 hover:border-rose-400/70 text-left space-y-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center">
                        <MessageCircle className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        {socialPosts.length}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">ZIORDR Gram</div>
                      <div className="text-[10px] text-slate-400 leading-snug">
                        Лента друзей и новостей города
                      </div>
                    </div>
                  </button>
                </div>

                {/* Economy Quick Tips */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-1 text-[11px] text-slate-300">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Как заработать евро (€) быстрее</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Подрабатывай на смене у Мехмеда или Реджепа в Kebab Haus (+22 € за смену), отвечай на квизы Дениса и Артёма, играй в Мини-Аркаду и побеждай боссов.
                  </p>
                </div>
              </>
            )}

            {activeApp === 'camera' && (
              <div className="space-y-3">
                {selectedPhoto ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setSelectedPhotoId(null);
                        }}
                        className="text-xs font-bold text-sky-300 hover:text-sky-200 flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Все фото</span>
                      </button>
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {new Date(selectedPhoto.timestamp).toLocaleString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="rounded-xl overflow-hidden border border-slate-700 bg-black">
                      <img
                        src={selectedPhoto.dataUrl}
                        alt={selectedPhoto.locationName}
                        style={{ imageRendering: 'pixelated' }}
                        className="w-full h-auto block"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span className="truncate">{selectedPhoto.locationName}</span>
                      </div>
                      {selectedPhoto.caption && (
                        <p className="text-xs text-slate-300 leading-snug">
                          {selectedPhoto.caption}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <a
                        href={selectedPhoto.dataUrl}
                        download={`freiberg_${selectedPhoto.mapId}_${selectedPhoto.id}.jpg`}
                        className="flex-1 py-2 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Скачать JPG</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          freibergAudio.playCancel();
                          const nextList = photos.filter((p) => p.id !== selectedPhoto.id);
                          onDeletePhoto(selectedPhoto.id);
                          setSelectedPhotoId(nextList[0]?.id ?? null);
                        }}
                        className="py-2 px-3 rounded-xl border border-rose-500/60 bg-rose-950/60 hover:bg-rose-900 text-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Удалить</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3 space-y-2.5">
                      <div className="text-xs font-bold text-white">
                        Локация: {currentLocationTitle}
                      </div>
                      <input
                        type="text"
                        value={photoCaption}
                        onChange={(e) => setPhotoCaption(e.target.value)}
                        maxLength={80}
                        placeholder="Подпись к снимку (необязательно)..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        onClick={handleTakeScreenshot}
                        className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Camera className="w-4 h-4 shrink-0" />
                        <span>Сделать снимок мира</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">Альбом снимков</span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {photos.length} / 12
                      </span>
                    </div>

                    {photos.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center space-y-2">
                        <ImageIcon className="w-7 h-7 text-slate-600 mx-auto" />
                        <p className="text-xs text-slate-400">
                          В альбоме пока пусто. Нажми «Сделать снимок мира», чтобы сохранить кадр из текущей локации!
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {photos.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => {
                              freibergAudio.playSelect();
                              setSelectedPhotoId(photo.id);
                            }}
                            className="rounded-xl border border-slate-800 hover:border-sky-400 bg-slate-900 overflow-hidden text-left transition-colors cursor-pointer"
                          >
                            <img
                              src={photo.dataUrl}
                              alt={photo.locationName}
                              style={{ imageRendering: 'pixelated' }}
                              className="w-full aspect-[3/2] object-cover bg-black"
                            />
                            <div className="p-2 space-y-0.5">
                              <div className="text-[11px] font-bold text-slate-100 truncate">
                                {photo.locationName}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {photo.caption || 'Без подписи'}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {activeApp === 'cards' && (
              <div className="space-y-3">
                {/* Filter Tabs */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
                  {[
                    { id: 'all' as const, label: `Все (${OREDEX_CARDS.length})` },
                    { id: 'unlocked' as const, label: `Открыты (${discoveredCardsCount})` },
                    { id: 'bosses' as const, label: 'Боссы' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        freibergAudio.playSelect();
                        setDexFilter(tab.id);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        dexFilter === tab.id
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Selected Card Spotlight */}
                {(() => {
                  const unlocked = selectedCard.isDiscovered(save);
                  return (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/95 p-3 space-y-2">
                      <div className="flex items-start gap-3">
                        <PhonePortraitCanvas
                          portrait={selectedCard.portrait}
                          mood={selectedCard.mood}
                          dimmed={!unlocked}
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-xs font-bold text-white truncate">
                            {unlocked ? selectedCard.name : 'Неизвестный профиль'}
                          </div>
                          <div className="text-[11px] text-amber-300 truncate">
                            {unlocked ? selectedCard.role : 'Карточка ещё не открыта'}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {selectedCard.district}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {unlocked
                          ? selectedCard.bio
                          : `Подсказка для открытия: ${selectedCard.secretHint}`}
                      </p>
                    </div>
                  );
                })()}

                {/* Card List */}
                <div className="grid grid-cols-1 gap-1.5">
                  {filteredCards.map((card) => {
                    const unlocked = card.isDiscovered(save);
                    const isSelected = card.id === selectedCard.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          freibergAudio.playSelect();
                          setSelectedCardId(card.id);
                        }}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-sky-400 bg-sky-950/35'
                            : unlocked
                            ? 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                            : 'border-slate-800/70 bg-slate-950/80 opacity-80'
                        }`}
                      >
                        <PhonePortraitCanvas
                          portrait={card.portrait}
                          mood={card.mood}
                          dimmed={!unlocked}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              {unlocked ? card.name : '??? · Скрытый контакт'}
                            </span>
                            {unlocked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {unlocked ? card.role : card.secretHint}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeApp === 'map' && (
              <div className="space-y-3.5">
                {/* Key Tariffs in Euros */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3 space-y-2">
                  <div className="text-xs font-bold text-amber-300">
                    Транспорт, отель и подработка (€)
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-300 tabular-nums">
                    <div className="flex items-center justify-between">
                      <span>Поезд DB RB30 в Дрезден</span>
                      <span className="font-bold text-white">15 €</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Номер 204 в «Elbe Royal»</span>
                      <span className="font-bold text-white">15 €</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Смена в Kebab Haus (Мехмед / Реджеп)</span>
                      <span className="font-bold text-emerald-300">+22 €</span>
                    </div>
                  </div>
                </div>

                {/* Fast Travel Map List */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-white">
                    Районы Фрайберга, Дрезден и Мир
                  </div>
                  {WORLD_MAP_LOCATIONS.map((loc) => {
                    const unlocked =
                      !loc.requiresUnlock ||
                      (save.unlockedDestinations ?? []).includes(loc.id);
                    const isHere = loc.id === currentMapId;
                    return (
                      <div
                        key={loc.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                          isHere
                            ? 'border-emerald-400 bg-emerald-950/30'
                            : 'border-slate-800 bg-slate-900/80'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">
                            {loc.title}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {loc.region} · {loc.tag}
                          </div>
                        </div>
                        {onFastTravel && (
                          <button
                            type="button"
                            disabled={isHere || !unlocked}
                            onClick={() => {
                              onFastTravel(loc.id);
                              onClose();
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 cursor-pointer disabled:cursor-default ${
                              isHere
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : unlocked
                                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            {isHere ? 'Здесь' : unlocked ? 'Перейти' : 'Гейт DRS'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Flights Table */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5 shrink-0" />
                    <span>Авиабилеты ORETM Air (DRS)</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {WORLD_FLIGHT_DESTINATIONS.map((dest) => {
                      const opened = (save.unlockedDestinations ?? []).includes(dest.id);
                      return (
                        <div
                          key={dest.id}
                          className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/80 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {dest.flag} {dest.city} ({dest.country})
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {dest.subtitle}
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-bold tabular-nums shrink-0 ${
                              opened ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {opened ? 'Открыт ✓' : `${dest.ticketPrice} €`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quests Overview */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-white">
                    Активные задачи ({completedQuestsCount}/{RPG_QUEST_LOG.length})
                  </div>
                  {RPG_QUEST_LOG.map((q) => {
                    const done = q.isCompleted(save);
                    return (
                      <div
                        key={q.id}
                        className={`p-2.5 rounded-xl border space-y-1 ${
                          done
                            ? 'border-emerald-500/40 bg-emerald-950/20'
                            : 'border-slate-800 bg-slate-900/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-white truncate">
                            {q.title}
                          </span>
                          <span
                            className={`text-[10px] font-bold shrink-0 ${
                              done ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {done ? 'Готово' : 'В процессе'}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {q.location} · Награда: {q.rewardText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeApp === 'social' && (
              <div className="space-y-2.5">
                {socialPosts.map((post) => {
                  const liked = likedSet.has(post.id);
                  const likesTotal = post.baseLikes + (liked ? 1 : 0);
                  return (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3 space-y-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <PhonePortraitCanvas portrait={post.portrait} mood={post.mood} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              {post.authorName}
                            </span>
                            <span className="text-[10px] text-slate-500 shrink-0">
                              {post.timeLabel}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {post.handle} · {post.location}
                          </div>
                        </div>
                      </div>

                      {post.photo && (
                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-black">
                          <img
                            src={post.photo.dataUrl}
                            alt={post.photo.locationName}
                            style={{ imageRendering: 'pixelated' }}
                            className="w-full h-auto block"
                          />
                        </div>
                      )}

                      <p className="text-xs text-slate-200 leading-relaxed">{post.text}</p>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            freibergAudio.playSelect();
                            onToggleLikePost(post.id);
                          }}
                          className={`flex items-center gap-1.5 font-bold cursor-pointer transition-colors ${
                            liked ? 'text-rose-400' : 'text-slate-400 hover:text-rose-300'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${liked ? 'fill-rose-400' : ''}`}
                          />
                          <span className="tabular-nums">{likesTotal}</span>
                        </button>
                        {post.tagLabel && (
                          <span className="text-[10px] text-sky-300 font-medium">
                            {post.tagLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Phone Dock */}
          <div className="px-3 py-2 bg-slate-900/95 border-t border-slate-800 flex items-center justify-around gap-1 shrink-0">
            {[
              { id: 'home' as const, label: 'Меню', icon: Smartphone },
              { id: 'camera' as const, label: 'Камера', icon: Camera },
              { id: 'cards' as const, label: 'Dex', icon: BookMarked },
              { id: 'map' as const, label: 'Карта', icon: Compass },
              { id: 'social' as const, label: 'Лента', icon: MessageCircle },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeApp === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenApp(item.id)}
                  className={`flex-1 py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
