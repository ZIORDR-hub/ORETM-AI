import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bus,
  Car,
  CheckCircle2,
  Cpu,
  Globe2,
  Headphones,
  Heart,
  Map as MapIcon,
  Monitor,
  Moon,
  Rocket,
  Save,
  ScrollText,
  ShieldAlert,
  Shuffle,
  Sun,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  CHAR_TO_TILE,
  CHINESE_MENU_DISHES,
  CORE_BOSS_IDS,
  createInitialRpgSave,
  DENIS_COUNTRIES,
  DENIS_QUIZ_QUESTIONS,
  DENIS_TECH_TOPICS,
  FreibergRpgSaveState,
  getLevelSpecForExp,
  loadFreibergRpgSave,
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
} from '../utils/freibergRpgData';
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
  drawOverworldScene,
  drawPortraitToCanvas,
  drawRpgMinimapToCanvas,
  type OverworldExtraFx,
} from '../utils/freibergRpgPixelArt';

interface FreibergRpgModalProps {
  open: boolean;
  profileId: string;
  musicVolume?: number;
  sfxVolume?: number;
  onClose: () => void;
  onFinalBossDefeated: () => void;
}

interface ActiveDialogue {
  interactableId?: string;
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
      width={48}
      height={48}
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
  polizeiActive = false
): RpgBgmTrackKey {
  if (inBattle) return 'boss';
  if (polizeiActive) return 'polizei';
  if (mapId === 'tschaikowsky' && tileX >= 14) return 'dark_room';
  if (mapId === 'ziordr' && tileY <= 5) return 'wind_ambience';
  if (mapId === 'freiberg' || mapId === 'kebab_haus') return 'town';
  if (mapId === 'kaufland') return 'kaufland';
  if (mapId === 'schule_oehain') return 'school';
  if (mapId === 'chinese_restaurant') return 'chinese';
  if (mapId === 'johannisbad') return 'pool';
  if (mapId === 'skate_park') return 'skate';
  if (mapId === 'armin_denis_district' || mapId === 'denis_house') return 'someplace';
  if (mapId === 'apartment_yard' || mapId === 'apartment_floor4') return 'my_burden';
  return 'remember';
}

