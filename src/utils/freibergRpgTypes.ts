// Shared TypeScript unions & interfaces for ORETM: Freiberg Quest

export type RpgMapId =
  | 'tschaikowsky'
  | 'freiberg'
  | 'ziordr'
  | 'friedeburg'
  | 'kebab_haus'
  | 'armin_denis_district'
  | 'denis_house'
  | 'kaufland'
  | 'schule_oehain'
  | 'chinese_restaurant'
  | 'johannisbad'
  | 'skate_park'
  | 'apartment_yard'
  | 'apartment_floor4';

export type RpgDirection = 'up' | 'down' | 'left' | 'right';
export type RpgMood = 'neutral' | 'happy' | 'smirk' | 'angry' | 'surprised' | 'serious';

export type RpgTileKind =
  | 'floor'
  | 'wood'
  | 'bath_tile'
  | 'kitchen_tile'
  | 'dark_floor'
  | 'road'
  | 'cobble'
  | 'rail'
  | 'grass'
  | 'snow'
  | 'wall'
  | 'dark_wall'
  | 'brick'
  | 'house'
  | 'green_house'
  | 'kebab_facade'
  | 'kebab_sign'
  | 'kebab_spit'
  | 'kebab_counter'
  | 'kebab_table'
  | 'samovar'
  | 'tree'
  | 'xmas_tree'
  | 'fair_stall'
  | 'snowman'
  | 'water'
  | 'bed'
  | 'bath'
  | 'sink'
  | 'mirror'
  | 'stove'
  | 'pc'
  | 'tv'
  | 'console'
  | 'sofa'
  | 'shelf'
  | 'fridge'
  | 'desk'
  | 'bench'
  | 'car'
  | 'bin'
  | 'shop'
  | 'rack'
  | 'fountain'
  | 'portal'
  | 'carpet'
  | 'dark_carpet'
  | 'lamp'
  // Expansion tiles
  | 'bus_stop'
  | 'checkout'
  | 'cart'
  | 'chalkboard'
  | 'school_desk'
  | 'pool_water'
  | 'diving_board'
  | 'locker'
  | 'ramp'
  | 'grind_rail'
  | 'graffiti'
  | 'apartment_facade'
  | 'apartment_window'
  | 'intercom'
  | 'launcher_pedestal'
  | 'lantern_pillar'
  | 'wok_counter';

export type RpgItemId =
  | 'pretzel_saxony'
  | 'shawarma_ziordr'
  | 'soup_warm'
  | 'bratwurst_fair'
  | 'punch_obermarkt'
  | 'energy_titanium'
  | 'gingerbread_house'
  | 'strudel_freiberg'
  | 'doner_kebab'
  | 'ayran_fresh'
  | 'turkish_tea'
  | 'vip_kebab'
  // Kaufland & School & Chinese & Pool & Skate items
  | 'kaufland_pretzel'
  | 'kaufland_schnitzel'
  | 'kaufland_juice'
  | 'kaufland_chocolate'
  | 'kaufland_pizza'
  | 'school_bun'
  | 'school_tea'
  | 'cn_hongshaorou'
  | 'cn_gongbao'
  | 'cn_mapo_tofu'
  | 'cn_xiaolongbao'
  | 'cn_mystery_special'
  | 'pool_isotonic'
  | 'skate_energy';

export interface RpgItemMeta {
  id: RpgItemId;
  name: string;
  description: string;
  healHp: number;
  priceCoins: number;
  fullHeal?: boolean;
  buffAtk?: number;
}

export type RpgBossId =
  | 'office_chief'
  | 'overheated_server'
  | 'obermarkt_warden'
  | 'oretm_final'
  | 'sparring_drone'
  | 'boss_zhenya';

export interface RpgBossSpec {
  id: RpgBossId;
  name: string;
  subtitle: string;
  recommendedLv: number;
  maxHp: number;
  atk: number;
  waveDurationMs: number;
  expReward: number;
  coinsReward: number;
  isFinalBoss?: boolean;
  isRepeatable?: boolean;
  canMercy?: boolean;
  palette: 'amber' | 'teal' | 'violet' | 'crimson' | 'oretm' | 'zhenya';
  introLine: string;
  actJoke: string;
  actRespect: string;
  bulletFlavor: string;
  victoryLine: string;
}

export type RpgSpriteVariant =
  | 'puffer'
  | 'gamer'
  | 'hans'
  | 'mateo'
  | 'artem_friend'
  | 'timofey'
  | 'recep'
  | 'mehmed'
  | 'kurd_worker'
  | 'dev_lukas'
  | 'dev_tim'
  | 'oldman'
  | 'denis'
  | 'zhenya'
  | 'dima'
  | 'babka'
  | 'polizei'
  | 'weber'
  | 'schmidt'
  | 'muller'
  | 'student'
  | 'waiter_cn'
  | 'skater'
  | 'lifeguard';

export type RpgPortraitId =
  | 'hero'
  | 'npc'
  | 'npc_puffer'
  | 'npc_gamer'
  | 'mateo'
  | 'artem'
  | 'timofey'
  | 'recep'
  | 'mehmed'
  | 'kurd_worker'
  | 'max'
  | 'tv'
  | 'boss_chief'
  | 'boss_server'
  | 'boss_warden'
  | 'oretm'
  | 'car'
  | 'shop'
  | 'denis'
  | 'zhenya'
  | 'dima'
  | 'babka'
  | 'polizei'
  | 'weber'
  | 'schmidt'
  | 'muller'
  | 'student'
  | 'waiter_cn'
  | 'skater'
  | 'lifeguard';

