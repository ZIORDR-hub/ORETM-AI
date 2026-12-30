import type { ChestDropSummary } from '../types/chat';
import { getLuckDropFactor } from './luckAndJars';

export const ANTHROPIC_ICON_SRC =
  '/assets/aistudio/96235104fbfcaa1d8b2e3db8939de261_d4865f87.jpg';

export const ATATURK_PORTRAIT_SRC =
  '/assets/aistudio/3c8d250f56094f5f7faba9af09617af9_76080ebf.jpg';

export const WINTER_EVENT_START_ISO = '2026-11-30T00:00:00';
export const WINTER_EVENT_END_ISO = '2026-12-07T23:59:59';
export const WINTER_EVENT_VIP_PRICE_EUR = 24.99;
export const WINTER_VIP_MASTER_KEY = 'ZIORDRVIP1599';
export const ATATURK_REWARD_TITLE = 'Наследие Республики';

export type AvatarFrameId =
  | 'winter-frost'
  | 'emerald-dragon'
  | 'ziordr-gold'
  | 'anthropic-ember'
  | 'republic-crescent'
  | 'cosmic-aurora'
  | 'cyber-prism'
  | 'snowflake-crystal'
  | 'blood-ruby'
  | 'rainbow-spectrum'
  | 'chinese-crimson'
  | 'turkish-star'
  | 'kazakh-steppe'
  | 'spanish-fiesta'
  | 'italian-renaissance'
  | 'polish-eagle'
  | 'german-bauhaus'
  | 'greek-olympus'
  | 'portuguese-navigator'
  | 'romanian-carpathian'
  | 'mongolian-soyombo'
  | 'uzbek-samarkand'
  | 'japanese-sakura'
  | 'malaysian-bintang'
  | 'indonesian-garuda'
  | 'panamanian-canal'
  | 'titanium-core'
  | 'eclipse-prism'
  | 'zenith-emerald'
  | 'velvet-aurora'
  | 'new-year-wreath'
  | 'pixel-8bit-freiberg'
  | 'pixel-denis-exe'
  | 'gemini-spark'
  | 'quantum-neon'
  | 'deep-space-halo'
  | 'solar-eclipse-gold'
  | 'synthwave-grid'
  | 'diamond-prism'
  | 'season1-vanguard'
  | 'season1-champion'
  | 'gemini-nova'
  | 'cyber-aurora-frame'
  | 'golden-halo-frame'
  | 'pixel-prism-frame'
  | 'toxic-neon-frame'
  | 'starlight-2027-frame'
  | 'frost-crystal-frame'
  | 'champagne-aura-frame'
  | 'ruby-garland-frame';

export interface AvatarFrameMeta {
  id: AvatarFrameId;
  name: string;
  rarity: 'Редкая' | 'Эпическая' | 'Легендарная';
  iconKey: string;
  ringGradient: string;
  glowColor: string;
  description: string;
}

