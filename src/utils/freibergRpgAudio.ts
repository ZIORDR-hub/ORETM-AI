// Audio engine for ORETM: Freiberg Quest
// Supports embedded OST MP3 tracks with dual-deck crossfading (loop = true & synced to musicVolume),
// warm OneShot-inspired electric-piano / ambient Web Audio synth, and 8-bit / MP3 SFX.

export const REWARD_SFX_URL =
  '/assets/aistudio/64._Starr_Park_Main_Menu_5c4d3151.mp3';

export const MENU_AMBIENT_MP3_URL =
  '/assets/aistudio/Level_Music_speed_6db282b5.mp3';

export type RpgBgmTrackKey =
  | 'town'
  | 'remember'
  | 'someplace'
  | 'my_burden'
  | 'dark_room'
  | 'wind_ambience'
  | 'boss'
  | 'kaufland'
  | 'school'
  | 'chinese'
  | 'pool'
  | 'skate'
  | 'polizei'
  | 'bahnhof'
  | 'dresden'
  | 'archives'
  | 'train'
  | 'mall'
  | 'hotel'
  | 'horror_hotel'
  | 'airport'
  | 'flight'
  | 'istanbul'
  | 'madrid'
  | 'shanghai_china'
  | 'almaty'
  | 'newyork'
  | 'menu_ambient';

export type RpgAudioEngineMode = 'mp3' | 'oneshot_synth' | 'chiptune';

export interface RpgMp3TrackMeta {
  key: RpgBgmTrackKey;
  url: string;
  title: string;
  subtitle: string;
  durationLabel: string;
}

export const RPG_MP3_TRACK_ORDER: RpgBgmTrackKey[] = [
  'school',
  'town',
  'dresden',
  'shanghai_china',
  'menu_ambient',
  'remember',
  'someplace',
  'my_burden',
  'dark_room',
  'wind_ambience',
  'boss',
  'horror_hotel',
];

export const RPG_MP3_TRACKS: Record<RpgBgmTrackKey, RpgMp3TrackMeta> = {
  town: {
    key: 'town',
    url: '/assets/aistudio/Navigate_5c4d3338.mp3',
    title: 'Navigate · Фрайберг и Кебабная',
    subtitle: 'Главная атмосферная тема прогулки по Фрайбергу и Kebab Haus',
    durationLabel: '3:02',
  },
  remember: {
    key: 'remember',
    url: '/assets/aistudio/03._Remember_a89e0834.mp3',
    title: '03. Remember',
    subtitle: 'Квартира Чайковского 6, офис ZIORDR и Фридебург',
    durationLabel: '1:54',
  },
  someplace: {
    key: 'someplace',
    url: '/assets/aistudio/02._Someplace_I_knew_7d7c3306.mp3',
    title: '02. Someplace I Knew',
    subtitle: 'Школа Oehain, район Армина и Дениса, вечерний двор',
    durationLabel: '2:12',
  },
  my_burden: {
    key: 'my_burden',
    url: '/assets/aistudio/01._My_Burden_Is_Lead_19019be8.mp3',
    title: '01. My Burden Is Lead',
    subtitle: 'Драматичный финал у 4-го этажа и погоня Polizei',
    durationLabel: '2:04',
  },
  dark_room: {
    key: 'dark_room',
    url: '/assets/aistudio/computer_room_1678103a.mp3',
    title: 'Computer Room',
    subtitle: 'Тёмная комната ORETM AI · неоновый монитор ПК',
    durationLabel: '1:48',
  },
  wind_ambience: {
    key: 'wind_ambience',
    url: '/assets/aistudio/MinesAmbienceWind_3e0d2c8a.mp3',
    title: 'Mines Ambience Wind',
    subtitle: 'Серверная ZIORDR Studio и тихий холодный ветер',
    durationLabel: '2:15',
  },
  boss: {
    key: 'boss',
    url: '/assets/aistudio/30_Factory_f6e397b9.mp3',
    title: '30. Factory',
    subtitle: 'Динамичная битва с боссами и рейдом на Женю',
    durationLabel: '2:32',
  },
  kaufland: {
    key: 'kaufland',
    url: '/assets/aistudio/OnLittleCatFeet_8a1aff54.mp3',
    title: 'Kaufland Market',
    subtitle: 'Покупки, кассы и перекусы в супермаркете Kaufland',
    durationLabel: '2:07',
  },
  school: {
    key: 'school',
    url: '/assets/aistudio/144._Underwater_Main_Menu_245befa0.mp3',
    title: '144. Underwater Main Menu',
    subtitle: 'Трек #1 Плеера ORETM · Школа Oehain и Скейт-парк',
    durationLabel: '2:24',
  },
  chinese: {
    key: 'chinese',
    url: '/assets/aistudio/jeancarlosmontoya-chinese-new-year-logo-01-542072_330bc37c.mp3',
    title: 'China Bistro Lanterns',
    subtitle: 'Уютный Китайский ресторанчик с красными фонарями',
    durationLabel: '0:24',
  },
  pool: {
    key: 'pool',
    url: '/assets/aistudio/02._Someplace_I_knew_7d7c3306.mp3',
    title: 'Johannisbad Pool',
    subtitle: 'Эхо голубых дорожек крытого бассейна Йоханнис',
    durationLabel: '2:12',
  },
  skate: {
    key: 'skate',
    url: '/assets/aistudio/144._Underwater_Main_Menu_245befa0.mp3',
    title: '144. Underwater · Скейт-парк',
    subtitle: 'Скейт-парк Фрайберга: рампы, перила и трюки',
    durationLabel: '2:24',
  },
  polizei: {
    key: 'polizei',
    url: '/assets/aistudio/01._My_Burden_Is_Lead_19019be8.mp3',
    title: 'Polizei Pursuit',
    subtitle: 'Погоня патрульной машины с мигалками по Фрайбергу',
    durationLabel: '2:04',
  },
  bahnhof: {
    key: 'bahnhof',
    url: '/assets/aistudio/OnLittleCatFeet_8a1aff54.mp3',
    title: 'Bahnhof Freiberg',
    subtitle: 'Железнодорожный вокзал Фрайберга, перрон и поезда DB',
    durationLabel: '2:07',
  },
  dresden: {
    key: 'dresden',
    url: '/assets/aistudio/EleventhHour_cb811084.mp3',
    title: 'Eleventh Hour · Дрезден',
    subtitle: 'Центр Дрездена, ТЦ Centrum Galerie, Вокзал и полёт',
    durationLabel: '2:45',
  },
  archives: {
    key: 'archives',
    url: '/assets/aistudio/MinesAmbienceWind_3e0d2c8a.mp3',
    title: 'ZIORDR Sub-Archives',
    subtitle: 'Тёмные подземелья архивов ZIORDR · режим фонарика',
    durationLabel: '2:15',
  },
  train: {
    key: 'train',
    url: '/assets/aistudio/03._Remember_a89e0834.mp3',
    title: 'Saxony Regional Express',
    subtitle: 'Поездка на региональном экспрессе через саксонский лес',
    durationLabel: '1:54',
  },
  mall: {
    key: 'mall',
    url: '/assets/aistudio/EleventhHour_cb811084.mp3',
    title: 'Eleventh Hour · ТЦ Дрездена',
    subtitle: 'Торговый центр Дрездена, эскалаторы и фуд-корт',
    durationLabel: '2:45',
  },
  hotel: {
    key: 'hotel',
    url: '/assets/aistudio/03._Remember_a89e0834.mp3',
    title: 'Dresden Lounge Hotel',
    subtitle: 'Уютный отель Дрездена, ресепшн и тёплые номера',
    durationLabel: '1:54',
  },
  horror_hotel: {
    key: 'horror_hotel',
    url: '/assets/aistudio/MinesAmbienceWind_3e0d2c8a.mp3',
    title: 'Hotel 100 Doors Ambience',
    subtitle: 'Жуткий хоррор-отель: шорохи, мигание ламп и Rush',
    durationLabel: '2:15',
  },
  airport: {
    key: 'airport',
    url: '/assets/aistudio/EleventhHour_cb811084.mp3',
    title: 'Eleventh Hour · Аэропорт DRS',
    subtitle: 'Терминал вылета, табло рейсов и зона посадки',
    durationLabel: '2:45',
  },
  flight: {
    key: 'flight',
    url: '/assets/aistudio/EleventhHour_cb811084.mp3',
    title: 'Eleventh Hour · Полёт',
    subtitle: 'Полёт над облаками на высоте 10 000 метров',
    durationLabel: '2:45',
  },
  istanbul: {
    key: 'istanbul',
    url: '/assets/aistudio/Ambience_2_7deaa387.mp3',
    title: 'Ambience 2 · Стамбул',
    subtitle: 'Стамбул: Гранд-базар, Босфор и горячий турецкий чай',
    durationLabel: '2:30',
  },
  madrid: {
    key: 'madrid',
    url: '/assets/aistudio/Ambience_2_7deaa387.mp3',
    title: 'Ambience 2 · Мадрид',
    subtitle: 'Мадрид: солнечная площадь, фламенко и паэлья',
    durationLabel: '2:30',
  },
  shanghai_china: {
    key: 'shanghai_china',
    url: '/assets/aistudio/Ambience_2_7deaa387.mp3',
    title: 'Ambience 2 · Мировые города',
    subtitle: 'Стамбул, Шанхай (I Wanna Go to China), Алматы, Мадрид, Нью-Йорк',
    durationLabel: '2:30',
  },
  almaty: {
    key: 'almaty',
    url: '/assets/aistudio/Ambience_2_7deaa387.mp3',
    title: 'Ambience 2 · Алматы',
    subtitle: 'Алматы: горы Алатау, яблоки и тёплый ветер степей',
    durationLabel: '2:30',
  },
  newyork: {
    key: 'newyork',
    url: '/assets/aistudio/Ambience_2_7deaa387.mp3',
    title: 'Ambience 2 · Нью-Йорк',
    subtitle: 'Нью-Йорк: неоновые небоскрёбы и жёлтые такси',
    durationLabel: '2:30',
  },
  menu_ambient: {
    key: 'menu_ambient',
    url: MENU_AMBIENT_MP3_URL,
    title: 'Level Music · Ambient',
    subtitle: 'Атмосферный эмбиент экранов загрузки, меню и ожидания',
    durationLabel: 'Loop',
  },
};