export type RpgDialogueAction =
  | 'close'
  | 'heal_bed'
  | 'buy_pretzel'
  | 'buy_shawarma'
  | 'buy_bratwurst'
  | 'buy_soup'
  | 'buy_punch'
  | 'buy_energy'
  | 'buy_gingerbread'
  | 'buy_strudel'
  | 'buy_doner'
  | 'buy_ayran'
  | 'buy_tea'
  | 'buy_vip_kebab'
  | 'buy_kaufland_pretzel'
  | 'buy_kaufland_schnitzel'
  | 'buy_kaufland_juice'
  | 'buy_kaufland_chocolate'
  | 'buy_kaufland_pizza'
  | 'buy_school_bun'
  | 'buy_school_tea'
  | 'buy_pool_isotonic'
  | 'buy_skate_energy'
  | 'gift_puffer_snack'
  | 'puffer_directions'
  | 'claim_gamer_quest'
  | 'gamer_oretm_tips'
  | 'mateo_dare'
  | 'arte_address'
  | 'timofey_gift'
  | 'recep_vip_kebab'
  | 'recep_final_boost'
  | 'ask_denis_kebab'
  | 'claim_tree_gift'
  | 'mirror_look'
  | 'retro_console_play'
  | 'snowman_hat'
  | 'open_bus_menu'
  | 'drive_car'
  | 'open_denis_atlas'
  | 'open_denis_geopolitics'
  | 'open_denis_tech'
  | 'open_denis_quiz'
  | 'open_chinese_menu'
  | 'ring_zhenya_intercom'
  | 'pickup_park_launcher'
  | 'fire_park_launcher'
  | 'skate_trick_attempt'
  | 'pool_swim_lap'
  | 'boss_office_chief'
  | 'boss_overheated_server'
  | 'boss_obermarkt_warden'
  | 'boss_sparring_drone'
  | 'boss_oretm_final'
  | 'boss_zhenya';

export interface RpgDialogueChoice {
  label: string;
  action: RpgDialogueAction;
}

export interface RpgInteractable {
  id: string;
  x: number;
  y: number;
  kind:
    | 'npc'
    | 'boss'
    | 'tv'
    | 'pc'
    | 'console'
    | 'mirror'
    | 'car'
    | 'bin'
    | 'fridge'
    | 'bed'
    | 'shop'
    | 'rack'
    | 'fountain'
    | 'xmas_tree'
    | 'snowman'
    | 'bath'
    | 'stove'
    | 'bus_stop'
    | 'intercom'
    | 'launcher'
    | 'chinese_menu'
    | 'chalkboard'
    | 'pool_edge'
    | 'skate_rail';
  spriteVariant?: RpgSpriteVariant;
  label: string;
  spriteColor: string;
  bossId?: RpgBossId;
  speaker: string;
  portrait: RpgPortraitId;
  mood?: RpgMood;
  lineMoods?: RpgMood[];
  voicePitch: number;
  lines: string[];
  lootOnceCoins?: number;
  lootOnceItem?: RpgItemId;
  sfx?: 'honk' | 'tv' | 'coin' | 'select' | 'gong' | 'splash';
  choices?: RpgDialogueChoice[];
}

export interface RpgPortal {
  x: number;
  y: number;
  targetMap: RpgMapId;
  targetX: number;
  targetY: number;
  label: string;
}

export type RpgMapTheme =
  | 'interior_warm'
  | 'winter_town'
  | 'office_studio'
  | 'kebab_house'
  | 'kaufland'
  | 'school'
  | 'chinese_bistro'
  | 'pool'
  | 'skate_park'
  | 'zhenya_yard';

export interface RpgMapDefinition {
  id: RpgMapId;
  title: string;
  subtitle: string;
  theme: RpgMapTheme;
  width: number;
  height: number;
  grid: string[];
  darkZone?: { x1: number; y1: number; x2: number; y2: number };
  portals: RpgPortal[];
  interactables: RpgInteractable[];
}

export type RpgTimeOfDay = 'evening' | 'night_neon';
export type RpgSavedAudioMode = 'mp3' | 'oneshot_synth' | 'chiptune';
export type RpgEndingId = 'ending_1_space' | 'ending_2_raid' | 'ending_3_babka';

export interface FreibergRpgSaveState {
  mapId: RpgMapId;
  x: number;
  y: number;
  facing: RpgDirection;
  hp: number;
  exp: number;
  coins: number;
  atkBonus: number;
  tempAtkBuff: number;
  inventory: Partial<Record<RpgItemId, number>>;
  defeatedBosses: RpgBossId[];
  openedLootIds: string[];
  claimedEvents: string[];
  finalRewardGranted: boolean;
  crtEnabled: boolean;
  autoSprint: boolean;
  timeOfDay?: RpgTimeOfDay;
  audioMode?: RpgSavedAudioMode;
  unlockedEndings?: RpgEndingId[];
  hasRpgLauncher?: boolean;
  intercomRingCount?: number;
}

export interface RpgQuestEntry {
  id: string;
  title: string;
  giver: string;
  location: string;
  description: string;
  rewardText: string;
  kind: 'story' | 'side';
  isCompleted: (save: FreibergRpgSaveState) => boolean;
}

export type RpgCutsceneId =
  | 'intro'
  | 'kebab_haus'
  | 'oretm_boss'
  | 'ending_1_space'
  | 'ending_2_raid'
  | 'ending_3_babka';

export interface RpgCutsceneBeat {
  speaker: string;
  portrait: RpgPortraitId;
  mood: RpgMood;
  voicePitch: number;
  title: string;
  text: string;
}