export const AVATAR_FRAMES: AvatarFrameMeta[] = [
  {
    id: 'winter-frost',
    name: 'Зимний Иней',
    rarity: 'Редкая',
    iconKey: 'frost',
    ringGradient: 'linear-gradient(135deg, #38BDF8 0%, #E0F2FE 50%, #2563EB 100%)',
    glowColor: 'rgba(56, 189, 248, 0.55)',
    description: 'Морозное сияние зимнего сезона ORETM AI',
  },
  {
    id: 'anthropic-ember',
    name: 'Огонь Антропика',
    rarity: 'Эпическая',
    iconKey: 'anthropic',
    ringGradient: 'linear-gradient(135deg, #F97316 0%, #FB7185 50%, #D97706 100%)',
    glowColor: 'rgba(249, 115, 22, 0.6)',
    description: 'Тёплое терракотовое свечение ивентовой валюты',
  },
  {
    id: 'emerald-dragon',
    name: 'Изумрудный Дракон',
    rarity: 'Эпическая',
    iconKey: 'dragon',
    ringGradient: 'linear-gradient(135deg, #10B981 0%, #34D399 50%, #047857 100%)',
    glowColor: 'rgba(16, 185, 129, 0.58)',
    description: 'Светящаяся аура высокого Социального Кредита',
  },
  {
    id: 'republic-crescent',
    name: 'Полумесяц Республики',
    rarity: 'Эпическая',
    iconKey: 'crescent',
    ringGradient: 'linear-gradient(135deg, #E11D48 0%, #FFFFFF 50%, #DC2626 100%)',
    glowColor: 'rgba(225, 29, 72, 0.58)',
    description: 'Праздничная красно-белая рамка чести',
  },
  {
    id: 'ziordr-gold',
    name: 'Золото ZIORDR',
    rarity: 'Легендарная',
    iconKey: 'crown',
    ringGradient: 'linear-gradient(135deg, #F59E0B 0%, #FDE047 50%, #EA580C 100%)',
    glowColor: 'rgba(245, 158, 11, 0.68)',
    description: 'Королевский золотой контур меценатов ZIORDR Studio',
  },
  {
    id: 'cosmic-aurora',
    name: 'Космическое Сияние',
    rarity: 'Легендарная',
    iconKey: 'cosmos',
    ringGradient: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 50%, #06B6D4 100%)',
    glowColor: 'rgba(139, 92, 246, 0.65)',
    description: 'Ультра-редкая переливающаяся рамка из Колеса Фортуны',
  },
  {
    id: 'cyber-prism',
    name: 'Кибер-Призма',
    rarity: 'Редкая',
    iconKey: 'cyber',
    ringGradient: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 50%, #6366F1 100%)',
    glowColor: 'rgba(6, 182, 212, 0.55)',
    description: 'Неоновая призма цифрового будущего',
  },
  {
    id: 'snowflake-crystal',
    name: 'Кристалл Снега',
    rarity: 'Эпическая',
    iconKey: 'gem',
    ringGradient: 'linear-gradient(135deg, #E0F2FE 0%, #7DD3FC 50%, #0284C7 100%)',
    glowColor: 'rgba(125, 211, 252, 0.65)',
    description: 'Снежно-ледяной кристалл новогодней коллекции',
  },
  {
    id: 'blood-ruby',
    name: 'Алый Рубин',
    rarity: 'Эпическая',
    iconKey: 'ruby',
    ringGradient: 'linear-gradient(135deg, #9F1239 0%, #F43F5E 50%, #FB7185 100%)',
    glowColor: 'rgba(244, 63, 94, 0.6)',
    description: 'Пылающее рубиновое кольцо королевской гвардии',
  },
  {
    id: 'rainbow-spectrum',
    name: 'Радужный Спектр',
    rarity: 'Легендарная',
    iconKey: 'rainbow',
    ringGradient:
      'linear-gradient(135deg, #F43F5E 0%, #F59E0B 25%, #10B981 50%, #3B82F6 75%, #A855F7 100%)',
    glowColor: 'rgba(168, 85, 247, 0.65)',
    description: 'Полный спектр переливающихся огней ZIORDR Studio',
  },
  {
    id: 'chinese-crimson',
    name: 'Багровый Китай',
    rarity: 'Эпическая',
    iconKey: 'dragon',
    ringGradient: 'linear-gradient(135deg, #DC2626 0%, #F59E0B 50%, #B91C1C 100%)',
    glowColor: 'rgba(220, 38, 38, 0.6)',
    description: 'Золото-багровая императорская рамка Китайского сундука',
  },
  {
    id: 'turkish-star',
    name: 'Звезда Босфора',
    rarity: 'Эпическая',
    iconKey: 'crescent',
    ringGradient: 'linear-gradient(135deg, #E11D48 0%, #FFFFFF 52%, #BE123C 100%)',
    glowColor: 'rgba(225, 29, 72, 0.6)',
    description: 'Сияющая ало-белая рамка Турецкого сундука',
  },
  {
    id: 'kazakh-steppe',
    name: 'Золотой Орнамент',
    rarity: 'Эпическая',
    iconKey: 'star',
    ringGradient: 'linear-gradient(135deg, #0EA5E9 0%, #FACC15 52%, #0284C7 100%)',
    glowColor: 'rgba(14, 165, 233, 0.62)',
    description: 'Небесно-бирюзовая оправа с золотым узором Великой Степи',
  },
  {
    id: 'spanish-fiesta',
    name: 'Испанская Фиеста',
    rarity: 'Эпическая',
    iconKey: 'fire',
    ringGradient: 'linear-gradient(135deg, #DC2626 0%, #FACC15 50%, #EA580C 100%)',
    glowColor: 'rgba(234, 88, 12, 0.62)',
    description: 'Горячее красно-золотое сияние Испанского сундука',
  },
  {
    id: 'italian-renaissance',
    name: 'Венецианский Мрамор',
    rarity: 'Эпическая',
    iconKey: 'gem',
    ringGradient: 'linear-gradient(135deg, #16A34A 0%, #F8FAFC 50%, #DC2626 100%)',
    glowColor: 'rgba(22, 163, 74, 0.56)',
    description: 'Изящный триколор эпохи Возрождения и мастеров Италии',
  },
  {
    id: 'polish-eagle',
    name: 'Балтийский Янтарь',
    rarity: 'Эпическая',
    iconKey: 'crown',
    ringGradient: 'linear-gradient(135deg, #F8FAFC 0%, #F59E0B 50%, #DC2626 100%)',
    glowColor: 'rgba(220, 38, 38, 0.58)',
    description: 'Королевский бело-алый контур с янтарным блеском Польши',
  },
  {
    id: 'german-bauhaus',
    name: 'Баухаус Механика',
    rarity: 'Эпическая',
    iconKey: 'cyber',
    ringGradient: 'linear-gradient(135deg, #1E293B 0%, #EF4444 50%, #FACC15 100%)',
    glowColor: 'rgba(245, 158, 11, 0.58)',
    description: 'Инженерная чёткость линий в чёрно-красно-золотых тонах',
  },
  {
    id: 'greek-olympus',
    name: 'Лавр Олимпа',
    rarity: 'Легендарная',
    iconKey: 'sparkle',
    ringGradient: 'linear-gradient(135deg, #0284C7 0%, #FFFFFF 52%, #0EA5E9 100%)',
    glowColor: 'rgba(14, 165, 233, 0.64)',
    description: 'Античное небесно-белое сияние мудрецов Древней Греции',
  },
  {
    id: 'portuguese-navigator',
    name: 'Компас Лиссабона',
    rarity: 'Эпическая',
    iconKey: 'chest-portuguese',
    ringGradient: 'linear-gradient(135deg, #15803D 0%, #FACC15 50%, #DC2626 100%)',
    glowColor: 'rgba(21, 128, 61, 0.58)',
    description: 'Атлантический изумруд и золото мореплавателей Португалии',
  },
  {
    id: 'romanian-carpathian',
    name: 'Корона Карпат',
    rarity: 'Эпическая',
    iconKey: 'chest-romanian',
    ringGradient: 'linear-gradient(135deg, #1D4ED8 0%, #FACC15 50%, #DC2626 100%)',
    glowColor: 'rgba(29, 78, 216, 0.58)',
    description: 'Сине-золото-алый гербовый ореол Карпатских вершин',
  },
  {
    id: 'mongolian-soyombo',
    name: 'Сияние Соёмбо',
    rarity: 'Эпическая',
    iconKey: 'chest-mongolian',
    ringGradient: 'linear-gradient(135deg, #B91C1C 0%, #2563EB 50%, #FACC15 100%)',
    glowColor: 'rgba(220, 38, 38, 0.6)',
    description: 'Пламень вечного неба и символ Соёмбо Великой Монголии',
  },
  {
    id: 'uzbek-samarkand',
    name: 'Купол Самарканда',
    rarity: 'Эпическая',
    iconKey: 'chest-uzbek',
    ringGradient: 'linear-gradient(135deg, #0284C7 0%, #F8FAFC 50%, #16A34A 100%)',
    glowColor: 'rgba(2, 132, 199, 0.6)',
    description: 'Бирюзовая майолика Регистана и зелень садов Узбекистана',
  },
  {
    id: 'japanese-sakura',
    name: 'Лепесток Сакуры',
    rarity: 'Легендарная',
    iconKey: 'chest-japanese',
    ringGradient: 'linear-gradient(135deg, #F8FAFC 0%, #F472B6 50%, #E11D48 100%)',
    glowColor: 'rgba(244, 114, 182, 0.64)',
    description: 'Нежное свечение сакуры и алого солнца страны Восходящего Солнца',
  },
  {
    id: 'malaysian-bintang',
    name: 'Звезда Малакки',
    rarity: 'Эпическая',
    iconKey: 'chest-malaysian',
    ringGradient: 'linear-gradient(135deg, #1D4ED8 0%, #FACC15 50%, #DC2626 100%)',
    glowColor: 'rgba(250, 204, 21, 0.6)',
    description: '14-лучевая золотая звезда и синева Малаккского пролива',
  },
  {
    id: 'indonesian-garuda',
    name: 'Крыло Гаруды',
    rarity: 'Эпическая',
    iconKey: 'chest-indonesian',
    ringGradient: 'linear-gradient(135deg, #DC2626 0%, #FFFFFF 52%, #F59E0B 100%)',
    glowColor: 'rgba(220, 38, 38, 0.6)',
    description: 'Архипелаг тысячи островов с золотыми крыльями Гаруды',
  },
  {
    id: 'panamanian-canal',
    name: 'Две Звезды Панамы',
    rarity: 'Эпическая',
    iconKey: 'chest-panamanian',
    ringGradient: 'linear-gradient(135deg, #2563EB 0%, #F8FAFC 50%, #DC2626 100%)',
    glowColor: 'rgba(37, 99, 235, 0.6)',
    description: 'Свечение двух океанов и звёзд Панамского перешейка',
  },
  {
    id: 'titanium-core',
    name: 'Титановое Ядро',
    rarity: 'Легендарная',
    iconKey: 'jar-titanium',
    ringGradient: 'linear-gradient(135deg, #6366F1 0%, #22D3EE 50%, #312E81 100%)',
    glowColor: 'rgba(99, 102, 241, 0.66)',
    description: 'Бронированный индиго-контур с циановыми неоновыми швами',
  },
  {
    id: 'eclipse-prism',
    name: 'Призма Затмения',
    rarity: 'Эпическая',
    iconKey: 'cyber',
    ringGradient: 'linear-gradient(135deg, #0F172A 0%, #F97316 50%, #A855F7 100%)',
    glowColor: 'rgba(249, 115, 22, 0.58)',
    description: 'Контрастный ореол солнечного затмения и ультрафиолета',
  },
  {
    id: 'zenith-emerald',
    name: 'Изумрудный Зенит',
    rarity: 'Эпическая',
    iconKey: 'emerald',
    ringGradient: 'linear-gradient(135deg, #059669 0%, #A7F3D0 50%, #0EA5E9 100%)',
    glowColor: 'rgba(16, 185, 129, 0.6)',
    description: 'Чистый малахитовый перелив коллекции Material You',
  },
  {
    id: 'velvet-aurora',
    name: 'Бархатная Аврора',
    rarity: 'Легендарная',
    iconKey: 'cosmos',
    ringGradient: 'linear-gradient(135deg, #F43F5E 0%, #EC4899 45%, #8B5CF6 100%)',
    glowColor: 'rgba(236, 72, 153, 0.62)',
    description: 'Шёлковый розово-аметистовый градиент северного сияния',
  },
  {
    id: 'new-year-wreath',
    name: 'Новогодний Венок',
    rarity: 'Легендарная',
    iconKey: 'frost',
    ringGradient: 'linear-gradient(135deg, #059669 0%, #FBBF24 50%, #E11D48 100%)',
    glowColor: 'rgba(245, 158, 11, 0.68)',
    description: 'Праздничная хвойно-золотая оправа с огнями гирлянды',
  },
  {
    id: 'pixel-8bit-freiberg',
    name: '8-Bit Фрайберг',
    rarity: 'Легендарная',
    iconKey: 'game',
    ringGradient: 'linear-gradient(135deg, #22C55E 0%, #FACC15 45%, #EC4899 100%)',
    glowColor: 'rgba(34, 197, 94, 0.72)',
    description: 'Эксклюзивная пиксельная рамка за победу над финальным боссом ОРЕТМ в RPG',
  },
  {
    id: 'pixel-denis-exe',
    name: 'Денис.EXE 8-Bit',
    rarity: 'Легендарная',
    iconKey: 'game',
    ringGradient: 'linear-gradient(135deg, #991B1B 0%, #EF4444 45%, #09090B 100%)',
    glowColor: 'rgba(220, 38, 38, 0.78)',
    description: 'Хоррор-рамка за выживание в секретной схватке с боссом Денис.EXE',
  },
  {
    id: 'gemini-spark',
    name: 'Искра Gemini',
    rarity: 'Легендарная',
    iconKey: 'sparkle',
    ringGradient: 'linear-gradient(135deg, #1A73E8 0%, #9B72CB 50%, #D96570 100%)',
    glowColor: 'rgba(66, 133, 244, 0.72)',
    description: 'Многоспектральное сияние в стиле Google Gemini Material 3',
  },
  {
    id: 'quantum-neon',
    name: 'Квантовый Неон',
    rarity: 'Эпическая',
    iconKey: 'zap',
    ringGradient: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 50%, #EC4899 100%)',
    glowColor: 'rgba(34, 211, 238, 0.68)',
    description: 'Яркий циан-маджента контур с электрическим отблеском',
  },
  {
    id: 'deep-space-halo',
    name: 'Орбита Туманности',
    rarity: 'Легендарная',
    iconKey: 'cosmos',
    ringGradient: 'linear-gradient(135deg, #312E81 0%, #7C3AED 50%, #38BDF8 100%)',
    glowColor: 'rgba(124, 58, 237, 0.66)',
    description: 'Глубокая космическая орбита с фиолетово-лазурным свечением',
  },
  {
    id: 'solar-eclipse-gold',
    name: 'Солнечная Корона',
    rarity: 'Легендарная',
    iconKey: 'fire',
    ringGradient: 'linear-gradient(135deg, #78350F 0%, #F59E0B 50%, #FDE047 100%)',
    glowColor: 'rgba(245, 158, 11, 0.72)',
    description: 'Золотая корона солнечного затмения вокруг аватара',
  },
  {
    id: 'synthwave-grid',
    name: 'Синтвейв Токио',
    rarity: 'Эпическая',
    iconKey: 'cyber',
    ringGradient: 'linear-gradient(135deg, #EC4899 0%, #A855F7 48%, #22D3EE 100%)',
    glowColor: 'rgba(236, 72, 153, 0.68)',
    description: 'Ретро-футуристичная неоновая оправа ночного Токио',
  },
  {
    id: 'diamond-prism',
    name: 'Алмазная Призма',
    rarity: 'Легендарная',
    iconKey: 'gem',
    ringGradient: 'linear-gradient(135deg, #E0F2FE 0%, #38BDF8 45%, #818CF8 100%)',
    glowColor: 'rgba(56, 189, 248, 0.65)',
    description: 'Хрустальная огранка преломляющегося света',
  },
  {
    id: 'season1-vanguard',
    name: 'Авангард Сезона 1',
    rarity: 'Эпическая',
    iconKey: 'zap',
    ringGradient: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 50%, #8B5CF6 100%)',
    glowColor: 'rgba(245, 158, 11, 0.68)',
    description: 'Боевая эмблема середины пути Сезона 1 ORETM AI',
  },
  {
    id: 'season1-champion',
    name: 'Чемпион Сезона 1',
    rarity: 'Легендарная',
    iconKey: 'crown',
    ringGradient: 'linear-gradient(135deg, #FDE047 0%, #F97316 34%, #EC4899 68%, #22D3EE 100%)',
    glowColor: 'rgba(250, 204, 21, 0.82)',
    description: 'Эксклюзивная голографическая корона финала 30-го уровня Сезона 1',
  },
  {
    id: 'gemini-nova',
    name: 'Gemini Нова',
    rarity: 'Легендарная',
    iconKey: 'sparkle',
    ringGradient: 'linear-gradient(135deg, #4285F4 0%, #9B72CB 45%, #D96570 80%, #FACC15 100%)',
    glowColor: 'rgba(66, 133, 244, 0.78)',
    description: 'Живая звезда нового поколения Google Gemini / Material 3',
  },
  {
    id: 'cyber-aurora-frame',
    name: 'Кибер-Аврора',
    rarity: 'Эпическая',
    iconKey: 'cyber',
    ringGradient: 'linear-gradient(135deg, #10B981 0%, #22D3EE 52%, #6366F1 100%)',
    glowColor: 'rgba(34, 211, 238, 0.68)',
    description: 'Цифровое полярное сияние вокруг вашего профиля',
  },
  {
    id: 'golden-halo-frame',
    name: 'Золотая Орбита',
    rarity: 'Легендарная',
    iconKey: 'crown',
    ringGradient: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 50%, #FFFBEB 100%)',
    glowColor: 'rgba(245, 158, 11, 0.76)',
    description: 'Сияющее кольцо чистого золота и триумфа',
  },
  {
    id: 'pixel-prism-frame',
    name: 'Пиксель-Призма',
    rarity: 'Редкая',
    iconKey: 'gem',
    ringGradient: 'linear-gradient(135deg, #38BDF8 0%, #A855F7 50%, #F472B6 100%)',
    glowColor: 'rgba(168, 85, 247, 0.62)',
    description: 'Чёткая ретро-призма в стиле 8-битных артефактов',
  },
  {
    id: 'toxic-neon-frame',
    name: 'Неоновый Критик',
    rarity: 'Эпическая',
    iconKey: 'fire',
    ringGradient: 'linear-gradient(135deg, #F43F5E 0%, #EC4899 50%, #8B5CF6 100%)',
    glowColor: 'rgba(244, 63, 94, 0.72)',
    description: 'Дерзкая ало-неоновая оправа мастера острых рецензий',
  },
  {
    id: 'starlight-2027-frame',
    name: 'Звёздный 2027',
    rarity: 'Легендарная',
    iconKey: 'star',
    ringGradient: 'linear-gradient(135deg, #B5DCFF 0%, #2563EB 45%, #E0F2FE 100%)',
    glowColor: 'rgba(96, 165, 250, 0.8)',
    description: 'Праздничное кольцо 8-лучевой синей звезды ORETM AI 2027',
  },
  {
    id: 'frost-crystal-frame',
    name: 'Ледяной Кристалл',
    rarity: 'Эпическая',
    iconKey: 'snowflake',
    ringGradient: 'linear-gradient(135deg, #67E8F9 0%, #38BDF8 50%, #FFFFFF 100%)',
    glowColor: 'rgba(103, 232, 249, 0.74)',
    description: 'Морозное сияние с неоновой голубой аурой вокруг аватара',
  },
  {
    id: 'champagne-aura-frame',
    name: 'Золотая Аура 2027',
    rarity: 'Легендарная',
    iconKey: 'crown',
    ringGradient: 'linear-gradient(135deg, #FEF08A 0%, #F59E0B 55%, #FDE68A 100%)',
    glowColor: 'rgba(251, 191, 36, 0.78)',
    description: 'Тёплая праздничная аура новогоднего салюта и золота',
  },
  {
    id: 'ruby-garland-frame',
    name: 'Рубиновая Гирлянда',
    rarity: 'Эпическая',
    iconKey: 'gift',
    ringGradient: 'linear-gradient(135deg, #FB7185 0%, #E11D48 50%, #10B981 100%)',
    glowColor: 'rgba(251, 113, 133, 0.72)',
    description: 'Яркая новогодняя неоновая оправа в рубиново-хвойных тонах',
  },
];