type SynthSequence = {
  tempoMs: number;
  cutoffHz: number;
  lead: number[];
  pad: number[];
};

const ONESHOT_SYNTH_PATTERNS: Record<RpgBgmTrackKey, SynthSequence> = {
  town: {
    tempoMs: 260,
    cutoffHz: 1650,
    lead: [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      440, 0, 523.25, 659.25, 587.33, 0, 493.88, 392,
      523.25, 0, 659.25, 783.99, 880, 0, 783.99, 659.25,
      587.33, 659.25, 523.25, 493.88, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 146.83, 0, 196, 0,
      110, 0, 164.81, 0, 123.47, 0, 196, 0,
      130.81, 0, 196, 0, 174.61, 0, 196, 0,
      146.83, 0, 196, 0, 130.81, 0, 196, 0,
    ],
  },
  remember: {
    tempoMs: 310,
    cutoffHz: 1450,
    lead: [
      440, 0, 523.25, 0, 659.25, 0, 587.33, 523.25,
      392, 0, 493.88, 0, 523.25, 0, 440, 0,
      349.23, 0, 440, 0, 523.25, 0, 493.88, 440,
      392, 0, 329.63, 0, 392, 0, 0, 0,
    ],
    pad: [
      110, 0, 0, 164.81, 0, 0, 146.83, 0,
      98, 0, 0, 146.83, 0, 0, 130.81, 0,
      87.31, 0, 0, 130.81, 0, 0, 123.47, 0,
      98, 0, 0, 146.83, 0, 0, 110, 0,
    ],
  },
  dark_room: {
    tempoMs: 280,
    cutoffHz: 1200,
    lead: [
      392, 0, 0, 466.16, 0, 523.25, 0, 0,
      349.23, 0, 0, 440, 0, 392, 0, 0,
      311.13, 0, 0, 392, 0, 466.16, 0, 0,
      349.23, 0, 311.13, 0, 293.66, 0, 0, 0,
    ],
    pad: [
      98, 0, 146.83, 0, 98, 0, 155.56, 0,
      87.31, 0, 130.81, 0, 87.31, 0, 146.83, 0,
      77.78, 0, 116.54, 0, 77.78, 0, 130.81, 0,
      87.31, 0, 116.54, 0, 98, 0, 0, 0,
    ],
  },
  wind_ambience: {
    tempoMs: 360,
    cutoffHz: 950,
    lead: [
      293.66, 0, 0, 0, 349.23, 0, 0, 440,
      0, 0, 392, 0, 0, 0, 329.63, 0,
      261.63, 0, 0, 0, 329.63, 0, 0, 392,
      0, 0, 349.23, 0, 0, 0, 293.66, 0,
    ],
    pad: [
      73.42, 0, 0, 0, 110, 0, 0, 0,
      65.41, 0, 0, 0, 98, 0, 0, 0,
      87.31, 0, 0, 0, 130.81, 0, 0, 0,
      73.42, 0, 0, 0, 110, 0, 0, 0,
    ],
  },
  boss: {
    tempoMs: 145,
    cutoffHz: 2200,
    lead: [
      293.66, 293.66, 587.33, 440, 0, 415.3, 392, 349.23,
      293.66, 349.23, 392, 523.25, 587.33, 0, 698.46, 659.25,
      261.63, 261.63, 523.25, 392, 0, 369.99, 349.23, 329.63,
      293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 0,
    ],
    pad: [
      73.42, 146.83, 73.42, 146.83, 73.42, 146.83, 98, 116.54,
      73.42, 146.83, 87.31, 130.81, 98, 146.83, 116.54, 130.81,
      65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 87.31, 98,
      73.42, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 110,
    ],
  },
  someplace: {
    tempoMs: 320,
    cutoffHz: 1350,
    lead: [
      392, 0, 493.88, 587.33, 523.25, 0, 440, 392,
      329.63, 0, 392, 493.88, 440, 0, 0, 0,
      349.23, 0, 440, 523.25, 493.88, 0, 392, 349.23,
      329.63, 0, 293.66, 0, 392, 0, 0, 0,
    ],
    pad: [
      98, 0, 146.83, 0, 130.81, 0, 164.81, 0,
      82.41, 0, 123.47, 0, 110, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 98, 0, 146.83, 0,
      82.41, 0, 98, 0, 98, 0, 0, 0,
    ],
  },
  my_burden: {
    tempoMs: 250,
    cutoffHz: 1150,
    lead: [
      311.13, 0, 349.23, 392, 466.16, 0, 392, 349.23,
      311.13, 0, 293.66, 261.63, 293.66, 0, 0, 0,
      392, 0, 466.16, 523.25, 587.33, 0, 466.16, 392,
      349.23, 0, 311.13, 293.66, 261.63, 0, 0, 0,
    ],
    pad: [
      77.78, 0, 116.54, 0, 98, 0, 146.83, 0,
      77.78, 0, 116.54, 0, 73.42, 0, 110, 0,
      98, 0, 146.83, 0, 87.31, 0, 130.81, 0,
      77.78, 0, 98, 0, 65.41, 0, 0, 0,
    ],
  },
  kaufland: {
    tempoMs: 230,
    cutoffHz: 1850,
    lead: [
      587.33, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0,
      440, 523.25, 587.33, 0, 523.25, 440, 392, 0,
      587.33, 783.99, 880, 0, 783.99, 659.25, 587.33, 0,
      523.25, 587.33, 659.25, 587.33, 523.25, 0, 0, 0,
    ],
    pad: [
      146.83, 0, 220, 0, 130.81, 0, 196, 0,
      110, 0, 164.81, 0, 98, 0, 196, 0,
      146.83, 0, 220, 0, 164.81, 0, 246.94, 0,
      130.81, 0, 196, 0, 130.81, 0, 0, 0,
    ],
  },
  school: {
    tempoMs: 270,
    cutoffHz: 1550,
    lead: [
      440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
      440, 0, 392, 440, 523.25, 0, 440, 0,
      392, 0, 493.88, 587.33, 659.25, 0, 587.33, 493.88,
      440, 0, 392, 349.23, 440, 0, 0, 0,
    ],
    pad: [
      110, 0, 164.81, 0, 130.81, 0, 196, 0,
      98, 0, 146.83, 0, 110, 0, 164.81, 0,
      98, 0, 146.83, 0, 123.47, 0, 196, 0,
      110, 0, 146.83, 0, 110, 0, 0, 0,
    ],
  },
  chinese: {
    tempoMs: 245,
    cutoffHz: 1700,
    lead: [
      659.25, 783.99, 880, 0, 783.99, 659.25, 523.25, 0,
      587.33, 659.25, 783.99, 0, 659.25, 523.25, 440, 0,
      523.25, 587.33, 659.25, 880, 783.99, 659.25, 587.33, 0,
      523.25, 440, 392, 440, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 130.81, 0, 196, 0,
      146.83, 0, 220, 0, 110, 0, 164.81, 0,
      130.81, 0, 196, 0, 146.83, 0, 220, 0,
      110, 0, 164.81, 0, 130.81, 0, 0, 0,
    ],
  },
  pool: {
    tempoMs: 310,
    cutoffHz: 1300,
    lead: [
      523.25, 0, 659.25, 0, 783.99, 0, 987.77, 0,
      783.99, 0, 659.25, 0, 587.33, 0, 523.25, 0,
      493.88, 0, 659.25, 0, 783.99, 0, 880, 0,
      783.99, 0, 587.33, 0, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 0, 196, 0, 0, 261.63, 0,
      110, 0, 0, 164.81, 0, 0, 220, 0,
      123.47, 0, 0, 196, 0, 0, 246.94, 0,
      130.81, 0, 0, 196, 0, 0, 130.81, 0,
    ],
  },
  skate: {
    tempoMs: 175,
    cutoffHz: 2000,
    lead: [
      440, 523.25, 659.25, 0, 587.33, 523.25, 440, 392,
      440, 523.25, 659.25, 783.99, 659.25, 0, 587.33, 0,
      392, 493.88, 587.33, 0, 523.25, 493.88, 392, 349.23,
      392, 493.88, 587.33, 659.25, 523.25, 0, 0, 0,
    ],
    pad: [
      110, 164.81, 110, 164.81, 130.81, 196, 130.81, 196,
      110, 164.81, 110, 164.81, 98, 146.83, 98, 146.83,
      98, 146.83, 98, 146.83, 87.31, 130.81, 87.31, 130.81,
      98, 146.83, 123.47, 196, 110, 0, 0, 0,
    ],
  },
  polizei: {
    tempoMs: 140,
    cutoffHz: 2150,
    lead: [
      587.33, 0, 783.99, 0, 587.33, 0, 783.99, 0,
      622.25, 0, 830.61, 0, 622.25, 0, 830.61, 0,
      587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25,
      440, 523.25, 587.33, 659.25, 783.99, 0, 587.33, 0,
    ],
    pad: [
      146.83, 146.83, 196, 196, 146.83, 146.83, 196, 196,
      155.56, 155.56, 207.65, 207.65, 155.56, 155.56, 207.65, 207.65,
      130.81, 196, 130.81, 196, 110, 164.81, 110, 164.81,
      98, 146.83, 110, 164.81, 146.83, 0, 146.83, 0,
    ],
  },
  bahnhof: {
    tempoMs: 255,
    cutoffHz: 1700,
    lead: [
      523.25, 0, 659.25, 783.99, 659.25, 0, 523.25, 587.33,
      440, 0, 523.25, 659.25, 587.33, 0, 493.88, 0,
      523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25,
      493.88, 523.25, 587.33, 0, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 146.83, 0, 196, 0,
      110, 0, 164.81, 0, 123.47, 0, 196, 0,
      130.81, 0, 196, 0, 174.61, 0, 196, 0,
      146.83, 0, 196, 0, 130.81, 0, 0, 0,
    ],
  },
  dresden: {
    tempoMs: 280,
    cutoffHz: 1550,
    lead: [
      440, 0, 523.25, 659.25, 587.33, 0, 523.25, 440,
      392, 0, 493.88, 587.33, 523.25, 0, 440, 0,
      349.23, 0, 440, 523.25, 659.25, 0, 587.33, 523.25,
      493.88, 0, 440, 0, 392, 0, 0, 0,
    ],
    pad: [
      110, 0, 164.81, 0, 146.83, 0, 196, 0,
      98, 0, 146.83, 0, 130.81, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 146.83, 0, 196, 0,
      123.47, 0, 164.81, 0, 110, 0, 0, 0,
    ],
  },
  archives: {
    tempoMs: 360,
    cutoffHz: 920,
    lead: [
      261.63, 0, 0, 311.13, 0, 0, 293.66, 0,
      246.94, 0, 0, 0, 293.66, 0, 261.63, 0,
      233.08, 0, 0, 261.63, 0, 0, 246.94, 0,
      220, 0, 0, 0, 196, 0, 0, 0,
    ],
    pad: [
      65.41, 0, 0, 0, 98, 0, 0, 0,
      61.74, 0, 0, 0, 92.5, 0, 0, 0,
      58.27, 0, 0, 0, 87.31, 0, 0, 0,
      55, 0, 0, 0, 82.41, 0, 0, 0,
    ],
  },
  train: {
    tempoMs: 220,
    cutoffHz: 1500,
    lead: [
      392, 0, 493.88, 0, 587.33, 0, 659.25, 0,
      587.33, 0, 493.88, 0, 523.25, 0, 440, 0,
      392, 0, 493.88, 0, 587.33, 0, 783.99, 0,
      659.25, 0, 587.33, 0, 493.88, 0, 0, 0,
    ],
    pad: [
      98, 98, 146.83, 146.83, 130.81, 130.81, 164.81, 164.81,
      98, 98, 146.83, 146.83, 110, 110, 164.81, 164.81,
      98, 98, 146.83, 146.83, 123.47, 123.47, 164.81, 164.81,
      130.81, 130.81, 146.83, 146.83, 98, 0, 0, 0,
    ],
  },
  mall: {
    tempoMs: 215,
    cutoffHz: 1850,
    lead: [
      587.33, 659.25, 783.99, 0, 880, 783.99, 659.25, 0,
      523.25, 587.33, 659.25, 0, 587.33, 523.25, 440, 0,
      587.33, 659.25, 783.99, 987.77, 880, 783.99, 659.25, 0,
      523.25, 587.33, 659.25, 523.25, 440, 0, 0, 0,
    ],
    pad: [
      146.83, 0, 220, 0, 130.81, 0, 196, 0,
      110, 0, 164.81, 0, 146.83, 0, 220, 0,
      130.81, 0, 196, 0, 164.81, 0, 246.94, 0,
      146.83, 0, 196, 0, 130.81, 0, 0, 0,
    ],
  },
  hotel: {
    tempoMs: 290,
    cutoffHz: 1350,
    lead: [
      440, 0, 523.25, 0, 659.25, 0, 587.33, 0,
      392, 0, 493.88, 0, 587.33, 0, 523.25, 0,
      349.23, 0, 440, 0, 523.25, 0, 493.88, 0,
      392, 0, 440, 0, 523.25, 0, 0, 0,
    ],
    pad: [
      110, 0, 164.81, 0, 98, 0, 146.83, 0,
      87.31, 0, 130.81, 0, 98, 0, 146.83, 0,
      110, 0, 164.81, 0, 130.81, 0, 196, 0,
      98, 0, 146.83, 0, 110, 0, 0, 0,
    ],
  },
  horror_hotel: {
    tempoMs: 370,
    cutoffHz: 820,
    lead: [
      246.94, 0, 0, 261.63, 0, 0, 233.08, 0,
      0, 220, 0, 0, 196, 0, 0, 0,
      277.18, 0, 0, 246.94, 0, 0, 220, 0,
      0, 185, 0, 0, 164.81, 0, 0, 0,
    ],
    pad: [
      61.74, 0, 0, 0, 65.41, 0, 0, 0,
      58.27, 0, 0, 0, 55, 0, 0, 0,
      69.3, 0, 0, 0, 61.74, 0, 0, 0,
      55, 0, 0, 0, 49, 0, 0, 0,
    ],
  },
  airport: {
    tempoMs: 245,
    cutoffHz: 1650,
    lead: [
      523.25, 0, 659.25, 783.99, 880, 0, 783.99, 659.25,
      587.33, 0, 659.25, 783.99, 659.25, 0, 523.25, 0,
      440, 0, 523.25, 659.25, 783.99, 0, 659.25, 587.33,
      523.25, 0, 587.33, 659.25, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 146.83, 0, 220, 0,
      110, 0, 164.81, 0, 130.81, 0, 196, 0,
      146.83, 0, 220, 0, 164.81, 0, 246.94, 0,
      130.81, 0, 196, 0, 130.81, 0, 0, 0,
    ],
  },
  flight: {
    tempoMs: 280,
    cutoffHz: 1480,
    lead: [
      523.25, 0, 783.99, 0, 659.25, 0, 880, 0,
      783.99, 0, 659.25, 0, 587.33, 0, 523.25, 0,
      440, 0, 659.25, 0, 587.33, 0, 783.99, 0,
      659.25, 0, 523.25, 0, 587.33, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 0, 196, 0, 0, 164.81, 0,
      110, 0, 0, 164.81, 0, 0, 146.83, 0,
      87.31, 0, 0, 130.81, 0, 0, 146.83, 0,
      130.81, 0, 0, 196, 0, 0, 130.81, 0,
    ],
  },
  istanbul: {
    tempoMs: 210,
    cutoffHz: 1750,
    lead: [
      587.33, 622.25, 740, 880, 740, 622.25, 587.33, 0,
      587.33, 740, 880, 932.33, 880, 740, 622.25, 0,
      493.88, 587.33, 622.25, 740, 622.25, 587.33, 493.88, 0,
      440, 493.88, 587.33, 622.25, 587.33, 0, 0, 0,
    ],
    pad: [
      146.83, 0, 220, 0, 146.83, 0, 220, 0,
      155.56, 0, 233.08, 0, 146.83, 0, 220, 0,
      123.47, 0, 185, 0, 146.83, 0, 220, 0,
      110, 0, 164.81, 0, 146.83, 0, 0, 0,
    ],
  },
  madrid: {
    tempoMs: 195,
    cutoffHz: 1800,
    lead: [
      659.25, 698.46, 880, 0, 783.99, 698.46, 659.25, 0,
      587.33, 659.25, 698.46, 0, 659.25, 587.33, 523.25, 0,
      659.25, 880, 987.77, 0, 880, 783.99, 698.46, 0,
      659.25, 587.33, 523.25, 493.88, 523.25, 0, 0, 0,
    ],
    pad: [
      164.81, 0, 246.94, 0, 146.83, 0, 220, 0,
      130.81, 0, 196, 0, 110, 0, 164.81, 0,
      146.83, 0, 220, 0, 130.81, 0, 196, 0,
      123.47, 0, 164.81, 0, 130.81, 0, 0, 0,
    ],
  },
  shanghai_china: {
    tempoMs: 175,
    cutoffHz: 1950,
    lead: [
      659.25, 783.99, 880, 1046.5, 880, 783.99, 659.25, 0,
      587.33, 659.25, 783.99, 880, 783.99, 659.25, 523.25, 0,
      523.25, 659.25, 783.99, 1046.5, 1174.66, 1046.5, 880, 0,
      783.99, 659.25, 587.33, 523.25, 659.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 164.81, 0, 261.63, 0,
      146.83, 0, 220, 0, 130.81, 0, 196, 0,
      130.81, 0, 196, 0, 164.81, 0, 261.63, 0,
      146.83, 0, 196, 0, 130.81, 0, 0, 0,
    ],
  },
  almaty: {
    tempoMs: 240,
    cutoffHz: 1620,
    lead: [
      440, 587.33, 659.25, 0, 587.33, 523.25, 440, 0,
      392, 493.88, 587.33, 0, 523.25, 440, 392, 0,
      440, 587.33, 783.99, 0, 659.25, 587.33, 523.25, 0,
      440, 523.25, 587.33, 440, 392, 0, 0, 0,
    ],
    pad: [
      110, 0, 164.81, 0, 146.83, 0, 220, 0,
      98, 0, 146.83, 0, 110, 0, 164.81, 0,
      146.83, 0, 220, 0, 130.81, 0, 196, 0,
      110, 0, 164.81, 0, 110, 0, 0, 0,
    ],
  },
  newyork: {
    tempoMs: 165,
    cutoffHz: 2100,
    lead: [
      523.25, 622.25, 783.99, 0, 932.33, 783.99, 622.25, 523.25,
      466.16, 587.33, 698.46, 0, 783.99, 698.46, 587.33, 0,
      523.25, 622.25, 783.99, 1046.5, 932.33, 783.99, 622.25, 0,
      587.33, 698.46, 783.99, 622.25, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 196, 130.81, 196, 116.54, 174.61, 116.54, 174.61,
      130.81, 196, 155.56, 233.08, 146.83, 220, 116.54, 174.61,
      130.81, 196, 130.81, 196, 116.54, 174.61, 116.54, 174.61,
      146.83, 220, 155.56, 233.08, 130.81, 0, 0, 0,
    ],
  },
  menu_ambient: {
    tempoMs: 360,
    cutoffHz: 1180,
    lead: [
      392, 0, 0, 493.88, 0, 587.33, 0, 0,
      523.25, 0, 0, 440, 0, 392, 0, 0,
      329.63, 0, 0, 392, 0, 493.88, 0, 0,
      440, 0, 392, 0, 329.63, 0, 0, 0,
    ],
    pad: [
      98, 0, 146.83, 0, 98, 0, 146.83, 0,
      110, 0, 164.81, 0, 110, 0, 164.81, 0,
      82.41, 0, 123.47, 0, 82.41, 0, 123.47, 0,
      98, 0, 146.83, 0, 98, 0, 0, 0,
    ],
  },
};

class FreibergRpgAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicVolume = 0.72;
  private sfxVolume = 0.82;
  private audioMode: RpgAudioEngineMode = 'mp3';
  private manualTrackOverride: RpgBgmTrackKey | null = null;
  private activeTrackKey: RpgBgmTrackKey | null = null;
  private bgmTimer: number | null = null;
  private stepIndex = 0;

  // Dual-deck BGM engine for smooth crossfading between locations
  private activeDeck: HTMLAudioElement | null = null;
  private activeDeckUrl = '';
  private fadingDeck: HTMLAudioElement | null = null;
  private activeFadeTimer: number | null = null;
  private outgoingFadeTimer: number | null = null;
  private playSeqToken = 0;
  private bgmDuckFactor = 1;
  private duckRestoreTimer: number | null = null;
  private pendingGestureUnlockKey: RpgBgmTrackKey | null = null;
  private gestureUnlockBound = false;

  // Short non-looping reward / purchase / quest SFX channel
  private rewardSfxEl: HTMLAudioElement | null = null;
  private rewardSfxTimer: number | null = null;
  private rewardSfxFadeTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getTargetBgmGain(): number {
    if (this.muted) return 0;
    return Math.max(0, Math.min(1, this.musicVolume * 0.88 * this.bgmDuckFactor));
  }

  private clearActiveFade() {
    if (this.activeFadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.activeFadeTimer);
      this.activeFadeTimer = null;
    }
  }

  private clearOutgoingFade() {
    if (this.outgoingFadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.outgoingFadeTimer);
      this.outgoingFadeTimer = null;
    }
  }

  private stopDeckImmediate(deck: HTMLAudioElement | null) {
    if (!deck) return;
    try {
      deck.pause();
      deck.removeAttribute('src');
      deck.load();
    } catch {
      // ignore disposal error
    }
  }

  private fadeOutAndDisposeOutgoing(deck: HTMLAudioElement, durationMs: number) {
    this.clearOutgoingFade();
    this.fadingDeck = deck;
    if (durationMs <= 20 || typeof window === 'undefined') {
      this.stopDeckImmediate(deck);
      if (this.fadingDeck === deck) this.fadingDeck = null;
      return;
    }
    const startVol = deck.volume;
    const steps = Math.max(5, Math.round(durationMs / 25));
    let step = 0;
    this.outgoingFadeTimer = window.setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      try {
        deck.volume = Math.max(0, Math.min(1, startVol * (1 - t)));
      } catch {
        // ignore volume set error
      }
      if (t >= 1) {
        this.clearOutgoingFade();
        this.stopDeckImmediate(deck);
        if (this.fadingDeck === deck) this.fadingDeck = null;
      }
    }, 25);
  }

  private fadeActiveDeckVolume(targetVol: number, durationMs: number, onDone?: () => void) {
    this.clearActiveFade();
    const el = this.activeDeck;
    if (!el || durationMs <= 20 || typeof window === 'undefined') {
      if (el) {
        el.volume = Math.max(0, Math.min(1, targetVol));
      }
      onDone?.();
      return;
    }
    const startVol = el.volume;
    const steps = Math.max(5, Math.round(durationMs / 25));
    let step = 0;
    this.activeFadeTimer = window.setInterval(() => {
      if (this.activeDeck !== el) {
        this.clearActiveFade();
        return;
      }
      step += 1;
      const t = Math.min(1, step / steps);
      // Smooth ease-out curve for natural volume transition
      const eased = 1 - Math.pow(1 - t, 2);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * eased));
      if (t >= 1) {
        this.clearActiveFade();
        onDone?.();
      }
    }, 25);
  }

  private installGestureUnlockRetry() {
    if (this.gestureUnlockBound || typeof window === 'undefined') return;
    this.gestureUnlockBound = true;
    const retry = () => {
      const pending = this.pendingGestureUnlockKey;
      if (!pending || this.muted || this.audioMode !== 'mp3') return;
      this.pendingGestureUnlockKey = null;
      this.playTrack(pending);
    };
    window.addEventListener('pointerdown', retry, { capture: true, passive: true });
    window.addEventListener('keydown', retry, { capture: true, passive: true });
  }

  setMusicVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.72));
    this.musicVolume = clamped;
    this.clearActiveFade();
    if (this.activeDeck) {
      this.activeDeck.volume = this.getTargetBgmGain();
    }
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.82));
    if (this.rewardSfxEl && !this.rewardSfxEl.paused) {
      this.rewardSfxEl.volume = Math.max(0, Math.min(1, this.sfxVolume * 0.88));
    }
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  setAudioMode(mode: RpgAudioEngineMode) {
    if (this.audioMode === mode) return;
    this.audioMode = mode;
    if (this.activeTrackKey && !this.muted) {
      const target = this.activeTrackKey;
      this.stopMusic(false);
      this.playTrack(target);
    }
  }

  getAudioMode(): RpgAudioEngineMode {
    return this.audioMode;
  }

  setManualTrackOverride(track: RpgBgmTrackKey | null) {
    this.manualTrackOverride = track;
    if (!this.muted) {
      const target = track ?? this.activeTrackKey ?? 'town';
      this.playTrack(target);
    }
  }

  getManualTrackOverride(): RpgBgmTrackKey | null {
    return this.manualTrackOverride;
  }

  getCurrentTrackKey(): RpgBgmTrackKey | null {
    return this.activeTrackKey;
  }

  getEffectiveTrackKey(): RpgBgmTrackKey {
    return this.manualTrackOverride ?? this.activeTrackKey ?? 'town';
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic(false);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delaySec = 0,
    slideToFreq?: number,
    cutoffHz?: number
  ) {
    const scaled = volume * this.sfxVolume;
    if (this.muted || freq <= 0 || scaled <= 0.0005) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq && slideToFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaled, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.024, durationSec));
      if (cutoffHz && cutoffHz > 0) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoffHz, now);
        filter.Q.setValueAtTime(0.7, now);
        osc.connect(filter);
        filter.connect(gain);
      } else if (type === 'square' || type === 'sawtooth') {
        const warmFilter = ctx.createBiquadFilter();
        warmFilter.type = 'lowpass';
        warmFilter.frequency.setValueAtTime(2400, now);
        warmFilter.Q.setValueAtTime(0.6, now);
        osc.connect(warmFilter);
        warmFilter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.025);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private playMusicTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    baseVolume: number,
    cutoffHz?: number
  ) {
    const scaled = baseVolume * this.musicVolume;
    if (this.muted || freq <= 0 || scaled <= 0.0004) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaled, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.04, durationSec));

      if (cutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoffHz, now);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.03);
    } catch {
      // Ignore synth scheduling errors
    }
  }

  playStep(surface: 'snow' | 'wood' | 'stone' | 'water' | 'metal' = 'stone') {
    if (surface === 'snow') {
      this.playTone(96, 0.045, 'triangle', 0.024, 0, 62, 650);
      this.playTone(210, 0.022, 'sine', 0.012, 0.01, 140, 900);
    } else if (surface === 'wood') {
      this.playTone(158, 0.042, 'triangle', 0.03, 0, 108, 950);
    } else if (surface === 'water') {
      this.playTone(320, 0.055, 'sine', 0.024, 0, 190, 1200);
    } else if (surface === 'metal') {
      this.playTone(240, 0.034, 'triangle', 0.022, 0, 165, 1350);
    } else {
      this.playTone(132, 0.04, 'triangle', 0.028, 0, 90, 880);
    }
  }

  playTrashSearch() {
    this.playTone(230, 0.05, 'triangle', 0.026, 0, 155, 1100);
    this.playTone(370, 0.045, 'triangle', 0.028, 0.055, 290, 1500);
    this.playTone(520, 0.05, 'sine', 0.024, 0.11, 440, 1800);
  }

  playVoiceBlip(pitchHz = 420, timbre: OscillatorType = 'triangle') {
    const jitter = (Math.random() - 0.5) * 26;
    const smoothTimbre: OscillatorType = timbre === 'sawtooth' ? 'triangle' : timbre;
    this.playTone(
      Math.max(150, pitchHz + jitter),
      0.038,
      smoothTimbre,
      0.024,
      0,
      undefined,
      1550
    );
  }

  playSelect() {
    this.playTone(587.33, 0.055, 'triangle', 0.038, 0, undefined, 2100);
    this.playTone(880, 0.078, 'sine', 0.036, 0.042, undefined, 2600);
  }

  playCancel() {
    this.playTone(392, 0.055, 'triangle', 0.034, 0, undefined, 1650);
    this.playTone(261.63, 0.08, 'sine', 0.032, 0.045, undefined, 1300);
  }

  playDoor() {
    this.playTone(220, 0.075, 'triangle', 0.042, 0, 310, 1200);
    this.playTone(440, 0.105, 'sine', 0.034, 0.068, 523.25, 1800);
  }

  playCoin() {
    this.playTone(987.77, 0.068, 'triangle', 0.04, 0, undefined, 2800);
    this.playTone(1318.51, 0.15, 'sine', 0.042, 0.062, undefined, 3400);
  }

  playHonk() {
    this.playTone(310, 0.14, 'sawtooth', 0.04, 0, undefined, 1400);
    this.playTone(370, 0.2, 'sawtooth', 0.036, 0.16, undefined, 1500);
  }

  playTvStatic() {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const length = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.18;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.04 * this.sfxVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  playHeal() {
    this.playTone(523.25, 0.08, 'triangle', 0.06, 0);
    this.playTone(659.25, 0.08, 'triangle', 0.06, 0.07);
    this.playTone(783.99, 0.12, 'triangle', 0.06, 0.14);
    this.playTone(1046.5, 0.16, 'square', 0.04, 0.21);
  }

  playAttack() {
    this.playTone(460, 0.07, 'sawtooth', 0.06, 0, 180);
    this.playTone(220, 0.09, 'square', 0.05, 0.05, 110);
  }

  playHit() {
    this.playTone(170, 0.12, 'sawtooth', 0.065, 0, 72);
    this.playTone(620, 0.06, 'square', 0.045, 0.03, 280);
  }

  playHurt() {
    this.playTone(210, 0.09, 'sawtooth', 0.07, 0, 95);
    this.playTone(145, 0.13, 'square', 0.06, 0.07, 70);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'square', 0.055, idx * 0.075);
    });
  }

  playVictory() {
    const notes = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(
        n,
        idx === notes.length - 1 ? 0.34 : 0.11,
        'square',
        0.06,
        idx * 0.11
      );
    });
  }

  playLaserCharge() {
    this.playTone(320, 0.18, 'triangle', 0.035, 0, 740);
  }

  playLaserFire() {
    this.playTone(780, 0.16, 'sawtooth', 0.055, 0, 140);
    this.playTone(520, 0.14, 'square', 0.04, 0.02, 110);
  }

  playStamp() {
    this.playTone(150, 0.08, 'square', 0.06, 0, 68);
  }

  playTramBell() {
    this.playTone(1174.66, 0.08, 'triangle', 0.05, 0);
    this.playTone(1174.66, 0.14, 'triangle', 0.05, 0.1);
  }

  playGlitch() {
    this.playTone(190, 0.04, 'sawtooth', 0.045, 0, 640);
    this.playTone(580, 0.04, 'square', 0.04, 0.04, 140);
  }

  playPhaseShift() {
    const seq = [261.63, 311.13, 392, 523.25, 622.25, 783.99];
    seq.forEach((f, idx) => {
      this.playTone(f, 0.1, 'sawtooth', 0.05, idx * 0.06);
    });
  }

  playBusChime() {
    this.playTone(659.25, 0.12, 'triangle', 0.055, 0);
    this.playTone(523.25, 0.16, 'triangle', 0.055, 0.11);
    this.playTone(783.99, 0.2, 'triangle', 0.05, 0.22);
  }

  playPolizeiSiren() {
    this.playTone(690, 0.22, 'sawtooth', 0.06, 0, 880);
    this.playTone(880, 0.22, 'sawtooth', 0.06, 0.22, 620);
    this.playTone(690, 0.22, 'sawtooth', 0.055, 0.44, 880);
  }

  playIntercomRing() {
    this.playTone(932.33, 0.09, 'square', 0.05, 0);
    this.playTone(1174.66, 0.12, 'square', 0.05, 0.1);
    this.playTone(932.33, 0.09, 'square', 0.045, 0.24);
  }

  playRocketLaunch() {
    this.playTone(140, 0.45, 'sawtooth', 0.075, 0, 680);
    this.playTone(95, 0.4, 'square', 0.055, 0.08, 420);
  }

  playWaterSplash() {
    this.playTone(380, 0.09, 'triangle', 0.05, 0, 170);
    this.playTone(520, 0.11, 'sine', 0.04, 0.06, 240);
  }

  playChineseGong() {
    this.playTone(220, 0.38, 'triangle', 0.065, 0, 196);
    this.playTone(440, 0.26, 'sine', 0.045, 0.02, 392);
  }

  playSkateOllie() {
    this.playTone(260, 0.06, 'square', 0.045, 0, 520);
    this.playTone(180, 0.07, 'triangle', 0.045, 0.08, 120);
  }

  playTransitionWhoosh() {
    this.playTone(190, 0.16, 'sine', 0.04, 0, 95);
    this.playTone(280, 0.14, 'triangle', 0.025, 0.03, 140);
  }

  playCinemaBoom() {
    this.playTone(95, 0.42, 'sawtooth', 0.075, 0, 42);
    this.playTone(62, 0.48, 'triangle', 0.085, 0.02, 34);
  }

  playBrakeScreech() {
    this.playTone(920, 0.16, 'sawtooth', 0.055, 0, 380);
    this.playTone(640, 0.14, 'square', 0.035, 0.03, 240);
  }

  playTrainHorn() {
    this.playTone(311.13, 0.34, 'sawtooth', 0.06, 0);
    this.playTone(392.0, 0.34, 'triangle', 0.055, 0.01);
    this.playTone(311.13, 0.24, 'sawtooth', 0.05, 0.4);
  }

  playSwitchClick() {
    this.playTone(280, 0.04, 'square', 0.05, 0, 420);
    this.playTone(540, 0.06, 'triangle', 0.045, 0.03);
  }

  playKeypadBeep(ok = true) {
    if (ok) {
      this.playTone(880, 0.05, 'square', 0.045, 0);
    } else {
      this.playTone(170, 0.14, 'sawtooth', 0.06, 0, 120);
      this.playTone(140, 0.16, 'square', 0.05, 0.12);
    }
  }

  playPuzzleSolved() {
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, idx) => {
      this.playTone(f, 0.14, 'triangle', 0.06, idx * 0.08);
    });
  }

  playDoorUnlock() {
    this.playTone(261.63, 0.09, 'square', 0.05, 0, 392);
    this.playTone(523.25, 0.15, 'triangle', 0.06, 0.08);
  }

  playJumpscareScream() {
    if (this.muted || this.sfxVolume <= 0.01) return;
    // Harsh dissonant horror screech + sub-bass impact + static scream burst
    this.playTone(640, 0.55, 'sawtooth', 0.12, 0, 1280);
    this.playTone(677, 0.52, 'sawtooth', 0.11, 0, 920);
    this.playTone(310, 0.58, 'square', 0.1, 0.01, 145);
    this.playTone(74, 0.45, 'sawtooth', 0.12, 0, 38);
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const length = Math.floor(ctx.sampleRate * 0.48);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length) * 0.45;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16 * this.sfxVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.002, ctx.currentTime + 0.48);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore audio error
    }
  }

  playRushRumble() {
    this.playTone(58, 0.72, 'sawtooth', 0.085, 0, 96);
    this.playTone(72, 0.68, 'triangle', 0.075, 0.14, 128);
  }

  playScreechCue() {
    this.playTone(1240, 0.07, 'sine', 0.05, 0, 920);
    this.playTone(1480, 0.11, 'triangle', 0.055, 0.1, 1860);
  }

  playClosetToggle(inside: boolean) {
    if (inside) {
      this.playTone(220, 0.06, 'triangle', 0.055, 0, 140);
      this.playTone(120, 0.08, 'square', 0.04, 0.05, 90);
    } else {
      this.playTone(150, 0.06, 'triangle', 0.05, 0, 260);
    }
  }

  playLightSwitch(isOn: boolean) {
    this.playTone(isOn ? 620 : 340, 0.035, 'square', 0.055, 0);
    this.playTone(isOn ? 840 : 210, 0.04, 'triangle', 0.045, 0.03);
  }

  playVendingDrop() {
    this.playTone(440, 0.06, 'square', 0.05, 0);
    this.playTone(185, 0.09, 'triangle', 0.065, 0.07, 110);
    this.playTone(660, 0.11, 'square', 0.05, 0.14);
  }

  playCameraSwitch() {
    this.playTvStatic();
    this.playTone(780, 0.045, 'square', 0.04, 0);
  }

  playArcadeBlip(good = true) {
    if (good) {
      this.playTone(783.99, 0.05, 'square', 0.05, 0, 1174.66);
    } else {
      this.playTone(220, 0.16, 'sawtooth', 0.065, 0, 88);
    }
  }

  playCaptainChime() {
    this.playTone(659.25, 0.14, 'triangle', 0.06, 0);
    this.playTone(523.25, 0.14, 'triangle', 0.06, 0.14);
    this.playTone(659.25, 0.16, 'triangle', 0.06, 0.28);
    this.playTone(783.99, 0.28, 'sine', 0.065, 0.42);
  }

  playFlightTurbine() {
    this.playTone(110, 0.5, 'triangle', 0.05, 0, 165);
    this.playTone(146.83, 0.5, 'sine', 0.04, 0.05, 220);
  }

  playSocialCreditSound(positive = true) {
    if (this.muted || this.sfxVolume <= 0.01) return;
    try {
      const url = positive
        ? '/assets/aistudio/social-credit_751J4TV_10cf6945.mp3'
        : '/assets/aistudio/999-social-credit-siren_28a53cb4.mp3';
      const el = new Audio(url);
      el.loop = false;
      el.volume = Math.max(0, Math.min(1, this.sfxVolume * 0.85));
      void el.play().catch(() => {
        if (positive) {
          this.playChineseGong();
        } else {
          this.playPolizeiSiren();
        }
      });
    } catch {
      if (positive) this.playChineseGong();
    }
  }

  playChinaEasterEggSong() {
    if (this.muted) return;
    this.playTrack('shanghai_china');
    this.playSocialCreditSound(true);
  }

  private clearRewardSfxTimers() {
    if (this.rewardSfxTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.rewardSfxTimer);
      this.rewardSfxTimer = null;
    }
    if (this.rewardSfxFadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.rewardSfxFadeTimer);
      this.rewardSfxFadeTimer = null;
    }
    if (this.duckRestoreTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.duckRestoreTimer);
      this.duckRestoreTimer = null;
    }
  }

  stopRewardSfx() {
    this.clearRewardSfxTimers();
    this.bgmDuckFactor = 1;
    if (this.activeDeck && !this.muted) {
      this.fadeActiveDeckVolume(this.getTargetBgmGain(), 260);
    }
    if (this.rewardSfxEl) {
      try {
        this.rewardSfxEl.pause();
        this.rewardSfxEl.removeAttribute('src');
        this.rewardSfxEl.load();
      } catch {
        // ignore cleanup error
      }
      this.rewardSfxEl = null;
    }
  }

  /**
   * Short non-looping celebratory SFX (Track 4) for rewards, purchases & quest completions.
   * Plays cleanly with loop = false, softly ducks BGM, and fades out at ~2.6s.
   */
  playRewardSfx() {
    if (this.muted || this.sfxVolume <= 0.01) return;
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.playCoin();
      return;
    }
    this.stopRewardSfx();
    try {
      const el = new Audio(REWARD_SFX_URL);
      el.loop = false;
      el.preload = 'auto';
      const peakVol = Math.max(0, Math.min(1, this.sfxVolume * 0.85));
      el.volume = Math.max(0.01, peakVol * 0.25);
      this.rewardSfxEl = el;

      // Softly duck active BGM during reward stinger
      if (this.activeDeck && !this.activeDeck.paused) {
        this.bgmDuckFactor = 0.42;
        this.fadeActiveDeckVolume(this.getTargetBgmGain(), 180);
      }

      const startFadeOut = () => {
        if (this.rewardSfxEl !== el) return;
        const startVol = el.volume;
        const steps = 16;
        let step = 0;
        this.rewardSfxFadeTimer = window.setInterval(() => {
          if (this.rewardSfxEl !== el) {
            if (this.rewardSfxFadeTimer !== null) {
              window.clearInterval(this.rewardSfxFadeTimer);
              this.rewardSfxFadeTimer = null;
            }
            return;
          }
          step += 1;
          const t = Math.min(1, step / steps);
          el.volume = Math.max(0, startVol * (1 - t));
          if (t >= 1) {
            this.stopRewardSfx();
          }
        }, 32);
      };

      el.onended = () => {
        if (this.rewardSfxEl === el) {
          this.stopRewardSfx();
        }
      };

      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (this.rewardSfxEl !== el) return;
          el.volume = peakVol;
          this.rewardSfxTimer = window.setTimeout(startFadeOut, 2100);
          this.duckRestoreTimer = window.setTimeout(() => {
            this.bgmDuckFactor = 1;
            if (this.activeDeck && !this.muted) {
              this.fadeActiveDeckVolume(this.getTargetBgmGain(), 420);
            }
          }, 2350);
        }).catch(() => {
          this.stopRewardSfx();
          this.playCoin();
        });
      } else {
        el.volume = peakVol;
        this.rewardSfxTimer = window.setTimeout(startFadeOut, 2100);
      }
    } catch {
      this.playCoin();
    }
  }

  private startSynthLoop(
    trackKey: RpgBgmTrackKey,
    style: 'oneshot_synth' | 'chiptune'
  ) {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stepIndex = 0;
    const spec = ONESHOT_SYNTH_PATTERNS[trackKey] ?? ONESHOT_SYNTH_PATTERNS.town;
    const tempo =
      style === 'chiptune'
        ? Math.max(125, Math.round(spec.tempoMs * 0.78))
        : spec.tempoMs;

    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const idx = this.stepIndex % spec.lead.length;
      const leadFreq = spec.lead[idx];
      const padFreq = spec.pad[idx];

      if (style === 'oneshot_synth') {
        if (leadFreq > 0) {
          this.playMusicTone(
            leadFreq,
            tempo / 1000 + 0.16,
            'triangle',
            0.044,
            spec.cutoffHz
          );
          this.playMusicTone(
            leadFreq * 2,
            tempo / 1000 + 0.08,
            'sine',
            0.012,
            spec.cutoffHz
          );
        }
        if (padFreq > 0) {
          this.playMusicTone(
            padFreq,
            tempo / 1000 + 0.28,
            'sine',
            0.055,
            spec.cutoffHz * 0.75
          );
        }
      } else {
        if (leadFreq > 0) {
          this.playMusicTone(
            leadFreq,
            tempo / 1000 + 0.02,
            'square',
            0.026
          );
        }
        if (padFreq > 0) {
          this.playMusicTone(
            padFreq,
            tempo / 1000 + 0.04,
            trackKey === 'boss' ? 'sawtooth' : 'triangle',
            0.032
          );
        }
      }
      this.stepIndex += 1;
    }, tempo);
  }

  playTrack(sceneTrackKey: RpgBgmTrackKey) {
    const resolvedKey = this.manualTrackOverride ?? sceneTrackKey;
    const prevKey = this.activeTrackKey;
    this.activeTrackKey = resolvedKey;
    this.installGestureUnlockRetry();

    if (this.muted) {
      this.stopMusic(false);
      return;
    }

    if (this.audioMode === 'oneshot_synth' || this.audioMode === 'chiptune') {
      this.pendingGestureUnlockKey = null;
      if (this.activeDeck) {
        this.fadeOutAndDisposeOutgoing(this.activeDeck, 320);
        this.activeDeck = null;
        this.activeDeckUrl = '';
      }
      if (prevKey !== resolvedKey || this.bgmTimer === null) {
        this.startSynthLoop(resolvedKey, this.audioMode);
      }
      return;
    }

    const trackMeta = RPG_MP3_TRACKS[resolvedKey] ?? RPG_MP3_TRACKS.town;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }

    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.startSynthLoop(resolvedKey, 'oneshot_synth');
      return;
    }

    // If identical URL is already actively playing, ensure volume & loop are synced
    if (
      this.activeDeck &&
      this.activeDeckUrl === trackMeta.url &&
      !this.activeDeck.paused &&
      !this.activeDeck.ended
    ) {
      this.activeDeck.loop = true;
      this.fadeActiveDeckVolume(this.getTargetBgmGain(), 260);
      return;
    }

    const token = ++this.playSeqToken;

    // Crossfade outgoing deck while bringing up new deck cleanly
    if (this.activeDeck && !this.activeDeck.paused) {
      const oldDeck = this.activeDeck;
      this.activeDeck = null;
      this.activeDeckUrl = '';
      this.clearActiveFade();
      this.fadeOutAndDisposeOutgoing(oldDeck, 520);
    } else if (this.activeDeck) {
      this.stopDeckImmediate(this.activeDeck);
      this.activeDeck = null;
      this.activeDeckUrl = '';
    }

    try {
      const nextDeck = new Audio(trackMeta.url);
      nextDeck.loop = true;
      nextDeck.preload = 'auto';
      nextDeck.volume = 0.005;
      this.activeDeck = nextDeck;
      this.activeDeckUrl = trackMeta.url;

      const p = nextDeck.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (token !== this.playSeqToken || this.muted || this.activeDeck !== nextDeck) {
            this.stopDeckImmediate(nextDeck);
            return;
          }
          this.pendingGestureUnlockKey = null;
          if (this.bgmTimer !== null) {
            window.clearInterval(this.bgmTimer);
            this.bgmTimer = null;
          }
          this.fadeActiveDeckVolume(this.getTargetBgmGain(), 520);
        }).catch(() => {
          if (token !== this.playSeqToken || this.muted) return;
          this.stopDeckImmediate(nextDeck);
          if (this.activeDeck === nextDeck) {
            this.activeDeck = null;
            this.activeDeckUrl = '';
          }
          this.pendingGestureUnlockKey = resolvedKey;
          this.startSynthLoop(resolvedKey, 'oneshot_synth');
        });
      } else {
        this.pendingGestureUnlockKey = null;
        this.fadeActiveDeckVolume(this.getTargetBgmGain(), 520);
      }
    } catch {
      this.pendingGestureUnlockKey = resolvedKey;
      this.startSynthLoop(resolvedKey, 'oneshot_synth');
    }
  }

  playOverworldMusic() {
    this.playTrack('town');
  }

  playBossMusic() {
    this.playTrack('boss');
  }

  stopMusic(disposeAudio = false) {
    this.playSeqToken += 1;
    this.pendingGestureUnlockKey = null;
    this.clearActiveFade();
    this.clearOutgoingFade();
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.activeDeck) {
      if (disposeAudio) {
        this.stopDeckImmediate(this.activeDeck);
        this.activeDeck = null;
        this.activeDeckUrl = '';
      } else {
        try {
          this.activeDeck.pause();
        } catch {
          // ignore pause errors
        }
      }
    }
    if (this.fadingDeck) {
      this.stopDeckImmediate(this.fadingDeck);
      this.fadingDeck = null;
    }
    if (disposeAudio) {
      this.stopRewardSfx();
      this.activeTrackKey = null;
    }
  }
}

export const freibergAudio = new FreibergRpgAudioEngine();