export function FreibergRpgModal({
  open,
  profileId,
  musicVolume = 0.72,
  sfxVolume = 0.82,
  onClose,
  onFinalBossDefeated,
}: FreibergRpgModalProps) {
  const [save, setSave] = useState<FreibergRpgSaveState>(() =>
    loadFreibergRpgSave(profileId)
  );
  const [muted, setMuted] = useState(false);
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

  // Canvas & continuous movement refs
  const overworldCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const battleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);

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

  const hitFlashRef = useRef(false);
  hitFlashRef.current = hitFlash;

  const dialogueOpenRef = useRef(false);
  dialogueOpenRef.current = Boolean(
    dialogue ||
      activeCutscene ||
      bagOpen ||
      statsOpen ||
      questLogOpen ||
      busMenuOpen ||
      busTransitLabel ||
      denisAtlasOpen ||
      denisQuizOpen ||
      chineseMenuOpen ||
      rocketSeqRef.current.active
  );

  const finalCallbackRef = useRef(onFinalBossDefeated);
  finalCallbackRef.current = onFinalBossDefeated;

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
      freibergAudio.stopMusic(true);
      return;
    }
    const loaded = loadFreibergRpgSave(profileId);
    setSave(loaded);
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
    setChineseMenuOpen(false);
    setDialogue(null);
    setBagOpen(false);
    setStatsOpen(false);
    setQuestLogOpen(false);
    setBattle(null);
    setToastMsg(null);
    if (!(loaded.claimedEvents ?? []).includes('cutscene_intro')) {
      setActiveCutscene({ id: 'intro', beatIndex: 0 });
    } else {
      setActiveCutscene(null);
    }
    freibergAudio.setMusicVolume(musicVolume);
    freibergAudio.setSfxVolume(sfxVolume);
    freibergAudio.setAudioMode(loaded.audioMode ?? 'mp3');
    freibergAudio.setManualTrackOverride(manualTrackKey);
    freibergAudio.setMuted(muted);
    return () => {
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

  const activeSceneTrackKey = useMemo(
    () =>
      computeSceneTrackKey(
        save.mapId,
        zoneCoords.x,
        zoneCoords.y,
        battle !== null,
        polizeiActiveUi
      ),
    [save.mapId, zoneCoords.x, zoneCoords.y, battle !== null, polizeiActiveUi]
  );

  // Switch zone/boss track, audio mode, or manual OST override cleanly
  useEffect(() => {
    if (!open) return;
    freibergAudio.setMuted(muted);
    freibergAudio.setAudioMode(save.audioMode ?? 'mp3');
    freibergAudio.setManualTrackOverride(manualTrackKey);
    if (muted) return;
    freibergAudio.playTrack(activeSceneTrackKey);
  }, [open, muted, save.audioMode, manualTrackKey, activeSceneTrackKey]);

  const stopAllHeldDirs = useCallback(() => {
    heldDirsRef.current = { up: false, down: false, left: false, right: false };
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

  // Helper: check if a bounding box collides with solid tiles or active interactables
  const canOccupyBox = useCallback(
    (testX: number, testY: number, mapId: FreibergRpgSaveState['mapId'], defeated: RpgBossId[]) => {
      const map = RPG_MAPS[mapId];
      // Foot hitbox in tile space
      const left = testX + 0.22;
      const right = testX + 0.78;
      const top = testY + 0.38;
      const bottom = testY + 0.9;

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
        if (SOLID_TILES.has(tile)) {
          return false;
        }
      }

      for (const item of map.interactables) {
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
                  ? `Так и запишем: «Гонял быстрее трамвая». Штраф ${fine} монет, а теперь шагом марш к автобусной остановке!`
                  : 'Денег в кармане всё равно ноль — отделываешься устным выговором! Марш к автобусной остановке!',
              ],
              lineIndex: 0,
              choiceIndex: 0,
            });
          }
        }
      }

      if (!dialogueOpenRef.current) {
        let mx = 0;
        let my = 0;
        if (heldDirsRef.current.left) mx -= 1;
        if (heldDirsRef.current.right) mx += 1;
        if (heldDirsRef.current.up) my -= 1;
        if (heldDirsRef.current.down) my += 1;

        if (mx !== 0 || my !== 0) {
          if (Math.abs(mx) >= Math.abs(my)) {
            hero.facing = mx < 0 ? 'left' : 'right';
          } else {
            hero.facing = my < 0 ? 'up' : 'down';
          }
          if (mx !== 0 && my !== 0) {
            mx *= 0.7071;
            my *= 0.7071;
          }

          const sprinting = shiftHeldRef.current || curSave.autoSprint;
          const moveSpeed = drv.active
            ? 8.8
            : sprinting
            ? HERO_SPRINT_SPEED
            : HERO_WALK_SPEED;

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
            freibergAudio.playStep();
          }

          // Check portal under hero's feet (disabled while driving a car)
          if (!drv.active && now > portalCooldownUntilRef.current) {
            const tileX = Math.floor(hero.x + 0.5);
            const tileY = Math.floor(hero.y + 0.68);
            const portal = map.portals.find((p) => p.x === tileX && p.y === tileY);
            if (portal) {
              portalCooldownUntilRef.current = now + 520;
              freibergAudio.playDoor();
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
        hero.isMoving = false;
        hero.walkPhase = 0;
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
      for (const item of map.interactables) {
        if (item.bossId) {
          const bSpec = RPG_BOSSES[item.bossId];
          if (!bSpec.isRepeatable && curSave.defeatedBosses.includes(item.bossId)) {
            continue;
          }
        }
        const anchorPoints: Array<[number, number]> = [[item.x, item.y]];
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

      // Draw crisp 16-bit canvas frame
      const canvas = overworldCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const extraFx: OverworldExtraFx = {
            camOverride,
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
  }, [open, battle !== null, canOccupyBox, showToast, unlockEnding]);

  // Typewriter reveal for dialogue
  useEffect(() => {
    if (!dialogue) return;
    const currentLine = dialogue.lines[dialogue.lineIndex] ?? '';
    setRevealedChars(0);
    if (!currentLine) return;
    const id = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= currentLine.length) {
          window.clearInterval(id);
          return prev;
        }
        if (prev % 2 === 0) {
          freibergAudio.playVoiceBlip(dialogue.voicePitch);
        }
        return prev + 1;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [dialogue?.speaker, dialogue?.lineIndex, dialogue?.lines]);

  // Typewriter reveal for cinematic cutscenes
  useEffect(() => {
    if (!activeCutscene) return;
    const scene = RPG_CUTSCENES[activeCutscene.id];
    const beat = scene?.beats[activeCutscene.beatIndex];
    const text = beat?.text ?? '';
    setCutsceneChars(0);
    if (!text) return;
    const id = window.setInterval(() => {
      setCutsceneChars((prev) => {
        if (prev >= text.length) {
          window.clearInterval(id);
          return prev;
        }
        if (prev % 2 === 0) {
          freibergAudio.playVoiceBlip(beat.voicePitch);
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
    freibergAudio.playSelect();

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
    (lines: string[], mood?: RpgMood, speakerOverride?: string) => {
      setDialogue((prev) =>
        prev
          ? {
              ...prev,
              speaker: speakerOverride ?? prev.speaker,
              mood: mood ?? prev.mood,
              lineMoods: undefined,
              lines,
              lineIndex: 0,
              choices: undefined,
              choiceIndex: 0,
            }
          : null
      );
    },
    []
  );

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

      const curSave = saveRef.current;
      const claimed = curSave.claimedEvents ?? [];

      if (choice.action === 'gift_puffer_snack') {
        if (claimed.includes('puffer_snack')) {
          showDialogueUpdate(
            [
              'Ты уже забрал согревающий пунш и монетки! Загляни на ярмарку у Ёлки — там ещё горячий братвурст и пряники продают.',
            ],
            'happy'
          );
          return;
        }
        freibergAudio.playCoin();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 12,
          inventory: {
            ...prev.inventory,
            punch_obermarkt: (prev.inventory.punch_obermarkt ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'puffer_snack'],
        }));
        showToast('Подарок от Макса: Пунш «Обермаркт» и +12 м.!');
        showDialogueUpdate(
          [
            'Пей на здоровье, Армин! С этим горячим пуншем (+42 HP в бою) и 12 монетами ни -20°C в Казахстане, ни зима во Фрайберге не страшны!',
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
              'Награда уже у тебя в кармане (+45 м. и +5 ATK)! Иди на Чайковского 6 и разнеси ОРЕТМ ИИ!',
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
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 45,
          atkBonus: (prev.atkBonus ?? 0) + 5,
          claimedEvents: [...(prev.claimedEvents ?? []), 'gamer_quest'],
        }));
        showToast('Квест «PLAY +» выполнен: +45 м. и +5 ATK навсегда!');
        showDialogueUpdate(
          [
            'Мощно! Держи 45 монет и постоянный буст +5 ATK к каждому удару. С такой атакой и ОРЕТМ ИИ не страшен!',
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
        } else {
          freibergAudio.playCoin();
        }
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
        showToast('Подарок под Ёлкой: Пряник Саксонии, +25 м. и +20 EXP!');
        showDialogueUpdate(
          [
            'Ты открыл красивую коробку под ёлкой: внутри расписной Пряник Саксонии (+58 HP), 25 монет и праздничный заряд +20 EXP!',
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
        freibergAudio.playLevelUp();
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
        } else {
          freibergAudio.playCoin();
        }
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
        freibergAudio.playCoin();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 15,
          inventory: {
            ...prev.inventory,
            pretzel_saxony: (prev.inventory.pretzel_saxony ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'snowman_hat'],
        }));
        showToast('Пасхалка: +15 монет и Саксонский крендель!');
        showDialogueUpdate(
          ['Под шляпой прятались 15 монет и тёплый Саксонский крендель! «Держи, пригодится в бою!»'],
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
        freibergAudio.playLevelUp();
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
        freibergAudio.playCoin();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins + 15,
          inventory: {
            ...prev.inventory,
            ayran_fresh: (prev.inventory.ayran_fresh ?? 0) + 1,
          },
          claimedEvents: [...(prev.claimedEvents ?? []), 'timofey_gift'],
        }));
        showToast('Гостинец от Тимофея: Свежий Айран и +15 м.!');
        showDialogueUpdate(
          [
            'Держи Свежий Айран (+45 HP и +2 ATK в бою) и 15 монет! С таким зарядом ни одна Каказявра во Фрайберге не страшна!',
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
        freibergAudio.playCoin();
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
        freibergAudio.playLevelUp();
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
      };
      const itemId = shopMap[choice.action];
      if (itemId) {
        const meta = RPG_ITEMS[itemId];
        if (saveRef.current.coins < meta.priceCoins) {
          freibergAudio.playCancel();
          showToast(`Недостаточно монет (нужно ${meta.priceCoins})`);
          return;
        }
        freibergAudio.playCoin();
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - meta.priceCoins,
          inventory: {
            ...prev.inventory,
            [itemId]: (prev.inventory[itemId] ?? 0) + 1,
          },
        }));
        showToast(`Куплено: ${meta.name}`);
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
    [showToast, startBossFight, showDialogueUpdate, unlockEnding]
  );

  // Trigger interaction in overworld
  const openNearbyInteraction = useCallback(() => {
    if (!nearbyInteractable) return;
    if (nearbyInteractable.sfx === 'honk') freibergAudio.playHonk();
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
      freibergAudio.playCoin();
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

    const isLootedEmpty =
      alreadyLooted &&
      Boolean(nearbyInteractable.lootOnceCoins || nearbyInteractable.lootOnceItem);

    const lines = isLootedEmpty
      ? ['Здесь уже всё собрано!']
      : nearbyInteractable.lines;

    setDialogue({
      interactableId: nearbyInteractable.id,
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
  }, [nearbyInteractable]);

  const finishBossVictory = useCallback((bossId: RpgBossId, spared = false) => {
    const spec = RPG_BOSSES[bossId];
    freibergAudio.playVictory();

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

    battleSimRef.current.projectiles = [];
    setBattle((prev) =>
      prev
        ? {
            ...prev,
            enemyHp: 0,
            phase: 'victory',
            message: `${spared ? 'Противник пощажён! ' : ''}${spec.victoryLine} (+${spec.expReward} EXP, +${spec.coinsReward} м.)`,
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
    window.setTimeout(() => {
      freibergAudio.playHit();
      setHitFlash(false);
    }, 140);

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
        if (mx !== 0 && my !== 0) {
          mx *= 0.7071;
          my *= 0.7071;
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

  // Confirm Button (X / Enter / Space / Z)
  const handlePressConfirm = useCallback(() => {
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
          } else if (spec.isFinalBoss || b.bossId === 'boss_zhenya') {
            setBattle((prev) =>
              prev
                ? {
                    ...prev,
                    message:
                      b.bossId === 'boss_zhenya'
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

    openNearbyInteraction();
  }, [
    activeCutscene,
    cutsceneChars,
    finishCutscene,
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
    freibergAudio.playCancel();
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
    }
  }, [
    busMenuOpen,
    denisAtlasOpen,
    denisQuizOpen,
    chineseMenuOpen,
    activeCutscene,
    cutsceneChars,
    finishCutscene,
    questLogOpen,
    bagOpen,
    statsOpen,
    dialogue,
    revealedChars,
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
    heldDirsRef.current[dir] = true;
    handleDiscreteDirection(dir);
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
      setBusMenuOpen(false);
      setBusTransitLabel(stop.title);
      drivingStateRef.current.active = false;
      drivingStateRef.current.polizeiActive = false;
      setIsDrivingUi(false);
      setPolizeiActiveUi(false);
      window.setTimeout(() => {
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
          busMenuOpen ||
          denisAtlasOpen ||
          denisQuizOpen ||
          chineseMenuOpen ||
          dialogue ||
          bagOpen ||
          statsOpen ||
          questLogOpen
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
    handleDiscreteDirection,
    handlePressConfirm,
    handlePressCancel,
    handleQuickHeal,
    handleExitCar,
    activeCutscene,
    finishCutscene,
    busMenuOpen,
    denisAtlasOpen,
    denisQuizOpen,
    chineseMenuOpen,
    dialogue,
    bagOpen,
    statsOpen,
    questLogOpen,
    onClose,
  ]);

  const completedQuestsCount = useMemo(
    () => RPG_QUEST_LOG.filter((q) => q.isCompleted(save)).length,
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

  const currentTrackMeta = RPG_MP3_TRACKS[manualTrackKey ?? activeSceneTrackKey];

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Секретная 16-битная RPG ORETM: Freiberg Quest"
    >
      {/* Retro PSP-style Handheld Shell */}
      <div className="w-full max-w-2xl bg-[#151821] border-2 border-slate-700/80 rounded-[28px] shadow-[0_24px_80px_rgba(0,0,0,0.85)] p-2.5 sm:p-4 flex flex-col gap-2.5 max-h-[96dvh]">
        {/* Top Retro Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 bg-black border-2 border-slate-700 rounded-xl font-mono text-white">
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-bold tracking-wider text-amber-300 uppercase truncate">
              ORETM: FREIBERG QUEST · {currentMap.title}
            </div>
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-slate-300 tabular-nums mt-0.5 flex-wrap">
              <span className="font-bold text-white">АРМИН</span>
              <span className="font-bold text-cyan-300">LV {levelSpec.level}/10</span>
              <span className="flex items-center gap-1">
                <span>HP</span>
                <span className="inline-block w-14 sm:w-20 h-2 bg-rose-950 border border-rose-500/70">
                  <span
                    style={{ width: `${hpPct}%` }}
                    className="block h-full bg-amber-400 transition-all"
                  />
                </span>
                <span className="text-amber-200 font-bold">
                  {save.hp}/{levelSpec.maxHp}
                </span>
              </span>
              <span className="text-yellow-300 font-bold">{save.coins} МОН.</span>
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

          <div className="flex items-center gap-1 flex-wrap justify-end">
            <button
              type="button"
              onClick={() => {
                freibergAudio.playSelect();
                setSave((prev) => ({ ...prev, autoSprint: !prev.autoSprint }));
              }}
              title="Бег по городу / Фокус-уклонение в бою (или зажмите Shift)"
              className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                save.autoSprint
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{battle ? 'ФОКУС' : 'БЕГ'}</span>
            </button>
            {!battle && (
              <>
                <button
                  type="button"
                  onClick={handleQuickHeal}
                  title="Быстрое лечение едой из рюкзака [H]"
                  className="min-h-[34px] px-2 rounded-lg border border-emerald-500/50 bg-emerald-950/50 hover:bg-emerald-900/70 text-emerald-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">ЛЕЧ.</span>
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
                  className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    (save.timeOfDay ?? 'evening') === 'night_neon'
                      ? 'bg-violet-500/25 border-violet-400 text-violet-200'
                      : 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                  }`}
                >
                  {(save.timeOfDay ?? 'evening') === 'night_neon' ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden md:inline">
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
                    setDenisAtlasOpen(false);
                    setDenisQuizOpen(false);
                    setChineseMenuOpen(false);
                    setBusMenuOpen((v) => !v);
                  }}
                  title="Городской автобус Фрайберга (остановки)"
                  className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    busMenuOpen
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <Bus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    setMinimapOpen((v) => !v);
                  }}
                  title="Мини-карта локации [R]"
                  className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    minimapOpen
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    freibergAudio.playSelect();
                    setBagOpen(false);
                    setStatsOpen(false);
                    setQuestLogOpen((v) => !v);
                  }}
                  title="Квест-лог Фрайберга [Q]"
                  className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                    questLogOpen
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-600 text-slate-300'
                  }`}
                >
                  <ScrollText className="w-3.5 h-3.5" />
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
              className="min-h-[34px] px-2 rounded-lg border border-indigo-400/50 bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>{audioModeLabel}</span>
            </button>
            <select
              value={manualTrackKey ?? 'auto'}
              onChange={(e) => {
                const v = e.target.value;
                setManualTrackKey(v === 'auto' ? null : (v as RpgBgmTrackKey));
              }}
              aria-label="Выбор трека саундтрека"
              title="Ручной выбор 5 треков саундтрека (или Авто по локации)"
              className="min-h-[34px] max-w-[105px] px-1.5 rounded-lg border border-slate-600 bg-slate-900 text-[10px] font-bold text-slate-200 cursor-pointer"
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
                setSave((prev) => ({ ...prev, crtEnabled: !prev.crtEnabled }))
              }
              title="Эффект ЭЛТ 90-х"
              className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                save.crtEnabled
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title="Вкл/Выкл звук RPG"
              className={`min-h-[34px] px-2 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                !muted
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-800 border-slate-600 text-slate-400'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                saveFreibergRpgSave(profileId, save);
                freibergAudio.playSelect();
                showToast('Прогресс сохранён!');
              }}
              title="Сохранить"
              className="min-h-[34px] px-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Выйти из игры"
              className="min-h-[34px] min-w-[34px] rounded-lg border border-rose-500/60 bg-rose-950/60 hover:bg-rose-900 text-rose-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CRT Screen Frame */}
        <div className="relative bg-black border-[3px] border-slate-500 rounded-xl overflow-hidden shadow-[inset_0_0_28px_rgba(0,0,0,0.9)]">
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
            <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1 bg-black/95 border-2 border-amber-300 text-amber-200 font-mono text-[11px] font-bold whitespace-nowrap">
              {toastMsg}
            </div>
          )}

          {/* Cinematic Letterbox Cutscene Overlay */}
          {activeCutscene && (() => {
            const scene = RPG_CUTSCENES[activeCutscene.id];
            const beat = scene?.beats[activeCutscene.beatIndex];
            if (!scene || !beat) return null;
            const isTalking = cutsceneChars < beat.text.length;
            const isLast = activeCutscene.beatIndex >= scene.beats.length - 1;
            return (
              <div className="absolute inset-0 z-40 bg-black flex flex-col justify-between font-mono text-white">
                {/* Top cinema letterbox bar */}
                <div className="h-8 sm:h-10 bg-black border-b border-white/15 px-3 flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-[11px] font-bold tracking-widest text-amber-300 truncate">
                    {scene.locationBadge} · {activeCutscene.beatIndex + 1}/{scene.beats.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => finishCutscene(activeCutscene)}
                    className="px-2.5 py-1 border border-slate-600 hover:border-white text-[10px] font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Пропустить [Esc]
                  </button>
                </div>

                {/* Atmospheric scene middle */}
                <div
                  className={`flex-1 bg-gradient-to-br ${scene.themeColor} p-3 sm:p-5 flex flex-col justify-center gap-3`}
                >
                  <div className="text-center space-y-1">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/90 font-bold">
                      Сюжетная сцена
                    </div>
                    <h4 className="text-sm sm:text-base font-black text-white">
                      {beat.title}
                    </h4>
                  </div>

                  <div className="bg-black/92 border-[3px] border-white p-3 sm:p-4 flex items-start gap-3 shadow-2xl">
                    <PixelPortraitCanvas
                      kind={beat.portrait}
                      mood={beat.mood}
                      isTalking={isTalking}
                      className="w-16 h-16 sm:w-20 sm:h-20"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="text-[11px] sm:text-xs font-extrabold text-amber-300">
                        {beat.speaker}
                      </div>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-slate-100 min-h-[48px]">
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
                  </div>
                )}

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
            /* 16-BIT CANVAS OVERWORLD SCREEN */
            <div className="relative p-2 bg-black">
              <div className="relative w-full max-w-[540px] mx-auto border-2 border-slate-700 bg-black">
                <canvas
                  ref={overworldCanvasRef}
                  width={CANVAS_W}
                  height={CANVAS_H}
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

              {/* Nearby prompt bar (clickable for mouse & touch) */}
              {!dialogue &&
                !bagOpen &&
                !statsOpen &&
                !questLogOpen &&
                !busMenuOpen &&
                !denisAtlasOpen &&
                !denisQuizOpen &&
                !chineseMenuOpen && (
                <button
                  type="button"
                  onClick={openNearbyInteraction}
                  disabled={!nearbyInteractable}
                  className={`w-full mt-2 px-2.5 py-1.5 bg-slate-950 border font-mono text-[11px] flex items-center justify-between gap-2 text-left transition-colors ${
                    nearbyInteractable
                      ? 'border-amber-400/80 text-amber-200 hover:bg-amber-950/30 cursor-pointer'
                      : 'border-slate-700 text-slate-300 cursor-default'
                  }`}
                >
                  <span className="truncate font-bold">
                    {nearbyInteractable
                      ? `[X] ${nearbyInteractable.label}`
                      : currentMap.subtitle}
                  </span>
                  <span className="text-[10px] text-cyan-300 shrink-0 tabular-nums">
                    Боссы: {defeatedBossCount}/{CORE_BOSS_IDS.length}
                  </span>
                </button>
              )}

              {/* Undertale Dialogue Box Overlay */}
              {dialogue && (
                <div className="mt-2 bg-black border-[3px] border-white p-2.5 sm:p-3 font-mono text-white space-y-2">
                  <div className="flex items-start gap-2.5">
                    <PixelPortraitCanvas
                      kind={dialogue.portrait}
                      mood={dialogue.lineMoods?.[dialogue.lineIndex] ?? dialogue.mood}
                      isTalking={revealedChars < (dialogue.lines[dialogue.lineIndex] ?? '').length}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-bold text-amber-300">
                        {dialogue.speaker}
                      </div>
                      <p className="text-xs leading-relaxed min-h-[38px]">
                        * {(dialogue.lines[dialogue.lineIndex] ?? '').slice(0, revealedChars)}
                      </p>
                    </div>
                  </div>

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
                          : `+${q.rewardCoins} монет и +${q.rewardExp} EXP`}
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
                                  else freibergAudio.playCoin();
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
                                    text: `Верно! Денис жмёт руку: +${q.rewardCoins} м. и +${q.rewardExp} EXP!`,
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
                    showToast(`Нужно ${cost} монет!`);
                    return;
                  }
                  freibergAudio.playChineseGong();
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
                          <span>随便点！Наугад (18 м.)</span>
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
                              {dish.priceCoins} м.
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

              {/* Quest Log Overlay Inside CRT */}
              {questLogOpen && (
                <div className="absolute inset-2 z-20 bg-black/96 border-[3px] border-amber-300 p-3 font-mono text-white flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-1.5 shrink-0">
                    <span className="text-xs font-bold text-amber-300">
                      КВЕСТ-ЛОГ ФРАЙБЕРГА ({completedQuestsCount}/{RPG_QUEST_LOG.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuestLogOpen(false)}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      [Q / O] Закрыть
                    </button>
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
            </div>
          )}
        </div>

        {/* Bottom PSP-Style Handheld Controls */}
        <div className="flex items-center justify-between gap-3 px-2 sm:px-4 pt-1 pb-0.5 touch-none">
          {/* Left: Continuous D-Pad */}
          <div className="grid grid-cols-3 grid-rows-3 w-32 h-32 sm:w-36 sm:h-36 gap-1">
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

          {/* Center Legend */}
          <div className="hidden sm:flex flex-col items-center text-center gap-1 text-[10px] font-mono text-slate-400">
            <div className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 font-bold tracking-widest">
              ORETM PSP-90
            </div>
            <div>WASD / Стрелки · Shift: Бег/Фокус</div>
            <div>Z/Enter: Действие · H: Лечение · C/M</div>
          </div>

          {/* Right: PSP Action Diamond (Triangle, Square, Circle, Cross) */}
          <div className="grid grid-cols-3 grid-rows-3 w-32 h-32 sm:w-36 sm:h-36 gap-1">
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
              onClick={() => {
                if (battleRef.current) return;
                freibergAudio.playSelect();
                setBagOpen(false);
                setStatsOpen((v) => !v);
              }}
              aria-label="Статус и Боссы (Квадрат)"
              title="Статус"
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
    </div>
  );
}