export function getAvatarFrameMeta(id?: string | null): AvatarFrameMeta | null {
  if (!id) return null;
  return AVATAR_FRAMES.find((f) => f.id === id) ?? null;
}

export type ChestTierId =
  | 'bronze'
  | 'silver'
  | 'legendary'
  | 'banana'
  | 'chinese'
  | 'turkish'
  | 'kazakh'
  | 'spanish'
  | 'italian'
  | 'polish'
  | 'german'
  | 'greek'
  | 'portuguese'
  | 'romanian'
  | 'mongolian'
  | 'uzbek'
  | 'japanese'
  | 'malaysian'
  | 'indonesian'
  | 'panamanian';

export const ALL_CHEST_TIERS: ChestTierId[] = [
  'bronze',
  'silver',
  'legendary',
  'banana',
  'chinese',
  'turkish',
  'kazakh',
  'spanish',
  'italian',
  'polish',
  'german',
  'greek',
  'portuguese',
  'romanian',
  'mongolian',
  'uzbek',
  'japanese',
  'malaysian',
  'indonesian',
  'panamanian',
];

export const CHEST_TIER_SHORT_LABELS: Record<ChestTierId, string> = {
  bronze: 'Бронзовый',
  silver: 'Серебряный',
  legendary: 'Легендарный',
  banana: 'Банановый',
  chinese: 'Китайский',
  turkish: 'Турецкий',
  kazakh: 'Казахский',
  spanish: 'Испанский',
  italian: 'Итальянский',
  polish: 'Польский',
  german: 'Немецкий',
  greek: 'Греческий',
  portuguese: 'Португальский',
  romanian: 'Румынский',
  mongolian: 'Монгольский',
  uzbek: 'Узбекский',
  japanese: 'Японский',
  malaysian: 'Малайский',
  indonesian: 'Индонезийский',
  panamanian: 'Панамский',
};

export interface EventRewardSpec {
  id: string;
  kind: 'tokens' | 'social_credit' | 'title' | 'frame' | 'chest' | 'crown';
  label: string;
  iconKey: string;
  amount?: number;
  titleValue?: string;
  frameId?: AvatarFrameId;
  chestTier?: ChestTierId;
}

export interface EventPassLevelSpec {
  level: number;
  costAnthropics: number;
  freeReward: EventRewardSpec;
  vipReward: EventRewardSpec;
}

export const EVENT_PASS_LEVELS: EventPassLevelSpec[] = [
  {
    level: 1,
    costAnthropics: 12,
    freeReward: {
      id: 'f-1',
      kind: 'tokens',
      label: '+1 жетон',
      iconKey: 'tokens',
      amount: 1,
    },
    vipReward: {
      id: 'v-1',
      kind: 'tokens',
      label: '+2 жетона',
      iconKey: 'tokens',
      amount: 2,
    },
  },
  {
    level: 2,
    costAnthropics: 12,
    freeReward: {
      id: 'f-2',
      kind: 'social_credit',
      label: '+8 Соц. Кредита',
      iconKey: 'social-credit',
      amount: 8,
    },
    vipReward: {
      id: 'v-2',
      kind: 'frame',
      label: 'Рамка «Огонь Антропика»',
      iconKey: 'anthropic',
      frameId: 'anthropic-ember',
    },
  },
  {
    level: 3,
    costAnthropics: 12,
    freeReward: {
      id: 'f-3',
      kind: 'title',
      label: 'Титул «Снежный Следопыт»',
      iconKey: 'frost',
      titleValue: 'Снежный Следопыт',
    },
    vipReward: {
      id: 'v-3',
      kind: 'chest',
      label: 'Бронзовый сундук',
      iconKey: 'chest-bronze',
      chestTier: 'bronze',
    },
  },
  {
    level: 4,
    costAnthropics: 12,
    freeReward: {
      id: 'f-4',
      kind: 'chest',
      label: 'Бронзовый сундук',
      iconKey: 'chest-bronze',
      chestTier: 'bronze',
    },
    vipReward: {
      id: 'v-4',
      kind: 'social_credit',
      label: '+15 Соц. Кредита',
      iconKey: 'dragon',
      amount: 15,
    },
  },
  {
    level: 5,
    costAnthropics: 14,
    freeReward: {
      id: 'f-5',
      kind: 'frame',
      label: 'Рамка «Зимний Иней»',
      iconKey: 'frame',
      frameId: 'winter-frost',
    },
    vipReward: {
      id: 'v-5',
      kind: 'title',
      label: 'Титул «Магистр Антропика»',
      iconKey: 'title',
      titleValue: 'Магистр Антропика',
    },
  },
  {
    level: 6,
    costAnthropics: 14,
    freeReward: {
      id: 'f-6',
      kind: 'crown',
      label: 'Корона профиля (+1 ж.)',
      iconKey: 'crown',
      amount: 1,
    },
    vipReward: {
      id: 'v-6',
      kind: 'tokens',
      label: '+3 жетона',
      iconKey: 'fire',
      amount: 3,
    },
  },
  {
    level: 7,
    costAnthropics: 14,
    freeReward: {
      id: 'f-7',
      kind: 'social_credit',
      label: '+12 Соц. Кредита',
      iconKey: 'sparkle',
      amount: 12,
    },
    vipReward: {
      id: 'v-7',
      kind: 'frame',
      label: 'Рамка «Полумесяц Республики»',
      iconKey: 'crescent',
      frameId: 'republic-crescent',
    },
  },
  {
    level: 8,
    costAnthropics: 14,
    freeReward: {
      id: 'f-8',
      kind: 'title',
      label: 'Титул «Зимний Союзник»',
      iconKey: 'frost',
      titleValue: 'Зимний Союзник',
    },
    vipReward: {
      id: 'v-8',
      kind: 'chest',
      label: 'Серебряный сундук',
      iconKey: 'chest-silver',
      chestTier: 'silver',
    },
  },
  {
    level: 9,
    costAnthropics: 16,
    freeReward: {
      id: 'f-9',
      kind: 'chest',
      label: 'Серебряный сундук',
      iconKey: 'chest-silver',
      chestTier: 'silver',
    },
    vipReward: {
      id: 'v-9',
      kind: 'social_credit',
      label: '+25 Соц. Кредита',
      iconKey: 'social-credit',
      amount: 25,
    },
  },
  {
    level: 10,
    costAnthropics: 16,
    freeReward: {
      id: 'f-10',
      kind: 'tokens',
      label: '+2 жетона',
      iconKey: 'tokens',
      amount: 2,
    },
    vipReward: {
      id: 'v-10',
      kind: 'title',
      label: 'Титул «Зимний Меценат»',
      iconKey: 'crown',
      titleValue: 'Зимний Меценат ZIORDR',
    },
  },
  {
    level: 11,
    costAnthropics: 18,
    freeReward: {
      id: 'f-11',
      kind: 'frame',
      label: 'Рамка «Изумрудный Дракон»',
      iconKey: 'dragon',
      frameId: 'emerald-dragon',
    },
    vipReward: {
      id: 'v-11',
      kind: 'tokens',
      label: '+4 жетона',
      iconKey: 'gem',
      amount: 4,
    },
  },
  {
    level: 12,
    costAnthropics: 18,
    freeReward: {
      id: 'f-12',
      kind: 'social_credit',
      label: '+20 Соц. Кредита',
      iconKey: 'star',
      amount: 20,
    },
    vipReward: {
      id: 'v-12',
      kind: 'frame',
      label: 'Рамка «Золото ZIORDR»',
      iconKey: 'crown',
      frameId: 'ziordr-gold',
    },
  },
  {
    level: 13,
    costAnthropics: 20,
    freeReward: {
      id: 'f-13',
      kind: 'chest',
      label: 'Легендарный Сундук ZIORDR',
      iconKey: 'chest-legendary',
      chestTier: 'legendary',
    },
    vipReward: {
      id: 'v-13',
      kind: 'chest',
      label: 'Легендарный Сундук + Титул',
      iconKey: 'trophy',
      chestTier: 'legendary',
      titleValue: 'Император Зимы 2026',
    },
  },
];

export type EventQuestId =
  | 'chat_3'
  | 'minigame_1'
  | 'music_1'
  | 'plugin_1'
  | 'council_1';

export interface EventQuestSpec {
  id: EventQuestId;
  title: string;
  description: string;
  iconKey: string;
  target: number;
  baseRewardAnthropics: number;
  rewardLuck: number;
}

export const EVENT_QUESTS: EventQuestSpec[] = [
  {
    id: 'chat_3',
    title: 'Живой диалог',
    description: 'Отправьте 3 сообщения ИИ в любом чате',
    iconKey: 'chat',
    target: 3,
    baseRewardAnthropics: 6,
    rewardLuck: 1,
  },
  {
    id: 'minigame_1',
    title: 'Игрок ZIORDR',
    description: 'Сыграйте раунд в Мини-играх чата',
    iconKey: 'game',
    target: 1,
    baseRewardAnthropics: 7,
    rewardLuck: 1,
  },
  {
    id: 'music_1',
    title: 'Саундпродюсер',
    description: 'Создайте трек в ORETM Music Studio',
    iconKey: 'music',
    target: 1,
    baseRewardAnthropics: 9,
    rewardLuck: 1,
  },
  {
    id: 'plugin_1',
    title: 'Мастер модулей',
    description: 'Активируйте любой плагин в магазине модулей',
    iconKey: 'puzzle',
    target: 1,
    baseRewardAnthropics: 6,
    rewardLuck: 1,
  },
  {
    id: 'council_1',
    title: 'Голос Совета / Переводчик',
    description: 'Напишите /совет в чате или воспользуйтесь Переводчиком',
    iconKey: 'crown',
    target: 1,
    baseRewardAnthropics: 7,
    rewardLuck: 1,
  },
];

export interface WinterEventPassState {
  anthropics: number;
  unlockedLevel: number; // 0..13
  claimedFreeLevels: number[];
  claimedVipLevels: number[];
  vipPassUnlocked: boolean;
  dailyGiftLastClaimDate: string | null;
  questsDate: string;
  questProgress: Record<EventQuestId, number>;
  questClaimed: Record<EventQuestId, boolean>;
  unlockedFrames: AvatarFrameId[];
  activeFrameId: AvatarFrameId | null;
  crownUnlocked: boolean;
  ataturkClaimed: boolean;
}

export function getLocalEventDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createFreshWinterEventPassState(): WinterEventPassState {
  const today = getLocalEventDateKey();
  return {
    anthropics: 10,
    unlockedLevel: 0,
    claimedFreeLevels: [],
    claimedVipLevels: [],
    vipPassUnlocked: false,
    dailyGiftLastClaimDate: null,
    questsDate: today,
    questProgress: {
      chat_3: 0,
      minigame_1: 0,
      music_1: 0,
      plugin_1: 0,
      council_1: 0,
    },
    questClaimed: {
      chat_3: false,
      minigame_1: false,
      music_1: false,
      plugin_1: false,
      council_1: false,
    },
    unlockedFrames: [],
    activeFrameId: null,
    crownUnlocked: false,
    ataturkClaimed: false,
  };
}

export function getWinterEventStorageKey(profileId: string): string {
  return `oretm_ai_winter_event_v1_${profileId}`;
}

export function normalizeEventDailyQuests(
  state: WinterEventPassState,
  today: string = getLocalEventDateKey()
): WinterEventPassState {
  if (state.questsDate === today) return state;
  return {
    ...state,
    questsDate: today,
    questProgress: {
      chat_3: 0,
      minigame_1: 0,
      music_1: 0,
      plugin_1: 0,
      council_1: 0,
    },
    questClaimed: {
      chat_3: false,
      minigame_1: false,
      music_1: false,
      plugin_1: false,
      council_1: false,
    },
  };
}

export function loadWinterEventPassForProfile(
  profileId: string
): WinterEventPassState {
  const fresh = createFreshWinterEventPassState();
  try {
    const raw = localStorage.getItem(getWinterEventStorageKey(profileId));
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<WinterEventPassState>;
    const validFrames = new Set(AVATAR_FRAMES.map((f) => f.id));
    const unlockedFrames = Array.isArray(parsed.unlockedFrames)
      ? Array.from(
          new Set(
            parsed.unlockedFrames.filter(
              (f): f is AvatarFrameId =>
                typeof f === 'string' && validFrames.has(f as AvatarFrameId)
            )
          )
        )
      : [];
    const activeFrameId =
      typeof parsed.activeFrameId === 'string' &&
      validFrames.has(parsed.activeFrameId as AvatarFrameId)
        ? (parsed.activeFrameId as AvatarFrameId)
        : null;

    const merged: WinterEventPassState = {
      anthropics:
        typeof parsed.anthropics === 'number' &&
        Number.isFinite(parsed.anthropics)
          ? Math.max(0, Math.trunc(parsed.anthropics))
          : fresh.anthropics,
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' &&
        Number.isFinite(parsed.unlockedLevel)
          ? Math.max(
              0,
              Math.min(EVENT_PASS_LEVELS.length, Math.trunc(parsed.unlockedLevel))
            )
          : 0,
      claimedFreeLevels: Array.isArray(parsed.claimedFreeLevels)
        ? parsed.claimedFreeLevels.filter(
            (n): n is number => typeof n === 'number'
          )
        : [],
      claimedVipLevels: Array.isArray(parsed.claimedVipLevels)
        ? parsed.claimedVipLevels.filter(
            (n): n is number => typeof n === 'number'
          )
        : [],
      vipPassUnlocked: Boolean(parsed.vipPassUnlocked),
      dailyGiftLastClaimDate:
        typeof parsed.dailyGiftLastClaimDate === 'string'
          ? parsed.dailyGiftLastClaimDate
          : null,
      questsDate:
        typeof parsed.questsDate === 'string'
          ? parsed.questsDate
          : fresh.questsDate,
      questProgress: {
        chat_3: Number(parsed.questProgress?.chat_3) || 0,
        minigame_1: Number(parsed.questProgress?.minigame_1) || 0,
        music_1: Number(parsed.questProgress?.music_1) || 0,
        plugin_1: Number(parsed.questProgress?.plugin_1) || 0,
        council_1: Number(parsed.questProgress?.council_1) || 0,
      },
      questClaimed: {
        chat_3: Boolean(parsed.questClaimed?.chat_3),
        minigame_1: Boolean(parsed.questClaimed?.minigame_1),
        music_1: Boolean(parsed.questClaimed?.music_1),
        plugin_1: Boolean(parsed.questClaimed?.plugin_1),
        council_1: Boolean(parsed.questClaimed?.council_1),
      },
      unlockedFrames,
      activeFrameId,
      crownUnlocked: Boolean(parsed.crownUnlocked),
      ataturkClaimed: Boolean(parsed.ataturkClaimed),
    };
    return normalizeEventDailyQuests(merged);
  } catch {
    return fresh;
  }
}

export function getSocialCreditAnthropicBonus(score: number): number {
  if (score >= 250) return 5;
  if (score >= 160) return 3;
  if (score >= 120) return 2;
  if (score >= 100) return 1;
  return 0;
}

export function getWinterEventRemainingMs(nowTs: number = Date.now()): number {
  const endTs = new Date(WINTER_EVENT_END_ISO).getTime();
  return Math.max(0, endTs - nowTs);
}

export function formatEventCountdown(ms: number): string {
  if (ms <= 0) return 'Сезон завершён';
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (days > 0) {
    return `${days}д ${String(hours).padStart(2, '0')}ч ${String(mins).padStart(2, '0')}м`;
  }
  const secs = totalSec % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface NationalChestSpec {
  chestName: string;
  titles: string[];
  frameIds: AvatarFrameId[];
  ornaments: Array<{ id: string; name: string }>;
  theme: { id: string; name: string };
  tokenRange: [number, number];
  scRange: [number, number];
  anthropicRange: [number, number];
  oretmikChance: number;
  luckChance: number;
  cosmeticChance: number;
  crownChance?: number;
  forceMinSc?: number;
}

const NATIONAL_CHEST_SPECS: Partial<Record<ChestTierId, NationalChestSpec>> = {
  chinese: {
    chestName: 'Китайский Сундук',
    titles: ['«龙之传人»', '«派对骄傲»', '«黄金长城»'],
    frameIds: ['chinese-crimson'],
    ornaments: [
      { id: 'chinese-lantern', name: 'Красный Фонарик' },
      { id: 'jade-dragon', name: 'Нефритовый Дракон' },
    ],
    theme: { id: 'nitro-chinese-imperial', name: 'Тема «Императорский Красный»' },
    tokenRange: [3, 6],
    scRange: [15, 55],
    anthropicRange: [4, 9],
    oretmikChance: 0.14,
    luckChance: 0.18,
    cosmeticChance: 0.25,
    forceMinSc: 15,
  },
  turkish: {
    chestName: 'Турецкий Сундук',
    titles: ['«Efsane»', '«Boğaz Sultanı»', '«ZIORDR Aslanı»'],
    frameIds: ['turkish-star', 'republic-crescent'],
    ornaments: [
      { id: 'turkish-fez', name: 'Турецкая Феска' },
      { id: 'nazar-amulet', name: 'Амулет Назар' },
    ],
    theme: { id: 'nitro-turkish-bosphorus', name: 'Тема «Закат Босфора»' },
    tokenRange: [3, 6],
    scRange: [10, 22],
    anthropicRange: [4, 9],
    oretmikChance: 0.14,
    luckChance: 0.18,
    cosmeticChance: 0.25,
  },
  kazakh: {
    chestName: 'Казахский Сундук',
    titles: ['«Батыр»', '«Дала Аңызы»', '«Алтын Орда»'],
    frameIds: ['kazakh-steppe'],
    ornaments: [
      { id: 'golden-berkut', name: 'Золотой Беркут' },
      { id: 'master-dombra', name: 'Домбра Мастера' },
    ],
    theme: { id: 'nitro-kazakh-steppe', name: 'Тема «Бирюзовая Степь»' },
    tokenRange: [3, 6],
    scRange: [10, 24],
    anthropicRange: [5, 9],
    oretmikChance: 0.15,
    luckChance: 0.19,
    cosmeticChance: 0.26,
  },
  spanish: {
    chestName: 'Испанский Сундук',
    titles: ['«Leyenda de Madrid»', '«Estrella Roja»', '«Fuego y Oro»'],
    frameIds: ['spanish-fiesta'],
    ornaments: [
      { id: 'spanish-fan', name: 'Испанский Веер' },
      { id: 'flamenco-rose', name: 'Роза Фламенко' },
    ],
    theme: { id: 'nitro-spanish-fiesta', name: 'Тема «Солнечная Фиеста»' },
    tokenRange: [3, 6],
    scRange: [10, 24],
    anthropicRange: [5, 9],
    oretmikChance: 0.16,
    luckChance: 0.2,
    cosmeticChance: 0.26,
  },
  italian: {
    chestName: 'Итальянский Сундук',
    titles: ['«Maestro di Roma»', '«Stella di Venezia»', '«Rinascimento»'],
    frameIds: ['italian-renaissance'],
    ornaments: [
      { id: 'venetian-mask', name: 'Венецианская Маска' },
      { id: 'roman-laurel', name: 'Римский Венок' },
    ],
    theme: { id: 'nitro-italian-renaissance', name: 'Тема «Итальянский Ренессанс»' },
    tokenRange: [3, 6],
    scRange: [12, 26],
    anthropicRange: [5, 10],
    oretmikChance: 0.17,
    luckChance: 0.2,
    cosmeticChance: 0.27,
  },
  polish: {
    chestName: 'Польский Сундук',
    titles: ['«Husarz ZIORDR»', '«Bursztynowy Orzeł»', '«Mistrz Krakowa»'],
    frameIds: ['polish-eagle'],
    ornaments: [
      { id: 'hussar-wing', name: 'Перо Гусара' },
      { id: 'amber-crest', name: 'Балтийский Янтарь' },
    ],
    theme: { id: 'nitro-polish-amber', name: 'Тема «Польский Янтарь»' },
    tokenRange: [3, 6],
    scRange: [12, 26],
    anthropicRange: [5, 10],
    oretmikChance: 0.18,
    luckChance: 0.21,
    cosmeticChance: 0.27,
  },
  german: {
    chestName: 'Немецкий Сундук',
    titles: ['«Meisterwerk»', '«Bauhaus Architekt»', '«Freiberg Legende»'],
    frameIds: ['german-bauhaus'],
    ornaments: [
      { id: 'bauhaus-gear', name: 'Механизм Баухауса' },
      { id: 'alpine-edelweiss', name: 'Альпийский Эдельвейс' },
    ],
    theme: { id: 'nitro-german-bauhaus', name: 'Тема «Баухаус Премиум»' },
    tokenRange: [4, 7],
    scRange: [14, 28],
    anthropicRange: [6, 11],
    oretmikChance: 0.22,
    luckChance: 0.23,
    cosmeticChance: 0.28,
  },
  greek: {
    chestName: 'Греческий Сундук',
    titles: ['«Σοφός του Ολύμπου»', '«Θρύλος της Ελλάδας»', '«Φως της Αθήνας»'],
    frameIds: ['greek-olympus'],
    ornaments: [
      { id: 'olympus-wreath', name: 'Венок Олимпа' },
      { id: 'marble-amphora', name: 'Амфора Афин' },
    ],
    theme: { id: 'nitro-greek-olympus', name: 'Тема «Сияние Олимпа»' },
    tokenRange: [4, 7],
    scRange: [15, 32],
    anthropicRange: [6, 12],
    oretmikChance: 0.25,
    luckChance: 0.25,
    cosmeticChance: 0.29,
    crownChance: 0.08,
  },
  portuguese: {
    chestName: 'Португальский Сундук',
    titles: ['«Navegador de Lisboa»', '«Fado Dourado»', '«Estrela do Atlântico»'],
    frameIds: ['portuguese-navigator'],
    ornaments: [
      { id: 'portuguese-compass', name: 'Компас Васко' },
      { id: 'azulejo-crest', name: 'Плитка Азулежу' },
    ],
    theme: { id: 'nitro-portuguese-atlantic', name: 'Тема «Атлантика Лиссабона»' },
    tokenRange: [3, 6],
    scRange: [11, 24],
    anthropicRange: [5, 10],
    oretmikChance: 0.16,
    luckChance: 0.2,
    cosmeticChance: 0.26,
  },
  romanian: {
    chestName: 'Румынский Сундук',
    titles: ['«Regele Carpaților»', '«Steaua Dunării»', '«Legendă din Brașov»'],
    frameIds: ['romanian-carpathian'],
    ornaments: [
      { id: 'carpathian-shield', name: 'Щит Карпат' },
      { id: 'dracula-ruby', name: 'Рубин Трансильвании' },
    ],
    theme: { id: 'nitro-romanian-carpathian', name: 'Тема «Карпатский Рассвет»' },
    tokenRange: [3, 6],
    scRange: [11, 24],
    anthropicRange: [5, 10],
    oretmikChance: 0.16,
    luckChance: 0.2,
    cosmeticChance: 0.26,
  },
  mongolian: {
    chestName: 'Монгольский Сундук',
    titles: ['«Мөнх Тэнгэр»', '«Алтан Соёмбо»', '«Тал Нутгийн Баатар»'],
    frameIds: ['mongolian-soyombo'],
    ornaments: [
      { id: 'soyombo-sun', name: 'Пламя Соёмбо' },
      { id: 'steppe-horsemen', name: 'Степной Скакун' },
    ],
    theme: { id: 'nitro-mongolian-sky', name: 'Тема «Вечное Небо»' },
    tokenRange: [3, 6],
    scRange: [12, 26],
    anthropicRange: [5, 10],
    oretmikChance: 0.18,
    luckChance: 0.21,
    cosmeticChance: 0.27,
  },
  uzbek: {
    chestName: 'Узбекский Сундук',
    titles: ['«Samarqand Yulduzi»', '«Registon Hikmati»', '«Buyuk Ipak Yoʻli»'],
    frameIds: ['uzbek-samarkand'],
    ornaments: [
      { id: 'samarkand-dome', name: 'Лазурь Регистана' },
      { id: 'golden-piala', name: 'Пиала Самарканда' },
    ],
    theme: { id: 'nitro-uzbek-registan', name: 'Тема «Узоры Регистана»' },
    tokenRange: [3, 6],
    scRange: [12, 26],
    anthropicRange: [5, 10],
    oretmikChance: 0.18,
    luckChance: 0.22,
    cosmeticChance: 0.27,
  },
  japanese: {
    chestName: 'Японский Сундук',
    titles: ['«桜の伝説»', '«富士の風»', '«日の出マスター»'],
    frameIds: ['japanese-sakura'],
    ornaments: [
      { id: 'sakura-branch', name: 'Ветвь Сакуры' },
      { id: 'origami-crane', name: 'Журавлик Оригами' },
    ],
    theme: { id: 'nitro-japanese-sakura', name: 'Тема «Сакура Киото»' },
    tokenRange: [4, 7],
    scRange: [14, 30],
    anthropicRange: [6, 11],
    oretmikChance: 0.24,
    luckChance: 0.24,
    cosmeticChance: 0.29,
    crownChance: 0.06,
  },
  malaysian: {
    chestName: 'Малайский Сундук',
    titles: ['«Bintang Melaka»', '«Cahaya Tropika»', '«Harimau Emas»'],
    frameIds: ['malaysian-bintang'],
    ornaments: [
      { id: 'hibiscus-bloom', name: 'Бунга Райя' },
      { id: 'bintang-emblem', name: '14-Лучевая Звезда' },
    ],
    theme: { id: 'nitro-malaysian-tropics', name: 'Тема «Сияние Куала-Лумпура»' },
    tokenRange: [3, 6],
    scRange: [12, 28],
    anthropicRange: [5, 10],
    oretmikChance: 0.19,
    luckChance: 0.22,
    cosmeticChance: 0.27,
  },
  indonesian: {
    chestName: 'Индонезийский Сундук',
    titles: ['«Sayap Garuda»', '«Permata Nusantara»', '«Cahaya Bali»'],
    frameIds: ['indonesian-garuda'],
    ornaments: [
      { id: 'garuda-crest', name: 'Золотая Гаруда' },
      { id: 'bali-lotus', name: 'Храмовый Батик' },
    ],
    theme: { id: 'nitro-indonesian-archipelago', name: 'Тема «Сокровища Бали»' },
    tokenRange: [3, 7],
    scRange: [12, 28],
    anthropicRange: [5, 10],
    oretmikChance: 0.2,
    luckChance: 0.22,
    cosmeticChance: 0.28,
  },
  panamanian: {
    chestName: 'Панамский Сундук',
    titles: ['«Puente de Dos Mares»', '«Estrella de Panamá»', '«Sol del Istmo»'],
    frameIds: ['panamanian-canal'],
    ornaments: [
      { id: 'panama-stars', name: 'Звёзды Перешейка' },
      { id: 'canal-compass', name: 'Шлюз Океанов' },
    ],
    theme: { id: 'nitro-panamanian-oceans', name: 'Тема «Два Океана Панамы»' },
    tokenRange: [3, 7],
    scRange: [13, 28],
    anthropicRange: [5, 10],
    oretmikChance: 0.2,
    luckChance: 0.23,
    cosmeticChance: 0.28,
  },
};

export function rollChestLoot(
  tier: ChestTierId,
  existingFrames: AvatarFrameId[],
  existingTitles: string[],
  luckPercent = 0
): ChestDropSummary {
  const randInt = (min: number, max: number) =>
    min + Math.floor(Math.random() * (max - min + 1));
  const luckFactor = getLuckDropFactor(luckPercent);
  const scaleAmt = (val: number) =>
    Math.max(1, Math.round(val * (luckFactor >= 1 ? 1 + (luckFactor - 1) * 0.25 : luckFactor)));

  const generalFrames = AVATAR_FRAMES.map((f) => f.id).filter(
    (id) =>
      id !== 'pixel-8bit-freiberg' &&
      id !== 'pixel-denis-exe' &&
      !existingFrames.includes(id)
  );

  const national = NATIONAL_CHEST_SPECS[tier];
  if (national) {
    let pickedTitle: string | undefined;
    let pickedFrame: AvatarFrameId | undefined;
    let pickedOrnament: { id: string; name: string } | undefined;
    let pickedTheme: { id: string; name: string } | undefined;

    // Strict rarity gate: 24-29% base chance -> picks at most ONE cosmetic type
    if (Math.random() < Math.min(0.42, national.cosmeticChance * luckFactor)) {
      const availableTitles = national.titles.filter((t) => !existingTitles.includes(t));
      const availableFrames = national.frameIds.filter((f) => !existingFrames.includes(f));
      const roll = Math.random();
      if (roll < 0.34 && availableTitles.length > 0) {
        pickedTitle = availableTitles[Math.floor(Math.random() * availableTitles.length)];
      } else if (roll < 0.62 && availableFrames.length > 0) {
        pickedFrame = availableFrames[0];
      } else if (roll < 0.86) {
        pickedOrnament =
          national.ornaments[Math.floor(Math.random() * national.ornaments.length)];
      } else {
        pickedTheme = national.theme;
      }
    }

    const rawSc = scaleAmt(randInt(national.scRange[0], national.scRange[1]));
    const socialCredit = national.forceMinSc
      ? Math.min(80, Math.max(national.forceMinSc, rawSc))
      : rawSc;

    return {
      chestName: national.chestName,
      chestTier: tier,
      tokens: scaleAmt(randInt(national.tokenRange[0], national.tokenRange[1])),
      socialCredit,
      anthropics: 0,
      oretmiki: Math.random() < Math.min(0.45, national.oretmikChance * luckFactor) ? 1 : 0,
      luckDelta: Math.random() < Math.min(0.42, national.luckChance * luckFactor) ? 1 : 0,
      title: pickedTitle,
      frameId: pickedFrame,
      ornamentId: pickedOrnament?.id,
      ornamentName: pickedOrnament?.name,
      profileThemeId: pickedTheme?.id,
      profileThemeName: pickedTheme?.name,
      crownUnlocked:
        national.crownChance && Math.random() < national.crownChance * luckFactor
          ? true
          : undefined,
    };
  }

  if (tier === 'banana') {
    let pickedTitle: string | undefined;
    let pickedFrame: AvatarFrameId | undefined;
    let bonusTheme: { id: string; name: string } | undefined;
    if (Math.random() < Math.min(0.4, 0.26 * luckFactor)) {
      const bananaTitles = ['Банановый Барон', 'Король Тропиков', 'Золотой Банан ZIORDR'].filter(
        (t) => !existingTitles.includes(t)
      );
      const r = Math.random();
      if (r < 0.42 && bananaTitles.length > 0) {
        pickedTitle = bananaTitles[0];
      } else if (r < 0.74 && generalFrames.length > 0) {
        pickedFrame = generalFrames[Math.floor(Math.random() * generalFrames.length)];
      } else {
        bonusTheme = { id: 'nitro-banana-gold', name: 'Тема «Золотой Банан»' };
      }
    }

    return {
      chestName: 'Банановый Сундук',
      chestTier: 'banana',
      tokens: scaleAmt(randInt(3, 7)),
      socialCredit: scaleAmt(randInt(10, 24)),
      anthropics: 0,
      oretmiki: Math.random() < Math.min(0.32, 0.16 * luckFactor) ? 1 : 0,
      luckDelta: Math.random() < Math.min(0.35, 0.2 * luckFactor) ? 1 : 0,
      title: pickedTitle,
      frameId: pickedFrame,
      profileThemeId: bonusTheme?.id,
      profileThemeName: bonusTheme?.name,
      crownUnlocked: Math.random() < 0.08 * luckFactor,
    };
  }

  if (tier === 'bronze') {
    // 28% consolation prize in cheap bronze chest
    if (Math.random() < 0.28 / Math.max(0.85, luckFactor)) {
      return {
        chestName: 'Бронзовый сундук',
        chestTier: 'bronze',
        tokens: 1,
        socialCredit: randInt(2, 5),
        anthropics: 0,
        oretmiki: 0,
        luckDelta: 0,
        isEmptyConsolation: true,
      };
    }

    const bonusTitle =
      Math.random() < Math.min(0.18, 0.11 * luckFactor) &&
      !existingTitles.includes('Удачливый Искатель')
        ? 'Удачливый Искатель'
        : undefined;
    return {
      chestName: 'Бронзовый сундук',
      chestTier: 'bronze',
      tokens: scaleAmt(randInt(1, 4)),
      socialCredit: scaleAmt(randInt(4, 10)),
      anthropics: 0,
      oretmiki: Math.random() < 0.04 * luckFactor ? 1 : 0,
      luckDelta: Math.random() < 0.1 * luckFactor ? 1 : 0,
      title: bonusTitle,
    };
  }

  if (tier === 'silver') {
    // 15% consolation prize in silver chest
    if (Math.random() < 0.15 / Math.max(0.85, luckFactor)) {
      return {
        chestName: 'Серебряный сундук',
        chestTier: 'silver',
        tokens: 1,
        socialCredit: randInt(3, 6),
        anthropics: 0,
        oretmiki: 0,
        luckDelta: 0,
        isEmptyConsolation: true,
      };
    }

    let candidateTitle: string | undefined;
    let silverFrame: AvatarFrameId | undefined;
    if (Math.random() < Math.min(0.34, 0.22 * luckFactor)) {
      const silverTitles = ['Охотник за Серебром', 'Искра Удачи'].filter(
        (t) => !existingTitles.includes(t)
      );
      if (silverTitles.length > 0 && Math.random() < 0.55) {
        candidateTitle = silverTitles[Math.floor(Math.random() * silverTitles.length)];
      } else if (generalFrames.length > 0) {
        silverFrame = generalFrames[Math.floor(Math.random() * generalFrames.length)];
      }
    }

    return {
      chestName: 'Серебряный сундук',
      chestTier: 'silver',
      tokens: scaleAmt(randInt(2, 5)),
      socialCredit: scaleAmt(randInt(8, 16)),
      anthropics: 0,
      oretmiki: Math.random() < Math.min(0.2, 0.1 * luckFactor) ? 1 : 0,
      luckDelta: Math.random() < Math.min(0.3, 0.18 * luckFactor) ? 1 : 0,
      title: candidateTitle,
      frameId: silverFrame,
    };
  }

  // Legendary chest: high value but strict 34% customization chance
  let legendTitle: string | undefined;
  let bonusFrame: AvatarFrameId | undefined;
  let bonusTheme: { id: string; name: string } | undefined;

  if (Math.random() < Math.min(0.48, 0.34 * luckFactor)) {
    const r = Math.random();
    const candidateTitles = ['Хранитель Зимы ZIORDR', 'Повелитель Сундуков ZIORDR'].filter(
      (t) => !existingTitles.includes(t)
    );
    if (r < 0.4 && generalFrames.length > 0) {
      bonusFrame = generalFrames[Math.floor(Math.random() * generalFrames.length)];
    } else if (r < 0.72 && candidateTitles.length > 0) {
      legendTitle = candidateTitles[0];
    } else {
      bonusTheme =
        Math.random() < 0.55
          ? { id: 'nitro-ziordr-cosmos', name: 'Тема «Космос ZIORDR Legend»' }
          : { id: 'nitro-cyber-neon', name: 'Тема «Неон Найт-Сити»' };
    }
  }

  return {
    chestName: 'Легендарный Сундук ZIORDR',
    chestTier: 'legendary',
    tokens: scaleAmt(randInt(5, 10)),
    socialCredit: scaleAmt(randInt(16, 36)),
    anthropics: 0,
    oretmiki: Math.random() < Math.min(0.5, 0.34 * luckFactor) ? (Math.random() < 0.2 ? 2 : 1) : 0,
    luckDelta: Math.random() < Math.min(0.45, 0.3 * luckFactor) ? randInt(1, 2) : 0,
    frameId: bonusFrame,
    title: legendTitle,
    profileThemeId: bonusTheme?.id,
    profileThemeName: bonusTheme?.name,
    crownUnlocked: Math.random() < Math.min(0.22, 0.14 * luckFactor),
  };
}

