import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  AchievementState,
  ActiveTreasureHunt,
  AnimalSpecies,
  ArmorTier,
  BoatData,
  BoatDeckBuildData,
  BoatTier,
  BuildMaterial,
  BuildPieceData,
  BuildPieceType,
  BuildTab,
  CampfireData,
  ChestData,
  ChestTier,
  ContextKeyHint,
  CraftingRecipe,
  DeathStats,
  FarmPlotData,
  GameScreen,
  HorseData,
  HudSnapshot,
  InventorySlot,
  InventoryTab,
  ItemId,
  LanternData,
  LivestockData,
  LivestockSpecies,
  OreType,
  PieceVariant,
  PlaceableBuildId,
  PvpTeam,
  SaveSlotMeta,
  SkeletonType,
  StationData,
  StationType,
  SurvivalPropData,
  SurvivalPropType,
  TargetPrompt,
  ToastMessage,
  UpgradeId,
  UpgradeTreeState,
  WeatherType,
  WheatVariety,
  WorldSaveData,
} from './types';
import type { BoatCannonSide, BoatCannonSlot } from './types';
import type {
  ChatMessage,
  ClientToServerMessage,
  MobSyncSnapshot,
  RemotePlayerState,
  RoomMode,
  RoomSummary,
  RoomWorldState,
  ServerToClientMessage,
} from './netProtocol';
import {
  CHEST_SIZE,
  CHEST_TIER_INFO,
  CROP_LABELS,
  CROP_TO_SEED,
  HOTBAR_SIZE,
  ITEMS,
  LOCAL_PLAYER_ID,
  LOCK_GOLD_COST,
  MATERIAL_ITEM_MAP,
  MATERIAL_LABELS,
  MATERIAL_MAX_HP,
  ORE_TO_RAW_ITEM,
  PLACEABLE_BUILD_COSTS,
  PLACEABLE_STATION_REQUIREMENTS,
  RAW_FISH_ITEM_IDS,
  RECIPES,
  SEED_TO_CROP,
  STATION_LABELS,
  STUMP_MAX_WOOD,
  TREE_MAX_WOOD,
  TREE_REGROW_SECONDS,
  addItemToSlots,
  canAddItem,
  canCraftRecipe,
  canPlaceOtherItem,
  consumeRecipeIngredient,
  countItem,
  createEmptySlots,
  findKeySlotIndex,
  getBoatMaxHp,
  getBoatMaxCannons,
  getBoatMaxSeats,
  getBoatCannonMounts,
  getBoatSeatOffsets,
  getBoatSpeedMult,
  getBoatTierFromItemId,
  getBoatTierLabel,
  getBuildPieceCost,
  getChestTierFromItemId,
  getKeyColorForId,
  getOreMaxAmount,
  getPvpTeamLabel,
  getRecipeIngredientRequiredCount,
  getStationTypeFromItemId,
  hasIngredients,
  isPlaceableItemId,
  removeItemFromSlots,
  rollFishDrop,
  swapOrMergeSlots,
} from './recipes';
import {
  ACHIEVEMENTS,
  createInitialAchievementState,
  normalizeAchievementState,
} from './achievements';
import {
  UPGRADE_NODE_MAP,
  canUnlockUpgrade,
  computeUpgradeBonuses,
  createInitialUpgradeTreeState,
  getXpRequiredForLevel,
  normalizeUpgradeTreeState,
  type UpgradeBonuses,
} from './upgrades';
import { createInitialMechanicsState, type LiveMechanicsState } from './mechanics';
import {
  BUILDING_PREFABS,
  getPrefabCost,
  getPrefabDef,
  rotatePrefabPiece,
} from './prefabs';
import {
  DECOR_CATALOG_150,
  createDecorMesh,
  getDecorDef,
  type PlacedDecorData,
} from './decorations';
import { sound } from './audio';
import { createProceduralTextures, type ProceduralTextures } from './textures';
import {
  ISLANDS,
  WATER_LEVEL,
  WORLD_HALF_EXTENT,
  buildClimbableRockGeometry,
  buildIslandTerrainGeometryFor,
  buildOceanFloorGeometry,
  generateClimbableRocks,
  getBaseTerrainHeight,
  getBiomeAt,
  getBiomeLabel,
  getBiomeThirstMult,
  getBiomeWarmthOffset,
  getNearestIsland,
  getWaterSurfaceY,
  isGrasslandAt,
  isLakeWaterAt,
  sampleSingleRockHeight,
  type ClimbableRockDef,
} from './terrain';
import {
  CELL_H,
  CELL_W,
  PIECE_LABELS,
  attachEditOverlay,
  createBuildMaterials,
  createBuildPieceData,
  defaultEditMask,
  getEdgeOccupancyKey,
  getPieceBaseY,
  getPieceVariantLabel,
  hasPieceVariants,
  isEdgePiece,
  isWallLike,
  normalizeGridSlot,
  rebuildPieceVisual,
  removeEditOverlay,
  resolveCeilingCollisions,
  resolveWallCollisions,
  sampleBuildSupportHeight,
  type BuildPieceMaterials,
  type BuildPieceVisual,
} from './building';
import {
  DRAGON_ISLANDS,
  DRAGON_PATH,
  FLOATING_ISLAND,
  KRAKEN_ARENA,
  MONSTRUM_ARENA,
  TENTACLE_ROLE_LABELS,
  createFloatingIsland,
  createJapaneseDragon,
  createKraken,
  createMonstrum,
  createTitanHeartDropMesh,
  disposeTitanGroup,
  rollTentacleRole,
  type DragonState,
  type FloatingIslandVisual,
  type KrakenState,
  type MonstrumState,
  type TitanId,
} from './titans';
import { animateHeldWeapon, createNewHeldWeaponMesh, isNewHeldWeapon } from './heldWeapons';
import {
  createAnimalVisual,
  createArrowProjectileMesh,
  createBloodDecalVisual,
  createBoatVisual,
  createCampfireVisual,
  createCannonballMesh,
  createChestVisual,
  createFloraVisual,
  createHorseVisual,
  createLanternVisual,
  createLivestockVisual,
  createLocalPlayerRig,
  createParagliderVisual,
  createPingBeaconVisual,
  createPiratePistolMesh,
  createPirateShipVisual,
  createPistolBulletMesh,
  createPlaceableGhost,
  createRemotePlayerVisual,
  createSharkVisual,
  createShovelMesh,
  createSkeletonVisual,
  createStandingTorchVisual,
  createStationVisual,
  createSurvivalPropVisual,
  createTreasureChestVisual,
  createTreasureXMarkerVisual,
  disposePropGroup,
  getBoatCombatBounds,
  getBoatDeckMetrics,
  syncBoatCannons,
  syncBoatDeckBuilds,
  updateLocalPlayerRig,
  updateRemotePlayerVisual,
  type AnimalVisual,
  type BloodDecalVisual,
  type BoatVisual,
  type CampfireVisual,
  type ChestVisual,
  type FloraVisual,
  type HorseVisual,
  type LanternVisual,
  type LivestockVisual,
  type LocalPlayerRig,
  type PingBeaconVisual,
  type PirateShipVisual,
  type RemotePlayerVisual,
  type SharkVisual,
  type SkeletonVisual,
  type StationVisual,
  type SurvivalPropVisual,
  type TreasureChestVisual,
} from './props';

const SAVE_KEY = 'brzeg_save_v1';
const PLAYER_EYE_HEIGHT = 1.72;
const PLAYER_RADIUS = 0.44;
const WALK_SPEED = 6.8;
const SPRINT_SPEED = 10.6;
const JUMP_SPEED = 7.6;
const GRAVITY = 21.0;
const INTERACT_RANGE = 5.6;
const BUILD_RANGE = 11.5;
const FISH_RANGE = 20.0;
const DAY_CYCLE_SECONDS = 360;
const WHEAT_GROW_SECONDS = 35;
const PROP_GRID_STEP = 2.0; // divides 4x4 building cells cleanly into 2x2 sub-cells
const STATION_RANGE = 10.5;
const PROP_MAX_HP = 100;
const BOAT_MAX_HP = 150;
const SKELETON_MAX_ACTIVE = 5;
const SKELETON_ATTACK_DAMAGE = 14;
const ANIMAL_MAX_ACTIVE = 13;
const WEATHER_LABELS: Record<WeatherType, string> = {
  clear: 'Pogodnie',
  breeze: 'Wietrznie',
  rain: 'Deszcz',
  storm: 'Burza',
  snow: 'Opady śniegu',
};
const CROP_VISUAL_COLORS: Record<WheatVariety, { stalk: string; ear: string }> = {
  wheat: { stalk: '#e2b947', ear: '#f2ce5e' },
  wheat_gold: { stalk: '#f0bc2e', ear: '#ffe675' },
  wheat_rye: { stalk: '#86734e', ear: '#a68d5e' },
};

function snapToPropGrid(v: number): number {
  return Math.floor(v / PROP_GRID_STEP) * PROP_GRID_STEP + PROP_GRID_STEP * 0.5;
}

function distSqPointToSegment(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number
): number {
  const abx = bx - ax;
  const aby = by - ay;
  const abz = bz - az;
  const abLenSq = abx * abx + aby * aby + abz * abz;
  if (abLenSq <= 1e-8) {
    const dx = px - ax;
    const dy = py - ay;
    const dz = pz - az;
    return dx * dx + dy * dy + dz * dz;
  }
  const t = THREE.MathUtils.clamp(
    ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / abLenSq,
    0,
    1
  );
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  const cz = az + abz * t;
  const dx = px - cx;
  const dy = py - cy;
  const dz = pz - cz;
  return dx * dx + dy * dy + dz * dz;
}

// Reusable scratch vectors (zero per-frame GC allocations)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _skyTmp = new THREE.Color();
const _fogTmp = new THREE.Color();
const _sunColor = new THREE.Color();

interface TreeEntity {
  id: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  variant: 'pine' | 'snow_pine' | 'broad' | 'acacia' | 'cactus';
  woodLeft: number;
  stumpLeft: number;
  state: 'full' | 'stump' | 'removed';
  regrowTimer: number;
  shakeTimer: number;
  root: THREE.Group;
  stumpGroup: THREE.Group;
  upperGroup: THREE.Group;
}

interface OreEntity {
  id: number;
  type: OreType;
  x: number;
  y: number;
  z: number;
  remaining: number;
  shakeTimer: number;
  mesh: THREE.Mesh;
  baseScale: number;
}

interface PickupInstance {
  index: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  alive: boolean;
  respawnTimer: number;
}

interface FarmVisual {
  data: FarmPlotData;
  group: THREE.Group;
  stage1: THREE.Group;
  stage2: THREE.Group;
  stage3: THREE.Group;
  stalkMat: THREE.MeshStandardMaterial;
  earMat: THREE.MeshStandardMaterial;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface ArrowProjectile {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  damage: number;
  kind: 'arrow' | 'arrow_fire' | 'arrow_obsidian';
  fromSkeleton?: boolean;
}

interface CannonballProjectile {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  fromLocal: boolean;
  fromPirate?: boolean;
  sourceBoatId: string;
  shooterTeam: PvpTeam;
  shooterName: string;
}

interface CoopPingEntity {
  id: string;
  senderId: string;
  senderName: string;
  label: string;
  team: PvpTeam;
  x: number;
  y: number;
  z: number;
  ttl: number;
  visual: PingBeaconVisual;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class BrzegEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: HudSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private textures: ProceduralTextures;
  private buildMats: BuildPieceMaterials;

  // Lighting & Sky
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private sunDisc: THREE.Mesh;
  private moonDisc: THREE.Mesh;
  private stars: THREE.Points;
  private waterMesh: THREE.Mesh;
  private oceanFloorMesh: THREE.Mesh;
  private terrainMeshes: THREE.Mesh[] = [];

  // World entities
  private rocks: ClimbableRockDef[] = [];
  private rockMeshes: THREE.Mesh[] = [];
  private trees: TreeEntity[] = [];
  private ores: OreEntity[] = [];
  private grassData: PickupInstance[] = [];
  private grassMesh!: THREE.InstancedMesh;
  private pebbleData: PickupInstance[] = [];
  private pebbleMesh!: THREE.InstancedMesh;
  private builds = new Map<string, BuildPieceVisual>();
  private farms = new Map<string, FarmVisual>();
  private chests = new Map<string, ChestVisual>();
  private lanterns = new Map<string, LanternVisual>();
  private stations = new Map<string, StationVisual>();
  private campfires = new Map<string, CampfireVisual>();
  private survivalProps = new Map<string, SurvivalPropVisual>();
  private boats = new Map<string, BoatVisual>();
  private activeBoatId: string | null = null;
  private boatSpeedKnots = 0;
  private horses = new Map<string, HorseVisual>();
  private activeHorseId: string | null = null;
  private horseSpeed = 0;
  private whistledHorseId: string | null = null;
  private whistleTimer = 0;
  private skeletons = new Map<string, SkeletonVisual>();
  private skeletonSpawnTimer = 3.5;
  private skeletonSeq = 1;
  private dawnFleeNotified = false;
  private animals = new Map<string, AnimalVisual>();
  private animalSpawnTimer = 1.5;
  private animalSeq = 1;
  private livestock = new Map<string, LivestockVisual>();
  private livestockSeq = 1;
  private livestockNetSyncTimer = 0;
  private sharks = new Map<string, SharkVisual>();
  private sharkRespawnTimer = 0;
  private sharkSeq = 1;
  private bloodDecals: BloodDecalVisual[] = [];
  private bloodDecalTimer = 0;
  private flora: FloraVisual[] = [];
  private treasureChests = new Map<string, TreasureChestVisual>();
  private lootedTreasures = new Set<string>();
  private arrows: ArrowProjectile[] = [];
  private cannonballs: CannonballProjectile[] = [];
  private coopPings: CoopPingEntity[] = [];
  private pirateShips = new Map<string, PirateShipVisual>();
  private pirateShipSeq = 1;
  private pirateRespawnTimer = 0;
  private pirateShipsDefeated = 0;
  private pistolBullets: {
    mesh: THREE.Group;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    life: number;
    damage: number;
    fromPirate: boolean;
    gravity?: number;
    aoeRadius?: number;
    isFlare?: boolean;
    isFlame?: boolean;
    sparkColor?: string;
  }[] = [];
  private teslaBeams: { mesh: THREE.Mesh; life: number; maxLife: number }[] = [];
  private pistolCooldown = 0;
  private treasureHunt: { id: string; label: string; x: number; z: number; marker: THREE.Group } | null = null;
  private activeSaveSlot = 0;
  private activeChestId: string | null = null;
  private activeStation: StationType | null = null;
  private particles: Particle[] = [];
  private particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  // Boat 3rd-person camera, crew seats & naval combat
  private boatThirdPerson = true;
  private boatSeatIndex = 0;
  private boatCamPos = new THREE.Vector3();
  private boatCamReady = false;
  private boatCannonCooldown = 0;
  private boatAimSide: BoatCannonSide | null = null;
  private localPlayerRig!: LocalPlayerRig;

  // Multiplayer & Rooms
  private clientToken = '';
  private localPlayerId = LOCAL_PLAYER_ID;
  private localPlayerName = 'Żeglarz';
  private localTeam: PvpTeam = 'none';
  private localKills = 0;
  private localDeaths = 0;
  private lastAttackerId: string | null = null;
  private lastAttackerName: string | null = null;
  private lastAttackerWeapon: string | null = null;
  private lastAttackedAt = 0;
  private ws: WebSocket | null = null;
  private isMultiplayer = false;
  private hostPlayerId: string | null = null;
  private mobNetSyncTimer = 0;
  private isConnectingRoom = false;
  private roomError: string | null = null;
  private roomCode: string | null = null;
  private roomName: string | null = null;
  private roomMode: RoomMode = 'coop';
  private remotePlayers = new Map<string, RemotePlayerVisual>();
  private chatMessages: ChatMessage[] = [];
  private chatOpen = false;
  private availableRooms: RoomSummary[] = [];
  private netPosSyncTimer = 0;
  private boatNetSyncTimer = 0;
  private horseNetSyncTimer = 0;
  private swingTick = 0;
  private deckPlaceTarget: { boatId: string; lx: number; ly: number; lz: number; rotY: number } | null = null;

  // Weather, Wind & Precipitation
  private weather: WeatherType = 'clear';
  private weatherTimer = 95;
  private windAngle = 0.65;
  private windStrength = 0.65;
  private windChangeTimer = 38;
  private lightningFlash = 0;
  private thunderCooldown = 14;
  private rainPoints: THREE.Points;
  private rainVelocities: Float32Array;
  private lastPrecipMode: 'rain' | 'snow' | null = null;

  // Building ghost & editing
  private ghostVisual: BuildPieceVisual;
  private ghostValid = false;
  private ghostTarget = { gx: 0, gy: 0, gz: 0, rot: 0, baseYOffset: 0 };
  private buildLevelOffset = 0;
  private editingPieceId: string | null = null;
  private editDraftMask: boolean[] = [];
  private editTileMeshes: THREE.Mesh[] = [];

  // Placeable (chest / lantern / station / campfire / farm) 3D ghost + ground snap grid
  private propGhostGroup: THREE.Group | null = null;
  private propGhostItemId: PlaceableBuildId | 'farm_plot' | 'lantern_ceiling' | null = null;
  private propGhostValid = false;
  private propGhostCeiling = false;
  private propGhostPos = new THREE.Vector3();
  private propGhostRotY = 0;
  private propRotOffset = 0;
  private propGhostMat = new THREE.MeshBasicMaterial({
    color: '#78d672',
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  private propGhostOutlineMat = new THREE.LineBasicMaterial({
    color: '#d8ffcb',
    transparent: true,
    opacity: 0.92,
  });
  private propGridGroup = new THREE.Group();
  private propGridLines: THREE.LineSegments;
  private propGridHighlight: THREE.Mesh;
  private propGridLineMat = new THREE.LineBasicMaterial({
    color: '#f5e2a8',
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  private propGridHighlightMat = new THREE.MeshBasicMaterial({
    color: '#78d672',
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  private propGridKey = '';

  // Water shader uniforms
  private waterUniforms = {
    uTime: { value: 0 },
    uStorm: { value: 0 },
  };
  private elapsedSeconds = 0;

  // Held viewmodel
  private handRoot = new THREE.Group();
  private handTorchLight = new THREE.PointLight('#ff9e42', 0, 18, 1.45);
  private currentHandKey = '';
  private swingTimer = 0;
  private walkBobPhase = 0;
  private isCrouching = false;
  private isDoubleShiftSprinting = false;
  private lastShiftTapTime = 0;
  private crouchCamOffset = 0;

  // Fishing
  private fishingState: 'idle' | 'casting' | 'waiting' | 'bite' = 'idle';
  private fishingZone: 'lake' | 'ocean' | null = null;
  private fishTimer = 0;
  private bobberGroup: THREE.Group;
  private bobberRipple: THREE.Mesh;
  private fishingLine: THREE.Line;
  private bobberPos = new THREE.Vector3();

  // Player state
  private playerPos = new THREE.Vector3(-14, 4, 18);
  private playerVel = new THREE.Vector3();
  private yaw = -0.75; // face toward central rock, trees, and lake on spawn
  private pitch = -0.06;
  private onGround = false;
  private hp = 100;
  private damageFlash = 0;
  private bloodSplatter = 0;
  private lastDamageLabel: string | null = null;
  private damageLabelTimer = 0;
  private burnDamageCooldown = 0;
  private coldDamageCooldown = 0;
  private drownDamageCooldown = 0;
  private starveDamageCooldown = 0;
  private dehydrateDamageCooldown = 0;
  private hunger = 100;
  private hungerWarnCooldown = 0;
  private thirst = 100;
  private thirstWarnCooldown = 0;
  private stamina = 100;
  private sprintExhausted = false;
  private wetness = 0;
  private armorTier: ArmorTier = 0;
  private wellRestedTimer = 0;
  private warmth = 100;
  private isCold = false;
  private isNearWarmth = false;
  private isSheltered = false;
  private coldWarnCooldown = 0;
  private fireSparkTimer = 0;
  private woundLevel = 0;
  private bleedSeverity = 0;
  private woundStabilized = false;
  private frostSeverity = 0;
  private bleedDamageCooldown = 0;
  private shiverCooldown = 0;
  private cameraShakeTimer = 0;
  private cameraShakeIntensity = 0;
  private limpPhase = 0;
  private scentWarnCooldown = 0;
  private oxygen = 100;
  private oceanDrownTimer = 0;
  private oceanDangerSoundCd = 0;
  private isUnderwater = false;
  private wasInWater = false;
  private oxygenWarnCooldown = 0;
  private bubbleTimer = 0;
  private slots: (InventorySlot | null)[] = createEmptySlots();
  private selectedHotbar = 0;
  private nextLockId = 1;
  private achievements: AchievementState = createInitialAchievementState();
  private upgrades: UpgradeTreeState = createInitialUpgradeTreeState();
  private discoveredIslands = new Set<string>(['starter']);
  private sharpenTimer = 0;

  // Creative, Flight, Paraglider & Death Screen
  private isCreative = false;
  private isFlying = false;
  private isGliding = false;
  private lastSpaceDownAt = 0;
  private gliderCanopyGroup!: THREE.Group;
  private deathCause: string | null = null;
  private deathStats: DeathStats | null = null;

  // Game & HUD state
  private screen: GameScreen = 'title';
  private inventoryTab: InventoryTab = 'backpack';
  private buildMode = false;
  private buildTab: BuildTab = 'structures';
  private buildPiece: BuildPieceType = 'wall';
  private buildPieceVariant: PieceVariant = 0;
  private buildOtherItem: PlaceableBuildId = 'chest';
  private selectedPrefabId: string = BUILDING_PREFABS[0].id;
  private selectedDecorId: string = DECOR_CATALOG_150[0].id;
  private buildMaterial: BuildMaterial = 'wood';
  private buildRotation = 0;
  private decorations = new Map<string, { data: PlacedDecorData; group: THREE.Group }>();
  private decorSeq = 1;
  private decorGhostGroup: THREE.Group | null = null;
  private decorGhostKey = '';
  private decorGhostPos = new THREE.Vector3();
  private decorGhostValid = false;
  private prefabGhostGroup: THREE.Group | null = null;
  private prefabGhostKey = '';
  private prefabGhostBase = { gx: 0, gy: 0, gz: 0, rot: 0, baseYOffset: 0 };
  private prefabGhostValid = false;
  private showHints = true;
  private timeOfDay = 0.39; // Warm sunny morning
  private dayCount = 1;
  private targetPrompt: TargetPrompt | null = null;
  private contextHints: ContextKeyHint[] = [];
  private toasts: ToastMessage[] = [];
  private toastSeq = 1;
  private lastSavedAt: number | null = null;
  private autoSaveTimer = 0;
  private pointerLocked = false;
  private titleOrbitAngle = 0.35;

  // Input & combat state
  private keys = new Set<string>();
  private mouseDownLeft = false;
  private mouseDownRight = false;
  private harvestCooldown = 0;
  private dodgeTimer = 0;
  private dodgeCooldown = 0;
  private dodgeIframes = 0;
  private dodgeDirX = 0;
  private dodgeDirZ = 0;
  private blockStartElapsed = 0;
  private isBlocking = false;
  private isSpyglassZoom = false;
  private meleeCombo = 0;
  private meleeComboTimer = 0;
  private lastBloodMoonDay = 0;
  private isBloodMoon = false;
  private mechanics: LiveMechanicsState = createInitialMechanicsState();
  private peacefulNightNotified = false;
  private bpBuildSoundTimer = 0;
  private kraken: KrakenState | null = null;
  private monstrum: MonstrumState | null = null;
  private dragon: DragonState | null = null;
  private titanProjectiles: {
    mesh: THREE.Mesh;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    life: number;
    damage: number;
    kind: 'bone_orb' | 'meteor';
    label: string;
    radius: number;
  }[] = [];
  private titanHazards: {
    mesh: THREE.Mesh;
    x: number;
    y: number;
    z: number;
    radius: number;
    life: number;
    maxLife: number;
    damagePerSec: number;
    kind: 'blood_trail' | 'fire_patch';
    tickTimer: number;
  }[] = [];
  private titanShockwaves: {
    mesh: THREE.Mesh;
    radius: number;
    maxRadius: number;
    life: number;
    maxLife: number;
  }[] = [];
  private stormDistortion = 0;
  private burningTimer = 0;
  private burningTick = 0;
  private titanRoarCooldown = 0;
  private floatingIsland: FloatingIslandVisual | null = null;
  private altarHeartsPlaced = new Set<TitanId>();
  private titanHeartDrops: {
    id: TitanId;
    group: THREE.Group;
    x: number;
    y: number;
    z: number;
    bobPhase: number;
  }[] = [];
  private deathDebris: {
    mesh: THREE.Mesh;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }[] = [];
  private raycaster = new THREE.Raycaster();

  // Loop
  private disposed = false;
  private frameId = 0;
  private lastTime = performance.now();
  private hudSyncTimer = 0;
  private raycastTimer = 0;

  // Bound event listeners
  private handleResizeBound: () => void;
  private handleKeyDownBound: (e: KeyboardEvent) => void;
  private handleKeyUpBound: (e: KeyboardEvent) => void;
  private handleMouseMoveBound: (e: MouseEvent) => void;
  private handleMouseDownBound: (e: MouseEvent) => void;
  private handleMouseUpBound: (e: MouseEvent) => void;
  private handleWheelBound: (e: WheelEvent) => void;
  private handleContextMenuBound: (e: MouseEvent) => void;
  private handlePointerLockChangeBound: () => void;
  private handleContextLostBound: (e: Event) => void;

  constructor(container: HTMLElement, onSnapshot: (snap: HudSnapshot) => void) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#c8e1ee');
    this.scene.fog = new THREE.FogExp2('#d8e6ea', 0.00115);

    this.camera = new THREE.PerspectiveCamera(
      72,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      3600
    );
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // First-person held item anchor & handheld torch light (attached to camera so handRoot rebuilds keep the light intact)
    this.handRoot.position.set(0.46, -0.34, -0.68);
    this.handTorchLight.position.set(0.36, -0.1, -0.88);
    this.handTorchLight.castShadow = false;
    this.camera.add(this.handTorchLight);
    this.camera.add(this.handRoot);

    // Studio PBR environment for metallic ores, iron/copper tools & golden door locks
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.buildMats = createBuildMaterials(this.textures);

    // Warm/Cool Lighting Rig
    this.hemiLight = new THREE.HemisphereLight('#d9ecff', '#6d5d47', 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff1d4', 1.85);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 68;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Sun, Moon & Stars
    this.sunDisc = new THREE.Mesh(
      new THREE.IcosahedronGeometry(9, 1),
      new THREE.MeshBasicMaterial({ color: '#ffefc2', fog: false })
    );
    this.scene.add(this.sunDisc);

    this.moonDisc = new THREE.Mesh(
      new THREE.IcosahedronGeometry(6.5, 1),
      new THREE.MeshBasicMaterial({ color: '#dce8f8', fog: false })
    );
    this.scene.add(this.moonDisc);

    this.stars = this.createStarfield();
    this.scene.add(this.stars);

    // Archipelago Terrain (3 Islands) & Continuous Ocean Floor
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: true,
    });
    for (const island of ISLANDS) {
      const tGeo = buildIslandTerrainGeometryFor(island);
      const tMesh = new THREE.Mesh(tGeo, terrainMat);
      tMesh.receiveShadow = true;
      tMesh.userData = { kind: 'terrain', islandId: island.id };
      this.scene.add(tMesh);
      this.terrainMeshes.push(tMesh);
    }

    const oceanFloorGeo = buildOceanFloorGeometry();
    const oceanFloorMat = new THREE.MeshStandardMaterial({
      color: '#1b3d4f',
      roughness: 0.95,
      metalness: 0.02,
      flatShading: true,
    });
    this.oceanFloorMesh = new THREE.Mesh(oceanFloorGeo, oceanFloorMat);
    this.oceanFloorMesh.receiveShadow = true;
    this.scene.add(this.oceanFloorMesh);

    const waterGeo = new THREE.PlaneGeometry(6800, 6800, 280, 280);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.11,
      metalness: 0.28,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.waterUniforms.uTime;
      shader.uniforms.uStorm = this.waterUniforms.uStorm;
      shader.vertexShader =
        `
        uniform float uTime;
        uniform float uStorm;
        varying vec3 vWaterWorld;
        varying float vWaveH;
        ` +
        shader.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            `
            #include <beginnormal_vertex>
            vec4 wpN = modelMatrix * vec4(position, 1.0);
            float sAmp = 1.0 + uStorm * 0.9;
            float dWx = (
              cos(wpN.x * 0.14 + wpN.z * 0.05 + uTime * 1.45) * 0.18 * 0.14
              + sin(wpN.z * 0.18 - wpN.x * 0.07 - uTime * 1.18) * 0.14 * 0.07
              + cos((wpN.x + wpN.z) * 0.095 + uTime * 0.85) * 0.11 * 0.095
              + cos((wpN.x * 0.27 - wpN.z * 0.22) + uTime * 2.15) * 0.055 * 0.27
            ) * sAmp;
            float dWz = (
              cos(wpN.x * 0.14 + wpN.z * 0.05 + uTime * 1.45) * 0.18 * 0.05
              - sin(wpN.z * 0.18 - wpN.x * 0.07 - uTime * 1.18) * 0.14 * 0.18
              + cos((wpN.x + wpN.z) * 0.095 + uTime * 0.85) * 0.11 * 0.095
              - cos((wpN.x * 0.27 - wpN.z * 0.22) + uTime * 2.15) * 0.055 * 0.22
            ) * sAmp;
            objectNormal = normalize(vec3(-dWx * 3.1, 1.0, -dWz * 3.1));
            `
          )
          .replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            vec4 wpV = modelMatrix * vec4(position, 1.0);
            float sAmpV = 1.0 + uStorm * 0.9;
            float w1 = sin(wpV.x * 0.14 + wpV.z * 0.05 + uTime * 1.45);
            float w2 = cos(wpV.z * 0.18 - wpV.x * 0.07 - uTime * 1.18);
            float w3 = sin((wpV.x + wpV.z) * 0.095 + uTime * 0.85);
            float w4 = sin((wpV.x * 0.27 - wpV.z * 0.22) + uTime * 2.15);
            float rawW = w1 * 0.18 + w2 * 0.14 + w3 * 0.11 + w4 * 0.055;
            float sharpW = rawW + (rawW > 0.0 ? rawW * rawW * 0.42 : 0.0);
            float wH = sharpW * sAmpV;
            transformed.y += wH;
            vWaveH = wH;
            vWaterWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
            `
          );

      shader.fragmentShader =
        `
        uniform float uTime;
        uniform float uStorm;
        varying vec3 vWaterWorld;
        varying float vWaveH;
        ` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          float lakeStarter = length(vec2((vWaterWorld.x - 18.0) / 23.0, (vWaterWorld.z + 10.0) / 18.0));
          float lakeMountain = length(vec2((vWaterWorld.x - 500.0) / 16.0, (vWaterWorld.z + 392.0) / 15.0));
          float lakeOasis = length(vec2((vWaterWorld.x + 472.0) / 17.0, (vWaterWorld.z - 324.0) / 15.0));
          float lakeVolcanic = length(vec2((vWaterWorld.x - 628.0) / 14.0, (vWaterWorld.z - 476.0) / 12.0));
          float lakeJungle = length(vec2((vWaterWorld.x + 532.0) / 18.0, (vWaterWorld.z + 444.0) / 15.0));
          float lakeSwamp = length(vec2((vWaterWorld.x - 48.0) / 21.0, (vWaterWorld.z - 688.0) / 17.0));
          float lakeCrystal = length(vec2((vWaterWorld.x + 784.0) / 22.0, (vWaterWorld.z + 24.0) / 18.0));
          float lakeRuins = length(vec2((vWaterWorld.x - 784.0) / 16.0, (vWaterWorld.z - 28.0) / 14.0));
          float dStarter = length(vWaterWorld.xz);
          float dMountain = length(vWaterWorld.xz - vec2(530.0, -370.0));
          float dSunlands = length(vWaterWorld.xz - vec2(-520.0, 360.0));
          float dVolcanic = length(vWaterWorld.xz - vec2(590.0, 510.0));
          float dJungle = length(vWaterWorld.xz - vec2(-560.0, -470.0));
          float dSwamp = length(vWaterWorld.xz - vec2(24.0, 670.0));
          float dCrystal = length(vWaterWorld.xz - vec2(-790.0, -36.0));
          float dRuins = length(vWaterWorld.xz - vec2(810.0, 44.0));
          float lakeMask = max(
            max(
              1.0 - smoothstep(0.45, 1.35, lakeStarter),
              max(
                max(1.0 - smoothstep(0.45, 1.35, lakeMountain), 1.0 - smoothstep(0.45, 1.35, lakeOasis)),
                max(1.0 - smoothstep(0.45, 1.35, lakeVolcanic), 1.0 - smoothstep(0.45, 1.35, lakeJungle))
              )
            ),
            max(
              1.0 - smoothstep(0.45, 1.35, lakeSwamp),
              max(1.0 - smoothstep(0.45, 1.35, lakeCrystal), 1.0 - smoothstep(0.45, 1.35, lakeRuins))
            )
          );
          float coastMask = max(
            max(
              1.0 - smoothstep(82.0, 145.0, dStarter),
              max(
                max(1.0 - smoothstep(74.0, 134.0, dMountain), 1.0 - smoothstep(84.0, 148.0, dSunlands)),
                max(1.0 - smoothstep(76.0, 136.0, dVolcanic), 1.0 - smoothstep(80.0, 140.0, dJungle))
              )
            ),
            max(
              1.0 - smoothstep(78.0, 138.0, dSwamp),
              max(1.0 - smoothstep(74.0, 134.0, dCrystal), 1.0 - smoothstep(76.0, 136.0, dRuins))
            )
          );
          float shallowMask = max(lakeMask, coastMask);
          vec3 deepCol = mix(vec3(0.05, 0.24, 0.40), vec3(0.04, 0.14, 0.24), uStorm);
          vec3 shallowCol = mix(vec3(0.22, 0.68, 0.72), vec3(0.16, 0.44, 0.50), uStorm);
          vec3 baseWater = mix(deepCol, shallowCol, shallowMask);

          // Animated shallow underwater caustics shimmer
          float c1 = sin(vWaterWorld.x * 0.55 + uTime * 1.9 + sin(vWaterWorld.z * 0.42 - uTime * 1.3));
          float c2 = cos(vWaterWorld.z * 0.62 - uTime * 1.6 + cos(vWaterWorld.x * 0.38 + uTime * 1.1));
          float caustic = smoothstep(0.55, 1.0, (c1 + c2) * 0.5) * shallowMask;
          baseWater += vec3(0.16, 0.30, 0.28) * caustic * (1.0 - uStorm * 0.5);

          // Scrolling fine micro-ripples & sun sparkle glint
          float r1 = sin(vWaterWorld.x * 1.35 + vWaterWorld.z * 0.92 + uTime * 2.8);
          float r2 = cos(vWaterWorld.x * 0.88 - vWaterWorld.z * 1.48 - uTime * 2.3);
          float rippleGlint = pow(max(0.0, r1 * r2), 6.0);
          baseWater += vec3(0.65, 0.88, 0.95) * rippleGlint * 0.22;

          // Dynamic whitecap wave crests (much stronger in storms & Kraken fight)
          float crestThreshold = mix(0.22, 0.16, uStorm);
          float crest = smoothstep(crestThreshold, crestThreshold + 0.24, vWaveH);
          float foamBreak = 0.62 + 0.38 * sin(vWaterWorld.x * 1.8 - vWaterWorld.z * 1.5 + uTime * 3.1);
          float crestFoam = crest * foamBreak * mix(0.45, 0.85, uStorm);

          // Animated shoreline surf foam band pulsing along island coasts
          float minD = min(
            min(min(dStarter, dMountain), min(dSunlands, dVolcanic)),
            min(min(dJungle, dSwamp), min(dCrystal, dRuins))
          );
          float surfWave = 0.5 + 0.5 * sin(minD * 0.55 - uTime * 2.4 + r1 * 0.9);
          float surfBand = smoothstep(0.72, 0.98, coastMask) * (1.0 - smoothstep(0.95, 1.0, coastMask));
          float shoreFoam = surfBand * surfWave * 0.55;

          float totalFoam = clamp(crestFoam + shoreFoam, 0.0, 0.92);
          baseWater = mix(baseWater, vec3(0.88, 0.96, 1.0), totalFoam);

          // Fresnel grazing sky-sheen reflection
          vec3 viewDirW = normalize(cameraPosition - vWaterWorld);
          float fresnel = pow(1.0 - max(dot(viewDirW, vec3(0.0, 1.0, 0.0)), 0.0), 3.0);
          vec3 skyTint = mix(vec3(0.48, 0.72, 0.88), vec3(0.28, 0.38, 0.46), uStorm);
          baseWater = mix(baseWater, skyTint, fresnel * 0.42);

          diffuseColor.rgb *= baseWater;
          `
        );
    };
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.y = WATER_LEVEL;
    this.waterMesh.receiveShadow = true;
    this.waterMesh.userData = { kind: 'water' };
    this.scene.add(this.waterMesh);

    // Ground/floor snap grid visual for lanterns, chests, stations & farmland
    const gridGeo = new THREE.BufferGeometry();
    // 5x5 cells => 6 lines along X (5 segments each = 30 segs) + 6 lines along Z (5 segments each = 30 segs) = 60 segments = 120 vertices
    gridGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 3), 3));
    this.propGridLines = new THREE.LineSegments(gridGeo, this.propGridLineMat);
    this.propGridLines.frustumCulled = false;
    this.propGridLines.renderOrder = 10;

    this.propGridHighlight = new THREE.Mesh(
      new THREE.PlaneGeometry(PROP_GRID_STEP - 0.06, PROP_GRID_STEP - 0.06),
      this.propGridHighlightMat
    );
    this.propGridHighlight.rotation.x = -Math.PI / 2;
    this.propGridHighlight.renderOrder = 11;

    this.propGridGroup.add(this.propGridLines, this.propGridHighlight);
    this.propGridGroup.visible = false;
    this.scene.add(this.propGridGroup);

    // Rain particle system
    const rainCount = this.isSoftwareGl ? 240 : 720;
    const rainPos = new Float32Array(rainCount * 3);
    this.rainVelocities = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 34;
      rainPos[i * 3 + 1] = Math.random() * 18;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
      this.rainVelocities[i] = 16 + Math.random() * 7;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: '#bed8eb',
      size: 0.14,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(rainGeo, rainMat);
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    this.scene.add(this.rainPoints);

    // Build island features
    this.buildRocksAndOres();
    this.buildTrees();
    this.buildGrassAndPebbles();
    this.buildIslandFlora();
    this.buildDecorativeClouds();

    // Building Ghost
    const ghostData = createBuildPieceData(0, 0, 0, 'wall', 0, 'wood');
    this.ghostVisual = {
      data: ghostData,
      group: new THREE.Group(),
      doorPivot: null,
      secondaryDoorPivot: null,
      editOverlay: null,
    };
    this.ghostVisual.group.visible = false;
    this.scene.add(this.ghostVisual.group);

    // Fishing Bobber & Line
    this.bobberGroup = new THREE.Group();
    const bobTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#e25241', roughness: 0.4 })
    );
    const bobBot = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.4 })
    );
    const bobPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6),
      new THREE.MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.4 })
    );
    bobPin.position.y = 0.14;
    this.bobberGroup.add(bobTop, bobBot, bobPin);
    this.bobberGroup.visible = false;
    this.scene.add(this.bobberGroup);

    this.bobberRipple = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.28, 18),
      new THREE.MeshBasicMaterial({
        color: '#e8f6fa',
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.bobberRipple.rotation.x = -Math.PI / 2;
    this.bobberRipple.visible = false;
    this.scene.add(this.bobberRipple);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    this.fishingLine = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: '#f2f0e8', transparent: true, opacity: 0.75 })
    );
    this.fishingLine.visible = false;
    this.fishingLine.frustumCulled = false;
    this.scene.add(this.fishingLine);

    // Overhead Paraglider Canopy (visible in 1st-person while gliding)
    this.gliderCanopyGroup = createParagliderVisual();
    this.gliderCanopyGroup.position.set(0, 1.32, -0.44);
    this.gliderCanopyGroup.visible = false;
    this.camera.add(this.gliderCanopyGroup);

    // Local Third-Person Sailor Rig (visible in 3rd-person ship camera)
    this.localPlayerRig = createLocalPlayerRig();
    this.scene.add(this.localPlayerRig.group);

    // Ground initial player position
    this.resetPlayerPosition();
    this.updateSkyAndLights(0);
    this.updateHeldItemVisual();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind listeners
    this.handleResizeBound = this.handleResize.bind(this);
    this.handleKeyDownBound = this.handleKeyDown.bind(this);
    this.handleKeyUpBound = this.handleKeyUp.bind(this);
    this.handleMouseMoveBound = this.handleMouseMove.bind(this);
    this.handleMouseDownBound = this.handleMouseDown.bind(this);
    this.handleMouseUpBound = this.handleMouseUp.bind(this);
    this.handleWheelBound = this.handleWheel.bind(this);
    this.handleContextMenuBound = (e: MouseEvent) => {
      if (this.screen === 'playing') e.preventDefault();
    };
    this.handlePointerLockChangeBound = this.handlePointerLockChange.bind(this);
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('resize', this.handleResizeBound);
    window.addEventListener('keydown', this.handleKeyDownBound);
    window.addEventListener('keyup', this.handleKeyUpBound);
    window.addEventListener('mousemove', this.handleMouseMoveBound);
    window.addEventListener('mousedown', this.handleMouseDownBound);
    window.addEventListener('mouseup', this.handleMouseUpBound);
    window.addEventListener('wheel', this.handleWheelBound, { passive: true });
    this.renderer.domElement.addEventListener('contextmenu', this.handleContextMenuBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound);
    document.addEventListener('pointerlockchange', this.handlePointerLockChangeBound);

    // Per-tab player token (sessionStorage avoids two browser tabs colliding in Co-op!) & persistent nickname
    try {
      let tok = sessionStorage.getItem('brzeg_tab_token');
      if (!tok || tok.length < 8) {
        tok =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `tok_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem('brzeg_tab_token', tok);
      }
      this.clientToken = tok;
      const savedNick = localStorage.getItem('brzeg_player_nick');
      if (savedNick && savedNick.trim().length > 0) {
        this.localPlayerName = savedNick.trim().slice(0, 18);
      }
    } catch {
      this.clientToken = `tok_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    }
    void this.refreshRooms();

    this.emitSnapshot();
    this.lastTime = performance.now();
    this.tick();
  }

  private createStarfield(): THREE.Points {
    const rand = seededRand(909);
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(0.15 + rand() * 0.85);
      const r = 240;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#f4f6ff',
      size: 1.8,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  private buildDecorativeClouds(): void {
    const rand = seededRand(1212);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#fff9ef',
      roughness: 0.96,
      metalness: 0,
      flatShading: true,
    });
    const puffGeo = new THREE.DodecahedronGeometry(1, 0);
    for (let i = 0; i < 28; i++) {
      const group = new THREE.Group();
      const puffs = 3 + Math.floor(rand() * 3);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(puffGeo, cloudMat);
        const s = 4.5 + rand() * 4.2;
        m.scale.set(s * 1.35, s * 0.45, s);
        m.position.set((p - puffs / 2) * 5.2, (rand() - 0.5) * 1.4, (rand() - 0.5) * 3.5);
        group.add(m);
      }
      const a = (i / 28) * Math.PI * 2 + rand() * 0.3;
      const dist = 45 + rand() * 320;
      group.position.set(Math.cos(a) * dist, 52 + rand() * 20, Math.sin(a) * dist);
      group.rotation.y = rand() * Math.PI;
      this.scene.add(group);
    }
  }

  private buildRocksAndOres(): void {
    this.rocks = generateClimbableRocks();
    const rockMat = new THREE.MeshStandardMaterial({
      map: this.textures.rock,
      color: '#d8d2c7',
      roughness: 0.9,
      metalness: 0.04,
      flatShading: true,
    });

    const oreMats: Record<OreType, THREE.MeshStandardMaterial> = {
      coal: new THREE.MeshStandardMaterial({
        map: this.textures.oreCoal,
        roughness: 0.72,
        metalness: 0.14,
        flatShading: true,
      }),
      copper: new THREE.MeshStandardMaterial({
        map: this.textures.oreCopper,
        roughness: 0.38,
        metalness: 0.62,
        flatShading: true,
      }),
      iron: new THREE.MeshStandardMaterial({
        map: this.textures.oreIron,
        roughness: 0.34,
        metalness: 0.72,
        flatShading: true,
      }),
      gold: new THREE.MeshStandardMaterial({
        map: this.textures.oreGold,
        roughness: 0.24,
        metalness: 0.86,
        flatShading: true,
      }),
      sulfur: new THREE.MeshStandardMaterial({
        map: this.textures.oreSulfur,
        roughness: 0.64,
        metalness: 0.12,
        flatShading: true,
      }),
      obsidian: new THREE.MeshStandardMaterial({
        map: this.textures.oreObsidian,
        roughness: 0.18,
        metalness: 0.46,
        flatShading: true,
      }),
    };

    let oreId = 0;
    const rand = seededRand(441);

    for (const rock of this.rocks) {
      const geo = buildClimbableRockGeometry(rock);
      const mesh = new THREE.Mesh(geo, rockMat);
      mesh.position.set(rock.x, 0, rock.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { kind: 'rock', rockId: rock.id };
      this.scene.add(mesh);
      this.rockMeshes.push(mesh);

      // Subtle stone cairn marker at the foot of the climbable ramp so players immediately spot the path up!
      const footDist = rock.radius + rock.rampLength * 0.42;
      const fx = rock.x + Math.cos(rock.rampAngle) * footDist;
      const fz = rock.z + Math.sin(rock.rampAngle) * footDist;
      const fy = this.getGroundHeight(fx, fz);
      const sideX = -Math.sin(rock.rampAngle) * (rock.rampWidth * 0.62);
      const sideZ = Math.cos(rock.rampAngle) * (rock.rampWidth * 0.62);
      for (const s of [-1, 1]) {
        const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), rockMat);
        b.position.set(fx + sideX * s, fy + 0.18, fz + sideZ * s);
        b.scale.set(1.2, 0.7, 1.0);
        b.castShadow = true;
        b.receiveShadow = true;
        b.userData = { kind: 'rock', rockId: rock.id };
        this.scene.add(b);
        this.rockMeshes.push(b);
      }

      // Bumpy ore deposit mounds embedded on the rock plateau
      for (const o of rock.ores) {
        const wx = rock.x + o.lx;
        const wz = rock.z + o.lz;
        const wy = sampleSingleRockHeight(rock, wx, wz);
        const moundGeo = new THREE.DodecahedronGeometry(1.15, 1);
        const mPos = moundGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < mPos.count; i++) {
          const px = mPos.getX(i);
          const py = mPos.getY(i);
          const pz = mPos.getZ(i);
          const bump = 0.84 + rand() * 0.34;
          // Flatten slightly into a natural terrain bump protruding from the rock
          mPos.setXYZ(i, px * 1.18 * bump, Math.max(-0.35, py * 0.68 * bump), pz * 1.12 * bump);
        }
        moundGeo.computeVertexNormals();

        const oreMesh = new THREE.Mesh(moundGeo, oreMats[o.type]);
        oreMesh.position.set(wx, wy - 0.08, wz);
        oreMesh.rotation.y = rand() * Math.PI * 2;
        oreMesh.castShadow = true;
        oreMesh.receiveShadow = true;
        oreMesh.userData = { kind: 'ore', oreId };
        this.scene.add(oreMesh);

        this.ores.push({
          id: oreId,
          type: o.type,
          x: wx,
          y: wy,
          z: wz,
          remaining: getOreMaxAmount(o.type),
          shakeTimer: 0,
          mesh: oreMesh,
          baseScale: 1,
        });
        oreId++;
      }
    }
  }

  private buildTrees(): void {
    const rand = seededRand(777);
    const barkMat = new THREE.MeshStandardMaterial({
      map: this.textures.bark,
      roughness: 0.9,
      metalness: 0.02,
      flatShading: true,
    });
    const acaciaBarkMat = new THREE.MeshStandardMaterial({
      color: '#7a5c3c',
      roughness: 0.92,
      flatShading: true,
    });
    const cactusMat = new THREE.MeshStandardMaterial({
      color: '#4e7c3d',
      roughness: 0.82,
      flatShading: true,
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: '#e6eff6',
      roughness: 0.85,
      flatShading: true,
    });
    const cutWoodMat = new THREE.MeshStandardMaterial({
      color: '#d4a66a',
      roughness: 0.8,
      metalness: 0.02,
    });
    const pineColors = ['#3d6338', '#487040', '#345832'];
    const snowPineColors = ['#2e4c36', '#375940', '#274231'];
    const broadColors = ['#5b8641', '#6f9646', '#4f7a3c', '#8ea046'];
    const acaciaColors = ['#69873d', '#7b9944', '#5c7a36'];

    let id = 0;

    const addTreeAt = (
      x: number,
      z: number,
      y: number,
      variant: TreeEntity['variant'],
      scale: number
    ) => {
      const root = new THREE.Group();
      root.position.set(x, y - 0.12, z);
      root.rotation.y = rand() * Math.PI * 2;
      root.scale.setScalar(scale);

      const stumpGroup = new THREE.Group();
      const stumpCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.58, 0.9, 7),
        variant === 'cactus' ? cactusMat : variant === 'acacia' ? acaciaBarkMat : barkMat
      );
      stumpCyl.position.y = 0.45;
      stumpCyl.castShadow = true;
      stumpCyl.receiveShadow = true;
      stumpCyl.userData = { kind: 'tree_stump', treeId: id };
      stumpGroup.add(stumpCyl);

      const cutCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.05, 7),
        variant === 'cactus' ? cactusMat : cutWoodMat
      );
      cutCap.position.y = 0.91;
      cutCap.receiveShadow = true;
      cutCap.userData = { kind: 'tree_stump', treeId: id };
      stumpGroup.add(cutCap);

      if (variant !== 'cactus') {
        for (let r = 0; r < 3; r++) {
          const ra = (r / 3) * Math.PI * 2 + 0.3;
          const buttress = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.45, 0.55),
            variant === 'acacia' ? acaciaBarkMat : barkMat
          );
          buttress.position.set(Math.cos(ra) * 0.48, 0.2, Math.sin(ra) * 0.48);
          buttress.rotation.y = -ra + Math.PI / 2;
          buttress.rotation.x = 0.4;
          buttress.userData = { kind: 'tree_stump', treeId: id };
          stumpGroup.add(buttress);
        }
      }
      root.add(stumpGroup);

      const upperGroup = new THREE.Group();
      const tagUpper = (m: THREE.Mesh) => {
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData = { kind: 'tree_trunk', treeId: id };
      };

      if (variant === 'pine' || variant === 'snow_pine') {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.41, 4.4, 7),
          barkMat
        );
        trunk.position.y = 3.05;
        tagUpper(trunk);
        upperGroup.add(trunk);

        const pal = variant === 'snow_pine' ? snowPineColors : pineColors;
        const leafMat = new THREE.MeshStandardMaterial({
          color: pal[Math.floor(rand() * pal.length)],
          roughness: 0.86,
          metalness: 0,
          flatShading: true,
        });

        const tiers = [
          { r: 2.35, h: 2.6, y: 4.1 },
          { r: 1.85, h: 2.4, y: 5.75 },
          { r: 1.25, h: 2.2, y: 7.25 },
        ];
        for (const t of tiers) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 7), leafMat);
          cone.position.y = t.y;
          cone.rotation.y = rand() * Math.PI;
          tagUpper(cone);
          upperGroup.add(cone);
          if (variant === 'snow_pine') {
            const cap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.68, t.h * 0.46, 7), snowMat);
            cap.position.y = t.y + t.h * 0.28;
            cap.rotation.y = cone.rotation.y;
            tagUpper(cap);
            upperGroup.add(cap);
          }
        }
      } else if (variant === 'acacia') {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.4, 4.2, 7),
          acaciaBarkMat
        );
        trunk.position.y = 2.9;
        trunk.rotation.z = 0.08;
        tagUpper(trunk);
        upperGroup.add(trunk);

        const leafMat = new THREE.MeshStandardMaterial({
          color: acaciaColors[Math.floor(rand() * acaciaColors.length)],
          roughness: 0.85,
          flatShading: true,
        });
        const canopies = [
          { x: 0.2, y: 5.05, z: 0, rx: 3.1, ry: 0.55 },
          { x: -1.35, y: 4.55, z: 0.65, rx: 1.9, ry: 0.45 },
          { x: 1.45, y: 4.6, z: -0.7, rx: 1.8, ry: 0.45 },
        ];
        for (const c of canopies) {
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(c.rx, c.rx * 0.72, c.ry, 8), leafMat);
          pad.position.set(c.x, c.y, c.z);
          tagUpper(pad);
          upperGroup.add(pad);
        }
      } else if (variant === 'cactus') {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.36, 3.2, 8),
          cactusMat
        );
        stem.position.y = 2.45;
        tagUpper(stem);
        upperGroup.add(stem);

        for (const side of [-1, 1]) {
          const armH = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.75, 7), cactusMat);
          armH.position.set(side * 0.5, 2.2 + side * 0.22, 0);
          armH.rotation.z = Math.PI / 2;
          tagUpper(armH);
          upperGroup.add(armH);
          const armV = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 1.15, 7), cactusMat);
          armV.position.set(side * 0.85, 2.72 + side * 0.22, 0);
          tagUpper(armV);
          upperGroup.add(armV);
        }
      } else {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.42, 3.6, 7),
          barkMat
        );
        trunk.position.y = 2.65;
        tagUpper(trunk);
        upperGroup.add(trunk);

        for (const side of [-1, 1]) {
          const br = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.16, 1.4, 5),
            barkMat
          );
          br.position.set(side * 0.55, 3.65, side * 0.15);
          br.rotation.z = -side * 0.65;
          tagUpper(br);
          upperGroup.add(br);
        }

        const leafMat = new THREE.MeshStandardMaterial({
          color: broadColors[Math.floor(rand() * broadColors.length)],
          roughness: 0.84,
          metalness: 0,
          flatShading: true,
        });

        const puffs = [
          { x: 0, y: 5.1, z: 0, s: 2.15 },
          { x: 1.2, y: 4.45, z: 0.45, s: 1.38 },
          { x: -1.15, y: 4.55, z: -0.35, s: 1.45 },
          { x: 0.2, y: 4.6, z: -1.1, s: 1.3 },
        ];
        for (const p of puffs) {
          const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(p.s, 0), leafMat);
          crown.position.set(p.x, p.y, p.z);
          crown.scale.y = 0.82;
          crown.rotation.set(rand(), rand(), rand());
          tagUpper(crown);
          upperGroup.add(crown);
        }
      }

      root.add(upperGroup);
      this.scene.add(root);

      this.trees.push({
        id,
        x,
        y,
        z,
        scale,
        variant,
        woodLeft: TREE_MAX_WOOD,
        stumpLeft: STUMP_MAX_WOOD,
        state: 'full',
        regrowTimer: 0,
        shakeTimer: 0,
        root,
        stumpGroup,
        upperGroup,
      });
      id++;
    };

    const islandQuotas: { island: (typeof ISLANDS)[number]; target: number }[] = [
      { island: ISLANDS[0], target: 46 },
      { island: ISLANDS[1], target: 32 },
      { island: ISLANDS[2], target: 34 },
      { island: ISLANDS[3], target: 22 },
      { island: ISLANDS[4], target: 44 },
      { island: ISLANDS[5], target: 34 },
      { island: ISLANDS[6], target: 28 },
      { island: ISLANDS[7], target: 26 },
    ];

    for (const q of islandQuotas) {
      let placed = 0;
      let attempts = 0;
      while (placed < q.target && attempts < 1600) {
        attempts++;
        const angle = rand() * Math.PI * 2;
        const dist = 8 + Math.sqrt(rand()) * (q.island.radius - 16);
        const x = q.island.cx + Math.cos(angle) * dist;
        const z = q.island.cz + Math.sin(angle) * dist;

        const y = getBaseTerrainHeight(x, z);
        if (y < WATER_LEVEL + 0.9) continue;
        if (q.island.id === 'starter' && !isGrasslandAt(x, z)) continue;
        if (q.island.id === 'starter' && Math.hypot(x + 14, z - 18) < 9.5) continue;
        if (q.island.id === 'mountain' && y > 17.8) continue;
        if (q.island.id === 'volcanic' && (y > 16.5 || y < WATER_LEVEL + 1.2)) continue;
        if (q.island.id === 'crystal' && y > 16.8) continue;
        if (this.rocks.some((r) => sampleSingleRockHeight(r, x, z) > y - 0.5)) continue;
        const minSpace = q.island.id === 'jungle' ? 4.8 : q.island.id === 'swamp' ? 5.6 : 7.2;
        if (this.trees.some((t) => Math.hypot(t.x - x, t.z - z) < minSpace)) continue;

        const biome = getBiomeAt(x, z);
        let variant: TreeEntity['variant'] = 'pine';
        if (biome === 'mountain') {
          variant = y > 9.5 || rand() > 0.25 ? 'snow_pine' : 'pine';
        } else if (biome === 'desert') {
          variant = 'cactus';
        } else if (biome === 'savanna') {
          variant = rand() > 0.2 ? 'acacia' : 'broad';
        } else if (biome === 'prairie') {
          variant = rand() > 0.45 ? 'acacia' : 'broad';
        } else if (biome === 'volcanic') {
          variant = rand() > 0.45 ? 'pine' : 'acacia';
        } else if (biome === 'jungle') {
          variant = rand() > 0.22 ? 'broad' : 'acacia';
        } else if (biome === 'swamp') {
          variant = rand() > 0.35 ? 'acacia' : 'broad';
        } else if (biome === 'crystal') {
          variant = rand() > 0.4 ? 'snow_pine' : 'broad';
        } else if (biome === 'ruins') {
          variant = rand() > 0.42 ? 'broad' : 'acacia';
        } else {
          variant = rand() > 0.44 ? 'pine' : 'broad';
        }

        const scale =
          variant === 'cactus'
            ? 0.8 + rand() * 0.45
            : biome === 'jungle'
            ? 1.02 + rand() * 0.46
            : 0.85 + rand() * 0.42;
        addTreeAt(x, z, y, variant, scale);
        placed++;
      }
    }
  }

  private buildGrassAndPebbles(): void {
    const rand = seededRand(333);

    const bladeVerts: number[] = [];
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2 + 0.2;
      const lean = 0.22 + (b % 2) * 0.1;
      const h = 0.56 + (b % 3) * 0.14;
      const w = 0.11;
      const cx = Math.cos(a) * 0.08;
      const cz = Math.sin(a) * 0.08;
      const px = -Math.sin(a) * w;
      const pz = Math.cos(a) * w;
      const tx = cx + Math.cos(a) * lean;
      const tz = cz + Math.sin(a) * lean;
      bladeVerts.push(
        cx - px, 0, cz - pz,
        cx + px, 0, cz + pz,
        tx, h, tz
      );
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.Float32BufferAttribute(bladeVerts, 3));
    grassGeo.computeVertexNormals();

    const grassMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.85,
      metalness: 0,
      side: THREE.DoubleSide,
      flatShading: true,
    });

    const grassCount = 640;
    this.grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    this.grassMesh.receiveShadow = true;
    this.grassMesh.frustumCulled = false;
    this.grassMesh.userData = { kind: 'grass' };

    const gPalette = ['#5f8c3d', '#6e9a44', '#7ea64b', '#4f7c36', '#8ca44c'];
    const prairiePalette = ['#b49844', '#c5a54a', '#9ea242', '#ccb052'];
    const alpinePalette = ['#537850', '#63885c', '#486848'];
    const swampPalette = ['#425d36', '#556e3a', '#354a2a', '#647842'];
    const crystalPalette = ['#5ca698', '#68b8a8', '#4f8e88'];
    let gPlaced = 0;
    let gTry = 0;
    while (gPlaced < grassCount && gTry < 8500) {
      gTry++;
      let x: number;
      let z: number;
      if (gPlaced < 28) {
        const a = rand() * Math.PI * 2;
        const d = 3 + rand() * 14;
        x = -14 + Math.cos(a) * d;
        z = 18 + Math.sin(a) * d;
      } else {
        const isl = ISLANDS[gPlaced % ISLANDS.length];
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand()) * (isl.radius - 13);
        x = isl.cx + Math.cos(a) * d;
        z = isl.cz + Math.sin(a) * d;
      }
      if (!isGrasslandAt(x, z)) continue;
      if (this.rocks.some((r) => sampleSingleRockHeight(r, x, z) > getBaseTerrainHeight(x, z) - 0.1)) {
        continue;
      }
      const y = getBaseTerrainHeight(x, z);
      const biome = getBiomeAt(x, z);
      const pal =
        biome === 'prairie' || biome === 'savanna'
          ? prairiePalette
          : biome === 'mountain'
          ? alpinePalette
          : biome === 'swamp'
          ? swampPalette
          : biome === 'crystal'
          ? crystalPalette
          : gPalette;
      const rotY = rand() * Math.PI * 2;
      const scale = 0.82 + rand() * 0.45;
      this.grassData.push({ index: gPlaced, x, y, z, rotY, scale, alive: true, respawnTimer: 0 });
      this.setInstanceTransform(this.grassMesh, gPlaced, x, y - 0.02, z, rotY, scale);
      _color.set(pal[Math.floor(rand() * pal.length)]);
      this.grassMesh.setColorAt(gPlaced, _color);
      gPlaced++;
    }
    this.grassMesh.count = gPlaced;
    this.grassMesh.instanceMatrix.needsUpdate = true;
    if (this.grassMesh.instanceColor) this.grassMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.grassMesh);

    const pebbleGeo = new THREE.DodecahedronGeometry(0.22, 0);
    pebbleGeo.scale(1.25, 0.58, 1.0);
    const pebbleMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.88,
      metalness: 0.04,
      flatShading: true,
    });
    const pebbleCount = 260;
    this.pebbleMesh = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
    this.pebbleMesh.castShadow = !this.isSoftwareGl;
    this.pebbleMesh.receiveShadow = true;
    this.pebbleMesh.frustumCulled = false;
    this.pebbleMesh.userData = { kind: 'pebble' };

    const pPalette = ['#a6a096', '#928c82', '#b4aea2', '#827c73'];
    let pPlaced = 0;
    let pTry = 0;
    while (pPlaced < pebbleCount && pTry < 6500) {
      pTry++;
      let x: number;
      let z: number;
      if (pPlaced < 18) {
        const a = rand() * Math.PI * 2;
        const d = 2.8 + rand() * 14;
        x = -14 + Math.cos(a) * d;
        z = 18 + Math.sin(a) * d;
      } else {
        const isl = ISLANDS[pPlaced % ISLANDS.length];
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand()) * (isl.radius - 10);
        x = isl.cx + Math.cos(a) * d;
        z = isl.cz + Math.sin(a) * d;
      }
      const y = getBaseTerrainHeight(x, z);
      if (y < 0.35) continue;
      if (this.rocks.some((r) => sampleSingleRockHeight(r, x, z) > y + 0.2)) continue;
      const rotY = rand() * Math.PI * 2;
      const scale = 0.85 + rand() * 0.5;
      this.pebbleData.push({ index: pPlaced, x, y, z, rotY, scale, alive: true, respawnTimer: 0 });
      this.setInstanceTransform(this.pebbleMesh, pPlaced, x, y + 0.08 * scale, z, rotY, scale);
      _color.set(pPalette[Math.floor(rand() * pPalette.length)]);
      this.pebbleMesh.setColorAt(pPlaced, _color);
      pPlaced++;
    }
    this.pebbleMesh.count = pPlaced;
    this.pebbleMesh.instanceMatrix.needsUpdate = true;
    if (this.pebbleMesh.instanceColor) this.pebbleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.pebbleMesh);
  }

  private buildIslandFlora(): void {
    const rand = seededRand(515);
    const kinds: ('berry_bush' | 'herb_plant' | 'mushroom')[] = [
      'berry_bush',
      'herb_plant',
      'mushroom',
    ];
    let idx = 0;
    let tries = 0;
    while (idx < 185 && tries < 7000) {
      tries++;
      const isl = ISLANDS[idx % ISLANDS.length];
      const angle = rand() * Math.PI * 2;
      const dist = 7 + Math.sqrt(rand()) * (isl.radius - 15);
      const x = isl.cx + Math.cos(angle) * dist;
      const z = isl.cz + Math.sin(angle) * dist;
      if (!isGrasslandAt(x, z)) continue;
      if (this.rocks.some((r) => sampleSingleRockHeight(r, x, z) > getBaseTerrainHeight(x, z) - 0.1)) {
        continue;
      }
      if (this.flora.some((f) => Math.hypot(f.x - x, f.z - z) < 5.2)) continue;
      const y = getBaseTerrainHeight(x, z);
      const kind =
        isl.id === 'swamp'
          ? rand() < 0.72
            ? 'herb_plant'
            : kinds[idx % kinds.length]
          : kinds[idx % kinds.length];
      const fv = createFloraVisual(`flora_${idx}`, kind, x, y, z);
      fv.group.rotation.y = rand() * Math.PI * 2;
      this.scene.add(fv.group);
      this.flora.push(fv);
      idx++;
    }
  }

  private setInstanceTransform(
    mesh: THREE.InstancedMesh,
    index: number,
    x: number,
    y: number,
    z: number,
    rotY: number,
    scale: number
  ): void {
    _v1.set(x, y, z);
    _quat.setFromAxisAngle(_v2.set(0, 1, 0), rotY);
    _scale.setScalar(scale);
    _mat4.compose(_v1, _quat, _scale);
    mesh.setMatrixAt(index, _mat4);
  }

  private getGroundHeight(x: number, z: number): number {
    let h = getBaseTerrainHeight(x, z);
    for (const r of this.rocks) {
      const rh = sampleSingleRockHeight(r, x, z);
      if (rh > h) h = rh;
    }
    return h;
  }

  private resetPlayerPosition(): void {
    const sx = -14;
    const sz = 18;
    const sy = this.getGroundHeight(sx, sz);
    this.playerPos.set(sx, sy + 0.1, sz);
    this.playerVel.set(0, 0, 0);
    this.yaw = -0.7;
    this.pitch = -0.05;
  }

  // ==================== PUBLIC API FOR REACT ====================

  private getSaveKey(slot = this.activeSaveSlot): string {
    return slot === 0 ? SAVE_KEY : `brzeg_save_slot_${slot}`;
  }

  public getSaveSlotsMeta(): SaveSlotMeta[] {
    const out: SaveSlotMeta[] = [];
    for (let slot = 0; slot < 3; slot++) {
      try {
        const raw = localStorage.getItem(this.getSaveKey(slot));
        if (!raw) {
          out.push({
            slot,
            exists: false,
            savedAt: null,
            dayCount: 1,
            hp: 100,
            buildsCount: 0,
            boatsCount: 0,
            isCreative: false,
          });
          continue;
        }
        const data = JSON.parse(raw) as WorldSaveData;
        out.push({
          slot,
          exists: Boolean(data && data.version === 1),
          savedAt: data.savedAt ?? null,
          dayCount: data.dayCount ?? 1,
          hp: Math.round(data.player?.hp ?? 100),
          buildsCount: Array.isArray(data.builds) ? data.builds.length : 0,
          boatsCount: Array.isArray(data.boats) ? data.boats.length : 0,
          isCreative: Boolean(data.isCreative),
        });
      } catch {
        out.push({
          slot,
          exists: false,
          savedAt: null,
          dayCount: 1,
          hp: 100,
          buildsCount: 0,
          boatsCount: 0,
          isCreative: false,
        });
      }
    }
    return out;
  }

  public hasSavedWorld(): boolean {
    try {
      return Boolean(localStorage.getItem(this.getSaveKey(this.activeSaveSlot)));
    } catch {
      return false;
    }
  }

  public startNewGameInSlot(slot: number, creative = false): void {
    this.activeSaveSlot = THREE.MathUtils.clamp(slot, 0, 2);
    this.startNewGame(creative);
    this.saveToStorage(true);
    this.emitSnapshot();
  }

  public continueSavedSlot(slot: number): void {
    this.activeSaveSlot = THREE.MathUtils.clamp(slot, 0, 2);
    this.continueSavedGame();
  }

  public deleteSaveSlot(slot: number): void {
    const clamped = THREE.MathUtils.clamp(slot, 0, 2);
    try {
      localStorage.removeItem(this.getSaveKey(clamped));
    } catch {
      // ignore
    }
    if (this.activeSaveSlot === clamped) this.lastSavedAt = null;
    this.emitSnapshot();
  }

  public returnToMenu(): void {
    this.saveToStorage(true);
    this.deathCause = null;
    this.deathStats = null;
    this.isFlying = false;
    this.isGliding = false;
    this.gliderCanopyGroup.visible = false;
    this.buildMode = false;
    this.activeBoatId = null;
    this.activeHorseId = null;
    this.boatCamReady = false;
    this.localPlayerRig.group.visible = false;
    this.cancelEditMode();
    this.cancelFishing();
    this.screen = 'title';
    this.exitPointerLock();
    this.emitSnapshot();
  }

  public startNewGame(creative = false): void {
    this.disconnectRoomSocket();
    this.clearDynamicWorld();
    this.localPlayerId = LOCAL_PLAYER_ID;
    this.isCreative = creative;
    this.isFlying = false;
    this.isGliding = false;
    this.deathCause = null;
    this.deathStats = null;
    this.gliderCanopyGroup.visible = false;
    this.slots = createEmptySlots();
    this.selectedHotbar = 0;
    this.hp = 100;
    this.damageFlash = 0;
    this.bloodSplatter = 0;
    this.lastDamageLabel = null;
    this.damageLabelTimer = 0;
    this.burnDamageCooldown = 0;
    this.coldDamageCooldown = 0;
    this.drownDamageCooldown = 0;
    this.starveDamageCooldown = 0;
    this.dehydrateDamageCooldown = 0;
    this.hunger = 100;
    this.thirst = 100;
    this.thirstWarnCooldown = 0;
    this.stamina = 100;
    this.sprintExhausted = false;
    this.wetness = 0;
    this.armorTier = 0;
    this.wellRestedTimer = 0;
    this.warmth = 100;
    this.isCold = false;
    this.isNearWarmth = false;
    this.isSheltered = false;
    this.coldWarnCooldown = 0;
    this.woundLevel = 0;
    this.bleedSeverity = 0;
    this.woundStabilized = false;
    this.frostSeverity = 0;
    this.bleedDamageCooldown = 0;
    this.shiverCooldown = 0;
    this.cameraShakeTimer = 0;
    this.cameraShakeIntensity = 0;
    this.limpPhase = 0;
    this.scentWarnCooldown = 0;
    this.oxygen = 100;
    this.oceanDrownTimer = 0;
    this.oceanDangerSoundCd = 0;
    this.isUnderwater = false;
    this.wasInWater = false;
    this.weather = 'clear';
    this.weatherTimer = 95;
    this.windAngle = 0.65;
    this.windStrength = 0.65;
    this.windChangeTimer = 38;
    this.lightningFlash = 0;
    this.activeBoatId = null;
    this.boatSpeedKnots = 0;
    this.activeHorseId = null;
    this.horseSpeed = 0;
    this.whistledHorseId = null;
    this.whistleTimer = 0;
    this.skeletonSpawnTimer = 3.5;
    this.dawnFleeNotified = false;
    this.animalSpawnTimer = 0.8;
    this.activeStation = null;
    this.nextLockId = 1;
    this.lootedTreasures.clear();
    this.dodgeTimer = 0;
    this.dodgeCooldown = 0;
    this.dodgeIframes = 0;
    this.mouseDownRight = false;
    this.isBlocking = false;
    this.isSpyglassZoom = false;
    this.meleeCombo = 0;
    this.meleeComboTimer = 0;
    this.lastBloodMoonDay = 0;
    this.isBloodMoon = false;
    this.mechanics = createInitialMechanicsState();
    this.peacefulNightNotified = false;
    this.chatOpen = false;
    this.camera.fov = 72;
    this.camera.updateProjectionMatrix();
    this.achievements = createInitialAchievementState();
    this.upgrades = createInitialUpgradeTreeState();
    this.discoveredIslands = new Set(['starter']);
    this.sharpenTimer = 0;
    this.timeOfDay = 0.39;
    this.dayCount = 1;
    this.buildMode = false;
    this.buildPieceVariant = 0;
    this.propGhostCeiling = false;
    this.cancelEditMode();
    this.cancelFishing();
    this.resetPlayerPosition();
    this.spawnTreasureChests();
    this.spawnDefaultHorses();
    this.spawnDefaultLivestock();
    this.spawnSharks();
    this.pirateShipsDefeated = 0;
    this.spawnPirateShips();
    this.spawnTitans();

    // Reset all trees, ores & flora to full
    for (const t of this.trees) {
      t.woodLeft = TREE_MAX_WOOD;
      t.stumpLeft = STUMP_MAX_WOOD;
      t.state = 'full';
      t.regrowTimer = 0;
      t.root.visible = true;
      t.stumpGroup.visible = true;
      t.upperGroup.visible = true;
      t.upperGroup.scale.setScalar(1);
    }
    for (const o of this.ores) {
      o.remaining = getOreMaxAmount(o.type);
      o.mesh.visible = true;
      o.mesh.scale.setScalar(1);
    }
    for (const fl of this.flora) {
      fl.harvested = false;
      fl.regrowTimer = 0;
      fl.harvestGroup.visible = true;
    }

    this.screen = 'playing';
    this.updateHeldItemVisual();
    this.pushToast(
      creative
        ? 'Tryb kreatywny: darmowe budowanie, katalog przedmiotów [Tab] i 2× Spacja = lot!'
        : 'Zbierz trawę i kamyczki na ziemi, aby zacząć!',
      creative ? 'gold' : 'neutral'
    );
    this.requestPointerLock();
    this.emitSnapshot();
  }

  public toggleCreativeMode(): void {
    if (this.isMultiplayer) {
      this.pushToast('Tryb kreatywny jest dostępny tylko w grze Solo', 'warn');
      return;
    }
    this.isCreative = !this.isCreative;
    if (!this.isCreative) {
      this.isFlying = false;
      this.hp = Math.min(this.hp, this.getMaxHp());
    } else {
      this.hp = this.getMaxHp();
      this.hunger = 100;
      this.thirst = 100;
      this.stamina = 100;
      this.warmth = 100;
      this.oxygen = 100;
      this.wetness = 0;
      this.woundLevel = 0;
      this.bleedSeverity = 0;
      this.woundStabilized = false;
      this.frostSeverity = 0;
      this.isCold = false;
    }
    this.saveToStorage(true);
    this.pushToast(
      this.isCreative
        ? 'Włączono Tryb kreatywny (2× Spacja = lot, darmowy crafting)'
        : 'Wyłączono Tryb kreatywny — powrót do zasad Survivalu',
      this.isCreative ? 'gold' : 'neutral'
    );
    this.emitSnapshot();
  }

  public spawnCreativeItem(itemId: ItemId): void {
    if (!this.isCreative) return;
    const def = ITEMS[itemId];
    if (!def) return;
    const qty = def.stackable ? 10 : 1;
    const added = addItemToSlots(this.slots, itemId, qty);
    if (added <= 0) {
      this.pushToast('Plecak jest pełny — zwolnij miejsce!', 'warn');
      return;
    }
    if (itemId === 'water_flask') {
      for (const s of this.slots) {
        if (s && s.itemId === 'water_flask' && s.charges === undefined) {
          s.charges = 3;
        }
      }
    }
    sound.playPickup();
    this.pushToast(`Dodano: ${added}× ${def.name}`, 'gold');
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public respawnAfterDeath(): void {
    if (this.screen !== 'dead') return;
    this.deathCause = null;
    this.deathStats = null;
    this.isFlying = false;
    this.isGliding = false;
    this.gliderCanopyGroup.visible = false;

    let bedPos: THREE.Vector3 | null = null;
    for (const sp of this.survivalProps.values()) {
      if (sp.data.type === 'bed') {
        bedPos = new THREE.Vector3(sp.data.x, sp.data.y + 0.35, sp.data.z);
        break;
      }
    }
    if (bedPos) {
      this.playerPos.copy(bedPos);
      this.playerVel.set(0, 0, 0);
    } else {
      this.resetPlayerPosition();
    }

    this.hp = Math.round(this.getMaxHp() * 0.85);
    this.hunger = Math.max(55, this.hunger);
    this.thirst = Math.max(65, this.thirst);
    this.stamina = 100;
    this.sprintExhausted = false;
    this.warmth = 100;
    this.wetness = 0;
    this.oxygen = 100;
    this.oceanDrownTimer = 0;
    this.woundLevel = 0;
    this.bleedSeverity = 0;
    this.woundStabilized = false;
    this.frostSeverity = 0;
    this.cameraShakeTimer = 0;
    this.damageFlash = 0;
    this.bloodSplatter = 0;
    this.lastDamageLabel = null;
    this.isCold = false;
    this.isUnderwater = false;
    this.screen = 'playing';
    this.pushToast(bedPos ? 'Odrodzono przy łóżku obozowym' : 'Odrodzono na bezpiecznym brzegu', 'gain');
    this.requestPointerLock();
    this.emitSnapshot();
  }

  public returnToTitleFromDeath(): void {
    if (this.isMultiplayer) {
      this.leaveRoom();
      return;
    }
    this.deathCause = null;
    this.deathStats = null;
    this.isFlying = false;
    this.isGliding = false;
    this.gliderCanopyGroup.visible = false;
    this.screen = 'title';
    this.exitPointerLock();
    this.emitSnapshot();
  }

  public continueSavedGame(): void {
    this.disconnectRoomSocket();
    this.localPlayerId = LOCAL_PLAYER_ID;
    const ok = this.loadFromStorage();
    if (!ok) {
      this.startNewGame();
      return;
    }
    this.screen = 'playing';
    this.buildMode = false;
    this.damageFlash = 0;
    this.bloodSplatter = 0;
    this.lastDamageLabel = null;
    this.damageLabelTimer = 0;
    this.oxygen = 100;
    this.oceanDrownTimer = 0;
    this.oceanDangerSoundCd = 0;
    this.isUnderwater = false;
    this.wasInWater = false;
    this.activeBoatId = null;
    this.boatSpeedKnots = 0;
    this.activeHorseId = null;
    this.horseSpeed = 0;
    this.whistledHorseId = null;
    this.whistleTimer = 0;
    this.frostSeverity = THREE.MathUtils.clamp((38 - this.warmth) / 38, 0, 1);
    this.bleedDamageCooldown = 0;
    this.shiverCooldown = 0;
    this.cameraShakeTimer = 0;
    this.cameraShakeIntensity = 0;
    this.isFlying = false;
    this.isGliding = false;
    this.deathCause = null;
    this.deathStats = null;
    this.gliderCanopyGroup.visible = false;
    this.dawnFleeNotified = false;
    this.activeStation = null;
    this.dodgeTimer = 0;
    this.dodgeCooldown = 0;
    this.dodgeIframes = 0;
    this.mouseDownRight = false;
    this.isBlocking = false;
    this.isSpyglassZoom = false;
    this.meleeCombo = 0;
    this.meleeComboTimer = 0;
    this.chatOpen = false;
    this.camera.fov = 72;
    this.camera.updateProjectionMatrix();
    this.cancelEditMode();
    this.cancelFishing();
    this.updateHeldItemVisual();
    this.pushToast('Wczytano zapisany świat', 'gain');
    this.requestPointerLock();
    this.emitSnapshot();
  }

  public resumeGame(): void {
    this.screen = 'playing';
    this.requestPointerLock();
    this.emitSnapshot();
  }

  public pauseGame(): void {
    if (this.screen === 'title' || this.screen === 'dead') return;
    this.cancelEditMode();
    this.screen = 'paused';
    this.keys.clear();
    this.mouseDownLeft = false;
    this.mouseDownRight = false;
    this.isBlocking = false;
    this.isSpyglassZoom = false;
    this.exitPointerLock();
    this.emitSnapshot();
  }

  public toggleInventory(tab?: InventoryTab): void {
    if (this.screen === 'title' || this.screen === 'dead') return;
    if (this.screen === 'inventory' && (!tab || tab === this.inventoryTab)) {
      this.activeStation = null;
      this.screen = 'playing';
      this.requestPointerLock();
    } else {
      this.cancelEditMode();
      this.screen = 'inventory';
      if (tab) this.inventoryTab = tab;
      if (this.inventoryTab !== 'crafting') this.activeStation = null;
      this.keys.clear();
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
      this.isBlocking = false;
      this.isSpyglassZoom = false;
      this.exitPointerLock();
    }
    this.emitSnapshot();
  }

  public setInventoryTab(tab: InventoryTab): void {
    this.inventoryTab = tab;
    if (tab !== 'crafting') this.activeStation = null;
    this.emitSnapshot();
  }

  public selectHotbar(index: number): void {
    if (index < 0 || index >= HOTBAR_SIZE) return;
    if (this.selectedHotbar !== index && this.fishingState !== 'idle') {
      this.cancelFishing();
    }
    this.selectedHotbar = index;
    this.isBlocking = false;
    this.isSpyglassZoom = false;
    if (this.buildMode) {
      this.buildMode = false;
      this.ghostVisual.group.visible = false;
    }
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public moveSlot(fromIdx: number, toIdx: number): void {
    swapOrMergeSlots(this.slots, fromIdx, toIdx);
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public dropSlot(index: number): void {
    if (!this.slots[index]) return;
    const item = this.slots[index]!;
    const label = item.itemId === 'key' && item.lockId ? `Klucz #${item.lockId}` : ITEMS[item.itemId].name;
    this.slots[index] = null;
    this.pushToast(`Wyrzucono: ${label}`, 'neutral');
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public eatFromSlot(index: number): void {
    const slot = this.slots[index];
    if (!slot) return;
    const def = ITEMS[slot.itemId];

    if (slot.itemId === 'whetstone') {
      this.sharpenTimer = 120;
      slot.count -= 1;
      if (slot.count <= 0) this.slots[index] = null;
      sound.playCraft();
      this.pushToast('Naostrzono broń (+25% obrażeń na 2 min)!', 'gold');
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    if (slot.itemId === 'water_flask') {
      const charges = slot.charges ?? 3;
      if (charges <= 0) {
        this.pushToast('Bukłak jest pusty — napełnij [E] przy jeziorze lub beczce!', 'warn');
        return;
      }
      if (this.thirst >= 99.5 && this.stamina >= 99.5) {
        this.pushToast('Nie chce Ci się pić', 'neutral');
        return;
      }
      slot.charges = charges - 1;
      this.thirst = Math.min(100, this.thirst + 45);
      this.stamina = Math.min(100, this.stamina + 12);
      sound.playDrink();
      this.pushToast(`Wypito wodę z bukłaka (+45 nawodnienia · ${slot.charges}/3)`, 'gain');
      this.emitSnapshot();
      return;
    }

    if (def.armorTier) {
      this.equipArmorFromSlot(index);
      return;
    }

    if (
      !def.hungerRestore &&
      !def.healthRestore &&
      !def.warmthRestore &&
      !def.thirstRestore &&
      !def.staminaRestore
    ) {
      return;
    }

    const maxHp = this.getMaxHp();
    const needsHunger = Boolean(def.hungerRestore) && this.hunger < 99.5;
    const needsHp =
      Boolean(def.healthRestore) &&
      (this.hp < maxHp - 0.5 ||
        ((slot.itemId === 'bandage' || slot.itemId === 'healing_potion' || slot.itemId === 'antidote_salve') &&
          (this.bloodSplatter > 0.1 || this.bleedSeverity > 0.5 || this.woundLevel > 0.5)));
    const needsWarmth = Boolean(def.warmthRestore) && this.warmth < 95;
    const needsThirst = Boolean(def.thirstRestore) && this.thirst < 99.5;
    const needsStamina = Boolean(def.staminaRestore) && this.stamina < 99.5;
    if (!needsHunger && !needsHp && !needsWarmth && !needsThirst && !needsStamina) {
      this.pushToast('Wszystkie paski są już pełne', 'neutral');
      return;
    }
    if (def.hungerRestore) this.hunger = Math.min(100, this.hunger + def.hungerRestore);
    if (def.healthRestore) this.hp = Math.min(maxHp, this.hp + def.healthRestore);
    if (def.warmthRestore) this.warmth = Math.min(100, this.warmth + def.warmthRestore);
    if (def.thirstRestore) this.thirst = Math.min(100, this.thirst + def.thirstRestore);
    if (def.staminaRestore) this.stamina = Math.min(100, this.stamina + def.staminaRestore);
    if (slot.itemId === 'bandage') {
      this.bloodSplatter = 0;
      this.bleedSeverity = 0;
      if (this.woundLevel > 0) {
        this.woundStabilized = true;
        this.woundLevel = Math.max(0, this.woundLevel - 15);
      }
      sound.playBandage();
    } else if (slot.itemId === 'antidote_salve') {
      this.bloodSplatter = 0;
      this.bleedSeverity = 0;
      if (this.woundLevel > 0) {
        this.woundStabilized = true;
        this.woundLevel = Math.max(0, this.woundLevel - 65);
      }
      sound.playBandage();
    } else if (slot.itemId === 'healing_potion') {
      this.bloodSplatter = 0;
      this.bleedSeverity = 0;
      if (this.woundLevel > 0) {
        this.woundStabilized = true;
        this.woundLevel = Math.max(0, this.woundLevel - 50);
      }
      sound.playDrink();
    } else if (slot.itemId === 'herbal_tea') {
      if (this.woundLevel > 0) {
        this.woundLevel = Math.max(0, this.woundLevel - 14);
      }
      sound.playDrink();
    } else if (slot.itemId === 'honey') {
      sound.playDrink();
    } else {
      sound.playEat();
    }
    slot.count -= 1;
    if (slot.count <= 0) this.slots[index] = null;
    const parts: string[] = [];
    if (def.hungerRestore) parts.push(`+${def.hungerRestore} głodu`);
    if (def.thirstRestore) parts.push(`+${def.thirstRestore} wody`);
    if (def.healthRestore) parts.push(`+${def.healthRestore} HP`);
    if (def.warmthRestore) parts.push(`+${def.warmthRestore} ciepła`);
    if (def.staminaRestore) parts.push(`+${def.staminaRestore} energii`);
    if (slot.itemId === 'bandage') {
      this.pushToast(
        this.woundLevel > 0
          ? 'Opatrzono ranę — krwawienie ustało, trwa powolne gojenie'
          : 'Użyto bandaża i oczyszczono rany',
        'gain'
      );
    } else {
      this.pushToast(
        `${slot.itemId === 'herbal_tea' || slot.itemId === 'healing_potion' ? 'Wypito' : 'Spożyto'} ${def.name} (${parts.join(', ')})`,
        slot.itemId === 'healing_potion' ? 'gold' : 'gain'
      );
    }
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public equipArmorFromSlot(index: number): void {
    const slot = this.slots[index];
    if (!slot) return;
    const newTier = ITEMS[slot.itemId].armorTier;
    if (!newTier) return;
    if (this.armorTier === newTier) {
      this.pushToast(`Masz już założony: ${ITEMS[slot.itemId].name}`, 'neutral');
      return;
    }
    const prevTier = this.armorTier;
    this.armorTier = newTier;
    const tierToItem: Record<1 | 2 | 3 | 4 | 5, ItemId> = {
      1: 'armor_leather',
      2: 'armor_iron',
      3: 'armor_fur',
      4: 'desert_cloak',
      5: 'armor_chitin',
    };
    if (prevTier > 0) {
      const prevId = tierToItem[prevTier as 1 | 2 | 3 | 4 | 5];
      this.slots[index] = { itemId: prevId, count: 1 };
    } else {
      slot.count -= 1;
      if (slot.count <= 0) this.slots[index] = null;
    }
    sound.playCraft();
    this.pushToast(
      `Założono pancerz: ${ITEMS[tierToItem[newTier as 1 | 2 | 3 | 4 | 5]].name}`,
      'gold'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private getAvailableStations(): StationType[] {
    const set = new Set<StationType>();
    if (this.activeStation) set.add(this.activeStation);
    for (const s of this.stations.values()) {
      const dist = Math.hypot(s.data.x - this.playerPos.x, s.data.z - this.playerPos.z);
      if (dist <= STATION_RANGE && Math.abs(s.data.y - this.playerPos.y) <= 4.5) {
        set.add(s.data.type);
      }
    }
    return Array.from(set);
  }

  private getUpgradeBonuses(): UpgradeBonuses {
    return computeUpgradeBonuses(this.upgrades.unlocked);
  }

  private getMaxHp(): number {
    return this.getUpgradeBonuses().maxHp;
  }

  private grantXp(amount: number): void {
    if (amount <= 0) return;
    const xpMult = this.getUpgradeBonuses().xpGainMult;
    this.upgrades.xp += Math.max(1, Math.round(amount * xpMult));
    let leveled = false;
    while (this.upgrades.xp >= getXpRequiredForLevel(this.upgrades.level)) {
      this.upgrades.xp -= getXpRequiredForLevel(this.upgrades.level);
      this.upgrades.level += 1;
      this.upgrades.skillPoints += 1;
      leveled = true;
    }
    if (leveled) {
      sound.playLevelUp();
      this.pushToast(
        `Awans! Poziom ${this.upgrades.level} (+1 pkt ulepszeń) — naciśnij [U]`,
        'gold'
      );
      this.emitSnapshot();
    }
  }

  public unlockUpgrade(id: UpgradeId): void {
    const node = UPGRADE_NODE_MAP[id];
    if (!node) return;
    const check = canUnlockUpgrade(this.upgrades, id, this.isCreative);
    if (!check.ok) {
      this.pushToast(check.reason ?? 'Nie można odblokować tego ulepszenia', 'warn');
      return;
    }
    if (!this.isCreative) {
      this.upgrades.skillPoints = Math.max(0, this.upgrades.skillPoints - node.cost);
    }
    this.upgrades.unlocked.push(id);
    if (id === 'vitality_1') {
      this.hp = Math.min(this.getMaxHp(), this.hp + 25);
    } else if (id === 'medic_3') {
      this.hp = Math.min(this.getMaxHp(), this.hp + 35);
      this.bleedSeverity = Math.max(0, this.bleedSeverity - 40);
    }
    this.recordStat('upgradesUnlocked', 1);
    sound.playLevelUp();
    this.pushToast(`Odblokowano ulepszenie: ${node.name}!`, 'gold');
    this.emitSnapshot();
  }

  private recordStat(key: keyof AchievementState['stats'], delta = 1): void {
    this.achievements.stats[key] += delta;
    this.evaluateAchievements();
  }

  private evaluateAchievements(): void {
    for (const a of ACHIEVEMENTS) {
      if (this.achievements.unlocked.includes(a.id)) continue;
      if (this.achievements.stats[a.statKey] >= a.target) {
        this.achievements.unlocked.push(a.id);
        this.grantXp(25);
        sound.playAchievement();
        this.pushToast(`Osiągnięcie: ${a.title}! (+25 XP)`, 'gold');
      }
    }
  }

  public craft(recipeId: string): void {
    const recipe: CraftingRecipe | undefined = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const avail = this.getAvailableStations();
    if (!this.isCreative && recipe.requiredStation && !avail.includes(recipe.requiredStation)) {
      this.pushToast(`Wymagana stacja w pobliżu: ${STATION_LABELS[recipe.requiredStation]}`, 'warn');
      return;
    }
    const coalMult = this.getUpgradeBonuses().coalCostMult;
    if (!canCraftRecipe(this.slots, recipe, avail, this.isCreative, coalMult)) {
      this.pushToast('Brakuje surowców lub wolnego miejsca w plecaku', 'warn');
      return;
    }
    if (!this.isCreative) {
      for (const ing of recipe.ingredients) {
        const reqCount = getRecipeIngredientRequiredCount(recipe, ing, coalMult);
        consumeRecipeIngredient(this.slots, ing.itemId, reqCount);
      }
    }
    addItemToSlots(this.slots, recipe.outputId, recipe.outputCount);
    if (recipe.outputId === 'water_flask') {
      for (const s of this.slots) {
        if (s && s.itemId === 'water_flask' && s.charges === undefined) {
          s.charges = 3;
        }
      }
    }
    sound.playCraft();
    this.pushToast(`Wytworzono: ${ITEMS[recipe.outputId].name}`, 'gain');
    this.recordStat('itemsCrafted', 1);
    const outDef = ITEMS[recipe.outputId];
    if (
      (outDef.category === 'tool' || outDef.category === 'weapon') &&
      (recipe.outputId.includes('copper') ||
        recipe.outputId.includes('iron') ||
        recipe.outputId.includes('gold'))
    ) {
      this.recordStat('metalGearCrafted', 1);
    }
    if (recipe.group === 'cooking') {
      this.recordStat('mealsCooked', 1);
    }
    this.grantXp(recipe.requiredStation ? 10 : 6);
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public toggleMute(): void {
    sound.muted = !sound.muted;
    this.emitSnapshot();
  }

  public toggleHints(): void {
    this.showHints = !this.showHints;
    this.emitSnapshot();
  }

  public skipToDawn(): void {
    this.timeOfDay = 0.29;
    this.dayCount += 1;
    this.achievements.stats.daysSurvived = Math.max(
      this.achievements.stats.daysSurvived,
      this.dayCount
    );
    this.evaluateAchievements();
    this.pushToast(`Nastał świt · Dzień ${this.dayCount}`, 'neutral');
    this.updateSkyAndLights(0);
    this.emitSnapshot();
  }

  public setBuildTab(tab: BuildTab): void {
    this.cancelEditMode();
    this.cancelFishing();
    this.buildTab = tab;
    this.buildMode = true;
    this.ghostVisual.group.visible = tab === 'structures';
    if (tab !== 'prefabs') this.hidePrefabGhost();
    if (tab !== 'decor') this.hideDecorGhost();
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public setBuildPiece(piece: BuildPieceType): void {
    this.cancelEditMode();
    this.cancelFishing();
    this.buildTab = 'structures';
    this.buildPiece = piece;
    this.buildMode = true;
    this.ghostVisual.group.visible = true;
    this.hidePrefabGhost();
    this.hideDecorGhost();
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public setBuildOtherItem(item: PlaceableBuildId): void {
    this.cancelEditMode();
    this.cancelFishing();
    this.buildTab = 'other';
    this.buildOtherItem = item;
    this.buildMode = true;
    this.ghostVisual.group.visible = false;
    this.hidePrefabGhost();
    this.hideDecorGhost();
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public setSelectedPrefab(prefabId: string): void {
    if (!getPrefabDef(prefabId)) return;
    this.cancelEditMode();
    this.cancelFishing();
    this.selectedPrefabId = prefabId;
    this.buildTab = 'prefabs';
    this.buildMode = true;
    this.ghostVisual.group.visible = false;
    this.hideDecorGhost();
    this.prefabGhostKey = '';
    sound.playEditTick();
    this.emitSnapshot();
  }

  public setSelectedDecor(decorId: string, closeInventory = false): void {
    const def = getDecorDef(decorId);
    if (!def) return;
    this.cancelEditMode();
    this.cancelFishing();
    this.selectedDecorId = decorId;
    this.buildTab = 'decor';
    this.buildMode = true;
    this.ghostVisual.group.visible = false;
    this.hidePrefabGhost();
    this.decorGhostKey = '';
    if (closeInventory) {
      this.screen = 'playing';
      this.requestPointerLock();
    }
    sound.playEditTick();
    this.pushToast(`Ozdoba: ${def.name} ([LPM] postaw · [R] obróć)`, 'neutral');
    this.emitSnapshot();
  }

  public setBuildMaterial(material: BuildMaterial): void {
    this.buildMaterial = material;
    sound.playEditTick();
    this.pushToast(`Materiał: ${MATERIAL_LABELS[material]}`, 'neutral');
    this.emitSnapshot();
  }

  public setBuildPieceVariant(variant: PieceVariant): void {
    this.buildPieceVariant = variant;
    sound.playEditTick();
    this.pushToast(`Styl: ${getPieceVariantLabel(this.buildPiece, variant)}`, 'neutral');
    this.emitSnapshot();
  }

  /**
   * Quick-transfers an inventory slot between hotbar (0..HOTBAR_SIZE-1) and backpack (HOTBAR_SIZE..end).
   */
  public quickTransferInventorySlot(idx: number): void {
    const item = this.slots[idx];
    if (!item) return;
    const fromHotbar = idx < HOTBAR_SIZE;
    const start = fromHotbar ? HOTBAR_SIZE : 0;
    const end = fromHotbar ? this.slots.length : HOTBAR_SIZE;
    const def = ITEMS[item.itemId];
    let rem = item.count;

    if (def.stackable && item.lockId === undefined) {
      for (let i = start; i < end && rem > 0; i++) {
        const s = this.slots[i];
        if (s && s.itemId === item.itemId && s.count < def.maxStack) {
          const move = Math.min(def.maxStack - s.count, rem);
          s.count += move;
          rem -= move;
        }
      }
    }

    for (let i = start; i < end && rem > 0; i++) {
      if (!this.slots[i]) {
        const move = Math.min(def.maxStack, rem);
        this.slots[i] = { ...item, count: move };
        rem -= move;
      }
    }

    if (rem === item.count) return;
    if (rem <= 0) this.slots[idx] = null;
    else item.count = rem;
    sound.playEditTick();
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public closeChest(): void {
    if (this.screen !== 'chest') return;
    if (this.activeChestId) {
      const cv = this.chests.get(this.activeChestId);
      if (cv) {
        cv.lidPivot.rotation.x = 0;
        this.sendNet({ type: 'world:upsert_chest', chest: cv.data });
      }
    }
    this.activeChestId = null;
    this.screen = 'playing';
    sound.playDoor(false);
    this.requestPointerLock();
    this.emitSnapshot();
  }

  public moveBetweenChestAndPlayer(
    fromSource: 'player' | 'chest',
    fromIdx: number,
    toSource: 'player' | 'chest',
    toIdx: number
  ): void {
    if (!this.activeChestId) return;
    const chest = this.chests.get(this.activeChestId);
    if (!chest) return;

    const fromArr = fromSource === 'player' ? this.slots : chest.data.slots;
    const toArr = toSource === 'player' ? this.slots : chest.data.slots;
    if (fromSource === toSource) {
      swapOrMergeSlots(fromArr, fromIdx, toIdx);
    } else {
      const a = fromArr[fromIdx];
      const b = toArr[toIdx];
      if (!a) return;
      if (
        b &&
        a.itemId === b.itemId &&
        ITEMS[a.itemId].stackable &&
        b.count < ITEMS[b.itemId].maxStack
      ) {
        const space = ITEMS[b.itemId].maxStack - b.count;
        const move = Math.min(space, a.count);
        b.count += move;
        a.count -= move;
        if (a.count <= 0) fromArr[fromIdx] = null;
      } else {
        toArr[toIdx] = a;
        fromArr[fromIdx] = b;
      }
    }
    this.sendNet({ type: 'world:upsert_chest', chest: chest.data });
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public quickTransferChestSlot(source: 'player' | 'chest', idx: number): void {
    if (!this.activeChestId) return;
    const chest = this.chests.get(this.activeChestId);
    if (!chest) return;
    const fromArr = source === 'player' ? this.slots : chest.data.slots;
    const toArr = source === 'player' ? chest.data.slots : this.slots;
    const item = fromArr[idx];
    if (!item) return;

    if (!ITEMS[item.itemId].stackable) {
      const emptyIdx = toArr.findIndex((s) => s === null);
      if (emptyIdx === -1) return;
      toArr[emptyIdx] = { ...item };
      fromArr[idx] = null;
      this.sendNet({ type: 'world:upsert_chest', chest: chest.data });
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    const added = addItemToSlots(toArr, item.itemId, item.count, {
      lockId: item.lockId,
      keyColor: item.keyColor,
      keyColorName: item.keyColorName,
    });
    if (added <= 0) return;
    item.count -= added;
    if (item.count <= 0) fromArr[idx] = null;
    this.sendNet({ type: 'world:upsert_chest', chest: chest.data });
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public saveToStorage(silent = false): void {
    try {
      const data: WorldSaveData = {
        version: 1,
        savedAt: Date.now(),
        player: {
          x: this.playerPos.x,
          y: this.playerPos.y,
          z: this.playerPos.z,
          yaw: this.yaw,
          pitch: this.pitch,
          hp: this.hp,
          hunger: this.hunger,
          thirst: this.thirst,
          stamina: this.stamina,
          warmth: this.warmth,
          wetness: this.wetness,
          armorTier: this.armorTier,
          wellRestedTimer: this.wellRestedTimer,
          woundLevel: this.woundLevel,
          bleedSeverity: this.bleedSeverity,
          woundStabilized: this.woundStabilized,
          selectedHotbar: this.selectedHotbar,
        },
        slots: this.slots.map((s) => (s ? { ...s } : null)),
        nextLockId: this.nextLockId,
        timeOfDay: this.timeOfDay,
        dayCount: this.dayCount,
        weather: this.weather,
        weatherTimer: this.weatherTimer,
        trees: this.trees.map((t) => ({
          id: t.id,
          woodLeft: t.woodLeft,
          stumpLeft: t.stumpLeft,
          state: t.state,
          regrowTimer: t.regrowTimer,
        })),
        ores: this.ores.map((o) => ({
          id: o.id,
          remaining: o.remaining,
        })),
        builds: Array.from(this.builds.values()).map((b) => ({
          ...b.data,
          editMask: [...b.data.editMask],
          glassWindows: [...(b.data.glassWindows ?? [])],
          door: { ...b.data.door },
        })),
        farms: Array.from(this.farms.values()).map((f) => ({ ...f.data })),
        chests: Array.from(this.chests.values()).map((c) => ({
          ...c.data,
          slots: c.data.slots.map((s) => (s ? { ...s } : null)),
        })),
        lanterns: Array.from(this.lanterns.values()).map((l) => ({ ...l.data })),
        stations: Array.from(this.stations.values()).map((s) => ({ ...s.data })),
        campfires: Array.from(this.campfires.values()).map((cf) => ({ ...cf.data })),
        survivalProps: Array.from(this.survivalProps.values()).map((sp) => ({ ...sp.data })),
        boats: Array.from(this.boats.values()).map((b) => ({ ...b.data })),
        horses: Array.from(this.horses.values()).map((h) => ({ ...h.data, riderId: null })),
        livestock: Array.from(this.livestock.values()).map((lv) => ({ ...lv.data })),
        isCreative: this.isCreative,
        lootedTreasures: Array.from(this.lootedTreasures),
        achievements: {
          unlocked: [...this.achievements.unlocked],
          stats: { ...this.achievements.stats },
        },
        upgrades: {
          xp: this.upgrades.xp,
          level: this.upgrades.level,
          skillPoints: this.upgrades.skillPoints,
          unlocked: [...this.upgrades.unlocked],
        },
        discoveredIslands: Array.from(this.discoveredIslands),
        sharpenTimer: this.sharpenTimer,
        decorations: Array.from(this.decorations.values()).map((d) => ({ ...d.data })),
      };
      localStorage.setItem(this.getSaveKey(this.activeSaveSlot), JSON.stringify(data));
      this.lastSavedAt = data.savedAt;
      if (!silent) {
        this.pushToast(`Zapisano grę (Slot ${this.activeSaveSlot + 1})`, 'gain');
        this.emitSnapshot();
      }
    } catch {
      if (!silent) this.pushToast('Nie udało się zapisać gry', 'warn');
    }
  }

  public resetSavedWorld(): void {
    try {
      localStorage.removeItem(this.getSaveKey(this.activeSaveSlot));
    } catch {
      // ignore
    }
    this.lastSavedAt = null;
    this.startNewGame();
  }

  private loadFromStorage(): boolean {
    try {
      const raw = localStorage.getItem(this.getSaveKey(this.activeSaveSlot));
      if (!raw) return false;
      const data = JSON.parse(raw) as WorldSaveData;
      if (!data || data.version !== 1) return false;

      this.clearDynamicWorld();
      this.playerPos.set(data.player.x, data.player.y, data.player.z);
      this.playerVel.set(0, 0, 0);
      this.yaw = data.player.yaw ?? -0.7;
      this.pitch = data.player.pitch ?? 0;
      this.upgrades = normalizeUpgradeTreeState(data.upgrades);
      this.discoveredIslands = new Set(
        Array.isArray(data.discoveredIslands) && data.discoveredIslands.length > 0
          ? data.discoveredIslands
          : ['starter']
      );
      this.sharpenTimer = Math.max(0, data.sharpenTimer ?? 0);
      this.hp = THREE.MathUtils.clamp(data.player.hp ?? 100, 1, this.getMaxHp());
      this.hunger = THREE.MathUtils.clamp(data.player.hunger ?? 100, 0, 100);
      this.thirst = THREE.MathUtils.clamp(data.player.thirst ?? 100, 0, 100);
      this.stamina = THREE.MathUtils.clamp(data.player.stamina ?? 100, 0, 100);
      this.warmth = THREE.MathUtils.clamp(data.player.warmth ?? 100, 0, 100);
      this.wetness = THREE.MathUtils.clamp(data.player.wetness ?? 0, 0, 100);
      this.armorTier = data.player.armorTier ?? 0;
      this.wellRestedTimer = Math.max(0, data.player.wellRestedTimer ?? 0);
      this.woundLevel = THREE.MathUtils.clamp(data.player.woundLevel ?? 0, 0, 100);
      this.bleedSeverity = THREE.MathUtils.clamp(data.player.bleedSeverity ?? 0, 0, 100);
      this.woundStabilized = Boolean(data.player.woundStabilized);
      this.frostSeverity = THREE.MathUtils.clamp((38 - this.warmth) / 38, 0, 1);
      this.isCold = this.warmth <= 0;
      this.selectedHotbar = THREE.MathUtils.clamp(data.player.selectedHotbar ?? 0, 0, HOTBAR_SIZE - 1);
      this.slots = createEmptySlots();
      for (let i = 0; i < Math.min(this.slots.length, data.slots.length); i++) {
        this.slots[i] = data.slots[i] ? { ...data.slots[i]! } : null;
      }
      this.nextLockId = Math.max(1, data.nextLockId ?? 1);
      this.isCreative = Boolean(data.isCreative);
      this.achievements = normalizeAchievementState(data.achievements);
      this.achievements.stats.islandsDiscovered = Math.max(
        this.achievements.stats.islandsDiscovered ?? 1,
        this.discoveredIslands.size
      );
      this.timeOfDay = data.timeOfDay ?? 0.39;
      this.dayCount = data.dayCount ?? 1;
      this.weather = data.weather ?? 'clear';
      this.weatherTimer = data.weatherTimer ?? 95;
      this.lastSavedAt = data.savedAt ?? null;

      if (Array.isArray(data.trees)) {
        for (const st of data.trees) {
          const t = this.trees[st.id];
          if (!t) continue;
          t.woodLeft = st.woodLeft;
          t.stumpLeft = st.stumpLeft;
          t.state = st.state;
          t.regrowTimer = st.regrowTimer;
          t.root.visible = t.state !== 'removed';
          t.stumpGroup.visible = t.state !== 'removed';
          t.upperGroup.visible = t.state === 'full';
          t.upperGroup.scale.setScalar(1);
        }
      }

      if (Array.isArray(data.ores)) {
        for (const so of data.ores) {
          const o = this.ores[so.id];
          if (!o) continue;
          const maxAmt = getOreMaxAmount(o.type);
          o.remaining = Math.min(maxAmt, so.remaining);
          o.mesh.visible = o.remaining > 0;
          const s = 0.5 + 0.5 * (o.remaining / maxAmt);
          o.mesh.scale.setScalar(s);
        }
      }

      if (Array.isArray(data.builds)) {
        for (const bd of data.builds) {
          this.spawnBuildPiece(bd);
        }
      }

      if (Array.isArray(data.farms)) {
        for (const fd of data.farms) {
          this.spawnFarmPlot(fd);
        }
      }

      if (Array.isArray(data.chests)) {
        for (const cd of data.chests) {
          const tier: ChestTier =
            cd.tier === 'copper' || cd.tier === 'iron' ? cd.tier : 'wood';
          const size = CHEST_TIER_INFO[tier].size;
          const normalizedSlots = Array.from({ length: size }, (_, i) =>
            cd.slots?.[i] ? { ...cd.slots[i]! } : null
          );
          this.spawnChest({
            ...cd,
            tier,
            slots: normalizedSlots,
            hp: cd.hp ?? PROP_MAX_HP,
            maxHp: cd.maxHp ?? PROP_MAX_HP,
          });
        }
      }

      if (Array.isArray(data.lanterns)) {
        for (const ld of data.lanterns) {
          this.spawnLantern({
            ...ld,
            mount: ld.mount === 'ceiling' ? 'ceiling' : 'floor',
            hp: ld.hp ?? PROP_MAX_HP,
            maxHp: ld.maxHp ?? PROP_MAX_HP,
          });
        }
      }

      if (Array.isArray(data.stations)) {
        for (const sd of data.stations) {
          this.spawnStation({
            ...sd,
            hp: sd.hp ?? PROP_MAX_HP,
            maxHp: sd.maxHp ?? PROP_MAX_HP,
          });
        }
      }

      if (Array.isArray(data.campfires)) {
        for (const cfd of data.campfires) {
          this.spawnCampfire({
            ...cfd,
            hp: cfd.hp ?? PROP_MAX_HP,
            maxHp: cfd.maxHp ?? PROP_MAX_HP,
          });
        }
      }

      if (Array.isArray(data.survivalProps)) {
        for (const spd of data.survivalProps) {
          this.spawnSurvivalProp({
            ...spd,
            hp: spd.hp ?? PROP_MAX_HP,
            maxHp: spd.maxHp ?? PROP_MAX_HP,
          });
        }
      }

      if (Array.isArray(data.boats)) {
        for (const bd of data.boats) {
          const bTier: BoatTier = bd.tier ?? 1;
          const bMax = bd.maxHp ?? getBoatMaxHp(bTier);
          this.spawnBoat({
            ...bd,
            tier: bTier,
            hp: bd.hp ?? bMax,
            maxHp: bMax,
          });
        }
      }

      if (Array.isArray(data.horses) && data.horses.length > 0) {
        for (const hd of data.horses) {
          this.spawnHorse({ ...hd, riderId: null });
        }
      } else {
        this.spawnDefaultHorses();
      }

      if (Array.isArray(data.livestock) && data.livestock.length > 0) {
        for (const lvd of data.livestock) {
          this.spawnLivestock(lvd);
        }
      } else {
        this.spawnDefaultLivestock();
      }

      if (Array.isArray(data.decorations)) {
        for (const dd of data.decorations) {
          this.spawnDecoration(dd);
        }
      }

      this.lootedTreasures = new Set(
        Array.isArray(data.lootedTreasures) ? data.lootedTreasures : []
      );
      this.spawnTreasureChests();
      this.spawnSharks();
      this.spawnPirateShips();
      this.spawnTitans();

      return true;
    } catch {
      return false;
    }
  }

  private clearDynamicWorld(): void {
    for (const v of this.builds.values()) {
      this.scene.remove(v.group);
    }
    this.builds.clear();

    for (const f of this.farms.values()) {
      this.scene.remove(f.group);
    }
    this.farms.clear();

    for (const c of this.chests.values()) {
      disposePropGroup(c.group);
      this.scene.remove(c.group);
    }
    this.chests.clear();
    this.activeChestId = null;

    for (const l of this.lanterns.values()) {
      disposePropGroup(l.group);
      this.scene.remove(l.group);
    }
    this.lanterns.clear();

    for (const s of this.stations.values()) {
      disposePropGroup(s.group);
      this.scene.remove(s.group);
    }
    this.stations.clear();
    this.activeStation = null;

    for (const cf of this.campfires.values()) {
      disposePropGroup(cf.group);
      this.scene.remove(cf.group);
    }
    this.campfires.clear();

    for (const sp of this.survivalProps.values()) {
      disposePropGroup(sp.group);
      this.scene.remove(sp.group);
    }
    this.survivalProps.clear();

    for (const dec of this.decorations.values()) {
      disposePropGroup(dec.group);
      this.scene.remove(dec.group);
    }
    this.decorations.clear();
    this.hidePrefabGhost();
    this.hideDecorGhost();

    for (const b of this.boats.values()) {
      disposePropGroup(b.group);
      this.scene.remove(b.group);
    }
    this.boats.clear();
    this.activeBoatId = null;
    this.boatSpeedKnots = 0;

    for (const h of this.horses.values()) {
      disposePropGroup(h.group);
      this.scene.remove(h.group);
    }
    this.horses.clear();
    this.activeHorseId = null;
    this.horseSpeed = 0;

    for (const rp of this.remotePlayers.values()) {
      disposePropGroup(rp.group);
      this.scene.remove(rp.group);
    }
    this.remotePlayers.clear();

    for (const sk of this.skeletons.values()) {
      disposePropGroup(sk.group);
      this.scene.remove(sk.group);
    }
    this.skeletons.clear();

    for (const an of this.animals.values()) {
      disposePropGroup(an.group);
      this.scene.remove(an.group);
    }
    this.animals.clear();

    for (const lv of this.livestock.values()) {
      disposePropGroup(lv.group);
      this.scene.remove(lv.group);
    }
    this.livestock.clear();

    for (const sh of this.sharks.values()) {
      disposePropGroup(sh.group);
      this.scene.remove(sh.group);
    }
    this.sharks.clear();

    for (const bd of this.bloodDecals) {
      this.scene.remove(bd.mesh);
      bd.mesh.geometry.dispose();
      (bd.mesh.material as THREE.Material).dispose();
    }
    this.bloodDecals = [];

    for (const tc of this.treasureChests.values()) {
      disposePropGroup(tc.group);
      this.scene.remove(tc.group);
    }
    this.treasureChests.clear();

    for (const ar of this.arrows) {
      disposePropGroup(ar.mesh);
      this.scene.remove(ar.mesh);
    }
    this.arrows = [];

    for (const cb of this.cannonballs) {
      disposePropGroup(cb.mesh);
      this.scene.remove(cb.mesh);
    }
    this.cannonballs = [];

    for (const cp of this.coopPings) {
      disposePropGroup(cp.visual.group);
      this.scene.remove(cp.visual.group);
    }
    this.coopPings = [];

    for (const ps of this.pirateShips.values()) {
      disposePropGroup(ps.group);
      this.scene.remove(ps.group);
    }
    this.pirateShips.clear();

    for (const pb of this.pistolBullets) {
      disposePropGroup(pb.mesh);
      this.scene.remove(pb.mesh);
    }
    this.pistolBullets = [];

    if (this.treasureHunt) {
      disposePropGroup(this.treasureHunt.marker);
      this.scene.remove(this.treasureHunt.marker);
      this.treasureHunt = null;
    }

    this.localPlayerRig.group.visible = false;
    this.boatSeatIndex = 0;
    this.boatCamReady = false;
  }

  // ==================== MULTIPLAYER ROOMS & WEBSOCKET SYNC ====================

  public async refreshRooms(): Promise<void> {
    try {
      const res = await fetch('/api/rooms');
      if (!res.ok) return;
      const data = (await res.json()) as { rooms?: RoomSummary[] };
      if (Array.isArray(data.rooms)) {
        this.availableRooms = data.rooms;
        if (!this.disposed) this.emitSnapshot();
      }
    } catch {
      // ignore offline/startup race
    }
  }

  public setLocalPlayerName(name: string): void {
    const cleaned = name.trim().slice(0, 18) || 'Żeglarz';
    this.localPlayerName = cleaned;
    try {
      localStorage.setItem('brzeg_player_nick', cleaned);
    } catch {
      // ignore
    }
    this.emitSnapshot();
  }

  public setChatOpen(open: boolean): void {
    if (!this.isMultiplayer || this.screen !== 'playing') {
      this.chatOpen = false;
      this.emitSnapshot();
      return;
    }
    this.chatOpen = open;
    if (open) {
      this.keys.clear();
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
      this.exitPointerLock();
    } else {
      this.requestPointerLock();
    }
    this.emitSnapshot();
  }

  public sendChatMessage(text: string): void {
    const cleaned = text.trim().slice(0, 160);
    if (cleaned && this.isMultiplayer) {
      this.sendNet({ type: 'chat:send', text: cleaned });
    }
    this.chatOpen = false;
    if (this.screen === 'playing') {
      this.requestPointerLock();
    }
    this.emitSnapshot();
  }

  private isRoomHost(): boolean {
    return !this.isMultiplayer || !this.hostPlayerId || this.hostPlayerId === this.localPlayerId;
  }

  private exportLocalWorldState(): Partial<RoomWorldState> | undefined {
    try {
      const raw = localStorage.getItem(this.getSaveKey(this.activeSaveSlot));
      if (raw) {
        const save = JSON.parse(raw) as WorldSaveData;
        return {
          timeOfDay: save.timeOfDay,
          dayCount: save.dayCount,
          weather: save.weather,
          nextLockId: save.nextLockId,
          builds: save.builds ?? [],
          chests: save.chests ?? [],
          lanterns: save.lanterns ?? [],
          stations: save.stations ?? [],
          campfires: save.campfires ?? [],
          survivalProps: save.survivalProps ?? [],
          farms: save.farms ?? [],
          boats: save.boats ?? [],
          horses: save.horses ?? [],
          livestock: save.livestock ?? [],
          lootedTreasures: save.lootedTreasures ?? [],
        };
      }
    } catch {
      // ignore corrupted save
    }
    return undefined;
  }

  private applyWorldSnapshot(w: RoomWorldState): void {
    this.timeOfDay = w.timeOfDay;
    this.dayCount = w.dayCount;
    this.weather = w.weather;
    this.nextLockId = Math.max(1, w.nextLockId || 1);

    for (const b of Array.from(this.builds.values())) this.scene.remove(b.group);
    this.builds.clear();
    for (const c of Array.from(this.chests.values())) {
      disposePropGroup(c.group);
      this.scene.remove(c.group);
    }
    this.chests.clear();
    for (const l of Array.from(this.lanterns.values())) {
      disposePropGroup(l.group);
      this.scene.remove(l.group);
    }
    this.lanterns.clear();
    for (const s of Array.from(this.stations.values())) {
      disposePropGroup(s.group);
      this.scene.remove(s.group);
    }
    this.stations.clear();
    for (const cf of Array.from(this.campfires.values())) {
      disposePropGroup(cf.group);
      this.scene.remove(cf.group);
    }
    this.campfires.clear();
    for (const sp of Array.from(this.survivalProps.values())) {
      disposePropGroup(sp.group);
      this.scene.remove(sp.group);
    }
    this.survivalProps.clear();
    for (const f of Array.from(this.farms.values())) {
      disposePropGroup(f.group);
      this.scene.remove(f.group);
    }
    this.farms.clear();
    for (const bt of Array.from(this.boats.values())) {
      disposePropGroup(bt.group);
      this.scene.remove(bt.group);
    }
    this.boats.clear();

    for (const bd of w.builds) this.spawnBuildPiece(bd);
    for (const cd of w.chests) {
      const tier: ChestTier = cd.tier === 'copper' || cd.tier === 'iron' ? cd.tier : 'wood';
      const size = CHEST_TIER_INFO[tier].size;
      const normalizedSlots = Array.from({ length: size }, (_, i) =>
        cd.slots?.[i] ? { ...cd.slots[i]! } : null
      );
      this.spawnChest({ ...cd, tier, slots: normalizedSlots });
    }
    for (const ld of w.lanterns) this.spawnLantern(ld);
    for (const sd of w.stations) this.spawnStation(sd);
    for (const cfd of w.campfires) this.spawnCampfire(cfd);
    for (const spd of w.survivalProps) this.spawnSurvivalProp(spd);
    for (const fd of w.farms) this.spawnFarmPlot(fd);
    for (const btd of w.boats) this.spawnBoat(btd);
  }

  public async joinOrCreateRoom(opts: {
    mode?: RoomMode;
    roomCode?: string;
    roomName?: string;
    createIfMissing?: boolean;
    useMyWorld?: boolean;
    mergeMyWorld?: boolean;
  }): Promise<void> {
    this.disconnectRoomSocket();
    this.isConnectingRoom = true;
    this.roomError = null;
    this.emitSnapshot();

    let targetCode = (opts.roomCode ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    const mode: RoomMode = opts.mode === 'pvp' ? 'pvp' : 'coop';
    const roomName = (opts.roomName ?? '').trim().slice(0, 28) || (mode === 'pvp' ? 'Arena Brzegu' : 'Osada Brzegu');
    const localWorld = (opts.useMyWorld || opts.mergeMyWorld) ? this.exportLocalWorldState() : undefined;

    if (!targetCode && opts.createIfMissing !== false) {
      try {
        const res = await fetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: roomName, mode }),
        });
        if (res.ok) {
          const data = (await res.json()) as { room?: RoomSummary };
          if (data.room?.code) targetCode = data.room.code;
        }
      } catch {
        // fallback to client-side code
      }
      if (!targetCode) {
        targetCode = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) || 'BRZEG';
      }
    }

    if (!targetCode) {
      this.isConnectingRoom = false;
      this.roomError = 'Podaj kod pokoju lub utwórz nowy pokój!';
      this.pushToast(this.roomError, 'warn');
      this.emitSnapshot();
      return;
    }

    const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProto}//${window.location.host}/ws`);
    this.ws = ws;

    ws.addEventListener('open', () => {
      if (this.ws !== ws) return;
      const msg: ClientToServerMessage = {
        type: 'join_room',
        roomCode: targetCode,
        roomName,
        mode,
        createIfMissing: opts.createIfMissing !== false,
        playerName: this.localPlayerName,
        clientToken: this.clientToken,
        initialWorld: opts.useMyWorld ? localWorld : undefined,
        mergeWorld: opts.mergeMyWorld ? localWorld : undefined,
      };
      ws.send(JSON.stringify(msg));
    });

    ws.addEventListener('message', (ev) => {
      if (this.ws !== ws) return;
      try {
        const parsed = JSON.parse(String(ev.data)) as ServerToClientMessage;
        this.handleServerMessage(parsed);
      } catch {
        // ignore malformed frames
      }
    });

    ws.addEventListener('error', () => {
      if (this.ws !== ws) return;
      this.isConnectingRoom = false;
      this.roomError = 'Błąd połączenia z serwerem pokoju!';
      this.pushToast(this.roomError, 'warn');
      this.emitSnapshot();
    });

    ws.addEventListener('close', () => {
      if (this.ws !== ws) return;
      const wasMulti = this.isMultiplayer;
      const wasConnecting = this.isConnectingRoom;
      this.ws = null;
      this.isMultiplayer = false;
      this.isConnectingRoom = false;
      this.roomCode = null;
      this.roomName = null;
      this.chatOpen = false;
      for (const rp of this.remotePlayers.values()) {
        disposePropGroup(rp.group);
        this.scene.remove(rp.group);
      }
      this.remotePlayers.clear();
      if (wasConnecting && !this.roomError && !this.disposed) {
        this.roomError = 'Połączenie z pokojem zostało przerwane zanim dołączono.';
        this.emitSnapshot();
      } else if (wasMulti && !this.disposed) {
        this.pushToast('Rozłączono z pokojem wieloosobowym', 'warn');
        this.emitSnapshot();
      }
    });
  }

  public leaveRoom(): void {
    this.sendNet({ type: 'leave_room' });
    this.disconnectRoomSocket();
    this.clearDynamicWorld();
    this.localPlayerId = LOCAL_PLAYER_ID;
    this.isCreative = false;
    this.isFlying = false;
    this.isGliding = false;
    this.deathCause = null;
    this.deathStats = null;
    this.gliderCanopyGroup.visible = false;
    this.screen = 'title';
    this.exitPointerLock();
    void this.refreshRooms();
    this.emitSnapshot();
  }

  private disconnectRoomSocket(): void {
    if (this.ws) {
      const old = this.ws;
      this.ws = null;
      try {
        old.close();
      } catch {
        // ignore
      }
    }
    this.isMultiplayer = false;
    this.isConnectingRoom = false;
    this.roomCode = null;
    this.roomName = null;
    this.chatMessages = [];
    this.chatOpen = false;
    for (const rp of this.remotePlayers.values()) {
      disposePropGroup(rp.group);
      this.scene.remove(rp.group);
    }
    this.remotePlayers.clear();
  }

  private sendNet(msg: ClientToServerMessage): void {
    if (!this.isMultiplayer || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify(msg));
  }

  private handleServerMessage(msg: ServerToClientMessage): void {
    switch (msg.type) {
      case 'room:error': {
        this.isConnectingRoom = false;
        this.roomError = msg.message;
        this.pushToast(msg.message, 'warn');
        this.disconnectRoomSocket();
        this.emitSnapshot();
        return;
      }
      case 'room:joined': {
        this.clearDynamicWorld();
        this.isMultiplayer = true;
        this.isConnectingRoom = false;
        this.roomError = null;
        this.isCreative = false;
        this.isFlying = false;
        this.isGliding = false;
        this.deathCause = null;
        this.deathStats = null;
        this.gliderCanopyGroup.visible = false;
        this.roomCode = msg.roomCode;
        this.roomName = msg.roomName;
        this.roomMode = msg.mode;
        this.localTeam = 'none';
        this.localKills = 0;
        this.localDeaths = 0;
        this.lastAttackerId = null;
        this.lastAttackerName = null;
        this.lastAttackerWeapon = null;
        this.lastAttackedAt = 0;
        this.localPlayerId = msg.playerId;
        this.hostPlayerId = msg.hostPlayerId ?? msg.playerId;
        this.chatMessages = Array.isArray(msg.chat) ? msg.chat : [];
        this.chatOpen = false;

        // Fresh survivor inventory/stats for room session
        this.slots = createEmptySlots();
        this.selectedHotbar = 0;
        this.upgrades = createInitialUpgradeTreeState();
        this.discoveredIslands = new Set(['starter']);
        this.sharpenTimer = 0;
        this.hp = 100;
        this.hunger = 100;
        this.thirst = 100;
        this.stamina = 100;
        this.sprintExhausted = false;
        this.warmth = 100;
        this.wetness = 0;
        this.armorTier = 0;
        this.wellRestedTimer = 0;
        this.oxygen = 100;
        this.oceanDrownTimer = 0;
        this.oceanDangerSoundCd = 0;
        this.isCold = false;
        this.isUnderwater = false;
        this.woundLevel = 0;
        this.bleedSeverity = 0;
        this.woundStabilized = false;
        this.frostSeverity = 0;
        this.bleedDamageCooldown = 0;
        this.shiverCooldown = 0;
        this.cameraShakeTimer = 0;
        this.cameraShakeIntensity = 0;
        this.limpPhase = 0;
        this.scentWarnCooldown = 0;
        this.damageFlash = 0;
        this.bloodSplatter = 0;
        this.lastDamageLabel = null;
        this.activeBoatId = null;
        this.activeHorseId = null;
        this.whistledHorseId = null;
        this.whistleTimer = 0;
        this.activeChestId = null;
        this.activeStation = null;
        this.buildMode = false;
        this.cancelEditMode();
        this.cancelFishing();
        this.resetPlayerPosition();

        // Apply world snapshot from room
        const w = msg.world;
        this.timeOfDay = w.timeOfDay;
        this.dayCount = w.dayCount;
        this.weather = w.weather;
        this.nextLockId = Math.max(1, w.nextLockId || 1);

        for (const t of this.trees) {
          t.woodLeft = TREE_MAX_WOOD;
          t.stumpLeft = STUMP_MAX_WOOD;
          t.state = 'full';
          t.regrowTimer = 0;
          t.root.visible = true;
          t.stumpGroup.visible = true;
          t.upperGroup.visible = true;
          t.upperGroup.scale.setScalar(1);
        }
        for (const st of w.treesDepleted) {
          const t = this.trees[st.id];
          if (!t) continue;
          t.state = st.state;
          t.woodLeft = st.woodLeft;
          t.stumpLeft = st.stumpLeft;
          t.root.visible = t.state !== 'removed';
          t.stumpGroup.visible = t.state !== 'removed';
          t.upperGroup.visible = t.state === 'full';
        }
        for (const o of this.ores) {
          o.remaining = getOreMaxAmount(o.type);
          o.mesh.visible = true;
          o.mesh.scale.setScalar(1);
        }
        for (const so of w.oresRemaining) {
          const o = this.ores[so.id];
          if (!o) continue;
          const maxAmt = getOreMaxAmount(o.type);
          o.remaining = Math.min(maxAmt, so.remaining);
          o.mesh.visible = o.remaining > 0;
          if (o.remaining > 0) o.mesh.scale.setScalar(0.5 + 0.5 * (o.remaining / maxAmt));
        }

        for (const bd of w.builds) this.spawnBuildPiece(bd);
        for (const cd of w.chests) {
          const tier: ChestTier = cd.tier === 'copper' || cd.tier === 'iron' ? cd.tier : 'wood';
          const size = CHEST_TIER_INFO[tier].size;
          const normalizedSlots = Array.from({ length: size }, (_, i) =>
            cd.slots?.[i] ? { ...cd.slots[i]! } : null
          );
          this.spawnChest({ ...cd, tier, slots: normalizedSlots });
        }
        for (const ld of w.lanterns) this.spawnLantern(ld);
        for (const sd of w.stations) this.spawnStation(sd);
        for (const cfd of w.campfires) this.spawnCampfire(cfd);
        for (const spd of w.survivalProps) this.spawnSurvivalProp(spd);
        for (const fd of w.farms) this.spawnFarmPlot(fd);
        for (const btd of w.boats) this.spawnBoat(btd);
        if (w.horses.length > 0) {
          for (const hd of w.horses) this.spawnHorse(hd);
        } else {
          this.spawnDefaultHorses();
        }
        if (Array.isArray(w.livestock) && w.livestock.length > 0) {
          for (const lvd of w.livestock) this.spawnLivestock(lvd);
        } else {
          this.spawnDefaultLivestock();
        }
        this.lootedTreasures = new Set(w.lootedTreasures);
        this.spawnTreasureChests();
        this.spawnSharks();
        this.syncRemotePlayers(msg.players);

        this.screen = 'playing';
        this.updateHeldItemVisual();
        this.updateSkyAndLights(0);
        this.pushToast(
          `Dołączono do pokoju ${msg.roomCode} (${msg.mode === 'pvp' ? 'PvP' : 'Co-op'})!`,
          'gold'
        );
        this.requestPointerLock();
        this.emitSnapshot();
        void this.refreshRooms();
        return;
      }
      case 'room:host': {
        this.hostPlayerId = msg.hostPlayerId;
        if (this.hostPlayerId === this.localPlayerId) {
          this.pushToast('Przejąłeś hostowanie świata pokoju!', 'gold');
        }
        return;
      }
      case 'world:merged': {
        this.applyWorldSnapshot(msg.world);
        this.pushToast(`${msg.senderName} połączył swój świat (${msg.addedCount} obiektów)!`, 'gold');
        this.emitSnapshot();
        return;
      }
      case 'world:mobs_sync': {
        if (this.isRoomHost()) return;
        this.applyRemoteMobSync(msg.mobs);
        return;
      }
      case 'mob:damage': {
        if (!this.isRoomHost()) return;
        this.handleRemoteMobDamage(msg.attackerId, msg.mobKind, msg.mobId, msg.damage);
        return;
      }
      case 'mob:died': {
        this.grantRemoteMobKillLoot(msg.mobKind, msg.species, Boolean(msg.isArmored));
        return;
      }
      case 'room:players': {
        this.syncRemotePlayers(msg.players);
        return;
      }
      case 'room:env': {
        if (msg.dayCount > this.dayCount) {
          this.achievements.stats.daysSurvived = Math.max(
            this.achievements.stats.daysSurvived,
            msg.dayCount
          );
          this.evaluateAchievements();
        }
        this.timeOfDay = msg.timeOfDay;
        this.dayCount = msg.dayCount;
        if (msg.weather !== this.weather) {
          this.weather = msg.weather;
        }
        return;
      }
      case 'world:upsert_build': {
        if (msg.build.door?.lockId && msg.build.door.lockId >= this.nextLockId) {
          this.nextLockId = msg.build.door.lockId + 1;
        }
        const existing = this.builds.get(msg.build.id);
        if (existing) {
          existing.data = msg.build;
          rebuildPieceVisual(existing, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
        } else {
          this.spawnBuildPiece(msg.build);
        }
        return;
      }
      case 'world:remove_build': {
        const v = this.builds.get(msg.id);
        if (v) {
          if (this.editingPieceId === msg.id) this.cancelEditMode();
          this.scene.remove(v.group);
          this.builds.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_chest': {
        const prev = this.chests.get(msg.chest.id);
        if (prev) {
          prev.data = msg.chest;
          if (this.activeChestId === msg.chest.id) this.emitSnapshot();
        } else {
          this.spawnChest(msg.chest);
        }
        return;
      }
      case 'world:remove_chest': {
        const cv = this.chests.get(msg.id);
        if (cv) {
          if (this.activeChestId === msg.id) this.closeChest();
          disposePropGroup(cv.group);
          this.scene.remove(cv.group);
          this.chests.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_lantern': {
        const prev = this.lanterns.get(msg.lantern.id);
        if (prev) {
          disposePropGroup(prev.group);
          this.scene.remove(prev.group);
          this.lanterns.delete(msg.lantern.id);
        }
        this.spawnLantern(msg.lantern);
        return;
      }
      case 'world:remove_lantern': {
        const lv = this.lanterns.get(msg.id);
        if (lv) {
          disposePropGroup(lv.group);
          this.scene.remove(lv.group);
          this.lanterns.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_station': {
        if (!this.stations.has(msg.station.id)) {
          this.spawnStation(msg.station);
        } else {
          this.stations.get(msg.station.id)!.data = msg.station;
        }
        return;
      }
      case 'world:remove_station': {
        const sv = this.stations.get(msg.id);
        if (sv) {
          disposePropGroup(sv.group);
          this.scene.remove(sv.group);
          this.stations.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_campfire': {
        const prev = this.campfires.get(msg.campfire.id);
        if (prev) {
          disposePropGroup(prev.group);
          this.scene.remove(prev.group);
          this.campfires.delete(msg.campfire.id);
        }
        this.spawnCampfire(msg.campfire);
        return;
      }
      case 'world:remove_campfire': {
        const cf = this.campfires.get(msg.id);
        if (cf) {
          disposePropGroup(cf.group);
          this.scene.remove(cf.group);
          this.campfires.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_prop': {
        const prev = this.survivalProps.get(msg.prop.id);
        if (prev) {
          disposePropGroup(prev.group);
          this.scene.remove(prev.group);
          this.survivalProps.delete(msg.prop.id);
        }
        this.spawnSurvivalProp(msg.prop);
        return;
      }
      case 'world:remove_prop': {
        const sp = this.survivalProps.get(msg.id);
        if (sp) {
          disposePropGroup(sp.group);
          this.scene.remove(sp.group);
          this.survivalProps.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_farm': {
        const prev = this.farms.get(msg.farm.id);
        if (prev) {
          prev.data = msg.farm;
          this.syncFarmStageVisibility(prev);
        } else {
          this.spawnFarmPlot(msg.farm);
        }
        return;
      }
      case 'world:remove_farm': {
        const fv = this.farms.get(msg.id);
        if (fv) {
          disposePropGroup(fv.group);
          this.scene.remove(fv.group);
          this.farms.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_boat': {
        const prev = this.boats.get(msg.boat.id);
        if (prev) {
          const isDriver = this.activeBoatId === msg.boat.id && this.boatSeatIndex === 0;
          const cannonKeyBefore = JSON.stringify(prev.data.cannons ?? []);
          const cannonKeyAfter = JSON.stringify(msg.boat.cannons ?? []);
          const deckKeyBefore = JSON.stringify(prev.data.deckBuilds ?? []);
          const deckKeyAfter = JSON.stringify(msg.boat.deckBuilds ?? []);
          const teamChanged = prev.data.team !== msg.boat.team;
          if (!isDriver) {
            prev.data = msg.boat;
            const waveY = getWaterSurfaceY(msg.boat.x, msg.boat.z, this.elapsedSeconds);
            prev.group.position.set(msg.boat.x, waveY, msg.boat.z);
            prev.group.rotation.y = msg.boat.rotY;
          } else {
            // Driver preserves own smoothed position/rotation, accepts cannon/HP/team/deck updates
            prev.data.cannons = msg.boat.cannons;
            prev.data.deckBuilds = msg.boat.deckBuilds;
            prev.data.hp = msg.boat.hp;
            prev.data.maxHp = msg.boat.maxHp;
            prev.data.team = msg.boat.team;
          }
          if (cannonKeyBefore !== cannonKeyAfter || teamChanged) {
            syncBoatCannons(prev, prev.data.cannons);
          }
          if (deckKeyBefore !== deckKeyAfter) {
            syncBoatDeckBuilds(prev, prev.data.deckBuilds, this.buildMats);
          }
        } else {
          this.spawnBoat(msg.boat);
        }
        return;
      }
      case 'world:remove_boat': {
        const bv = this.boats.get(msg.id);
        if (bv) {
          if (this.activeBoatId === msg.id) {
            this.disembarkBoat();
            this.pushToast('Twój statek zniknął spod pokładu!', 'warn');
          }
          disposePropGroup(bv.group);
          this.scene.remove(bv.group);
          this.boats.delete(msg.id);
        }
        return;
      }
      case 'world:upsert_horse': {
        const prev = this.horses.get(msg.horse.id);
        if (prev) {
          if (this.activeHorseId !== msg.horse.id) {
            prev.data = msg.horse;
            prev.saddleGroup.visible = msg.horse.tamed;
          }
        } else {
          this.spawnHorse(msg.horse);
        }
        return;
      }
      case 'world:upsert_livestock': {
        const prev = this.livestock.get(msg.livestock.id);
        if (prev) {
          prev.data = msg.livestock;
          prev.bodyPivot.scale.setScalar(msg.livestock.isBaby ? 0.58 : 1);
          if (prev.woolGroup) prev.woolGroup.visible = msg.livestock.produceTimer <= 0;
        } else {
          this.spawnLivestock(msg.livestock);
        }
        return;
      }
      case 'world:remove_livestock': {
        const lv = this.livestock.get(msg.id);
        if (lv) {
          disposePropGroup(lv.group);
          this.scene.remove(lv.group);
          this.livestock.delete(msg.id);
        }
        return;
      }
      case 'world:treasure_looted': {
        this.lootedTreasures.add(msg.treasureId);
        const tc = this.treasureChests.get(msg.treasureId);
        if (tc) {
          disposePropGroup(tc.group);
          this.scene.remove(tc.group);
          this.treasureChests.delete(msg.treasureId);
        }
        return;
      }
      case 'world:tree_state': {
        const t = this.trees[msg.tree.id];
        if (t) {
          t.state = msg.tree.state;
          t.woodLeft = msg.tree.woodLeft;
          t.stumpLeft = msg.tree.stumpLeft;
          t.root.visible = t.state !== 'removed';
          t.stumpGroup.visible = t.state !== 'removed';
          t.upperGroup.visible = t.state === 'full';
        }
        return;
      }
      case 'world:ore_state': {
        const o = this.ores[msg.ore.id];
        if (o) {
          const maxAmt = getOreMaxAmount(o.type);
          o.remaining = Math.min(maxAmt, msg.ore.remaining);
          o.mesh.visible = o.remaining > 0;
          if (o.remaining > 0) o.mesh.scale.setScalar(0.5 + 0.5 * (o.remaining / maxAmt));
        }
        return;
      }
      case 'cannon:fired': {
        this.spawnRemoteCannonball(msg);
        return;
      }
      case 'boat:hit': {
        const bv = this.boats.get(msg.boatId);
        if (bv) {
          bv.data.hp = msg.hp;
          bv.data.maxHp = msg.maxHp;
          sound.playCannonImpact(false);
          this.spawnParticles(bv.group.position.clone().add(new THREE.Vector3(0, 0.7, 0)), '#c98842', 12);
          if (msg.destroyed && this.activeBoatId === msg.boatId) {
            this.disembarkBoat();
            this.pushToast(
              `Twój okręt został zatopiony${msg.attackerName ? ` przez ${msg.attackerName}` : ''}!`,
              'warn'
            );
          }
          this.emitSnapshot();
        }
        return;
      }
      case 'pvp:damaged': {
        const attacker = this.remotePlayers.get(msg.attackerId);
        this.lastAttackerId = msg.attackerId;
        this.lastAttackerName = msg.attackerName;
        this.lastAttackerWeapon = msg.weaponLabel;
        this.lastAttackedAt = performance.now();
        this.applyPlayerDamage(msg.damage, `${msg.attackerName}: ${msg.weaponLabel}`, {
          sourcePos: attacker?.group.position ?? this.playerPos,
          blood: true,
          knockback: msg.knockback ?? 5.5,
          woundInflict: msg.woundInflict,
          respawnToast: `${msg.attackerName} pokonał Cię w walce PvP!`,
        });
        return;
      }
      case 'pvp:killfeed': {
        const sysMsg: ChatMessage = {
          id: `kf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          senderId: 'system',
          senderName: 'Bitwa',
          text: `☠ ${msg.killerName} pokonał ${msg.victimName} (${msg.weaponLabel})`,
          system: true,
          timestamp: Date.now(),
        };
        this.chatMessages = [...this.chatMessages.slice(-39), sysMsg];
        this.pushToast(`☠ ${msg.killerName} → ${msg.victimName} (${msg.weaponLabel})`, 'warn');
        this.emitSnapshot();
        return;
      }
      case 'coop:healed': {
        const maxHp = this.getMaxHp();
        this.hp = Math.min(maxHp, this.hp + msg.healHp);
        this.woundLevel = Math.max(0, this.woundLevel - msg.healWound);
        this.bleedSeverity = Math.max(0, this.bleedSeverity - Math.max(25, msg.healWound));
        if (this.woundLevel > 0) this.woundStabilized = true;
        sound.playEat();
        this.spawnParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)), '#72d97e', 12);
        this.pushToast(`${msg.healerName} opatrzył Twoje rany (${msg.itemLabel})!`, 'gain');
        this.emitSnapshot();
        return;
      }
      case 'coop:pinged': {
        this.spawnCoopPing(msg.senderId, msg.senderName, msg.x, msg.y, msg.z, msg.label, msg.team);
        return;
      }
      case 'chat:message': {
        this.chatMessages = [...this.chatMessages.slice(-39), msg.message];
        this.emitSnapshot();
        return;
      }
    }
  }

  public setTeam(team: PvpTeam): void {
    this.localTeam = this.roomMode === 'pvp' || !this.isMultiplayer ? team : 'none';
    if (this.isMultiplayer) {
      this.sendNet({ type: 'player:set_team', team: this.localTeam });
    }
    if (this.activeBoatId) {
      const bv = this.boats.get(this.activeBoatId);
      if (bv && this.boatSeatIndex === 0) {
        bv.data.team = this.localTeam;
        syncBoatCannons(bv, bv.data.cannons);
        this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
      }
    }
    this.pushToast(`Drużyna: ${getPvpTeamLabel(this.localTeam)}`, 'gold');
    this.emitSnapshot();
  }

  private isFriendlyRemotePlayer(rp: RemotePlayerVisual): boolean {
    if (this.roomMode !== 'pvp') return true;
    return this.localTeam !== 'none' && rp.state.team === this.localTeam;
  }

  private syncRemotePlayers(players: RemotePlayerState[]): void {
    const seen = new Set<string>();
    for (const p of players) {
      if (p.id === this.localPlayerId) {
        this.localKills = p.kills ?? this.localKills;
        this.localDeaths = p.deaths ?? this.localDeaths;
        continue;
      }
      seen.add(p.id);
      let vis = this.remotePlayers.get(p.id);
      if (!vis) {
        vis = createRemotePlayerVisual(p, this.roomMode === 'pvp');
        this.scene.add(vis.group);
        this.remotePlayers.set(p.id, vis);
      } else {
        vis.state = p;
      }
    }
    for (const [id, vis] of Array.from(this.remotePlayers.entries())) {
      if (!seen.has(id)) {
        disposePropGroup(vis.group);
        this.scene.remove(vis.group);
        this.remotePlayers.delete(id);
      }
    }
  }

  private attackRemotePlayer(
    rp: RemotePlayerVisual,
    point: THREE.Vector3,
    dmg: number,
    isCrit = false,
    weaponLabelOverride?: string,
    knockback?: number,
    woundInflict?: number
  ): void {
    if (this.roomMode !== 'pvp') {
      this.pushToast(`Tryb Co-op — nie atakujesz gracza ${rp.state.name}`, 'neutral');
      return;
    }
    if (this.isFriendlyRemotePlayer(rp)) {
      this.pushToast(`${rp.state.name} jest w Twojej drużynie!`, 'neutral');
      return;
    }
    const held = this.slots[this.selectedHotbar];
    const weaponLabel =
      weaponLabelOverride ?? (held ? ITEMS[held.itemId].name : 'Walka wręcz');
    sound.playSwordSwing();
    this.spawnParticles(point, '#c72626', 8);
    this.sendNet({
      type: 'pvp:attack',
      targetPlayerId: rp.id,
      damage: dmg,
      weaponLabel,
      isCrit,
      knockback,
      woundInflict,
    });
    this.pushToast(
      isCrit
        ? `Krytyk PvP w ${rp.state.name} (${dmg} obr.)!`
        : `Trafienie PvP: ${rp.state.name} (${dmg} obr.)`,
      isCrit ? 'gold' : 'neutral'
    );
  }

  // ==================== HORSES & HORSEBACK RIDING ====================

  private spawnDefaultHorses(): void {
    const defaults: HorseData[] = [
      { id: 'horse_1', coat: 'chestnut', x: -34, z: 36, rotY: 0.4, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_2', coat: 'bay', x: 38, z: 18, rotY: 2.1, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_3', coat: 'white', x: -58, z: -6, rotY: 1.2, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_4', coat: 'black', x: 8, z: -56, rotY: -0.9, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_5', coat: 'chestnut', x: -528, z: 280, rotY: 0.8, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_6', coat: 'white', x: -460, z: 410, rotY: -1.7, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_7', coat: 'black', x: 494, z: 418, rotY: 1.4, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_8', coat: 'bay', x: -460, z: -386, rotY: -0.5, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_9', coat: 'black', x: 36, z: 610, rotY: 0.3, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_10', coat: 'white', x: -776, z: -84, rotY: -1.1, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
      { id: 'horse_11', coat: 'chestnut', x: 792, z: 96, rotY: 1.8, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    ];
    for (const hd of defaults) {
      this.spawnHorse(hd);
    }
  }

  private spawnHorse(data: HorseData): HorseVisual {
    const groundY = this.getGroundHeight(data.x, data.z);
    const hv = createHorseVisual(data, Math.max(WATER_LEVEL + 0.2, groundY));
    this.scene.add(hv.group);
    this.horses.set(data.id, hv);
    return hv;
  }

  private mountHorse(horseId: string): void {
    const hv = this.horses.get(horseId);
    if (!hv) return;
    if (hv.data.riderId && hv.data.riderId !== this.localPlayerId) {
      this.pushToast('Ten koń ma już innego jeźdźca!', 'warn');
      return;
    }
    this.cancelEditMode();
    this.cancelFishing();
    this.buildMode = false;
    this.ghostVisual.group.visible = false;
    this.hidePropGhost();

    const wasWild = !hv.data.tamed;
    if (wasWild) {
      hv.data.tamed = true;
      hv.data.ownerId = this.localPlayerId;
      hv.saddleGroup.visible = true;
    }
    hv.data.riderId = this.localPlayerId;
    this.activeHorseId = horseId;
    this.horseSpeed = 0;
    this.whistledHorseId = null;
    this.playerVel.set(0, 0, 0);
    this.onGround = true;
    this.playerPos.set(hv.data.x, hv.group.position.y, hv.data.z);

    this.recordStat('horsesRidden', 1);
    sound.playHorseMount();
    this.sendNet({ type: 'world:upsert_horse', horse: hv.data });
    this.pushToast(
      wasWild
        ? 'Oswojono i dosiadłeś konia! [WASD] jedź · [Shift] galop · [.] gwizd'
        : 'Dosiadłeś konia! [Shift] galop · [Spacja] skok · [E] zsiądź',
      wasWild ? 'gold' : 'gain'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private dismountHorse(): void {
    if (!this.activeHorseId) return;
    const hv = this.horses.get(this.activeHorseId);
    this.activeHorseId = null;
    this.horseSpeed = 0;
    if (hv) {
      hv.data.riderId = null;
      const sx = hv.data.x + Math.cos(hv.data.rotY) * 1.15;
      const sz = hv.data.z - Math.sin(hv.data.rotY) * 1.15;
      const sy = this.getGroundHeight(sx, sz);
      this.playerPos.set(sx, sy + 0.05, sz);
      this.playerVel.set(0, 0, 0);
      this.sendNet({ type: 'world:upsert_horse', horse: hv.data });
    }
    sound.playHorseMount();
    this.pushToast('Zszedłeś z konia', 'neutral');
    this.emitSnapshot();
  }

  private whistleNearestHorse(): void {
    if (this.activeBoatId !== null || this.activeHorseId !== null) return;
    let best: HorseVisual | null = null;
    let bestDist = 70;
    for (const hv of this.horses.values()) {
      if (!hv.data.tamed || hv.data.riderId) continue;
      if (hv.data.ownerId && hv.data.ownerId !== this.localPlayerId) continue;
      const d = Math.hypot(hv.data.x - this.playerPos.x, hv.data.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = hv;
      }
    }
    if (!best) {
      this.pushToast('Brak oswojonego konia w zasięgu gwizdu (70m)', 'neutral');
      return;
    }
    this.whistledHorseId = best.data.id;
    this.whistleTimer = 10;
    sound.playHorseMount();
    this.pushToast(`Zawołano konia (${Math.round(bestDist)}m)!`, 'gain');
  }

  private updateHorses(dt: number, elapsed: number): void {
    for (const hv of this.horses.values()) {
      if (hv.data.id === this.activeHorseId) continue;

      if (hv.data.riderId) {
        const rider = this.remotePlayers.get(hv.data.riderId);
        if (rider) {
          hv.data.x = THREE.MathUtils.damp(hv.data.x, rider.group.position.x, 12, dt);
          hv.data.z = THREE.MathUtils.damp(hv.data.z, rider.group.position.z, 12, dt);
          hv.data.rotY = rider.group.rotation.y;
          const ry = Math.max(WATER_LEVEL + 0.05, this.getGroundHeight(hv.data.x, hv.data.z));
          hv.group.position.set(hv.data.x, ry, hv.data.z);
          hv.group.rotation.y = hv.data.rotY;
          hv.walkPhase += dt * 11;
          for (let i = 0; i < hv.legPivots.length; i++) {
            const sign = i % 2 === 0 ? 1 : -1;
            hv.legPivots[i].rotation.x = Math.sin(hv.walkPhase) * 0.55 * sign;
          }
          hv.tailPivot.rotation.x = 0.28 + Math.sin(elapsed * 5.2) * 0.14;
          continue;
        }
      }

      if (this.isMultiplayer && !this.isRoomHost() && this.whistledHorseId !== hv.data.id) {
        const gy = Math.max(WATER_LEVEL + 0.05, this.getGroundHeight(hv.data.x, hv.data.z));
        hv.group.position.x = THREE.MathUtils.damp(hv.group.position.x, hv.data.x, 8, dt);
        hv.group.position.z = THREE.MathUtils.damp(hv.group.position.z, hv.data.z, 8, dt);
        hv.group.position.y = gy;
        hv.group.rotation.y = hv.data.rotY;
        continue;
      }

      let dirX = 0;
      let dirZ = 0;
      let speed = 0;

      if (this.whistledHorseId === hv.data.id && this.whistleTimer > 0) {
        this.whistleTimer -= dt;
        const dx = this.playerPos.x - hv.data.x;
        const dz = this.playerPos.z - hv.data.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 3.3) {
          this.whistledHorseId = null;
          this.whistleTimer = 0;
        } else {
          dirX = dx / dist;
          dirZ = dz / dist;
          speed = 9.2;
        }
      } else {
        hv.wanderTimer -= dt;
        if (hv.wanderTimer <= 0) {
          hv.wanderTimer = 3.0 + Math.random() * 5.5;
          hv.wanderAngle += (Math.random() - 0.5) * 2.1;
        }
        dirX = Math.sin(hv.wanderAngle);
        dirZ = Math.cos(hv.wanderAngle);
        speed = hv.wanderTimer > 2.2 ? 1.45 : 0;
      }

      if (speed > 0.05) {
        const cx = hv.data.x + dirX * speed * dt;
        const cz = hv.data.z + dirZ * speed * dt;
        const cy = this.getGroundHeight(cx, cz);
        if (
          cy >= WATER_LEVEL + 0.2 &&
          cy <= 28 &&
          Math.abs(cx) < WORLD_HALF_EXTENT - 4 &&
          Math.abs(cz) < WORLD_HALF_EXTENT - 4
        ) {
          _v3.set(cx, cy, cz);
          resolveWallCollisions(this.builds.values(), _v3, 0.72, 1.8);
          hv.data.x = _v3.x;
          hv.data.z = _v3.z;
          hv.group.position.set(_v3.x, this.getGroundHeight(_v3.x, _v3.z), _v3.z);
          hv.data.rotY = Math.atan2(dirX, dirZ);
          hv.group.rotation.y = hv.data.rotY;
        } else {
          hv.wanderAngle += Math.PI * 0.78;
        }
        hv.walkPhase += dt * speed * 2.4;
        for (let i = 0; i < hv.legPivots.length; i++) {
          const sign = i % 2 === 0 ? 1 : -1;
          hv.legPivots[i].rotation.x = Math.sin(hv.walkPhase) * 0.45 * sign;
        }
      } else {
        for (const lp of hv.legPivots) {
          lp.rotation.x = THREE.MathUtils.damp(lp.rotation.x, 0, 8, dt);
        }
      }
      hv.headPivot.rotation.x = 0.08 + Math.sin(elapsed * 1.4 + hv.data.x) * 0.06;
      hv.tailPivot.rotation.x = 0.25 + Math.sin(elapsed * 3.1 + hv.data.z) * 0.1;
    }
  }

  public requestPointerLock(): void {
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // ignore inside restricted frames
    }
  }

  private exitPointerLock(): void {
    try {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
    } catch {
      // ignore
    }
  }

  // ==================== INPUT HANDLERS ====================

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private handlePointerLockChange(): void {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (!this.pointerLocked && this.screen === 'playing') {
      this.keys.clear();
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
      this.isBlocking = false;
      this.isSpyglassZoom = false;
      this.isCrouching = false;
      this.isDoubleShiftSprinting = false;
    }
    this.emitSnapshot();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
      if (e.code === 'Escape' && this.chatOpen) {
        this.setChatOpen(false);
      }
      return;
    }

    if (e.repeat) return;
    const code = e.code;

    if (code === 'Enter' && this.isMultiplayer && this.screen === 'playing') {
      e.preventDefault();
      this.setChatOpen(!this.chatOpen);
      return;
    }

    if (this.chatOpen) {
      if (code === 'Escape') {
        this.setChatOpen(false);
      }
      return;
    }
    if (this.screen === 'playing' && (code === 'ShiftLeft' || code === 'ShiftRight')) {
      const now = performance.now();
      if (now - this.lastShiftTapTime <= 340) {
        this.isDoubleShiftSprinting = true;
        this.isCrouching = false;
      } else {
        this.isCrouching = true;
        this.isDoubleShiftSprinting = false;
      }
      this.lastShiftTapTime = now;
      this.emitSnapshot();
    }

    if (this.screen === 'dead') return;

    if (code === 'Tab' || code === 'KeyI') {
      if (this.screen === 'playing' || this.screen === 'inventory') {
        e.preventDefault();
        this.toggleInventory();
      }
      return;
    }

    if (code === 'Escape') {
      if (this.editingPieceId) {
        this.cancelEditMode();
        this.emitSnapshot();
        return;
      }
      if (this.screen === 'chest') {
        this.closeChest();
      } else if (this.screen === 'station') {
        this.closeStation();
      } else if (this.screen === 'inventory') {
        this.toggleInventory();
      } else if (this.screen === 'playing') {
        this.pauseGame();
      } else if (this.screen === 'paused') {
        this.resumeGame();
      }
      return;
    }

    if (this.screen !== 'playing') return;

    this.keys.add(code);

    if (code === 'Space') {
      if (this.activeBoatId !== null) {
        e.preventDefault();
        this.fireShipCannons();
        return;
      }
      const now = performance.now();
      const isDoubleTap = now - this.lastSpaceDownAt < 280;
      this.lastSpaceDownAt = now;
      const waterY = getWaterSurfaceY(this.playerPos.x, this.playerPos.z, this.elapsedSeconds);
      const inWater = this.playerPos.y < waterY - 0.55;

      if (this.isCreative && this.activeBoatId === null && this.activeHorseId === null && !inWater) {
        if (isDoubleTap) {
          this.isFlying = !this.isFlying;
          if (this.isFlying) {
            this.isGliding = false;
            this.gliderCanopyGroup.visible = false;
          }
          this.playerVel.y = 0;
          this.pushToast(
            this.isFlying ? 'Lot kreatywny włączony (Spacja góra · Ctrl dół)' : 'Lot wyłączony',
            'gold'
          );
          this.emitSnapshot();
          return;
        }
      }

      if (
        !this.isFlying &&
        !this.onGround &&
        !inWater &&
        this.activeBoatId === null &&
        this.activeHorseId === null
      ) {
        const supportY = Math.max(
          this.getGroundHeight(this.playerPos.x, this.playerPos.z),
          sampleBuildSupportHeight(this.builds.values(), this.playerPos.x, this.playerPos.z, this.playerPos.y)
        );
        const hasGlider = this.isCreative || countItem(this.slots, 'paraglider') > 0;
        if (hasGlider && (this.isGliding || this.playerPos.y > supportY + 1.15)) {
          this.isGliding = !this.isGliding;
          this.gliderCanopyGroup.visible = this.isGliding;
          if (this.isGliding) {
            sound.playParagliderOpen();
            this.playerVel.y = Math.max(this.playerVel.y, -1.6);
          }
          this.emitSnapshot();
        }
      }
    }

    // Hotbar 1-8
    if (code.startsWith('Digit')) {
      const n = Number(code.slice(5));
      if (n >= 1 && n <= HOTBAR_SIZE) {
        this.selectHotbar(n - 1);
      }
      return;
    }

    if (code === 'KeyH') {
      this.toggleHints();
      return;
    }

    // Ship camera & crew seat swaps take priority over build-piece hotkeys while sailing
    if (this.activeBoatId !== null && code === 'KeyC') {
      this.toggleBoatCamera();
      return;
    }
    if (this.activeBoatId !== null && code === 'KeyV') {
      this.swapBoatSeat();
      return;
    }

    // Fortnite Building controls
    if (code === 'KeyQ') {
      this.cancelEditMode();
      this.cancelFishing();
      this.isBlocking = false;
      this.isSpyglassZoom = false;
      this.buildMode = !this.buildMode;
      this.buildLevelOffset = 0;
      this.ghostVisual.group.visible = this.buildMode && this.buildTab === 'structures';
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    if (
      code === 'KeyZ' ||
      code === 'KeyN' ||
      code === 'KeyM' ||
      code === 'KeyJ' ||
      code === 'KeyK' ||
      code === 'KeyL' ||
      code === 'KeyO' ||
      code === 'KeyP' ||
      code === 'Comma' ||
      code === 'Semicolon' ||
      code === 'Quote' ||
      code === 'Slash' ||
      code === 'Minus' ||
      code === 'Equal' ||
      code === 'Backslash' ||
      code === 'KeyX' ||
      code === 'KeyC' ||
      code === 'Backquote' ||
      code === 'KeyV'
    ) {
      const map: Record<string, BuildPieceType> = {
        KeyZ: 'wall',
        KeyN: 'window_wall',
        KeyM: 'door_wall',
        KeyJ: 'fence',
        KeyK: 'grate',
        KeyL: 'half_wall',
        KeyO: 'arch',
        KeyP: 'pillar',
        Comma: 'gable',
        Semicolon: 'gate',
        Quote: 'dock',
        Slash: 'trapdoor',
        Minus: 'balcony',
        Equal: 'palisade',
        Backslash: 'ladder',
        KeyX: 'floor',
        KeyC: 'ramp',
        Backquote: 'stairs',
        KeyV: 'roof',
      };
      this.setBuildPiece(map[code]);
      return;
    }

    if (code === 'KeyT') {
      if (this.buildMode) {
        if (this.buildTab === 'structures') {
          const order: BuildMaterial[] = ['wood', 'stone', 'metal'];
          const next = (order.indexOf(this.buildMaterial) + 1) % order.length;
          this.setBuildMaterial(order[next]);
        } else {
          this.setBuildTab('structures');
        }
      } else if (!this.editingPieceId) {
        this.sendCoopPing();
      }
      return;
    }

    if (code === 'BracketRight' || code === 'ArrowUp') {
      if (this.buildMode && (this.buildTab === 'structures' || this.buildTab === 'prefabs')) {
        this.buildLevelOffset = Math.min(3, this.buildLevelOffset + 1);
        sound.playEditTick();
        this.emitSnapshot();
      }
      return;
    }
    if (code === 'BracketLeft' || code === 'ArrowDown') {
      if (this.buildMode && (this.buildTab === 'structures' || this.buildTab === 'prefabs')) {
        this.buildLevelOffset = Math.max(-1, this.buildLevelOffset - 1);
        sound.playEditTick();
        this.emitSnapshot();
      }
      return;
    }

    if (code === 'KeyU') {
      const buildGroups = Array.from(this.builds.values()).map((b) => b.group);
      const aimHit = this.raycastCenter(8.5, buildGroups);
      if (aimHit && !this.editingPieceId) {
        this.tryChangeAimedBuildMaterial();
      } else {
        this.toggleInventory('upgrades');
      }
      return;
    }

    if (
      code === 'KeyY' &&
      this.buildMode &&
      this.buildTab === 'structures' &&
      hasPieceVariants(this.buildPiece)
    ) {
      this.setBuildPieceVariant(((this.buildPieceVariant + 1) % 3) as PieceVariant);
      return;
    }

    if (code === 'KeyR') {
      if (this.buildMode && (this.buildTab === 'structures' || this.buildTab === 'prefabs')) {
        this.buildRotation = (this.buildRotation + 1) % 4;
        this.prefabGhostKey = '';
        sound.playEditTick();
        this.emitSnapshot();
        return;
      }
      const held = this.slots[this.selectedHotbar];
      if (
        (this.buildMode && (this.buildTab === 'other' || this.buildTab === 'decor')) ||
        (!this.buildMode && held && isPlaceableItemId(held.itemId))
      ) {
        this.propRotOffset = (this.propRotOffset + Math.PI / 4) % (Math.PI * 2);
        sound.playEditTick();
        return;
      }
      if (this.activeBoatId !== null) {
        this.tryRepairBoat(this.activeBoatId);
        return;
      }
      const boatHit = this.raycastCenter(
        7.5,
        Array.from(this.boats.values()).map((b) => b.group)
      );
      if (boatHit && boatHit.object.userData.kind === 'boat') {
        this.tryRepairBoat(boatHit.object.userData.boatId as string);
        return;
      }
    }

    if (code === 'KeyG') {
      if (this.editingPieceId) {
        this.confirmEditMode();
      } else {
        const boatAndBuildRoots: THREE.Object3D[] = [
          ...Array.from(this.boats.values()).map((b) => b.group),
          ...Array.from(this.builds.values()).map((b) => b.group),
        ];
        const hit = this.raycastCenter(8.5, boatAndBuildRoots);
        if (hit && hit.object.userData.kind === 'boat') {
          this.tryUpgradeBoat(hit.object.userData.boatId as string);
        } else {
          this.tryStartEditMode();
        }
      }
      return;
    }

    if (code === 'KeyB') {
      this.tryDemolishAimedBuild();
      return;
    }

    if (code === 'KeyE') {
      if (this.activeHorseId !== null) {
        this.dismountHorse();
        return;
      }
      if (this.activeBoatId !== null) {
        this.disembarkBoat();
        return;
      }
      this.handleInteractKey();
      return;
    }

    if (code === 'Period') {
      this.whistleNearestHorse();
      return;
    }

    if (code === 'KeyF') {
      this.handleLockOrGlassKey();
      return;
    }

    if (code === 'ControlLeft') {
      if (this.isFlying || this.isGliding) return;
      const waterY = getWaterSurfaceY(this.playerPos.x, this.playerPos.z, this.elapsedSeconds);
      const onLand =
        this.activeBoatId === null && this.playerPos.y >= waterY - 0.55;
      if (onLand && !this.buildMode && !this.editingPieceId) {
        const dodgeCost = Math.max(10, Math.round(22 * this.getUpgradeBonuses().staminaCostMult));
        if (this.dodgeCooldown <= 0 && this.stamina >= dodgeCost) {
          const fwd = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
          const rgt = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
          const sinY = Math.sin(this.yaw);
          const cosY = Math.cos(this.yaw);
          let dx = fwd !== 0 || rgt !== 0 ? -sinY * fwd + cosY * rgt : -sinY;
          let dz = fwd !== 0 || rgt !== 0 ? -cosY * fwd - sinY * rgt : -cosY;
          const dLen = Math.hypot(dx, dz);
          if (dLen > 0.001) {
            dx /= dLen;
            dz /= dLen;
            this.dodgeDirX = dx;
            this.dodgeDirZ = dz;
            this.dodgeTimer = 0.16;
            this.dodgeIframes = 0.38;
            this.dodgeCooldown = 0.9;
            this.stamina = Math.max(0, this.stamina - dodgeCost);
            sound.playDodge();
            this.emitSnapshot();
          }
        }
      }
      return;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
    if (
      (e.code === 'ShiftLeft' || e.code === 'ShiftRight') &&
      !this.keys.has('ShiftLeft') &&
      !this.keys.has('ShiftRight')
    ) {
      if (this.isCrouching || this.isDoubleShiftSprinting) {
        this.isCrouching = false;
        this.isDoubleShiftSprinting = false;
        this.emitSnapshot();
      }
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.screen !== 'playing' || !this.pointerLocked) return;
    const sens = 0.0021;
    this.yaw -= e.movementX * sens;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch - e.movementY * sens,
      -Math.PI * 0.48,
      Math.PI * 0.48
    );
  }

  private handleMouseDown(e: MouseEvent): void {
    if (this.screen !== 'playing') return;
    // Ignore clicks on DOM buttons
    if (e.target !== this.renderer.domElement) return;

    if (!this.pointerLocked) {
      this.requestPointerLock();
      return;
    }

    if (e.button === 0) {
      this.mouseDownLeft = true;
      if (this.editingPieceId) {
        this.toggleAimedEditTile();
        return;
      }
      if (this.buildMode) {
        if (this.buildTab === 'other') {
          this.tryPlaceOtherFromBuildBar();
        } else if (this.buildTab === 'prefabs') {
          this.tryPlacePrefab();
        } else if (this.buildTab === 'decor') {
          this.tryPlaceDecor();
        } else {
          this.tryPlaceBuild();
        }
        return;
      }
      this.performPrimaryAction(true);
    } else if (e.button === 1) {
      e.preventDefault();
      if (!this.buildMode && !this.editingPieceId) {
        this.sendCoopPing();
      }
      return;
    } else if (e.button === 2) {
      this.mouseDownRight = true;
      if (this.editingPieceId) {
        this.resetDraftEditMask();
        return;
      }
      if (this.buildMode) {
        if (this.buildTab === 'other' || this.buildTab === 'decor') {
          this.propRotOffset = (this.propRotOffset + Math.PI / 4) % (Math.PI * 2);
          sound.playEditTick();
          return;
        }
        if (this.buildTab === 'prefabs') {
          this.buildRotation = (this.buildRotation + 1) % 4;
          this.prefabGhostKey = '';
          sound.playEditTick();
          this.emitSnapshot();
          return;
        }
        const order: BuildMaterial[] = ['wood', 'stone', 'metal'];
        const next = (order.indexOf(this.buildMaterial) + 1) % order.length;
        this.buildMaterial = order[next];
        sound.playEditTick();
        this.pushToast(`Materiał: ${MATERIAL_LABELS[this.buildMaterial]}`, 'neutral');
        this.emitSnapshot();
        return;
      }
      const held = this.slots[this.selectedHotbar];
      if (held?.itemId === 'spyglass') {
        this.isSpyglassZoom = true;
        this.emitSnapshot();
        return;
      }
      if (
        held &&
        ITEMS[held.itemId].category === 'weapon' &&
        held.itemId !== 'bow' &&
        held.itemId !== 'pirate_pistol' &&
        !['bow', 'crossbow', 'pistol', 'war_machine'].includes(ITEMS[held.itemId].weaponKind ?? '')
      ) {
        this.isBlocking = true;
        this.blockStartElapsed = this.elapsedSeconds;
        this.emitSnapshot();
        return;
      }
      // Right-click consumes held food, drink, or bandage
      if (
        held &&
        (ITEMS[held.itemId].hungerRestore ||
          ITEMS[held.itemId].thirstRestore ||
          ITEMS[held.itemId].healthRestore ||
          held.itemId === 'water_flask')
      ) {
        this.eatFromSlot(this.selectedHotbar);
      }
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (e.button === 0) this.mouseDownLeft = false;
    if (e.button === 2) {
      this.mouseDownRight = false;
      if (this.isBlocking || this.isSpyglassZoom) {
        this.isBlocking = false;
        this.isSpyglassZoom = false;
        this.emitSnapshot();
      }
    }
  }

  private handleWheel(e: WheelEvent): void {
    if (this.screen !== 'playing') return;
    if (this.buildMode) {
      const dir = e.deltaY > 0 ? 1 : -1;
      if (this.buildTab === 'other') {
        const order: PlaceableBuildId[] = [
          'workbench',
          'furnace',
          'anvil',
          'tailor',
          'smokehouse',
          'boatyard',
          'boat',
          'boat_sloop',
          'boat_galleon',
          'campfire',
          'standing_torch',
          'lantern',
          'ward_brazier',
          'hunter_totem',
          'fish_trap',
          'drying_rack',
          'bed',
          'rain_barrel',
          'beehive',
          'spike_trap',
          'bear_trap',
          'chest',
          'chest_copper',
          'chest_iron',
        ];
        const idx = (order.indexOf(this.buildOtherItem) + dir + order.length) % order.length;
        this.buildOtherItem = order[idx];
        this.emitSnapshot();
        return;
      }
      if (this.buildTab === 'prefabs') {
        const curIdx = BUILDING_PREFABS.findIndex((p) => p.id === this.selectedPrefabId);
        const nextIdx = (curIdx + dir + BUILDING_PREFABS.length) % BUILDING_PREFABS.length;
        this.selectedPrefabId = BUILDING_PREFABS[nextIdx].id;
        this.prefabGhostKey = '';
        this.emitSnapshot();
        return;
      }
      if (this.buildTab === 'decor') {
        const curIdx = DECOR_CATALOG_150.findIndex((d) => d.id === this.selectedDecorId);
        const nextIdx = (curIdx + dir + DECOR_CATALOG_150.length) % DECOR_CATALOG_150.length;
        this.selectedDecorId = DECOR_CATALOG_150[nextIdx].id;
        this.decorGhostKey = '';
        this.emitSnapshot();
        return;
      }
      const order: BuildPieceType[] = [
        'wall',
        'window_wall',
        'door_wall',
        'fence',
        'grate',
        'half_wall',
        'arch',
        'pillar',
        'gable',
        'gate',
        'dock',
        'trapdoor',
        'balcony',
        'palisade',
        'ladder',
        'floor',
        'ramp',
        'stairs',
        'roof',
      ];
      const idx = (order.indexOf(this.buildPiece) + dir + order.length) % order.length;
      this.buildPiece = order[idx];
      this.emitSnapshot();
      return;
    }
    const dir = e.deltaY > 0 ? 1 : -1;
    const next = (this.selectedHotbar + dir + HOTBAR_SIZE) % HOTBAR_SIZE;
    this.selectHotbar(next);
  }

  // ==================== RAYCASTING & INTERACTIONS ====================

  private raycastCenter(maxDist: number, objects: THREE.Object3D[]): THREE.Intersection | null {
    this.raycaster.setFromCamera({ x: 0, y: 0 } as THREE.Vector2, this.camera);
    this.raycaster.near = 0.05;
    this.raycaster.far = maxDist;
    const hits = this.raycaster.intersectObjects(objects, true);
    if (hits.length === 0) return null;
    const primary = hits.find(
      (h) => h.object.userData.kind !== 'grass' && h.object.userData.kind !== 'pebble'
    );
    return primary ?? hits[0];
  }

  private getInteractableTargets(excludeGrass = false): THREE.Object3D[] {
    const list: THREE.Object3D[] = excludeGrass
      ? [this.pebbleMesh, ...this.rockMeshes]
      : [this.grassMesh, this.pebbleMesh, ...this.rockMeshes];
    for (const o of this.ores) {
      if (o.remaining > 0) list.push(o.mesh);
    }
    if (this.kraken?.alive) list.push(this.kraken.root);
    if (this.monstrum?.alive) list.push(this.monstrum.root);
    if (this.dragon?.alive) list.push(this.dragon.root);
    if (this.floatingIsland) list.push(this.floatingIsland.root);
    for (const t of this.trees) {
      if (t.state !== 'removed') list.push(t.root);
    }
    for (const b of this.builds.values()) {
      list.push(b.group);
    }
    for (const f of this.farms.values()) {
      list.push(f.group);
    }
    for (const c of this.chests.values()) {
      list.push(c.group);
    }
    for (const l of this.lanterns.values()) {
      list.push(l.group);
    }
    for (const s of this.stations.values()) {
      list.push(s.group);
    }
    for (const cf of this.campfires.values()) {
      list.push(cf.group);
    }
    for (const sp of this.survivalProps.values()) {
      list.push(sp.group);
    }
    for (const dec of this.decorations.values()) {
      list.push(dec.group);
    }
    for (const bt of this.boats.values()) {
      list.push(bt.group);
    }
    for (const fl of this.flora) {
      if (!fl.harvested) list.push(fl.group);
    }
    for (const tc of this.treasureChests.values()) {
      list.push(tc.group);
    }
    for (const sk of this.skeletons.values()) {
      if (!sk.retreating) list.push(sk.group);
    }
    for (const an of this.animals.values()) {
      list.push(an.group);
    }
    for (const lv of this.livestock.values()) {
      list.push(lv.group);
    }
    for (const h of this.horses.values()) {
      if (h.data.id !== this.activeHorseId) list.push(h.group);
    }
    for (const sh of this.sharks.values()) {
      list.push(sh.group);
    }
    for (const ps of this.pirateShips.values()) {
      list.push(ps.group);
    }
    if (this.isMultiplayer) {
      for (const rp of this.remotePlayers.values()) {
        list.push(rp.group);
      }
    }
    return list;
  }

  private getStrengthMult(): number {
    if (this.hunger >= 55) return 1;
    return THREE.MathUtils.clamp(0.5 + (this.hunger / 55) * 0.5, 0.5, 1);
  }

  private getTaskSpeedMult(): number {
    const bonuses = this.getUpgradeBonuses();
    return Math.max(
      0.58,
      (1 - (this.woundLevel / 100) * 0.28 - this.frostSeverity * 0.18) *
        (1 + bonuses.taskSpeedBonus) *
        bonuses.swingSpeedMult
    );
  }

  private isRayBlockedByObstacle(
    origin: THREE.Vector3,
    targetPoint: THREE.Vector3,
    maxDist?: number
  ): boolean {
    const dir = targetPoint.clone().sub(origin);
    const dist = dir.length();
    const checkDist = Math.min(dist, maxDist ?? dist) - 0.12;
    if (checkDist <= 0.1) return false;
    dir.multiplyScalar(1 / Math.max(0.0001, dist));
    this.raycaster.set(origin, dir);
    this.raycaster.near = 0.08;
    this.raycaster.far = checkDist;
    const obstacles: THREE.Object3D[] = [
      ...this.rockMeshes,
      ...this.terrainMeshes,
      ...Array.from(this.builds.values()).map((b) => b.group),
    ];
    const hits = this.raycaster.intersectObjects(obstacles, true);
    for (const h of hits) {
      if (h.object.userData.kind === 'window_slot' && !h.object.userData.hasGlass) {
        continue;
      }
      if (h.object.userData.kind === 'door') {
        const b = this.builds.get(h.object.userData.buildId as string);
        if (b && (b.data.door.isOpen || b.data.door.openProgress > 0.45)) {
          continue;
        }
      }
      return true;
    }
    return false;
  }

  private findBestMeleeTarget(
    maxRange: number
  ):
    | { kind: 'skeleton'; entity: SkeletonVisual; point: THREE.Vector3; score: number }
    | { kind: 'animal'; entity: AnimalVisual; point: THREE.Vector3; score: number }
    | { kind: 'livestock'; entity: LivestockVisual; point: THREE.Vector3; score: number }
    | { kind: 'shark'; entity: SharkVisual; point: THREE.Vector3; score: number }
    | { kind: 'remote_player'; entity: RemotePlayerVisual; point: THREE.Vector3; score: number }
    | null {
    const origin = this.camera.position;

    // 1. Direct center mesh raycast priority (100% pinpoint accuracy on aimed body part)
    const combatRoots: THREE.Object3D[] = [];
    for (const sk of this.skeletons.values()) if (!sk.retreating) combatRoots.push(sk.group);
    for (const an of this.animals.values()) combatRoots.push(an.group);
    for (const lv of this.livestock.values()) combatRoots.push(lv.group);
    for (const sh of this.sharks.values()) combatRoots.push(sh.group);
    if (this.isMultiplayer && this.roomMode === 'pvp') {
      for (const rp of this.remotePlayers.values()) combatRoots.push(rp.group);
    }
    if (combatRoots.length > 0) {
      const exactHit = this.raycastCenter(maxRange, combatRoots);
      if (exactHit && !this.isRayBlockedByObstacle(origin, exactHit.point)) {
        const k = exactHit.object.userData.kind as string | undefined;
        if (k === 'skeleton') {
          const sk = this.skeletons.get(exactHit.object.userData.skeletonId as string);
          if (sk && !sk.retreating) return { kind: 'skeleton', entity: sk, point: exactHit.point, score: exactHit.distance };
        } else if (k === 'animal') {
          const an = this.animals.get(exactHit.object.userData.animalId as string);
          if (an) return { kind: 'animal', entity: an, point: exactHit.point, score: exactHit.distance };
        } else if (k === 'livestock') {
          const lv = this.livestock.get(exactHit.object.userData.livestockId as string);
          if (lv) return { kind: 'livestock', entity: lv, point: exactHit.point, score: exactHit.distance };
        } else if (k === 'shark') {
          const sh = this.sharks.get(exactHit.object.userData.sharkId as string);
          if (sh) return { kind: 'shark', entity: sh, point: exactHit.point, score: exactHit.distance };
        } else if (k === 'remote_player') {
          const rp = this.remotePlayers.get(exactHit.object.userData.playerId as string);
          if (rp) return { kind: 'remote_player', entity: rp, point: exactHit.point, score: exactHit.distance };
        }
      }
    }

    // 2. Swept front capsule fallback for fluid melee sweeps
    this.camera.getWorldDirection(_v1);
    let best:
      | { kind: 'skeleton'; entity: SkeletonVisual; point: THREE.Vector3; score: number }
      | { kind: 'animal'; entity: AnimalVisual; point: THREE.Vector3; score: number }
      | { kind: 'livestock'; entity: LivestockVisual; point: THREE.Vector3; score: number }
      | { kind: 'shark'; entity: SharkVisual; point: THREE.Vector3; score: number }
      | { kind: 'remote_player'; entity: RemotePlayerVisual; point: THREE.Vector3; score: number }
      | null = null;

    if (this.isMultiplayer && this.roomMode === 'pvp') {
      for (const rp of this.remotePlayers.values()) {
        const cx = rp.group.position.x;
        const cz = rp.group.position.z;
        const cy = rp.group.position.y + 1.05;
        _v2.set(cx - origin.x, cy - origin.y, cz - origin.z);
        const t = _v2.dot(_v1);
        if (t < 0 || t > maxRange) continue;
        const closestX = origin.x + _v1.x * t;
        const closestY = origin.y + _v1.y * t;
        const closestZ = origin.z + _v1.z * t;
        const clampedY = THREE.MathUtils.clamp(
          closestY,
          rp.group.position.y + 0.12,
          rp.group.position.y + 1.88
        );
        const perp = Math.hypot(closestX - cx, closestY - clampedY, closestZ - cz);
        if (perp <= 0.56) {
          const hitPt = new THREE.Vector3(cx, clampedY, cz);
          if (this.isRayBlockedByObstacle(origin, hitPt)) continue;
          const score = t + perp * 2.4;
          if (!best || score < best.score) {
            best = { kind: 'remote_player', entity: rp, point: hitPt, score };
          }
        }
      }
    }

    for (const sk of this.skeletons.values()) {
      if (sk.retreating) continue;
      const cx = sk.group.position.x;
      const cz = sk.group.position.z;
      const cy = sk.group.position.y + 1.05;
      _v2.set(cx - origin.x, cy - origin.y, cz - origin.z);
      const t = _v2.dot(_v1);
      if (t < 0 || t > maxRange) continue;
      const closestX = origin.x + _v1.x * t;
      const closestY = origin.y + _v1.y * t;
      const closestZ = origin.z + _v1.z * t;
      const clampedY = THREE.MathUtils.clamp(
        closestY,
        sk.group.position.y + 0.12,
        sk.group.position.y + 1.94
      );
      const perp = Math.hypot(closestX - cx, closestY - clampedY, closestZ - cz);
      if (perp <= 0.58) {
        const hitPt = new THREE.Vector3(cx, clampedY, cz);
        if (this.isRayBlockedByObstacle(origin, hitPt)) continue;
        const score = t + perp * 2.4;
        if (!best || score < best.score) {
          best = { kind: 'skeleton', entity: sk, point: hitPt, score };
        }
      }
    }

    for (const an of this.animals.values()) {
      const cx = an.group.position.x;
      const cz = an.group.position.z;
      const isGuardian = an.species === 'guardian';
      const midY =
        an.group.position.y +
        (an.species === 'crab' ? 0.28 : isGuardian ? 1.15 : 0.62);
      _v2.set(cx - origin.x, midY - origin.y, cz - origin.z);
      const t = _v2.dot(_v1);
      if (t < 0 || t > maxRange) continue;
      const closestX = origin.x + _v1.x * t;
      const closestY = origin.y + _v1.y * t;
      const closestZ = origin.z + _v1.z * t;
      const clampedY = THREE.MathUtils.clamp(
        closestY,
        an.group.position.y,
        an.group.position.y + (an.species === 'crab' ? 0.64 : isGuardian ? 2.35 : 1.28)
      );
      const perp = Math.hypot(closestX - cx, closestY - clampedY, closestZ - cz);
      const maxRadius = an.species === 'crab' ? 0.52 : isGuardian ? 0.92 : 0.62;
      if (perp <= maxRadius) {
        const hitPt = new THREE.Vector3(cx, clampedY, cz);
        if (this.isRayBlockedByObstacle(origin, hitPt)) continue;
        const score = t + perp * 2.4;
        if (!best || score < best.score) {
          best = { kind: 'animal', entity: an, point: hitPt, score };
        }
      }
    }

    for (const lv of this.livestock.values()) {
      const cx = lv.group.position.x;
      const cz = lv.group.position.z;
      const hScale = lv.data.isBaby ? 0.58 : 1;
      const midY = lv.group.position.y + (lv.data.species === 'chicken' ? 0.35 : 0.72) * hScale;
      _v2.set(cx - origin.x, midY - origin.y, cz - origin.z);
      const t = _v2.dot(_v1);
      if (t < 0 || t > maxRange) continue;
      const closestX = origin.x + _v1.x * t;
      const closestY = origin.y + _v1.y * t;
      const closestZ = origin.z + _v1.z * t;
      const clampedY = THREE.MathUtils.clamp(
        closestY,
        lv.group.position.y,
        lv.group.position.y + (lv.data.species === 'chicken' ? 0.7 : 1.45) * hScale
      );
      const perp = Math.hypot(closestX - cx, closestY - clampedY, closestZ - cz);
      const maxRadius = (lv.data.species === 'chicken' ? 0.48 : 0.72) * hScale;
      if (perp <= maxRadius) {
        const hitPt = new THREE.Vector3(cx, clampedY, cz);
        if (this.isRayBlockedByObstacle(origin, hitPt)) continue;
        const score = t + perp * 2.4;
        if (!best || score < best.score) {
          best = { kind: 'livestock', entity: lv, point: hitPt, score };
        }
      }
    }

    for (const sh of this.sharks.values()) {
      const cx = sh.group.position.x;
      const cz = sh.group.position.z;
      const cy = sh.group.position.y + 0.1;
      _v2.set(cx - origin.x, cy - origin.y, cz - origin.z);
      const t = _v2.dot(_v1);
      if (t < 0 || t > maxRange) continue;
      const closestX = origin.x + _v1.x * t;
      const closestY = origin.y + _v1.y * t;
      const closestZ = origin.z + _v1.z * t;
      const clampedY = THREE.MathUtils.clamp(
        closestY,
        sh.group.position.y - 0.35,
        sh.group.position.y + 0.65
      );
      const perp = Math.hypot(closestX - cx, closestY - clampedY, closestZ - cz);
      if (perp <= 0.68) {
        const hitPt = new THREE.Vector3(cx, clampedY, cz);
        if (this.isRayBlockedByObstacle(origin, hitPt)) continue;
        const score = t + perp * 2.4;
        if (!best || score < best.score) {
          best = { kind: 'shark', entity: sh, point: hitPt, score };
        }
      }
    }

    return best;
  }

  private hasHunterTotemBuff(): boolean {
    for (const sp of this.survivalProps.values()) {
      if (sp.data.type !== 'hunter_totem') continue;
      if (
        Math.hypot(sp.data.x - this.playerPos.x, sp.data.z - this.playerPos.z) <= 18 &&
        Math.abs(sp.data.y - this.playerPos.y) <= 6
      ) {
        return true;
      }
    }
    return false;
  }

  private getWeaponReach(): number {
    const held = this.slots[this.selectedHotbar];
    if (held) {
      const def = ITEMS[held.itemId];
      if (def.weaponReach) return def.weaponReach;
      if (def.swordDamage) return 3.8;
    }
    return 3.2;
  }

  private getWeaponPower(): number {
    const held = this.slots[this.selectedHotbar];
    const sharpenMult = this.sharpenTimer > 0 ? 1.25 : 1;
    const totemMult = this.hasHunterTotemBuff() ? 1.2 : 1;
    const bonusMult = this.getUpgradeBonuses().damageMult;
    const base =
      held && ITEMS[held.itemId].swordDamage
        ? ITEMS[held.itemId].swordDamage!
        : countItem(this.slots, 'pebble') > 0
        ? 10
        : 8;
    return Math.max(1, Math.round(base * sharpenMult * totemMult * bonusMult));
  }

  private getWoodPower(): number {
    const held = this.slots[this.selectedHotbar];
    const b = this.getUpgradeBonuses();
    const isRain = this.weather === 'rain' || this.weather === 'storm';
    const gatherMult = b.gatherMult * (isRain ? b.rainGatherMult : 1);
    const base =
      held && ITEMS[held.itemId].woodPower
        ? ITEMS[held.itemId].woodPower!
        : countItem(this.slots, 'pebble') > 0
        ? 1
        : 0;
    return base > 0 ? Math.max(1, Math.round(base * gatherMult)) : 0;
  }

  private getRockPower(): number {
    const held = this.slots[this.selectedHotbar];
    const b = this.getUpgradeBonuses();
    const isRain = this.weather === 'rain' || this.weather === 'storm';
    const gatherMult = b.gatherMult * (isRain ? b.rainGatherMult : 1);
    const base =
      held && ITEMS[held.itemId].rockPower
        ? ITEMS[held.itemId].rockPower!
        : countItem(this.slots, 'pebble') > 0
        ? 1
        : 0;
    return base > 0 ? Math.max(1, Math.round(base * gatherMult)) : 0;
  }

  private applyMeleeAttackModifiers(
    baseDmg: number,
    hitPoint: THREE.Vector3
  ): { dmg: number; isCrit: boolean } {
    const bonuses = this.getUpgradeBonuses();
    const waterY = getWaterSurfaceY(this.playerPos.x, this.playerPos.z, this.elapsedSeconds);
    const inWater = this.activeBoatId === null && this.playerPos.y < waterY - 0.55;
    const isAirborne = !this.onGround && !inWater && this.activeBoatId === null;
    const isSprinting =
      this.isDoubleShiftSprinting &&
      this.keys.has('KeyW') &&
      this.stamina > 5;
    const held = this.slots[this.selectedHotbar];
    if (held && ITEMS[held.itemId].lifestealHit) {
      const healAmt = ITEMS[held.itemId].lifestealHit!;
      this.hp = Math.min(this.getMaxHp(), this.hp + healAmt);
      this.spawnParticles(hitPoint, '#b366ff', 4);
    }
    this.meleeCombo = (this.meleeCombo + 1) % 3;
    this.meleeComboTimer = 2.4;
    const isComboFinisher = this.meleeCombo === 0;
    const critChanceRoll = bonuses.critChanceBonus > 0 && Math.random() < bonuses.critChanceBonus;
    const isCrit = isAirborne || isSprinting || isComboFinisher || critChanceRoll;
    if (isCrit) {
      sound.playCriticalHit();
      this.spawnParticles(hitPoint, '#ffd84d', 8);
      return { dmg: Math.round(baseDmg * bonuses.critMult), isCrit: true };
    }
    return { dmg: baseDmg, isCrit: false };
  }

  private performPrimaryAction(isInitialClick: boolean): void {
    const held = this.slots[this.selectedHotbar];

    // Fishing rod handling
    if (held?.itemId === 'fishing_rod') {
      if (!isInitialClick) return;
      this.handleFishingClick();
      return;
    }

    // Bow ranged shooting (works both on land & from boat)
    if (held && (held.itemId === 'bow' || ITEMS[held.itemId].weaponKind === 'bow')) {
      if (!isInitialClick || this.harvestCooldown > 0) return;
      this.fireBowArrow();
      return;
    }

    // Crossbow ranged shooting
    if (held && ITEMS[held.itemId].weaponKind === 'crossbow') {
      if (!isInitialClick || this.harvestCooldown > 0) return;
      this.fireCrossbowBolt(held.itemId);
      return;
    }

    // Pirate pistol, firearms & war machines (works both on land & from boat)
    if (
      held &&
      (held.itemId === 'pirate_pistol' ||
        ITEMS[held.itemId].weaponKind === 'pistol' ||
        ITEMS[held.itemId].weaponKind === 'war_machine')
    ) {
      if (!isInitialClick) return;
      this.firePiratePistol();
      return;
    }

    // Treasure map use
    if (held?.itemId === 'treasure_map') {
      if (!isInitialClick) return;
      this.useTreasureMap();
      return;
    }

    // Shovel digging (bonus loot at X treasure markers, or dig beach/soil anywhere)
    if (held?.itemId === 'shovel_wood' || held?.itemId === 'shovel_iron') {
      if (!isInitialClick || this.harvestCooldown > 0) return;
      this.useShovel(held.itemId);
      return;
    }

    // While sailing a boat: mount cannons, shoot cannons, or melee swing
    if (this.activeBoatId !== null) {
      if (held?.itemId === 'ship_cannon' && isInitialClick) {
        this.tryMountBoatCannon(this.activeBoatId, false);
        return;
      }
      if (held?.itemId === 'cannonball' && isInitialClick) {
        this.fireShipCannons();
        return;
      }
      if (this.harvestCooldown > 0) return;
      const baseDmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
      const boatReach = Math.max(4.2, this.getWeaponReach());
      const directMob = this.findBestMeleeTarget(boatReach);
      if (directMob) {
        this.swingTimer = held?.itemId === 'weapon_katana' ? 0.16 : 0.24;
        this.swingTick++;
        this.harvestCooldown = (held?.itemId === 'weapon_katana' ? 0.18 : 0.28) / this.getTaskSpeedMult();
        if (held && ITEMS[held.itemId].swordDamage) {
          sound.playSwordSwing();
        }
        const rawBonus =
          held?.itemId === 'weapon_trident' && directMob.kind === 'shark'
            ? 1.35
            : held?.itemId === 'weapon_warhammer' && directMob.kind === 'skeleton'
            ? 1.2
            : 1;
        const mod = this.applyMeleeAttackModifiers(Math.round(baseDmg * rawBonus), directMob.point);
        if (directMob.kind === 'skeleton') this.attackSkeleton(directMob.entity, directMob.point, mod.dmg, mod.isCrit);
        else if (directMob.kind === 'animal') this.attackAnimal(directMob.entity, directMob.point, mod.dmg, mod.isCrit);
        else if (directMob.kind === 'livestock') this.attackLivestock(directMob.entity, directMob.point, mod.dmg, mod.isCrit);
        else if (directMob.kind === 'shark') this.attackShark(directMob.entity, directMob.point, mod.dmg, mod.isCrit);
        else this.attackRemotePlayer(directMob.entity, directMob.point, mod.dmg, mod.isCrit);
        return;
      }
      const bv = this.boats.get(this.activeBoatId);
      if (
        bv &&
        bv.cannonNodes.length > 0 &&
        isInitialClick &&
        (!held ||
          (!ITEMS[held.itemId].swordDamage &&
            !ITEMS[held.itemId].woodPower &&
            !ITEMS[held.itemId].rockPower))
      ) {
        this.fireShipCannons();
        return;
      }
      this.swingTimer = 0.24;
      this.swingTick++;
      this.harvestCooldown = 0.28 / this.getTaskSpeedMult();
      if (held && ITEMS[held.itemId].swordDamage) {
        sound.playSwordSwing();
      }
      const hit = this.raycastCenter(INTERACT_RANGE + 1.8, this.getInteractableTargets(true));
      if (hit && !this.isRayBlockedByObstacle(this.camera.position, hit.point)) {
        const k = hit.object.userData.kind as string | undefined;
        if (k === 'titan') {
          const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
          this.handleTitanHitObject(hit.object, hit.point, mod.dmg);
          return;
        }
        if (k === 'skeleton') {
          const sk = this.skeletons.get(hit.object.userData.skeletonId as string);
          if (sk) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.attackSkeleton(sk, hit.point, mod.dmg, mod.isCrit);
          }
        } else if (k === 'animal') {
          const an = this.animals.get(hit.object.userData.animalId as string);
          if (an) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.attackAnimal(an, hit.point, mod.dmg, mod.isCrit);
          }
        } else if (k === 'livestock') {
          const lv = this.livestock.get(hit.object.userData.livestockId as string);
          if (lv) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.attackLivestock(lv, hit.point, mod.dmg, mod.isCrit);
          }
        } else if (k === 'shark') {
          const sh = this.sharks.get(hit.object.userData.sharkId as string);
          if (sh) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.attackShark(sh, hit.point, mod.dmg, mod.isCrit);
          }
        } else if (k === 'pirate_crew') {
          const ps = this.pirateShips.get(hit.object.userData.pirateShipId as string);
          const cid = hit.object.userData.crewId as string;
          if (ps && cid) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.damagePirateCrew(ps, cid, mod.dmg, hit.point);
          }
        } else if (k === 'pirate_ship') {
          const ps = this.pirateShips.get(hit.object.userData.pirateShipId as string);
          if (ps) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.damagePirateShip(ps, mod.dmg, hit.point);
          }
        } else if (k === 'remote_player') {
          const rp = this.remotePlayers.get(hit.object.userData.playerId as string);
          if (rp) {
            const mod = this.applyMeleeAttackModifiers(baseDmg, hit.point);
            this.attackRemotePlayer(rp, hit.point, mod.dmg, mod.isCrit);
          }
        }
      }
      return;
    }

    // Equip armor directly on LPM
    if (held && ITEMS[held.itemId].armorTier && isInitialClick) {
      this.equipArmorFromSlot(this.selectedHotbar);
      return;
    }

    // Drink from held water flask or eat food / herbs / bandage / healing potion / whetstone
    if (
      held &&
      (held.itemId === 'water_flask' ||
        held.itemId === 'whetstone' ||
        ITEMS[held.itemId].hungerRestore ||
        ITEMS[held.itemId].thirstRestore ||
        ITEMS[held.itemId].healthRestore ||
        ITEMS[held.itemId].warmthRestore) &&
      isInitialClick
    ) {
      const hit = this.raycastCenter(INTERACT_RANGE, this.getInteractableTargets());
      const k = hit?.object.userData.kind as string | undefined;
      if (
        !hit ||
        (k !== 'grass' &&
          k !== 'pebble' &&
          k !== 'flora' &&
          k !== 'door' &&
          k !== 'skeleton' &&
          k !== 'animal' &&
          k !== 'livestock' &&
          k !== 'shark' &&
          k !== 'remote_player' &&
          k !== 'survival_prop')
      ) {
        this.eatFromSlot(this.selectedHotbar);
        return;
      }
    }

    // Placeable Station, Campfire, Chest, Lantern, Standing Torch, Survival Prop, Boat, or Ship Cannon
    if (held && isPlaceableItemId(held.itemId) && isInitialClick) {
      if (held.itemId === 'ship_cannon') {
        const targetBoatId = this.getTargetBoatIdForCannon();
        if (targetBoatId) {
          this.swingTimer = 0.2;
          this.tryMountBoatCannon(targetBoatId, false);
        } else {
          this.pushToast('Wyceluj w statek, aby zamontować armatę pokładową!', 'warn');
        }
        return;
      }
      this.updatePlaceableGhost(held.itemId, false);
      if (this.propGhostValid) {
        this.swingTimer = 0.2;
        const stationType = getStationTypeFromItemId(held.itemId);
        const tier = getChestTierFromItemId(held.itemId);
        const boatTier = getBoatTierFromItemId(held.itemId);
        if (boatTier !== null) {
          this.tryPlaceBoat(this.propGhostPos, this.propGhostRotY, false, held.itemId);
        } else if (stationType) {
          this.tryPlaceStation(this.propGhostPos, stationType, this.propGhostRotY, false);
        } else if (tier) {
          this.tryPlaceChest(this.propGhostPos, tier, this.propGhostRotY, false);
        } else if (held.itemId === 'campfire') {
          this.tryPlaceCampfire(this.propGhostPos, this.propGhostRotY, false);
        } else if (held.itemId === 'standing_torch') {
          this.tryPlaceLantern(this.propGhostPos, this.propGhostRotY, false, 'floor', 'standing_torch');
        } else if (
          held.itemId === 'bed' ||
          held.itemId === 'rain_barrel' ||
          held.itemId === 'beehive' ||
          held.itemId === 'spike_trap' ||
          held.itemId === 'bear_trap' ||
          held.itemId === 'ward_brazier' ||
          held.itemId === 'fish_trap' ||
          held.itemId === 'drying_rack' ||
          held.itemId === 'smokehouse' ||
          held.itemId === 'hunter_totem'
        ) {
          this.tryPlaceSurvivalProp(this.propGhostPos, held.itemId, this.propGhostRotY, false);
        } else {
          this.tryPlaceLantern(
            this.propGhostPos,
            this.propGhostRotY,
            false,
            this.propGhostCeiling ? 'ceiling' : 'floor',
            'lantern'
          );
        }
        return;
      }
      this.pushToast(
        getBoatTierFromItemId(held.itemId) !== null
          ? 'Wyceluj w spokojną wodę, aby zwodować łódź'
          : held.itemId === 'fish_trap'
          ? 'Wyceluj w płytką wodę przy brzegu!'
          : 'Wybierz wolne pole siatki nad wodą',
        'warn'
      );
      return;
    }

    // Installing Glass directly on LPM when holding glass and aiming at a window
    if (held?.itemId === 'glass' && isInitialClick) {
      const buildGroups = Array.from(this.builds.values()).map((b) => b.group);
      const hit = this.raycastCenter(INTERACT_RANGE, buildGroups);
      if (hit && hit.object.userData.kind === 'window_slot') {
        this.tryToggleWindowGlass(
          hit.object.userData.buildId as string,
          hit.object.userData.tileIndex as number,
          true
        );
        return;
      }
    }

    // Hoe creates farmland snapped to the ground grid
    if (held?.itemId === 'hoe' && isInitialClick) {
      const hit = this.raycastCenter(INTERACT_RANGE + 1.5, this.terrainMeshes);
      if (hit) {
        this.swingTimer = 0.24;
        this.tryTillFarmland(hit.point);
        return;
      }
    }

    // Planting seeds (wheat, golden wheat, or rye) on farmland
    const heldCrop = held ? SEED_TO_CROP[held.itemId] : undefined;
    if (heldCrop && isInitialClick) {
      const farmGroups = Array.from(this.farms.values()).map((f) => f.group);
      const hit = this.raycastCenter(INTERACT_RANGE, farmGroups);
      if (hit) {
        const fid = hit.object.userData.farmId as string | undefined;
        if (fid) {
          this.tryPlantSeed(fid, held!.itemId);
          return;
        }
      }
    }

    if (this.harvestCooldown > 0) return;
    const isSword = Boolean(held && ITEMS[held.itemId].swordDamage);
    const isSpear = held?.itemId === 'flint_spear';
    const isDedicatedSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
    const reach = this.getWeaponReach();
    const taskMult = this.getTaskSpeedMult();
    const strengthScaledDmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
    const isKatana = held?.itemId === 'weapon_katana';
    this.swingTimer = isKatana ? 0.16 : 0.24;
    this.swingTick++;
    this.harvestCooldown = (isKatana ? 0.18 : isSword ? 0.29 : 0.27) / taskMult;

    if (isSpear) {
      sound.playSpearThrust();
    } else if (isSword) {
      sound.playSwordSwing();
    }

    // Check swept front melee hit-capsule (occlusion-verified against walls, rocks & terrain)
    const meleeTarget = this.findBestMeleeTarget(reach);
    if (meleeTarget) {
      const targetMult =
        held?.itemId === 'weapon_trident' && meleeTarget.kind === 'shark'
          ? 1.35
          : held?.itemId === 'weapon_warhammer' && meleeTarget.kind === 'skeleton'
          ? 1.2
          : 1;
      const mod = this.applyMeleeAttackModifiers(Math.round(strengthScaledDmg * targetMult), meleeTarget.point);
      if (meleeTarget.kind === 'skeleton') {
        this.attackSkeleton(meleeTarget.entity, meleeTarget.point, mod.dmg, mod.isCrit);
      } else if (meleeTarget.kind === 'animal') {
        this.attackAnimal(meleeTarget.entity, meleeTarget.point, mod.dmg, mod.isCrit);
      } else if (meleeTarget.kind === 'livestock') {
        this.attackLivestock(meleeTarget.entity, meleeTarget.point, mod.dmg, mod.isCrit);
      } else if (meleeTarget.kind === 'shark') {
        this.attackShark(meleeTarget.entity, meleeTarget.point, mod.dmg, mod.isCrit);
      } else {
        this.attackRemotePlayer(meleeTarget.entity, meleeTarget.point, mod.dmg, mod.isCrit);
      }
      return;
    }

    const hit = this.raycastCenter(
      Math.max(INTERACT_RANGE + (isSword ? 0.55 : 0), reach),
      this.getInteractableTargets(isDedicatedSword)
    );
    if (!hit) {
      return;
    }

    const kind = hit.object.userData.kind as string | undefined;

    if (
      (kind === 'skeleton' || kind === 'animal' || kind === 'livestock' || kind === 'shark' || kind === 'remote_player') &&
      this.isRayBlockedByObstacle(this.camera.position, hit.point)
    ) {
      return;
    }

    if (kind === 'skeleton') {
      const sk = this.skeletons.get(hit.object.userData.skeletonId as string);
      if (sk) {
        const mod = this.applyMeleeAttackModifiers(strengthScaledDmg, hit.point);
        this.attackSkeleton(sk, hit.point, mod.dmg, mod.isCrit);
      }
    } else if (kind === 'animal') {
      const an = this.animals.get(hit.object.userData.animalId as string);
      if (an) {
        const mod = this.applyMeleeAttackModifiers(strengthScaledDmg, hit.point);
        this.attackAnimal(an, hit.point, mod.dmg, mod.isCrit);
      }
    } else if (kind === 'livestock') {
      const lv = this.livestock.get(hit.object.userData.livestockId as string);
      if (lv) {
        const mod = this.applyMeleeAttackModifiers(strengthScaledDmg, hit.point);
        this.attackLivestock(lv, hit.point, mod.dmg, mod.isCrit);
      }
    } else if (kind === 'shark') {
      const sh = this.sharks.get(hit.object.userData.sharkId as string);
      if (sh) {
        const mod = this.applyMeleeAttackModifiers(strengthScaledDmg, hit.point);
        this.attackShark(sh, hit.point, mod.dmg, mod.isCrit);
      }
    } else if (kind === 'remote_player') {
      const rp = this.remotePlayers.get(hit.object.userData.playerId as string);
      if (rp) {
        const mod = this.applyMeleeAttackModifiers(strengthScaledDmg, hit.point);
        this.attackRemotePlayer(rp, hit.point, mod.dmg, mod.isCrit);
      }
    } else if (kind === 'grass' && hit.instanceId !== undefined) {
      this.collectGrass(hit.instanceId, hit.point);
    } else if (kind === 'pebble' && hit.instanceId !== undefined) {
      this.collectPebble(hit.instanceId, hit.point);
    } else if (kind === 'flora') {
      this.collectFlora(hit.object.userData.floraId as string, hit.point);
    } else if (kind === 'tree_trunk') {
      this.hitTreeTrunk(hit.object.userData.treeId as number, hit.point);
    } else if (kind === 'tree_stump') {
      this.hitTreeStump(hit.object.userData.treeId as number, hit.point);
    } else if (kind === 'ore') {
      this.hitOre(hit.object.userData.oreId as number, hit.point);
    } else if (kind === 'rock') {
      this.hitRock(hit.point);
    } else if (kind === 'farm') {
      const fid = hit.object.userData.farmId as string;
      const farm = this.farms.get(fid);
      if (farm && farm.data.state === 'mature') {
        this.harvestFarm(farm);
      } else if (farm && farm.data.state === 'tilled' && heldCrop) {
        this.tryPlantSeed(fid, held!.itemId);
      }
    } else if (
      isDedicatedSword &&
      (kind === 'build' ||
        kind === 'door' ||
        kind === 'window_slot' ||
        kind === 'chest' ||
        kind === 'lantern' ||
        kind === 'station' ||
        kind === 'campfire' ||
        kind === 'survival_prop' ||
        kind === 'boat')
    ) {
      if (isInitialClick) {
        this.pushToast('Miecz służy do walki — nie niszczy budowli', 'neutral');
      }
    } else if (kind === 'pirate_crew' && isInitialClick) {
      const ps = this.pirateShips.get(hit.object.userData.pirateShipId as string);
      const cid = hit.object.userData.crewId as string;
      if (ps && cid) {
        const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
        const mod = this.applyMeleeAttackModifiers(dmg, hit.point);
        this.damagePirateCrew(ps, cid, mod.dmg, hit.point);
      }
    } else if (kind === 'pirate_ship' && isInitialClick) {
      const ps = this.pirateShips.get(hit.object.userData.pirateShipId as string);
      if (ps) {
        const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
        const mod = this.applyMeleeAttackModifiers(dmg, hit.point);
        this.damagePirateShip(ps, mod.dmg, hit.point);
      }
    } else if (kind === 'boat' && isInitialClick) {
      this.damageBoat(hit.object.userData.boatId as string, 45, hit.point);
    } else if (kind === 'chest' && isInitialClick) {
      this.damageProp('chest', hit.object.userData.chestId as string, 35, hit.point);
    } else if (kind === 'lantern' && isInitialClick) {
      this.damageProp('lantern', hit.object.userData.lanternId as string, 35, hit.point);
    } else if (kind === 'station' && isInitialClick) {
      this.damageProp('station', hit.object.userData.stationId as string, 35, hit.point);
    } else if (kind === 'campfire' && isInitialClick) {
      this.damageProp('campfire', hit.object.userData.campfireId as string, 35, hit.point);
    } else if (kind === 'survival_prop' && isInitialClick) {
      this.damageSurvivalProp(hit.object.userData.propId as string, 35, hit.point);
    } else if ((kind === 'build' || kind === 'door') && isInitialClick) {
      const buildId = hit.object.userData.buildId as string;
      this.damageBuild(buildId, 35, hit.point);
    }
  }

  private handleInteractKey(): void {
    // Fairy Altar heart sacrifice on the Floating Sky Island
    const distAltar = Math.hypot(
      this.playerPos.x - FLOATING_ISLAND.x,
      this.playerPos.z - FLOATING_ISLAND.z
    );
    if (distAltar <= 9.5 && Math.abs(this.playerPos.y - FLOATING_ISLAND.y) <= 5.5) {
      this.tryOfferHeartsToFairyAltar();
      return;
    }
    // Collect any nearby dropped Titan Heart
    for (let i = this.titanHeartDrops.length - 1; i >= 0; i--) {
      const hd = this.titanHeartDrops[i];
      if (Math.hypot(this.playerPos.x - hd.x, this.playerPos.z - hd.z) <= 6.5) {
        this.collectTitanHeartDrop(i);
        return;
      }
    }
    if (
      this.treasureHunt &&
      Math.hypot(this.playerPos.x - this.treasureHunt.x, this.playerPos.z - this.treasureHunt.z) <= 6.5
    ) {
      this.digUpTreasureHunt();
      return;
    }
    const hit = this.raycastCenter(INTERACT_RANGE + 0.6, this.getInteractableTargets());
    if (!hit) {
      // Allow drinking fresh lake water or refilling water flask directly from lake surface
      const waterHit = this.raycastCenter(INTERACT_RANGE + 1.2, [this.waterMesh]);
      if (waterHit && waterHit.object.userData.kind === 'water') {
        if (!isLakeWaterAt(waterHit.point.x, waterHit.point.z)) {
          this.pushToast('Woda morska jest słona — użyj słodkiego jeziora lub beczki deszczowej!', 'warn');
          return;
        }
        const held = this.slots[this.selectedHotbar];
        if (held?.itemId === 'water_flask' && (held.charges ?? 0) < 3) {
          held.charges = 3;
          sound.playDrink();
          this.pushToast('Napełniono bukłak słodką wodą (3/3)', 'gain');
          this.emitSnapshot();
          return;
        }
        this.thirst = Math.min(100, this.thirst + 36);
        sound.playDrink();
        this.pushToast('Napito się ze słodkiego jeziora (+36 nawodnienia)', 'gain');
        this.emitSnapshot();
      }
      return;
    }
    const kind = hit.object.userData.kind as string | undefined;
    if (
      (kind === 'chest' || kind === 'treasure' || kind === 'horse' || kind === 'station') &&
      this.isRayBlockedByObstacle(this.camera.position, hit.point)
    ) {
      return;
    }

    if (kind === 'boat') {
      this.boardBoat(hit.object.userData.boatId as string);
    } else if (kind === 'remote_player') {
      this.tryHealRemoteAlly(hit.object.userData.playerId as string);
    } else if (kind === 'horse') {
      this.mountHorse(hit.object.userData.horseId as string);
    } else if (kind === 'livestock') {
      this.interactLivestock(hit.object.userData.livestockId as string);
    } else if (kind === 'grass' && hit.instanceId !== undefined) {
      this.collectGrass(hit.instanceId, hit.point);
    } else if (kind === 'pebble' && hit.instanceId !== undefined) {
      this.collectPebble(hit.instanceId, hit.point);
    } else if (kind === 'flora') {
      this.collectFlora(hit.object.userData.floraId as string, hit.point);
    } else if (kind === 'door') {
      this.tryToggleDoor(hit.object.userData.buildId as string);
    } else if (kind === 'chest') {
      this.openChest(hit.object.userData.chestId as string);
    } else if (kind === 'treasure') {
      this.openTreasureChest(hit.object.userData.treasureId as string);
    } else if (kind === 'lantern') {
      this.toggleLantern(hit.object.userData.lanternId as string);
    } else if (kind === 'campfire') {
      this.toggleCampfire(hit.object.userData.campfireId as string);
    } else if (kind === 'survival_prop') {
      this.interactSurvivalProp(hit.object.userData.propId as string);
    } else if (kind === 'decor') {
      const decId = hit.object.userData.decorId as string | undefined;
      const dec = decId ? this.decorations.get(decId) : undefined;
      if (dec) {
        dec.data.rotY = (dec.data.rotY + Math.PI / 4) % (Math.PI * 2);
        dec.group.rotation.y = dec.data.rotY;
        sound.playEditTick();
      }
    } else if (kind === 'station') {
      this.openStationCrafting(hit.object.userData.stationType as StationType);
    } else if (kind === 'window_slot') {
      const held = this.slots[this.selectedHotbar];
      if (held?.itemId === 'glass') {
        this.tryToggleWindowGlass(
          hit.object.userData.buildId as string,
          hit.object.userData.tileIndex as number,
          true
        );
      }
    } else if (kind === 'farm') {
      const farm = this.farms.get(hit.object.userData.farmId as string);
      if (!farm) return;
      if (farm.data.state === 'mature') {
        this.harvestFarm(farm);
      } else if (farm.data.state === 'tilled') {
        const held = this.slots[this.selectedHotbar];
        const seedItem: ItemId | undefined =
          held && SEED_TO_CROP[held.itemId]
            ? held.itemId
            : countItem(this.slots, 'seeds') > 0
            ? 'seeds'
            : countItem(this.slots, 'seeds_gold') > 0
            ? 'seeds_gold'
            : countItem(this.slots, 'seeds_rye') > 0
            ? 'seeds_rye'
            : undefined;
        if (seedItem) {
          this.tryPlantSeed(farm.data.id, seedItem);
        } else {
          this.pushToast('Zbieraj trawę, aby zdobyć nasiona pszenicy lub żyta', 'neutral');
        }
      }
    }
  }

  private collectGrass(instanceId: number, point: THREE.Vector3): void {
    const inst = this.grassData[instanceId];
    if (!inst || !inst.alive) return;
    if (!canAddItem(this.slots, 'grass', 1)) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }
    inst.alive = false;
    inst.respawnTimer = 55;
    this.setInstanceTransform(this.grassMesh, instanceId, 0, -50, 0, 0, 0.001);
    this.grassMesh.instanceMatrix.needsUpdate = true;

    addItemToSlots(this.slots, 'grass', 1);
    this.recordStat('foraged', 1);
    this.grantXp(2);
    sound.playPickup();
    this.spawnParticles(point, '#6b9a42', 5);

    const roll = Math.random();
    if (roll < 0.09 && canAddItem(this.slots, 'seeds_gold', 1)) {
      addItemToSlots(this.slots, 'seeds_gold', 1);
      this.pushToast('+1 Trawa · +1 Złote nasiona pszenicy!', 'gold');
    } else if (roll < 0.2 && canAddItem(this.slots, 'seeds_rye', 1)) {
      addItemToSlots(this.slots, 'seeds_rye', 1);
      this.pushToast('+1 Trawa · +1 Nasiona żyta zimowego', 'gain');
    } else if (roll < 0.52 && canAddItem(this.slots, 'seeds', 1)) {
      addItemToSlots(this.slots, 'seeds', 1);
      this.pushToast('+1 Trawa · +1 Nasiona pszenicy', 'gain');
    } else {
      this.pushToast('+1 Trawa', 'gain');
    }
    this.emitSnapshot();
  }

  private collectPebble(instanceId: number, point: THREE.Vector3): void {
    const inst = this.pebbleData[instanceId];
    if (!inst || !inst.alive) return;
    if (!canAddItem(this.slots, 'pebble', 1)) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }
    inst.alive = false;
    inst.respawnTimer = 65;
    this.setInstanceTransform(this.pebbleMesh, instanceId, 0, -50, 0, 0, 0.001);
    this.pebbleMesh.instanceMatrix.needsUpdate = true;

    addItemToSlots(this.slots, 'pebble', 1);
    this.recordStat('foraged', 1);
    this.grantXp(2);
    sound.playPickup();
    this.spawnParticles(point, '#a09a90', 5);
    if (Math.random() < 0.45 && canAddItem(this.slots, 'flint', 1)) {
      addItemToSlots(this.slots, 'flint', 1);
      this.pushToast('+1 Kamyczek · +1 Krzemień', 'gain');
    } else {
      this.pushToast('+1 Kamyczek', 'gain');
    }
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private hitTreeTrunk(treeId: number, point: THREE.Vector3): void {
    const tree = this.trees[treeId];
    if (!tree || tree.state !== 'full') return;

    const rawPower = this.getWoodPower();
    if (rawPower <= 0) {
      this.pushToast('Zbierz najpierw kamyczek, aby wydobywać drewno!', 'warn');
      return;
    }
    const power = Math.max(1, Math.round(rawPower * this.getStrengthMult()));

    const gain = Math.min(power, tree.woodLeft);
    const bonuses = this.getUpgradeBonuses();
    const extra = bonuses.doubleDropChance > 0 && Math.random() < bonuses.doubleDropChance ? 1 : 0;
    const added = addItemToSlots(this.slots, 'wood', gain + extra);
    if (added === 0) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }

    tree.woodLeft = Math.max(0, tree.woodLeft - gain);
    tree.shakeTimer = 0.16;
    this.recordStat('woodChopped', added);
    this.grantXp(added * 2);
    sound.playWoodHit();
    this.spawnParticles(point, '#a87542', 6);
    if (Math.random() < 0.28 && addItemToSlots(this.slots, 'resin', 1) > 0) {
      this.pushToast(`+${added} Drewno · +1 Żywica`, 'gain');
    } else {
      this.pushToast(`+${added} Drewno`, 'gain');
    }

    if (tree.woodLeft <= 0) {
      tree.state = 'stump';
      tree.upperGroup.visible = false;
      tree.regrowTimer = TREE_REGROW_SECONDS;
      sound.playTreeFall();
      this.spawnParticles(point, '#5d863f', 14);
      this.pushToast('Drzewo ścięte — odrośnie, jeśli zostawisz pieniek', 'neutral');
    }
    this.sendNet({
      type: 'world:tree_state',
      tree: { id: treeId, state: tree.state, woodLeft: tree.woodLeft, stumpLeft: tree.stumpLeft },
    });
    this.emitSnapshot();
  }

  private hitTreeStump(treeId: number, point: THREE.Vector3): void {
    const tree = this.trees[treeId];
    if (!tree || tree.state === 'removed') return;

    // If tree is still full, hitting lower part harvests trunk first
    if (tree.state === 'full') {
      this.hitTreeTrunk(treeId, point);
      return;
    }

    const rawPower = this.getWoodPower();
    if (rawPower <= 0) {
      this.pushToast('Zbierz kamyczek lub stwórz toporek!', 'warn');
      return;
    }
    const power = Math.max(1, Math.round(rawPower * this.getStrengthMult()));

    const gain = Math.min(power, tree.stumpLeft);
    const added = addItemToSlots(this.slots, 'wood', gain);
    if (added === 0) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }

    tree.stumpLeft -= added;
    tree.shakeTimer = 0.14;
    this.recordStat('woodChopped', added);
    this.grantXp(added * 2);
    sound.playWoodHit();
    this.spawnParticles(point, '#b4844e', 6);
    this.pushToast(`+${added} Drewno (pieniek)`, 'gain');

    if (tree.stumpLeft <= 0) {
      tree.state = 'removed';
      tree.root.visible = false;
      sound.playTreeFall();
      this.pushToast('Pieniek usunięty — drzewo już tu nie odrośnie', 'neutral');
    }
    this.sendNet({
      type: 'world:tree_state',
      tree: { id: treeId, state: tree.state, woodLeft: tree.woodLeft, stumpLeft: tree.stumpLeft },
    });
    this.emitSnapshot();
  }

  private hitRock(point: THREE.Vector3): void {
    const rawPower = this.getRockPower();
    if (rawPower <= 0) {
      this.pushToast('Zbierz kamyczek lub stwórz kilof!', 'warn');
      return;
    }
    const power = Math.max(1, Math.round(rawPower * this.getStrengthMult()));
    const added = addItemToSlots(this.slots, 'stone', power);
    if (added === 0) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }
    this.grantXp(3);
    sound.playRockHit(false);
    this.spawnParticles(point, '#8c867c', 6);
    if (Math.random() < 0.06 && canAddItem(this.slots, 'amber', 1)) {
      addItemToSlots(this.slots, 'amber', 1);
      this.recordStat('valuablesFound', 1);
      this.pushToast(`+${added} Kamień · +1 Bursztyn!`, 'gold');
    } else if (Math.random() < 0.3 && addItemToSlots(this.slots, 'flint', 1) > 0) {
      this.pushToast(`+${added} Kamień · +1 Krzemień`, 'gain');
    } else {
      this.pushToast(`+${added} Kamień`, 'gain');
    }
    this.emitSnapshot();
  }

  private hitOre(oreId: number, point: THREE.Vector3): void {
    const ore = this.ores[oreId];
    if (!ore || ore.remaining <= 0) return;

    const rawPower = this.getRockPower();
    if (rawPower <= 0) {
      this.pushToast('Zbierz kamyczek lub stwórz kilof, aby kopać rudę!', 'warn');
      return;
    }
    const power = Math.max(1, Math.round(rawPower * this.getStrengthMult()));

    const rawItem = ORE_TO_RAW_ITEM[ore.type];
    const gain = Math.min(power, ore.remaining);
    const bonuses = this.getUpgradeBonuses();
    const extra = bonuses.doubleDropChance > 0 && Math.random() < bonuses.doubleDropChance ? 1 : 0;
    const added = addItemToSlots(this.slots, rawItem, gain + extra);
    if (added === 0) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }

    ore.remaining = Math.max(0, ore.remaining - gain);
    ore.shakeTimer = 0.16;
    this.recordStat('oresMined', added);
    this.grantXp(added * 3);
    sound.playRockHit(true);
    const sparkColor =
      ore.type === 'coal'
        ? '#32363d'
        : ore.type === 'gold'
        ? '#f4cf54'
        : ore.type === 'copper'
        ? '#df834a'
        : ore.type === 'sulfur'
        ? '#f2cf38'
        : ore.type === 'obsidian'
        ? '#6d3bb5'
        : '#b7c7d4';
    this.spawnParticles(point, sparkColor, 8);

    // Rare valuable & crystal shard drop when mining ores
    let rareText = '';
    const oreBiome = getBiomeAt(ore.x, ore.z);
    const crystalChance =
      oreBiome === 'crystal' ? 0.65 : oreBiome === 'ruins' ? 0.35 : ore.type === 'gold' || ore.type === 'iron' ? 0.18 : 0.05;
    if (Math.random() < crystalChance && addItemToSlots(this.slots, 'crystal_shard', 1) > 0) {
      this.recordStat('valuablesFound', 1);
      rareText += ' · +1 Odłamek kryształu';
    }
    if (Math.random() < 0.14) {
      const rareId: ItemId =
        ore.type === 'gold' || ore.type === 'iron' ? 'ancient_coin' : 'amber';
      if (addItemToSlots(this.slots, rareId, 1) > 0) {
        this.recordStat('valuablesFound', 1);
        rareText += ` · +1 ${ITEMS[rareId].name}`;
      }
    }
    this.pushToast(
      `+${added} ${ITEMS[rawItem].name}${rareText}`,
      ore.type === 'gold' || rareText ? 'gold' : 'gain'
    );

    const maxAmt = getOreMaxAmount(ore.type);
    if (ore.remaining <= 0) {
      ore.mesh.visible = false;
      this.pushToast(`Wyczerpano złoże: ${ITEMS[rawItem].name}`, 'neutral');
    } else {
      const s = 0.5 + 0.5 * (ore.remaining / maxAmt);
      ore.mesh.scale.setScalar(s);
    }
    this.sendNet({
      type: 'world:ore_state',
      ore: { id: oreId, remaining: ore.remaining },
    });
    this.emitSnapshot();
  }

  // ==================== BUILDING, EDITING & GOLD LOCKS ====================

  private spawnBuildPiece(data: BuildPieceData): BuildPieceVisual {
    const visual: BuildPieceVisual = {
      data,
      group: new THREE.Group(),
      doorPivot: null,
      secondaryDoorPivot: null,
      editOverlay: null,
    };
    rebuildPieceVisual(visual, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
    this.scene.add(visual.group);
    this.builds.set(data.id, visual);
    return visual;
  }

  /**
   * Finds the closest neighboring placed structure to inherit its exact flat baseYOffset & level,
   * so multi-piece floors, walls, window walls, and roofs always align 100% flush even on uneven hills!
   */
  private findNearbyBuildAnchor(gx: number, gz: number): BuildPieceData | null {
    let best: BuildPieceData | null = null;
    let bestScore = Infinity;
    for (const v of this.builds.values()) {
      const d = v.data;
      const dx = Math.abs(d.gx - gx);
      const dz = Math.abs(d.gz - gz);
      if (dx > 1 || dz > 1) continue;
      const pieceY = getPieceBaseY(d);
      const dy = Math.abs(pieceY - this.playerPos.y);
      if (dy > CELL_H * 2.2) continue;
      const score = dx + dz + dy * 0.25;
      if (score < bestScore) {
        bestScore = score;
        best = d;
      }
    }
    return best;
  }

  private hidePropGhost(): void {
    if (this.propGhostGroup) {
      this.propGhostGroup.visible = false;
    }
    this.propGridGroup.visible = false;
    this.propGhostValid = false;
    this.propGhostCeiling = false;
  }

  private sampleSnapSurfaceY(x: number, z: number, refY: number): number {
    const groundY = this.getGroundHeight(x, z);
    const buildY = sampleBuildSupportHeight(this.builds.values(), x, z, refY + 0.35);
    if (buildY > groundY && Math.abs(buildY - refY) < 1.6) {
      return buildY;
    }
    return groundY;
  }

  private updatePropSnapGridOverlay(
    snapX: number,
    snapZ: number,
    surfaceY: number,
    valid: boolean,
    terrainOnly = false
  ): void {
    const half = PROP_GRID_STEP * 0.5;
    const key = `${snapX.toFixed(2)}_${snapZ.toFixed(2)}_${Math.round(surfaceY * 10)}_${terrainOnly ? 1 : 0}`;
    if (this.propGridKey !== key) {
      this.propGridKey = key;
      const posAttr = this.propGridLines.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      let ptr = 0;

      const sampleY = (wx: number, wz: number): number => {
        const y = terrainOnly
          ? getBaseTerrainHeight(wx, wz)
          : this.sampleSnapSurfaceY(wx, wz, surfaceY);
        return y + 0.04;
      };

      // 6 lines parallel to Z across 5 segments
      for (let i = -2; i <= 3; i++) {
        const lx = snapX + (i - 0.5) * PROP_GRID_STEP;
        for (let seg = -2; seg < 3; seg++) {
          const z0 = snapZ + (seg - 0.5) * PROP_GRID_STEP;
          const z1 = z0 + PROP_GRID_STEP;
          arr[ptr++] = lx;
          arr[ptr++] = sampleY(lx, z0);
          arr[ptr++] = z0;
          arr[ptr++] = lx;
          arr[ptr++] = sampleY(lx, z1);
          arr[ptr++] = z1;
        }
      }
      // 6 lines parallel to X across 5 segments
      for (let j = -2; j <= 3; j++) {
        const lz = snapZ + (j - 0.5) * PROP_GRID_STEP;
        for (let seg = -2; seg < 3; seg++) {
          const x0 = snapX + (seg - 0.5) * PROP_GRID_STEP;
          const x1 = x0 + PROP_GRID_STEP;
          arr[ptr++] = x0;
          arr[ptr++] = sampleY(x0, lz);
          arr[ptr++] = lz;
          arr[ptr++] = x1;
          arr[ptr++] = sampleY(x1, lz);
          arr[ptr++] = lz;
        }
      }

      posAttr.needsUpdate = true;
      this.propGridHighlight.position.set(snapX, surfaceY + 0.03, snapZ);
    }

    this.propGridLineMat.color.set(valid ? '#f5e2a8' : '#e08679');
    this.propGridHighlightMat.color.set(valid ? '#78d672' : '#e05a4a');
    this.propGridHighlight.position.set(snapX, surfaceY + 0.03, snapZ);
    this.propGridGroup.visible = true;
    void half;
  }

  private ensurePropGhostMesh(kind: PlaceableBuildId | 'farm_plot' | 'lantern_ceiling'): void {
    if (this.propGhostItemId === kind) return;
    if (this.propGhostGroup) {
      this.scene.remove(this.propGhostGroup);
      disposePropGroup(this.propGhostGroup, true);
    }
    this.propGhostGroup = createPlaceableGhost(
      kind,
      this.propGhostMat,
      this.propGhostOutlineMat
    );
    this.scene.add(this.propGhostGroup);
    this.propGhostItemId = kind;
  }

  private isGridCellOccupied(x: number, y: number, z: number): boolean {
    const thresh = 0.75;
    for (const c of this.chests.values()) {
      if (Math.hypot(c.data.x - x, c.data.z - z) < thresh && Math.abs(c.data.y - y) < 0.9) {
        return true;
      }
    }
    for (const l of this.lanterns.values()) {
      const ly = l.data.mount === 'ceiling' ? l.data.y - 0.5 : l.data.y;
      if (Math.hypot(l.data.x - x, l.data.z - z) < thresh && Math.abs(ly - y) < 0.9) {
        return true;
      }
    }
    for (const s of this.stations.values()) {
      if (Math.hypot(s.data.x - x, s.data.z - z) < thresh && Math.abs(s.data.y - y) < 0.9) {
        return true;
      }
    }
    for (const cf of this.campfires.values()) {
      if (Math.hypot(cf.data.x - x, cf.data.z - z) < thresh && Math.abs(cf.data.y - y) < 0.9) {
        return true;
      }
    }
    for (const sp of this.survivalProps.values()) {
      if (Math.hypot(sp.data.x - x, sp.data.z - z) < thresh && Math.abs(sp.data.y - y) < 0.9) {
        return true;
      }
    }
    for (const f of this.farms.values()) {
      if (Math.hypot(f.data.x - x, f.data.z - z) < thresh && Math.abs(f.data.y - y) < 0.9) {
        return true;
      }
    }
    return false;
  }

  private updatePlaceableGhost(itemId: PlaceableBuildId, allowCraft: boolean): void {
    if (itemId === 'ship_cannon') {
      this.propGhostCeiling = false;
      this.ensurePropGhostMesh('ship_cannon');
      const targetBoatId = this.getTargetBoatIdForCannon();
      const bv = targetBoatId ? this.boats.get(targetBoatId) : undefined;
      if (!bv || !this.propGhostGroup) {
        this.hidePropGhost();
        return;
      }
      const tier: BoatTier = bv.data.tier ?? 1;
      const maxCannons = getBoatMaxCannons(tier);
      const mounted = bv.data.cannons ?? [];
      const defs = getBoatCannonMounts(tier);
      const nextMount = defs.find((d) => !mounted.some((m) => m.mountIndex === d.mountIndex));
      if (!nextMount) {
        this.hidePropGhost();
        return;
      }
      bv.hullGroup.updateMatrixWorld(true);
      _v1.set(nextMount.lx, nextMount.ly, nextMount.lz).applyMatrix4(bv.hullGroup.matrixWorld);
      const rotY = bv.data.rotY + nextMount.rotY;
      const affordable =
        this.isCreative ||
        (allowCraft
          ? canPlaceOtherItem(this.slots, 'ship_cannon', this.getAvailableStations()).ok
          : countItem(this.slots, 'ship_cannon') > 0);
      const valid = mounted.length < maxCannons && affordable;
      this.propGhostPos.copy(_v1);
      this.propGhostRotY = rotY;
      this.propGhostValid = valid;
      this.ghostValid = valid;
      this.propGhostMat.color.set(valid ? '#78d672' : '#e05a4a');
      this.propGhostOutlineMat.color.set(valid ? '#e3ffd9' : '#ffb8af');
      this.propGhostGroup.position.copy(_v1);
      this.propGhostGroup.rotation.y = rotY;
      this.propGhostGroup.visible = true;
      this.propGridGroup.visible = false;
      return;
    }

    const boatTier = getBoatTierFromItemId(itemId);
    if (boatTier !== null) {
      this.propGhostCeiling = false;
      this.ensurePropGhostMesh(itemId);
      const hit = this.raycastCenter(11.5, [this.waterMesh, ...this.terrainMeshes]);
      if (!hit || !this.propGhostGroup || hit.object.userData.kind !== 'water') {
        this.hidePropGhost();
        return;
      }
      const gx = hit.point.x;
      const gz = hit.point.z;
      const depthBelowWater = WATER_LEVEL - getBaseTerrainHeight(gx, gz);
      let nearOtherBoat = false;
      for (const b of this.boats.values()) {
        if (Math.hypot(b.data.x - gx, b.data.z - gz) < 3.4) {
          nearOtherBoat = true;
          break;
        }
      }
      const rotY =
        Math.round((this.yaw + Math.PI + this.propRotOffset) / (Math.PI / 4)) * (Math.PI / 4);
      const affordable =
        this.isCreative ||
        (allowCraft
          ? canPlaceOtherItem(this.slots, itemId, this.getAvailableStations()).ok
          : countItem(this.slots, itemId) > 0);
      const valid = depthBelowWater > 0.28 && !nearOtherBoat && affordable;

      this.propGhostPos.set(gx, WATER_LEVEL, gz);
      this.propGhostRotY = rotY;
      this.propGhostValid = valid;
      this.ghostValid = valid;

      this.propGhostMat.color.set(valid ? '#78d672' : '#e05a4a');
      this.propGhostOutlineMat.color.set(valid ? '#e3ffd9' : '#ffb8af');
      this.propGhostGroup.position.set(gx, WATER_LEVEL + 0.04, gz);
      this.propGhostGroup.rotation.y = rotY;
      this.propGhostGroup.visible = true;
      this.propGridGroup.visible = false;
      return;
    }

    if (itemId === 'fish_trap') {
      this.propGhostCeiling = false;
      this.ensurePropGhostMesh('fish_trap');
      const hit = this.raycastCenter(9.5, [this.waterMesh, ...this.terrainMeshes]);
      if (!hit || !this.propGhostGroup) {
        this.hidePropGhost();
        return;
      }
      const snapX = snapToPropGrid(hit.point.x);
      const snapZ = snapToPropGrid(hit.point.z);
      const groundY = getBaseTerrainHeight(snapX, snapZ);
      const rotY =
        Math.round((this.yaw + Math.PI + this.propRotOffset) / (Math.PI / 4)) * (Math.PI / 4);
      const shallowWater = groundY < WATER_LEVEL - 0.12 && groundY > WATER_LEVEL - 2.6;
      const placeY = WATER_LEVEL - 0.38;
      const overlaps = this.isGridCellOccupied(snapX, placeY, snapZ);
      const affordable =
        this.isCreative ||
        (allowCraft
          ? canPlaceOtherItem(this.slots, 'fish_trap', this.getAvailableStations()).ok
          : countItem(this.slots, 'fish_trap') > 0);
      const valid = shallowWater && !overlaps && affordable;

      this.propGhostPos.set(snapX, placeY, snapZ);
      this.propGhostRotY = rotY;
      this.propGhostValid = valid;
      this.ghostValid = valid;

      this.propGhostMat.color.set(valid ? '#78d672' : '#e05a4a');
      this.propGhostOutlineMat.color.set(valid ? '#e3ffd9' : '#ffb8af');
      this.propGhostGroup.position.set(snapX, placeY, snapZ);
      this.propGhostGroup.rotation.y = rotY;
      this.propGhostGroup.visible = true;
      this.propGridGroup.visible = false;
      return;
    }

    const surfaces: THREE.Object3D[] = [
      ...this.boats.values(),
      ...this.terrainMeshes,
      ...this.rockMeshes,
      ...Array.from(this.builds.values()).map((b) => b.group),
    ].map((x) => ('group' in x ? x.group : x));
    const hit = this.raycastCenter(18.0, surfaces);
    if (!hit) {
      this.deckPlaceTarget = null;
      this.hidePropGhost();
      return;
    }

    const hitKind = hit.object.userData.kind as string | undefined;
    const hitBoatId =
      hitKind === 'boat' || hitKind === 'boat_deck_build'
        ? (hit.object.userData.boatId as string | undefined)
        : undefined;
    const targetBoat = hitBoatId ? this.boats.get(hitBoatId) : undefined;
    if (targetBoat) {
      this.propGhostCeiling = false;
      this.ensurePropGhostMesh(itemId);
      if (!this.propGhostGroup) {
        this.deckPlaceTarget = null;
        this.hidePropGhost();
        return;
      }
      const m = getBoatDeckMetrics(targetBoat.data.tier ?? 1);
      const dx = hit.point.x - targetBoat.data.x;
      const dz = hit.point.z - targetBoat.data.z;
      const cosR = Math.cos(-targetBoat.data.rotY);
      const sinR = Math.sin(-targetBoat.data.rotY);
      const lx = Math.max(-m.halfWidth + 0.4, Math.min(m.halfWidth - 0.4, dx * cosR - dz * sinR));
      const lz = Math.max(m.minZ + 0.6, Math.min(m.maxZ - 0.6, dx * sinR + dz * cosR));
      const ly = lz >= m.sternDeckMinZ ? m.sternDeckY : m.deckY;
      const waveY = getWaterSurfaceY(targetBoat.data.x, targetBoat.data.z, this.elapsedSeconds);
      const cosW = Math.cos(targetBoat.data.rotY);
      const sinW = Math.sin(targetBoat.data.rotY);
      const wx = targetBoat.data.x + lx * cosW + lz * sinW;
      const wz = targetBoat.data.z - lx * sinW + lz * cosW;
      const rotY = Math.round((this.yaw - targetBoat.data.rotY + this.propRotOffset) / (Math.PI / 4)) * (Math.PI / 4);
      const affordable =
        this.isCreative ||
        (allowCraft
          ? canPlaceOtherItem(this.slots, itemId, this.getAvailableStations()).ok
          : countItem(this.slots, itemId) > 0);
      const valid = affordable;
      this.deckPlaceTarget = { boatId: targetBoat.data.id, lx, ly, lz, rotY };
      this.propGhostPos.set(wx, waveY + ly, wz);
      this.propGhostRotY = targetBoat.data.rotY + rotY;
      this.propGhostValid = valid;
      this.ghostValid = valid;
      this.propGhostMat.color.set(valid ? '#78d672' : '#e05a4a');
      this.propGhostOutlineMat.color.set(valid ? '#e3ffd9' : '#ffb8af');
      this.propGhostGroup.position.set(wx, waveY + ly + 0.02, wz);
      this.propGhostGroup.rotation.y = targetBoat.data.rotY + rotY;
      this.propGhostGroup.visible = true;
      this.propGridGroup.visible = false;
      return;
    }

    this.deckPlaceTarget = null;
    let isCeiling = false;
    if (itemId === 'lantern' && hit.object.userData.kind === 'build' && hit.face) {
      _v2.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
      if (_v2.y < -0.55) {
        isCeiling = true;
      }
    }
    this.propGhostCeiling = isCeiling;
    this.ensurePropGhostMesh(isCeiling ? 'lantern_ceiling' : itemId);
    if (!this.propGhostGroup) {
      this.hidePropGhost();
      return;
    }

    const snapX = snapToPropGrid(hit.point.x);
    const snapZ = snapToPropGrid(hit.point.z);
    const surfaceY = isCeiling
      ? hit.point.y
      : this.sampleSnapSurfaceY(snapX, snapZ, hit.point.y);
    const rotY =
      Math.round((this.yaw + Math.PI + this.propRotOffset) / (Math.PI / 4)) * (Math.PI / 4);

    this.propGhostPos.set(snapX, surfaceY, snapZ);
    this.propGhostRotY = rotY;

    const aboveWater = isCeiling ? true : surfaceY >= WATER_LEVEL - 0.08;
    const checkY = isCeiling ? surfaceY - 0.5 : surfaceY;
    const overlaps = this.isGridCellOccupied(snapX, checkY, snapZ);

    const affordable =
      this.isCreative ||
      (allowCraft
        ? canPlaceOtherItem(this.slots, itemId, this.getAvailableStations()).ok
        : countItem(this.slots, itemId) > 0);
    const valid = aboveWater && !overlaps && affordable;
    this.propGhostValid = valid;
    this.ghostValid = valid;

    this.propGhostMat.color.set(valid ? '#78d672' : '#e05a4a');
    this.propGhostOutlineMat.color.set(valid ? '#e3ffd9' : '#ffb8af');
    this.propGhostGroup.position.set(snapX, isCeiling ? surfaceY : surfaceY + 0.015, snapZ);
    this.propGhostGroup.rotation.y = rotY;
    this.propGhostGroup.visible = true;

    if (isCeiling) {
      this.propGridGroup.visible = false;
    } else {
      this.updatePropSnapGridOverlay(snapX, snapZ, surfaceY, valid, false);
    }
  }

  private updateFarmSnapGhost(): void {
    this.propGhostCeiling = false;
    this.ensurePropGhostMesh('farm_plot');
    const hit = this.raycastCenter(INTERACT_RANGE + 1.5, this.terrainMeshes);
    if (!hit || !this.propGhostGroup) {
      this.hidePropGhost();
      return;
    }

    const snapX = snapToPropGrid(hit.point.x);
    const snapZ = snapToPropGrid(hit.point.z);
    const surfaceY = getBaseTerrainHeight(snapX, snapZ);
    const grassOk = isGrasslandAt(snapX, snapZ);
    const overlaps = this.isGridCellOccupied(snapX, surfaceY, snapZ);
    const valid = grassOk && !overlaps;

    this.propGhostPos.set(snapX, surfaceY, snapZ);
    this.propGhostRotY = 0;
    this.propGhostValid = valid;

    this.propGhostMat.color.set(valid ? '#78d672' : '#e05a4a');
    this.propGhostOutlineMat.color.set(valid ? '#e3ffd9' : '#ffb8af');
    this.propGhostGroup.position.set(snapX, surfaceY + 0.02, snapZ);
    this.propGhostGroup.rotation.y = 0;
    this.propGhostGroup.visible = true;

    this.updatePropSnapGridOverlay(snapX, snapZ, surfaceY, valid, true);
  }

  private tryPlaceOtherFromBuildBar(): void {
    if (this.buildOtherItem === 'ship_cannon') {
      const targetBoatId = this.getTargetBoatIdForCannon();
      if (!targetBoatId) {
        this.pushToast('Wyceluj w statek, aby zamontować armatę pokładową!', 'warn');
        return;
      }
      this.swingTimer = 0.2;
      this.tryMountBoatCannon(targetBoatId, true);
      return;
    }
    this.updatePlaceableGhost(this.buildOtherItem, true);
    if (!this.isCreative) {
      const check = canPlaceOtherItem(this.slots, this.buildOtherItem, this.getAvailableStations());
      if (check.missingStation) {
        this.pushToast(
          `Wymagana stacja w pobliżu: ${STATION_LABELS[check.missingStation]}`,
          'warn'
        );
        return;
      }
      if (!check.ok) {
        const costText = PLACEABLE_BUILD_COSTS[this.buildOtherItem]
          .map((i) => `${i.count}× ${ITEMS[i.itemId].name}`)
          .join(', ');
        this.pushToast(`Brak zasobów: ${costText}`, 'warn');
        return;
      }
    }
    if (!this.propGhostValid) {
      this.pushToast(
        getBoatTierFromItemId(this.buildOtherItem) !== null
          ? 'Wyceluj w głębszą wodę, aby zwodować łódź'
          : this.buildOtherItem === 'fish_trap'
          ? 'Wyceluj w płytką wodę przy brzegu!'
          : 'Wybierz wolne pole siatki nad wodą',
        'warn'
      );
      return;
    }
    this.swingTimer = 0.2;
    const stationType = getStationTypeFromItemId(this.buildOtherItem);
    const tier = getChestTierFromItemId(this.buildOtherItem);
    const boatTier = getBoatTierFromItemId(this.buildOtherItem);

    // Mount placeable item directly onto a ship deck when aiming at a boat
    if (this.deckPlaceTarget && boatTier === null) {
      const bv = this.boats.get(this.deckPlaceTarget.boatId);
      if (bv) {
        if (!this.isCreative) {
          for (const ing of PLACEABLE_BUILD_COSTS[this.buildOtherItem]) {
            removeItemFromSlots(this.slots, ing.itemId, ing.count);
          }
        }
        const deckKind: BoatDeckBuildData['kind'] = stationType
          ? 'station'
          : tier
          ? 'chest'
          : this.buildOtherItem === 'campfire'
          ? 'campfire'
          : this.buildOtherItem === 'lantern' || this.buildOtherItem === 'standing_torch'
          ? 'lantern'
          : 'prop';
        const deckItem: BoatDeckBuildData = {
          id: `db_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
          kind: deckKind,
          itemId: this.buildOtherItem,
          lx: Math.round(this.deckPlaceTarget.lx * 20) / 20,
          ly: Math.round(this.deckPlaceTarget.ly * 20) / 20,
          lz: Math.round(this.deckPlaceTarget.lz * 20) / 20,
          rotY: this.deckPlaceTarget.rotY,
        };
        bv.data.deckBuilds = [...(bv.data.deckBuilds ?? []), deckItem];
        syncBoatDeckBuilds(bv, bv.data.deckBuilds, this.buildMats);
        this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
        this.recordStat('buildsPlaced', 1);
        this.grantXp(4);
        sound.playBuild();
        this.pushToast(`Postawiono ${ITEMS[this.buildOtherItem].name} na pokładzie statku!`, 'gain');
        this.emitSnapshot();
        return;
      }
    }

    if (boatTier !== null) {
      this.tryPlaceBoat(this.propGhostPos, this.propGhostRotY, true, this.buildOtherItem);
    } else if (stationType) {
      this.tryPlaceStation(this.propGhostPos, stationType, this.propGhostRotY, true);
    } else if (tier) {
      this.tryPlaceChest(this.propGhostPos, tier, this.propGhostRotY, true);
    } else if (this.buildOtherItem === 'campfire') {
      this.tryPlaceCampfire(this.propGhostPos, this.propGhostRotY, true);
    } else if (this.buildOtherItem === 'standing_torch') {
      this.tryPlaceLantern(this.propGhostPos, this.propGhostRotY, true, 'floor', 'standing_torch');
    } else if (
      this.buildOtherItem === 'bed' ||
      this.buildOtherItem === 'rain_barrel' ||
      this.buildOtherItem === 'beehive' ||
      this.buildOtherItem === 'spike_trap' ||
      this.buildOtherItem === 'bear_trap' ||
      this.buildOtherItem === 'ward_brazier' ||
      this.buildOtherItem === 'fish_trap' ||
      this.buildOtherItem === 'drying_rack' ||
      this.buildOtherItem === 'smokehouse' ||
      this.buildOtherItem === 'hunter_totem'
    ) {
      this.tryPlaceSurvivalProp(this.propGhostPos, this.buildOtherItem, this.propGhostRotY, true);
    } else {
      this.tryPlaceLantern(
        this.propGhostPos,
        this.propGhostRotY,
        true,
        this.propGhostCeiling ? 'ceiling' : 'floor',
        'lantern'
      );
    }
  }

  private updateBuildGhost(): void {
    if (this.editingPieceId || this.screen !== 'playing') {
      this.ghostVisual.group.visible = false;
      this.hidePropGhost();
      this.hidePrefabGhost();
      this.hideDecorGhost();
      return;
    }

    if (this.buildMode && this.buildTab === 'prefabs') {
      this.ghostVisual.group.visible = false;
      this.hidePropGhost();
      this.hideDecorGhost();
      this.updatePrefabGhost();
      return;
    }

    if (this.buildMode && this.buildTab === 'decor') {
      this.ghostVisual.group.visible = false;
      this.hidePropGhost();
      this.hidePrefabGhost();
      this.updateDecorGhost();
      return;
    }

    this.hidePrefabGhost();
    this.hideDecorGhost();

    // Placeable ghost + snap grid when in Build Mode "Inne" tab
    if (this.buildMode && this.buildTab === 'other') {
      this.ghostVisual.group.visible = false;
      this.updatePlaceableGhost(this.buildOtherItem, true);
      return;
    }

    if (!this.buildMode) {
      this.ghostVisual.group.visible = false;
      const held = this.slots[this.selectedHotbar];
      if (held && isPlaceableItemId(held.itemId)) {
        this.updatePlaceableGhost(held.itemId, false);
      } else if (held?.itemId === 'hoe') {
        this.updateFarmSnapGhost();
      } else {
        this.hidePropGhost();
      }
      return;
    }

    this.hidePropGhost();

    // Check if aiming directly at a ship deck so players can build structures on ships!
    const boatHit = this.raycastCenter(
      22.0,
      Array.from(this.boats.values()).map((b) => b.group)
    );
    if (boatHit) {
      const hitBoatId = boatHit.object.userData.boatId as string | undefined;
      const bv = hitBoatId ? this.boats.get(hitBoatId) : undefined;
      if (bv) {
        const m = getBoatDeckMetrics(bv.data.tier ?? 1);
        const dx = boatHit.point.x - bv.data.x;
        const dz = boatHit.point.z - bv.data.z;
        const cosR = Math.cos(-bv.data.rotY);
        const sinR = Math.sin(-bv.data.rotY);
        const lx = Math.max(-m.halfWidth + 0.35, Math.min(m.halfWidth - 0.35, dx * cosR - dz * sinR));
        const lz = Math.max(m.minZ + 0.45, Math.min(m.maxZ - 0.45, dx * sinR + dz * cosR));
        const ly = (lz >= m.sternDeckMinZ ? m.sternDeckY : m.deckY) + this.buildLevelOffset * 2.4;
        const waveY = getWaterSurfaceY(bv.data.x, bv.data.z, this.elapsedSeconds);
        const cosW = Math.cos(bv.data.rotY);
        const sinW = Math.sin(bv.data.rotY);
        const wx = bv.data.x + lx * cosW + lz * sinW;
        const wz = bv.data.z - lx * sinW + lz * cosW;
        const rotY = Math.round((this.yaw - bv.data.rotY + (this.buildRotation * Math.PI) / 2) / (Math.PI / 2)) * (Math.PI / 2);
        const buildCost = getBuildPieceCost(this.buildPiece);
        const matItem = MATERIAL_ITEM_MAP[this.buildMaterial];
        const valid = this.isCreative || countItem(this.slots, matItem) >= buildCost;
        const activeVariant = hasPieceVariants(this.buildPiece) ? this.buildPieceVariant : 0;
        const deckScale = this.buildPiece === 'floor' || this.buildPiece === 'roof' ? 0.82 : 0.88;
        this.deckPlaceTarget = { boatId: bv.data.id, lx, ly, lz, rotY };
        this.ghostValid = valid;
        this.ghostVisual.data.gx = 0;
        this.ghostVisual.data.gy = 0;
        this.ghostVisual.data.gz = 0;
        this.ghostVisual.data.type = this.buildPiece;
        this.ghostVisual.data.variant = activeVariant;
        this.ghostVisual.data.rotation = 0;
        this.ghostVisual.data.baseYOffset = 0;
        this.ghostVisual.data.editMask = defaultEditMask(this.buildPiece);
        rebuildPieceVisual(this.ghostVisual, this.buildMats, true, valid);
        this.ghostVisual.group.position.set(wx, waveY + ly, wz);
        this.ghostVisual.group.rotation.set(0, bv.data.rotY + rotY, 0);
        this.ghostVisual.group.scale.set(deckScale, deckScale, deckScale);
        this.ghostVisual.group.visible = true;
        return;
      }
    }
    this.deckPlaceTarget = null;
    this.ghostVisual.group.scale.set(1, 1, 1);

    this.camera.getWorldDirection(_v1);
    // Horizontal forward distance feels much steadier for placing flat floors and walls
    const horizLen = Math.hypot(_v1.x, _v1.z);
    const fx = horizLen > 0.05 ? _v1.x / horizLen : -Math.sin(this.yaw);
    const fz = horizLen > 0.05 ? _v1.z / horizLen : -Math.cos(this.yaw);
    const reach =
      this.buildPiece === 'floor' && _v1.y < -0.55
        ? 0.4 // looking straight down places floor right under feet!
        : this.buildPiece === 'floor' || this.buildPiece === 'roof'
        ? 4.2
        : 4.5;

    const tx = this.playerPos.x + fx * reach;
    const tz = this.playerPos.z + fz * reach;
    const gx = Math.floor(tx / CELL_W);
    const gz = Math.floor(tz / CELL_W);

    const anchor = this.findNearbyBuildAnchor(gx, gz);
    let gy: number;
    let baseYOffset: number;

    if (anchor) {
      // Snap dead-flat to adjacent structure's elevation system!
      baseYOffset = anchor.baseYOffset ?? 0;
      const relLookY =
        this.camera.position.y + _v1.y * 5.0 - baseYOffset;
      const playerFloorGy = Math.round((this.playerPos.y - baseYOffset) / CELL_H);
      if (_v1.y > 0.42) {
        // Looking up snaps cleanly one story higher (e.g. ceiling/roof/second floor)
        gy = playerFloorGy + 1;
      } else if (this.buildPiece === 'roof' && relLookY > (playerFloorGy + 0.65) * CELL_H) {
        gy = playerFloorGy + 1;
      } else {
        gy = playerFloorGy;
      }
      gy += this.buildLevelOffset;
    } else {
      // Starting a brand-new standalone foundation:
      // Align seamlessly with flat ground (clearing at y=3.2 -> offset 0; rock plateau or slope -> flush right on ground!)
      const cellCenterGround = this.getGroundHeight(
        gx * CELL_W + CELL_W / 2,
        gz * CELL_W + CELL_W / 2
      );
      if (this.buildPiece === 'dock' && cellCenterGround < WATER_LEVEL + 0.45) {
        gy = this.buildLevelOffset;
        baseYOffset = 0.78;
      } else {
        // Use the higher of player standing level or ground center (clamped softly) so floors never bury under grass
        const desiredY =
          Math.abs(cellCenterGround - 3.2) < 0.25
            ? 3.2
            : Math.max(this.playerPos.y, cellCenterGround);
        gy = Math.floor(desiredY / CELL_H) + this.buildLevelOffset;
        const rawOffset = desiredY - Math.floor(desiredY / CELL_H) * CELL_H;
        baseYOffset = Math.abs(rawOffset) < 0.12 ? 0 : Math.round(rawOffset * 20) / 20;
      }
    }

    // Use +this.yaw for ramps & stairs so they always ascend naturally away from the player in all 4 directions
    const facingQuad =
      this.buildPiece === 'ramp' || this.buildPiece === 'stairs'
        ? ((Math.round(this.yaw / (Math.PI / 2)) % 4) + 4) % 4
        : ((Math.round(-this.yaw / (Math.PI / 2)) % 4) + 4) % 4;
    const rawRot = (facingQuad + this.buildRotation) % 4;
    const norm = normalizeGridSlot(gx, gy, gz, this.buildPiece, rawRot);

    const buildCost = getBuildPieceCost(this.buildPiece);
    const matItem = MATERIAL_ITEM_MAP[this.buildMaterial];
    const hasResources = this.isCreative || countItem(this.slots, matItem) >= buildCost;
    const alreadyExists =
      this.builds.has(norm.key) ||
      this.hasEdgeConflict(gx, gy, gz, this.buildPiece, rawRot);
    const inRange =
      Math.hypot(
        norm.gx * CELL_W + CELL_W / 2 - this.playerPos.x,
        norm.gz * CELL_W + CELL_W / 2 - this.playerPos.z
      ) <= BUILD_RANGE;
    const valid = hasResources && !alreadyExists && inRange;

    const activeVariant = hasPieceVariants(this.buildPiece) ? this.buildPieceVariant : 0;
    const changed =
      this.ghostVisual.data.type !== this.buildPiece ||
      (this.ghostVisual.data.variant ?? 0) !== activeVariant ||
      this.ghostValid !== valid ||
      this.ghostTarget.gx !== norm.gx ||
      this.ghostTarget.gy !== norm.gy ||
      this.ghostTarget.gz !== norm.gz ||
      this.ghostTarget.rot !== norm.rotation ||
      Math.abs(this.ghostTarget.baseYOffset - baseYOffset) > 0.01;

    this.ghostValid = valid;
    this.ghostTarget = {
      gx: norm.gx,
      gy: norm.gy,
      gz: norm.gz,
      rot: norm.rotation,
      baseYOffset,
    };
    this.ghostVisual.group.visible = true;

    if (changed) {
      this.ghostVisual.data.gx = norm.gx;
      this.ghostVisual.data.gy = norm.gy;
      this.ghostVisual.data.gz = norm.gz;
      this.ghostVisual.data.type = this.buildPiece;
      this.ghostVisual.data.variant = activeVariant;
      this.ghostVisual.data.rotation = norm.rotation;
      this.ghostVisual.data.baseYOffset = baseYOffset;
      this.ghostVisual.data.editMask = defaultEditMask(this.buildPiece);
      rebuildPieceVisual(this.ghostVisual, this.buildMats, true, valid);
    }
  }

  private hasEdgeConflict(
    gx: number,
    gy: number,
    gz: number,
    type: BuildPieceType,
    rotation: number
  ): boolean {
    if (!isEdgePiece(type)) return false;
    const edgeKey = getEdgeOccupancyKey(gx, gy, gz, rotation);
    for (const v of this.builds.values()) {
      if (!isEdgePiece(v.data.type)) continue;
      if (getEdgeOccupancyKey(v.data.gx, v.data.gy, v.data.gz, v.data.rotation) === edgeKey) {
        return true;
      }
    }
    return false;
  }

  private tryPlaceBuild(): void {
    this.updateBuildGhost();
    const buildCost = getBuildPieceCost(this.buildPiece);
    const matItem = MATERIAL_ITEM_MAP[this.buildMaterial];
    if (!this.isCreative && countItem(this.slots, matItem) < buildCost) {
      this.pushToast(`Potrzebujesz ${buildCost}× ${ITEMS[matItem].name}`, 'warn');
      return;
    }
    if (!this.ghostValid) return;

    if (this.deckPlaceTarget) {
      const bv = this.boats.get(this.deckPlaceTarget.boatId);
      if (bv) {
        if (!this.isCreative) {
          removeItemFromSlots(this.slots, matItem, buildCost);
        }
        const deckItem: BoatDeckBuildData = {
          id: `db_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
          kind: 'piece',
          buildType: this.buildPiece,
          material: this.buildMaterial,
          variant: hasPieceVariants(this.buildPiece) ? this.buildPieceVariant : 0,
          lx: Math.round(this.deckPlaceTarget.lx * 20) / 20,
          ly: Math.round(this.deckPlaceTarget.ly * 20) / 20,
          lz: Math.round(this.deckPlaceTarget.lz * 20) / 20,
          rotY: this.deckPlaceTarget.rotY,
        };
        bv.data.deckBuilds = [...(bv.data.deckBuilds ?? []), deckItem];
        syncBoatDeckBuilds(bv, bv.data.deckBuilds, this.buildMats);
        this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
        this.recordStat('buildsPlaced', 1);
        this.grantXp(3);
        sound.playBuild();
        this.swingTimer = 0.16;
        this.pushToast(`Zbudowano ${PIECE_LABELS[this.buildPiece]} na pokładzie statku!`, 'gain');
        this.emitSnapshot();
        return;
      }
    }

    if (!this.isCreative) {
      removeItemFromSlots(this.slots, matItem, buildCost);
    }
    const data = createBuildPieceData(
      this.ghostTarget.gx,
      this.ghostTarget.gy,
      this.ghostTarget.gz,
      this.buildPiece,
      this.ghostTarget.rot,
      this.buildMaterial,
      this.ghostTarget.baseYOffset,
      hasPieceVariants(this.buildPiece) ? this.buildPieceVariant : 0
    );
    const hpMult = this.getUpgradeBonuses().buildMaxHpMult;
    if (hpMult > 1) {
      data.maxHp = Math.round(data.maxHp * hpMult);
      data.hp = data.maxHp;
    }
    if (!this.isCreative) {
      data.isBlueprint = true;
      data.buildProgress = 0;
    }
    this.spawnBuildPiece(data);
    this.sendNet({ type: 'world:upsert_build', build: data });
    this.recordStat('buildsPlaced', 1);
    if (this.isCreative) {
      this.grantXp(3);
    } else {
      this.pushToast(`Postawiono szkic: ${PIECE_LABELS[data.type]}! Przytrzymaj [E] aby zbudować.`, 'neutral');
    }
    sound.playBuild();
    this.swingTimer = 0.16;
    this.emitSnapshot();
  }

  private hidePrefabGhost(): void {
    if (this.prefabGhostGroup) {
      this.prefabGhostGroup.visible = false;
    }
  }

  private updatePrefabGhost(): void {
    const prefab = getPrefabDef(this.selectedPrefabId);
    if (!prefab) {
      this.hidePrefabGhost();
      return;
    }
    this.camera.getWorldDirection(_v1);
    const horizLen = Math.hypot(_v1.x, _v1.z);
    const fx = horizLen > 0.05 ? _v1.x / horizLen : -Math.sin(this.yaw);
    const fz = horizLen > 0.05 ? _v1.z / horizLen : -Math.cos(this.yaw);
    const tx = this.playerPos.x + fx * 9.5;
    const tz = this.playerPos.z + fz * 9.5;
    const gx = Math.floor(tx / CELL_W);
    const gz = Math.floor(tz / CELL_W);

    const anchor = this.findNearbyBuildAnchor(gx, gz);
    let gy: number;
    let baseYOffset: number;
    if (anchor) {
      baseYOffset = anchor.baseYOffset ?? 0;
      gy = Math.round((this.playerPos.y - baseYOffset) / CELL_H) + this.buildLevelOffset;
    } else {
      const groundY = this.getGroundHeight(gx * CELL_W + CELL_W / 2, gz * CELL_W + CELL_W / 2);
      const desiredY = Math.abs(groundY - 3.2) < 0.25 ? 3.2 : Math.max(this.playerPos.y, groundY);
      gy = Math.floor(desiredY / CELL_H) + this.buildLevelOffset;
      const rawOffset = desiredY - Math.floor(desiredY / CELL_H) * CELL_H;
      baseYOffset = Math.abs(rawOffset) < 0.12 ? 0 : Math.round(rawOffset * 20) / 20;
    }

    const matItem = MATERIAL_ITEM_MAP[this.buildMaterial];
    const totalCost = getPrefabCost(prefab);
    const valid = this.isCreative || countItem(this.slots, matItem) >= totalCost;
    const rot = ((this.buildRotation % 4) + 4) % 4;
    this.prefabGhostBase = { gx, gy, gz, rot, baseYOffset };
    this.prefabGhostValid = valid;

    const rebuildKey = `${prefab.id}:${rot}:${valid ? 1 : 0}`;
    if (!this.prefabGhostGroup || this.prefabGhostKey !== rebuildKey) {
      if (this.prefabGhostGroup) {
        disposePropGroup(this.prefabGhostGroup);
        this.scene.remove(this.prefabGhostGroup);
      }
      const grp = new THREE.Group();
      const mat = valid ? this.buildMats.ghostValid : this.buildMats.ghostInvalid;
      for (const spec of prefab.pieces) {
        const rp = rotatePrefabPiece(spec, rot);
        const rx = rp.gx * CELL_W;
        const ry = rp.gy * CELL_H;
        const rz = rp.gz * CELL_W;
        const edge = isEdgePiece(spec.type);
        let mesh: THREE.Mesh;
        if (edge) {
          const isH = rp.rotation === 0 || rp.rotation === 2;
          const h = spec.type === 'half_wall' || spec.type === 'fence' ? CELL_H * 0.45 : CELL_H;
          const geo = isH
            ? new THREE.BoxGeometry(CELL_W, h, 0.24)
            : new THREE.BoxGeometry(0.24, h, CELL_W);
          mesh = new THREE.Mesh(geo, mat);
          const ox = rp.rotation === 1 ? rx + CELL_W : rp.rotation === 3 ? rx : rx + CELL_W / 2;
          const oz = rp.rotation === 2 ? rz + CELL_W : rp.rotation === 0 ? rz : rz + CELL_W / 2;
          mesh.position.set(ox, ry + h / 2, oz);
        } else if (spec.type === 'pillar') {
          mesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, CELL_H, 0.45), mat);
          mesh.position.set(rx + CELL_W / 2, ry + CELL_H / 2, rz + CELL_W / 2);
        } else if (spec.type === 'roof' || spec.type === 'ramp' || spec.type === 'stairs') {
          const geo = new THREE.BoxGeometry(CELL_W * 0.96, 0.28, CELL_W * 1.15);
          mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(rx + CELL_W / 2, ry + CELL_H * 0.5, rz + CELL_W / 2);
          mesh.rotation.y = (rp.rotation * Math.PI) / 2;
          mesh.rotation.x = Math.atan2(CELL_H, CELL_W);
        } else {
          mesh = new THREE.Mesh(new THREE.BoxGeometry(CELL_W, 0.26, CELL_W), mat);
          mesh.position.set(rx + CELL_W / 2, ry + 0.13, rz + CELL_W / 2);
        }
        grp.add(mesh);
      }
      this.prefabGhostGroup = grp;
      this.prefabGhostKey = rebuildKey;
      this.scene.add(grp);
    }

    this.prefabGhostGroup.position.set(gx * CELL_W, gy * CELL_H + baseYOffset, gz * CELL_W);
    this.prefabGhostGroup.visible = true;
  }

  private tryPlacePrefab(): void {
    const prefab = getPrefabDef(this.selectedPrefabId);
    if (!prefab) return;
    this.updatePrefabGhost();
    const matItem = MATERIAL_ITEM_MAP[this.buildMaterial];
    const totalCost = getPrefabCost(prefab);
    if (!this.isCreative && countItem(this.slots, matItem) < totalCost) {
      this.pushToast(
        `Potrzebujesz ${totalCost} ${ITEMS[matItem].name} na szkic: ${prefab.name}`,
        'warn'
      );
      return;
    }

    let placed = 0;
    const hpMult = this.getUpgradeBonuses().buildMaxHpMult;
    for (const spec of prefab.pieces) {
      const rp = rotatePrefabPiece(spec, this.prefabGhostBase.rot);
      const gx = this.prefabGhostBase.gx + rp.gx;
      const gy = this.prefabGhostBase.gy + rp.gy;
      const gz = this.prefabGhostBase.gz + rp.gz;
      const norm = normalizeGridSlot(gx, gy, gz, spec.type, rp.rotation);
      if (this.builds.has(norm.key) || this.hasEdgeConflict(gx, gy, gz, spec.type, rp.rotation)) {
        continue;
      }
      const data = createBuildPieceData(
        gx,
        gy,
        gz,
        spec.type,
        rp.rotation,
        this.buildMaterial,
        this.prefabGhostBase.baseYOffset,
        hasPieceVariants(spec.type) ? (spec.variant ?? 0) : 0
      );
      if (hpMult > 1) {
        data.maxHp = Math.round(data.maxHp * hpMult);
        data.hp = data.maxHp;
      }
      if (!this.isCreative) {
        data.isBlueprint = true;
        data.buildProgress = 0;
      }
      this.spawnBuildPiece(data);
      this.sendNet({ type: 'world:upsert_build', build: data });
      placed++;
    }

    if (placed === 0) {
      this.pushToast('To miejsce jest już zajęte przez inne budowle.', 'warn');
      return;
    }
    if (!this.isCreative) {
      removeItemFromSlots(this.slots, matItem, Math.min(totalCost, countItem(this.slots, matItem)));
    }
    this.recordStat('buildsPlaced', placed);
    if (this.isCreative) {
      this.grantXp(Math.min(40, placed * 2));
      this.pushToast(`Postawiono gotowy budynek: ${prefab.name} (${placed} elementów)!`, 'gain');
    } else {
      this.pushToast(
        `Postawiono szkic: ${prefab.name} (${placed} el.) — przytrzymaj [E] aby zbudować!`,
        'gain'
      );
    }
    sound.playBuild();
    this.swingTimer = 0.16;
    this.emitSnapshot();
  }

  private hideDecorGhost(): void {
    if (this.decorGhostGroup) {
      this.decorGhostGroup.visible = false;
    }
  }

  private updateDecorGhost(): void {
    const def = getDecorDef(this.selectedDecorId);
    if (!def) {
      this.hideDecorGhost();
      return;
    }
    const surfaceTargets: THREE.Object3D[] = [
      ...this.terrainMeshes,
      ...Array.from(this.builds.values()).map((b) => b.group),
      ...Array.from(this.decorations.values()).map((d) => d.group),
    ];
    const hit = this.raycastCenter(14, surfaceTargets);
    if (hit) {
      this.decorGhostPos.copy(hit.point);
    } else {
      this.camera.getWorldDirection(_v1);
      const tx = this.playerPos.x + _v1.x * 4.5;
      const tz = this.playerPos.z + _v1.z * 4.5;
      this.decorGhostPos.set(tx, this.getGroundHeight(tx, tz), tz);
    }

    const matItem = def.costMat === 'wood' ? 'wood' : 'stone';
    const valid = this.isCreative || countItem(this.slots, matItem) >= def.costCount;
    this.decorGhostValid = valid;
    const key = `${def.id}:${valid ? 1 : 0}`;
    if (!this.decorGhostGroup || this.decorGhostKey !== key) {
      if (this.decorGhostGroup) {
        disposePropGroup(this.decorGhostGroup);
        this.scene.remove(this.decorGhostGroup);
      }
      this.decorGhostGroup = createDecorMesh(def, true, valid);
      this.decorGhostKey = key;
      this.scene.add(this.decorGhostGroup);
    }
    this.decorGhostGroup.position.copy(this.decorGhostPos);
    this.decorGhostGroup.rotation.set(0, this.yaw + Math.PI + this.propRotOffset, 0);
    this.decorGhostGroup.visible = true;
  }

  private tryPlaceDecor(): void {
    const def = getDecorDef(this.selectedDecorId);
    if (!def) return;
    this.updateDecorGhost();
    const matItem = def.costMat === 'wood' ? 'wood' : 'stone';
    if (!this.isCreative && countItem(this.slots, matItem) < def.costCount) {
      this.pushToast(
        `Potrzebujesz ${def.costCount} ${ITEMS[matItem].name} na: ${def.name}`,
        'warn'
      );
      return;
    }
    if (!this.isCreative) {
      removeItemFromSlots(this.slots, matItem, def.costCount);
    }
    const data: PlacedDecorData = {
      id: `dec_${Date.now()}_${this.decorSeq++}`,
      decorId: def.id,
      x: Math.round(this.decorGhostPos.x * 100) / 100,
      y: Math.round(this.decorGhostPos.y * 100) / 100,
      z: Math.round(this.decorGhostPos.z * 100) / 100,
      rotY: this.yaw + Math.PI + this.propRotOffset,
    };
    this.spawnDecoration(data);
    sound.playBuild();
    this.spawnParticles(this.decorGhostPos, def.accentColor, 6);
    this.swingTimer = 0.14;
    this.pushToast(`Postawiono ozdobę: ${def.name}`, 'gain');
    this.emitSnapshot();
  }

  private spawnDecoration(data: PlacedDecorData): void {
    const def = getDecorDef(data.decorId);
    if (!def) return;
    const prev = this.decorations.get(data.id);
    if (prev) {
      disposePropGroup(prev.group);
      this.scene.remove(prev.group);
    }
    const group = createDecorMesh(def, false, true);
    group.position.set(data.x, data.y, data.z);
    group.rotation.y = data.rotY;
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.userData.kind = 'decor';
        obj.userData.decorId = data.id;
      }
    });
    this.scene.add(group);
    this.decorations.set(data.id, { data, group });
  }

  private removeDecoration(id: string, point: THREE.Vector3): void {
    const dec = this.decorations.get(id);
    if (!dec) return;
    const def = getDecorDef(dec.data.decorId);
    disposePropGroup(dec.group);
    this.scene.remove(dec.group);
    this.decorations.delete(id);
    sound.playDemolish();
    if (def && !this.isCreative) {
      const matItem = def.costMat === 'wood' ? 'wood' : 'stone';
      addItemToSlots(this.slots, matItem, def.costCount);
      this.pushToast(`Usunięto: ${def.name} (+${def.costCount} ${ITEMS[matItem].name})`, 'neutral');
    } else if (def) {
      this.pushToast(`Usunięto: ${def.name}`, 'neutral');
    }
    this.spawnParticles(point, def?.primaryColor ?? '#d4c3a3', 6);
    this.emitSnapshot();
  }

  private tryChangeAimedBuildMaterial(): void {
    const buildGroups = Array.from(this.builds.values()).map((b) => b.group);
    const hit = this.raycastCenter(8.5, buildGroups);
    if (!hit) {
      if (this.buildMode) {
        const order: BuildMaterial[] = ['wood', 'stone', 'metal'];
        const next = (order.indexOf(this.buildMaterial) + 1) % order.length;
        this.setBuildMaterial(order[next]);
      }
      return;
    }
    const id = hit.object.userData.buildId as string | undefined;
    if (!id) return;
    const visual = this.builds.get(id);
    if (!visual) return;

    const buildCost = getBuildPieceCost(visual.data.type);
    const order: BuildMaterial[] = ['wood', 'stone', 'metal'];
    const curMat = visual.data.material;
    const nextMat = order[(order.indexOf(curMat) + 1) % order.length];
    const nextItem = MATERIAL_ITEM_MAP[nextMat];
    const prevItem = MATERIAL_ITEM_MAP[curMat];

    if (!this.isCreative && countItem(this.slots, nextItem) < buildCost) {
      this.pushToast(
        `Zmiana na ${MATERIAL_LABELS[nextMat]} wymaga ${buildCost}× ${ITEMS[nextItem].name}`,
        'warn'
      );
      return;
    }

    if (!this.isCreative) {
      removeItemFromSlots(this.slots, nextItem, buildCost);
      addItemToSlots(this.slots, prevItem, Math.max(1, Math.floor(buildCost / 2)));
    }
    visual.data.material = nextMat;
    visual.data.maxHp = MATERIAL_MAX_HP[nextMat];
    visual.data.hp = MATERIAL_MAX_HP[nextMat];
    rebuildPieceVisual(visual, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
    this.sendNet({ type: 'world:upsert_build', build: visual.data });
    sound.playBuild();
    this.pushToast(
      `Zmieniono materiał na ${MATERIAL_LABELS[nextMat]} (+${Math.max(1, Math.floor(buildCost / 2))} ${ITEMS[prevItem].name})`,
      'gain'
    );
    this.emitSnapshot();
  }

  private tryStartEditMode(): void {
    const buildGroups = Array.from(this.builds.values()).map((b) => b.group);
    const hit = this.raycastCenter(8.5, buildGroups);
    if (!hit) {
      this.pushToast('Nakieruj celownik na budowlę, aby ją edytować [G]', 'neutral');
      return;
    }
    const id = hit.object.userData.buildId as string | undefined;
    if (!id) return;
    const visual = this.builds.get(id);
    if (!visual) return;

    this.editingPieceId = id;
    this.editDraftMask = [...visual.data.editMask];
    this.ghostVisual.group.visible = false;
    this.editTileMeshes = attachEditOverlay(visual, this.editDraftMask, this.buildMats);
    sound.playEditTick();
    this.emitSnapshot();
  }

  private toggleAimedEditTile(): void {
    if (!this.editingPieceId) return;
    const visual = this.builds.get(this.editingPieceId);
    if (!visual) return;
    const hit = this.raycastCenter(11, this.editTileMeshes);
    if (!hit) return;
    const idx = hit.object.userData.tileIndex as number;
    if (idx === undefined) return;

    this.editDraftMask[idx] = !this.editDraftMask[idx];
    const m = this.editTileMeshes[idx];
    if (m) {
      m.material = this.editDraftMask[idx]
        ? this.buildMats.editSelected
        : this.buildMats.editIdle;
    }
    sound.playEditTick();
  }

  private resetDraftEditMask(): void {
    if (!this.editingPieceId) return;
    const visual = this.builds.get(this.editingPieceId);
    if (!visual) return;
    this.editDraftMask =
      isWallLike(visual.data.type) || visual.data.type === 'grate'
        ? new Array(9).fill(false)
        : defaultEditMask(visual.data.type);
    for (let i = 0; i < this.editTileMeshes.length; i++) {
      this.editTileMeshes[i].material = this.buildMats.editIdle;
    }
    sound.playEditTick();
  }

  private confirmEditMode(): void {
    if (!this.editingPieceId) return;
    const visual = this.builds.get(this.editingPieceId);
    if (!visual) {
      this.cancelEditMode();
      return;
    }

    if (
      (isEdgePiece(visual.data.type) || visual.data.type === 'floor') &&
      this.editDraftMask.every(Boolean)
    ) {
      this.pushToast('Zostaw przynajmniej 1 pole (lub wyburz klawiszem B)', 'warn');
      return;
    }

    const hadLock = visual.data.door.hasDoor && visual.data.door.lockId !== null;
    const prevKeyInserted = visual.data.door.keyInserted;
    const prevLockId = visual.data.door.lockId;
    const prevKeyColor = visual.data.door.keyColor;
    const prevKeyColorName = visual.data.door.keyColorName;
    const prevGlassCount = visual.data.glassWindows?.length ?? 0;

    visual.data.editMask = [...this.editDraftMask];
    removeEditOverlay(visual);
    rebuildPieceVisual(visual, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));

    const newGlassCount = visual.data.glassWindows?.length ?? 0;
    if (prevGlassCount > newGlassCount) {
      addItemToSlots(this.slots, 'glass', prevGlassCount - newGlassCount);
    }

    if (hadLock && !visual.data.door.hasDoor && prevKeyInserted && prevLockId !== null) {
      addItemToSlots(this.slots, 'key', 1, {
        lockId: prevLockId,
        keyColor: prevKeyColor ?? undefined,
        keyColorName: prevKeyColorName ?? undefined,
      });
      visual.data.door.lockId = null;
      visual.data.door.keyInserted = false;
      this.pushToast(`Zwrócono klucz #${prevLockId} do ekwipunku`, 'gold');
    } else if (visual.data.door.hasDoor && !hadLock) {
      this.pushToast('Utworzono drzwi! [E] otwórz · [F] ze złotem = zamek', 'gain');
    }

    this.editingPieceId = null;
    this.editDraftMask = [];
    this.editTileMeshes = [];
    this.sendNet({ type: 'world:upsert_build', build: visual.data });
    sound.playEditConfirm();
    this.emitSnapshot();
  }

  private cancelEditMode(): void {
    if (!this.editingPieceId) return;
    const visual = this.builds.get(this.editingPieceId);
    if (visual) removeEditOverlay(visual);
    this.editingPieceId = null;
    this.editDraftMask = [];
    this.editTileMeshes = [];
  }

  private tryDemolishAimedBuild(): void {
    const targets: THREE.Object3D[] = [
      ...Array.from(this.boats.values()).map((b) => b.group),
      ...Array.from(this.chests.values()).map((c) => c.group),
      ...Array.from(this.lanterns.values()).map((l) => l.group),
      ...Array.from(this.stations.values()).map((s) => s.group),
      ...Array.from(this.campfires.values()).map((cf) => cf.group),
      ...Array.from(this.survivalProps.values()).map((sp) => sp.group),
      ...Array.from(this.decorations.values()).map((d) => d.group),
      ...Array.from(this.farms.values()).map((f) => f.group),
      ...Array.from(this.builds.values()).map((b) => b.group),
    ];
    const hit = this.raycastCenter(8.5, targets);
    if (!hit) return;
    const kind = hit.object.userData.kind as string | undefined;

    if (kind === 'decor') {
      const decId = hit.object.userData.decorId as string | undefined;
      if (decId) this.removeDecoration(decId, hit.point);
      return;
    }

    if (kind === 'boat_deck_build') {
      const boatId = hit.object.userData.boatId as string | undefined;
      const deckBuildId = hit.object.userData.deckBuildId as string | undefined;
      const bv = boatId ? this.boats.get(boatId) : undefined;
      if (bv && deckBuildId && bv.data.deckBuilds) {
        const idx = bv.data.deckBuilds.findIndex((d) => d.id === deckBuildId);
        if (idx >= 0) {
          const [removed] = bv.data.deckBuilds.splice(idx, 1);
          syncBoatDeckBuilds(bv, bv.data.deckBuilds, this.buildMats);
          this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
          if (removed.kind === 'piece' && removed.material) {
            addItemToSlots(this.slots, MATERIAL_ITEM_MAP[removed.material], 2);
          } else if (removed.itemId) {
            addItemToSlots(this.slots, removed.itemId, 1);
          }
          sound.playDemolish();
          this.pushToast('Rozebrano element z pokładu statku.', 'neutral');
          this.emitSnapshot();
        }
      }
      return;
    }
    if (kind === 'boat') {
      this.tryRemoveBoat(hit.object.userData.boatId as string);
      return;
    }
    if (kind === 'chest') {
      this.tryRemoveChest(hit.object.userData.chestId as string);
      return;
    }
    if (kind === 'lantern') {
      this.tryRemoveLantern(hit.object.userData.lanternId as string);
      return;
    }
    if (kind === 'station') {
      this.tryRemoveStation(hit.object.userData.stationId as string);
      return;
    }
    if (kind === 'campfire') {
      this.tryRemoveCampfire(hit.object.userData.campfireId as string);
      return;
    }
    if (kind === 'survival_prop') {
      this.tryRemoveSurvivalProp(hit.object.userData.propId as string);
      return;
    }
    if (kind === 'farm') {
      this.tryRemoveFarm(hit.object.userData.farmId as string);
      return;
    }
    const id = hit.object.userData.buildId as string | undefined;
    if (!id) return;
    const visual = this.builds.get(id);
    if (visual?.data.glassWindows && visual.data.glassWindows.length > 0) {
      addItemToSlots(this.slots, 'glass', visual.data.glassWindows.length);
    }
    this.removeBuild(id, hit.point, true);
  }

  private damageBuild(id: string, dmg: number, point: THREE.Vector3): void {
    const visual = this.builds.get(id);
    if (!visual) return;
    visual.data.hp -= dmg;
    const mat = visual.data.material;
    if (mat === 'wood') sound.playWoodHit();
    else sound.playRockHit(mat === 'metal');
    this.spawnParticles(
      point,
      mat === 'wood' ? '#b4824c' : mat === 'stone' ? '#8c867c' : '#8d9ba8',
      5
    );
    if (visual.data.hp <= 0) {
      this.removeBuild(id, point, true);
    } else {
      this.sendNet({ type: 'world:upsert_build', build: visual.data });
      this.emitSnapshot();
    }
  }

  private removeBuild(id: string, point: THREE.Vector3, refund: boolean): void {
    const visual = this.builds.get(id);
    if (!visual) return;
    if (this.editingPieceId === id) this.cancelEditMode();

    // Return inserted key if demolishing a locked door
    if (visual.data.door.keyInserted && visual.data.door.lockId !== null) {
      addItemToSlots(this.slots, 'key', 1, {
        lockId: visual.data.door.lockId,
        keyColor: visual.data.door.keyColor ?? undefined,
        keyColorName: visual.data.door.keyColorName ?? undefined,
      });
      this.pushToast(`Odzyskano klucz #${visual.data.door.lockId}`, 'gold');
    }

    if (refund) {
      const matItem = MATERIAL_ITEM_MAP[visual.data.material];
      const back = Math.max(1, Math.floor(getBuildPieceCost(visual.data.type) / 2));
      addItemToSlots(this.slots, matItem, back);
      this.pushToast(`Wyburzono (+${back} ${ITEMS[matItem].name})`, 'neutral');
    }

    this.scene.remove(visual.group);
    this.builds.delete(id);
    this.sendNet({ type: 'world:remove_build', id });
    sound.playDemolish();
    this.spawnParticles(point, '#c2b29a', 10);
    this.emitSnapshot();
  }

  private tryToggleDoor(buildId: string): void {
    const visual = this.builds.get(buildId);
    if (!visual || !visual.data.door.hasDoor) return;
    const door = visual.data.door;

    if (door.lockId !== null) {
      if (door.keyInserted) {
        if (door.ownerId !== this.localPlayerId) {
          sound.playLockedDenied();
          this.pushToast(`Zamek #${door.lockId} — tylko właściciel może otworzyć`, 'warn');
          return;
        }
      } else {
        const keyIdx = findKeySlotIndex(this.slots, door.lockId);
        if (keyIdx === -1) {
          sound.playLockedDenied();
          const held = this.slots[this.selectedHotbar];
          if (held?.itemId === 'key' && held.lockId !== undefined) {
            this.pushToast(
              `Klucz #${held.lockId} nie otworzy zamka #${door.lockId}!`,
              'warn'
            );
          } else {
            this.pushToast(`Zamek #${door.lockId} wymaga klucza #${door.lockId}`, 'warn');
          }
          return;
        }
      }
    }

    door.isOpen = !door.isOpen;
    this.sendNet({ type: 'world:upsert_build', build: visual.data });
    sound.playDoor(door.isOpen);
    this.emitSnapshot();
  }

  private tryToggleWindowGlass(buildId: string, tileIndex: number, installOnly = false): void {
    const visual = this.builds.get(buildId);
    if (!visual) return;
    if (!visual.data.glassWindows) visual.data.glassWindows = [];
    const existingIdx = visual.data.glassWindows.indexOf(tileIndex);

    if (existingIdx === -1) {
      if (!this.isCreative) {
        if (countItem(this.slots, 'glass') < 1) {
          this.pushToast('Wytwórz szkło w Craftingu, aby wypełnić okno', 'warn');
          return;
        }
        removeItemFromSlots(this.slots, 'glass', 1);
      }
      visual.data.glassWindows.push(tileIndex);
      rebuildPieceVisual(visual, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
      this.sendNet({ type: 'world:upsert_build', build: visual.data });
      sound.playEditConfirm();
      this.pushToast('Wstawiono szybę do okna', 'gain');
      this.updateHeldItemVisual();
      this.emitSnapshot();
    } else if (!installOnly) {
      if (!canAddItem(this.slots, 'glass', 1)) {
        this.pushToast('Brak miejsca w plecaku na szybę', 'warn');
        return;
      }
      visual.data.glassWindows.splice(existingIdx, 1);
      addItemToSlots(this.slots, 'glass', 1);
      rebuildPieceVisual(visual, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
      this.sendNet({ type: 'world:upsert_build', build: visual.data });
      sound.playPickup();
      this.pushToast('Wyjęto szybę (+1 Szkło)', 'neutral');
      this.updateHeldItemVisual();
      this.emitSnapshot();
    }
  }

  // ==================== CHESTS & LANTERNS ====================

  private spawnChest(data: ChestData): ChestVisual {
    const cv = createChestVisual(data);
    this.scene.add(cv.group);
    this.chests.set(data.id, cv);
    return cv;
  }

  private tryPlaceChest(
    point: THREE.Vector3,
    tier: ChestTier = 'wood',
    rotY = this.yaw + Math.PI,
    allowCraft = false
  ): void {
    const info = CHEST_TIER_INFO[tier];
    let craftedFromRaw = false;
    if (!this.isCreative && !removeItemFromSlots(this.slots, info.itemId, 1)) {
      if (!allowCraft) return;
      const cost = PLACEABLE_BUILD_COSTS[info.itemId];
      if (!hasIngredients(this.slots, cost)) return;
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
      craftedFromRaw = true;
    }
    const id = `chest_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: ChestData = {
      id,
      tier,
      x: point.x,
      y: point.y,
      z: point.z,
      rotY,
      slots: Array.from({ length: info.size }, () => null),
      hp: PROP_MAX_HP,
      maxHp: PROP_MAX_HP,
    };
    this.spawnChest(data);
    this.sendNet({ type: 'world:upsert_chest', chest: data });
    sound.playBuild();
    this.pushToast(
      craftedFromRaw
        ? `Postawiono: ${info.label} (z surowców)`
        : `Postawiono: ${info.label} · [E] otwórz`,
      'gain'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private openChest(chestId: string): void {
    const cv = this.chests.get(chestId);
    if (!cv) return;
    this.cancelEditMode();
    this.cancelFishing();
    this.activeChestId = chestId;
    cv.lidPivot.rotation.x = -0.85;
    this.screen = 'chest';
    this.keys.clear();
    this.mouseDownLeft = false;
    this.exitPointerLock();
    sound.playDoor(true);
    this.emitSnapshot();
  }

  private tryRemoveChest(chestId: string): void {
    const cv = this.chests.get(chestId);
    if (!cv) return;
    const hasItems = cv.data.slots.some((s) => s !== null);
    if (hasItems) {
      this.pushToast('Opróżnij skrzynię przed podniesieniem (lub rozbij [LPM])!', 'warn');
      return;
    }
    const tier: ChestTier = cv.data.tier ?? 'wood';
    const info = CHEST_TIER_INFO[tier];
    if (!canAddItem(this.slots, info.itemId, 1)) {
      this.pushToast('Brak miejsca w plecaku na skrzynię', 'warn');
      return;
    }
    disposePropGroup(cv.group);
    this.scene.remove(cv.group);
    this.chests.delete(chestId);
    this.sendNet({ type: 'world:remove_chest', id: chestId });
    addItemToSlots(this.slots, info.itemId, 1);
    sound.playDemolish();
    this.pushToast(`Podniesiono: ${info.label}`, 'neutral');
    this.emitSnapshot();
  }

  private spawnLantern(data: LanternData): LanternVisual {
    const lv =
      data.kind === 'standing_torch'
        ? createStandingTorchVisual(data)
        : createLanternVisual(data);
    this.scene.add(lv.group);
    this.lanterns.set(data.id, lv);
    return lv;
  }

  private tryPlaceLantern(
    point: THREE.Vector3,
    rotY = this.yaw,
    allowCraft = false,
    mount: 'floor' | 'ceiling' = 'floor',
    kind: 'lantern' | 'standing_torch' = 'lantern'
  ): void {
    let craftedFromRaw = false;
    if (!this.isCreative && !removeItemFromSlots(this.slots, kind, 1)) {
      if (!allowCraft) return;
      const cost = PLACEABLE_BUILD_COSTS[kind];
      if (!hasIngredients(this.slots, cost)) return;
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
      craftedFromRaw = true;
    }
    const id = `${kind}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: LanternData = {
      id,
      x: point.x,
      y: point.y,
      z: point.z,
      rotY,
      lit: true,
      mount,
      kind,
      hp: PROP_MAX_HP,
      maxHp: PROP_MAX_HP,
    };
    this.spawnLantern(data);
    this.sendNet({ type: 'world:upsert_lantern', lantern: data });
    sound.playLockToggle();
    if (kind === 'standing_torch') {
      this.pushToast(
        craftedFromRaw
          ? 'Postawiono pochodnię stojącą (z surowców)'
          : 'Postawiono pochodnię stojącą · [E] zgaś / zapal',
        'gold'
      );
    } else {
      this.pushToast(
        mount === 'ceiling'
          ? craftedFromRaw
            ? 'Powieszono lampion pod sufitem (z surowców)'
            : 'Powieszono lampion pod sufitem'
          : craftedFromRaw
          ? 'Postawiono lampion (z surowców)'
          : 'Postawiono lampion (miedź + złoto)',
        'gold'
      );
    }
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private toggleLantern(lanternId: string): void {
    const lv = this.lanterns.get(lanternId);
    if (!lv) return;
    lv.data.lit = !lv.data.lit;
    const isTorch = lv.data.kind === 'standing_torch';
    lv.coreMat.color.set(lv.data.lit ? (isTorch ? '#ffb84d' : '#ffe8a3') : '#7c766c');
    lv.coreMat.emissiveIntensity = lv.data.lit ? (isTorch ? 2.5 : 2.1) : 0;
    if (lv.flame) lv.flame.visible = lv.data.lit;
    lv.light.intensity = lv.data.lit ? (isTorch ? 15 : 18) : 0;
    this.sendNet({ type: 'world:upsert_lantern', lantern: lv.data });
    sound.playEditTick();
    this.pushToast(
      isTorch
        ? lv.data.lit
          ? 'Zapalono pochodnię'
          : 'Zgaszono pochodnię'
        : lv.data.lit
        ? 'Zapalono lampion'
        : 'Zgaszono lampion',
      'neutral'
    );
    this.emitSnapshot();
  }

  private tryRemoveLantern(lanternId: string): void {
    const lv = this.lanterns.get(lanternId);
    if (!lv) return;
    const itemId: PlaceableBuildId =
      lv.data.kind === 'standing_torch' ? 'standing_torch' : 'lantern';
    if (!canAddItem(this.slots, itemId, 1)) {
      this.pushToast('Brak miejsca w plecaku', 'warn');
      return;
    }
    disposePropGroup(lv.group);
    this.scene.remove(lv.group);
    this.lanterns.delete(lanternId);
    this.sendNet({ type: 'world:remove_lantern', id: lanternId });
    addItemToSlots(this.slots, itemId, 1);
    sound.playPickup();
    this.pushToast(`Podniesiono: ${ITEMS[itemId].name}`, 'neutral');
    this.emitSnapshot();
  }

  // ==================== CAMPFIRES & PROP DESTRUCTION ====================

  private spawnCampfire(data: CampfireData): CampfireVisual {
    const cfv = createCampfireVisual(data);
    this.scene.add(cfv.group);
    this.campfires.set(data.id, cfv);
    return cfv;
  }

  private tryPlaceCampfire(
    point: THREE.Vector3,
    rotY = this.yaw,
    allowCraft = false
  ): void {
    let craftedFromRaw = false;
    if (!this.isCreative && !removeItemFromSlots(this.slots, 'campfire', 1)) {
      if (!allowCraft) return;
      const cost = PLACEABLE_BUILD_COSTS.campfire;
      if (!hasIngredients(this.slots, cost)) return;
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
      craftedFromRaw = true;
    }
    const id = `campfire_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: CampfireData = {
      id,
      x: point.x,
      y: point.y,
      z: point.z,
      rotY,
      lit: true,
      hp: PROP_MAX_HP,
      maxHp: PROP_MAX_HP,
    };
    this.spawnCampfire(data);
    this.sendNet({ type: 'world:upsert_campfire', campfire: data });
    sound.playLockToggle();
    this.pushToast(
      craftedFromRaw
        ? 'Rozpalono ognisko (z surowców)'
        : 'Rozpalono ognisko · [E] zgaś / rozpal',
      'gold'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private toggleCampfire(campfireId: string): void {
    const cfv = this.campfires.get(campfireId);
    if (!cfv) return;
    cfv.data.lit = !cfv.data.lit;
    cfv.flameOuter.visible = cfv.data.lit;
    cfv.flameInner.visible = cfv.data.lit;
    cfv.emberMat.color.set(cfv.data.lit ? '#ff7d26' : '#3a2d24');
    cfv.emberMat.emissiveIntensity = cfv.data.lit ? 1.85 : 0;
    cfv.light.intensity = cfv.data.lit ? 24 : 0;
    this.sendNet({ type: 'world:upsert_campfire', campfire: cfv.data });
    sound.playEditTick();
    this.pushToast(cfv.data.lit ? 'Rozpalono ognisko' : 'Zgaszono ognisko', 'neutral');
    this.emitSnapshot();
  }

  private tryRemoveCampfire(campfireId: string): void {
    const cfv = this.campfires.get(campfireId);
    if (!cfv) return;
    if (!canAddItem(this.slots, 'campfire', 1)) {
      this.pushToast('Brak miejsca w plecaku na ognisko', 'warn');
      return;
    }
    disposePropGroup(cfv.group);
    this.scene.remove(cfv.group);
    this.campfires.delete(campfireId);
    this.sendNet({ type: 'world:remove_campfire', id: campfireId });
    addItemToSlots(this.slots, 'campfire', 1);
    sound.playPickup();
    this.pushToast('Podniesiono ognisko', 'neutral');
    this.emitSnapshot();
  }

  private tryRemoveFarm(farmId: string): void {
    const fv = this.farms.get(farmId);
    if (!fv) return;
    if (fv.data.state === 'mature') {
      this.harvestFarm(fv);
      return;
    }
    if (fv.data.state === 'growing') {
      addItemToSlots(this.slots, CROP_TO_SEED[fv.data.cropType ?? 'wheat'], 1);
    }
    disposePropGroup(fv.group);
    this.scene.remove(fv.group);
    this.farms.delete(farmId);
    this.sendNet({ type: 'world:remove_farm', id: farmId });
    sound.playDemolish();
    this.spawnParticles(fv.group.position, '#5c3f28', 8);
    this.pushToast('Usunięto pole uprawne', 'neutral');
    this.emitSnapshot();
  }

  private damageProp(
    kind: 'chest' | 'lantern' | 'station' | 'campfire',
    id: string,
    dmg: number,
    point: THREE.Vector3
  ): void {
    const entry =
      kind === 'chest'
        ? this.chests.get(id)
        : kind === 'lantern'
        ? this.lanterns.get(id)
        : kind === 'station'
        ? this.stations.get(id)
        : this.campfires.get(id);
    if (!entry) return;

    const maxHp = entry.data.maxHp ?? PROP_MAX_HP;
    const curHp = entry.data.hp ?? maxHp;
    entry.data.maxHp = maxHp;

    if (kind === 'chest') {
      const cv = entry as ChestVisual;
      const tier: ChestTier = cv.data.tier ?? 'wood';
      if (tier === 'wood') sound.playWoodHit();
      else sound.playRockHit(true);
      this.spawnParticles(
        point,
        tier === 'wood' ? '#9e6b3b' : tier === 'copper' ? '#cf6f39' : '#8d99a6',
        5
      );
      if (curHp - dmg <= 0) {
        // Safely evacuate any stored chest items into backpack first
        for (let i = 0; i < cv.data.slots.length; i++) {
          const item = cv.data.slots[i];
          if (!item) continue;
          const moved = addItemToSlots(this.slots, item.itemId, item.count, {
            lockId: item.lockId,
            keyColor: item.keyColor,
            keyColorName: item.keyColorName,
          });
          item.count -= moved;
          if (item.count <= 0) cv.data.slots[i] = null;
        }
        const stillHasItems = cv.data.slots.some((s) => s !== null);
        if (stillHasItems) {
          entry.data.hp = 5;
          this.sendNet({ type: 'world:upsert_chest', chest: cv.data });
          this.pushToast('Zwolnij miejsce w plecaku na przedmioty ze skrzyni!', 'warn');
          this.emitSnapshot();
          return;
        }
        this.destroyProp('chest', id, CHEST_TIER_INFO[tier].itemId, point);
        return;
      }
      entry.data.hp = curHp - dmg;
      this.sendNet({ type: 'world:upsert_chest', chest: cv.data });
      this.emitSnapshot();
      return;
    }

    if (kind === 'lantern') {
      const lv = entry as LanternVisual;
      const itemId: PlaceableBuildId =
        lv.data.kind === 'standing_torch' ? 'standing_torch' : 'lantern';
      sound.playRockHit(itemId === 'lantern');
      this.spawnParticles(point, itemId === 'lantern' ? '#df9348' : '#8f6234', 5);
      if (curHp - dmg <= 0) {
        this.destroyProp('lantern', id, itemId, point);
        return;
      }
      entry.data.hp = curHp - dmg;
      this.sendNet({ type: 'world:upsert_lantern', lantern: lv.data });
      this.emitSnapshot();
      return;
    }

    if (kind === 'campfire') {
      const cfv = entry as CampfireVisual;
      sound.playWoodHit();
      this.spawnParticles(point, '#8c6038', 5);
      if (curHp - dmg <= 0) {
        this.destroyProp('campfire', id, 'campfire', point);
        return;
      }
      entry.data.hp = curHp - dmg;
      this.sendNet({ type: 'world:upsert_campfire', campfire: cfv.data });
      this.emitSnapshot();
      return;
    }

    const sv = entry as StationVisual;
    if (sv.data.type === 'workbench') sound.playWoodHit();
    else sound.playRockHit(sv.data.type === 'anvil');
    this.spawnParticles(
      point,
      sv.data.type === 'workbench' ? '#9e6b3b' : '#858077',
      5
    );
    if (curHp - dmg <= 0) {
      this.destroyProp('station', id, sv.data.type, point);
      return;
    }
    entry.data.hp = curHp - dmg;
    this.sendNet({ type: 'world:upsert_station', station: sv.data });
    this.emitSnapshot();
  }

  private destroyProp(
    kind: 'chest' | 'lantern' | 'station' | 'campfire',
    id: string,
    itemId: PlaceableBuildId,
    point: THREE.Vector3
  ): void {
    const group =
      kind === 'chest'
        ? this.chests.get(id)?.group
        : kind === 'lantern'
        ? this.lanterns.get(id)?.group
        : kind === 'station'
        ? this.stations.get(id)?.group
        : this.campfires.get(id)?.group;
    if (!group) return;

    disposePropGroup(group);
    this.scene.remove(group);
    if (kind === 'chest') {
      if (this.activeChestId === id) this.activeChestId = null;
      this.chests.delete(id);
      this.sendNet({ type: 'world:remove_chest', id });
    } else if (kind === 'lantern') {
      this.lanterns.delete(id);
      this.sendNet({ type: 'world:remove_lantern', id });
    } else if (kind === 'station') {
      this.stations.delete(id);
      this.sendNet({ type: 'world:remove_station', id });
    } else {
      this.campfires.delete(id);
      this.sendNet({ type: 'world:remove_campfire', id });
    }

    const refunds: string[] = [];
    for (const ing of PLACEABLE_BUILD_COSTS[itemId]) {
      const back = Math.max(1, Math.floor(ing.count / 2));
      const added = addItemToSlots(this.slots, ing.itemId, back);
      if (added > 0) refunds.push(`+${added} ${ITEMS[ing.itemId].name}`);
    }
    sound.playDemolish();
    this.spawnParticles(point, '#c2b29a', 12);
    this.pushToast(
      refunds.length > 0
        ? `Zniszczono ${ITEMS[itemId].name} (${refunds.join(', ')})`
        : `Zniszczono ${ITEMS[itemId].name}`,
      'neutral'
    );
    this.emitSnapshot();
  }

  // ==================== CRAFTING STATIONS ====================

  private spawnStation(data: StationData): StationVisual {
    const sv = createStationVisual(data);
    this.scene.add(sv.group);
    this.stations.set(data.id, sv);
    return sv;
  }

  private tryPlaceStation(
    point: THREE.Vector3,
    type: StationType,
    rotY = this.yaw + Math.PI,
    allowCraft = false
  ): void {
    let craftedFromRaw = false;
    if (!this.isCreative && !removeItemFromSlots(this.slots, type, 1)) {
      if (!allowCraft) return;
      const req = PLACEABLE_STATION_REQUIREMENTS[type];
      const avail = this.getAvailableStations();
      if (req && !avail.includes(req)) {
        this.pushToast(`Wymagana stacja w pobliżu: ${STATION_LABELS[req]}`, 'warn');
        return;
      }
      const cost = PLACEABLE_BUILD_COSTS[type];
      if (!hasIngredients(this.slots, cost)) return;
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
      craftedFromRaw = true;
    }

    const id = `station_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: StationData = {
      id,
      type,
      x: point.x,
      y: point.y,
      z: point.z,
      rotY,
      hp: PROP_MAX_HP,
      maxHp: PROP_MAX_HP,
    };
    this.spawnStation(data);
    this.sendNet({ type: 'world:upsert_station', station: data });
    sound.playBuild();
    this.pushToast(
      craftedFromRaw
        ? `Postawiono: ${STATION_LABELS[type]} (z surowców)`
        : `Postawiono: ${STATION_LABELS[type]} · [E] użyj`,
      'gain'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private openStationCrafting(type: StationType): void {
    this.cancelEditMode();
    this.cancelFishing();
    this.activeStation = type;
    this.screen = 'station';
    this.keys.clear();
    this.mouseDownLeft = false;
    this.exitPointerLock();
    sound.playEditTick();
    this.emitSnapshot();
  }

  public closeStation(): void {
    if (this.screen !== 'station') return;
    this.activeStation = null;
    this.screen = 'playing';
    this.requestPointerLock();
    this.emitSnapshot();
  }

  private tryRemoveStation(stationId: string): void {
    const sv = this.stations.get(stationId);
    if (!sv) return;
    if (!canAddItem(this.slots, sv.data.type, 1)) {
      this.pushToast('Brak miejsca w plecaku na stację', 'warn');
      return;
    }
    disposePropGroup(sv.group);
    this.scene.remove(sv.group);
    this.stations.delete(stationId);
    this.sendNet({ type: 'world:remove_station', id: stationId });
    addItemToSlots(this.slots, sv.data.type, 1);
    sound.playDemolish();
    this.pushToast(`Podniesiono: ${STATION_LABELS[sv.data.type]}`, 'neutral');
    this.emitSnapshot();
  }

  private handleLockOrGlassKey(): void {
    const buildGroups = Array.from(this.builds.values()).map((b) => b.group);
    const hit = this.raycastCenter(INTERACT_RANGE, buildGroups);
    if (!hit) return;

    if (hit.object.userData.kind === 'window_slot') {
      this.tryToggleWindowGlass(
        hit.object.userData.buildId as string,
        hit.object.userData.tileIndex as number,
        false
      );
      return;
    }

    if (hit.object.userData.kind === 'build') {
      const bId = hit.object.userData.buildId as string;
      const bVis = this.builds.get(bId);
      if (bVis && hasPieceVariants(bVis.data.type)) {
        const nextVar = (((bVis.data.variant ?? 0) + 1) % 3) as PieceVariant;
        bVis.data.variant = nextVar;
        rebuildPieceVisual(bVis, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
        this.sendNet({ type: 'world:upsert_build', build: bVis.data });
        sound.playEditTick();
        this.pushToast(
          `Styl (${PIECE_LABELS[bVis.data.type]}): ${getPieceVariantLabel(bVis.data.type, nextVar)}`,
          'neutral'
        );
        this.emitSnapshot();
        return;
      }
    }

    if (hit.object.userData.kind !== 'door') return;

    const buildId = hit.object.userData.buildId as string;
    const visual = this.builds.get(buildId);
    if (!visual || !visual.data.door.hasDoor) return;
    const door = visual.data.door;

    // 1. Add new golden lock (requires holding gold & having 5 gold)
    if (door.lockId === null) {
      const held = this.slots[this.selectedHotbar];
      if (!held || held.itemId !== 'gold') {
        this.pushToast(`Weź złoto w rękę (${LOCK_GOLD_COST} szt.), aby dodać zamek`, 'warn');
        return;
      }
      if (countItem(this.slots, 'gold') < LOCK_GOLD_COST) {
        this.pushToast(`Potrzebujesz ${LOCK_GOLD_COST} złota na zamek`, 'warn');
        return;
      }
      // Verify we can store the newly minted key (note: removing 5 gold might free a slot)
      const sim = this.slots.map((s) => (s ? { ...s } : null));
      removeItemFromSlots(sim, 'gold', LOCK_GOLD_COST);
      if (!canAddItem(sim, 'key', 1)) {
        this.pushToast('Zwolnij 1 slot w ekwipunku na kluczyk!', 'warn');
        return;
      }

      removeItemFromSlots(this.slots, 'gold', LOCK_GOLD_COST);
      const lockId = this.nextLockId++;
      const color = getKeyColorForId(lockId);

      door.lockId = lockId;
      door.keyColor = color.hex;
      door.keyColorName = color.name;
      door.keyInserted = false;
      door.ownerId = this.localPlayerId;

      addItemToSlots(this.slots, 'key', 1, {
        lockId,
        keyColor: color.hex,
        keyColorName: color.name,
      });

      rebuildPieceVisual(visual, this.buildMats, false);
      this.sendNet({ type: 'world:upsert_build', build: visual.data });
      this.recordStat('locksInstalled', 1);
      sound.playLockInstall();
      this.pushToast(
        `Dodano zamek #${lockId} (${color.name}) · Otrzymano klucz #${lockId}`,
        'gold'
      );
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    // 2. Insert or remove matching key into/from lock (owner-only mode)
    if (door.keyInserted) {
      if (door.ownerId !== this.localPlayerId) {
        sound.playLockedDenied();
        this.pushToast('Ten klucz należy do innego gracza', 'warn');
        return;
      }
      if (!canAddItem(this.slots, 'key', 1)) {
        this.pushToast('Brak miejsca w ekwipunku na wyjęcie klucza', 'warn');
        return;
      }
      door.keyInserted = false;
      addItemToSlots(this.slots, 'key', 1, {
        lockId: door.lockId,
        keyColor: door.keyColor ?? undefined,
        keyColorName: door.keyColorName ?? undefined,
      });
      rebuildPieceVisual(visual, this.buildMats, false);
      this.sendNet({ type: 'world:upsert_build', build: visual.data });
      sound.playLockToggle();
      this.pushToast(`Wyjęto klucz #${door.lockId} z zamka`, 'gold');
      this.updateHeldItemVisual();
      this.emitSnapshot();
    } else {
      const keyIdx = findKeySlotIndex(this.slots, door.lockId);
      if (keyIdx === -1) {
        sound.playLockedDenied();
        this.pushToast(`Potrzebujesz klucza #${door.lockId}, aby wsadzić go do zamka`, 'warn');
        return;
      }
      this.slots[keyIdx] = null;
      door.keyInserted = true;
      door.ownerId = this.localPlayerId;
      rebuildPieceVisual(visual, this.buildMats, false);
      this.sendNet({ type: 'world:upsert_build', build: visual.data });
      sound.playLockToggle();
      this.pushToast(`Klucz #${door.lockId} w zamku — tylko Ty otwierasz te drzwi`, 'gold');
      this.updateHeldItemVisual();
      this.emitSnapshot();
    }
  }

  // ==================== FARMING ====================

  private tryTillFarmland(point: THREE.Vector3): void {
    const snapX = snapToPropGrid(point.x);
    const snapZ = snapToPropGrid(point.z);
    if (!isGrasslandAt(snapX, snapZ)) {
      this.pushToast('Pole uprawne możesz zrobić tylko na trawiastej ziemi', 'warn');
      return;
    }
    const y = getBaseTerrainHeight(snapX, snapZ);
    if (this.isGridCellOccupied(snapX, y, snapZ)) {
      this.pushToast('To pole siatki jest już zajęte', 'neutral');
      return;
    }
    const id = `farm_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: FarmPlotData = {
      id,
      x: snapX,
      y,
      z: snapZ,
      state: 'tilled',
      growth: 0,
      cropType: 'wheat',
    };
    this.spawnFarmPlot(data);
    this.sendNet({ type: 'world:upsert_farm', farm: data });
    sound.playTill();
    this.spawnParticles(new THREE.Vector3(snapX, y + 0.1, snapZ), '#5c3f28', 8);
    this.pushToast('Utworzono pole uprawne · Zasadź nasiona', 'gain');
    this.emitSnapshot();
  }

  private spawnFarmPlot(data: FarmPlotData): void {
    const group = new THREE.Group();
    group.position.set(data.x, data.y + 0.04, data.z);

    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.16, 1.92),
      new THREE.MeshStandardMaterial({
        map: this.textures.farmland,
        roughness: 0.95,
        metalness: 0,
      })
    );
    soil.receiveShadow = true;
    soil.userData = { kind: 'farm', farmId: data.id };
    group.add(soil);

    // Subtle wooden border pegs fitted inside 2.0m grid cell
    const borderMat = new THREE.MeshStandardMaterial({ color: '#6b4829', roughness: 0.88 });
    const edgeA = new THREE.BoxGeometry(1.98, 0.14, 0.07);
    const edgeB = new THREE.BoxGeometry(0.07, 0.14, 1.98);
    for (const s of [-1, 1]) {
      const m1 = new THREE.Mesh(edgeA, borderMat);
      m1.position.set(0, 0.02, s * 0.955);
      m1.userData = { kind: 'farm', farmId: data.id };
      group.add(m1);
      const m2 = new THREE.Mesh(edgeB, borderMat);
      m2.position.set(s * 0.955, 0.02, 0);
      m2.userData = { kind: 'farm', farmId: data.id };
      group.add(m2);
    }

    const stage1 = new THREE.Group();
    const stage2 = new THREE.Group();
    const stage3 = new THREE.Group();

    const cropType: WheatVariety = data.cropType ?? 'wheat';
    data.cropType = cropType;
    const palette = CROP_VISUAL_COLORS[cropType];

    const sproutMat = new THREE.MeshStandardMaterial({ color: '#6fa842', roughness: 0.85 });
    const greenMat = new THREE.MeshStandardMaterial({ color: '#5b9637', roughness: 0.82 });
    const stalkMat = new THREE.MeshStandardMaterial({ color: palette.stalk, roughness: 0.72 });
    const earMat = new THREE.MeshStandardMaterial({ color: palette.ear, roughness: 0.62 });

    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const px = c * 0.52;
        const pz = r * 0.52;

        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 5), sproutMat);
        sp.position.set(px, 0.18, pz);
        sp.userData = { kind: 'farm', farmId: data.id };
        stage1.add(sp);

        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.58, 5), greenMat);
        st.position.set(px, 0.36, pz);
        st.userData = { kind: 'farm', farmId: data.id };
        stage2.add(st);

        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.92, 5), stalkMat);
        stalk.position.set(px, 0.52, pz);
        stalk.userData = { kind: 'farm', farmId: data.id };
        stage3.add(stalk);

        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.18, 3, 5), earMat);
        ear.position.set(px, 0.98, pz);
        ear.userData = { kind: 'farm', farmId: data.id };
        stage3.add(ear);
      }
    }

    group.add(stage1, stage2, stage3);
    this.scene.add(group);

    const fv: FarmVisual = { data, group, stage1, stage2, stage3, stalkMat, earMat };
    this.syncFarmStageVisibility(fv);
    this.farms.set(data.id, fv);
  }

  private syncFarmStageVisibility(fv: FarmVisual): void {
    const { state, growth } = fv.data;
    const palette = CROP_VISUAL_COLORS[fv.data.cropType ?? 'wheat'];
    fv.stalkMat.color.set(palette.stalk);
    fv.earMat.color.set(palette.ear);
    fv.stage1.visible = state === 'growing' && growth < 0.5;
    fv.stage2.visible = state === 'growing' && growth >= 0.5;
    fv.stage3.visible = state === 'mature';
  }

  private tryPlantSeed(farmId: string, seedItemId: ItemId = 'seeds'): void {
    const fv = this.farms.get(farmId);
    if (!fv || fv.data.state !== 'tilled') return;
    const cropType = SEED_TO_CROP[seedItemId] ?? 'wheat';
    const actualSeedId = SEED_TO_CROP[seedItemId] ? seedItemId : 'seeds';
    if (!removeItemFromSlots(this.slots, actualSeedId, 1)) {
      this.pushToast(`Brak: ${ITEMS[actualSeedId].name}`, 'warn');
      return;
    }
    fv.data.cropType = cropType;
    fv.data.state = 'growing';
    fv.data.growth = 0;
    this.syncFarmStageVisibility(fv);
    this.sendNet({ type: 'world:upsert_farm', farm: fv.data });
    sound.playPickup();
    this.pushToast(`Zasadzono: ${CROP_LABELS[cropType]}!`, 'gain');
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private harvestFarm(fv: FarmVisual): void {
    const cropType: WheatVariety = fv.data.cropType ?? 'wheat';
    const cropItemId: ItemId =
      cropType === 'wheat_gold' ? 'wheat_gold' : cropType === 'wheat_rye' ? 'wheat_rye' : 'wheat';
    const seedItemId = CROP_TO_SEED[cropType];
    if (!canAddItem(this.slots, cropItemId, 1)) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }
    const bonuses = this.getUpgradeBonuses();
    const extraCrop = bonuses.doubleDropChance > 0 && Math.random() < bonuses.doubleDropChance ? 1 : 0;
    const added = addItemToSlots(this.slots, cropItemId, 2 + extraCrop);
    // Strict 50/50 roll: 50% chance to receive 2 or 3 seeds, 50% chance for 0 seeds
    let seedBonus = 0;
    if (Math.random() < 0.5) {
      const seedRoll = Math.random() < 0.5 ? 2 : 3;
      seedBonus = addItemToSlots(this.slots, seedItemId, seedRoll);
    }
    fv.data.state = 'tilled';
    fv.data.growth = 0;
    this.syncFarmStageVisibility(fv);
    this.sendNet({ type: 'world:upsert_farm', farm: fv.data });
    this.recordStat('cropsHarvested', 1);
    this.grantXp(6);
    sound.playPickup();
    this.spawnParticles(fv.group.position, CROP_VISUAL_COLORS[cropType].ear, 10);
    this.pushToast(
      seedBonus > 0
        ? `+${added} ${ITEMS[cropItemId].name} · +${seedBonus} ${ITEMS[seedItemId].name}`
        : `+${added} ${ITEMS[cropItemId].name}`,
      cropType === 'wheat_gold' ? 'gold' : 'gain'
    );
    this.emitSnapshot();
  }

  // ==================== FISHING ====================

  private handleFishingClick(): void {
    if (this.fishingState === 'idle') {
      const hit = this.raycastCenter(FISH_RANGE, [this.waterMesh, ...this.terrainMeshes]);
      if (!hit || hit.object.userData.kind !== 'water') {
        this.pushToast('Wyceluj wędką w wodę (jezioro lub ocean)', 'neutral');
        return;
      }
      this.swingTimer = 0.28;
      this.bobberPos.copy(hit.point);
      this.bobberPos.y = WATER_LEVEL;
      this.bobberGroup.position.copy(this.bobberPos);
      this.bobberGroup.visible = true;
      this.bobberRipple.position.set(this.bobberPos.x, WATER_LEVEL + 0.04, this.bobberPos.z);
      this.bobberRipple.visible = true;
      this.fishingLine.visible = true;
      this.fishingState = 'waiting';
      this.fishingZone = isLakeWaterAt(hit.point.x, hit.point.z) ? 'lake' : 'ocean';
      this.fishTimer = 3.0 + Math.random() * 3.8;
      sound.playSplash(false);
      this.spawnParticles(this.bobberPos, '#e2f4fa', 6);
      this.pushToast(
        this.fishingZone === 'lake'
          ? 'Zarzucono wędkę (Jezioro) — czekaj na branie...'
          : 'Zarzucono wędkę (Ocean) — czekaj na branie...',
        'neutral'
      );
      this.emitSnapshot();
    } else if (this.fishingState === 'waiting') {
      this.cancelFishing();
      this.pushToast('Zwinąłeś żyłkę zbyt wcześnie', 'neutral');
      this.emitSnapshot();
    } else if (this.fishingState === 'bite') {
      this.swingTimer = 0.3;
      const zone = this.fishingZone ?? 'ocean';
      const drop = rollFishDrop(zone);
      const def = ITEMS[drop.itemId];
      const added = addItemToSlots(this.slots, drop.itemId, 1);
      this.cancelFishing();
      if (added > 0) {
        this.recordStat('fishCaught', 1);
        this.grantXp(10);
        sound.playCatch();
        let treasureNote = '';
        if (zone === 'ocean') {
          const r = Math.random();
          if (r < 0.16 && addItemToSlots(this.slots, 'pearl', 1) > 0) {
            this.recordStat('valuablesFound', 1);
            treasureNote = ' · +1 Perła morska!';
          } else if (r < 0.28 && addItemToSlots(this.slots, 'amber', 1) > 0) {
            this.recordStat('valuablesFound', 1);
            treasureNote = ' · +1 Bursztyn!';
          }
        }
        const isRare = drop.rarityLabel === 'rzadki' || treasureNote !== '';
        this.pushToast(
          `Złowiono: +1 ${def.name} (${drop.rarityLabel}, +${def.hungerRestore ?? 25} głodu)${treasureNote}`,
          isRare ? 'gold' : 'gain'
        );
      } else {
        this.pushToast('Plecak jest pełny — ryba uciekła!', 'warn');
      }
      this.emitSnapshot();
    }
  }

  private cancelFishing(): void {
    this.fishingState = 'idle';
    this.fishingZone = null;
    this.fishTimer = 0;
    this.bobberGroup.visible = false;
    this.bobberRipple.visible = false;
    this.fishingLine.visible = false;
  }

  // ==================== HELD VIEWMODEL ====================

  private updateHeldItemVisual(): void {
    const slot = this.slots[this.selectedHotbar];
    const torchActive =
      !this.buildMode &&
      (slot?.itemId === 'torch' || slot?.itemId === 'resin_torch') &&
      !this.isUnderwater;
    this.handTorchLight.intensity = torchActive ? (slot?.itemId === 'resin_torch' ? 20 : 14) : 0;

    const key = this.buildMode
      ? `BUILD:${this.buildMaterial}`
      : slot
      ? `${slot.itemId}:${slot.keyColor ?? ''}`
      : 'EMPTY';
    if (key === this.currentHandKey) return;
    this.currentHandKey = key;

    while (this.handRoot.children.length > 0) {
      const c = this.handRoot.children[0];
      this.handRoot.remove(c);
      c.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          m.geometry?.dispose();
          (m.material as THREE.Material)?.dispose();
        }
      });
    }

    const g = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: '#8d6239', roughness: 0.82 });

    if (this.buildMode) {
      // Compact blueprint & hammer
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.22, 0.02),
        new THREE.MeshStandardMaterial({ color: '#2c6e9b', roughness: 0.55 })
      );
      pad.position.set(-0.04, 0.02, 0);
      pad.rotation.set(-0.35, -0.3, 0.08);
      g.add(pad);

      const border = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.18, 0.024),
        new THREE.MeshStandardMaterial({ color: '#7cc6f0', roughness: 0.5 })
      );
      border.position.copy(pad.position);
      border.rotation.copy(pad.rotation);
      g.add(border);
      this.handRoot.add(g);
      return;
    }

    if (!slot) {
      // Subtle empty hand silhouette
      const hand = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.11, 0.24),
        new THREE.MeshStandardMaterial({ color: '#d7b08c', roughness: 0.85 })
      );
      hand.position.set(0.04, -0.06, 0.08);
      g.add(hand);
      this.handRoot.add(g);
      return;
    }

    const id: ItemId = slot.itemId;

    const headColors: Partial<Record<ItemId, { c: string; m: number; r: number; guard?: string }>> = {
      hatchet: { c: '#9e978d', m: 0.08, r: 0.82 },
      axe_stone: { c: '#868077', m: 0.1, r: 0.78 },
      axe_copper: { c: '#cf7139', m: 0.8, r: 0.28 },
      axe_iron: { c: '#a4b2be', m: 0.88, r: 0.22 },
      axe_obsidian: { c: '#291a3d', m: 0.55, r: 0.16, guard: '#9d4edd' },
      pick_starter: { c: '#9e978d', m: 0.08, r: 0.82 },
      pick_stone: { c: '#868077', m: 0.1, r: 0.78 },
      pick_copper: { c: '#cf7139', m: 0.8, r: 0.28 },
      pick_iron: { c: '#a4b2be', m: 0.88, r: 0.22 },
      pick_obsidian: { c: '#291a3d', m: 0.55, r: 0.16, guard: '#9d4edd' },
      hoe: { c: '#8c857c', m: 0.14, r: 0.75 },
      sword_stone: { c: '#868077', m: 0.12, r: 0.7, guard: '#6b4725' },
      sword_copper: { c: '#cf7139', m: 0.82, r: 0.25, guard: '#966539' },
      sword_iron: { c: '#c4d0da', m: 0.92, r: 0.16, guard: '#e5b83b' },
      sword_gold: { c: '#f2c64b', m: 0.96, r: 0.12, guard: '#a66d32' },
      sword_obsidian: { c: '#261738', m: 0.62, r: 0.14, guard: '#b55cff' },
    };

    const leatherMat = new THREE.MeshStandardMaterial({ color: '#5c361d', roughness: 0.88 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#e5b83b', metalness: 0.88, roughness: 0.22 });

    if (id === 'flint_spear') {
      const spearGroup = new THREE.Group();
      spearGroup.rotation.x = 0.22;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, 1.28, 7), woodMat);
      shaft.position.y = 0.18;
      const lashing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.09, 7), leatherMat);
      lashing.position.y = 0.76;
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.044, 0.24, 4),
        new THREE.MeshStandardMaterial({ color: '#464d54', roughness: 0.34, metalness: 0.28, flatShading: true })
      );
      head.scale.set(0.85, 1, 0.45);
      head.position.y = 0.92;
      spearGroup.add(shaft, lashing, head);
      g.add(spearGroup);
    } else if (id.startsWith('sword_')) {
      const spec = headColors[id]!;
      const swordGroup = new THREE.Group();
      swordGroup.rotation.x = 0.24;

      // Pommel & leather-wrapped grip
      const pommel = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.032, 0),
        new THREE.MeshStandardMaterial({ color: spec.guard ?? '#eec044', metalness: 0.86, roughness: 0.24 })
      );
      pommel.position.y = -0.175;
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.2, 8), leatherMat);
      grip.position.y = -0.065;
      for (let r = 0; r < 3; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 5, 10), brassMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.12 + r * 0.05;
        swordGroup.add(ring);
      }

      // Winged crossguard + side bosses + hilt gem
      const guardMat = new THREE.MeshStandardMaterial({
        color: spec.guard ?? '#eec044',
        metalness: 0.84,
        roughness: 0.24,
      });
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.03, 0.042), guardMat);
      guard.position.y = 0.045;
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.046), guardMat);
        wing.position.set(side * 0.11, 0.056, 0);
        wing.rotation.z = side * 0.42;
        const boss = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), guardMat);
        boss.position.set(side * 0.13, 0.066, 0);
        swordGroup.add(wing, boss);
      }
      if (id === 'sword_iron' || id === 'sword_gold' || id === 'sword_obsidian') {
        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.017, 0),
          new THREE.MeshStandardMaterial({
            color: id === 'sword_gold' ? '#ff9d2e' : id === 'sword_obsidian' ? '#d47aff' : '#6be0ff',
            emissive: id === 'sword_gold' ? '#b3540c' : id === 'sword_obsidian' ? '#7b2cbf' : '#1b7a99',
            emissiveIntensity: 0.72,
            roughness: 0.15,
          })
        );
        gem.position.set(0, 0.045, 0.025);
        swordGroup.add(gem);
      }

      // Tapered double-edged blade + fuller spine + beveled tip
      const bladeMat = new THREE.MeshStandardMaterial({
        color: spec.c,
        metalness: spec.m,
        roughness: spec.r,
        flatShading: true,
      });
      const edgeMat = new THREE.MeshStandardMaterial({
        color: id === 'sword_gold' ? '#fff3a8' : id === 'sword_iron' ? '#eef5fb' : id === 'sword_obsidian' ? '#a663cc' : '#dfdcd6',
        metalness: Math.min(0.95, spec.m + 0.12),
        roughness: Math.max(0.1, spec.r - 0.12),
      });
      const bladeLower = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.28, 0.016), bladeMat);
      bladeLower.position.y = 0.2;
      const bladeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.26, 0.013), bladeMat);
      bladeUpper.position.y = 0.46;
      const bladeSpine = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.5, 0.023), edgeMat);
      bladeSpine.position.y = 0.31;
      const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 4), edgeMat);
      bladeTip.scale.set(0.85, 1, 0.35);
      bladeTip.rotation.y = Math.PI / 4;
      bladeTip.position.y = 0.65;

      swordGroup.add(pommel, grip, guard, bladeLower, bladeUpper, bladeSpine, bladeTip);
      g.add(swordGroup);
    } else if (id === 'hatchet' || id.startsWith('axe_')) {
      const axeGroup = new THREE.Group();
      axeGroup.rotation.x = 0.28;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.62, 8), woodMat);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.025, 0.04, 8), leatherMat);
      knob.position.y = -0.3;
      const spec = headColors[id]!;
      const headMat = new THREE.MeshStandardMaterial({
        color: spec.c,
        metalness: spec.m,
        roughness: spec.r,
      });
      const socket = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.09, 0.075), headMat);
      socket.position.set(0, 0.23, 0);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.12), headMat);
      neck.position.set(0, 0.22, -0.075);
      const bevel = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.16, 0.08),
        new THREE.MeshStandardMaterial({
          color: id === 'axe_iron' ? '#eef5fb' : spec.c,
          metalness: Math.min(0.95, spec.m + 0.15),
          roughness: Math.max(0.12, spec.r - 0.12),
        })
      );
      bevel.position.set(0, 0.21, -0.14);
      axeGroup.add(handle, knob, socket, neck, bevel);
      g.add(axeGroup);
    } else if (id.startsWith('pick_')) {
      const pickGroup = new THREE.Group();
      pickGroup.rotation.x = 0.28;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.026, 0.66, 8), woodMat);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.15, 8), leatherMat);
      grip.position.y = -0.22;
      const spec = headColors[id]!;
      const headMat = new THREE.MeshStandardMaterial({
        color: spec.c,
        metalness: spec.m,
        roughness: spec.r,
      });
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.072, 0.085), headMat);
      hub.position.y = 0.26;
      const frontSpike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 4), headMat);
      frontSpike.rotation.x = -Math.PI / 2 - 0.24;
      frontSpike.position.set(0, 0.24, -0.14);
      const rearChisel = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.18, 4), headMat);
      rearChisel.rotation.x = Math.PI / 2 + 0.22;
      rearChisel.position.set(0, 0.24, 0.12);
      pickGroup.add(handle, grip, hub, frontSpike, rearChisel);
      g.add(pickGroup);
    } else if (id === 'hoe') {
      const hoeGroup = new THREE.Group();
      hoeGroup.rotation.x = 0.3;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.66, 7), woodMat);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 6), brassMat);
      collar.position.y = 0.27;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.028, 0.15),
        new THREE.MeshStandardMaterial({ color: '#9ea8b2', metalness: 0.72, roughness: 0.34 })
      );
      blade.position.set(0, 0.28, -0.06);
      blade.rotation.x = 0.48;
      hoeGroup.add(handle, collar, blade);
      g.add(hoeGroup);
    } else if (id === 'fishing_rod') {
      const rodGroup = new THREE.Group();
      rodGroup.rotation.x = -0.82;
      const cork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.028, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: '#c89b63', roughness: 0.9 })
      );
      cork.position.y = -0.22;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.021, 1.15, 7), woodMat);
      pole.position.y = 0.34;
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.032, 10), brassMat);
      reel.rotation.z = Math.PI / 2;
      reel.position.set(0.032, -0.06, -0.02);
      const bob = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 6),
        new THREE.MeshStandardMaterial({ color: '#e25241', roughness: 0.4 })
      );
      bob.position.set(0, 0.85, -0.1);
      rodGroup.add(cork, pole, reel, bob);
      g.add(rodGroup);
    } else if (id === 'key') {
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#eec146',
        metalness: 0.92,
        roughness: 0.2,
      });
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 12), goldMat);
      bow.position.set(0, 0.04, 0.06);
      g.add(bow);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.16), goldMat);
      shaft.position.set(0, 0.04, -0.06);
      g.add(shaft);
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.04), goldMat);
      tooth.position.set(0, 0.01, -0.11);
      g.add(tooth);
      if (slot.keyColor) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.024, 8, 8),
          new THREE.MeshBasicMaterial({ color: slot.keyColor })
        );
        dot.position.set(0, 0.095, 0.06);
        g.add(dot);
      }
    } else if (id === 'gold' || id === 'iron' || id === 'copper') {
      const c = id === 'gold' ? '#ebc042' : id === 'copper' ? '#cf7139' : '#9aa8b4';
      const ingot = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.08, 0.11),
        new THREE.MeshStandardMaterial({ color: c, metalness: 0.88, roughness: 0.22 })
      );
      ingot.rotation.set(0.25, -0.4, 0.1);
      g.add(ingot);
    } else if (id === 'bread' || id === 'bread_gold' || id === 'bread_rye') {
      const loafCol =
        id === 'bread_gold' ? '#eab63e' : id === 'bread_rye' ? '#7a5230' : '#c88c42';
      const loaf = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.14, 4, 8),
        new THREE.MeshStandardMaterial({ color: loafCol, roughness: 0.84 })
      );
      loaf.rotation.set(0.2, 0.5, Math.PI / 2);
      g.add(loaf);
    } else if (id === 'pearl' || id === 'amber' || id === 'ancient_coin') {
      const gemGeo =
        id === 'pearl'
          ? new THREE.SphereGeometry(0.085, 10, 8)
          : id === 'ancient_coin'
          ? new THREE.CylinderGeometry(0.09, 0.09, 0.024, 10)
          : new THREE.DodecahedronGeometry(0.095, 0);
      const gemMat = new THREE.MeshStandardMaterial({
        color: id === 'pearl' ? '#f5f2e9' : id === 'ancient_coin' ? '#e5b842' : '#e08422',
        metalness: id === 'ancient_coin' ? 0.9 : id === 'pearl' ? 0.35 : 0.12,
        roughness: id === 'pearl' ? 0.15 : id === 'amber' ? 0.22 : 0.25,
        emissive: id === 'amber' ? '#5e2c04' : '#000000',
        emissiveIntensity: 0.35,
      });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      if (id === 'ancient_coin') gem.rotation.x = Math.PI / 2 - 0.3;
      g.add(gem);
    } else if (id === 'bone') {
      const bMat = new THREE.MeshStandardMaterial({ color: '#e6dfd0', roughness: 0.72 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.26, 6), bMat);
      shaft.rotation.z = 0.7;
      g.add(shaft);
    } else if (
      id === 'fish' ||
      id === 'fish_perch' ||
      id === 'fish_carp' ||
      id === 'fish_pike' ||
      id === 'fish_herring' ||
      id === 'fish_cod' ||
      id === 'fish_tuna' ||
      id === 'cooked_fish'
    ) {
      const fishColors: Record<string, string> = {
        fish: '#6b9eb3',
        fish_perch: '#6f8f4e',
        fish_carp: '#d69a3a',
        fish_pike: '#3e7f5a',
        fish_herring: '#9fc5d6',
        fish_cod: '#527e9e',
        fish_tuna: '#2c4c7c',
        cooked_fish: '#a65d2e',
      };
      const fMat = new THREE.MeshStandardMaterial({
        color: fishColors[id] ?? '#6b9eb3',
        roughness: id === 'cooked_fish' ? 0.72 : 0.32,
        metalness: id === 'cooked_fish' ? 0.05 : 0.28,
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), fMat);
      body.scale.set(0.45, 0.72, id === 'fish_pike' ? 2.0 : id === 'fish_tuna' ? 1.85 : 1.6);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 4), fMat);
      tail.rotation.x = Math.PI / 2;
      tail.position.z = 0.19;
      g.add(body, tail);
    } else if (id === 'glass') {
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.24, 0.02),
        new THREE.MeshStandardMaterial({
          color: '#c2e6f2',
          transparent: true,
          opacity: 0.55,
          roughness: 0.08,
          metalness: 0.2,
        })
      );
      pane.rotation.set(0.15, -0.35, 0);
      g.add(pane);
    } else if (id === 'chest' || id === 'chest_copper' || id === 'chest_iron') {
      const bodyCol =
        id === 'chest_iron' ? '#515a63' : id === 'chest_copper' ? '#6e4526' : '#8f5e32';
      const bandCol =
        id === 'chest_iron' ? '#8d99a6' : id === 'chest_copper' ? '#cf6f39' : '#4e555c';
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.16),
        new THREE.MeshStandardMaterial({
          color: bodyCol,
          roughness: id === 'chest_iron' ? 0.45 : 0.78,
          metalness: id === 'chest_iron' ? 0.6 : 0.05,
        })
      );
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.165, 0.165),
        new THREE.MeshStandardMaterial({ color: bandCol, metalness: 0.8, roughness: 0.32 })
      );
      const clasp = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.05, 0.175),
        new THREE.MeshStandardMaterial({ color: '#ecc044', metalness: 0.88, roughness: 0.25 })
      );
      box.rotation.y = -0.35;
      band.rotation.y = -0.35;
      clasp.rotation.y = -0.35;
      g.add(box, band, clasp);
    } else if (id === 'lantern') {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.15, 6),
        new THREE.MeshStandardMaterial({
          color: '#ffe8a3',
          emissive: '#ffaa3b',
          emissiveIntensity: 1.6,
        })
      );
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.08, 6),
        new THREE.MeshStandardMaterial({ color: '#c96c37', metalness: 0.78, roughness: 0.32 })
      );
      cap.position.y = 0.11;
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.1, 0.04, 6),
        brassMat
      );
      base.position.y = -0.09;
      g.add(core, cap, base);
    } else if (id === 'campfire') {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.025, 5, 8),
        new THREE.MeshStandardMaterial({ color: '#757068', roughness: 0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.05;
      const logA = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.24, 6), woodMat);
      logA.rotation.set(0.7, 0.3, 0.4);
      const logB = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.24, 6), woodMat);
      logB.rotation.set(-0.7, -0.3, -0.4);
      const ember = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.14, 5),
        new THREE.MeshStandardMaterial({
          color: '#ff8a2b',
          emissive: '#ff5d16',
          emissiveIntensity: 1.5,
        })
      );
      ember.position.y = 0.04;
      g.add(ring, logA, logB, ember);
    } else if (
      id === 'workbench' ||
      id === 'furnace' ||
      id === 'anvil' ||
      id === 'tailor' ||
      id === 'boatyard' ||
      id === 'boat'
    ) {
      const col =
        id === 'workbench'
          ? '#9c6c3b'
          : id === 'furnace'
          ? '#78736b'
          : id === 'tailor'
          ? '#b8503c'
          : id === 'boatyard'
          ? '#87572d'
          : id === 'boat'
          ? '#a87846'
          : '#4a535d';
      const box = new THREE.Mesh(
        id === 'boat' ? new THREE.BoxGeometry(0.16, 0.08, 0.28) : new THREE.BoxGeometry(0.22, 0.16, 0.18),
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: id === 'anvil' ? 0.35 : 0.85,
          metalness: id === 'anvil' ? 0.8 : 0.05,
        })
      );
      box.rotation.y = -0.3;
      g.add(box);
    } else if (id === 'bow') {
      const bowGroup = new THREE.Group();
      bowGroup.rotation.y = 0.25;
      const limbUpper = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.017, 6, 12, Math.PI * 0.45),
        woodMat
      );
      limbUpper.rotation.z = -0.05;
      const limbLower = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.017, 6, 12, Math.PI * 0.45),
        woodMat
      );
      limbLower.rotation.z = -Math.PI * 0.48;
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.11, 7), leatherMat);
      grip.position.set(0.25, 0, 0);
      const stringMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, 0.52, 4),
        new THREE.MeshStandardMaterial({ color: '#e6decb', roughness: 0.9 })
      );
      stringMesh.position.set(-0.02, 0, 0);
      const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.42, 5), woodMat);
      arrowShaft.rotation.z = Math.PI / 2;
      arrowShaft.position.set(0.16, 0.01, 0);
      const arrowTip = new THREE.Mesh(
        new THREE.ConeGeometry(0.016, 0.05, 4),
        new THREE.MeshStandardMaterial({ color: '#b4c0ca', metalness: 0.88, roughness: 0.22 })
      );
      arrowTip.rotation.z = -Math.PI / 2;
      arrowTip.position.set(0.38, 0.01, 0);
      bowGroup.add(limbUpper, limbLower, grip, stringMesh, arrowShaft, arrowTip);
      g.add(bowGroup);
    } else if (id === 'arrow' || id === 'arrow_fire' || id === 'arrow_obsidian') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.5, 5), woodMat);
      shaft.rotation.x = Math.PI / 2 - 0.35;
      g.add(shaft);
      const tipMat =
        id === 'arrow_fire'
          ? new THREE.MeshStandardMaterial({ color: '#ff8e2b', emissive: '#ff5100', emissiveIntensity: 1.6, roughness: 0.25 })
          : id === 'arrow_obsidian'
          ? new THREE.MeshStandardMaterial({ color: '#381e54', metalness: 0.62, roughness: 0.18 })
          : new THREE.MeshStandardMaterial({ color: '#9aa4ad', metalness: 0.85, roughness: 0.28 });
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), tipMat);
      tip.rotation.x = Math.PI / 2 - 0.35;
      tip.position.set(0, 0.09, -0.24);
      g.add(tip);
    } else if (id === 'torch' || id === 'resin_torch' || id === 'standing_torch') {
      const isResin = id === 'resin_torch';
      const tGroup = new THREE.Group();
      tGroup.rotation.x = 0.28;
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.029, id === 'standing_torch' ? 0.62 : 0.46, 7),
        woodMat
      );
      const sconce = new THREE.Mesh(
        new THREE.CylinderGeometry(0.044, 0.03, 0.06, 7),
        new THREE.MeshStandardMaterial({ color: '#50565c', metalness: 0.72, roughness: 0.4 })
      );
      sconce.position.y = 0.22;
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.036, 0.09, 7),
        isResin
          ? new THREE.MeshStandardMaterial({ color: '#d98c2b', roughness: 0.45 })
          : leatherMat
      );
      wrap.position.y = 0.27;
      const flameOuter = new THREE.Mesh(
        new THREE.ConeGeometry(isResin ? 0.062 : 0.052, isResin ? 0.18 : 0.15, 6),
        new THREE.MeshStandardMaterial({
          color: isResin ? '#ffd15c' : '#ff9c38',
          emissive: isResin ? '#ff781f' : '#ff5d14',
          emissiveIntensity: isResin ? 2.8 : 2.3,
        })
      );
      flameOuter.position.y = 0.36;
      const flameInner = new THREE.Mesh(
        new THREE.ConeGeometry(0.028, 0.09, 5),
        new THREE.MeshStandardMaterial({
          color: '#fff1a6',
          emissive: '#ffd24d',
          emissiveIntensity: 2.6,
        })
      );
      flameInner.position.y = 0.34;
      tGroup.add(stick, sconce, wrap, flameOuter, flameInner);
      g.add(tGroup);
    } else if (
      id === 'armor_leather' ||
      id === 'armor_iron' ||
      id === 'armor_fur' ||
      id === 'desert_cloak' ||
      id === 'armor_chitin'
    ) {
      const mat = new THREE.MeshStandardMaterial({
        color:
          id === 'armor_chitin'
            ? '#472c4a'
            : id === 'armor_iron'
            ? '#7b8794'
            : id === 'armor_fur'
            ? '#cfc3b0'
            : id === 'desert_cloak'
            ? '#d9ba7b'
            : '#7c4c28',
        metalness: id === 'armor_iron' ? 0.84 : id === 'armor_chitin' ? 0.45 : 0.04,
        roughness: id === 'armor_iron' || id === 'armor_chitin' ? 0.32 : 0.88,
      });
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.14), mat);
      vest.rotation.y = -0.35;
      g.add(vest);
    } else if (id === 'water_flask') {
      const flaskGroup = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), leatherMat);
      body.scale.set(1.05, 1.12, 0.72);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.035, 8), brassMat);
      rim.position.y = 0.115;
      const cork = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.022, 0.04, 7),
        new THREE.MeshStandardMaterial({ color: '#c8a87a', roughness: 0.85 })
      );
      cork.position.y = 0.145;
      flaskGroup.add(body, rim, cork);
      g.add(flaskGroup);
    } else if (id === 'bandage') {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.12, 10),
        new THREE.MeshStandardMaterial({ color: '#f2eee4', roughness: 0.88 })
      );
      roll.rotation.z = 0.4;
      const cross = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.13, 0.04),
        new THREE.MeshStandardMaterial({ color: '#c83434', roughness: 0.7 })
      );
      cross.rotation.z = 0.4;
      g.add(roll, cross);
    } else if (id === 'mushroom_stew' || id === 'herbal_tea') {
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.07, 0.1, 8),
        woodMat
      );
      const liquid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.02, 8),
        new THREE.MeshStandardMaterial({
          color: id === 'herbal_tea' ? '#6cb868' : '#b8683c',
          roughness: 0.32,
        })
      );
      liquid.position.y = 0.045;
      g.add(bowl, liquid);
    } else if (isNewHeldWeapon(id)) {
      const nw = createNewHeldWeaponMesh(id);
      if (nw) g.add(nw);
    } else if (id === 'pirate_pistol') {
      const pistol = createPiratePistolMesh();
      pistol.position.set(0.02, -0.02, -0.14);
      g.add(pistol);
    } else if (id === 'shovel_wood' || id === 'shovel_iron') {
      const shovel = createShovelMesh(id === 'shovel_iron' ? 'iron' : 'wood');
      shovel.rotation.set(0.28, -0.25, -0.18);
      shovel.position.set(0.05, -0.08, -0.06);
      g.add(shovel);
    } else if (id === 'treasure_map') {
      const parchment = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.24, 0.015),
        new THREE.MeshStandardMaterial({ color: '#e6cfa0', roughness: 0.9 })
      );
      parchment.rotation.set(-0.35, -0.25, 0.06);
      const xMat = new THREE.MeshBasicMaterial({ color: '#c92a2a' });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.02), xMat);
      b1.rotation.z = Math.PI / 4;
      b1.position.set(0.05, 0.02, 0.008);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.02), xMat);
      b2.rotation.z = -Math.PI / 4;
      b2.position.set(0.05, 0.02, 0.008);
      parchment.add(b1, b2);
      g.add(parchment);
    } else if (id === 'spyglass') {
      const tubeA = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.036, 0.2, 10),
        woodMat
      );
      tubeA.rotation.x = Math.PI / 2;
      tubeA.position.z = -0.02;
      const tubeB = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.034, 0.16, 10),
        brassMat
      );
      tubeB.rotation.x = Math.PI / 2;
      tubeB.position.z = -0.17;
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.014, 10),
        new THREE.MeshStandardMaterial({
          color: '#7fd0f5',
          roughness: 0.1,
          metalness: 0.35,
          transparent: true,
          opacity: 0.8,
        })
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.z = -0.25;
      g.add(tubeA, tubeB, lens);
    } else if (id === 'jerky' || id === 'smoked_meat') {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.23, 0.05),
        new THREE.MeshStandardMaterial({ color: id === 'smoked_meat' ? '#4f2217' : '#6b3222', roughness: 0.78 })
      );
      strip.rotation.set(0.2, -0.3, 0.25);
      g.add(strip);
    } else if (
      id === 'bed' ||
      id === 'rain_barrel' ||
      id === 'beehive' ||
      id === 'spike_trap' ||
      id === 'bear_trap' ||
      id === 'ward_brazier' ||
      id === 'fish_trap' ||
      id === 'drying_rack' ||
      id === 'smokehouse' ||
      id === 'hunter_totem'
    ) {
      const col =
        id === 'bed'
          ? '#9c3b33'
          : id === 'rain_barrel'
          ? '#4b7a99'
          : id === 'beehive'
          ? '#d8b46a'
          : id === 'ward_brazier'
          ? '#a86f38'
          : id === 'hunter_totem'
          ? '#d9843b'
          : id === 'smokehouse'
          ? '#665b53'
          : id === 'fish_trap'
          ? '#9c7844'
          : id === 'drying_rack'
          ? '#7a4f28'
          : '#5a636d';
      const box = new THREE.Mesh(
        id === 'rain_barrel' || id === 'fish_trap' || id === 'ward_brazier' || id === 'hunter_totem'
          ? new THREE.CylinderGeometry(0.1, 0.095, 0.22, 8)
          : new THREE.BoxGeometry(0.22, 0.12, 0.22),
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: id === 'ward_brazier' || id === 'bear_trap' ? 0.42 : 0.78,
          metalness: id === 'ward_brazier' || id === 'bear_trap' ? 0.65 : 0.04,
        })
      );
      box.rotation.y = -0.35;
      g.add(box);
    } else if (id === 'paraglider') {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.05, 0.16),
        new THREE.MeshStandardMaterial({ color: '#d96b38', roughness: 0.72 })
      );
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.055, 0.17),
        new THREE.MeshStandardMaterial({ color: '#f2dfb8', roughness: 0.75 })
      );
      wing.rotation.set(0.25, -0.35, 0.15);
      trim.rotation.copy(wing.rotation);
      g.add(wing, trim);
    } else if (id === 'milk') {
      const jug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.09, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: '#c4864b', roughness: 0.75 })
      );
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.058, 0.02, 8),
        new THREE.MeshStandardMaterial({ color: '#fbfaf5', roughness: 0.35 })
      );
      top.position.y = 0.11;
      g.add(jug, top);
    } else if (id === 'egg' || id === 'cooked_egg') {
      const eggMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 7),
        new THREE.MeshStandardMaterial({
          color: id === 'cooked_egg' ? '#f7d972' : '#f3ead8',
          roughness: 0.65,
        })
      );
      eggMesh.scale.set(0.85, 1.18, 0.85);
      g.add(eggMesh);
    } else if (id === 'wool') {
      const tuft = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({ color: '#f5f1e6', roughness: 0.96, flatShading: true })
      );
      g.add(tuft);
    } else if (id === 'whetstone') {
      const stoneMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.055, 0.085),
        new THREE.MeshStandardMaterial({ color: '#707880', roughness: 0.65, flatShading: true })
      );
      stoneMesh.rotation.set(0.15, -0.3, 0.1);
      g.add(stoneMesh);
    } else if (id === 'healing_potion' || id === 'antidote_salve') {
      const isSalve = id === 'antidote_salve';
      const flask = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 7),
        new THREE.MeshStandardMaterial({
          color: isSalve ? '#39a86b' : '#d92948',
          emissive: new THREE.Color(isSalve ? '#165e38' : '#661020'),
          emissiveIntensity: 0.45,
          roughness: 0.24,
        })
      );
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.03, 0.065, 8),
        new THREE.MeshStandardMaterial({ color: isSalve ? '#d4b88c' : '#b5d6e6', roughness: 0.35 })
      );
      neck.position.y = 0.09;
      g.add(flask, neck);
    } else if (id === 'crystal_shard') {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: '#63e3ff',
          emissive: new THREE.Color('#198fb8'),
          emissiveIntensity: 0.75,
          roughness: 0.15,
          metalness: 0.2,
        })
      );
      shard.scale.set(0.7, 1.45, 0.7);
      g.add(shard);
    } else if (id === 'boat_sloop' || id === 'boat_galleon' || id === 'boat_upgrade_2' || id === 'boat_upgrade_3') {
      const miniHull = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.07, 0.28),
        new THREE.MeshStandardMaterial({
          color: id === 'boat_galleon' || id === 'boat_upgrade_3' ? '#4c3220' : '#784b26',
          roughness: 0.78,
        })
      );
      const miniSail = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.18, 0.015),
        new THREE.MeshStandardMaterial({
          color: id === 'boat_galleon' || id === 'boat_upgrade_3' ? '#1e3554' : '#f2ead8',
          roughness: 0.84,
        })
      );
      miniSail.position.y = 0.12;
      g.add(miniHull, miniSail);
    } else {
      const colMap: Partial<Record<ItemId, string>> = {
        pebble: '#9f998e',
        flint: '#454a52',
        resin: '#d98c2b',
        sulfur: '#ebd034',
        obsidian: '#3a1f5c',
        wolf_fang: '#efe8d5',
        chitin: '#4d2b4f',
        stone: '#7f7a72',
        coal: '#24272c',
        ore_copper: '#bf6c3b',
        ore_iron: '#7f8c96',
        ore_gold: '#d8ab38',
        wood: '#9c6e40',
        grass: '#689840',
        seeds: '#bfa258',
        seeds_gold: '#efc548',
        seeds_rye: '#8c9c6b',
        wheat: '#e4be4d',
        wheat_gold: '#f7d254',
        wheat_rye: '#b39a5b',
        berries: '#a8224a',
        herbs: '#5fb86c',
        swamp_herb: '#48a898',
        mushroom: '#b5572c',
        honey: '#f2ab1d',
        raw_meat: '#b83c38',
        cooked_meat: '#854626',
        leather: '#7d4d2a',
      };
      const block = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: colMap[id] ?? '#c2b59e',
          roughness: id === 'coal' ? 0.92 : id === 'obsidian' ? 0.2 : id.startsWith('ore_') ? 0.48 : 0.85,
          metalness: id.startsWith('ore_') || id === 'obsidian' ? 0.55 : 0,
          flatShading: true,
        })
      );
      g.add(block);
    }

    this.handRoot.add(g);
  }

  // ==================== PARTICLES & TOASTS ====================

  private spawnParticles(origin: THREE.Vector3, colorHex: string, count: number): void {
    const limit = this.isSoftwareGl ? Math.min(3, count) : count;
    for (let i = 0; i < limit; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.8 });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(origin);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 4.2,
        1.8 + Math.random() * 3.0,
        (Math.random() - 0.5) * 4.2
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.45 + Math.random() * 0.25, maxLife: 0.7 });
    }
  }

  private pushToast(text: string, tone: ToastMessage['tone']): void {
    const id = this.toastSeq++;
    this.toasts = [...this.toasts.slice(-3), { id, text, tone }];
    window.setTimeout(() => {
      if (this.disposed) return;
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.emitSnapshot();
    }, 2600);
  }

  // ==================== DAY / NIGHT CYCLE ====================

  private updateSkyAndLights(dt: number): void {
    if (this.screen === 'playing' && !this.isMultiplayer) {
      this.timeOfDay += dt / DAY_CYCLE_SECONDS;
      if (this.timeOfDay >= 1) {
        this.timeOfDay -= 1;
        this.dayCount += 1;
        this.achievements.stats.daysSurvived = Math.max(
          this.achievements.stats.daysSurvived,
          this.dayCount
        );
        this.evaluateAchievements();
      }
    }

    // 0.25 = dawn, 0.5 = noon, 0.75 = dusk, 0 = midnight
    const sunAngle = (this.timeOfDay - 0.25) * Math.PI * 2;
    const sunSin = Math.sin(sunAngle);
    const sunCos = Math.cos(sunAngle);

    const orbitR = 165;
    const sx = sunCos * orbitR;
    const sy = sunSin * orbitR;
    const sz = -48;

    this.sunDisc.position.set(this.playerPos.x + sx, sy, this.playerPos.z + sz);
    this.moonDisc.position.set(this.playerPos.x - sx, -sy, this.playerPos.z - sz);
    const isOvercast = this.weather === 'rain' || this.weather === 'storm' || this.weather === 'snow';
    this.sunDisc.visible = sy > -20 && !isOvercast;
    this.moonDisc.visible = -sy > -20 && !isOvercast;

    const isNightSky = sunSin < -0.06;
    const isBloodMoon = isNightSky && this.dayCount >= 2 && this.dayCount % 4 === 0;
    this.isBloodMoon = isBloodMoon;
    const moonMat = this.moonDisc.material as THREE.MeshBasicMaterial;
    if (moonMat) {
      moonMat.color.set(isBloodMoon ? '#ff4a38' : '#eef4ff');
    }

    // True pitch darkness at night vs warm daylight + weather overcast
    const cNight = _v1.set(isBloodMoon ? 0.045 : 0.014, isBloodMoon ? 0.012 : 0.02, isBloodMoon ? 0.018 : 0.042);
    const cDawn = _v2.set(0.95, 0.65, 0.46);
    const cDay = _v3.set(0.68, 0.85, 0.95);

    const dayFactor = THREE.MathUtils.clamp((sunSin + 0.15) / 0.55, 0, 1);
    const horizonGlow = Math.exp(-Math.pow(sunSin / 0.24, 2));
    const overcastDim =
      this.weather === 'storm'
        ? 0.52
        : this.weather === 'rain'
        ? 0.68
        : this.weather === 'snow'
        ? 0.78
        : this.weather === 'breeze'
        ? 0.9
        : 1;

    this.scene.environmentIntensity =
      THREE.MathUtils.lerp(0.03, 0.42, dayFactor) * overcastDim + this.lightningFlash * 0.45;

    const r = THREE.MathUtils.lerp(cNight.x, cDay.x, dayFactor);
    const g = THREE.MathUtils.lerp(cNight.y, cDay.y, dayFactor);
    const b = THREE.MathUtils.lerp(cNight.z, cDay.z, dayFactor);
    _skyTmp.setRGB(
      THREE.MathUtils.lerp(r, cDawn.x, horizonGlow * 0.68),
      THREE.MathUtils.lerp(g, cDawn.y, horizonGlow * 0.68),
      THREE.MathUtils.lerp(b, cDawn.z, horizonGlow * 0.68)
    );
    if (isBloodMoon) {
      _skyTmp.lerp(_color.set('#3d0d12'), 0.42 * (1 - dayFactor));
    }
    if (isOvercast) {
      const tint =
        this.weather === 'storm' ? '#25313d' : this.weather === 'snow' ? '#a6bac9' : '#4a5c6b';
      _skyTmp.lerp(_color.set(tint), 0.62 * dayFactor + 0.2);
    }
    if (this.lightningFlash > 0.02) {
      _skyTmp.lerp(_color.set('#dcebff'), Math.min(0.85, this.lightningFlash));
    }

    if (this.isUnderwater) {
      // Deep aquatic blue-teal tint & dense underwater visibility fog
      _skyTmp.set('#144761').multiplyScalar(0.25 + dayFactor * 0.75);
      (this.scene.background as THREE.Color).copy(_skyTmp);
      const fog = this.scene.fog as THREE.FogExp2;
      fog.color.copy(_skyTmp);
      fog.density = 0.036;
    } else {
      (this.scene.background as THREE.Color).copy(_skyTmp);
      _fogTmp.copy(_skyTmp).lerp(_color.set('#efe4d2'), dayFactor * 0.22 * overcastDim);
      if (this.weather === 'snow') {
        _fogTmp.lerp(_color.set('#d9e7f0'), 0.38);
      }
      if (this.frostSeverity > 0.02) {
        _fogTmp.lerp(_color.set('#cfe4f2'), this.frostSeverity * 0.42);
      }
      const fog = this.scene.fog as THREE.FogExp2;
      fog.color.copy(_fogTmp);
      const weatherFog =
        this.weather === 'storm'
          ? 0.011
          : this.weather === 'rain'
          ? 0.0075
          : this.weather === 'snow'
          ? 0.0055
          : 0;
      fog.density = 0.0019 + (1 - dayFactor) * 0.0038 + weatherFog + this.frostSeverity * 0.015;
    }

    // Stars visible only at dusk/night above water in clear weather
    const starMat = this.stars.material as THREE.PointsMaterial;
    starMat.opacity =
      this.isUnderwater || isOvercast
        ? 0
        : THREE.MathUtils.clamp((-sunSin + 0.05) * 1.6, 0, 0.94);
    this.stars.position.set(this.playerPos.x, 0, this.playerPos.z);

    // Keep key directional light aimed at player from either sun (day) or faint moon (night)
    if (sunSin >= -0.05) {
      this.sunLight.position.set(
        this.playerPos.x + sunCos * 75,
        Math.max(12, sunSin * 90),
        this.playerPos.z - 28
      );
      _sunColor.set('#fff3d9').lerp(_color.set('#ffae6b'), horizonGlow * 0.72);
      this.sunLight.color.copy(_sunColor);
      this.sunLight.intensity =
        (0.35 + dayFactor * 1.65) * (this.isUnderwater ? 0.65 : 1) * overcastDim +
        this.lightningFlash * 2.2;
    } else {
      // Faint cool moonlight (or crimson during Blood Moon)
      this.sunLight.position.set(
        this.playerPos.x - sunCos * 75,
        Math.max(18, -sunSin * 80),
        this.playerPos.z + 28
      );
      this.sunLight.color.set(
        this.lightningFlash > 0.1 ? '#d8e8ff' : isBloodMoon ? '#d9483b' : '#7a9ad0'
      );
      this.sunLight.intensity =
        (this.isUnderwater ? 0.04 : (isBloodMoon ? 0.13 : 0.075) * overcastDim) +
        this.lightningFlash * 2.4;
    }
    this.sunLight.target.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);

    this.hemiLight.color
      .set('#d9ecff')
      .lerp(_color.set(isBloodMoon ? '#381216' : '#142038'), 1 - dayFactor);
    this.hemiLight.groundColor
      .set('#7a6850')
      .lerp(_color.set(isBloodMoon ? '#14080a' : '#0a0c12'), 1 - dayFactor);
    this.hemiLight.intensity = (0.045 + dayFactor * 0.82) * overcastDim + this.lightningFlash * 0.8;
  }

  private getTimeLabels(): { timeLabel: string; phaseLabel: string } {
    const totalMinutes = Math.floor(this.timeOfDay * 24 * 60) % (24 * 60);
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    let phaseLabel = 'Noc';
    if (this.timeOfDay >= 0.21 && this.timeOfDay < 0.31) phaseLabel = 'Świt';
    else if (this.timeOfDay >= 0.31 && this.timeOfDay < 0.68) phaseLabel = 'Dzień';
    else if (this.timeOfDay >= 0.68 && this.timeOfDay < 0.79) phaseLabel = 'Zachód';
    return { timeLabel: `${hh}:${mm}`, phaseLabel };
  }

  // ==================== BOATS & SAILING ====================

  private spawnBoat(data: BoatData): BoatVisual {
    const bv = createBoatVisual(data, this.buildMats);
    this.scene.add(bv.group);
    this.boats.set(data.id, bv);
    return bv;
  }

  private getBoatDeckAt(x: number, z: number): { boat: BoatVisual; y: number } | null {
    for (const bv of this.boats.values()) {
      const m = getBoatDeckMetrics(bv.data.tier ?? 1);
      const dx = x - bv.data.x;
      const dz = z - bv.data.z;
      // Exact inverse Three.js +Y rotation (matches world = M_y(rotY) * local)
      const cosR = Math.cos(bv.data.rotY);
      const sinR = Math.sin(bv.data.rotY);
      const lx = dx * cosR - dz * sinR;
      const lz = dx * sinR + dz * cosR;
      if (Math.abs(lx) <= m.halfWidth + 0.35 && lz >= m.minZ - 0.3 && lz <= m.maxZ + 0.3) {
        const waveY = getWaterSurfaceY(bv.data.x, bv.data.z, this.elapsedSeconds, 1 + this.waterUniforms.uStorm.value);
        const dy = lz >= m.sternDeckMinZ ? m.sternDeckY : m.deckY;
        return { boat: bv, y: waveY + dy };
      }
    }
    return null;
  }

  private tryPlaceBoat(
    point: THREE.Vector3,
    rotY = this.yaw + Math.PI,
    allowCraft = false,
    boatItemId: PlaceableBuildId = 'boat'
  ): void {
    const tier: BoatTier = getBoatTierFromItemId(boatItemId) ?? 1;
    const itemId: PlaceableBuildId =
      tier === 3 ? 'boat_galleon' : tier === 2 ? 'boat_sloop' : 'boat';
    let craftedFromRaw = false;
    if (!this.isCreative && !removeItemFromSlots(this.slots, itemId, 1)) {
      if (!allowCraft) return;
      const req = PLACEABLE_STATION_REQUIREMENTS[itemId];
      const avail = this.getAvailableStations();
      if (req && !avail.includes(req)) {
        this.pushToast(`Wymagana stacja w pobliżu: ${STATION_LABELS[req]}`, 'warn');
        return;
      }
      const cost = PLACEABLE_BUILD_COSTS[itemId];
      if (!hasIngredients(this.slots, cost)) return;
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
      craftedFromRaw = true;
    }

    const maxHp = getBoatMaxHp(tier);
    const id = `boat_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: BoatData = {
      id,
      tier,
      x: point.x,
      z: point.z,
      rotY,
      hp: maxHp,
      maxHp,
    };
    this.spawnBoat(data);
    this.sendNet({ type: 'world:upsert_boat', boat: data });
    this.grantXp(tier * 10);
    sound.playSplash(true);
    const label = getBoatTierLabel(tier);
    this.pushToast(
      craftedFromRaw
        ? `Zwodowano: ${label} (z surowców) · [E] wsiądź`
        : `Zwodowano: ${label} · [E] wsiądź i płyń`,
      'gold'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private getBoatCrewMap(boatId: string): Map<number, string> {
    const map = new Map<number, string>();
    if (this.activeBoatId === boatId) {
      map.set(this.boatSeatIndex, this.localPlayerName);
    }
    for (const rp of this.remotePlayers.values()) {
      if (rp.state.isSailing && rp.state.sailingBoatId === boatId) {
        const sIdx = rp.state.boatSeatIndex ?? 0;
        if (!map.has(sIdx)) {
          map.set(sIdx, rp.state.name);
        }
      }
    }
    return map;
  }

  private getBoatSeatWorldPos(bv: BoatVisual, seatIdx: number, outPos: THREE.Vector3): THREE.Vector3 {
    const tier: BoatTier = bv.data.tier ?? 1;
    const seats = getBoatSeatOffsets(tier);
    const seat = seats[Math.min(seatIdx, seats.length - 1)] ?? seats[0];
    const cos = Math.cos(bv.data.rotY);
    const sin = Math.sin(bv.data.rotY);
    const wx = bv.data.x + seat.lx * cos + seat.lz * sin;
    const wz = bv.data.z - seat.lx * sin + seat.lz * cos;
    outPos.set(wx, bv.group.position.y + seat.ly, wz);
    return outPos;
  }

  private getTargetBoatIdForCannon(): string | null {
    if (this.activeBoatId !== null) return this.activeBoatId;
    const boatRoots = Array.from(this.boats.values()).map((b) => b.group);
    if (boatRoots.length === 0) return null;
    const hit = this.raycastCenter(11.5, boatRoots);
    if (hit && hit.object.userData.kind === 'boat') {
      return hit.object.userData.boatId as string;
    }
    return null;
  }

  private tryMountBoatCannon(boatId: string, allowCraft: boolean): boolean {
    const bv = this.boats.get(boatId);
    if (!bv) return false;
    const tier: BoatTier = bv.data.tier ?? 1;
    const maxCannons = getBoatMaxCannons(tier);
    const current = bv.data.cannons ? [...bv.data.cannons] : [];
    if (current.length >= maxCannons) {
      this.pushToast(
        `${getBoatTierLabel(tier)} ma już komplet armat (${maxCannons}/${maxCannons})!`,
        'warn'
      );
      return false;
    }
    const defs = getBoatCannonMounts(tier);
    const nextMount = defs.find((d) => !current.some((c) => c.mountIndex === d.mountIndex));
    if (!nextMount) return false;

    if (!this.isCreative && !removeItemFromSlots(this.slots, 'ship_cannon', 1)) {
      if (!allowCraft) {
        this.pushToast('Brak armaty pokładowej w ekwipunku!', 'warn');
        return false;
      }
      const req = PLACEABLE_STATION_REQUIREMENTS.ship_cannon;
      const avail = this.getAvailableStations();
      if (req && !avail.includes(req)) {
        this.pushToast(`Wymagana stacja w pobliżu: ${STATION_LABELS[req]}`, 'warn');
        return false;
      }
      const cost = PLACEABLE_BUILD_COSTS.ship_cannon;
      if (!hasIngredients(this.slots, cost)) {
        const costText = cost.map((i) => `${i.count}× ${ITEMS[i.itemId].name}`).join(', ');
        this.pushToast(`Brak zasobów: ${costText}`, 'warn');
        return false;
      }
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
    }

    const newSlot: BoatCannonSlot = { mountIndex: nextMount.mountIndex, side: nextMount.side };
    bv.data.cannons = [...current, newSlot];
    syncBoatCannons(bv, bv.data.cannons);
    this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
    sound.playBuild();
    this.grantXp(18);
    const sideLabel =
      nextMount.side === 'port' ? 'lewej burcie' : nextMount.side === 'starboard' ? 'prawej burcie' : 'dziobie';
    this.pushToast(
      `Zamontowano armatę na ${sideLabel} (${bv.data.cannons.length}/${maxCannons})! [Spacja] Ogień`,
      'gold'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
    return true;
  }

  private computeBoatAimSide(bv: BoatVisual): BoatCannonSide {
    const tier: BoatTier = bv.data.tier ?? 1;
    if (tier === 1) return 'bow';
    const lookX = -Math.sin(this.yaw);
    const lookZ = -Math.cos(this.yaw);
    // Boat right (+X local) in world is (cos(rotY), -sin(rotY))
    const rightX = Math.cos(bv.data.rotY);
    const rightZ = -Math.sin(bv.data.rotY);
    const sideDot = lookX * rightX + lookZ * rightZ;
    return sideDot >= 0 ? 'starboard' : 'port';
  }

  private fireShipCannons(): void {
    if (!this.activeBoatId) return;
    const bv = this.boats.get(this.activeBoatId);
    if (!bv) return;
    if (bv.cannonNodes.length === 0) {
      this.pushToast('Ten statek nie ma armat! Wytwórz Armatę pokładową na Kowadle.', 'neutral');
      return;
    }
    if (this.boatCannonCooldown > 0) return;

    const aimSide = this.computeBoatAimSide(bv);
    let firingNodes = bv.cannonNodes.filter((cn) => cn.slot.side === aimSide);
    if (firingNodes.length === 0) {
      // Fallback: if only opposite side has cannons mounted, fire available cannons
      firingNodes = [bv.cannonNodes[0]];
    }

    const ammoCount = countItem(this.slots, 'cannonball');
    if (!this.isCreative && ammoCount <= 0) {
      this.pushToast('Brak kul armatnich! Wytwórz je na Kowadle.', 'warn');
      return;
    }
    if (!this.isCreative && ammoCount < firingNodes.length) {
      firingNodes = firingNodes.slice(0, ammoCount);
    }
    if (!this.isCreative) {
      removeItemFromSlots(this.slots, 'cannonball', firingNodes.length);
    }

    this.boatCannonCooldown = 1.65;
    this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.32);
    this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.036);
    sound.playCannonFire();

    // Compute world aim point along camera center ray (~68m out) so cannons converge neatly on crosshair
    const lookDir = new THREE.Vector3();
    this.camera.getWorldDirection(lookDir);
    const aimPoint = this.camera.position.clone().addScaledVector(lookDir, 68);

    bv.group.updateMatrixWorld(true);
    const speed = 48;
    for (const cn of firingNodes) {
      cn.recoilTimer = 0.36;
      const origin = new THREE.Vector3();
      cn.muzzleNode.getWorldPosition(origin);
      const barrelDir = new THREE.Vector3(0, 0, -1);
      const worldQuat = new THREE.Quaternion();
      cn.barrelPivot.getWorldQuaternion(worldQuat);
      barrelDir.applyQuaternion(worldQuat).normalize();

      // Blend barrel forward direction with camera aim target (allowing elevation & slight horizontal lead)
      const toAim = aimPoint.clone().sub(origin);
      const aimDist = Math.max(12, Math.min(85, toAim.length()));
      toAim.normalize();
      const horizontalDot = barrelDir.x * toAim.x + barrelDir.z * toAim.z;
      const launchDir =
        horizontalDot > 0.25
          ? barrelDir.clone().lerp(toAim, 0.72).normalize()
          : barrelDir.clone();

      const vx = launchDir.x * speed;
      const vy = launchDir.y * speed + Math.min(7.5, aimDist * 0.11);
      const vz = launchDir.z * speed;

      const ballMesh = createCannonballMesh();
      ballMesh.position.copy(origin);
      this.scene.add(ballMesh);
      this.cannonballs.push({
        mesh: ballMesh,
        pos: origin.clone(),
        vel: new THREE.Vector3(vx, vy, vz),
        life: 4.5,
        fromLocal: true,
        sourceBoatId: bv.data.id,
        shooterTeam: this.localTeam,
        shooterName: this.localPlayerName,
      });

      this.spawnParticles(origin, '#ff9f43', 10);
      this.spawnParticles(origin, '#d8d5cf', 8);

      this.sendNet({
        type: 'cannon:fire',
        boatId: bv.data.id,
        mountIndex: cn.slot.mountIndex,
        ox: origin.x,
        oy: origin.y,
        oz: origin.z,
        vx,
        vy,
        vz,
      });
    }
    this.emitSnapshot();
  }

  private spawnRemoteCannonball(msg: Extract<ServerToClientMessage, { type: 'cannon:fired' }>): void {
    const bv = this.boats.get(msg.boatId);
    if (bv) {
      const node = bv.cannonNodes.find((cn) => cn.slot.mountIndex === msg.mountIndex);
      if (node) node.recoilTimer = 0.36;
    }
    const origin = new THREE.Vector3(msg.ox, msg.oy, msg.oz);
    sound.playCannonFire();
    this.spawnParticles(origin, '#ff9f43', 8);
    const ballMesh = createCannonballMesh();
    ballMesh.position.copy(origin);
    this.scene.add(ballMesh);
    this.cannonballs.push({
      mesh: ballMesh,
      pos: origin,
      vel: new THREE.Vector3(msg.vx, msg.vy, msg.vz),
      life: 4.5,
      fromLocal: false,
      sourceBoatId: msg.boatId,
      shooterTeam: 'none',
      shooterName: msg.shooterName,
    });
  }

  private updateCannonballs(dt: number): void {
    for (const bv of this.boats.values()) {
      for (const cn of bv.cannonNodes) {
        if (cn.recoilTimer > 0) {
          cn.recoilTimer = Math.max(0, cn.recoilTimer - dt);
          const ratio = cn.recoilTimer / 0.36;
          cn.barrelPivot.position.z = 0.24 * Math.sin(ratio * Math.PI);
        } else if (cn.barrelPivot.position.z !== 0) {
          cn.barrelPivot.position.z = 0;
        }
      }
    }

    for (let i = this.cannonballs.length - 1; i >= 0; i--) {
      const cb = this.cannonballs[i];
      cb.life -= dt;
      if (cb.life <= 0) {
        disposePropGroup(cb.mesh);
        this.scene.remove(cb.mesh);
        this.cannonballs.splice(i, 1);
        continue;
      }

      cb.vel.y -= 14.5 * dt;
      cb.pos.addScaledVector(cb.vel, dt);
      cb.mesh.position.copy(cb.pos);

      let impacted = false;

      if (cb.fromLocal) {
        // 0. Pirate Ships & Skeleton Crew (exact OBB hitboxes matching monumental ship hull)
        for (const ps of this.pirateShips.values()) {
          if (this.isPointInShipOBB(cb.pos.x, cb.pos.y, cb.pos.z, ps.x, ps.z, ps.rotY, 7.8, 17.5, -0.8, 15.8)) {
            impacted = true;
            sound.playCannonImpact(false);
            this.spawnParticles(cb.pos, '#ff8d3b', 18);
            this.spawnParticles(cb.pos, '#4a3222', 12);
            const cannonB = this.getUpgradeBonuses();
            const cannonMult = cannonB.cannonDmgMult * cannonB.bossDmgMult;
            this.damagePirateShip(ps, Math.round(90 * cannonMult), cb.pos.clone());
            // Splash damage to nearby crew on deck
            for (const c of [...ps.crew]) {
              const cw = new THREE.Vector3();
              c.group.getWorldPosition(cw);
              if (cw.distanceTo(cb.pos) <= 6.5) {
                this.damagePirateCrew(ps, c.id, Math.round(48 * cannonMult), cb.pos.clone());
              }
            }
            break;
          }
        }

        // 0b. Titan Bosses (Kraken head/tentacles, Monstrum, Japanese Dragon)
        if (!impacted && this.tryHitTitanWithSphere(cb.pos, 3.6, Math.round(135 * this.getUpgradeBonuses().cannonDmgMult * this.getUpgradeBonuses().bossDmgMult))) {
          impacted = true;
          sound.playCannonImpact(false);
          this.spawnParticles(cb.pos, '#ffaa44', 18);
        }

        // 1. Player Boats (exact OBB hitbox matching monumental hull scale)
        if (!impacted) {
          for (const bv of this.boats.values()) {
            if (bv.data.id === cb.sourceBoatId) continue;
            const bt: BoatTier = bv.data.tier ?? 1;
            const bBounds = getBoatCombatBounds(bt);
            if (this.isPointInShipOBB(cb.pos.x, cb.pos.y, cb.pos.z, bv.data.x, bv.data.z, bv.data.rotY, bBounds.halfWidth, bBounds.halfLength, bBounds.minY, bBounds.maxY)) {
              impacted = true;
              sound.playCannonImpact(false);
              this.spawnParticles(cb.pos, '#ff8d3b', 16);
              this.spawnParticles(cb.pos, '#8c5a2b', 12);
              this.damageBoat(bv.data.id, 55, cb.pos);
              break;
            }
          }
        }

        // 2. Sharks, Skeletons, Animals, Builds
        if (!impacted) {
          for (const sh of this.sharks.values()) {
            if (sh.group.position.distanceTo(cb.pos) <= 2.6) {
              impacted = true;
              sound.playCannonImpact(true);
              this.attackShark(sh, cb.pos.clone(), 80, true);
              break;
            }
          }
        }
        if (!impacted) {
          for (const sk of this.skeletons.values()) {
            if (sk.retreating) continue;
            if (Math.hypot(sk.group.position.x - cb.pos.x, sk.group.position.z - cb.pos.z) <= 1.8 && Math.abs(cb.pos.y - (sk.group.position.y + 1)) <= 1.6) {
              impacted = true;
              sound.playCannonImpact(false);
              this.attackSkeleton(sk, cb.pos.clone(), Math.round(85 * this.getUpgradeBonuses().cannonDmgMult), true);
              break;
            }
          }
        }
        if (!impacted) {
          for (const an of this.animals.values()) {
            if (an.group.position.distanceTo(cb.pos) <= 1.8) {
              impacted = true;
              sound.playCannonImpact(false);
              this.attackAnimal(an, cb.pos.clone(), 80, true);
              break;
            }
          }
        }
        if (!impacted) {
          for (const b of this.builds.values()) {
            const bx = b.data.gx * CELL_W + CELL_W / 2;
            const bz = b.data.gz * CELL_W + CELL_W / 2;
            const by = getPieceBaseY(b.data) + CELL_H * 0.5;
            if (Math.hypot(bx - cb.pos.x, bz - cb.pos.z) <= 2.4 && Math.abs(by - cb.pos.y) <= 2.0) {
              impacted = true;
              sound.playCannonImpact(false);
              this.spawnParticles(cb.pos, '#ff8d3b', 14);
              this.damageBuild(b.data.id, 75, cb.pos.clone());
              break;
            }
          }
        }
      } else if (cb.fromPirate) {
        // Pirate cannonballs hit player ships with full OBB accuracy
        for (const bv of this.boats.values()) {
          const bt: BoatTier = bv.data.tier ?? 1;
          const bBounds = getBoatCombatBounds(bt);
          if (this.isPointInShipOBB(cb.pos.x, cb.pos.y, cb.pos.z, bv.data.x, bv.data.z, bv.data.rotY, bBounds.halfWidth, bBounds.halfLength, bBounds.minY, bBounds.maxY)) {
            impacted = true;
            sound.playCannonImpact(false);
            this.spawnParticles(cb.pos, '#ff7336', 18);
            this.spawnParticles(cb.pos, '#7c4c27', 12);
            this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.35);
            this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.045);
            const bMax = bv.data.maxHp ?? getBoatMaxHp(bt);
            bv.data.maxHp = bMax;
            bv.data.hp = Math.max(0, (bv.data.hp ?? bMax) - 24);
            if (this.activeBoatId === bv.data.id) {
              this.pushToast(`Piraci trafili w Twój statek! (${Math.ceil(bv.data.hp)}/${bMax} HP)`, 'warn');
              if (bv.data.hp <= 0) {
                this.disembarkBoat();
                this.damageBoat(bv.data.id, 1, cb.pos);
              } else {
                this.applyPlayerDamage(7, 'Kula piracka', { sourcePos: cb.pos, playHurt: true });
              }
            } else {
              this.damageBoat(bv.data.id, 24, cb.pos);
            }
            break;
          }
        }
        if (!impacted && this.playerPos.distanceTo(cb.pos) <= 2.3) {
          impacted = true;
          sound.playCannonImpact(false);
          this.spawnParticles(cb.pos, '#ff7336', 16);
          this.applyPlayerDamage(20, 'Kula piracka', { sourcePos: cb.pos, bleedInflict: 10, woundInflict: 12 });
        }
      }

      // 4. Water / Terrain Impact
      if (!impacted) {
        const waterY = getWaterSurfaceY(cb.pos.x, cb.pos.z, this.elapsedSeconds);
        const groundY = this.getGroundHeight(cb.pos.x, cb.pos.z);
        if (cb.pos.y <= waterY && waterY >= groundY - 0.1) {
          impacted = true;
          sound.playCannonImpact(true);
          this.spawnParticles(new THREE.Vector3(cb.pos.x, waterY + 0.15, cb.pos.z), '#d9f2fc', 18);
        } else if (cb.pos.y <= groundY) {
          impacted = true;
          sound.playCannonImpact(false);
          this.spawnParticles(cb.pos, '#ff8c38', 14);
          this.spawnParticles(cb.pos, '#8c7d6b', 10);
        }
      }

      if (impacted) {
        disposePropGroup(cb.mesh);
        this.scene.remove(cb.mesh);
        this.cannonballs.splice(i, 1);
      }
    }
  }

  // ==================== PIRATE SHIPS, PISTOL & TREASURE MAPS ====================

  private isPointInShipOBB(
    px: number,
    py: number,
    pz: number,
    shipX: number,
    shipZ: number,
    shipRotY: number,
    halfW: number,
    halfL: number,
    minY: number,
    maxY: number
  ): boolean {
    const dx = px - shipX;
    const dz = pz - shipZ;
    const cos = Math.cos(-shipRotY);
    const sin = Math.sin(-shipRotY);
    const lx = dx * cos + dz * sin;
    const lz = -dx * sin + dz * cos;
    return Math.abs(lx) <= halfW && Math.abs(lz) <= halfL && py >= minY && py <= maxY;
  }

  private spawnPirateShips(): void {
    const spawns: { name: string; x: number; z: number; rotY: number; hp: number }[] = [
      { name: 'Czarna Perła', x: 465, z: -325, rotY: 0.7, hp: 460 },
      { name: 'Kościany Korsarz', x: -455, z: 315, rotY: -1.1, hp: 460 },
      { name: 'Krwawa Fregata', x: 515, z: 445, rotY: 2.1, hp: 520 },
      { name: 'Widmo Mórz', x: -680, z: -180, rotY: 1.4, hp: 500 },
      { name: 'Galeon Topielców', x: 640, z: 65, rotY: -2.3, hp: 540 },
    ];
    for (const sp of spawns) {
      if (this.pirateShips.size >= 5) break;
      const already = Array.from(this.pirateShips.values()).some((p) => p.name === sp.name);
      if (already) continue;
      let sx = sp.x;
      let sz = sp.z;
      if (getBaseTerrainHeight(sx, sz) >= WATER_LEVEL - 2.0) {
        sx += 60;
        sz -= 50;
      }
      const id = `pirate_${this.pirateShipSeq++}`;
      const ps = createPirateShipVisual(id, sp.name, sx, sz, sp.rotY, sp.hp);
      this.scene.add(ps.group);
      this.pirateShips.set(id, ps);
    }
  }

  private updatePirateShips(dt: number, elapsed: number): void {
    if (this.pirateShips.size < 5) {
      this.pirateRespawnTimer += dt;
      if (this.pirateRespawnTimer >= 65) {
        this.pirateRespawnTimer = 0;
        this.spawnPirateShips();
      }
    }

    const activeBoat = this.activeBoatId ? this.boats.get(this.activeBoatId) : null;
    const targetX = activeBoat ? activeBoat.data.x : this.playerPos.x;
    const targetZ = activeBoat ? activeBoat.data.z : this.playerPos.z;
    const targetY = activeBoat ? activeBoat.group.position.y + 2.4 : this.playerPos.y + 1.2;

    for (const ps of this.pirateShips.values()) {
      if (ps.hitFlash > 0) {
        ps.hitFlash = Math.max(0, ps.hitFlash - dt);
        ps.hullMat.emissive.set(ps.hitFlash > 0 ? '#a82218' : '#000000');
        ps.hullMat.emissiveIntensity = ps.hitFlash > 0 ? 1.15 : 0;
      }

      const dx = targetX - ps.x;
      const dz = targetZ - ps.z;
      const dist = Math.hypot(dx, dz);

      if (dist <= 165) {
        // Turn broadside toward player ship at combat distance (~65-95m)
        const desiredHeading =
          dist > 82
            ? Math.atan2(-dx, -dz)
            : Math.atan2(-dx, -dz) + Math.PI / 2;
        let diff = desiredHeading - ps.rotY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ps.rotY += THREE.MathUtils.clamp(diff, -0.45 * dt, 0.45 * dt);

        const moveSpeed = dist > 55 ? 6.8 : 2.8;
        const nx = ps.x - Math.sin(ps.rotY) * moveSpeed * dt;
        const nz = ps.z - Math.cos(ps.rotY) * moveSpeed * dt;
        if (getBaseTerrainHeight(nx, nz) < WATER_LEVEL - 2.0) {
          ps.x = nx;
          ps.z = nz;
        }

        // Fire broadside cannonball
        ps.cannonCooldown -= dt;
        if (ps.cannonCooldown <= 0 && dist <= 135) {
          ps.cannonCooldown = 3.2 + Math.random() * 1.1;
          const origin = new THREE.Vector3(ps.x, getWaterSurfaceY(ps.x, ps.z, elapsed) + 3.2, ps.z);
          const flightTime = Math.max(0.45, dist / 46);
          const aimVx = dx / flightTime;
          const aimVz = dz / flightTime;
          const aimVy = (targetY - origin.y + 0.5 * 14.5 * flightTime * flightTime) / flightTime;
          const ballMesh = createCannonballMesh();
          ballMesh.position.copy(origin);
          this.scene.add(ballMesh);
          this.cannonballs.push({
            mesh: ballMesh,
            pos: origin,
            vel: new THREE.Vector3(aimVx, aimVy, aimVz),
            life: 4.8,
            fromLocal: false,
            fromPirate: true,
            sourceBoatId: ps.id,
            shooterTeam: 'none',
            shooterName: ps.name,
          });
          sound.playCannonFire();
          this.spawnParticles(origin, '#ff8e3b', 10);
        }
      } else {
        // Peaceful circular ocean patrol
        ps.patrolAngle += dt * 0.085;
        const nextX = ps.homeX + Math.cos(ps.patrolAngle) * ps.patrolRadius;
        const nextZ = ps.homeZ + Math.sin(ps.patrolAngle) * ps.patrolRadius;
        if (getBaseTerrainHeight(nextX, nextZ) < WATER_LEVEL - 2.0) {
          ps.rotY = Math.atan2(-(nextX - ps.x), -(nextZ - ps.z));
          ps.x = nextX;
          ps.z = nextZ;
        }
      }

      const stormM = 1 + this.waterUniforms.uStorm.value;
      const wy = getWaterSurfaceY(ps.x, ps.z, elapsed, stormM);
      ps.group.position.set(ps.x, wy, ps.z);
      ps.group.rotation.y = ps.rotY;
      ps.hullGroup.rotation.z = Math.sin(elapsed * 1.6 + ps.x * 0.1) * (0.032 + this.waterUniforms.uStorm.value * 0.045);

      // Update pirate skeleton crew on deck
      for (const c of ps.crew) {
        if (c.hitFlash > 0) {
          c.hitFlash = Math.max(0, c.hitFlash - dt);
          c.bodyMat.emissive.set(c.hitFlash > 0 ? '#cc2b22' : '#000000');
          c.bodyMat.emissiveIntensity = c.hitFlash > 0 ? 1.2 : 0;
        }
        c.shootCd -= dt;
        if (c.shootCd <= 0 && dist <= 58) {
          c.shootCd = 3.6 + Math.random() * 1.8;
          const cw = new THREE.Vector3();
          c.group.getWorldPosition(cw);
          cw.y += 1.4;
          const dir = new THREE.Vector3(targetX - cw.x, targetY - cw.y, targetZ - cw.z).normalize();
          const bMesh = createPistolBulletMesh();
          bMesh.position.copy(cw);
          this.scene.add(bMesh);
          this.pistolBullets.push({
            mesh: bMesh,
            pos: cw,
            vel: dir.multiplyScalar(58),
            life: 2.2,
            damage: 11,
            fromPirate: true,
          });
          sound.playBowShoot();
          this.spawnParticles(cw, '#ffd080', 4);
        }
      }
    }
  }

  private damagePirateShip(ps: PirateShipVisual, dmg: number, hitPos: THREE.Vector3): void {
    ps.hp = Math.max(0, ps.hp - dmg);
    ps.hitFlash = 0.22;
    this.spawnParticles(hitPos, '#ff9f43', 10);
    if (ps.hp <= 0) {
      this.sinkPirateShip(ps);
    } else {
      this.pushToast(`Trafiono ${ps.name}! (${Math.ceil(ps.hp)}/${ps.maxHp} HP)`, 'gold');
    }
    this.emitSnapshot();
  }

  private damagePirateCrew(ps: PirateShipVisual, crewId: string, dmg: number, hitPos: THREE.Vector3): void {
    const idx = ps.crew.findIndex((c) => c.id === crewId);
    if (idx < 0) return;
    const member = ps.crew[idx];
    member.hp -= dmg;
    member.hitFlash = 0.2;
    sound.playSkeletonHit(member.hp <= 0);
    this.spawnParticles(hitPos, '#e8e0cf', 8);
    if (member.hp <= 0) {
      disposePropGroup(member.group);
      ps.group.remove(member.group);
      ps.crew.splice(idx, 1);
      addItemToSlots(this.slots, 'ancient_coin', 1);
      addItemToSlots(this.slots, 'pistol_ammo', 5);
      if (Math.random() < 0.35) addItemToSlots(this.slots, 'treasure_map', 1);
      this.grantXp(45);
      this.pushToast(`Pokonano szkieleta pirata z ${ps.name}! (+Moneta, +5 kul)`, 'gold');
    }
    this.emitSnapshot();
  }

  private sinkPirateShip(ps: PirateShipVisual): void {
    const pos = new THREE.Vector3(ps.x, getWaterSurfaceY(ps.x, ps.z, this.elapsedSeconds) + 2.5, ps.z);
    sound.playCannonImpact(false);
    this.spawnParticles(pos, '#ff782b', 28);
    this.spawnParticles(pos, '#d9f2fc', 22);
    disposePropGroup(ps.group);
    this.scene.remove(ps.group);
    this.pirateShips.delete(ps.id);
    this.pirateShipsDefeated++;

    const rewardLog: string[] = [];
    const rewards: { itemId: ItemId; count: number }[] = [
      { itemId: 'gold', count: 8 + Math.floor(Math.random() * 8) },
      { itemId: 'ancient_coin', count: 3 + Math.floor(Math.random() * 3) },
      { itemId: 'pearl', count: 1 + Math.floor(Math.random() * 2) },
      { itemId: 'cannonball', count: 8 },
      { itemId: 'pistol_ammo', count: 12 },
    ];
    if (Math.random() < 0.65) rewards.push({ itemId: 'pirate_pistol', count: 1 });
    if (Math.random() < 0.78) rewards.push({ itemId: 'treasure_map', count: 1 });

    for (const r of rewards) {
      const added = addItemToSlots(this.slots, r.itemId, r.count);
      if (added > 0) rewardLog.push(`+${added} ${ITEMS[r.itemId].name}`);
    }
    this.grantXp(150);
    this.pushToast(`Zatopiono ${ps.name}! Łup: ${rewardLog.join(' · ')}`, 'gold');
    this.emitSnapshot();
  }

  private firePiratePistol(): void {
    if (this.pistolCooldown > 0) return;
    const held = this.slots[this.selectedHotbar];
    const wid = held?.itemId ?? 'pirate_pistol';
    const pbBonuses = this.getUpgradeBonuses();
    const dmgScale = this.getStrengthMult() * pbBonuses.pistolDmgMult;
    const lookDir = new THREE.Vector3();
    this.camera.getWorldDirection(lookDir);
    const origin = this.camera.position.clone().addScaledVector(lookDir, 0.9);

    // Special hitscan weapon: Tesla storm cannon (uses stamina instead of ammo)
    if (wid === 'wm_tesla') {
      if (!this.isCreative && this.stamina < 10) {
        this.pushToast('Za mało kondycji na wystrzał z Działa burzowego!', 'warn');
        return;
      }
      if (!this.isCreative) this.stamina = Math.max(0, this.stamina - 10);
      this.pistolCooldown = Math.max(0.32, 0.75 * (1 - pbBonuses.quickdraw));
      this.swingTimer = 0.22;
      this.swingTick++;
      sound.playThunder();
      this.lightningFlash = Math.max(this.lightningFlash, 0.28);
      this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.18);
      this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.022);

      const dmg = Math.round((ITEMS.wm_tesla.pistolDamage ?? 155) * dmgScale);
      let endPt = origin.clone().addScaledVector(lookDir, 72);
      const stepPos = origin.clone();
      let struck = false;
      for (let dist = 2; dist <= 78; dist += 2.2) {
        stepPos.copy(origin).addScaledVector(lookDir, dist);
        if (this.tryHitTitanWithSphere(stepPos, 3.2, Math.round(dmg * pbBonuses.bossDmgMult))) {
          endPt.copy(stepPos);
          struck = true;
          break;
        }
        for (const sk of this.skeletons.values()) {
          if (sk.retreating) continue;
          if (sk.group.position.distanceTo(stepPos) <= 2.3) {
            this.attackSkeleton(sk, stepPos.clone(), dmg, true);
            endPt.copy(stepPos);
            struck = true;
            break;
          }
        }
        if (struck) break;
        for (const an of this.animals.values()) {
          if (an.group.position.distanceTo(stepPos) <= 2.2) {
            this.attackAnimal(an, stepPos.clone(), dmg, true);
            endPt.copy(stepPos);
            struck = true;
            break;
          }
        }
        if (struck) break;
        for (const sh of this.sharks.values()) {
          if (sh.group.position.distanceTo(stepPos) <= 2.6) {
            this.attackShark(sh, stepPos.clone(), dmg, true);
            endPt.copy(stepPos);
            struck = true;
            break;
          }
        }
        if (struck) break;
        for (const ps of this.pirateShips.values()) {
          for (const c of [...ps.crew]) {
            const cw = new THREE.Vector3();
            c.group.getWorldPosition(cw);
            cw.y += 1.1;
            if (cw.distanceTo(stepPos) <= 2.2) {
              this.damagePirateCrew(ps, c.id, dmg, stepPos.clone());
              endPt.copy(stepPos);
              struck = true;
              break;
            }
          }
          if (struck) break;
        }
        if (struck) break;
      }

      const beamLen = Math.max(2, origin.distanceTo(endPt));
      const beamGeo = new THREE.CylinderGeometry(0.11, 0.24, beamLen, 6);
      beamGeo.rotateX(Math.PI / 2);
      const beamMat = new THREE.MeshBasicMaterial({ color: 0x66f0ff, transparent: true, opacity: 0.95 });
      const beamMesh = new THREE.Mesh(beamGeo, beamMat);
      beamMesh.position.copy(origin).lerp(endPt, 0.5);
      beamMesh.lookAt(endPt);
      this.scene.add(beamMesh);
      this.teslaBeams.push({ mesh: beamMesh, life: 0.26, maxLife: 0.26 });
      this.spawnParticles(endPt, '#66f0ff', 14);
      this.emitSnapshot();
      return;
    }

    // Ammo check for firearms & war machines
    const needsCannonball = wid === 'wm_catapult' || wid === 'wm_mortar' || wid === 'pistol_hand_cannon';
    let usedAmmo: 'cannonball' | 'pistol_ammo' = 'pistol_ammo';
    if (!this.isCreative) {
      if (needsCannonball && countItem(this.slots, 'cannonball') > 0) {
        usedAmmo = 'cannonball';
      } else if (countItem(this.slots, 'pistol_ammo') > 0) {
        usedAmmo = 'pistol_ammo';
      } else {
        this.pushToast(
          needsCannonball ? 'Brak kul armatnich lub amunicji do pistoletu!' : 'Brak kul do pistoletu! Wytwórz je na Kowadle.',
          'warn'
        );
        return;
      }
      removeItemFromSlots(this.slots, usedAmmo, 1);
    }
    const isLastBullet = !this.isCreative && usedAmmo === 'pistol_ammo' && countItem(this.slots, 'pistol_ammo') === 0;
    const baseCd =
      wid === 'wm_flamethrower'
        ? 0.28
        : wid === 'pistol_dual'
        ? 0.44
        : wid === 'pistol_flare'
        ? 0.48
        : wid === 'pistol_blunderbuss'
        ? 0.78
        : wid === 'pistol_musket'
        ? 0.95
        : wid === 'wm_ballista'
        ? 0.88
        : wid === 'pistol_hand_cannon'
        ? 0.92
        : wid === 'wm_catapult' || wid === 'wm_mortar'
        ? 1.15
        : 0.55;
    this.pistolCooldown = Math.max(0.18, baseCd * (1 - pbBonuses.quickdraw));
    this.swingTimer = 0.2;
    this.swingTick++;
    sound.playCannonFire();
    this.cameraShakeTimer = Math.max(this.cameraShakeTimer, needsCannonball ? 0.24 : 0.14);
    this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, needsCannonball ? 0.032 : 0.018);

    const spawnBullet = (
      dir: THREE.Vector3,
      speed: number,
      baseDmg: number,
      opts?: {
        life?: number;
        gravity?: number;
        aoeRadius?: number;
        isFlare?: boolean;
        isFlame?: boolean;
        scale?: number;
        sparkColor?: string;
        sideOffset?: number;
      }
    ) => {
      const right = new THREE.Vector3().crossVectors(lookDir, THREE.Object3D.DEFAULT_UP).normalize();
      const startPos = origin.clone();
      if (opts?.sideOffset) startPos.addScaledVector(right, opts.sideOffset);
      const mesh = createPistolBulletMesh();
      if (opts?.scale) mesh.scale.setScalar(opts.scale);
      mesh.position.copy(startPos);
      this.scene.add(mesh);
      this.pistolBullets.push({
        mesh,
        pos: startPos,
        vel: dir.clone().normalize().multiplyScalar(speed),
        life: opts?.life ?? 2.2,
        damage: Math.round(baseDmg * dmgScale * (isLastBullet ? 1.4 : 1)),
        fromPirate: false,
        gravity: opts?.gravity,
        aoeRadius: opts?.aoeRadius,
        isFlare: opts?.isFlare,
        isFlame: opts?.isFlame,
        sparkColor: opts?.sparkColor,
      });
    };

    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(lookDir, up).normalize();

    if (wid === 'pistol_dual') {
      spawnBullet(lookDir.clone().addScaledVector(right, -0.025), 94, ITEMS.pistol_dual.pistolDamage ?? 58, { sideOffset: -0.25 });
      spawnBullet(lookDir.clone().addScaledVector(right, 0.025), 94, ITEMS.pistol_dual.pistolDamage ?? 58, { sideOffset: 0.25 });
      this.spawnParticles(origin, '#ffbe55', 10);
    } else if (wid === 'pistol_blunderbuss') {
      for (let i = 0; i < 5; i++) {
        const sDir = lookDir
          .clone()
          .addScaledVector(right, (Math.random() - 0.5) * 0.24)
          .addScaledVector(up, (Math.random() - 0.5) * 0.16);
        spawnBullet(sDir, 76 + Math.random() * 14, ITEMS.pistol_blunderbuss.pistolDamage ?? 34, { life: 0.9, scale: 0.78 });
      }
      this.spawnParticles(origin, '#ffcf70', 14);
    } else if (wid === 'pistol_musket') {
      spawnBullet(lookDir, 148, ITEMS.pistol_musket.pistolDamage ?? 165, { life: 2.8, scale: 1.15, sparkColor: '#fff2a6' });
      this.spawnParticles(origin, '#fff2a6', 10);
    } else if (wid === 'pistol_flare') {
      spawnBullet(lookDir, 68, ITEMS.pistol_flare.pistolDamage ?? 65, {
        life: 2.5,
        gravity: 3.5,
        isFlare: true,
        scale: 1.35,
        sparkColor: '#ff6a1c',
      });
      this.spawnParticles(origin, '#ff6a1c', 12);
    } else if (wid === 'pistol_hand_cannon') {
      spawnBullet(lookDir, 72, ITEMS.pistol_hand_cannon.pistolDamage ?? 190, {
        life: 3.0,
        gravity: 6.5,
        aoeRadius: 9,
        scale: 2.0,
        sparkColor: '#ff8a22',
      });
      this.spawnParticles(origin, '#ff9c33', 16);
    } else if (wid === 'wm_ballista') {
      spawnBullet(lookDir, 128, ITEMS.wm_ballista.pistolDamage ?? 210, {
        life: 2.8,
        scale: 1.55,
        sparkColor: '#cce8ff',
      });
      this.spawnParticles(origin, '#cce8ff', 12);
    } else if (wid === 'wm_catapult') {
      spawnBullet(lookDir.clone().add(new THREE.Vector3(0, 0.22, 0)), 52, ITEMS.wm_catapult.pistolDamage ?? 185, {
        life: 3.8,
        gravity: 16,
        aoeRadius: 11,
        scale: 2.5,
        sparkColor: '#d0d5da',
      });
      this.spawnParticles(origin, '#c9cfd4', 12);
    } else if (wid === 'wm_flamethrower') {
      for (let i = 0; i < 3; i++) {
        const fDir = lookDir
          .clone()
          .addScaledVector(right, (i - 1) * 0.08 + (Math.random() - 0.5) * 0.05)
          .addScaledVector(up, (Math.random() - 0.5) * 0.06);
        spawnBullet(fDir, 44 + Math.random() * 6, ITEMS.wm_flamethrower.pistolDamage ?? 48, {
          life: 0.72,
          isFlame: true,
          scale: 1.55,
          sparkColor: '#ff5500',
        });
      }
      this.spawnParticles(origin, '#ff6600', 14);
    } else if (wid === 'wm_mortar') {
      spawnBullet(lookDir.clone().add(new THREE.Vector3(0, 0.34, 0)), 48, ITEMS.wm_mortar.pistolDamage ?? 230, {
        life: 4.2,
        gravity: 19,
        aoeRadius: 14,
        scale: 2.2,
        sparkColor: '#ff7711',
      });
      this.spawnParticles(origin, '#ffaa22', 16);
    } else {
      spawnBullet(lookDir, 92, 72);
      this.spawnParticles(origin, '#ffbe55', 8);
    }

    if (isLastBullet) {
      this.pushToast('Ostatnia kula! (+40% obr.)', 'gold');
    }
    this.emitSnapshot();
  }

  private updatePistolBullets(dt: number): void {
    if (this.pistolCooldown > 0) this.pistolCooldown = Math.max(0, this.pistolCooldown - dt);
    // Update ephemeral Tesla lightning beams
    for (let i = this.teslaBeams.length - 1; i >= 0; i--) {
      const tb = this.teslaBeams[i];
      tb.life -= dt;
      if (tb.life <= 0) {
        tb.mesh.geometry.dispose();
        (tb.mesh.material as THREE.Material).dispose();
        this.scene.remove(tb.mesh);
        this.teslaBeams.splice(i, 1);
      } else {
        (tb.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, tb.life / tb.maxLife);
      }
    }
    for (let i = this.pistolBullets.length - 1; i >= 0; i--) {
      const pb = this.pistolBullets[i];
      pb.life -= dt;
      if (pb.life <= 0) {
        disposePropGroup(pb.mesh);
        this.scene.remove(pb.mesh);
        this.pistolBullets.splice(i, 1);
        continue;
      }
      if (pb.gravity) pb.vel.y -= pb.gravity * dt;
      pb.pos.addScaledVector(pb.vel, dt);
      pb.mesh.position.copy(pb.pos);
      if ((pb.isFlame || pb.isFlare) && Math.random() < 0.6) {
        this.spawnParticles(pb.pos, pb.sparkColor ?? '#ff6600', 2);
      }

      let hit = false;
      if (pb.fromPirate) {
        if (this.playerPos.distanceTo(pb.pos) <= 1.45) {
          hit = true;
          this.applyPlayerDamage(pb.damage, 'Kula z pistoletu pirata', { sourcePos: pb.pos, bleedInflict: 8 });
        }
      } else {
        for (const ps of this.pirateShips.values()) {
          for (const c of [...ps.crew]) {
            const cw = new THREE.Vector3();
            c.group.getWorldPosition(cw);
            cw.y += 1.1;
            if (cw.distanceTo(pb.pos) <= 1.4) {
              hit = true;
              this.damagePirateCrew(ps, c.id, pb.damage, pb.pos.clone());
              break;
            }
          }
          if (hit) break;
          if (this.isPointInShipOBB(pb.pos.x, pb.pos.y, pb.pos.z, ps.x, ps.z, ps.rotY, 7.8, 17.5, -0.8, 15.8)) {
            hit = true;
            this.damagePirateShip(ps, pb.aoeRadius ? 95 : 35, pb.pos.clone());
            break;
          }
        }
        if (!hit && this.tryHitTitanWithSphere(pb.pos, pb.aoeRadius ? 4.2 : 2.6, Math.round(pb.damage * this.getUpgradeBonuses().bossDmgMult))) {
          hit = true;
        }
        if (!hit) {
          for (const sk of this.skeletons.values()) {
            if (sk.retreating) continue;
            if (Math.hypot(sk.group.position.x - pb.pos.x, sk.group.position.z - pb.pos.z) <= 1.25 && Math.abs(pb.pos.y - (sk.group.position.y + 1.1)) <= 1.45) {
              hit = true;
              this.attackSkeleton(sk, pb.pos.clone(), pb.damage, true);
              break;
            }
          }
        }
        if (!hit) {
          for (const an of this.animals.values()) {
            if (an.group.position.distanceTo(pb.pos) <= 1.4) {
              hit = true;
              this.attackAnimal(an, pb.pos.clone(), pb.damage, true);
              break;
            }
          }
        }
        if (!hit) {
          for (const sh of this.sharks.values()) {
            if (sh.group.position.distanceTo(pb.pos) <= 1.9) {
              hit = true;
              this.attackShark(sh, pb.pos.clone(), pb.damage, true);
              break;
            }
          }
        }
      }

      if (hit || pb.pos.y <= this.getGroundHeight(pb.pos.x, pb.pos.z)) {
        if (pb.aoeRadius && !pb.fromPirate) {
          const r = pb.aoeRadius;
          sound.playCannonFire();
          this.spawnTitanShockwave(pb.pos.x, Math.max(WATER_LEVEL + 0.4, pb.pos.y + 0.2), pb.pos.z, r);
          this.spawnParticles(pb.pos, '#ff8822', 18);
          this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.25);
          this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.032);
          for (const sk of this.skeletons.values()) {
            if (!sk.retreating && sk.group.position.distanceTo(pb.pos) <= r) {
              this.attackSkeleton(sk, sk.group.position.clone(), Math.round(pb.damage * 0.72), true);
            }
          }
          for (const an of this.animals.values()) {
            if (an.group.position.distanceTo(pb.pos) <= r) {
              this.attackAnimal(an, an.group.position.clone(), Math.round(pb.damage * 0.72), true);
            }
          }
          for (const sh of this.sharks.values()) {
            if (sh.group.position.distanceTo(pb.pos) <= r) {
              this.attackShark(sh, sh.group.position.clone(), Math.round(pb.damage * 0.72), true);
            }
          }
          this.tryHitTitanWithSphere(pb.pos, r * 0.5, Math.round(pb.damage * 0.45 * this.getUpgradeBonuses().bossDmgMult));
        } else {
          this.spawnParticles(pb.pos, pb.sparkColor ?? '#ffd98a', pb.isFlare ? 12 : 6);
        }
        disposePropGroup(pb.mesh);
        this.scene.remove(pb.mesh);
        this.pistolBullets.splice(i, 1);
      }
    }
  }

  private useTreasureMap(): void {
    if (!this.isCreative) {
      if (countItem(this.slots, 'treasure_map') <= 0) return;
      removeItemFromSlots(this.slots, 'treasure_map', 1);
    }
    if (this.treasureHunt) {
      disposePropGroup(this.treasureHunt.marker);
      this.scene.remove(this.treasureHunt.marker);
      this.treasureHunt = null;
    }
    const candidates = ISLANDS.slice(1);
    const isl = candidates[Math.floor(Math.random() * candidates.length)] ?? ISLANDS[0];
    let tx = isl.cx;
    let tz = isl.cz;
    for (let attempt = 0; attempt < 25; attempt++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 18 + Math.random() * Math.max(20, isl.radius * 0.58);
      const rx = isl.cx + Math.cos(ang) * rad;
      const rz = isl.cz + Math.sin(ang) * rad;
      if (this.getGroundHeight(rx, rz) >= WATER_LEVEL + 0.85 && !isLakeWaterAt(rx, rz)) {
        tx = rx;
        tz = rz;
        break;
      }
    }
    const ty = Math.max(WATER_LEVEL + 0.25, this.getGroundHeight(tx, tz));
    const marker = createTreasureXMarkerVisual();
    marker.position.set(tx, ty, tz);
    this.scene.add(marker);
    this.treasureHunt = {
      id: `hunt_${Date.now()}`,
      label: isl.name,
      x: tx,
      z: tz,
      marker,
    };
    sound.playTreasure();
    this.pushToast(`Rozczytano mapę skarbów! Szukaj czerwonego X na wyspie: ${isl.name}`, 'gold');
    this.emitSnapshot();
  }

  private useShovel(itemId: 'shovel_wood' | 'shovel_iron'): void {
    if (
      this.treasureHunt &&
      Math.hypot(this.playerPos.x - this.treasureHunt.x, this.playerPos.z - this.treasureHunt.z) <= 7.5
    ) {
      this.digUpTreasureHunt(itemId === 'shovel_iron' ? 2 : 1.5);
      return;
    }
    const isIron = itemId === 'shovel_iron';
    const hit = this.raycastCenter(6.5, this.terrainMeshes);
    if (!hit) {
      this.pushToast('Wyceluj w ziemię lub piasek, aby kopać szpadlem', 'neutral');
      return;
    }
    if (hit.point.y <= WATER_LEVEL + 0.12) {
      this.pushToast('Nie można kopać głęboko pod wodą!', 'warn');
      return;
    }
    this.swingTimer = 0.28;
    this.swingTick++;
    this.harvestCooldown = isIron ? 0.48 : 0.72;
    sound.playTill();
    this.spawnParticles(hit.point, '#9e7c52', 12);
    const roll = Math.random();
    if (roll < (isIron ? 0.08 : 0.03)) {
      addItemToSlots(this.slots, 'ancient_coin', 1);
      this.grantXp(22);
      this.pushToast('Wykopano Starożytną monetę z piasku!', 'gold');
    } else if (roll < (isIron ? 0.18 : 0.09)) {
      addItemToSlots(this.slots, 'amber', 1);
      this.grantXp(16);
      this.pushToast('Wykopano Bursztyn!', 'gold');
    } else if (roll < (isIron ? 0.36 : 0.22)) {
      addItemToSlots(this.slots, 'flint', 1);
      this.pushToast('Wykopano Krzemień (+1)', 'gain');
    } else if (roll < 0.68) {
      const qty = isIron ? 2 : 1;
      addItemToSlots(this.slots, 'stone', qty);
      this.pushToast(`Wykopano Kamień (+${qty})`, 'gain');
    } else if (roll < 0.88) {
      const qty = isIron ? 2 : 1;
      addItemToSlots(this.slots, 'copper', qty);
      this.pushToast(`Wykopano Rudę miedzi (+${qty})`, 'gain');
    } else {
      addItemToSlots(this.slots, 'coal', 1);
      this.pushToast('Wykopano Węgiel (+1)', 'gain');
    }
    this.emitSnapshot();
  }

  private digUpTreasureHunt(shovelBonus = 1): void {
    if (!this.treasureHunt) return;
    const hunt = this.treasureHunt;
    const pos = new THREE.Vector3(hunt.x, Math.max(WATER_LEVEL + 0.5, this.getGroundHeight(hunt.x, hunt.z) + 0.8), hunt.z);
    const heldId = this.slots[this.selectedHotbar]?.itemId;
    const autoBonus =
      shovelBonus > 1
        ? shovelBonus
        : heldId === 'shovel_iron'
        ? 2
        : heldId === 'shovel_wood'
        ? 1.5
        : 1;
    const rewards: { itemId: ItemId; count: number }[] = [
      { itemId: 'gold', count: Math.round((14 + Math.floor(Math.random() * 10)) * autoBonus) },
      { itemId: 'ancient_coin', count: Math.round((4 + Math.floor(Math.random() * 4)) * autoBonus) },
      { itemId: 'pearl', count: Math.round((2 + Math.floor(Math.random() * 3)) * Math.min(1.5, autoBonus)) },
      { itemId: 'amber', count: Math.round((2 + Math.floor(Math.random() * 2)) * autoBonus) },
      { itemId: 'crystal_shard', count: autoBonus >= 2 ? 3 : 2 },
      { itemId: 'pistol_ammo', count: autoBonus >= 2 ? 18 : 12 },
    ];
    if (Math.random() < 0.65) rewards.push({ itemId: 'pirate_pistol', count: 1 });
    const summary: string[] = [];
    for (const r of rewards) {
      const added = addItemToSlots(this.slots, r.itemId, r.count);
      if (added > 0) summary.push(`+${added} ${ITEMS[r.itemId].name}`);
    }
    disposePropGroup(hunt.marker);
    this.scene.remove(hunt.marker);
    this.treasureHunt = null;
    sound.playTreasure();
    this.spawnParticles(pos, '#ffd84d', 28);
    this.recordStat('treasuresOpened', 1);
    this.grantXp(Math.round(120 * autoBonus));
    const bonusNote = autoBonus > 1 ? ` (Bonus szpadla ×${autoBonus}!)` : '';
    this.pushToast(`Wykopano skarb na ${hunt.label}!${bonusNote} ${summary.join(' · ')}`, 'gold');
    this.emitSnapshot();
  }

  private tryHealRemoteAlly(playerId: string): void {
    const rp = this.remotePlayers.get(playerId);
    if (!rp) return;
    if (!this.isFriendlyRemotePlayer(rp)) {
      this.pushToast(`${rp.state.name} jest w przeciwnej drużynie!`, 'warn');
      return;
    }
    const held = this.slots[this.selectedHotbar];
    const healCfg =
      held?.itemId === 'bandage'
        ? { hp: 22, wound: 35, label: 'Bandaż' }
        : held?.itemId === 'healing_potion'
        ? { hp: 55, wound: 45, label: 'Mikstura leczenia' }
        : held?.itemId === 'antidote_salve'
        ? { hp: 30, wound: 60, label: 'Maść ziołowa' }
        : null;
    if (!healCfg) {
      this.pushToast(`Weź Bandaż lub Miksturę do ręki, aby opatrzyć ${rp.state.name}`, 'neutral');
      return;
    }
    if (!this.isCreative && !removeItemFromSlots(this.slots, held!.itemId, 1)) return;
    this.sendNet({
      type: 'coop:heal',
      targetPlayerId: rp.id,
      healHp: healCfg.hp,
      healWound: healCfg.wound,
      itemLabel: healCfg.label,
    });
    sound.playEat();
    this.spawnParticles(rp.group.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#72d97e', 12);
    this.pushToast(`Opatrzono sojusznika: ${rp.state.name} (+${healCfg.hp} HP)!`, 'gain');
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public sendCoopPing(): void {
    const targets: THREE.Object3D[] = [
      ...Array.from(this.boats.values()).map((b) => b.group),
      ...Array.from(this.builds.values()).map((b) => b.group),
      ...this.terrainMeshes,
      ...this.rockMeshes,
      this.waterMesh,
    ];
    const hit = this.raycastCenter(150, targets);
    let px: number;
    let py: number;
    let pz: number;
    let label = 'Sygnał';
    if (hit) {
      px = hit.point.x;
      py = hit.point.y;
      pz = hit.point.z;
      const k = hit.object.userData.kind as string | undefined;
      if (k === 'boat') label = 'Statek';
      else if (k === 'water') label = 'Kurs';
      else if (k === 'build') label = 'Baza';
    } else {
      const look = new THREE.Vector3();
      this.camera.getWorldDirection(look);
      px = this.playerPos.x + look.x * 24;
      py = Math.max(WATER_LEVEL, this.playerPos.y + look.y * 24);
      pz = this.playerPos.z + look.z * 24;
    }
    sound.playEditTick();
    if (this.isMultiplayer) {
      this.sendNet({ type: 'coop:ping', x: px, y: py, z: pz, label });
    } else {
      this.spawnCoopPing(this.localPlayerId, this.localPlayerName, px, py, pz, label, this.localTeam);
    }
  }

  private spawnCoopPing(
    senderId: string,
    senderName: string,
    x: number,
    y: number,
    z: number,
    label: string,
    team: PvpTeam
  ): void {
    for (let i = this.coopPings.length - 1; i >= 0; i--) {
      if (this.coopPings[i].senderId === senderId) {
        disposePropGroup(this.coopPings[i].visual.group);
        this.scene.remove(this.coopPings[i].visual.group);
        this.coopPings.splice(i, 1);
      }
    }
    const visual = createPingBeaconVisual(team, senderName, label);
    visual.group.position.set(x, y, z);
    this.scene.add(visual.group);
    this.coopPings.push({
      id: `ping_${senderId}_${Date.now()}`,
      senderId,
      senderName,
      label,
      team,
      x,
      y,
      z,
      ttl: 14,
      visual,
    });
    if (senderId !== this.localPlayerId) {
      this.pushToast(`${senderName} oznaczył cel: ${label}`, 'gold');
    }
    this.emitSnapshot();
  }

  private updateCoopPings(dt: number, elapsed: number): void {
    for (let i = this.coopPings.length - 1; i >= 0; i--) {
      const cp = this.coopPings[i];
      cp.ttl -= dt;
      if (cp.ttl <= 0) {
        disposePropGroup(cp.visual.group);
        this.scene.remove(cp.visual.group);
        this.coopPings.splice(i, 1);
        continue;
      }
      cp.visual.diamond.rotation.y = elapsed * 2.4;
      cp.visual.diamond.position.y = 2.6 + Math.sin(elapsed * 3.5) * 0.25;
      const pulse = 1 + Math.sin(elapsed * 4.5) * 0.16;
      cp.visual.ring.scale.setScalar(pulse);
    }
  }

  private boardBoat(boatId: string): void {
    const bv = this.boats.get(boatId);
    if (!bv) return;
    const tier: BoatTier = bv.data.tier ?? 1;
    const maxSeats = getBoatMaxSeats(tier);
    const crewMap = this.getBoatCrewMap(boatId);

    // Block boarding ships actively manned by hostile PvP players
    if (this.roomMode === 'pvp') {
      for (const rp of this.remotePlayers.values()) {
        if (rp.state.isSailing && rp.state.sailingBoatId === boatId && !this.isFriendlyRemotePlayer(rp)) {
          this.pushToast(`Na pokładzie jest wróg (${rp.state.name})!`, 'warn');
          return;
        }
      }
    }

    let freeSeat = -1;
    for (let s = 0; s < maxSeats; s++) {
      if (!crewMap.has(s)) {
        freeSeat = s;
        break;
      }
    }
    if (freeSeat === -1) {
      this.pushToast(`Wszystkie miejsca na statku są zajęte (${maxSeats}/${maxSeats})!`, 'warn');
      return;
    }

    this.cancelEditMode();
    this.cancelFishing();
    this.buildMode = false;
    this.ghostVisual.group.visible = false;
    this.hidePropGhost();
    this.activeBoatId = boatId;
    this.boatSeatIndex = freeSeat;
    this.boatCamReady = false;
    this.boatSpeedKnots = 0;
    this.playerVel.set(0, 0, 0);
    this.isUnderwater = false;
    this.oxygen = 100;
    this.oceanDrownTimer = 0;
    if (this.roomMode === 'pvp' && freeSeat === 0 && bv.data.team !== this.localTeam) {
      bv.data.team = this.localTeam;
      bv.data.ownerId = this.localPlayerId;
      syncBoatCannons(bv, bv.data.cannons);
      this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
    }
    this.recordStat('boatsSailed', 1);
    sound.playWoodHit();
    const tierLabel = getBoatTierLabel(tier);
    const seatDef = getBoatSeatOffsets(tier)[freeSeat];
    this.pushToast(
      `${tierLabel} (${seatDef.roleLabel}): [C] kamera · [V] miejsce · [Spacja] armata · [E] zejdź`,
      'gain'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  public toggleBoatCamera(): void {
    if (this.activeBoatId === null) return;
    this.boatThirdPerson = !this.boatThirdPerson;
    this.boatCamReady = false;
    sound.playEditTick();
    this.pushToast(this.boatThirdPerson ? 'Widok z 3. osoby na statku' : 'Widok z 1. osoby', 'neutral');
    this.emitSnapshot();
  }

  public swapBoatSeat(): void {
    if (this.activeBoatId === null) return;
    const bv = this.boats.get(this.activeBoatId);
    if (!bv) return;
    const tier: BoatTier = bv.data.tier ?? 1;
    const maxSeats = getBoatMaxSeats(tier);
    if (maxSeats <= 1) return;
    const crewMap = this.getBoatCrewMap(this.activeBoatId);
    for (let step = 1; step <= maxSeats; step++) {
      const candidate = (this.boatSeatIndex + step) % maxSeats;
      if (candidate !== this.boatSeatIndex && !crewMap.has(candidate)) {
        this.boatSeatIndex = candidate;
        this.boatCamReady = false;
        sound.playEditTick();
        const seatDef = getBoatSeatOffsets(tier)[candidate];
        this.pushToast(`Miejsce na statku: ${seatDef.roleLabel}`, 'gold');
        this.emitSnapshot();
        return;
      }
    }
    this.pushToast('Brak wolnych miejsc do przesiadki!', 'neutral');
  }

  private disembarkBoat(): void {
    if (!this.activeBoatId) return;
    const bv = this.boats.get(this.activeBoatId);
    this.activeBoatId = null;
    this.boatSeatIndex = 0;
    this.boatCamReady = false;
    this.boatAimSide = null;
    this.localPlayerRig.group.visible = false;
    this.handRoot.visible = true;
    this.boatSpeedKnots = 0;
    if (bv) {
      this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
      const boatY = bv.group.position.y;
      let landSpot: THREE.Vector3 | null = null;
      for (const r of [1.6, 2.2, 2.8]) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2 + bv.data.rotY;
          const tx = bv.data.x + Math.cos(ang) * r;
          const tz = bv.data.z + Math.sin(ang) * r;
          const gy = this.getGroundHeight(tx, tz);
          if (gy >= WATER_LEVEL + 0.05 && gy <= boatY + 2.0) {
            landSpot = new THREE.Vector3(tx, gy, tz);
            break;
          }
        }
        if (landSpot) break;
      }
      if (landSpot) {
        this.playerPos.copy(landSpot);
        this.playerVel.set(0, 0.8, 0);
      } else {
        const sideX = Math.cos(bv.data.rotY) * 1.45;
        const sideZ = -Math.sin(bv.data.rotY) * 1.45;
        const tx = bv.data.x + sideX;
        const tz = bv.data.z + sideZ;
        const groundY = this.getGroundHeight(tx, tz);
        this.playerPos.set(tx, Math.max(groundY, WATER_LEVEL - 0.1), tz);
        this.playerVel.set(0, 2.2, 0);
      }
    }
    sound.playSplash(false);
    this.pushToast('Zszedłeś z łodzi', 'neutral');
    this.emitSnapshot();
  }

  private tryRemoveBoat(boatId: string): void {
    if (this.activeBoatId === boatId) {
      this.pushToast('Najpierw zejdź z łodzi [E]', 'warn');
      return;
    }
    const bv = this.boats.get(boatId);
    if (!bv) return;
    const tier: BoatTier = bv.data.tier ?? 1;
    const itemId: PlaceableBuildId =
      tier === 3 ? 'boat_galleon' : tier === 2 ? 'boat_sloop' : 'boat';
    if (!canAddItem(this.slots, itemId, 1)) {
      this.pushToast('Brak miejsca w plecaku na łódź', 'warn');
      return;
    }
    const cannonCount = bv.data.cannons?.length ?? 0;
    if (cannonCount > 0 && canAddItem(this.slots, 'ship_cannon', cannonCount)) {
      addItemToSlots(this.slots, 'ship_cannon', cannonCount);
    }
    disposePropGroup(bv.group);
    this.scene.remove(bv.group);
    this.boats.delete(boatId);
    this.sendNet({ type: 'world:remove_boat', id: boatId });
    addItemToSlots(this.slots, itemId, 1);
    sound.playDemolish();
    this.pushToast(
      cannonCount > 0
        ? `Zabrano: ${getBoatTierLabel(tier)} (+${cannonCount}× Armata)`
        : `Zabrano: ${getBoatTierLabel(tier)} do plecaka`,
      'neutral'
    );
    this.emitSnapshot();
  }

  private tryRepairBoat(boatId: string): void {
    const bv = this.boats.get(boatId);
    if (!bv) return;
    const tier: BoatTier = bv.data.tier ?? 1;
    const maxHp = bv.data.maxHp ?? getBoatMaxHp(tier);
    const curHp = bv.data.hp ?? maxHp;
    if (curHp >= maxHp) {
      this.pushToast('Łódź jest już w pełni naprawiona!', 'neutral');
      return;
    }
    if (!this.isCreative && !removeItemFromSlots(this.slots, 'wood', 2)) {
      this.pushToast('Potrzebujesz 2× Drewno, aby załatać kadłub!', 'warn');
      return;
    }
    bv.data.maxHp = maxHp;
    bv.data.hp = Math.min(maxHp, curHp + 65);
    sound.playBuild();
    this.spawnParticles(bv.group.position.clone().add(new THREE.Vector3(0, 0.5, 0)), '#cfa062', 10);
    this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
    this.pushToast(`Naprawiono kadłub (${bv.data.hp}/${maxHp} HP)`, 'gain');
    this.emitSnapshot();
  }

  private tryUpgradeBoat(boatId: string): void {
    if (this.activeBoatId === boatId) {
      this.pushToast('Najpierw zejdź z łodzi [E], aby ją ulepszyć', 'warn');
      return;
    }
    const bv = this.boats.get(boatId);
    if (!bv) return;
    const tier: BoatTier = bv.data.tier ?? 1;
    if (tier >= 3) {
      this.pushToast('Ta jednostka osiągnęła najwyższy poziom (Galeon wojenny)!', 'gold');
      return;
    }

    const nextTier: BoatTier = tier === 1 ? 2 : 3;
    const kitId: ItemId = nextTier === 2 ? 'boat_upgrade_2' : 'boat_upgrade_3';
    const rawIngredients: { itemId: ItemId; count: number }[] =
      nextTier === 2
        ? [
            { itemId: 'wood', count: 16 },
            { itemId: 'iron', count: 6 },
            { itemId: 'wool', count: 5 },
            { itemId: 'amber', count: 1 },
          ]
        : [
            { itemId: 'wood', count: 24 },
            { itemId: 'iron', count: 14 },
            { itemId: 'gold', count: 8 },
            { itemId: 'crystal_shard', count: 3 },
            { itemId: 'wool', count: 6 },
          ];

    if (!this.isCreative) {
      if (removeItemFromSlots(this.slots, kitId, 1)) {
        // Consumed crafted upgrade kit
      } else if (this.getAvailableStations().includes('boatyard') && hasIngredients(this.slots, rawIngredients)) {
        for (const ing of rawIngredients) {
          removeItemFromSlots(this.slots, ing.itemId, ing.count);
        }
      } else {
        this.pushToast(
          `Potrzebujesz: ${ITEMS[kitId].name} (lub surowców przy Warsztacie szkutniczym)`,
          'warn'
        );
        return;
      }
    }

    const nextMaxHp = getBoatMaxHp(nextTier);
    const updated: BoatData = {
      ...bv.data,
      tier: nextTier,
      maxHp: nextMaxHp,
      hp: nextMaxHp,
    };
    disposePropGroup(bv.group);
    this.scene.remove(bv.group);
    this.boats.delete(boatId);
    this.spawnBoat(updated);
    this.sendNet({ type: 'world:upsert_boat', boat: updated });
    this.recordStat('boatsUpgraded', 1);
    this.grantXp(30);
    sound.playBoatUpgrade();
    this.spawnParticles(updated.x ? new THREE.Vector3(updated.x, WATER_LEVEL + 0.8, updated.z) : this.playerPos, '#ffd84d', 18);
    this.pushToast(`Ulepszono łódź do: ${getBoatTierLabel(nextTier)} (${nextMaxHp} HP)!`, 'gold');
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private damageBoat(boatId: string, dmg: number, point: THREE.Vector3): void {
    if (this.activeBoatId === boatId) return;
    const bv = this.boats.get(boatId);
    if (!bv) return;
    const tier: BoatTier = bv.data.tier ?? 1;
    const itemId: PlaceableBuildId =
      tier === 3 ? 'boat_galleon' : tier === 2 ? 'boat_sloop' : 'boat';
    const maxHp = bv.data.maxHp ?? getBoatMaxHp(tier);
    const nextHp = (bv.data.hp ?? maxHp) - dmg;
    bv.data.maxHp = maxHp;
    bv.data.hp = nextHp;
    sound.playWoodHit();
    this.spawnParticles(point, '#9e6b3b', 6);
    if (nextHp <= 0) {
      const cannonCount = bv.data.cannons?.length ?? 0;
      if (cannonCount > 0 && canAddItem(this.slots, 'ship_cannon', cannonCount)) {
        addItemToSlots(this.slots, 'ship_cannon', cannonCount);
      }
      disposePropGroup(bv.group);
      this.scene.remove(bv.group);
      this.boats.delete(boatId);
      this.sendNet({ type: 'world:remove_boat', id: boatId });
      for (const ing of PLACEABLE_BUILD_COSTS[itemId]) {
        const back = Math.max(1, Math.floor(ing.count / 2));
        addItemToSlots(this.slots, ing.itemId, back);
      }
      sound.playDemolish();
      this.pushToast('Rozebrano łódź (zwrócono połowę surowców)', 'neutral');
    } else {
      this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
    }
    this.emitSnapshot();
  }

  // ==================== SURVIVAL PROPS, FLORA, BOW, ANIMALS & WEATHER ====================

  private spawnSurvivalProp(data: SurvivalPropData): SurvivalPropVisual {
    const spv = createSurvivalPropVisual(data);
    this.scene.add(spv.group);
    this.survivalProps.set(data.id, spv);
    return spv;
  }

  private tryPlaceSurvivalProp(
    point: THREE.Vector3,
    type: SurvivalPropType,
    rotY = this.yaw + Math.PI,
    allowCraft = false
  ): void {
    let craftedFromRaw = false;
    if (!this.isCreative && !removeItemFromSlots(this.slots, type, 1)) {
      if (!allowCraft) return;
      const req = PLACEABLE_STATION_REQUIREMENTS[type];
      const avail = this.getAvailableStations();
      if (req && !avail.includes(req)) {
        this.pushToast(`Wymagana stacja w pobliżu: ${STATION_LABELS[req]}`, 'warn');
        return;
      }
      const cost = PLACEABLE_BUILD_COSTS[type];
      if (!hasIngredients(this.slots, cost)) return;
      for (const ing of cost) {
        removeItemFromSlots(this.slots, ing.itemId, ing.count);
      }
      craftedFromRaw = true;
    }

    const id = `${type}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const data: SurvivalPropData = {
      id,
      type,
      x: point.x,
      y: point.y,
      z: point.z,
      rotY,
      fill:
        type === 'spike_trap'
          ? 10
          : type === 'ward_brazier' || type === 'bear_trap' || type === 'hunter_totem'
          ? 1
          : 0,
      timer: 0,
      hp: PROP_MAX_HP,
      maxHp: PROP_MAX_HP,
    };
    this.spawnSurvivalProp(data);
    this.sendNet({ type: 'world:upsert_prop', prop: data });
    if (type === 'ward_brazier') {
      this.recordStat('wardsBuilt', 1);
    }
    sound.playBuild();
    this.pushToast(
      craftedFromRaw
        ? `Postawiono: ${ITEMS[type].name} (z surowców)`
        : `Postawiono: ${ITEMS[type].name}`,
      type === 'ward_brazier' ? 'gold' : 'gain'
    );
    this.updateHeldItemVisual();
    this.emitSnapshot();
  }

  private tryRemoveSurvivalProp(propId: string): void {
    const sp = this.survivalProps.get(propId);
    if (!sp) return;
    const itemId = sp.data.type;
    if (!canAddItem(this.slots, itemId, 1)) {
      this.pushToast('Brak miejsca w plecaku', 'warn');
      return;
    }
    disposePropGroup(sp.group);
    this.scene.remove(sp.group);
    this.survivalProps.delete(propId);
    this.sendNet({ type: 'world:remove_prop', id: propId });
    addItemToSlots(this.slots, itemId, 1);
    sound.playPickup();
    this.pushToast(`Podniesiono: ${ITEMS[itemId].name}`, 'neutral');
    this.emitSnapshot();
  }

  private damageSurvivalProp(propId: string, dmg: number, point: THREE.Vector3): void {
    const sp = this.survivalProps.get(propId);
    if (!sp) return;
    const maxHp = sp.data.maxHp ?? PROP_MAX_HP;
    const nextHp = (sp.data.hp ?? maxHp) - dmg;
    sp.data.maxHp = maxHp;
    sound.playWoodHit();
    this.spawnParticles(point, '#9e6b3b', 5);
    if (nextHp <= 0) {
      const itemId = sp.data.type;
      disposePropGroup(sp.group);
      this.scene.remove(sp.group);
      this.survivalProps.delete(propId);
      this.sendNet({ type: 'world:remove_prop', id: propId });
      const refunds: string[] = [];
      for (const ing of PLACEABLE_BUILD_COSTS[itemId]) {
        const back = Math.max(1, Math.floor(ing.count / 2));
        const added = addItemToSlots(this.slots, ing.itemId, back);
        if (added > 0) refunds.push(`+${added} ${ITEMS[ing.itemId].name}`);
      }
      sound.playDemolish();
      this.pushToast(
        refunds.length > 0
          ? `Zniszczono ${ITEMS[itemId].name} (${refunds.join(', ')})`
          : `Zniszczono ${ITEMS[itemId].name}`,
        'neutral'
      );
      this.emitSnapshot();
      return;
    }
    sp.data.hp = nextHp;
    this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
    this.emitSnapshot();
  }

  private interactSurvivalProp(propId: string): void {
    const sp = this.survivalProps.get(propId);
    if (!sp) return;

    if (sp.data.type === 'bed') {
      this.sleepInBed();
      return;
    }

    if (sp.data.type === 'rain_barrel') {
      if (sp.data.fill < 10) {
        this.pushToast('Beczka deszczowa jest pusta — napełni się podczas deszczu!', 'warn');
        return;
      }
      const held = this.slots[this.selectedHotbar];
      if (held?.itemId === 'water_flask' && (held.charges ?? 0) < 3) {
        held.charges = 3;
        sp.data.fill = Math.max(0, sp.data.fill - 30);
        if (sp.waterMesh) {
          sp.waterMesh.visible = sp.data.fill > 2;
          sp.waterMesh.position.y = 0.14 + (sp.data.fill / 100) * 0.72;
        }
        this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
        sound.playDrink();
        this.pushToast('Napełniono bukłak z beczki deszczowej (3/3)', 'gain');
        this.emitSnapshot();
        return;
      }
      sp.data.fill = Math.max(0, sp.data.fill - 25);
      if (sp.waterMesh) {
        sp.waterMesh.visible = sp.data.fill > 2;
        sp.waterMesh.position.y = 0.14 + (sp.data.fill / 100) * 0.72;
      }
      this.thirst = Math.min(100, this.thirst + 42);
      this.stamina = Math.min(100, this.stamina + 10);
      this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
      sound.playDrink();
      this.pushToast(`Wypito wodę z beczki (+42 nawodnienia · ${Math.round(sp.data.fill)}%)`, 'gain');
      this.emitSnapshot();
      return;
    }

    if (sp.data.type === 'beehive') {
      const honeyCount = Math.floor(sp.data.fill);
      if (honeyCount < 1) {
        this.pushToast('Pszczoły pracują nad miodem — zajrzyj za chwilę!', 'neutral');
        return;
      }
      const added = addItemToSlots(this.slots, 'honey', honeyCount);
      if (added <= 0) {
        this.pushToast('Brak miejsca w plecaku na miód!', 'warn');
        return;
      }
      sp.data.fill = Math.max(0, sp.data.fill - added);
      if (sp.honeyNodes) {
        for (let i = 0; i < sp.honeyNodes.length; i++) {
          sp.honeyNodes[i].visible = i < Math.floor(sp.data.fill);
        }
      }
      this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
      sound.playPickup();
      this.pushToast(`Zebrano +${added} Miód leśny!`, 'gold');
      this.emitSnapshot();
      return;
    }

    if (sp.data.type === 'ward_brazier') {
      const lit = sp.data.fill <= 0.5;
      sp.data.fill = lit ? 1 : 0;
      if (sp.flame) sp.flame.visible = lit;
      if (sp.light) sp.light.intensity = lit ? 19 : 0;
      if (sp.coreMat) {
        sp.coreMat.color.set(lit ? '#ffb84d' : '#3a2d24');
        sp.coreMat.emissiveIntensity = lit ? 2.4 : 0;
      }
      this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
      sound.playEditTick();
      this.pushToast(
        lit
          ? 'Zapalono żarnowiec strażniczy (24m strefy ochronnej!)'
          : 'Zgaszono żarnowiec strażniczy',
        lit ? 'gold' : 'neutral'
      );
      this.emitSnapshot();
      return;
    }

    if (sp.data.type === 'fish_trap') {
      const qty = Math.floor(sp.data.fill);
      if (qty < 1) {
        this.pushToast('Więcierz jest pusty — wróć za chwilę po połów!', 'neutral');
        return;
      }
      const isLake = isLakeWaterAt(sp.data.x, sp.data.z);
      let caught = 0;
      const caughtNames: string[] = [];
      for (let i = 0; i < qty; i++) {
        const drop = rollFishDrop(isLake ? 'lake' : 'ocean');
        if (addItemToSlots(this.slots, drop.itemId, 1) > 0) {
          caught++;
          caughtNames.push(ITEMS[drop.itemId].name);
        } else {
          break;
        }
      }
      if (caught <= 0) {
        this.pushToast('Brak miejsca w plecaku na ryby!', 'warn');
        return;
      }
      sp.data.fill = Math.max(0, sp.data.fill - caught);
      if (sp.trapFishNodes) {
        for (let i = 0; i < sp.trapFishNodes.length; i++) {
          sp.trapFishNodes[i].visible = i < Math.floor(sp.data.fill);
        }
      }
      this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
      this.recordStat('fishCaught', caught);
      let bonus = '';
      if (!isLake && Math.random() < 0.15) {
        const gemId: ItemId = Math.random() < 0.5 ? 'pearl' : 'amber';
        if (addItemToSlots(this.slots, gemId, 1) > 0) {
          this.recordStat('valuablesFound', 1);
          bonus = ` · +1 ${ITEMS[gemId].name}!`;
        }
      }
      sound.playCatch();
      this.pushToast(`Wybrano z więcierza: ${caughtNames.join(', ')}${bonus}`, 'gold');
      this.emitSnapshot();
      return;
    }

    if (sp.data.type === 'drying_rack') {
      if (sp.data.fill >= 1) {
        if (!canAddItem(this.slots, 'jerky', 1)) {
          this.pushToast('Brak miejsca w plecaku!', 'warn');
          return;
        }
        addItemToSlots(this.slots, 'jerky', 1);
        sp.data.fill = 0;
        sp.data.timer = 0;
        if (sp.dryRawNode) sp.dryRawNode.visible = false;
        if (sp.dryCuredNode) sp.dryCuredNode.visible = false;
        this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
        sound.playPickup();
        this.pushToast('Zebrano +1 Suszone mięso!', 'gold');
        this.emitSnapshot();
        return;
      }
      if (sp.data.timer > 0) {
        this.pushToast(`Suszenie w toku (pozostało ${Math.ceil(sp.data.timer)}s)...`, 'neutral');
        return;
      }
      const held = this.slots[this.selectedHotbar];
      const dryCandidates: ItemId[] = ['raw_meat', ...RAW_FISH_ITEM_IDS];
      let chosen: ItemId | null =
        held && dryCandidates.includes(held.itemId) ? held.itemId : null;
      if (!chosen) {
        for (const cid of dryCandidates) {
          if (countItem(this.slots, cid) > 0) {
            chosen = cid;
            break;
          }
        }
      }
      if (!chosen) {
        this.pushToast('Potrzebujesz surowego mięsa lub ryby, aby wysuszyć!', 'warn');
        return;
      }
      removeItemFromSlots(this.slots, chosen, 1);
      sp.data.timer = 28;
      sp.data.fill = 0;
      if (sp.dryRawNode) sp.dryRawNode.visible = true;
      if (sp.dryCuredNode) sp.dryCuredNode.visible = false;
      this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
      sound.playPickup();
      this.pushToast(`Powieszono ${ITEMS[chosen].name} do suszenia (28s)`, 'gain');
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    if (sp.data.type === 'bear_trap') {
      if (sp.data.fill >= 0.5) {
        this.pushToast('Sidła żelazne są uzbrojone i gotowe do zatrzaśnięcia', 'neutral');
      } else {
        sp.data.fill = 1;
        if (sp.jawA) sp.jawA.rotation.x = 0.58;
        if (sp.jawB) sp.jawB.rotation.x = -0.58;
        sound.playTrapSnap();
        this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
        this.pushToast('Ponownie uzbrojono sidła żelazne!', 'gain');
        this.emitSnapshot();
      }
      return;
    }

    if (sp.data.type === 'smokehouse') {
      if (sp.data.fill >= 1) {
        if (!canAddItem(this.slots, 'smoked_meat', 1)) {
          this.pushToast('Brak miejsca w plecaku!', 'warn');
          return;
        }
        addItemToSlots(this.slots, 'smoked_meat', 1);
        sp.data.fill = 0;
        sp.data.timer = 0;
        if (sp.smokeRawNode) sp.smokeRawNode.visible = false;
        if (sp.smokeDoneNode) sp.smokeDoneNode.visible = false;
        if (sp.light) sp.light.intensity = 2.5;
        this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
        sound.playPickup();
        this.pushToast('Zebrano +1 Wędzone mięso z wędzarni!', 'gold');
        this.emitSnapshot();
        return;
      }
      if (sp.data.timer > 0) {
        this.pushToast(`Wędzenie w toku (${Math.ceil(sp.data.timer)}s)...`, 'neutral');
        return;
      }
      const held = this.slots[this.selectedHotbar];
      const smokeCandidates: ItemId[] = ['raw_meat', ...RAW_FISH_ITEM_IDS];
      let chosen: ItemId | null =
        held && smokeCandidates.includes(held.itemId) ? held.itemId : null;
      if (!chosen) {
        for (const cid of smokeCandidates) {
          if (countItem(this.slots, cid) > 0) {
            chosen = cid;
            break;
          }
        }
      }
      if (!chosen) {
        this.pushToast('Potrzebujesz surowego mięsa lub ryby, aby uwędzić!', 'warn');
        return;
      }
      removeItemFromSlots(this.slots, chosen, 1);
      const hasResinBoost = removeItemFromSlots(this.slots, 'resin', 1);
      const smokeSeconds = hasResinBoost ? 14 : 24;
      sp.data.timer = smokeSeconds;
      sp.data.fill = 0;
      if (sp.smokeRawNode) sp.smokeRawNode.visible = true;
      if (sp.smokeDoneNode) sp.smokeDoneNode.visible = false;
      if (sp.light) sp.light.intensity = 11;
      this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
      sound.playCampfireLight();
      this.pushToast(
        hasResinBoost
          ? `Rozpalono wędzarnię z żywicą (${smokeSeconds}s)!`
          : `Powieszono ${ITEMS[chosen].name} w wędzarni (${smokeSeconds}s)`,
        'gain'
      );
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    if (sp.data.type === 'hunter_totem') {
      this.pushToast('Totem łowcy aktywny: +20% obrażeń i +25% reg. energii w promieniu 18m!', 'gold');
      return;
    }

    // spike_trap
    this.pushToast(`Pułapka z kolcami · Pozostałe użycia: ${Math.ceil(sp.data.fill)}/10`, 'neutral');
  }

  private sleepInBed(): void {
    const isNightOrDusk = this.timeOfDay < 0.24 || this.timeOfDay >= 0.71;
    sound.playSleep();
    if (isNightOrDusk && this.isMultiplayer) {
      this.sendNet({ type: 'world:sleep_skip' });
      this.hp = Math.min(this.getMaxHp(), this.hp + 55);
      this.stamina = 100;
      this.sprintExhausted = false;
      this.warmth = 100;
      this.wetness = 0;
      this.isCold = false;
      this.wellRestedTimer = 180;
      this.recordStat('nightsSlept', 1);
      this.grantXp(15);
      this.pushToast('Przesypiasz noc z drużyną — nadchodzi świt!', 'gold');
    } else if (isNightOrDusk && !this.isMultiplayer) {
      this.timeOfDay = 0.285;
      this.dayCount += 1;
      this.achievements.stats.daysSurvived = Math.max(
        this.achievements.stats.daysSurvived,
        this.dayCount
      );
      for (const sk of this.skeletons.values()) {
        sk.retreating = true;
      }
      this.hp = Math.min(this.getMaxHp(), this.hp + 55);
      this.stamina = 100;
      this.sprintExhausted = false;
      this.warmth = 100;
      this.wetness = 0;
      this.isCold = false;
      this.wellRestedTimer = 180;
      this.recordStat('nightsSlept', 1);
      this.grantXp(15);
      this.pushToast(
        `Przespano noc · Dzień ${this.dayCount} · Premia: Wypoczęty (3 min)!`,
        'gold'
      );
    } else {
      if (!this.isMultiplayer) {
        this.timeOfDay += 0.08;
        if (this.timeOfDay >= 1) {
          this.timeOfDay -= 1;
          this.dayCount += 1;
          this.achievements.stats.daysSurvived = Math.max(
            this.achievements.stats.daysSurvived,
            this.dayCount
          );
          this.evaluateAchievements();
        }
      }
      this.hp = Math.min(this.getMaxHp(), this.hp + 25);
      this.stamina = 100;
      this.sprintExhausted = false;
      this.warmth = Math.max(this.warmth, 75);
      this.wellRestedTimer = Math.max(this.wellRestedTimer, 120);
      this.pushToast('Odpoczęto w łóżku (+25 HP, pełna energia, Wypoczęty)', 'gain');
    }
    this.updateSkyAndLights(0);
    this.emitSnapshot();
  }

  private collectFlora(floraId: string, point: THREE.Vector3): void {
    const fl = this.flora.find((f) => f.id === floraId);
    if (!fl || fl.harvested) return;
    const itemId: ItemId =
      fl.kind === 'berry_bush' ? 'berries' : fl.kind === 'herb_plant' ? 'herbs' : 'mushroom';
    const qty = fl.kind === 'berry_bush' ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);
    const bonuses = this.getUpgradeBonuses();
    const extra = bonuses.doubleDropChance > 0 && Math.random() < bonuses.doubleDropChance ? 1 : 0;
    const added = addItemToSlots(this.slots, itemId, qty + extra);
    if (added <= 0) {
      this.pushToast('Plecak jest pełny!', 'warn');
      return;
    }
    fl.harvested = true;
    fl.harvestGroup.visible = false;
    fl.regrowTimer = 85;
    this.recordStat('floraPicked', added);
    this.grantXp(added * 3);
    sound.playPickup();
    this.spawnParticles(
      point,
      fl.kind === 'berry_bush' ? '#a8224a' : fl.kind === 'herb_plant' ? '#5fb86c' : '#b5572c',
      6
    );
    let swampNote = '';
    if (fl.kind === 'herb_plant' && getBiomeAt(fl.x, fl.z) === 'swamp') {
      if (addItemToSlots(this.slots, 'swamp_herb', 1) > 0) {
        swampNote = ' · +1 Zioło bagienne';
      }
    }
    this.pushToast(`+${added} ${ITEMS[itemId].name}${swampNote}`, swampNote ? 'gold' : 'gain');
    this.emitSnapshot();
  }

  private fireBowArrow(): void {
    let arrowKind: 'arrow' | 'arrow_fire' | 'arrow_obsidian' = 'arrow';
    if (!this.isCreative) {
      if (countItem(this.slots, 'arrow_obsidian') > 0) arrowKind = 'arrow_obsidian';
      else if (countItem(this.slots, 'arrow_fire') > 0) arrowKind = 'arrow_fire';
      else if (countItem(this.slots, 'arrow') > 0) arrowKind = 'arrow';
      else {
        this.pushToast('Brak strzał! Wytwórz strzały przy stole rzemieślniczym.', 'warn');
        return;
      }
      removeItemFromSlots(this.slots, arrowKind, 1);
      this.stamina = Math.max(0, this.stamina - Math.round(8 * this.getUpgradeBonuses().staminaCostMult));
    } else if (countItem(this.slots, 'arrow_obsidian') > 0) {
      arrowKind = 'arrow_obsidian';
    } else if (countItem(this.slots, 'arrow_fire') > 0) {
      arrowKind = 'arrow_fire';
    }
    const bonuses = this.getUpgradeBonuses();
    const heldDef = this.slots[this.selectedHotbar] ? ITEMS[this.slots[this.selectedHotbar]!.itemId] : undefined;
    const bowDmgMult = heldDef?.bowDamage && heldDef.bowDamage < 10 ? heldDef.bowDamage : 1;
    const bowSpeedMult = heldDef?.bowSpeedMult ?? 1;
    this.swingTimer = 0.22;
    this.swingTick++;
    this.harvestCooldown = 0.42 / (this.getTaskSpeedMult() * bonuses.swingSpeedMult * bowSpeedMult);
    sound.playBowShoot();

    this.camera.getWorldDirection(_v1);
    const origin = new THREE.Vector3(0.24, -0.08, -0.55).applyMatrix4(this.camera.matrixWorld);
    const baseSpeed = arrowKind === 'arrow_obsidian' ? 44 : 38;
    const vel = _v1.clone().normalize().multiplyScalar(baseSpeed * Math.min(1.5, bowSpeedMult));
    const mesh = createArrowProjectileMesh(arrowKind);
    mesh.position.copy(origin);
    mesh.lookAt(origin.clone().add(vel));
    this.scene.add(mesh);
    const baseArrowDmg = arrowKind === 'arrow_obsidian' ? 96 : arrowKind === 'arrow_fire' ? 78 : 52;
    const totemMult = this.hasHunterTotemBuff() ? 1.2 : 1;
    const arrowDmg = Math.max(
      18,
      Math.round(baseArrowDmg * bowDmgMult * this.getStrengthMult() * totemMult * bonuses.damageMult * bonuses.bowDmgMult)
    );
    this.arrows.push({ mesh, pos: origin.clone(), vel, life: 3.4, damage: arrowDmg, kind: arrowKind });
    this.emitSnapshot();
  }

  private fireCrossbowBolt(itemId: ItemId): void {
    const isRepeat = itemId === 'crossbow_repeat';
    if (!this.isCreative) {
      const boltKind: 'arrow_obsidian' | 'arrow_fire' | 'arrow' | null =
        countItem(this.slots, 'arrow_obsidian') > 0
          ? 'arrow_obsidian'
          : countItem(this.slots, 'arrow_fire') > 0
          ? 'arrow_fire'
          : countItem(this.slots, 'arrow') > 0
          ? 'arrow'
          : null;
      if (!boltKind) {
        this.pushToast('Brak strzał/bełtów do kuszy!', 'warn');
        return;
      }
      removeItemFromSlots(this.slots, boltKind, 1);
      this.stamina = Math.max(0, this.stamina - Math.round((isRepeat ? 5 : 10) * this.getUpgradeBonuses().staminaCostMult));
    }
    const bonuses = this.getUpgradeBonuses();
    this.swingTimer = isRepeat ? 0.16 : 0.25;
    this.swingTick++;
    this.harvestCooldown = (isRepeat ? 0.26 : 0.85) / (this.getTaskSpeedMult() * bonuses.swingSpeedMult);
    sound.playBowShoot();

    this.camera.getWorldDirection(_v1);
    const origin = new THREE.Vector3(0.24, -0.06, -0.58).applyMatrix4(this.camera.matrixWorld);
    const vel = _v1.clone().normalize().multiplyScalar(isRepeat ? 62 : 76);
    const mesh = createArrowProjectileMesh(isRepeat ? 'arrow' : 'arrow_obsidian');
    mesh.scale.setScalar(isRepeat ? 1.15 : 1.45);
    mesh.position.copy(origin);
    mesh.lookAt(origin.clone().add(vel));
    this.scene.add(mesh);
    const baseDmg = ITEMS[itemId].bowDamage ?? (isRepeat ? 58 : 115);
    const totemMult = this.hasHunterTotemBuff() ? 1.2 : 1;
    const dmg = Math.round(baseDmg * this.getStrengthMult() * totemMult * bonuses.damageMult * bonuses.bowDmgMult);
    this.arrows.push({
      mesh,
      pos: origin.clone(),
      vel,
      life: 3.6,
      damage: dmg,
      kind: isRepeat ? 'arrow' : 'arrow_obsidian',
    });
    this.emitSnapshot();
  }

  private attackAnimal(
    an: AnimalVisual,
    point: THREE.Vector3,
    dmg: number,
    isCrit = false
  ): void {
    if (this.isMultiplayer && !this.isRoomHost()) {
      an.hitFlash = 0.18;
      sound.playAnimalHit();
      this.spawnParticles(point, an.species === 'guardian' ? '#63e3ff' : '#a82424', 8);
      this.sendNet({ type: 'mob:damage', mobKind: 'animal', mobId: an.id, damage: dmg });
      return;
    }
    an.hp -= dmg;
    an.hitFlash = 0.18;
    const wasAggro = an.aggro;
    an.aggro = true;
    const kx = an.group.position.x - this.playerPos.x;
    const kz = an.group.position.z - this.playerPos.z;
    const kl = Math.max(0.01, Math.hypot(kx, kz));
    const kbForce = an.species === 'guardian' ? 3.2 : an.isAlpha ? 4.4 : 5.8;
    an.knockbackVel.set((kx / kl) * kbForce, 0, (kz / kl) * kbForce);

    if (an.species === 'wolf' && !wasAggro && an.howlCooldown <= 0) {
      an.howlCooldown = 14;
      sound.playWolfHowl(an.isAlpha);
      for (const other of this.animals.values()) {
        if (other.id !== an.id && other.species === 'wolf') {
          if (other.group.position.distanceTo(an.group.position) <= 30) {
            other.aggro = true;
            other.howlCooldown = Math.max(other.howlCooldown, 8);
          }
        }
      }
    }

    sound.playAnimalHit();
    this.spawnParticles(point, an.species === 'guardian' ? '#63e3ff' : '#a82424', 8);

    if (an.hp <= 0) {
      disposePropGroup(an.group);
      this.scene.remove(an.group);
      this.animals.delete(an.id);
      this.recordStat('animalsHunted', 1);

      const loot: string[] = [];
      if (an.species === 'guardian') {
        this.recordStat('guardiansSlain', 1);
        this.grantXp(45);
        const cAdded = addItemToSlots(this.slots, 'crystal_shard', 2 + Math.floor(Math.random() * 2));
        if (cAdded > 0) loot.push(`+${cAdded} Odłamek kryształu`);
        const coinAdded = addItemToSlots(this.slots, 'ancient_coin', 2);
        if (coinAdded > 0) {
          this.recordStat('valuablesFound', coinAdded);
          loot.push(`+${coinAdded} Starożytna moneta`);
        }
        const iAdded = addItemToSlots(this.slots, 'iron', 2);
        if (iAdded > 0) loot.push(`+${iAdded} Żelazo`);
        const bAdded = addItemToSlots(this.slots, 'bone', 2);
        if (bAdded > 0) loot.push(`+${bAdded} Kość`);
      } else {
        this.grantXp(an.isAlpha ? 26 : 15);
        const meatQty =
          an.species === 'boar'
            ? 2 + Math.floor(Math.random() * 2)
            : an.species === 'wolf'
            ? an.isAlpha ? 3 : 2
            : 1;
        const mAdded = addItemToSlots(this.slots, 'raw_meat', meatQty);
        if (mAdded > 0) loot.push(`+${mAdded} Surowe mięso`);

        if (an.species === 'boar' || an.species === 'wolf') {
          const leatherQty = an.species === 'boar' || an.frostWolf || an.isAlpha ? 2 : 1;
          const lAdded = addItemToSlots(this.slots, 'leather', leatherQty);
          if (lAdded > 0) loot.push(`+${lAdded} Skóra`);
          const bAdded = addItemToSlots(this.slots, 'bone', 1);
          if (bAdded > 0) loot.push(`+${bAdded} Kość`);
          if (an.species === 'wolf') {
            const fangQty = an.isAlpha ? 2 : 1;
            const fAdded = addItemToSlots(this.slots, 'wolf_fang', fangQty);
            if (fAdded > 0) loot.push(`+${fAdded} Kieł wilka`);
          }
        } else if (an.species === 'scorpion') {
          const cAdded = addItemToSlots(this.slots, 'chitin', 1);
          if (cAdded > 0) loot.push(`+${cAdded} Chityna skorpiona`);
          const bAdded = addItemToSlots(this.slots, 'bone', 1);
          if (bAdded > 0) loot.push(`+${bAdded} Kość`);
          if (Math.random() < 0.35 && addItemToSlots(this.slots, 'amber', 1) > 0) {
            this.recordStat('valuablesFound', 1);
            loot.push('+1 Bursztyn');
          }
        } else if (an.species === 'crab') {
          if (Math.random() < 0.45 && addItemToSlots(this.slots, 'chitin', 1) > 0) {
            loot.push('+1 Chityna skorpiona');
          }
          const r = Math.random();
          if (r < 0.25 && addItemToSlots(this.slots, 'pearl', 1) > 0) {
            this.recordStat('valuablesFound', 1);
            loot.push('+1 Perła morska');
          } else if (r < 0.5 && addItemToSlots(this.slots, 'amber', 1) > 0) {
            this.recordStat('valuablesFound', 1);
            loot.push('+1 Bursztyn');
          }
        }
      }

      const label =
        an.species === 'guardian'
          ? 'Starożytnego Strażnika'
          : an.species === 'boar'
          ? 'dzika'
          : an.species === 'wolf'
          ? an.isAlpha
            ? an.frostWolf
              ? 'mroźnego samca alfa wilków'
              : 'samca alfa wilków'
            : an.frostWolf
            ? 'mroźnego wilka'
            : 'wilka'
          : an.species === 'scorpion'
          ? 'skorpiona'
          : 'kraba';
      this.pushToast(
        loot.length > 0 ? `Pokonano ${label}! ${loot.join(' · ')}` : `Pokonano ${label}!`,
        'gold'
      );
      this.emitSnapshot();
    } else {
      if (isCrit) {
        this.pushToast(`Krytyk! (${dmg} obr.)`, 'gold');
      }
      this.emitSnapshot();
    }
  }

  // ==================== FARM LIVESTOCK (COWS, SHEEP, CHICKENS, PIGS) ====================

  private spawnDefaultLivestock(): void {
    const defaults: LivestockData[] = [
      { id: 'liv_cow_1', species: 'cow', x: -38, z: 42, rotY: 0.4, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 90, maxHp: 90 },
      { id: 'liv_cow_2', species: 'cow', x: -46, z: 36, rotY: 2.1, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 90, maxHp: 90 },
      { id: 'liv_sheep_1', species: 'sheep', x: 44, z: -22, rotY: 1.2, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 65, maxHp: 65 },
      { id: 'liv_sheep_2', species: 'sheep', x: 51, z: -29, rotY: -0.7, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 65, maxHp: 65 },
      { id: 'liv_sheep_3', species: 'sheep', x: -62, z: -12, rotY: 0.9, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 65, maxHp: 65 },
      { id: 'liv_chicken_1', species: 'chicken', x: -24, z: -32, rotY: 0.6, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 32, maxHp: 32 },
      { id: 'liv_chicken_2', species: 'chicken', x: -29, z: -37, rotY: 2.4, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 32, maxHp: 32 },
      { id: 'liv_chicken_3', species: 'chicken', x: 18, z: 48, rotY: -1.3, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 32, maxHp: 32 },
      { id: 'liv_pig_1', species: 'pig', x: 24, z: 54, rotY: 1.5, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 60, maxHp: 60 },
      { id: 'liv_pig_2', species: 'pig', x: 31, z: 49, rotY: -0.5, tamed: false, isBaby: false, growth: 1, fedTimer: 0, produceTimer: 0, hp: 60, maxHp: 60 },
    ];
    for (const lv of defaults) {
      this.spawnLivestock(lv);
    }
  }

  private spawnLivestock(data: LivestockData): LivestockVisual {
    const gy = Math.max(WATER_LEVEL + 0.15, this.getGroundHeight(data.x, data.z));
    const vis = createLivestockVisual(data, gy);
    this.scene.add(vis.group);
    this.livestock.set(data.id, vis);
    return vis;
  }

  private getLivestockSpeciesLabel(species: LivestockSpecies, isBaby: boolean): string {
    if (isBaby) {
      return species === 'cow'
        ? 'Cielę'
        : species === 'sheep'
        ? 'Jagnię'
        : species === 'chicken'
        ? 'Kurczątko'
        : 'Prosię';
    }
    return species === 'cow'
      ? 'Krowa'
      : species === 'sheep'
      ? 'Owca'
      : species === 'chicken'
      ? 'Kura'
      : 'Świnia';
  }

  private getHeldLivestockFeedItem(): ItemId | null {
    const held = this.slots[this.selectedHotbar];
    const feedItems: ItemId[] = [
      'wheat',
      'wheat_gold',
      'wheat_rye',
      'seeds',
      'seeds_gold',
      'seeds_rye',
      'berries',
    ];
    if (held && feedItems.includes(held.itemId)) return held.itemId;
    return null;
  }

  private interactLivestock(livestockId: string): void {
    const lv = this.livestock.get(livestockId);
    if (!lv) return;
    const d = lv.data;
    const feedItem = this.getHeldLivestockFeedItem();

    if (feedItem) {
      if (!this.isCreative && !removeItemFromSlots(this.slots, feedItem, 1)) return;
      d.tamed = true;
      d.fedTimer = 45;
      sound.playLivestockFeed();
      this.spawnParticles(lv.group.position.clone().add(new THREE.Vector3(0, 1.0, 0)), '#f27289', 7);

      if (d.isBaby) {
        d.growth = Math.min(1, d.growth + 0.35);
        if (d.growth >= 1) {
          d.isBaby = false;
          lv.bodyPivot.scale.setScalar(1);
          this.pushToast(`${this.getLivestockSpeciesLabel(d.species, false)} dorosło!`, 'gold');
        } else {
          this.pushToast(`Nakarmiono młode (+35% wzrostu · ${Math.round(d.growth * 100)}%)`, 'gain');
        }
        this.sendNet({ type: 'world:upsert_livestock', livestock: d });
        this.updateHeldItemVisual();
        this.emitSnapshot();
        return;
      }

      // Check for a nearby fed adult partner of same species to breed a baby
      let spawnedBaby = false;
      if (this.livestock.size < 28) {
        for (const other of this.livestock.values()) {
          if (other.data.id === d.id || other.data.species !== d.species || other.data.isBaby) continue;
          if (other.data.fedTimer <= 0) continue;
          const dist = Math.hypot(other.data.x - d.x, other.data.z - d.z);
          if (dist <= 8.5) {
            d.fedTimer = 0;
            other.data.fedTimer = 0;
            const bx = (d.x + other.data.x) * 0.5 + (Math.random() - 0.5) * 1.4;
            const bz = (d.z + other.data.z) * 0.5 + (Math.random() - 0.5) * 1.4;
            const baby: LivestockData = {
              id: `liv_baby_${Date.now()}_${this.livestockSeq++}`,
              species: d.species,
              x: bx,
              z: bz,
              rotY: Math.random() * Math.PI * 2,
              tamed: true,
              isBaby: true,
              growth: 0.05,
              fedTimer: 0,
              produceTimer: 45,
              hp: Math.round(d.maxHp * 0.65),
              maxHp: d.maxHp,
            };
            this.spawnLivestock(baby);
            this.sendNet({ type: 'world:upsert_livestock', livestock: baby });
            this.sendNet({ type: 'world:upsert_livestock', livestock: other.data });
            spawnedBaby = true;
            sound.playAchievement();
            this.pushToast(
              `Nowe zwierzę hodowlane: ${this.getLivestockSpeciesLabel(d.species, true)}!`,
              'gold'
            );
            break;
          }
        }
      }
      if (!spawnedBaby) {
        this.pushToast(
          `Nakarmiono: ${this.getLivestockSpeciesLabel(d.species, false)} — nakarm drugie w pobliżu, aby rozmnożyć!`,
          'gain'
        );
      }
      this.sendNet({ type: 'world:upsert_livestock', livestock: d });
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    if (d.isBaby) {
      this.pushToast('To młode zwierzę — nakarm pszenicą lub nasionami, aby przyspieszyć wzrost.', 'neutral');
      return;
    }

    // Collect produce (Milk from cow, Wool from sheep, Egg from chicken)
    if (d.produceTimer <= 0 && (d.species === 'cow' || d.species === 'sheep' || d.species === 'chicken')) {
      const outId: ItemId =
        d.species === 'cow' ? 'milk' : d.species === 'sheep' ? 'wool' : 'egg';
      const qty = d.species === 'sheep' ? 2 : 1;
      const added = addItemToSlots(this.slots, outId, qty);
      if (added <= 0) {
        this.pushToast('Plecak jest pełny!', 'warn');
        return;
      }
      d.produceTimer = d.species === 'cow' ? 42 : d.species === 'sheep' ? 50 : 34;
      if (lv.woolGroup) lv.woolGroup.visible = false;
      sound.playLivestockCollect();
      this.spawnParticles(lv.group.position.clone().add(new THREE.Vector3(0, 0.7, 0)), '#f7f3e8', 6);
      this.pushToast(
        d.species === 'cow'
          ? '+1 Mleko od krowy'
          : d.species === 'sheep'
          ? `+${added} Wełna z strzyżenia`
          : '+1 Jajko (możesz usmażyć w Piecu)',
        'gold'
      );
      this.sendNet({ type: 'world:upsert_livestock', livestock: d });
      this.updateHeldItemVisual();
      this.emitSnapshot();
      return;
    }

    if (d.species === 'pig') {
      this.pushToast('Świnia — nakarm ją pszenicą, nasionami lub jagodami, aby rozmnożyć stado!', 'neutral');
    } else {
      this.pushToast(
        `Odnowienie plonu za ${Math.ceil(d.produceTimer)}s (lub weź zboże / nasiona do ręki, aby karmić)`,
        'neutral'
      );
    }
  }

  private attackLivestock(
    lv: LivestockVisual,
    point: THREE.Vector3,
    dmg: number,
    isCrit = false
  ): void {
    lv.data.hp -= dmg;
    lv.hitFlash = 0.2;
    sound.playAnimalHit();
    this.spawnParticles(point, '#b32828', 7);

    if (lv.data.hp <= 0) {
      disposePropGroup(lv.group);
      this.scene.remove(lv.group);
      this.livestock.delete(lv.data.id);
      this.sendNet({ type: 'world:remove_livestock', id: lv.data.id });
      this.recordStat('animalsHunted', 1);

      const loot: string[] = [];
      const meatQty = lv.data.isBaby ? 1 : lv.data.species === 'cow' ? 3 : lv.data.species === 'chicken' ? 1 : 2;
      const mAdded = addItemToSlots(this.slots, 'raw_meat', meatQty);
      if (mAdded > 0) loot.push(`+${mAdded} Surowe mięso`);
      if (lv.data.species === 'cow' || lv.data.species === 'pig') {
        const lAdded = addItemToSlots(this.slots, 'leather', lv.data.species === 'cow' ? 2 : 1);
        if (lAdded > 0) loot.push(`+${lAdded} Skóra`);
      } else if (lv.data.species === 'sheep' && lv.data.produceTimer <= 0) {
        const wAdded = addItemToSlots(this.slots, 'wool', 1);
        if (wAdded > 0) loot.push(`+${wAdded} Wełna`);
      } else if (lv.data.species === 'chicken') {
        const eAdded = addItemToSlots(this.slots, 'egg', 1);
        if (eAdded > 0) loot.push(`+${eAdded} Jajko`);
      }
      this.pushToast(
        `${this.getLivestockSpeciesLabel(lv.data.species, lv.data.isBaby)}: ${loot.join(' · ')}`,
        'neutral'
      );
      this.emitSnapshot();
    } else {
      if (isCrit) this.pushToast(`Krytyk! (${dmg} obr.)`, 'gold');
      this.sendNet({ type: 'world:upsert_livestock', livestock: lv.data });
      this.emitSnapshot();
    }
  }

  private updateLivestock(dt: number, elapsed: number): void {
    this.livestockNetSyncTimer += dt;
    const heldFeed = this.getHeldLivestockFeedItem() !== null;
    const shouldSync = this.isMultiplayer && this.isRoomHost() && this.livestockNetSyncTimer >= 1.25;
    if (shouldSync) this.livestockNetSyncTimer = 0;

    for (const lv of this.livestock.values()) {
      const d = lv.data;
      if (lv.hitFlash > 0) {
        lv.hitFlash = Math.max(0, lv.hitFlash - dt);
        lv.bodyMat.emissive.set(lv.hitFlash > 0 ? '#7a1912' : '#000000');
        lv.bodyMat.emissiveIntensity = lv.hitFlash > 0 ? 0.7 : 0;
      }

      if (d.fedTimer > 0) d.fedTimer = Math.max(0, d.fedTimer - dt);
      if (d.produceTimer > 0) {
        d.produceTimer = Math.max(0, d.produceTimer - dt);
        if (d.produceTimer <= 0 && lv.woolGroup) {
          lv.woolGroup.visible = true;
        }
      }
      if (d.isBaby) {
        d.growth = Math.min(1, d.growth + dt / 120);
        if (d.growth >= 1) {
          d.isBaby = false;
          lv.bodyPivot.scale.setScalar(1);
        }
      }

      const dxPlayer = this.playerPos.x - d.x;
      const dzPlayer = this.playerPos.z - d.z;
      const dPlayer = Math.hypot(dxPlayer, dzPlayer);

      let dirX = 0;
      let dirZ = 0;
      let speed = 0;

      if (heldFeed && dPlayer > 2.4 && dPlayer < 16) {
        dirX = dxPlayer / Math.max(0.01, dPlayer);
        dirZ = dzPlayer / Math.max(0.01, dPlayer);
        speed = 2.15;
      } else {
        lv.wanderTimer -= dt;
        if (lv.wanderTimer <= 0) {
          lv.wanderTimer = 2.2 + Math.random() * 4.2;
          lv.wanderAngle += (Math.random() - 0.5) * 2.2;
        }
        dirX = Math.sin(lv.wanderAngle);
        dirZ = Math.cos(lv.wanderAngle);
        speed = d.species === 'chicken' ? 0.85 : 0.95;
      }

      const cx = d.x + dirX * speed * dt;
      const cz = d.z + dirZ * speed * dt;
      const cy = this.getGroundHeight(cx, cz);
      if (
        cy >= WATER_LEVEL + 0.18 &&
        cy <= 26 &&
        Math.abs(cx) < WORLD_HALF_EXTENT &&
        Math.abs(cz) < WORLD_HALF_EXTENT
      ) {
        _v3.set(cx, cy, cz);
        resolveWallCollisions(this.builds.values(), _v3, 0.42, 1.3);
        d.x = _v3.x;
        d.z = _v3.z;
        const gy = this.getGroundHeight(d.x, d.z);
        lv.group.position.set(d.x, gy, d.z);
      } else {
        lv.wanderAngle += Math.PI * 0.75;
      }

      d.rotY = Math.atan2(dirX, dirZ);
      lv.group.rotation.y = d.rotY;
      lv.walkPhase += dt * speed * 3.1;
      for (let i = 0; i < lv.legPivots.length; i++) {
        const sign = i % 2 === 0 ? 1 : -1;
        lv.legPivots[i].rotation.x = Math.sin(lv.walkPhase) * 0.44 * sign;
      }
      lv.headPivot.rotation.x = Math.sin(elapsed * 2.0 + lv.walkPhase * 0.5) * 0.12;

      if (shouldSync && dPlayer < 45) {
        this.sendNet({ type: 'world:upsert_livestock', livestock: d });
      }
    }
  }

  private updateWeather(dt: number): void {
    this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    this.thunderCooldown = Math.max(0, this.thunderCooldown - dt);

    // Dynamic ocean wind & sail alignment across all boats
    this.windChangeTimer -= dt;
    if (this.windChangeTimer <= 0) {
      this.windChangeTimer = 32 + Math.random() * 28;
      this.windAngle += (Math.random() - 0.5) * 1.65;
      const baseStrength =
        this.weather === 'storm'
          ? 0.95
          : this.weather === 'breeze'
          ? 0.78
          : this.weather === 'rain'
          ? 0.65
          : 0.48;
      this.windStrength = THREE.MathUtils.clamp(baseStrength + (Math.random() - 0.5) * 0.2, 0.25, 1);
    }
    for (const bv of this.boats.values()) {
      if (bv.sailGroup) {
        bv.sailGroup.rotation.y = THREE.MathUtils.damp(
          bv.sailGroup.rotation.y,
          this.windAngle - bv.data.rotY,
          3.2,
          dt
        );
      }
    }

    if (!this.isMultiplayer) {
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        const r = Math.random();
        let next: WeatherType = 'clear';
        if (r < 0.36) next = 'clear';
        else if (r < 0.56) next = 'breeze';
        else if (r < 0.74) next = 'rain';
        else if (r < 0.85) next = 'storm';
        else next = 'snow';
        this.weatherTimer = 85 + Math.random() * 60;
        if (next !== this.weather) {
          this.weather = next;
          const note =
            next === 'storm'
              ? 'Nadciąga burza z piorunami!'
              : next === 'rain'
              ? 'Zaczyna padać deszcz — uprawy rosną szybciej!'
              : next === 'snow'
              ? 'Zaczyna prószyć śnieg — chłód obniża ciepło!'
              : next === 'breeze'
              ? 'Wieje morska bryza'
              : 'Niebo wypogodziło się';
          this.pushToast(note, next === 'storm' ? 'warn' : 'neutral');
          this.emitSnapshot();
        }
      }
    }

    const raining = this.weather === 'rain' || this.weather === 'storm';
    const snowing = this.weather === 'snow';
    if (this.weather === 'storm' && this.thunderCooldown <= 0) {
      this.thunderCooldown = 9 + Math.random() * 14;
      this.lightningFlash = 1.0;
      sound.playThunder();
    }

    const activePrecip: 'rain' | 'snow' | null = snowing ? 'snow' : raining ? 'rain' : null;
    if (activePrecip && activePrecip !== this.lastPrecipMode) {
      this.lastPrecipMode = activePrecip;
      const mat = this.rainPoints.material as THREE.PointsMaterial;
      if (activePrecip === 'snow') {
        mat.color.set('#f4f9ff');
        mat.size = 0.22;
        mat.opacity = 0.85;
      } else {
        mat.color.set('#bed8eb');
        mat.size = 0.14;
        mat.opacity = 0.65;
      }
      mat.needsUpdate = true;
    }

    this.rainPoints.visible = activePrecip !== null && !this.isUnderwater && !this.isSheltered;
    if (this.rainPoints.visible) {
      this.rainPoints.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
      const posAttr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const windX = this.weather === 'storm' ? 4.2 : snowing ? 0.9 : 1.4;
      const speedMult = snowing ? 0.19 : 1.0;
      for (let i = 0; i < this.rainVelocities.length; i++) {
        const idx = i * 3;
        arr[idx] -= windX * dt;
        if (snowing) {
          arr[idx] += Math.sin(this.elapsedSeconds * 2.2 + i) * 0.75 * dt;
          arr[idx + 2] += Math.cos(this.elapsedSeconds * 1.9 + i * 0.7) * 0.75 * dt;
        }
        arr[idx + 1] -= this.rainVelocities[i] * speedMult * dt;
        if (arr[idx + 1] < -2.5) {
          arr[idx] = (Math.random() - 0.5) * 34;
          arr[idx + 1] = 16 + Math.random() * 4;
          arr[idx + 2] = (Math.random() - 0.5) * 34;
        }
      }
      posAttr.needsUpdate = true;
    }
  }

  private isSpawnBlockedByLightOrBuild(x: number, z: number): boolean {
    for (const cf of this.campfires.values()) {
      if (cf.data.lit && Math.hypot(cf.data.x - x, cf.data.z - z) < 15) return true;
    }
    for (const l of this.lanterns.values()) {
      if (l.data.lit && Math.hypot(l.data.x - x, l.data.z - z) < 13) return true;
    }
    for (const st of this.stations.values()) {
      const r = st.data.type === 'furnace' ? 12 : 11;
      if (Math.hypot(st.data.x - x, st.data.z - z) < r) return true;
    }
    for (const sp of this.survivalProps.values()) {
      const r =
        sp.data.type === 'ward_brazier' && sp.data.fill > 0.5
          ? 24
          : sp.data.type === 'hunter_totem'
          ? 16
          : sp.data.type === 'smokehouse' && sp.data.timer > 0
          ? 12
          : 10;
      if (Math.hypot(sp.data.x - x, sp.data.z - z) < r) return true;
    }
    const held = this.slots[this.selectedHotbar];
    if (!this.buildMode && !this.isUnderwater && (held?.itemId === 'torch' || held?.itemId === 'resin_torch')) {
      const torchR = held.itemId === 'resin_torch' ? 16 : 12;
      if (Math.hypot(this.playerPos.x - x, this.playerPos.z - z) < torchR) return true;
    }
    for (const v of this.builds.values()) {
      const cx = v.data.gx * CELL_W + CELL_W * 0.5;
      const cz = v.data.gz * CELL_W + CELL_W * 0.5;
      if (Math.hypot(cx - x, cz - z) < 13) return true;
    }
    for (const ch of this.chests.values()) {
      if (Math.hypot(ch.data.x - x, ch.data.z - z) < 10) return true;
    }
    for (const f of this.farms.values()) {
      if (Math.hypot(f.data.x - x, f.data.z - z) < 9) return true;
    }
    return false;
  }

  private spawnTreasureChests(): void {
    for (const tc of this.treasureChests.values()) {
      disposePropGroup(tc.group);
      this.scene.remove(tc.group);
    }
    this.treasureChests.clear();

    const sites: { id: string; label: string; x: number; z: number; rotY: number }[] = [
      { id: 'treasure_starter_cove', label: 'Ukryty kufer zatoki', x: -54, z: 58, rotY: 0.7 },
      { id: 'treasure_starter_north', label: 'Kufer północnego klifu', x: 36, z: -62, rotY: -0.9 },
      { id: 'treasure_mountain_west', label: 'Skarb przełęczy', x: 430, z: -420, rotY: 1.2 },
      { id: 'treasure_mountain_east', label: 'Kufer lodowego szczytu', x: 630, z: -290, rotY: -0.4 },
      { id: 'treasure_sun_desert', label: 'Skarb pustynnych wydm', x: -610, z: 420, rotY: 0.5 },
      { id: 'treasure_sun_oasis', label: 'Kufer przy oazie', x: -430, z: 260, rotY: -1.3 },
      { id: 'treasure_volcanic_crater', label: 'Skarb Wulkanicznej Grani', x: 684, z: 444, rotY: 0.9 },
      { id: 'treasure_volcanic_coast', label: 'Kufer bazaltowej zatoki', x: 490, z: 584, rotY: -0.6 },
      { id: 'treasure_jungle_ruins', label: 'Skarb Szmaragdowej Dżungli', x: -484, z: -536, rotY: 1.4 },
      { id: 'treasure_jungle_west', label: 'Kufer tropikalnej laguny', x: -660, z: -390, rotY: -0.8 },
      { id: 'treasure_swamp_north', label: 'Skarb Mrocznych Bagien', x: 84, z: 610, rotY: 0.4 },
      { id: 'treasure_swamp_deep', label: 'Kufer zatopionych torfowisk', x: -56, z: 730, rotY: -1.1 },
      { id: 'treasure_crystal_west', label: 'Skarb Kryształowego Atolu', x: -850, z: 20, rotY: 1.1 },
      { id: 'treasure_crystal_reef', label: 'Kufer koralowej groty', x: -736, z: -96, rotY: -0.5 },
      { id: 'treasure_ruins_temple', label: 'Skarb Pradawnych Ruin', x: 756, z: -24, rotY: 0.8 },
      { id: 'treasure_ruins_vault', label: 'Kufer strażnika ruin', x: 872, z: 84, rotY: -1.3 },
    ];

    for (const site of sites) {
      if (this.lootedTreasures.has(site.id)) continue;
      let tx = site.x;
      let tz = site.z;
      let ty = this.getGroundHeight(tx, tz);
      if (ty < WATER_LEVEL + 0.25) {
        const isl = getNearestIsland(tx, tz).island;
        for (let step = 1; step <= 8 && ty < WATER_LEVEL + 0.25; step++) {
          const frac = step / 10;
          tx = THREE.MathUtils.lerp(site.x, isl.cx, frac);
          tz = THREE.MathUtils.lerp(site.z, isl.cz, frac);
          ty = this.getGroundHeight(tx, tz);
        }
      }
      if (ty < WATER_LEVEL + 0.15) continue;
      const tv = createTreasureChestVisual(site.id, site.label, tx, ty, tz, site.rotY);
      this.scene.add(tv.group);
      this.treasureChests.set(site.id, tv);
    }
  }

  private openTreasureChest(treasureId: string): void {
    const tv = this.treasureChests.get(treasureId);
    if (!tv) return;
    const bonusMult = this.getUpgradeBonuses().treasureBonusMult;
    const coinCount = Math.round((2 + Math.floor(Math.random() * 2)) * bonusMult);
    const goldCount = Math.round((2 + Math.floor(Math.random() * 3)) * bonusMult);
    const lootPlan: { itemId: ItemId; count: number; valuable?: boolean }[] = [
      { itemId: 'ancient_coin', count: coinCount, valuable: true },
      { itemId: 'gold', count: goldCount },
      { itemId: 'iron', count: 2 + Math.floor(Math.random() * 2) },
      { itemId: 'arrow', count: 5 + Math.floor(Math.random() * 4) },
      { itemId: 'jerky', count: 2 },
      { itemId: Math.random() < 0.5 ? 'amber' : 'pearl', count: 1 + Math.floor(Math.random() * 2), valuable: true },
    ];
    if (Math.random() < 0.55) {
      lootPlan.push({ itemId: 'crystal_shard', count: bonusMult > 1 ? 2 : 1, valuable: true });
    }

    const summary: string[] = [];
    let valuables = 0;
    let anyAdded = false;
    for (const entry of lootPlan) {
      const added = addItemToSlots(this.slots, entry.itemId, entry.count);
      if (added > 0) {
        anyAdded = true;
        summary.push(`+${added} ${ITEMS[entry.itemId].name}`);
        if (entry.valuable) valuables += added;
      }
    }
    if (!anyAdded) {
      this.pushToast('Zwolnij miejsce w plecaku, aby otworzyć skarb!', 'warn');
      return;
    }

    this.lootedTreasures.add(treasureId);
    disposePropGroup(tv.group);
    this.scene.remove(tv.group);
    this.treasureChests.delete(treasureId);
    this.sendNet({ type: 'world:treasure_looted', treasureId });
    sound.playTreasure();
    this.spawnParticles(new THREE.Vector3(tv.x, tv.y + 0.65, tv.z), '#ffd84d', 14);
    this.recordStat('treasuresOpened', 1);
    this.grantXp(35);
    if (valuables > 0) this.recordStat('valuablesFound', valuables);
    this.pushToast(`Otwarto ${tv.label}: ${summary.join(' · ')}`, 'gold');
    this.emitSnapshot();
  }

  private updateAnimals(dt: number, elapsed: number, sunSin: number): void {
    if (this.isMultiplayer && !this.isRoomHost()) return;
    const isNightOrDusk = sunSin < 0.08;
    if (this.animals.size < ANIMAL_MAX_ACTIVE) {
      this.animalSpawnTimer -= dt;
      if (this.animalSpawnTimer <= 0) {
        this.animalSpawnTimer = 3.2 + Math.random() * 3.5;
        let activeGuardians = 0;
        for (const a of this.animals.values()) {
          if (a.species === 'guardian') activeGuardians++;
        }
        for (let attempt = 0; attempt < 8; attempt++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 16 + Math.random() * 28;
          const ax = this.playerPos.x + Math.cos(ang) * dist;
          const az = this.playerPos.z + Math.sin(ang) * dist;
          if (Math.abs(ax) > WORLD_HALF_EXTENT - 4 || Math.abs(az) > WORLD_HALF_EXTENT - 4) continue;
          const ay = this.getGroundHeight(ax, az);
          if (ay < WATER_LEVEL + 0.08) continue;
          if (this.isSpawnBlockedByLightOrBuild(ax, az)) continue;

          const biome = getBiomeAt(ax, az);
          let species: AnimalSpecies;
          if (ay < WATER_LEVEL + 1.25) species = 'crab';
          else if ((biome === 'ruins' || biome === 'crystal') && activeGuardians < 2 && Math.random() < 0.45 && this.dayCount >= 2) {
            species = 'guardian';
          } else if (biome === 'swamp' && activeGuardians < 2 && Math.random() < 0.22 && this.dayCount >= 2) {
            species = 'guardian';
          } else if (biome === 'desert' || biome === 'savanna') {
            species = this.dayCount <= 1 ? 'boar' : Math.random() < 0.72 ? 'scorpion' : 'boar';
          } else if (this.dayCount <= 1) {
            // Peaceful Day 1 & Night 1: no hostile wolves!
            species = 'boar';
          } else if (biome === 'mountain') {
            species = Math.random() < 0.7 ? 'wolf' : 'boar';
          } else if (isNightOrDusk || ay > 6.5) {
            species = Math.random() < 0.6 ? 'wolf' : 'boar';
          } else {
            species = Math.random() < 0.72 ? 'boar' : 'wolf';
          }

          const id = `an_${this.animalSeq++}`;
          const isFrost = species === 'wolf' && biome === 'mountain';
          const isAlpha = species === 'wolf' && Math.random() < 0.35;
          const an = createAnimalVisual(id, species, ax, ay, az, {
            frostWolf: isFrost,
            alphaWolf: isAlpha,
          });
          this.scene.add(an.group);
          this.animals.set(id, an);

          // Wolves spawn in coordinated packs (2-3)
          if (species === 'wolf' && this.animals.size < ANIMAL_MAX_ACTIVE) {
            const extraCount = Math.random() < 0.45 ? 2 : 1;
            for (let p = 0; p < extraCount && this.animals.size < ANIMAL_MAX_ACTIVE; p++) {
              const pAng = ang + (p + 1) * 1.15;
              const px2 = ax + Math.cos(pAng) * 3.4;
              const pz2 = az + Math.sin(pAng) * 3.4;
              const py2 = this.getGroundHeight(px2, pz2);
              if (py2 >= WATER_LEVEL + 0.15 && !this.isSpawnBlockedByLightOrBuild(px2, pz2)) {
                const pid = `an_${this.animalSeq++}`;
                const mate = createAnimalVisual(pid, 'wolf', px2, py2, pz2, {
                  frostWolf: isFrost,
                  alphaWolf: false,
                });
                this.scene.add(mate.group);
                this.animals.set(pid, mate);
              }
            }
          }
          break;
        }
      }
    }

    const playerOnWater =
      this.activeBoatId !== null || this.playerPos.y < WATER_LEVEL - 0.35;

    for (const [id, an] of Array.from(this.animals.entries())) {
      if (an.hitFlash > 0) {
        an.hitFlash = Math.max(0, an.hitFlash - dt);
        an.bodyMat.emissive.set(an.hitFlash > 0 ? '#7a1912' : '#000000');
        an.bodyMat.emissiveIntensity = an.hitFlash > 0 ? 0.75 : 0;
      }

      const dPlayer = Math.hypot(
        this.playerPos.x - an.group.position.x,
        this.playerPos.z - an.group.position.z
      );
      if (dPlayer > 88) {
        disposePropGroup(an.group);
        this.scene.remove(an.group);
        this.animals.delete(id);
        continue;
      }

      if (an.knockbackVel.lengthSq() > 0.01) {
        const nx = an.group.position.x + an.knockbackVel.x * dt;
        const nz = an.group.position.z + an.knockbackVel.z * dt;
        if (this.getGroundHeight(nx, nz) >= WATER_LEVEL + 0.08) {
          an.group.position.x = nx;
          an.group.position.z = nz;
        }
        an.knockbackVel.multiplyScalar(Math.max(0, 1 - dt * 8));
      }

      an.howlCooldown = Math.max(0, an.howlCooldown - dt);
      an.pounceCooldown = Math.max(0, an.pounceCooldown - dt);
      an.slamCooldown = Math.max(0, an.slamCooldown - dt);

      if (an.stunTimer > 0) {
        an.stunTimer = Math.max(0, an.stunTimer - dt);
        an.headPivot.rotation.y = Math.sin(elapsed * 22) * 0.16;
        continue;
      }

      const wasAggro = an.aggro;
      const peacefulFirstDay = this.dayCount <= 1;
      if (
        !peacefulFirstDay &&
        (an.species === 'guardian' || an.species === 'wolf' || an.species === 'scorpion') &&
        !playerOnWater &&
        dPlayer < (an.species === 'guardian' ? 18 : isNightOrDusk ? 18 : 11)
      ) {
        an.aggro = true;
      } else if (peacefulFirstDay && (an.species === 'wolf' || an.species === 'guardian' || an.species === 'scorpion')) {
        an.aggro = false;
      } else if (playerOnWater || dPlayer > 25) {
        an.aggro = false;
      }

      // Wolf pack howl when spotting player
      if (an.species === 'wolf' && an.aggro && !wasAggro && an.howlCooldown <= 0) {
        an.howlCooldown = 16;
        sound.playWolfHowl(an.isAlpha);
        for (const other of this.animals.values()) {
          if (other.id !== id && other.species === 'wolf') {
            if (other.group.position.distanceTo(an.group.position) <= 30) {
              other.aggro = true;
              other.howlCooldown = Math.max(other.howlCooldown, 10);
            }
          }
        }
      }

      an.attackCooldown = Math.max(0, an.attackCooldown - dt);
      let dirX = 0;
      let dirZ = 0;
      let speed = 0;

      if (an.aggro && !playerOnWater && an.species !== 'crab') {
        const dx = this.playerPos.x - an.group.position.x;
        const dz = this.playerPos.z - an.group.position.z;
        const dist = Math.max(0.01, Math.hypot(dx, dz));
        const reachDist = an.species === 'guardian' ? 2.25 : 1.75;

        // Guardian AoE Ground Slam
        if (
          an.species === 'guardian' &&
          dist <= 3.6 &&
          an.slamCooldown <= 0 &&
          Math.abs(this.playerPos.y - an.group.position.y) < 2.6
        ) {
          an.slamCooldown = 4.6;
          an.attackCooldown = Math.max(an.attackCooldown, 1.35);
          sound.playGuardianSlam();
          this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.45);
          this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.045);
          this.spawnParticles(an.group.position.clone().add(new THREE.Vector3(0, 0.35, 0)), '#63e3ff', 14);
          this.applyPlayerDamage(26, 'Wstrząs Starożytnego Strażnika', {
            sourcePos: an.group.position,
            blood: true,
            knockback: 9.5,
            woundInflict: 28,
            bleedInflict: 22,
            respawnToast: 'Wstrząs Strażnika odrzucił Cię na brzeg!',
          });
        } else if (an.species === 'wolf' && an.pounceWindup > 0) {
          // Wolf crouch telegraph before pounce
          an.pounceWindup = Math.max(0, an.pounceWindup - dt);
          dirX = dx / dist;
          dirZ = dz / dist;
          an.group.rotation.y = Math.atan2(dirX, dirZ);
          an.bodyPivot.position.y = -0.14;
          an.headPivot.rotation.x = 0.28;
          if (an.pounceWindup <= 0) {
            an.pounceTimer = 0.38;
            an.pounceCooldown = an.isAlpha ? 3.2 : 4.2;
            an.pounceDirX = dirX;
            an.pounceDirZ = dirZ;
            sound.playAnimalHit();
          }
        } else if (an.species === 'wolf' && an.pounceTimer > 0) {
          // Fast pounce lunge!
          an.pounceTimer = Math.max(0, an.pounceTimer - dt);
          an.bodyPivot.position.y = 0.16;
          an.headPivot.rotation.x = 0;
          dirX = an.pounceDirX;
          dirZ = an.pounceDirZ;
          speed = an.isAlpha ? 14.2 : 12.6;
          if (dist <= 1.95 && an.attackCooldown <= 0 && Math.abs(this.playerPos.y - an.group.position.y) < 2.2) {
            an.attackCooldown = 1.15;
            an.pounceTimer = 0;
            const dmg = an.isAlpha ? 17 : an.frostWolf ? 14 : 12;
            if (an.frostWolf) {
              this.warmth = Math.max(0, this.warmth - 7);
            }
            this.applyPlayerDamage(
              dmg,
              an.isAlpha ? 'Skok alfy wilków' : an.frostWolf ? 'Skok mroźnego wilka' : 'Skok wilka',
              {
                sourcePos: an.group.position,
                blood: true,
                knockback: 6.4,
                woundInflict: an.isAlpha ? 26 : 22,
                bleedInflict: an.isAlpha ? 36 : 30,
                respawnToast: 'Wataha wilków dopadła Cię w dziczy — ocknąłeś się przy bezpiecznym brzegu!',
              }
            );
          }
        } else if (an.species === 'wolf' && dist >= 4.0 && dist <= 9.2 && an.pounceCooldown <= 0) {
          // Initiate pounce telegraph!
          an.pounceWindup = 0.42;
        } else if (dist > reachDist) {
          an.bodyPivot.position.y = 0;
          an.headPivot.rotation.x = 0;
          if (an.species === 'wolf' && an.attackCooldown > 0 && dist < 4.5) {
            // Circle-strafe flanking during bite cooldown
            const strafe = an.strafeDir || 1;
            dirX = (-dz / dist) * strafe * 0.85 + (dx / dist) * 0.25;
            dirZ = (dx / dist) * strafe * 0.85 + (dz / dist) * 0.25;
            const nl = Math.max(0.01, Math.hypot(dirX, dirZ));
            dirX /= nl;
            dirZ /= nl;
            speed = an.isAlpha ? 4.8 : 4.2;
          } else if (an.species === 'scorpion') {
            // Erratic zigzag scuttling approach
            const zig = Math.sin(elapsed * 5.2 + an.walkPhase) * 0.45;
            dirX = dx / dist + (-dz / dist) * zig;
            dirZ = dz / dist + (dx / dist) * zig;
            const nl = Math.max(0.01, Math.hypot(dirX, dirZ));
            dirX /= nl;
            dirZ /= nl;
            speed = 5.1;
          } else {
            dirX = dx / dist;
            dirZ = dz / dist;
            speed =
              an.species === 'guardian'
                ? 4.25
                : an.species === 'wolf'
                ? an.isAlpha ? 5.95 : 5.35
                : an.species === 'boar' && an.hp < an.maxHp
                ? 6.6
                : 4.5;
          }
        } else if (
          an.attackCooldown <= 0 &&
          Math.abs(this.playerPos.y - an.group.position.y) < 2.1
        ) {
          an.bodyPivot.position.y = 0;
          an.headPivot.rotation.x = 0;
          an.attackCooldown =
            an.species === 'guardian'
              ? 1.5
              : an.species === 'scorpion'
              ? 1.05
              : an.species === 'wolf'
              ? an.isAlpha ? 1.05 : 1.22
              : 1.5;
          const dmg =
            an.species === 'guardian'
              ? 22
              : an.species === 'wolf'
              ? an.isAlpha ? 16 : an.frostWolf ? 13 : 11
              : an.species === 'scorpion'
              ? 11
              : 12;
          if (an.species === 'wolf' && an.frostWolf) {
            this.warmth = Math.max(0, this.warmth - 7);
          }
          if (an.species === 'scorpion') {
            this.stamina = Math.max(0, this.stamina - 15);
          }
          const label =
            an.species === 'guardian'
              ? 'Cios Starożytnego Strażnika'
              : an.species === 'wolf'
              ? an.isAlpha
                ? 'Rozszarpanie alfy wilków'
                : an.frostWolf
                ? 'Ugryzienie mroźnego wilka'
                : 'Ugryzienie wilka'
              : an.species === 'scorpion'
              ? 'Jadowite żądło skorpiona'
              : 'Szarża dzika';
          this.applyPlayerDamage(dmg, label, {
            sourcePos: an.group.position,
            blood: true,
            knockback: an.species === 'guardian' ? 7.0 : 4.5,
            woundInflict:
              an.species === 'guardian'
                ? 26
                : an.species === 'wolf'
                ? an.isAlpha ? 26 : an.frostWolf ? 24 : 20
                : an.species === 'scorpion'
                ? 18
                : 16,
            bleedInflict:
              an.species === 'guardian'
                ? 20
                : an.species === 'wolf'
                ? an.isAlpha ? 36 : an.frostWolf ? 32 : 28
                : an.species === 'scorpion'
                ? 24
                : 20,
            respawnToast: `${label} powaliło Cię — ocknąłeś się przy bezpiecznym brzegu!`,
          });
        }
      } else if (an.aggro && an.species === 'crab') {
        an.bodyPivot.position.y = 0;
        // Crabs scuttle away when struck
        const dx = an.group.position.x - this.playerPos.x;
        const dz = an.group.position.z - this.playerPos.z;
        const dist = Math.max(0.01, Math.hypot(dx, dz));
        dirX = dx / dist;
        dirZ = dz / dist;
        speed = 3.2;
      } else {
        an.bodyPivot.position.y = 0;
        an.headPivot.rotation.x = 0;
        an.wanderTimer -= dt;
        if (an.wanderTimer <= 0) {
          an.wanderTimer = 2.5 + Math.random() * 4.5;
          an.wanderAngle += (Math.random() - 0.5) * 2.4;
        }
        dirX = Math.sin(an.wanderAngle);
        dirZ = Math.cos(an.wanderAngle);
        speed = an.species === 'crab' ? 1.05 : an.species === 'guardian' ? 1.25 : 1.55;
      }

      if (speed > 0) {
        const cx = an.group.position.x + dirX * speed * dt;
        const cz = an.group.position.z + dirZ * speed * dt;
        const cy = this.getGroundHeight(cx, cz);
        const minHeight = an.species === 'crab' ? WATER_LEVEL - 0.05 : WATER_LEVEL + 0.15;
        const maxHeight = an.species === 'crab' ? WATER_LEVEL + 1.8 : 28;
        if (
          cy >= minHeight &&
          cy <= maxHeight &&
          Math.abs(cx) < WORLD_HALF_EXTENT &&
          Math.abs(cz) < WORLD_HALF_EXTENT
        ) {
          _v3.set(cx, cy, cz);
          resolveWallCollisions(this.builds.values(), _v3, an.species === 'guardian' ? 0.55 : 0.4, 1.3);
          an.group.position.x = _v3.x;
          an.group.position.z = _v3.z;
          an.group.position.y = this.getGroundHeight(_v3.x, _v3.z) + an.bodyPivot.position.y;
          // Palisade spike recoil damage on contact
          if (an.aggro && an.attackCooldown <= 0) {
            for (const b of this.builds.values()) {
              if (b.data.type !== 'palisade') continue;
              const bx = b.data.gx * CELL_W + (b.data.rotation === 0 ? CELL_W / 2 : 0);
              const bz = b.data.gz * CELL_W + (b.data.rotation === 0 ? 0 : CELL_W / 2);
              if (Math.hypot(an.group.position.x - bx, an.group.position.z - bz) < 2.2) {
                an.attackCooldown = 0.9;
                this.attackAnimal(an, an.group.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 14);
                break;
              }
            }
          }
        } else {
          an.wanderAngle += Math.PI * 0.75;
        }
        an.group.rotation.y = Math.atan2(dirX, dirZ);
        an.walkPhase += dt * speed * 2.8;
        for (let i = 0; i < an.legPivots.length; i++) {
          const sign = i % 2 === 0 ? 1 : -1;
          an.legPivots[i].rotation.x = Math.sin(an.walkPhase) * 0.5 * sign;
        }
        an.headPivot.rotation.y = Math.sin(elapsed * 2.2 + an.walkPhase) * 0.08;
      }
    }
  }

  // ==================== OCEAN SHARKS & BLOOD SCENT ====================

  private spawnSharks(): void {
    const zones: { cx: number; cz: number; r: number }[] = [
      { cx: 264, cz: 184, r: 42 },
      { cx: -290, cz: -176, r: 42 },
      { cx: 384, cz: -240, r: 46 },
      { cx: -364, cz: 260, r: 46 },
      { cx: 440, cz: 380, r: 46 },
      { cx: -420, cz: -350, r: 46 },
      { cx: 270, cz: 580, r: 50 },
      { cx: -670, cz: 140, r: 50 },
      { cx: 690, cz: -150, r: 50 },
    ];
    for (const z of zones) {
      if (this.sharks.size >= 9) break;
      let sx = z.cx;
      let sz = z.cz;
      if (getBaseTerrainHeight(sx, sz) > WATER_LEVEL - 1.4) {
        const isl = getNearestIsland(sx, sz).island;
        const dx = sx - isl.cx;
        const dz = sz - isl.cz;
        const dl = Math.max(1, Math.hypot(dx, dz));
        sx = isl.cx + (dx / dl) * (isl.radius + 32);
        sz = isl.cz + (dz / dl) * (isl.radius + 32);
      }
      const id = `shark_${this.sharkSeq++}`;
      const sh = createSharkVisual(id, sx, sz, sx, sz, z.r);
      this.scene.add(sh.group);
      this.sharks.set(id, sh);
    }
  }

  private getBloodScentLevel(): number {
    let rawHold = 0;
    for (const s of this.slots) {
      if (!s) continue;
      if (s.itemId === 'raw_meat' || RAW_FISH_ITEM_IDS.includes(s.itemId)) {
        rawHold += s.count;
      }
    }
    const meatScent = Math.min(35, rawHold * 6);
    const inWaterNow =
      this.activeBoatId === null &&
      this.activeHorseId === null &&
      this.playerPos.y < WATER_LEVEL - 0.35;
    const bleedScent = this.bleedSeverity * (inWaterNow ? 1.15 : 0.72);
    return THREE.MathUtils.clamp(bleedScent + (inWaterNow ? meatScent : meatScent * 0.35), 0, 100);
  }

  private spawnBloodDecal(x: number, y: number, z: number, inWater: boolean): void {
    const decal = createBloodDecalVisual(x, y, z, inWater);
    this.scene.add(decal.mesh);
    this.bloodDecals.push(decal);
    if (this.bloodDecals.length > 36) {
      const oldest = this.bloodDecals.shift()!;
      this.scene.remove(oldest.mesh);
      oldest.mesh.geometry.dispose();
      (oldest.mesh.material as THREE.Material).dispose();
    }
  }

  private attackShark(
    sh: SharkVisual,
    point: THREE.Vector3,
    dmg: number,
    isCrit = false
  ): void {
    if (this.isMultiplayer && !this.isRoomHost()) {
      sh.hitFlash = 0.2;
      sound.playAnimalHit();
      this.spawnParticles(point, '#a82424', 10);
      this.sendNet({ type: 'mob:damage', mobKind: 'shark', mobId: sh.id, damage: dmg });
      return;
    }
    sh.hp -= dmg;
    sh.hitFlash = 0.2;
    const kx = sh.group.position.x - this.playerPos.x;
    const kz = sh.group.position.z - this.playerPos.z;
    const kl = Math.max(0.01, Math.hypot(kx, kz));
    sh.knockbackVel.set((kx / kl) * 7.2, 0, (kz / kl) * 7.2);

    sound.playAnimalHit();
    this.spawnParticles(point, '#a82424', 10);
    this.spawnBloodDecal(sh.group.position.x, WATER_LEVEL + 0.02, sh.group.position.z, true);

    if (sh.hp <= 0) {
      disposePropGroup(sh.group);
      this.scene.remove(sh.group);
      this.sharks.delete(sh.id);
      this.recordStat('animalsHunted', 1);
      this.grantXp(25);

      const loot: string[] = [];
      const mAdded = addItemToSlots(this.slots, 'raw_meat', 3);
      if (mAdded > 0) loot.push(`+${mAdded} Surowe mięso`);
      const bAdded = addItemToSlots(this.slots, 'bone', 2);
      if (bAdded > 0) loot.push(`+${bAdded} Kość`);
      if (Math.random() < 0.5) {
        const gem: ItemId = Math.random() < 0.55 ? 'pearl' : 'amber';
        if (addItemToSlots(this.slots, gem, 1) > 0) {
          this.recordStat('valuablesFound', 1);
          loot.push(`+1 ${ITEMS[gem].name}`);
        }
      }
      this.pushToast(
        loot.length > 0 ? `Upolowano rekina! ${loot.join(' · ')}` : 'Pokonano rekina!',
        'gold'
      );
      this.emitSnapshot();
    } else {
      if (isCrit) {
        this.pushToast(`Krytyk w rekina! (${dmg} obr.)`, 'gold');
      }
      this.emitSnapshot();
    }
  }

  private updateSharks(dt: number, elapsed: number): void {
    if (this.isMultiplayer && !this.isRoomHost()) return;
    if (this.sharks.size < 9) {
      this.sharkRespawnTimer -= dt;
      if (this.sharkRespawnTimer <= 0) {
        this.sharkRespawnTimer = 28;
        this.spawnSharks();
      }
    }

    const scent = this.getBloodScentLevel();
    const inOceanWater =
      this.activeBoatId === null &&
      this.activeHorseId === null &&
      !isLakeWaterAt(this.playerPos.x, this.playerPos.z) &&
      this.playerPos.y < WATER_LEVEL - 0.35;
    const smellRange = 40 + scent * 0.45;
    const activeBoat = this.activeBoatId ? this.boats.get(this.activeBoatId) : null;
    const boatSpeedNow = Math.hypot(this.playerVel.x, this.playerVel.z);

    for (const sh of Array.from(this.sharks.values())) {
      if (sh.hitFlash > 0) {
        sh.hitFlash = Math.max(0, sh.hitFlash - dt);
        sh.bodyMat.emissive.set(sh.hitFlash > 0 ? '#7a1912' : '#000000');
        sh.bodyMat.emissiveIntensity = sh.hitFlash > 0 ? 0.75 : 0;
      }
      if (sh.knockbackVel.lengthSq() > 0.01) {
        const kx = sh.group.position.x + sh.knockbackVel.x * dt;
        const kz = sh.group.position.z + sh.knockbackVel.z * dt;
        if (getBaseTerrainHeight(kx, kz) < WATER_LEVEL - 0.55) {
          sh.group.position.x = kx;
          sh.group.position.z = kz;
        }
        sh.knockbackVel.multiplyScalar(Math.max(0, 1 - dt * 6));
      }

      sh.attackCooldown = Math.max(0, sh.attackCooldown - dt);
      const dx = this.playerPos.x - sh.group.position.x;
      const dz = this.playerPos.z - sh.group.position.z;
      const dist = Math.hypot(dx, dz);
      const chasing = inOceanWater && dist < smellRange;

      let dirX = 0;
      let dirZ = 0;
      let speed = 4.2;

      if (chasing && dist > 1.8) {
        dirX = dx / Math.max(0.01, dist);
        dirZ = dz / Math.max(0.01, dist);
        speed = 7.4 + (scent / 100) * 2.2;
      } else {
        sh.patrolAngle += dt * 0.24;
        const tx = sh.patrolCenterX + Math.cos(sh.patrolAngle) * sh.patrolRadius;
        const tz = sh.patrolCenterZ + Math.sin(sh.patrolAngle) * sh.patrolRadius;
        const pdx = tx - sh.group.position.x;
        const pdz = tz - sh.group.position.z;
        const pd = Math.max(0.01, Math.hypot(pdx, pdz));
        dirX = pdx / pd;
        dirZ = pdz / pd;
        speed = 4.0;
      }

      const nx = sh.group.position.x + dirX * speed * dt;
      const nz = sh.group.position.z + dirZ * speed * dt;
      if (
        getBaseTerrainHeight(nx, nz) < WATER_LEVEL - 0.55 &&
        Math.abs(nx) < WORLD_HALF_EXTENT + 25 &&
        Math.abs(nz) < WORLD_HALF_EXTENT + 25
      ) {
        sh.group.position.x = nx;
        sh.group.position.z = nz;
      } else {
        sh.patrolAngle += 1.2;
      }

      const waveY = getWaterSurfaceY(sh.group.position.x, sh.group.position.z, elapsed);
      sh.group.position.y = waveY - 0.28 + Math.sin(elapsed * 2.4 + sh.swimPhase) * 0.06;
      sh.group.rotation.y = Math.atan2(dirX, dirZ);
      sh.tailPivot.rotation.y = Math.sin(elapsed * (chasing ? 11 : 5.4) + sh.swimPhase) * 0.38;
      sh.jawPivot.rotation.x = THREE.MathUtils.damp(sh.jawPivot.rotation.x, 0.08, 6, dt);

      if (activeBoat && dist < 3.1) {
        const boatTier: BoatTier = activeBoat.data.tier ?? 1;
        if (boatTier === 3 && boatSpeedNow >= 9.5) {
          this.attackShark(sh, sh.group.position.clone().add(new THREE.Vector3(0, 0.4, 0)), 38, true);
          this.pushToast('Galeon staranował rekina!', 'gold');
          continue;
        } else if (sh.attackCooldown <= 0 && !this.isCreative) {
          sh.attackCooldown = 2.6;
          sh.jawPivot.rotation.x = 0.58;
          sound.playSharkBite();
          const bMax = activeBoat.data.maxHp ?? getBoatMaxHp(boatTier);
          const nextBoatHp = (activeBoat.data.hp ?? bMax) - 18;
          activeBoat.data.maxHp = bMax;
          activeBoat.data.hp = Math.max(0, nextBoatHp);
          this.spawnParticles(activeBoat.group.position.clone().add(new THREE.Vector3(0, 0.3, 0)), '#cfa062', 8);
          if (activeBoat.data.hp <= 0) {
            const brokenId = activeBoat.data.id;
            this.disembarkBoat();
            disposePropGroup(activeBoat.group);
            this.scene.remove(activeBoat.group);
            this.boats.delete(brokenId);
            this.sendNet({ type: 'world:remove_boat', id: brokenId });
            this.pushToast('Rekin roztrzaskał kadłub łodzi!', 'warn');
          } else {
            this.sendNet({ type: 'world:upsert_boat', boat: activeBoat.data });
            this.pushToast(`Rekin gryzie kadłub! (${activeBoat.data.hp}/${bMax} HP) — [R] napraw`, 'warn');
          }
          this.emitSnapshot();
        }
      }

      if (inOceanWater && dist <= 2.35 && sh.attackCooldown <= 0) {
        sh.attackCooldown = 1.6;
        sh.jawPivot.rotation.x = 0.58;
        sound.playSharkBite();
        this.applyPlayerDamage(24, 'Atak rekina', {
          sourcePos: sh.group.position,
          blood: true,
          knockback: 6.2,
          woundInflict: 32,
          bleedInflict: 42,
          respawnToast: 'Rekin zaatakował Cię na otwartym oceanie — wyrzuciło Cię na brzeg!',
        });
      }
    }
  }

  private updateArrowsAndTraps(dt: number): void {
    // 1. Update flying arrows (check static wall/rock/terrain occlusion first so arrows never pierce walls)
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const ar = this.arrows[i];
      ar.life -= dt;
      if (ar.life <= 0) {
        disposePropGroup(ar.mesh);
        this.scene.remove(ar.mesh);
        this.arrows.splice(i, 1);
        continue;
      }
      const prevX = ar.pos.x;
      const prevY = ar.pos.y;
      const prevZ = ar.pos.z;
      ar.vel.y -= 11.5 * dt;
      const nextPos = _v1.copy(ar.pos).addScaledVector(ar.vel, dt);
      ar.pos.copy(nextPos);
      ar.mesh.position.copy(nextPos);
      if (ar.vel.lengthSq() > 0.1) {
        _v2.copy(nextPos).add(ar.vel);
        ar.mesh.lookAt(_v2);
      }

      let hitSomething = false;
      let obstacleT = 1.01;
      let obstaclePoint: THREE.Vector3 | null = null;
      _v2.set(nextPos.x - prevX, nextPos.y - prevY, nextPos.z - prevZ);
      const segLen = _v2.length();
      if (segLen > 0.001) {
        _v2.multiplyScalar(1 / segLen);
        _v3.set(prevX, prevY, prevZ);
        this.raycaster.set(_v3, _v2);
        this.raycaster.near = 0;
        this.raycaster.far = segLen;
        const obsRoots: THREE.Object3D[] = [
          ...this.rockMeshes,
          ...this.terrainMeshes,
          ...Array.from(this.builds.values()).map((b) => b.group),
        ];
        const oHits = this.raycaster.intersectObjects(obsRoots, true);
        for (const h of oHits) {
          if (h.object.userData.kind === 'window_slot' && !h.object.userData.hasGlass) continue;
          if (h.object.userData.kind === 'door') {
            const b = this.builds.get(h.object.userData.buildId as string);
            if (b && (b.data.door.isOpen || b.data.door.openProgress > 0.45)) continue;
          }
          obstacleT = h.distance / segLen;
          obstaclePoint = h.point.clone();
          break;
        }
      }

      if (this.isMultiplayer && this.roomMode === 'pvp') {
        for (const rp of this.remotePlayers.values()) {
          const clampedY = THREE.MathUtils.clamp(
            (prevY + nextPos.y) * 0.5,
            rp.group.position.y + 0.12,
            rp.group.position.y + 1.88
          );
          const dSq = distSqPointToSegment(
            rp.group.position.x,
            clampedY,
            rp.group.position.z,
            prevX,
            prevY,
            prevZ,
            nextPos.x,
            nextPos.y,
            nextPos.z
          );
          if (dSq <= 0.55 * 0.55) {
            const entFrac =
              segLen > 0.001
                ? THREE.MathUtils.clamp(
                    ((rp.group.position.x - prevX) * _v2.x +
                      (clampedY - prevY) * _v2.y +
                      (rp.group.position.z - prevZ) * _v2.z) /
                      segLen,
                    0,
                    1
                  )
                : 0;
            if (entFrac <= obstacleT) {
              const headshot = nextPos.y - rp.group.position.y >= 1.5;
              const dmg = headshot ? Math.round(ar.damage * 1.4) : ar.damage;
              sound.playArrowHit();
              this.recordStat('bowHits', 1);
              this.attackRemotePlayer(rp, nextPos.clone(), dmg, headshot, 'Łuk');
              hitSomething = true;
              break;
            }
          }
        }
      }

      if (ar.fromSkeleton) {
        if (this.playerPos.distanceTo(nextPos) <= 1.25 || (Math.hypot(this.playerPos.x - nextPos.x, this.playerPos.z - nextPos.z) <= 0.95 && Math.abs(this.playerPos.y + 0.95 - nextPos.y) <= 1.25)) {
          sound.playArrowHit();
          this.applyPlayerDamage(ar.damage, 'Strzała szkieleta łucznika', {
            sourcePos: ar.pos,
            blood: true,
            bleedInflict: 10,
            woundInflict: 12,
          });
          hitSomething = true;
        }
      }

      if (!hitSomething && !ar.fromSkeleton) {
        if (this.tryHitTitanWithSphere(nextPos, 2.4, Math.round(ar.damage * this.getUpgradeBonuses().bossDmgMult))) {
          sound.playArrowHit();
          this.recordStat('bowHits', 1);
          hitSomething = true;
        }
      }
      if (!hitSomething && !ar.fromSkeleton) {
        for (const sk of this.skeletons.values()) {
          if (sk.retreating) continue;
          const clampedY = THREE.MathUtils.clamp(
            (prevY + nextPos.y) * 0.5,
            sk.group.position.y + 0.12,
            sk.group.position.y + 1.98
          );
          const dSq = distSqPointToSegment(
            sk.group.position.x,
            clampedY,
            sk.group.position.z,
            prevX,
            prevY,
            prevZ,
            nextPos.x,
            nextPos.y,
            nextPos.z
          );
          if (dSq <= 0.58 * 0.58) {
            const entFrac =
              segLen > 0.001
                ? THREE.MathUtils.clamp(
                    ((sk.group.position.x - prevX) * _v2.x +
                      (clampedY - prevY) * _v2.y +
                      (sk.group.position.z - prevZ) * _v2.z) /
                      segLen,
                    0,
                    1
                  )
                : 0;
            if (entFrac <= obstacleT) {
              const headshot = nextPos.y - sk.group.position.y >= 1.52;
              const dmg = headshot ? Math.round(ar.damage * 1.4) : ar.damage;
              sound.playArrowHit();
              this.recordStat('bowHits', 1);
              this.attackSkeleton(sk, nextPos.clone(), dmg, headshot);
              hitSomething = true;
              break;
            }
          }
        }
      }

      if (!hitSomething) {
        for (const an of this.animals.values()) {
          const isGuardian = an.species === 'guardian';
          const maxH = an.species === 'crab' ? 0.64 : isGuardian ? 2.35 : 1.28;
          const clampedY = THREE.MathUtils.clamp(
            (prevY + nextPos.y) * 0.5,
            an.group.position.y + 0.05,
            an.group.position.y + maxH
          );
          const dSq = distSqPointToSegment(
            an.group.position.x,
            clampedY,
            an.group.position.z,
            prevX,
            prevY,
            prevZ,
            nextPos.x,
            nextPos.y,
            nextPos.z
          );
          const hitR = an.species === 'crab' ? 0.5 : isGuardian ? 0.92 : 0.62;
          if (dSq <= hitR * hitR) {
            const entFrac =
              segLen > 0.001
                ? THREE.MathUtils.clamp(
                    ((an.group.position.x - prevX) * _v2.x +
                      (clampedY - prevY) * _v2.y +
                      (an.group.position.z - prevZ) * _v2.z) /
                      segLen,
                    0,
                    1
                  )
                : 0;
            if (entFrac <= obstacleT) {
              const headshot = isGuardian && nextPos.y - an.group.position.y >= 1.75;
              const dmg = headshot ? Math.round(ar.damage * 1.35) : ar.damage;
              sound.playArrowHit();
              this.recordStat('bowHits', 1);
              this.attackAnimal(an, nextPos.clone(), dmg, headshot);
              hitSomething = true;
              break;
            }
          }
        }
      }

      if (!hitSomething) {
        for (const lv of this.livestock.values()) {
          const maxH = lv.data.species === 'chicken' ? 0.68 : 1.22;
          const clampedY = THREE.MathUtils.clamp(
            (prevY + nextPos.y) * 0.5,
            lv.group.position.y + 0.05,
            lv.group.position.y + maxH
          );
          const dSq = distSqPointToSegment(
            lv.group.position.x,
            clampedY,
            lv.group.position.z,
            prevX,
            prevY,
            prevZ,
            nextPos.x,
            nextPos.y,
            nextPos.z
          );
          const hitR = lv.data.species === 'chicken' ? 0.42 : 0.62;
          if (dSq <= hitR * hitR) {
            const entFrac =
              segLen > 0.001
                ? THREE.MathUtils.clamp(
                    ((lv.group.position.x - prevX) * _v2.x +
                      (clampedY - prevY) * _v2.y +
                      (lv.group.position.z - prevZ) * _v2.z) /
                      segLen,
                    0,
                    1
                  )
                : 0;
            if (entFrac <= obstacleT) {
              sound.playArrowHit();
              this.recordStat('bowHits', 1);
              this.attackLivestock(lv, nextPos.clone(), ar.damage);
              hitSomething = true;
              break;
            }
          }
        }
      }

      if (!hitSomething) {
        for (const sh of this.sharks.values()) {
          const clampedY = THREE.MathUtils.clamp(
            (prevY + nextPos.y) * 0.5,
            sh.group.position.y - 0.35,
            sh.group.position.y + 0.65
          );
          const dSq = distSqPointToSegment(
            sh.group.position.x,
            clampedY,
            sh.group.position.z,
            prevX,
            prevY,
            prevZ,
            nextPos.x,
            nextPos.y,
            nextPos.z
          );
          if (dSq <= 0.68 * 0.68) {
            const entFrac =
              segLen > 0.001
                ? THREE.MathUtils.clamp(
                    ((sh.group.position.x - prevX) * _v2.x +
                      (clampedY - prevY) * _v2.y +
                      (sh.group.position.z - prevZ) * _v2.z) /
                      segLen,
                    0,
                    1
                  )
                : 0;
            if (entFrac <= obstacleT) {
              sound.playArrowHit();
              this.recordStat('bowHits', 1);
              this.attackShark(sh, nextPos.clone(), ar.damage);
              hitSomething = true;
              break;
            }
          }
        }
      }

      if (!hitSomething && obstaclePoint) {
        this.spawnParticles(obstaclePoint, '#d8cfb8', 4);
        hitSomething = true;
      }

      if (!hitSomething && nextPos.y <= this.getGroundHeight(nextPos.x, nextPos.z)) {
        this.spawnParticles(nextPos.clone(), '#9f9482', 4);
        hitSomething = true;
      }

      if (hitSomething) {
        if (ar.kind === 'arrow_fire') {
          this.spawnParticles(nextPos.clone(), '#ff7b29', 10);
        } else if (ar.kind === 'arrow_obsidian') {
          this.spawnParticles(nextPos.clone(), '#9d4edd', 9);
        }
        disposePropGroup(ar.mesh);
        this.scene.remove(ar.mesh);
        this.arrows.splice(i, 1);
      }
    }

    // 2. Update survival props (rain barrel fill, beehive honey, spike/bear trap snapping, smokehouse, hunter totem)
    for (const [id, sp] of Array.from(this.survivalProps.entries())) {
      if (sp.data.type === 'rain_barrel') {
        const rate = this.weather === 'storm' ? 9.5 : this.weather === 'rain' ? 5.5 : 0;
        if (rate > 0 && sp.data.fill < 100) {
          sp.data.fill = Math.min(100, sp.data.fill + rate * dt);
          if (sp.waterMesh) {
            sp.waterMesh.visible = sp.data.fill > 2;
            sp.waterMesh.position.y = 0.14 + (sp.data.fill / 100) * 0.72;
          }
        }
      } else if (sp.data.type === 'beehive') {
        if (sp.data.fill < 3) {
          sp.data.timer += dt;
          if (sp.data.timer >= 36) {
            sp.data.timer = 0;
            sp.data.fill = Math.min(3, Math.floor(sp.data.fill) + 1);
            if (sp.honeyNodes) {
              for (let i = 0; i < sp.honeyNodes.length; i++) {
                sp.honeyNodes[i].visible = i < Math.floor(sp.data.fill);
              }
            }
            this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
          }
        }
      } else if (sp.data.type === 'spike_trap') {
        sp.data.timer = Math.max(0, sp.data.timer - dt);
        if (sp.data.timer <= 0 && sp.data.fill > 0) {
          let triggered = false;
          for (const sk of this.skeletons.values()) {
            if (sk.retreating) continue;
            if (
              Math.hypot(sk.group.position.x - sp.data.x, sk.group.position.z - sp.data.z) <= 1.2 &&
              Math.abs(sk.group.position.y - sp.data.y) <= 1.2
            ) {
              this.attackSkeleton(sk, sk.group.position.clone().add(new THREE.Vector3(0, 0.7, 0)), 34);
              triggered = true;
              break;
            }
          }
          if (!triggered) {
            for (const an of this.animals.values()) {
              if (
                Math.hypot(an.group.position.x - sp.data.x, an.group.position.z - sp.data.z) <= 1.2 &&
                Math.abs(an.group.position.y - sp.data.y) <= 1.2
              ) {
                this.attackAnimal(an, an.group.position.clone().add(new THREE.Vector3(0, 0.4, 0)), 34);
                triggered = true;
                break;
              }
            }
          }
          if (triggered) {
            sp.data.timer = 1.4;
            sp.data.fill = Math.max(0, sp.data.fill - 1);
            sound.playTrapSnap();
            if (sp.data.fill <= 0) {
              disposePropGroup(sp.group);
              this.scene.remove(sp.group);
              this.survivalProps.delete(id);
              this.sendNet({ type: 'world:remove_prop', id });
              this.pushToast('Pułapka z kolcami zużyła się!', 'neutral');
              this.emitSnapshot();
            } else {
              this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
            }
          }
        }
      } else if (sp.data.type === 'bear_trap') {
        if (sp.data.fill >= 0.5) {
          let snapped = false;
          for (const sk of this.skeletons.values()) {
            if (sk.retreating) continue;
            if (
              Math.hypot(sk.group.position.x - sp.data.x, sk.group.position.z - sp.data.z) <= 1.15 &&
              Math.abs(sk.group.position.y - sp.data.y) <= 1.2
            ) {
              sk.stunTimer = 2.8;
              this.attackSkeleton(sk, sk.group.position.clone().add(new THREE.Vector3(0, 0.7, 0)), 62, true);
              snapped = true;
              break;
            }
          }
          if (!snapped) {
            for (const an of this.animals.values()) {
              if (
                Math.hypot(an.group.position.x - sp.data.x, an.group.position.z - sp.data.z) <= 1.15 &&
                Math.abs(an.group.position.y - sp.data.y) <= 1.2
              ) {
                an.stunTimer = 2.8;
                this.attackAnimal(an, an.group.position.clone().add(new THREE.Vector3(0, 0.4, 0)), 62, true);
                snapped = true;
                break;
              }
            }
          }
          if (snapped) {
            sp.data.fill = 0;
            if (sp.jawA) sp.jawA.rotation.x = 0.04;
            if (sp.jawB) sp.jawB.rotation.x = -0.04;
            sound.playTrapSnap();
            this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
            this.pushToast('Sidła żelazne zatrzasnęły się na wrogu! [E] uzbrój ponownie', 'gold');
          }
        }
      } else if (sp.data.type === 'fish_trap') {
        if (sp.data.fill < 3) {
          sp.data.timer += dt;
          if (sp.data.timer >= 38) {
            sp.data.timer = 0;
            sp.data.fill = Math.min(3, Math.floor(sp.data.fill) + 1);
            if (sp.trapFishNodes) {
              for (let i = 0; i < sp.trapFishNodes.length; i++) {
                sp.trapFishNodes[i].visible = i < Math.floor(sp.data.fill);
              }
            }
            this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
          }
        }
      } else if (sp.data.type === 'drying_rack') {
        if (sp.data.timer > 0 && sp.data.fill < 1) {
          sp.data.timer -= dt;
          if (sp.data.timer <= 0) {
            sp.data.timer = 0;
            sp.data.fill = 1;
            if (sp.dryRawNode) sp.dryRawNode.visible = false;
            if (sp.dryCuredNode) sp.dryCuredNode.visible = true;
            this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
          }
        }
      } else if (sp.data.type === 'smokehouse') {
        if (sp.data.timer > 0 && sp.data.fill < 1) {
          sp.data.timer -= dt;
          if (sp.data.timer <= 0) {
            sp.data.timer = 0;
            sp.data.fill = 1;
            if (sp.smokeRawNode) sp.smokeRawNode.visible = false;
            if (sp.smokeDoneNode) sp.smokeDoneNode.visible = true;
            if (sp.light) sp.light.intensity = 3.2;
            this.sendNet({ type: 'world:upsert_prop', prop: sp.data });
          }
        }
      } else if (sp.data.type === 'hunter_totem') {
        if (sp.totemRing) {
          sp.totemRing.rotation.y += dt * 1.4;
        }
      }
    }
  }

  // ==================== MULTIPLAYER HOST MOB SYNC ====================

  private tickMobNetworkSync(dt: number): void {
    if (!this.isMultiplayer || !this.isRoomHost()) return;
    this.mobNetSyncTimer += dt;
    if (this.mobNetSyncTimer < 0.16) return;
    this.mobNetSyncTimer = 0;
    const mobs: MobSyncSnapshot = {
      skeletons: Array.from(this.skeletons.values()).map((sk) => ({
        id: sk.id,
        x: Math.round(sk.group.position.x * 100) / 100,
        y: Math.round(sk.group.position.y * 100) / 100,
        z: Math.round(sk.group.position.z * 100) / 100,
        rotY: Math.round(sk.group.rotation.y * 100) / 100,
        hp: sk.hp,
        maxHp: sk.maxHp,
        isArmored: sk.isArmored,
      })),
      animals: Array.from(this.animals.values()).map((an) => ({
        id: an.id,
        species: an.species,
        x: Math.round(an.group.position.x * 100) / 100,
        y: Math.round(an.group.position.y * 100) / 100,
        z: Math.round(an.group.position.z * 100) / 100,
        rotY: Math.round(an.group.rotation.y * 100) / 100,
        hp: an.hp,
        maxHp: an.maxHp,
      })),
      sharks: Array.from(this.sharks.values()).map((sh) => ({
        id: sh.id,
        x: Math.round(sh.group.position.x * 100) / 100,
        z: Math.round(sh.group.position.z * 100) / 100,
        rotY: Math.round(sh.group.rotation.y * 100) / 100,
        hp: sh.hp,
        maxHp: sh.maxHp,
      })),
    };
    this.sendNet({ type: 'world:mobs_sync', mobs });
  }

  private applyRemoteMobSync(mobs: MobSyncSnapshot): void {
    const skIds = new Set<string>();
    for (const s of mobs.skeletons) {
      skIds.add(s.id);
      let vis = this.skeletons.get(s.id);
      if (!vis) {
        vis = createSkeletonVisual(s.id, s.x, s.y, s.z, { isArmored: Boolean(s.isArmored) });
        vis.maxHp = s.maxHp;
        vis.hp = s.hp;
        this.scene.add(vis.group);
        this.skeletons.set(s.id, vis);
      } else {
        vis.group.position.x = THREE.MathUtils.lerp(vis.group.position.x, s.x, 0.35);
        vis.group.position.y = THREE.MathUtils.lerp(vis.group.position.y, s.y, 0.35);
        vis.group.position.z = THREE.MathUtils.lerp(vis.group.position.z, s.z, 0.35);
        vis.group.rotation.y = s.rotY;
        vis.hp = s.hp;
        vis.maxHp = s.maxHp;
      }
    }
    for (const [id, vis] of Array.from(this.skeletons.entries())) {
      if (!skIds.has(id)) {
        disposePropGroup(vis.group);
        this.scene.remove(vis.group);
        this.skeletons.delete(id);
      }
    }

    const anIds = new Set<string>();
    for (const a of mobs.animals) {
      anIds.add(a.id);
      let vis = this.animals.get(a.id);
      if (!vis) {
        vis = createAnimalVisual(a.id, a.species, a.x, a.y, a.z);
        vis.maxHp = a.maxHp;
        vis.hp = a.hp;
        this.scene.add(vis.group);
        this.animals.set(a.id, vis);
      } else {
        vis.group.position.x = THREE.MathUtils.lerp(vis.group.position.x, a.x, 0.35);
        vis.group.position.y = THREE.MathUtils.lerp(vis.group.position.y, a.y, 0.35);
        vis.group.position.z = THREE.MathUtils.lerp(vis.group.position.z, a.z, 0.35);
        vis.group.rotation.y = a.rotY;
        vis.hp = a.hp;
        vis.maxHp = a.maxHp;
      }
    }
    for (const [id, vis] of Array.from(this.animals.entries())) {
      if (!anIds.has(id)) {
        disposePropGroup(vis.group);
        this.scene.remove(vis.group);
        this.animals.delete(id);
      }
    }

    const shIds = new Set<string>();
    for (const sh of mobs.sharks) {
      shIds.add(sh.id);
      let vis = this.sharks.get(sh.id);
      if (!vis) {
        vis = createSharkVisual(sh.id, sh.x, sh.z, sh.x, sh.z, 42);
        vis.maxHp = sh.maxHp;
        vis.hp = sh.hp;
        this.scene.add(vis.group);
        this.sharks.set(sh.id, vis);
      } else {
        vis.group.position.x = THREE.MathUtils.lerp(vis.group.position.x, sh.x, 0.35);
        vis.group.position.z = THREE.MathUtils.lerp(vis.group.position.z, sh.z, 0.35);
        vis.group.rotation.y = sh.rotY;
        vis.hp = sh.hp;
        vis.maxHp = sh.maxHp;
      }
    }
    for (const [id, vis] of Array.from(this.sharks.entries())) {
      if (!shIds.has(id)) {
        disposePropGroup(vis.group);
        this.scene.remove(vis.group);
        this.sharks.delete(id);
      }
    }
  }

  private handleRemoteMobDamage(
    attackerId: string,
    kind: 'skeleton' | 'animal' | 'shark',
    mobId: string,
    dmg: number
  ): void {
    if (kind === 'skeleton') {
      const sk = this.skeletons.get(mobId);
      if (!sk) return;
      sk.hp -= dmg;
      sk.hitFlash = 0.18;
      if (sk.hp <= 0) {
        this.sendNet({
          type: 'mob:died',
          targetPlayerId: attackerId,
          mobKind: 'skeleton',
          mobId: sk.id,
          isArmored: sk.isArmored,
          x: sk.group.position.x,
          y: sk.group.position.y,
          z: sk.group.position.z,
        });
        disposePropGroup(sk.group);
        this.scene.remove(sk.group);
        this.skeletons.delete(sk.id);
        this.mobNetSyncTimer = 99;
      }
    } else if (kind === 'animal') {
      const an = this.animals.get(mobId);
      if (!an) return;
      an.hp -= dmg;
      an.hitFlash = 0.18;
      an.aggro = true;
      if (an.hp <= 0) {
        this.sendNet({
          type: 'mob:died',
          targetPlayerId: attackerId,
          mobKind: 'animal',
          mobId: an.id,
          species: an.species,
          x: an.group.position.x,
          y: an.group.position.y,
          z: an.group.position.z,
        });
        disposePropGroup(an.group);
        this.scene.remove(an.group);
        this.animals.delete(an.id);
        this.mobNetSyncTimer = 99;
      }
    } else if (kind === 'shark') {
      const sh = this.sharks.get(mobId);
      if (!sh) return;
      sh.hp -= dmg;
      sh.hitFlash = 0.2;
      if (sh.hp <= 0) {
        this.sendNet({
          type: 'mob:died',
          targetPlayerId: attackerId,
          mobKind: 'shark',
          mobId: sh.id,
          x: sh.group.position.x,
          y: WATER_LEVEL,
          z: sh.group.position.z,
        });
        disposePropGroup(sh.group);
        this.scene.remove(sh.group);
        this.sharks.delete(sh.id);
        this.mobNetSyncTimer = 99;
      }
    }
  }

  private grantRemoteMobKillLoot(
    kind: 'skeleton' | 'animal' | 'shark',
    species?: AnimalSpecies,
    isArmored = false
  ): void {
    const loot: string[] = [];
    if (kind === 'skeleton') {
      this.recordStat('skeletonsSlain', 1);
      this.grantXp(isArmored ? 30 : 20);
      const b = addItemToSlots(this.slots, 'bone', 1 + Math.floor(Math.random() * 2));
      if (b > 0) loot.push(`+${b} Kość`);
      if (addItemToSlots(this.slots, 'ancient_coin', 1) > 0) loot.push('+1 Starożytna moneta');
      this.pushToast(loot.length ? `Pokonano szkieleta! ${loot.join(' · ')}` : 'Pokonano szkieleta!', 'gold');
    } else if (kind === 'shark') {
      this.recordStat('animalsHunted', 1);
      this.grantXp(25);
      const m = addItemToSlots(this.slots, 'raw_meat', 3);
      if (m > 0) loot.push(`+${m} Surowe mięso`);
      const b = addItemToSlots(this.slots, 'bone', 2);
      if (b > 0) loot.push(`+${b} Kość`);
      this.pushToast(loot.length ? `Upolowano rekina! ${loot.join(' · ')}` : 'Upolowano rekina!', 'gold');
    } else {
      this.recordStat('animalsHunted', 1);
      this.grantXp(species === 'guardian' ? 45 : 18);
      if (species === 'guardian') {
        const c = addItemToSlots(this.slots, 'crystal_shard', 2);
        if (c > 0) loot.push(`+${c} Odłamek kryształu`);
      } else {
        const m = addItemToSlots(this.slots, 'raw_meat', 2);
        if (m > 0) loot.push(`+${m} Surowe mięso`);
        const l = addItemToSlots(this.slots, 'leather', 1);
        if (l > 0) loot.push(`+${l} Skóra`);
      }
      this.pushToast(loot.length ? `Upolowano! ${loot.join(' · ')}` : 'Pokonano przeciwnika!', 'gold');
    }
    this.emitSnapshot();
  }

  // ==================== NIGHT SKELETONS ====================

  private updateSkeletons(dt: number, elapsed: number, sunSin: number): void {
    if (this.isMultiplayer && !this.isRoomHost()) return;
    const isNight = sunSin < -0.06;
    const isDawnRetreat = sunSin >= -0.04;
    const isBloodMoon = isNight && this.dayCount >= 2 && this.dayCount % 4 === 0;

    if (isBloodMoon && this.lastBloodMoonDay !== this.dayCount) {
      this.lastBloodMoonDay = this.dayCount;
      sound.playSkeletonAlert();
      this.pushToast('Krwawy Księżyc! Nocne szkielety są szybsze i silniejsze!', 'warn');
    }

    if (isDawnRetreat && this.skeletons.size > 0 && !this.dawnFleeNotified) {
      this.dawnFleeNotified = true;
      this.pushToast('Nadchodzi świt — nocne szkielety kryją się pod ziemią!', 'neutral');
    }
    if (isNight) {
      this.dawnFleeNotified = false;
    }

    const maxSkels = isBloodMoon ? SKELETON_MAX_ACTIVE + 2 : SKELETON_MAX_ACTIVE;

    // Peaceful Day 1 & Night 1: no night skeletons spawn so player can build camp!
    if (isNight && this.dayCount <= 1) {
      if (!this.peacefulNightNotified) {
        this.peacefulNightNotified = true;
        this.pushToast('Pierwsza noc jest spokojna — brak szkieletów i wilków. Przygotuj obóz!', 'gain');
      }
    } else if (isNight && this.skeletons.size < maxSkels) {
      this.skeletonSpawnTimer -= dt;
      if (this.skeletonSpawnTimer <= 0) {
        this.skeletonSpawnTimer = (isBloodMoon ? 4.8 : 6.5) + Math.random() * 4.5;
        for (let attempt = 0; attempt < 10; attempt++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 16 + Math.random() * 14;
          const sx = this.playerPos.x + Math.cos(ang) * dist;
          const sz = this.playerPos.z + Math.sin(ang) * dist;
          if (Math.abs(sx) > WORLD_HALF_EXTENT - 6 || Math.abs(sz) > WORLD_HALF_EXTENT - 6) continue;
          const sy = this.getGroundHeight(sx, sz);
          if (sy < WATER_LEVEL + 0.55) continue;
          if (this.isSpawnBlockedByLightOrBuild(sx, sz)) continue;

          const id = `sk_${this.skeletonSeq++}`;
          const spawnBiome = getBiomeAt(sx, sz);
          const nearCoast = sy < WATER_LEVEL + 2.4;
          const r = Math.random();
          let skeletonType: SkeletonType = 'normal';
          if (r < (isBloodMoon ? 0.16 : spawnBiome === 'ruins' || spawnBiome === 'crystal' ? 0.11 : 0.055)) {
            skeletonType = 'giant';
          } else if (spawnBiome === 'mountain' && r < 0.56) {
            skeletonType = 'frost';
          } else if (spawnBiome === 'volcanic' && r < 0.56) {
            skeletonType = 'pyro';
          } else if (nearCoast && r < 0.52) {
            skeletonType = 'pirate';
          } else {
            const roll = Math.random();
            if (roll < 0.18) skeletonType = 'archer';
            else if (roll < 0.34) skeletonType = 'pirate';
            else if (roll < 0.49) skeletonType = 'berserker';
            else if (roll < 0.62) skeletonType = 'frost';
            else if (roll < 0.74) skeletonType = 'pyro';
            else if (roll < (isBloodMoon ? 0.92 : 0.87)) skeletonType = 'armored';
            else skeletonType = 'normal';
          }
          const isArmored = skeletonType === 'armored' || skeletonType === 'giant';
          const sk = createSkeletonVisual(id, sx, sy, sz, { isArmored, skeletonType });
          this.scene.add(sk.group);
          this.skeletons.set(id, sk);
          sound.playSkeletonAlert();
          this.spawnParticles(
            new THREE.Vector3(sx, sy + (skeletonType === 'giant' ? 0.8 : 0.3), sz),
            skeletonType === 'frost'
              ? '#70f8ff'
              : skeletonType === 'pyro'
              ? '#ff6b1a'
              : skeletonType === 'giant'
              ? '#c478ff'
              : '#9e9582',
            skeletonType === 'giant' ? 16 : 8
          );
          if (skeletonType === 'giant') {
            this.pushToast('Z ziemi wyłonił się Olbrzymi Król Szkieletów!', 'warn');
          }
          break;
        }
      }
    } else if (!isNight) {
      this.skeletonSpawnTimer = 3.5;
    }

    const playerOnWater =
      this.activeBoatId !== null || this.playerPos.y < WATER_LEVEL - 0.35;

    for (const [id, sk] of Array.from(this.skeletons.entries())) {
      if (sk.hitFlash > 0) {
        sk.hitFlash = Math.max(0, sk.hitFlash - dt);
        if (sk.hitFlash > 0) {
          sk.boneMat.emissive.set('#7a1912');
          sk.boneMat.emissiveIntensity = 0.85;
        } else if (sk.skeletonType === 'frost') {
          sk.boneMat.emissive.set('#134e6f');
          sk.boneMat.emissiveIntensity = 0.35;
        } else if (sk.skeletonType === 'pyro') {
          sk.boneMat.emissive.set('#3d1200');
          sk.boneMat.emissiveIntensity = 0.45;
        } else {
          sk.boneMat.emissive.set('#000000');
          sk.boneMat.emissiveIntensity = 0;
        }
      }

      if (isDawnRetreat) {
        sk.retreating = true;
      }

      // Emerge from earth at spawn, or burrow back down at dawn/twilight
      if (sk.retreating) {
        sk.emergeProgress = Math.max(0, sk.emergeProgress - dt * 0.72);
        const groundY = this.getGroundHeight(sk.group.position.x, sk.group.position.z);
        sk.bodyPivot.position.y = (sk.emergeProgress - 1) * 1.95;
        sk.group.position.y = groundY;
        if (sk.emergeProgress <= 0) {
          this.spawnParticles(new THREE.Vector3(sk.group.position.x, groundY + 0.15, sk.group.position.z), '#6b5e4c', 6);
          disposePropGroup(sk.group);
          this.scene.remove(sk.group);
          this.skeletons.delete(id);
        }
        continue;
      }

      if (sk.emergeProgress < 1) {
        sk.emergeProgress = Math.min(1, sk.emergeProgress + dt * 1.25);
        sk.bodyPivot.position.y = (sk.emergeProgress - 1) * 1.9;
        sk.armLeftPivot.rotation.x = -0.9;
        sk.armRightPivot.rotation.x = -0.9;
        continue;
      }
      sk.bodyPivot.position.y = 0;

      // Apply knockback decay
      if (sk.knockbackVel.lengthSq() > 0.01) {
        const nx = sk.group.position.x + sk.knockbackVel.x * dt;
        const nz = sk.group.position.z + sk.knockbackVel.z * dt;
        if (this.getGroundHeight(nx, nz) >= WATER_LEVEL + 0.15) {
          sk.group.position.x = nx;
          sk.group.position.z = nz;
        }
        sk.knockbackVel.multiplyScalar(Math.max(0, 1 - dt * 8));
      }

      sk.lungeCooldown = Math.max(0, sk.lungeCooldown - dt);
      sk.lungeTimer = Math.max(0, sk.lungeTimer - dt);
      if (sk.stunTimer > 0) {
        sk.stunTimer = Math.max(0, sk.stunTimer - dt);
        continue;
      }

      const dx = this.playerPos.x - sk.group.position.x;
      const dz = this.playerPos.z - sk.group.position.z;
      const dist = Math.hypot(dx, dz);

      // Repel from lit campfires, lanterns, standing torches, and ward braziers
      let repX = 0;
      let repZ = 0;
      for (const cf of this.campfires.values()) {
        if (!cf.data.lit) continue;
        const fx = sk.group.position.x - cf.data.x;
        const fz = sk.group.position.z - cf.data.z;
        const fd = Math.hypot(fx, fz);
        if (fd < 3.8 && fd > 0.01) {
          repX += (fx / fd) * 2.2;
          repZ += (fz / fd) * 2.2;
        }
      }
      for (const l of this.lanterns.values()) {
        if (!l.data.lit) continue;
        const lx = sk.group.position.x - l.data.x;
        const lz = sk.group.position.z - l.data.z;
        const ld = Math.hypot(lx, lz);
        if (ld < 4.2 && ld > 0.01) {
          repX += (lx / ld) * 2.0;
          repZ += (lz / ld) * 2.0;
        }
      }
      for (const sp of this.survivalProps.values()) {
        if (sp.data.type !== 'ward_brazier' || sp.data.fill <= 0.5) continue;
        const wx = sk.group.position.x - sp.data.x;
        const wz = sk.group.position.z - sp.data.z;
        const wd = Math.hypot(wx, wz);
        if (wd < 7.5 && wd > 0.01) {
          repX += (wx / wd) * 3.2;
          repZ += (wz / wd) * 3.2;
        }
      }

      let moveSpeed = 0;
      let dirX = 0;
      let dirZ = 0;
      const skType = sk.skeletonType;
      const isRangedArcher = skType === 'archer';
      const isPirate = skType === 'pirate';
      const isBerserker = skType === 'berserker';
      const isGiant = skType === 'giant';

      if (repX !== 0 || repZ !== 0) {
        const rLen = Math.hypot(repX, repZ);
        dirX = repX / rLen;
        dirZ = repZ / rLen;
        moveSpeed = isGiant ? 2.4 : 3.4;
      } else if (!playerOnWater && dist < (isBloodMoon ? 48 : 38)) {
        const toPX = dx / Math.max(0.01, dist);
        const toPZ = dz / Math.max(0.01, dist);
        if (isRangedArcher) {
          // Archer prefers 13..21m range
          if (dist < 9.5) {
            dirX = -toPX;
            dirZ = -toPZ;
            moveSpeed = 3.5;
          } else if (dist > 21) {
            dirX = toPX;
            dirZ = toPZ;
            moveSpeed = 3.9;
          }
        } else if (dist > (isGiant ? 3.0 : 1.75)) {
          dirX = toPX;
          dirZ = toPZ;
          if (!isGiant && sk.lungeTimer <= 0 && sk.lungeCooldown <= 0 && dist >= 3.4 && dist <= (isBerserker ? 9.5 : 7.8)) {
            sk.lungeTimer = isBerserker ? 0.52 : 0.42;
            sk.lungeCooldown = isBerserker ? 2.4 : sk.isArmored ? 3.5 : 4.8;
          }
          moveSpeed =
            sk.lungeTimer > 0
              ? isBerserker ? 8.6 : isBloodMoon ? 7.6 : 6.8
              : isGiant
              ? isBloodMoon ? 3.4 : 2.95
              : isBerserker
              ? isBloodMoon ? 5.9 : 5.35
              : isBloodMoon
              ? 4.65
              : sk.isArmored
              ? 4.05
              : isPirate
              ? 3.7
              : 3.85;
        }
      }

      if (moveSpeed > 0) {
        const candX = sk.group.position.x + dirX * moveSpeed * dt;
        const candZ = sk.group.position.z + dirZ * moveSpeed * dt;
        const candGround = this.getGroundHeight(candX, candZ);
        if (
          candGround >= WATER_LEVEL + 0.18 &&
          Math.abs(candX) < WORLD_HALF_EXTENT &&
          Math.abs(candZ) < WORLD_HALF_EXTENT
        ) {
          _v3.set(candX, candGround, candZ);
          resolveWallCollisions(this.builds.values(), _v3, 0.42, 1.8);
          sk.group.position.x = _v3.x;
          sk.group.position.z = _v3.z;
          sk.group.position.y = this.getGroundHeight(_v3.x, _v3.z);
          if (sk.attackCooldown <= 0) {
            for (const b of this.builds.values()) {
              if (b.data.type !== 'palisade') continue;
              const bx = b.data.gx * CELL_W + (b.data.rotation === 0 ? CELL_W / 2 : 0);
              const bz = b.data.gz * CELL_W + (b.data.rotation === 0 ? 0 : CELL_W / 2);
              if (Math.hypot(sk.group.position.x - bx, sk.group.position.z - bz) < 2.2) {
                sk.attackCooldown = 0.9;
                this.attackSkeleton(sk, sk.group.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 14);
                break;
              }
            }
          }
        }
        sk.group.rotation.y = Math.atan2(dirX, dirZ);
        sk.walkPhase += dt * 7.8;
        sk.legLeftPivot.rotation.x = Math.sin(sk.walkPhase) * 0.58;
        sk.legRightPivot.rotation.x = -Math.sin(sk.walkPhase) * 0.58;
        sk.armLeftPivot.rotation.x = -0.35 - Math.sin(sk.walkPhase) * 0.32;
      } else {
        if (dist > 0.05) {
          sk.group.rotation.y = Math.atan2(dx, dz);
        }
        sk.legLeftPivot.rotation.x = THREE.MathUtils.damp(sk.legLeftPivot.rotation.x, 0, 8, dt);
        sk.legRightPivot.rotation.x = THREE.MathUtils.damp(sk.legRightPivot.rotation.x, 0, 8, dt);
        sk.armLeftPivot.rotation.x = THREE.MathUtils.damp(sk.armLeftPivot.rotation.x, -0.25, 8, dt);
      }

      // Skeleton jaw chattering & eerie gaze animation
      if (sk.jawPivot) {
        if (sk.swingAnim > 0) {
          sk.jawPivot.rotation.x = 0.42;
        } else if (moveSpeed > 0) {
          sk.jawPivot.rotation.x = 0.08 + Math.abs(Math.sin(elapsed * 8.5 + sk.walkPhase)) * 0.16;
        } else {
          sk.jawPivot.rotation.x = 0.04;
        }
      }

      // Ranged attacks for Archer & Pirate skeletons
      sk.rangedCooldown = Math.max(0, sk.rangedCooldown - dt);
      if (!playerOnWater && sk.rangedCooldown <= 0) {
        if (isRangedArcher && dist >= 6.5 && dist <= 28) {
          sk.rangedCooldown = isBloodMoon ? 2.1 : 2.75;
          sk.swingAnim = 0.25;
          const origin = sk.group.position.clone().add(new THREE.Vector3(0, 1.45, 0));
          const targetPt = this.playerPos.clone().add(new THREE.Vector3(0, 1.05, 0));
          const dir = targetPt.sub(origin);
          dir.y += dist * 0.045;
          const vel = dir.normalize().multiplyScalar(28);
          const mesh = createArrowProjectileMesh('arrow');
          mesh.position.copy(origin);
          mesh.lookAt(origin.clone().add(vel));
          this.scene.add(mesh);
          this.arrows.push({
            mesh,
            pos: origin,
            vel,
            life: 2.5,
            damage: isBloodMoon ? 18 : 14,
            kind: 'arrow',
            fromSkeleton: true,
          });
          sound.playBowShoot();
        } else if (isPirate && dist >= 4.8 && dist <= 24) {
          sk.rangedCooldown = isBloodMoon ? 2.6 : 3.25;
          sk.swingAnim = 0.26;
          const origin = sk.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
          const targetPt = this.playerPos.clone().add(new THREE.Vector3(0, 1.05, 0));
          const dir = targetPt.sub(origin).normalize();
          const mesh = createPistolBulletMesh();
          mesh.position.copy(origin);
          this.scene.add(mesh);
          this.pistolBullets.push({
            mesh,
            pos: origin.clone(),
            vel: dir.multiplyScalar(42),
            life: 1.6,
            damage: isBloodMoon ? 17 : 13,
            fromPirate: true,
          });
          this.spawnParticles(origin, '#ffbe55', 6);
          sound.playCannonFire();
        }
      }

      // Skeleton melee strike (with elemental & boss effects)
      sk.attackCooldown = Math.max(0, sk.attackCooldown - dt);
      const meleeReach = isGiant ? 3.55 : 2.15;
      if (
        !playerOnWater &&
        dist <= meleeReach &&
        Math.abs(this.playerPos.y - sk.group.position.y) < (isGiant ? 3.2 : 1.9) &&
        sk.attackCooldown <= 0
      ) {
        sk.attackCooldown = isBerserker ? 0.85 : isGiant ? 1.85 : sk.isArmored ? 1.28 : 1.45;
        sk.swingAnim = 0.28;
        const skDmg =
          isGiant ? 34 : isBerserker ? 18 : skType === 'frost' ? 16 : skType === 'pyro' ? 18 : sk.isArmored ? 19 : SKELETON_ATTACK_DAMAGE;
        const causeLabel = `Atak: ${sk.label}`;
        this.applyPlayerDamage(skDmg, causeLabel, {
          sourcePos: sk.group.position,
          blood: true,
          knockback: isGiant ? 10.5 : isBerserker ? 5.8 : sk.isArmored ? 6.2 : 5.2,
          woundInflict: isGiant ? 32 : isBerserker ? 24 : sk.isArmored ? 22 : 16,
          bleedInflict: isGiant ? 36 : isBerserker ? 32 : sk.isArmored ? 28 : 22,
          respawnToast: `${sk.label} powalił Cię — ocknąłeś się przy bezpiecznym brzegu!`,
        });
        if (skType === 'frost') {
          this.warmth = Math.max(0, this.warmth - 18);
          this.frostSeverity = Math.min(1, this.frostSeverity + 0.35);
          this.spawnParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1, 0)), '#70f8ff', 10);
          this.pushToast('Lodowy cios! Mróz przenika Twoje kości.', 'warn');
        } else if (skType === 'pyro') {
          this.applyPlayerDamage(5, 'Oparzenie ognistego szkieleta', { blood: false });
          this.spawnParticles(this.playerPos.clone().add(new THREE.Vector3(0, 1, 0)), '#ff6b1a', 12);
          this.pushToast('Ognisty cios podpala Twój pancerz!', 'warn');
        } else if (isGiant) {
          this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.28);
          this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.032);
        }
      }

      if (sk.swingAnim > 0) {
        sk.swingAnim = Math.max(0, sk.swingAnim - dt);
        const p = Math.sin((1 - sk.swingAnim / 0.28) * Math.PI);
        sk.armRightPivot.rotation.x = -0.45 - p * 1.45;
      } else {
        sk.armRightPivot.rotation.x = -0.45 + Math.sin(elapsed * 2.5 + sk.walkPhase) * 0.08;
      }
    }
  }

  private attackSkeleton(
    sk: SkeletonVisual,
    point: THREE.Vector3,
    dmg: number,
    isCrit = false
  ): void {
    if (this.isMultiplayer && !this.isRoomHost()) {
      sk.hitFlash = 0.18;
      sound.playSkeletonHit();
      this.spawnParticles(point, '#e3dccb', 8);
      this.sendNet({ type: 'mob:damage', mobKind: 'skeleton', mobId: sk.id, damage: dmg });
      return;
    }
    const bonuses = this.getUpgradeBonuses();
    let finalDmg = dmg;
    if (this.mechanics.parryRiposteReady) {
      finalDmg = Math.round(finalDmg * 1.6);
      this.mechanics.parryRiposteReady = false;
      this.pushToast('Zimnokrwista kontra! (+60% obr.)', 'gold');
    }
    if (this.mechanics.frenzyStacks > 0) {
      finalDmg = Math.round(finalDmg * (1 + this.mechanics.frenzyStacks * 0.06));
    }
    if (this.woundLevel > 15) {
      finalDmg = Math.round(finalDmg * 1.12); // Blood pact
    }
    if (sk.hp <= sk.maxHp * 0.25) {
      finalDmg = Math.round(finalDmg * (1 + bonuses.executeBonus)); // Executioner
    }
    if (sk.skeletonType === 'giant') {
      finalDmg = Math.round(finalDmg * bonuses.bossDmgMult); // Pogromca olbrzymów
    }
    if (isCrit && bonuses.lifesteal > 0) {
      this.hp = Math.min(this.getMaxHp(), this.hp + bonuses.lifesteal);
    }
    sk.hp -= finalDmg;
    sk.hitFlash = 0.18;
    const kx = sk.group.position.x - this.playerPos.x;
    const kz = sk.group.position.z - this.playerPos.z;
    const kl = Math.max(0.01, Math.hypot(kx, kz));
    sk.knockbackVel.set((kx / kl) * 6.5, 0, (kz / kl) * 6.5);

    sound.playSkeletonHit();
    this.spawnParticles(point, '#e3dccb', 8);

    if (sk.hp <= 0) {
      // Battle Frenzy stack on kill + Cisza po walce stamina restore
      this.mechanics.frenzyStacks = Math.min(5, this.mechanics.frenzyStacks + 1);
      this.mechanics.frenzyTimer = 9;
      this.stamina = Math.min(100, this.stamina + 18);
      if (sk.skeletonType === 'giant') {
        this.hp = Math.min(this.getMaxHp(), this.hp + 35);
        this.stamina = 100;
        this.pushToast('Ryk zwycięstwa! (+35 HP i pełna stamina)', 'gold');
      }
      if (Math.random() < 0.35) addItemToSlots(this.slots, 'ancient_coin', 1); // Midas touch
      disposePropGroup(sk.group);
      this.scene.remove(sk.group);
      this.skeletons.delete(sk.id);
      this.recordStat('skeletonsSlain', 1);
      const xpByType: Record<SkeletonType, number> = {
        normal: 20,
        archer: 28,
        armored: 32,
        pirate: 35,
        frost: 38,
        berserker: 40,
        pyro: 40,
        giant: 110,
      };
      this.grantXp(xpByType[sk.skeletonType] ?? 20);

      const boneCount = sk.skeletonType === 'giant' ? 4 : 1 + Math.floor(Math.random() * 2);
      const addedBones = addItemToSlots(this.slots, 'bone', boneCount);
      const lootParts: string[] = [];
      if (addedBones > 0) lootParts.push(`+${addedBones} Kość`);

      if ((sk.isArmored || sk.skeletonType === 'pirate' || this.isBloodMoon || Math.random() < 0.65) && addItemToSlots(this.slots, 'ancient_coin', sk.skeletonType === 'giant' ? 3 : 1) > 0) {
        this.recordStat('valuablesFound', 1);
        lootParts.push(`+${sk.skeletonType === 'giant' ? 3 : 1} Starożytna moneta`);
      }
      if (sk.isArmored && addItemToSlots(this.slots, 'iron', sk.skeletonType === 'giant' ? 2 : 1) > 0) {
        lootParts.push(`+${sk.skeletonType === 'giant' ? 2 : 1} Żelazo`);
      }
      if (sk.skeletonType === 'pirate') {
        const addedAmmo = addItemToSlots(this.slots, 'pistol_ammo', 2 + Math.floor(Math.random() * 3));
        if (addedAmmo > 0) lootParts.push(`+${addedAmmo} Kula do pistoletu`);
        if (Math.random() < 0.35 && addItemToSlots(this.slots, 'treasure_map', 1) > 0) {
          lootParts.push('+1 Mapa skarbów');
        }
      } else if (sk.skeletonType === 'archer') {
        const addedArrows = addItemToSlots(this.slots, 'arrow', 3 + Math.floor(Math.random() * 3));
        if (addedArrows > 0) lootParts.push(`+${addedArrows} Strzała`);
      } else if (sk.skeletonType === 'frost') {
        if (addItemToSlots(this.slots, 'crystal_shard', 1) > 0) {
          lootParts.push('+1 Kryształ głębin');
        }
      } else if (sk.skeletonType === 'pyro') {
        if (addItemToSlots(this.slots, 'sulfur', 2) > 0) lootParts.push('+2 Siarka');
        if (addItemToSlots(this.slots, 'coal', 2) > 0) lootParts.push('+2 Węgiel');
      } else if (sk.skeletonType === 'giant') {
        if (addItemToSlots(this.slots, 'crystal_shard', 2) > 0) lootParts.push('+2 Kryształ głębin');
        if (addItemToSlots(this.slots, 'gold', 3) > 0) lootParts.push('+3 Złoto');
        if (Math.random() < 0.65 && addItemToSlots(this.slots, 'treasure_map', 1) > 0) {
          lootParts.push('+1 Mapa skarbów');
        }
      }
      if (Math.random() < 0.18 && addItemToSlots(this.slots, 'pearl', 1) > 0) {
        this.recordStat('valuablesFound', 1);
        lootParts.push('+1 Perła morska');
      }
      if (sk.skeletonType !== 'giant' && (this.isBloodMoon || Math.random() < 0.3) && addItemToSlots(this.slots, 'gold', 1) > 0) {
        lootParts.push('+1 Złoto');
      }
      this.pushToast(
        lootParts.length > 0
          ? `Pokonano: ${sk.label}! ${lootParts.join(' · ')}`
          : `Pokonano: ${sk.label}!`,
        'gold'
      );
      this.emitSnapshot();
    } else {
      this.pushToast(
        isCrit
          ? `Krytyk! (${dmg} obr.) · ${Math.ceil(sk.hp)}/${sk.maxHp} HP`
          : `Trafienie (${dmg} obr.) · ${Math.ceil(sk.hp)}/${sk.maxHp} HP`,
        isCrit ? 'gold' : 'neutral'
      );
      this.emitSnapshot();
    }
  }

  private spawnPlayerBlood(count = 10): void {
    const fx = -Math.sin(this.yaw) * 0.42;
    const fz = -Math.cos(this.yaw) * 0.42;
    const origin = new THREE.Vector3(
      this.playerPos.x + fx,
      this.playerPos.y + PLAYER_EYE_HEIGHT - 0.32,
      this.playerPos.z + fz
    );
    const half = Math.max(2, Math.floor(count / 2));
    this.spawnParticles(origin, '#a61019', half);
    this.spawnParticles(origin, '#d92630', count - half);
  }

  private applyPlayerDamage(
    dmg: number,
    label: string,
    options?: {
      sourcePos?: THREE.Vector3;
      blood?: boolean;
      knockback?: number;
      respawnToast?: string;
      playHurt?: boolean;
      woundInflict?: number;
      bleedInflict?: number;
    }
  ): void {
    if (this.isCreative || this.screen === 'dead') return;
    if (options?.sourcePos && this.dodgeIframes > 0) {
      this.pushToast('Unik!', 'gain');
      return;
    }

    const bonusesDmg = this.getUpgradeBonuses();
    // Sprint Evasion mechanic
    if (options?.sourcePos && this.isDoubleShiftSprinting && Math.random() < bonusesDmg.evasion) {
      this.pushToast('Unik w biegu!', 'gain');
      return;
    }

    let blockedDmg = dmg;
    let parried = false;
    let blockedHit = false;
    let playHurtSound = options?.playHurt !== false;
    const heldDefDmg = this.slots[this.selectedHotbar] ? ITEMS[this.slots[this.selectedHotbar]!.itemId] : undefined;
    if (options?.sourcePos && this.isBlocking) {
      blockedHit = true;
      parried = this.elapsedSeconds - this.blockStartElapsed <= 0.4;
      const isShield = heldDefDmg?.weaponKind === 'shield';
      const normalBlockMult = heldDefDmg?.blockMult ?? 0.35;
      blockedDmg = Math.max(1, Math.round(dmg * (parried ? (isShield ? 0.06 : 0.1) : normalBlockMult)));
      this.recordStat('attacksBlocked', 1);
      if (heldDefDmg?.thornsDamage) {
        for (const sk of this.skeletons.values()) {
          if (sk.group.position.distanceTo(options.sourcePos) < 2.2) {
            this.attackSkeleton(sk, sk.group.position.clone().add(new THREE.Vector3(0, 1.0, 0)), heldDefDmg.thornsDamage, true);
            break;
          }
        }
        for (const an of this.animals.values()) {
          if (an.group.position.distanceTo(options.sourcePos) < 2.2) {
            this.attackAnimal(an, an.group.position.clone().add(new THREE.Vector3(0, 0.6, 0)), heldDefDmg.thornsDamage, true);
            break;
          }
        }
      }
      if (parried) {
        sound.playParry();
        playHurtSound = false;
        this.mechanics.parryRiposteReady = true;
        if (heldDefDmg?.id === 'shield_aegis') {
          this.hp = Math.min(this.getMaxHp(), this.hp + 6);
          this.pushToast('Perfekcyjna parada Egidą! (+6 HP i cios +60%)', 'gold');
        } else {
          this.pushToast('Perfekcyjna parada! Następny cios +60%.', 'gold');
        }
        for (const sk of this.skeletons.values()) {
          if (sk.group.position.distanceTo(options.sourcePos) < 1.4) {
            this.attackSkeleton(sk, sk.group.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 14, true);
            break;
          }
        }
        for (const an of this.animals.values()) {
          if (an.group.position.distanceTo(options.sourcePos) < 1.4) {
            this.attackAnimal(an, an.group.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 14, true);
            break;
          }
        }
      } else {
        sound.playRockHit(true);
        playHurtSound = false;
      }
    }

    // Thorns reflection mechanic against melee attackers
    if (options?.sourcePos && bonusesDmg.thorns > 0) {
      for (const sk of this.skeletons.values()) {
        if (sk.group.position.distanceTo(options.sourcePos) < 1.5) {
          sk.hp -= bonusesDmg.thorns;
          break;
        }
      }
    }

    const bypassArmor =
      label === 'Wychłodzenie' ||
      label === 'Wyczerpanie z głodu' ||
      label === 'Brak powietrza' ||
      label === 'Utonięcie na otwartym oceanie' ||
      label === 'Krwotok' ||
      label === 'Odwodnienie';
    const armorMult = bypassArmor
      ? 1
      : this.armorTier === 5
      ? 0.36
      : this.armorTier === 2
      ? 0.48
      : this.armorTier === 3
      ? 0.60
      : this.armorTier === 1
      ? 0.72
      : this.armorTier === 4
      ? 0.76
      : 1;
    // Last Stand mechanic: -18% damage below 30% HP; Ognista krew reduces fire/burn damage
    const lastStandMult = this.hp <= this.getMaxHp() * 0.3 ? 0.82 : 1;
    const isFireHit = /oparzeni|ognist|płom|pożar/i.test(label);
    const dragonShieldFireMult = isFireHit && heldDefDmg?.id === 'shield_dragon' ? 0.5 : 1;
    const fireMult = isFireHit ? bonusesDmg.fireResistMult * dragonShieldFireMult : 1;
    const actual = Math.max(1, Math.round(blockedDmg * armorMult * lastStandMult * fireMult));
    this.hp = Math.max(0, this.hp - actual);
    this.mechanics.adrenalineTimer = 4; // Adrenaline burst
    this.damageFlash = Math.max(this.damageFlash, Math.min(1, 0.48 + actual / 28));
    if (options?.blood !== false) {
      this.bloodSplatter = Math.min(1, Math.max(this.bloodSplatter, 0.5 + actual / 24));
      this.spawnPlayerBlood(actual >= 15 ? 12 : 8);
      this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.22);
      this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.02);
      const suppressBleed = parried || (blockedHit && this.getUpgradeBonuses().noBleedOnBlock);
      if (!suppressBleed && (options?.woundInflict || options?.bleedInflict || actual >= 8)) {
        const prevBleed = this.bleedSeverity;
        const bleedMult = this.getUpgradeBonuses().bleedMult;
        const wAdd = Math.round((options?.woundInflict ?? Math.round(actual * 1.15)) * bleedMult);
        const bAdd = Math.round((options?.bleedInflict ?? Math.round(actual * 1.3)) * bleedMult);
        this.woundLevel = Math.min(100, this.woundLevel + wAdd);
        this.bleedSeverity = Math.min(100, this.bleedSeverity + bAdd);
        this.woundStabilized = false;
        if (prevBleed < 15 && this.bleedSeverity >= 15) {
          this.pushToast('Krwawisz! Opatrz ranę bandażem — inaczej utykasz i zostawiasz ślad krwi!', 'warn');
        }
      }
    }
    this.lastDamageLabel = `${label} (-${actual} HP)`;
    this.damageLabelTimer = 2.6;

    if (playHurtSound) {
      sound.playPlayerHurt();
    }

    if (options?.sourcePos && (options.knockback ?? 0) > 0) {
      const kx = this.playerPos.x - options.sourcePos.x;
      const kz = this.playerPos.z - options.sourcePos.z;
      const kl = Math.max(0.01, Math.hypot(kx, kz));
      const kb = options.knockback!;
      this.playerVel.x += (kx / kl) * kb;
      this.playerVel.z += (kz / kl) * kb;
    }

    if (this.hp <= 0) {
      if (this.activeHorseId) this.dismountHorse();
      if (this.activeBoatId) this.disembarkBoat();
      if (this.isMultiplayer && this.roomMode === 'pvp') {
        const recentAttacker =
          this.lastAttackerId && performance.now() - this.lastAttackedAt < 10000;
        this.sendNet({
          type: 'pvp:report_death',
          killerId: recentAttacker ? this.lastAttackerId : null,
          killerName: recentAttacker ? (this.lastAttackerName ?? 'Gracz') : 'Środowisko',
          weaponLabel: recentAttacker ? (this.lastAttackerWeapon ?? label) : label,
        });
      }
      this.isFlying = false;
      this.isGliding = false;
      this.gliderCanopyGroup.visible = false;
      this.keys.clear();
      this.mouseDownLeft = false;
      this.mouseDownRight = false;
      this.isBlocking = false;
      this.isSpyglassZoom = false;
      this.deathCause = label;
      this.deathStats = {
        daysSurvived: Math.max(this.dayCount, this.achievements.stats.daysSurvived),
        skeletonsSlain: this.achievements.stats.skeletonsSlain,
        buildsPlaced: this.achievements.stats.buildsPlaced,
        animalsHunted: this.achievements.stats.animalsHunted,
      };
      this.screen = 'dead';
      sound.playDeath();
      this.exitPointerLock();
    }
    this.emitSnapshot();
  }

  // ==================== TARGET CONTEXT PROMPT ====================

  private updateBlueprintConstruction(dt: number): void {
    if (this.bpBuildSoundTimer > 0) this.bpBuildSoundTimer = Math.max(0, this.bpBuildSoundTimer - dt);
    const holdingBuild =
      this.keys.has('KeyE') || (this.mouseDownLeft && !this.buildMode && !this.editingPieceId);
    if (!holdingBuild || this.activeBoatId !== null || this.activeHorseId !== null) {
      this.mechanics.activeBlueprintProgress = 0;
      return;
    }
    const buildGroups = Array.from(this.builds.values())
      .filter((b) => b.data.isBlueprint)
      .map((b) => b.group);
    if (buildGroups.length === 0) {
      this.mechanics.activeBlueprintProgress = 0;
      return;
    }
    const hit = this.raycastCenter(8.5, buildGroups);
    if (!hit) {
      this.mechanics.activeBlueprintProgress = 0;
      return;
    }
    const buildId = hit.object.userData.buildId as string | undefined;
    if (!buildId) {
      this.mechanics.activeBlueprintProgress = 0;
      return;
    }
    const v = this.builds.get(buildId);
    if (!v || !v.data.isBlueprint) {
      this.mechanics.activeBlueprintProgress = 0;
      return;
    }
    const bonuses = this.getUpgradeBonuses();
    const rate = 0.58 * bonuses.blueprintSpeedMult;
    v.data.buildProgress = Math.min(1, (v.data.buildProgress ?? 0) + dt * rate);
    this.mechanics.activeBlueprintProgress = v.data.buildProgress;

    if (this.bpBuildSoundTimer <= 0) {
      this.bpBuildSoundTimer = 0.24;
      sound.playBuild();
      this.swingTimer = 0.14;
      this.spawnParticles(hit.point, '#59d0ff', 5);
    }

    if (v.data.buildProgress >= 1) {
      v.data.isBlueprint = false;
      v.data.buildProgress = 1;
      const isNightNow = Math.sin((this.timeOfDay - 0.25) * Math.PI * 2) < -0.06;
      if (isNightNow) {
        // Fortyfikacja nocy (+12% HP)
        v.data.maxHp = Math.round(v.data.maxHp * 1.12);
        v.data.hp = v.data.maxHp;
      }
      rebuildPieceVisual(v, this.buildMats, false, true, (x, z) => this.getGroundHeight(x, z));
      this.mechanics.blueprintsBuilt += 1;
      this.mechanics.activeBlueprintProgress = 0;
      this.hp = Math.min(this.getMaxHp(), this.hp + 4); // Błogosławieństwo młota
      this.grantXp(15);
      sound.playBuild();
      this.spawnParticles(hit.point, '#9ae6ff', 14);
      let refundMsg = '';
      if (Math.random() < bonuses.blueprintRefund) {
        const refundItem = MATERIAL_ITEM_MAP[v.data.material];
        if (addItemToSlots(this.slots, refundItem, 1) > 0) {
          refundMsg = ` · Odzyskano 1× ${ITEMS[refundItem].name}`;
        }
      }
      const nightTag = isNightNow ? ' (Fortyfikacja nocy +12% HP)' : '';
      this.pushToast(`Ukończono: ${PIECE_LABELS[v.data.type]}${nightTag}${refundMsg}`, 'gain');
      this.sendNet({ type: 'world:upsert_build', build: v.data });
      this.emitSnapshot();
    }
  }

  private updateTargetPrompt(): void {
    if (this.screen !== 'playing') {
      this.targetPrompt = null;
      return;
    }

    if (this.activeBoatId !== null) {
      const bv = this.boats.get(this.activeBoatId);
      const bTier: BoatTier = bv?.data.tier ?? 1;
      const bMax = bv?.data.maxHp ?? getBoatMaxHp(bTier);
      const bHp = bv?.data.hp ?? bMax;
      const damaged = bHp < bMax;
      const cannonCount = bv?.cannonNodes.length ?? 0;
      const maxCannons = getBoatMaxCannons(bTier);
      const maxSeats = getBoatMaxSeats(bTier);
      const seatRole = getBoatSeatOffsets(bTier)[this.boatSeatIndex]?.roleLabel ?? 'Załoga';
      const balls = countItem(this.slots, 'cannonball');
      this.contextHints = [
        ...(this.boatSeatIndex === 0
          ? [{ key: 'WASD', label: 'Płyń i steruj', highlight: true }]
          : [{ key: 'V', label: 'Przesiądź się', highlight: true }]),
        { key: 'C', label: this.boatThirdPerson ? 'Kamera 1. os.' : 'Kamera 3. os.', highlight: true },
        ...(maxSeats > 1 && this.boatSeatIndex === 0 ? [{ key: 'V', label: 'Zmień miejsce' }] : []),
        ...(cannonCount > 0
          ? [{ key: 'Spacja', label: `Wystrzel armatę (${balls} kul)`, highlight: true }]
          : []),
        ...(damaged ? [{ key: 'R', label: `Napraw (${bHp}/${bMax})`, highlight: true }] : []),
        { key: 'E', label: 'Zejdź ze statku', highlight: true },
      ];
      this.targetPrompt = {
        title: `${getBoatTierLabel(bTier)} · ${seatRole}`,
        detail: `${this.boatSpeedKnots.toFixed(1)} w. · ${bHp}/${bMax} HP · Armaty ${cannonCount}/${maxCannons}`,
        action:
          cannonCount > 0
            ? `[Spacja] Armata · [C] Widok 3./1. os. · [V] Miejsce · [E] Zejdź`
            : `[C] Widok 3./1. os. · [V] Miejsce · [E] Zejdź`,
        progress: damaged ? bHp / bMax : undefined,
      };
      return;
    }

    if (this.activeHorseId !== null) {
      this.contextHints = [
        { key: 'WASD', label: 'Jedź konno', highlight: true },
        { key: 'Shift', label: 'Galop' },
        { key: 'Spacja', label: 'Skok konia' },
        { key: 'E', label: 'Zsiądź z konia', highlight: true },
      ];
      this.targetPrompt = {
        title: 'Jazda konna',
        detail: `${this.horseSpeed.toFixed(1)} m/s`,
        action: '[WASD] Jedź · [Shift] Galop · [E] Zsiądź',
      };
      return;
    }

    if (this.editingPieceId) {
      const v = this.builds.get(this.editingPieceId);
      const hint =
        v && isWallLike(v.data.type)
          ? 'Wytnij 2 dolne pola = drzwi · środkowe = okno'
          : v?.data.type === 'fence'
          ? 'Zaznacz przęsła płotu do otwarcia'
          : v?.data.type === 'roof'
          ? 'Zaznacz narożniki do podniesienia'
          : 'Zaznacz pola do wycięcia';
      this.contextHints = [
        { key: 'LPM', label: 'Zaznacz pole', highlight: true },
        { key: 'G', label: 'Zatwierdź edycję', highlight: true },
        { key: 'PPM', label: 'Resetuj siatkę' },
        { key: 'Esc', label: 'Anuluj' },
      ];
      this.targetPrompt = {
        title: 'Edycja siatki',
        detail: hint,
      };
      return;
    }

    if (this.buildMode) {
      if (this.buildTab === 'other') {
        const def = ITEMS[this.buildOtherItem];
        const inEq = countItem(this.slots, this.buildOtherItem);
        const check = canPlaceOtherItem(this.slots, this.buildOtherItem, this.getAvailableStations());
        const costText = PLACEABLE_BUILD_COSTS[this.buildOtherItem]
          .map((c) => `${c.count} ${ITEMS[c.itemId].name}`)
          .join(' + ');
        this.contextHints = [
          {
            key: 'LPM',
            label:
              this.buildOtherItem === 'lantern' && this.propGhostCeiling
                ? 'Powieś pod sufitem'
                : 'Postaw na siatce',
            highlight: this.propGhostValid,
          },
          { key: 'R / PPM', label: 'Obróć (45°)', highlight: true },
          { key: 'Scroll', label: 'Zmień obiekt' },
          { key: 'T', label: 'Zakładka Budowle' },
          { key: 'Q', label: 'Wyjdź z budowania' },
        ];
        this.targetPrompt = {
          title:
            this.buildOtherItem === 'lantern' && this.propGhostCeiling
              ? `${def.name} (sufit)`
              : def.name,
          detail:
            inEq > 0
              ? `Gotowe w EQ: ${inEq}`
              : check.missingStation
              ? `Wymagana stacja w pobliżu: ${STATION_LABELS[check.missingStation]}`
              : check.ok
              ? `Z surowców: ${costText}`
              : `Brak: ${costText}`,
        };
        return;
      }

      const buildCost = getBuildPieceCost(this.buildPiece);
      const matItem = MATERIAL_ITEM_MAP[this.buildMaterial];
      const have = countItem(this.slots, matItem);
      const lvlNote =
        this.buildLevelOffset !== 0
          ? ` · Piętro ${this.buildLevelOffset > 0 ? '+' : ''}${this.buildLevelOffset}`
          : '';
      const hasVariant = hasPieceVariants(this.buildPiece);
      const variantNote = hasVariant
        ? ` · ${getPieceVariantLabel(this.buildPiece, this.buildPieceVariant)}`
        : '';
      this.contextHints = [
        { key: 'LPM', label: 'Postaw budowlę', highlight: this.ghostValid },
        { key: 'PPM / T', label: 'Zmień materiał', highlight: true },
        { key: 'R', label: 'Obróć (90°)', highlight: true },
        ...(hasVariant ? [{ key: 'Y', label: 'Zmień styl elementu', highlight: true }] : []),
        { key: '↑ / ↓', label: 'Poziom wysokości' },
        { key: 'G', label: 'Edytuj siatkę' },
        { key: 'U', label: 'Ulepsz wskazaną' },
        { key: 'B', label: 'Wyburz' },
        { key: 'Q', label: 'Wyjdź' },
      ];
      this.targetPrompt = {
        title: `${PIECE_LABELS[this.buildPiece]}${variantNote} · ${MATERIAL_LABELS[this.buildMaterial]}${lvlNote}`,
        detail: `Koszt: ${buildCost} (masz ${have})`,
      };
      return;
    }

    this.contextHints = [];

    if (this.fishingState === 'bite') {
      const zoneLabel = this.fishingZone === 'lake' ? 'Jezioro' : 'Ocean';
      this.contextHints = [{ key: 'LPM', label: 'Wyciągnij rybę!', highlight: true }];
      this.targetPrompt = {
        title: `Branie! (${zoneLabel})`,
        detail: 'Spławik poszedł pod wodę',
        action: '[LPM] Wyciągnij rybę',
      };
      return;
    }
    if (this.fishingState === 'waiting') {
      const zoneLabel = this.fishingZone === 'lake' ? 'Jezioro' : 'Ocean';
      this.contextHints = [{ key: 'LPM', label: 'Zwiń żyłkę' }];
      this.targetPrompt = {
        title: `Łowienie · ${zoneLabel}`,
        detail: 'Czekaj na plusk spławika',
      };
      return;
    }

    const held = this.slots[this.selectedHotbar];
    if (held && isPlaceableItemId(held.itemId)) {
      this.contextHints = [
        {
          key: 'LPM',
          label:
            held.itemId === 'lantern' && this.propGhostCeiling ? 'Powieś pod sufitem' : 'Postaw',
          highlight: this.propGhostValid,
        },
        { key: 'R', label: 'Obróć (45°)', highlight: true },
      ];
    }

    if (held?.itemId === 'bow') {
      const arrows =
        countItem(this.slots, 'arrow') +
        countItem(this.slots, 'arrow_fire') +
        countItem(this.slots, 'arrow_obsidian');
      this.contextHints = [
        { key: 'LPM', label: arrows > 0 ? `Wystrzel strzałę (${arrows})` : 'Brak strzał!', highlight: arrows > 0 },
      ];
    }

    if (held?.itemId === 'spyglass') {
      this.contextHints = [
        { key: 'PPM', label: 'Przybliż lunetą', highlight: true },
      ];
    }

    if (held?.itemId === 'pirate_pistol') {
      const pAmmo = countItem(this.slots, 'pistol_ammo');
      this.contextHints = [
        { key: 'LPM', label: this.isCreative || pAmmo > 0 ? `Strzel z pistoletu (${this.isCreative ? '∞' : pAmmo})` : 'Brak kul do pistoletu!', highlight: this.isCreative || pAmmo > 0 },
      ];
    }

    if (held?.itemId === 'treasure_map') {
      this.contextHints = [
        { key: 'LPM', label: 'Odczytaj mapę skarbów', highlight: true },
      ];
    }

    if (held?.itemId === 'shovel_wood' || held?.itemId === 'shovel_iron') {
      this.contextHints = [
        {
          key: 'LPM',
          label: held.itemId === 'shovel_iron' ? 'Kop szybko (2× bonus skarbu)' : 'Kop w ziemi / piasku (+bonus skarbu)',
          highlight: true,
        },
      ];
    }

    if (
      this.treasureHunt &&
      Math.hypot(this.playerPos.x - this.treasureHunt.x, this.playerPos.z - this.treasureHunt.z) <= 6.5
    ) {
      this.contextHints = [{ key: 'E', label: 'Wykop skarb!', highlight: true }];
      this.targetPrompt = {
        title: `Zakopany skarb (${this.treasureHunt.label})`,
        detail: 'Czerwony znak X — skarb tuż pod ziemią',
        action: '[E] Wykop skarb',
      };
      return;
    }

    const isDedicatedSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
    if (isDedicatedSword && held?.itemId !== 'bow') {
      this.contextHints = [
        { key: 'PPM', label: 'Blok / Parada mieczem', highlight: this.isBlocking },
        { key: 'Ctrl', label: 'Unik (-22 En.)' },
      ];
    }

    const rawHit = this.raycastCenter(
      isDedicatedSword ? Math.max(INTERACT_RANGE + 0.75, this.getWeaponReach()) : INTERACT_RANGE,
      this.getInteractableTargets(isDedicatedSword)
    );
    const rawKind = rawHit?.object.userData.kind as string | undefined;
    const hitBlocked =
      rawHit &&
      rawKind &&
      ['skeleton', 'animal', 'shark', 'remote_player', 'chest', 'treasure', 'horse', 'station'].includes(rawKind) &&
      this.isRayBlockedByObstacle(this.camera.position, rawHit.point);
    const hit = hitBlocked ? null : rawHit;
    if (!hit) {
      if (isDedicatedSword) {
        const melee = this.findBestMeleeTarget(Math.max(4.1, this.getWeaponReach()));
        if (melee) {
          const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
          if (melee.kind === 'skeleton') {
            const sk = melee.entity;
            this.contextHints = [
              { key: 'LPM', label: `Atakuj (${dmg} obr.)`, highlight: true },
              { key: 'PPM', label: 'Blok / Parada' },
            ];
            this.targetPrompt = {
              title: sk.label,
              detail: `${Math.ceil(sk.hp)} / ${sk.maxHp} HP`,
              action: `[LPM] Uderz bronią (${dmg} obr.)`,
              progress: sk.hp / sk.maxHp,
            };
            return;
          } else if (melee.kind === 'shark') {
            const sh = melee.entity;
            this.contextHints = [{ key: 'LPM', label: `Odstrasz / zaatakuj (${dmg} obr.)`, highlight: true }];
            this.targetPrompt = {
              title: 'Rekin oceaniczny',
              detail: `${Math.ceil(sh.hp)} / ${sh.maxHp} HP`,
              action: `[LPM] Atakuj (${dmg} obr.)`,
              progress: sh.hp / sh.maxHp,
            };
            return;
          } else if (melee.kind === 'remote_player') {
            const rp = melee.entity;
            this.contextHints =
              this.roomMode === 'pvp'
                ? [{ key: 'LPM', label: `Walka PvP (${dmg} obr.)`, highlight: true }]
                : [{ key: 'Enter', label: 'Napisz na czacie', highlight: true }];
            this.targetPrompt = {
              title: `Gracz: ${rp.state.name}`,
              detail: `${Math.round(rp.state.hp)} HP · ${this.roomMode === 'pvp' ? 'Tryb PvP' : 'Sojusznik Co-op'}`,
              action: this.roomMode === 'pvp' ? `[LPM] Atakuj (${dmg} obr.)` : 'Sojusznik (Co-op)',
              progress: rp.state.hp / 100,
            };
            return;
          } else if (melee.kind === 'livestock') {
            const lv = melee.entity;
            const title = this.getLivestockSpeciesLabel(lv.data.species, lv.data.isBaby);
            const hasFeed = this.getHeldLivestockFeedItem() !== null;
            this.contextHints = [
              { key: 'E', label: hasFeed ? 'Nakarm zwierzę' : 'Zbadaj / zbierz plon', highlight: true },
              { key: 'LPM', label: `Poluj (${dmg} obr.)` },
            ];
            this.targetPrompt = {
              title,
              detail: `${Math.ceil(lv.data.hp)} / ${lv.data.maxHp} HP`,
              action: hasFeed ? '[E] Nakarm · [LPM] Atakuj' : '[E] Interakcja · [LPM] Atakuj',
              progress: lv.data.hp / lv.data.maxHp,
            };
            return;
          } else {
            const an = melee.entity;
            const name =
              an.species === 'guardian'
                ? 'Starożytny Strażnik'
                : an.species === 'boar'
                ? 'Dziki dzik'
                : an.species === 'wolf'
                ? an.frostWolf
                  ? 'Mroźny wilk'
                  : 'Wilk leśny'
                : an.species === 'scorpion'
                ? 'Skorpion pustynny'
                : 'Krab brzegu';
            this.contextHints = [
              { key: 'LPM', label: `Poluj (${dmg} obr.)`, highlight: true },
              { key: 'PPM', label: 'Blok / Parada' },
            ];
            this.targetPrompt = {
              title: name,
              detail: `${Math.ceil(an.hp)} / ${an.maxHp} HP`,
              action: `[LPM] Atakuj (${dmg} obr.)`,
              progress: an.hp / an.maxHp,
            };
            return;
          }
        }
      }
      if (held?.itemId === 'fishing_rod') {
        const wHit = this.raycastCenter(FISH_RANGE, [this.waterMesh, ...this.terrainMeshes]);
        if (wHit && wHit.object.userData.kind === 'water') {
          const isLake = isLakeWaterAt(wHit.point.x, wHit.point.z);
          this.contextHints = [{ key: 'LPM', label: 'Zarzuć wędkę', highlight: true }];
          this.targetPrompt = {
            title: isLake ? 'Jezioro (słodkowodne)' : 'Ocean (słonowodny)',
            detail: isLake ? 'Okoń · Karp · Szczupak' : 'Śledź · Dorsz · Tuńczyk',
            action: '[LPM] Zarzuć wędkę',
          };
          return;
        }
      }
      if (held?.itemId === 'hoe') {
        const tHit = this.raycastCenter(INTERACT_RANGE + 1.5, this.terrainMeshes);
        if (tHit) {
          const sx = snapToPropGrid(tHit.point.x);
          const sz = snapToPropGrid(tHit.point.z);
          if (isGrasslandAt(sx, sz) && !this.isGridCellOccupied(sx, getBaseTerrainHeight(sx, sz), sz)) {
            this.contextHints = [{ key: 'LPM', label: 'Zaoraj pole na siatce', highlight: true }];
            this.targetPrompt = {
              title: 'Pole siatki (trawiasta ziemia)',
              action: '[LPM] Zaoraj pole uprawne',
            };
            return;
          }
        }
      }
      const wDrinkHit = this.raycastCenter(INTERACT_RANGE + 0.6, [this.waterMesh, ...this.terrainMeshes]);
      if (wDrinkHit && wDrinkHit.object.userData.kind === 'water' && isLakeWaterAt(wDrinkHit.point.x, wDrinkHit.point.z)) {
        const hasFlask = held?.itemId === 'water_flask' && (held.charges ?? 0) < 3;
        this.contextHints = [
          {
            key: 'E',
            label: hasFlask ? 'Napełnij bukłak (3/3)' : 'Napij się wody z jeziora',
            highlight: true,
          },
        ];
        this.targetPrompt = {
          title: 'Jezioro (woda słodka)',
          detail: hasFlask ? 'Napełnij bukłak lub napij się' : 'Czysta woda pitna',
          action: hasFlask ? '[E] Napełnij bukłak' : '[E] Napij się (+36 wody)',
        };
        return;
      }
      this.targetPrompt = null;
      return;
    }

    const kind = hit.object.userData.kind as string | undefined;
    if (kind === 'grass') {
      this.targetPrompt = {
        title: 'Trawa',
        detail: 'Szansa na nasiona pszenicy',
        action: '[E / LPM] Zbierz',
      };
    } else if (kind === 'flora') {
      const fl = this.flora.find((f) => f.id === hit.object.userData.floraId);
      if (!fl) return;
      const onSwamp = fl.kind === 'herb_plant' && getBiomeAt(fl.x, fl.z) === 'swamp';
      const floraNames: Record<'berry_bush' | 'herb_plant' | 'mushroom', { title: string; detail: string }> = {
        berry_bush: { title: 'Krzak jagód', detail: 'Nawadnia i zaspokaja głód' },
        herb_plant: onSwamp
          ? { title: 'Zioła i Zioło bagienne', detail: 'Składnik mikstur leczenia i bandaży' }
          : { title: 'Zioła lecznicze', detail: 'Składnik herbaty i bandaży' },
        mushroom: { title: 'Grzyby leśne', detail: 'Do gotowania gulaszu grzybowego' },
      };
      this.targetPrompt = {
        title: floraNames[fl.kind].title,
        detail: floraNames[fl.kind].detail,
        action: '[E / LPM] Zbierz',
      };
    } else if (kind === 'pebble') {
      this.targetPrompt = {
        title: 'Kamyczek',
        detail: 'Pozwala wydobywać drewno',
        action: '[E / LPM] Podnieś',
      };
    } else if (kind === 'tree_trunk') {
      const t = this.trees[hit.object.userData.treeId as number];
      if (!t) return;
      const power = this.getWoodPower();
      this.targetPrompt = {
        title: 'Drzewo',
        detail: `${t.woodLeft} / ${TREE_MAX_WOOD} drewna`,
        action:
          power > 0
            ? `[LPM] Rąb (+${power} drewna)`
            : 'Zbierz kamyczek, aby rąbać',
        progress: t.woodLeft / TREE_MAX_WOOD,
      };
    } else if (kind === 'tree_stump') {
      const t = this.trees[hit.object.userData.treeId as number];
      if (!t) return;
      if (t.state === 'full') {
        const power = this.getWoodPower();
        this.targetPrompt = {
          title: 'Drzewo',
          detail: `${t.woodLeft} / ${TREE_MAX_WOOD} drewna`,
          action: power > 0 ? `[LPM] Rąb (+${power})` : 'Zbierz kamyczek',
          progress: t.woodLeft / TREE_MAX_WOOD,
        };
      } else {
        const power = this.getWoodPower();
        const sec = Math.ceil(t.regrowTimer);
        this.targetPrompt = {
          title: 'Pieniek',
          detail: `${t.stumpLeft} / ${STUMP_MAX_WOOD} · Odrośnie za ${sec}s`,
          action: power > 0 ? `[LPM] Usuń pieniek (+${power})` : 'Zostaw, aby odrosło',
          progress: t.stumpLeft / STUMP_MAX_WOOD,
        };
      }
    } else if (kind === 'ore') {
      const o = this.ores[hit.object.userData.oreId as number];
      if (!o) return;
      const rawItem = ORE_TO_RAW_ITEM[o.type];
      const maxAmt = getOreMaxAmount(o.type);
      const power = this.getRockPower();
      this.targetPrompt = {
        title: `Złoże: ${ITEMS[rawItem].name}`,
        detail:
          o.type === 'coal'
            ? `${o.remaining} / ${maxAmt} · Opał do Pieca`
            : `${o.remaining} / ${maxAmt} · Przetop w Piecu`,
        action: power > 0 ? `[LPM] Wydobądź (+${power})` : 'Zbierz kamyczek lub kilof',
        progress: o.remaining / maxAmt,
      };
    } else if (kind === 'rock') {
      const power = this.getRockPower();
      this.targetPrompt = {
        title: 'Skała',
        detail: 'Kamień nieskończony',
        action: power > 0 ? `[LPM] Kuj kamień (+${power})` : 'Zbierz kamyczek lub kilof',
      };
    } else if (kind === 'door') {
      const v = this.builds.get(hit.object.userData.buildId as string);
      if (!v) return;
      const door = v.data.door;
      const doorLabel =
        v.data.type === 'gate'
          ? 'Brama'
          : v.data.type === 'trapdoor'
          ? 'Właz podłogowy'
          : 'Drzwi';
      const doorVerb = door.isOpen ? 'Zamknij' : 'Otwórz';
      const hints: ContextKeyHint[] = [
        { key: 'E', label: `${doorVerb}: ${doorLabel.toLowerCase()}`, highlight: true },
        { key: 'G', label: 'Edytuj siatkę' },
        { key: 'U', label: 'Zmień materiał' },
        { key: 'B', label: 'Wyburz' },
      ];
      if (door.lockId === null) {
        const goldCount = countItem(this.slots, 'gold');
        hints.splice(1, 0, {
          key: 'F',
          label: `Dodaj zamek (${LOCK_GOLD_COST} złota)`,
          highlight: held?.itemId === 'gold' && goldCount >= LOCK_GOLD_COST,
        });
        this.targetPrompt = {
          title: `${doorLabel} (otwarty zamek)`,
          detail: `${MATERIAL_LABELS[v.data.material]} · ${v.data.hp}/${v.data.maxHp} HP`,
          action: `[E] ${doorVerb}`,
        };
      } else if (door.keyInserted) {
        hints.splice(1, 0, { key: 'F', label: 'Wyjmij klucz', highlight: true });
        this.targetPrompt = {
          title: `${doorLabel} · Zamek #${door.lockId} (${door.keyColorName})`,
          detail: 'Klucz w zamku — tylko właściciel otwiera',
          action: `[E] ${doorVerb}`,
        };
      } else {
        const hasKey = findKeySlotIndex(this.slots, door.lockId) !== -1;
        if (hasKey) {
          hints.splice(1, 0, { key: 'F', label: 'Wsadź klucz (tylko Ty)', highlight: true });
        }
        this.targetPrompt = {
          title: `${doorLabel} · Zamek #${door.lockId} (${door.keyColorName})`,
          detail: hasKey ? 'Masz pasujący klucz' : `Wymagany klucz #${door.lockId}`,
          action: `[E] ${doorVerb}`,
        };
      }
      this.contextHints = hints;
    } else if (kind === 'window_slot') {
      const hasGlass = Boolean(hit.object.userData.hasGlass);
      const glassCount = countItem(this.slots, 'glass');
      this.contextHints = [
        {
          key: hasGlass ? 'F' : held?.itemId === 'glass' ? 'LPM / F' : 'F',
          label: hasGlass ? 'Wyjmij szybę' : 'Wstaw szkło',
          highlight: hasGlass || glassCount > 0,
        },
        { key: 'G', label: 'Edytuj siatkę' },
        { key: 'U', label: 'Zmień materiał' },
        { key: 'B', label: 'Wyburz' },
      ];
      this.targetPrompt = {
        title: hasGlass ? 'Oszklone okno' : 'Otwór okienny',
        detail: hasGlass ? 'Wypełnione szybą' : `Brak szyby (masz ${glassCount} szkła)`,
      };
    } else if (kind === 'chest') {
      const cv = this.chests.get(hit.object.userData.chestId as string);
      const tier: ChestTier = cv?.data.tier ?? 'wood';
      const info = CHEST_TIER_INFO[tier];
      const used = cv ? cv.data.slots.filter((s) => s !== null).length : 0;
      const hp = cv?.data.hp ?? PROP_MAX_HP;
      const maxHp = cv?.data.maxHp ?? PROP_MAX_HP;
      const holdingSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
      this.contextHints = [
        { key: 'E', label: 'Otwórz skrzynię', highlight: true },
        ...(!holdingSword ? [{ key: 'LPM', label: 'Rozbij skrzynię' }] : []),
        { key: 'B', label: used === 0 ? 'Podnieś skrzynię' : 'Opróżnij, by podnieść' },
      ];
      this.targetPrompt = {
        title: info.label,
        detail: `Sloty: ${used}/${info.size} · ${hp}/${maxHp} HP`,
        action: holdingSword ? '[E] Otwórz' : '[E] Otwórz · [LPM] Zniszcz',
        progress: hp < maxHp ? hp / maxHp : undefined,
      };
    } else if (kind === 'lantern') {
      const lv = this.lanterns.get(hit.object.userData.lanternId as string);
      const isLit = lv?.data.lit ?? false;
      const isTorch = lv?.data.kind === 'standing_torch';
      const isCeiling = lv?.data.mount === 'ceiling';
      const hp = lv?.data.hp ?? PROP_MAX_HP;
      const maxHp = lv?.data.maxHp ?? PROP_MAX_HP;
      const holdingSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
      this.contextHints = [
        { key: 'E', label: isLit ? (isTorch ? 'Zgaś pochodnię' : 'Zgaś lampion') : (isTorch ? 'Zapal pochodnię' : 'Zapal lampion'), highlight: true },
        ...(!holdingSword ? [{ key: 'LPM', label: isTorch ? 'Zniszcz pochodnię' : 'Zniszcz lampion' }] : []),
        { key: 'B', label: isTorch ? 'Podnieś pochodnię' : 'Podnieś lampion' },
      ];
      this.targetPrompt = {
        title: isTorch ? 'Pochodnia stojąca' : isCeiling ? 'Lampion (sufit)' : 'Lampion (podłoga)',
        detail: `${isLit ? 'Świeci' : 'Zgaszona'} · ${hp}/${maxHp} HP`,
        action: holdingSword ? `[E] ${isLit ? 'Zgaś' : 'Zapal'}` : `[E] ${isLit ? 'Zgaś' : 'Zapal'} · [LPM] Zniszcz`,
        progress: hp < maxHp ? hp / maxHp : undefined,
      };
    } else if (kind === 'campfire') {
      const cfv = this.campfires.get(hit.object.userData.campfireId as string);
      const isLit = cfv?.data.lit ?? false;
      const hp = cfv?.data.hp ?? PROP_MAX_HP;
      const maxHp = cfv?.data.maxHp ?? PROP_MAX_HP;
      const holdingSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
      this.contextHints = [
        { key: 'E', label: isLit ? 'Zgaś ognisko' : 'Rozpal ognisko', highlight: true },
        ...(!holdingSword ? [{ key: 'LPM', label: 'Zniszcz ognisko' }] : []),
        { key: 'B', label: 'Podnieś ognisko' },
      ];
      this.targetPrompt = {
        title: 'Ognisko',
        detail: `${isLit ? 'Płonie i ogrzewa' : 'Wygaszone'} · ${hp}/${maxHp} HP`,
        action: holdingSword ? `[E] ${isLit ? 'Zgaś' : 'Rozpal'}` : `[E] ${isLit ? 'Zgaś' : 'Rozpal'} · [LPM] Zniszcz`,
        progress: hp < maxHp ? hp / maxHp : undefined,
      };
    } else if (kind === 'treasure') {
      const tc = this.treasureChests.get(hit.object.userData.treasureId as string);
      if (!tc) return;
      this.contextHints = [{ key: 'E', label: 'Otwórz skarb wyspy', highlight: true }];
      this.targetPrompt = {
        title: tc.label,
        detail: 'Starożytna skrzynia skarbów',
        action: '[E] Zbierz skarby',
      };
    } else if (kind === 'survival_prop') {
      const sp = this.survivalProps.get(hit.object.userData.propId as string);
      if (!sp) return;
      const hp = sp.data.hp ?? PROP_MAX_HP;
      const maxHp = sp.data.maxHp ?? PROP_MAX_HP;
      const holdingSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
      const isNight = this.timeOfDay < 0.24 || this.timeOfDay >= 0.71;
      const titles: Record<SurvivalPropType, string> = {
        bed: 'Łóżko obozowe',
        rain_barrel: 'Beczka deszczowa',
        beehive: 'Ul pszczeli',
        spike_trap: 'Pułapka z kolcami',
        bear_trap: 'Sidła żelazne',
        ward_brazier: 'Żarnowiec strażniczy',
        fish_trap: 'Więcierz rybacki',
        drying_rack: 'Suszarka obozowa',
        smokehouse: 'Wędzarnia',
        hunter_totem: 'Totem łowcy',
      };
      const details: Record<SurvivalPropType, string> = {
        bed: isNight ? 'Prześpij bezpiecznie noc do świtu' : 'Krótki odpoczęty odpoczynek',
        rain_barrel: `Woda: ${Math.round(sp.data.fill)}%`,
        beehive: `Miód: ${Math.floor(sp.data.fill)} / 3`,
        spike_trap: `Wytrzymałość: ${Math.ceil(sp.data.fill)} / 10 użyć`,
        bear_trap: sp.data.fill >= 0.5 ? 'Uzbrojone · Ogłusza i zadaje 62 obr.' : 'Zatrzaśnięte · Wymaga uzbrojenia',
        ward_brazier: sp.data.fill > 0.5 ? 'Płonie · Chroni przed mobami (24m)' : 'Wygaszony',
        fish_trap: `Złowione ryby: ${Math.floor(sp.data.fill)} / 3`,
        drying_rack:
          sp.data.fill >= 1
            ? 'Gotowe: Suszone mięso!'
            : sp.data.timer > 0
            ? `Suszy się (${Math.ceil(sp.data.timer)}s)`
            : 'Pusta · Zawieś mięso lub rybę',
        smokehouse:
          sp.data.fill >= 1
            ? 'Gotowe: Wędzone mięso!'
            : sp.data.timer > 0
            ? `Wędzi się (${Math.ceil(sp.data.timer)}s)`
            : 'Pusta · Włóż mięso lub rybę (+żywica = szybciej)',
        hunter_totem: 'Aura łowcy (18m): +20% obr. · +25% energii',
      };
      const eAction =
        sp.data.type === 'bed'
          ? isNight
            ? 'Prześpij noc'
            : 'Odpocznij'
          : sp.data.type === 'rain_barrel'
          ? 'Napij się / Napełnij bukłak'
          : sp.data.type === 'beehive'
          ? 'Zbierz miód'
          : sp.data.type === 'bear_trap'
          ? sp.data.fill >= 0.5
            ? 'Sprawdź sidła'
            : 'Uzbrój sidła ponownie'
          : sp.data.type === 'ward_brazier'
          ? sp.data.fill > 0.5
            ? 'Zgaś żarnowiec'
            : 'Zapal żarnowiec'
          : sp.data.type === 'fish_trap'
          ? 'Wybierz ryby'
          : sp.data.type === 'drying_rack'
          ? sp.data.fill >= 1
            ? 'Zbierz suszone mięso'
            : sp.data.timer > 0
            ? 'Sprawdź postęp'
            : 'Zawieś mięso / rybę'
          : sp.data.type === 'smokehouse'
          ? sp.data.fill >= 1
            ? 'Zbierz wędzone mięso'
            : sp.data.timer > 0
            ? 'Sprawdź wędzenie'
            : 'Włóż mięso / rybę'
          : sp.data.type === 'hunter_totem'
          ? 'Sprawdź aurę totemu'
          : 'Sprawdź pułapkę';
      this.contextHints = [
        { key: 'E', label: eAction, highlight: true },
        ...(!holdingSword ? [{ key: 'LPM', label: 'Zniszcz obiekt' }] : []),
        { key: 'B', label: 'Podnieś obiekt' },
      ];
      this.targetPrompt = {
        title: titles[sp.data.type],
        detail: `${details[sp.data.type]} · ${hp}/${maxHp} HP`,
        action: `[E] ${eAction}`,
        progress:
          sp.data.type === 'rain_barrel'
            ? sp.data.fill / 100
            : sp.data.type === 'beehive' || sp.data.type === 'fish_trap'
            ? Math.min(1, sp.data.fill / 3)
            : (sp.data.type === 'drying_rack' || sp.data.type === 'smokehouse') && sp.data.timer > 0
            ? Math.max(0.05, 1 - sp.data.timer / 28)
            : hp < maxHp
            ? hp / maxHp
            : undefined,
      };
    } else if (kind === 'station') {
      const stType = hit.object.userData.stationType as StationType;
      const sv = this.stations.get(hit.object.userData.stationId as string);
      const hp = sv?.data.hp ?? PROP_MAX_HP;
      const maxHp = sv?.data.maxHp ?? PROP_MAX_HP;
      const holdingSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
      const stationHintDetail: Record<StationType, string> = {
        workbench: 'Kilofy, narzędzia, strzały, beczka i pułapki',
        furnace: 'Przetop rud, wypalanie szkła oraz pieczenie mięsa, ryb i chleba',
        anvil: 'Wykuwanie miedzianych, żelaznych i złotych mieczy oraz pancerza',
        tailor: 'Bukłaki na wodę, skórzane zbroje, kożuch górski i płaszcz pustynny',
        boatyard: 'Budowa własnej łodzi żaglowo-wiosłowej',
      };
      this.contextHints = [
        { key: 'E', label: `Użyj: ${STATION_LABELS[stType]}`, highlight: true },
        ...(!holdingSword ? [{ key: 'LPM', label: 'Zniszcz stację' }] : []),
        { key: 'B', label: 'Podnieś stację' },
      ];
      this.targetPrompt = {
        title: STATION_LABELS[stType],
        detail: `${stationHintDetail[stType]} · ${hp}/${maxHp} HP`,
        action: holdingSword ? '[E] Crafting' : '[E] Crafting · [LPM] Zniszcz',
        progress: hp < maxHp ? hp / maxHp : undefined,
      };
    } else if (kind === 'decor') {
      const dec = this.decorations.get(hit.object.userData.decorId as string);
      const def = dec ? getDecorDef(dec.data.decorId) : undefined;
      if (!dec || !def) return;
      this.contextHints = [
        { key: 'E', label: 'Obróć ozdobę (+45°)', highlight: true },
        { key: 'B', label: 'Usuń (zwrot surowca)' },
      ];
      this.targetPrompt = {
        title: `#${def.index} ${def.name}`,
        detail: def.description,
        action: '[E] Obróć · [B] Usuń',
      };
    } else if (kind === 'pirate_crew') {
      const ps = this.pirateShips.get(hit.object.userData.pirateShipId as string);
      const c = ps?.crew.find((m) => m.id === hit.object.userData.crewId);
      if (!ps || !c) return;
      this.targetPrompt = {
        title: `Pirat szkielet (${ps.name})`,
        detail: `${Math.ceil(c.hp)}/${c.maxHp} HP`,
        action: '[LPM] Atakuj',
        progress: c.hp / c.maxHp,
      };
    } else if (kind === 'pirate_ship') {
      const ps = this.pirateShips.get(hit.object.userData.pirateShipId as string);
      if (!ps) return;
      this.targetPrompt = {
        title: `Statek piracki: ${ps.name}`,
        detail: `${Math.ceil(ps.hp)}/${ps.maxHp} HP · Załoga: ${ps.crew.length}`,
        action: 'Ostrzelaj z armat lub pistoletu!',
        progress: ps.hp / ps.maxHp,
      };
    } else if (kind === 'boat') {
      const bv = this.boats.get(hit.object.userData.boatId as string);
      if (!bv) return;
      const tier: BoatTier = bv.data.tier ?? 1;
      const maxHp = bv.data.maxHp ?? getBoatMaxHp(tier);
      const hp = bv.data.hp ?? maxHp;
      const damaged = hp < maxHp;
      const holdingSword = Boolean(held && ITEMS[held.itemId].category === 'weapon');
      const holdingCannon = held?.itemId === 'ship_cannon';
      const cannons = bv.data.cannons?.length ?? 0;
      const maxCannons = getBoatMaxCannons(tier);
      const crewCount = this.getBoatCrewMap(bv.data.id).size;
      const maxSeats = getBoatMaxSeats(tier);
      this.contextHints = [
        ...(holdingCannon && cannons < maxCannons
          ? [{ key: 'LPM', label: `Zamontuj armatę (${cannons}/${maxCannons})`, highlight: true }]
          : []),
        { key: 'E', label: `Wsiądź (${crewCount}/${maxSeats} os.)`, highlight: true },
        ...(tier < 3 ? [{ key: 'G', label: `Ulepsz (${tier === 1 ? 'Slup' : 'Galeon'})`, highlight: true }] : []),
        ...(damaged ? [{ key: 'R', label: 'Napraw (2× drewno)', highlight: true }] : []),
        { key: 'B', label: 'Zabierz do EQ' },
        ...(!holdingSword && !holdingCannon ? [{ key: 'LPM', label: 'Rozbierz łódź' }] : []),
      ];
      this.targetPrompt = {
        title: `${getBoatTierLabel(tier)} (${crewCount}/${maxSeats} os.)`,
        detail: `${hp}/${maxHp} HP · Armaty ${cannons}/${maxCannons}`,
        action:
          holdingCannon && cannons < maxCannons
            ? `[LPM] Zamontuj armatę · [E] Wsiądź`
            : tier < 3
            ? '[E] Wsiądź · [G] Ulepsz · [B] Zabierz'
            : damaged
            ? '[E] Wsiądź · [R] Napraw · [B] Zabierz'
            : '[E] Wsiądź i płyń · [B] Zabierz',
        progress: hp < maxHp ? hp / maxHp : undefined,
      };
    } else if (kind === 'livestock') {
      const lv = this.livestock.get(hit.object.userData.livestockId as string);
      if (!lv) return;
      const d = lv.data;
      const title = this.getLivestockSpeciesLabel(d.species, d.isBaby);
      const hasFeed = this.getHeldLivestockFeedItem() !== null;
      const canCollect =
        !d.isBaby && d.produceTimer <= 0 && (d.species === 'cow' || d.species === 'sheep' || d.species === 'chicken');
      const eLabel = hasFeed
        ? 'Nakarm zwierzę'
        : canCollect
        ? d.species === 'cow'
          ? 'Wydój krowę'
          : d.species === 'sheep'
          ? 'Ostrzyż wełnę'
          : 'Zbierz jajko'
        : 'Sprawdź stan';
      const status = d.isBaby
        ? `Młode (${Math.round(d.growth * 100)}%)`
        : d.fedTimer > 0
        ? 'Najedzone · gotowe do rozrodu!'
        : canCollect
        ? 'Plon gotowy do zebrania!'
        : d.species === 'pig'
        ? 'Hodowlana'
        : `Plon za ${Math.ceil(d.produceTimer)}s`;
      this.contextHints = [
        { key: 'E', label: eLabel, highlight: hasFeed || canCollect },
        { key: 'LPM', label: 'Poluj' },
      ];
      this.targetPrompt = {
        title,
        detail: `${status} · ${Math.ceil(d.hp)}/${d.maxHp} HP`,
        action: `[E] ${eLabel}`,
        progress: d.hp / d.maxHp,
      };
    } else if (kind === 'animal') {
      const an = this.animals.get(hit.object.userData.animalId as string);
      if (!an) return;
      const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
      const name =
        an.species === 'guardian'
          ? 'Starożytny Strażnik'
          : an.species === 'boar'
          ? 'Dziki dzik'
          : an.species === 'wolf'
          ? an.isAlpha
            ? an.frostWolf
              ? 'Mroźny samiec alfa wilków'
              : 'Samiec alfa wilków'
            : an.frostWolf
            ? 'Mroźny wilk'
            : 'Wilk leśny'
          : an.species === 'scorpion'
          ? 'Skorpion pustynny'
          : 'Krab brzegu';
      this.contextHints = [{ key: 'LPM', label: `Poluj (${dmg} obr.)`, highlight: true }];
      this.targetPrompt = {
        title: name,
        detail: `${Math.ceil(an.hp)} / ${an.maxHp} HP`,
        action: `[LPM] Atakuj (${dmg} obr.)`,
        progress: an.hp / an.maxHp,
      };
    } else if (kind === 'horse') {
      const hv = this.horses.get(hit.object.userData.horseId as string);
      if (!hv) return;
      this.contextHints = [
        {
          key: 'E',
          label: hv.data.tamed ? 'Dosiądź konia' : 'Dosiądź i oswój konia',
          highlight: true,
        },
        ...(hv.data.tamed ? [{ key: '.', label: 'Zawołaj gwizdem' }] : []),
      ];
      this.targetPrompt = {
        title: hv.data.tamed ? 'Oswojony koń' : 'Dziki koń',
        detail: hv.data.riderId ? 'Ktoś jedzie na tym koniu' : `${Math.ceil(hv.data.hp)} / ${hv.data.maxHp} HP`,
        action: hv.data.riderId ? 'Zajęty' : '[E] Dosiądź',
        progress: hv.data.hp / hv.data.maxHp,
      };
    } else if (kind === 'shark') {
      const sh = this.sharks.get(hit.object.userData.sharkId as string);
      if (!sh) return;
      const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
      this.contextHints = [{ key: 'LPM', label: `Atakuj rekina (${dmg} obr.)`, highlight: true }];
      this.targetPrompt = {
        title: 'Rekin oceaniczny',
        detail: `${Math.ceil(sh.hp)} / ${sh.maxHp} HP`,
        action: `[LPM] Uderz (${dmg} obr.)`,
        progress: sh.hp / sh.maxHp,
      };
    } else if (kind === 'remote_player') {
      const rp = this.remotePlayers.get(hit.object.userData.playerId as string);
      if (!rp) return;
      const friendly = this.isFriendlyRemotePlayer(rp);
      const hasMed =
        held?.itemId === 'bandage' ||
        held?.itemId === 'healing_potion' ||
        held?.itemId === 'antidote_salve';
      const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
      const teamSuffix =
        this.roomMode === 'pvp' && rp.state.team && rp.state.team !== 'none'
          ? ` · ${getPvpTeamLabel(rp.state.team)}`
          : '';
      this.contextHints = friendly
        ? [
            ...(hasMed
              ? [{ key: 'E', label: `Opatrz sojusznika (${ITEMS[held!.itemId].name})`, highlight: true }]
              : []),
            { key: 'Enter', label: 'Czat z sojusznikiem', highlight: true },
          ]
        : [{ key: 'LPM', label: `Walka PvP (${dmg} obr.)`, highlight: true }];
      this.targetPrompt = {
        title: `Gracz: ${rp.state.name}${teamSuffix}`,
        detail: `${Math.round(rp.state.hp)} HP · ${friendly ? 'Sojusznik' : 'Wróg PvP'}`,
        action: friendly
          ? hasMed
            ? '[E] Opatrz rany sojusznika'
            : 'Sojusznik'
          : `[LPM] Atakuj (${dmg} obr.)`,
        progress: rp.state.hp / 100,
      };
    } else if (kind === 'skeleton') {
      const sk = this.skeletons.get(hit.object.userData.skeletonId as string);
      if (!sk) return;
      const dmg = Math.max(1, Math.round(this.getWeaponPower() * this.getStrengthMult()));
      this.contextHints = [{ key: 'LPM', label: `Atakuj (${dmg} obr.)`, highlight: true }];
      this.targetPrompt = {
        title: sk.label,
        detail: `${Math.ceil(sk.hp)} / ${sk.maxHp} HP`,
        action: `[LPM] Uderz bronią (${dmg} obr.)`,
        progress: sk.hp / sk.maxHp,
      };
    } else if (kind === 'fairy_altar') {
      const placed = this.altarHeartsPlaced.size;
      const heldCount =
        countItem(this.slots, 'heart_kraken') +
        countItem(this.slots, 'heart_monstrum') +
        countItem(this.slots, 'heart_dragon');
      this.contextHints = [
        { key: 'E', label: heldCount > 0 ? 'Złóż Serce Tytana w ofierze' : 'Wymaga 3 Serc Tytanów', highlight: true },
      ];
      this.targetPrompt = {
        title: 'Ołtarz Wróżki (Latająca Wyspa)',
        detail: `Złożone serca: ${placed} / 3`,
        action:
          heldCount > 0
            ? 'Naciśnij [E] aby złożyć Serce Tytana w ofierze!'
            : 'Pokonaj Krakena, Monstrum i Smoka, aby zdobyć 3 serca.',
        progress: placed / 3,
      };
    } else if (kind === 'build') {
      const v = this.builds.get(hit.object.userData.buildId as string);
      if (!v) return;
      if (v.data.isBlueprint) {
        const pct = Math.round((v.data.buildProgress ?? 0) * 100);
        this.contextHints = [
          { key: 'E', label: 'Przytrzymaj — buduj szkic', highlight: true },
          { key: 'B', label: 'Usuń szkic' },
        ];
        this.targetPrompt = {
          title: `Szkic: ${PIECE_LABELS[v.data.type]} · ${MATERIAL_LABELS[v.data.material]}`,
          detail: `${pct}%`,
          action: 'Przytrzymaj [E] lub [LPM] aby zbudować',
          progress: v.data.buildProgress ?? 0,
        };
        return;
      }
      const isVariantPiece = hasPieceVariants(v.data.type);
      this.contextHints = [
        ...(isVariantPiece ? [{ key: 'F', label: 'Zmień styl elementu', highlight: true }] : []),
        { key: 'G', label: 'Edytuj siatkę', highlight: true },
        { key: 'U', label: 'Zmień materiał', highlight: true },
        { key: 'B', label: 'Wyburz' },
      ];
      const varLabel = isVariantPiece
        ? ` (${getPieceVariantLabel(v.data.type, v.data.variant)})`
        : '';
      this.targetPrompt = {
        title: `${PIECE_LABELS[v.data.type]}${varLabel} · ${MATERIAL_LABELS[v.data.material]}`,
        detail: `${v.data.hp} / ${v.data.maxHp} HP`,
        progress: v.data.hp / v.data.maxHp,
      };
    } else if (kind === 'farm') {
      const f = this.farms.get(hit.object.userData.farmId as string);
      if (!f) return;
      const cropName = CROP_LABELS[f.data.cropType ?? 'wheat'];
      if (f.data.state === 'tilled') {
        this.contextHints = [{ key: 'B', label: 'Usuń pole uprawne' }];
        this.targetPrompt = {
          title: 'Pole uprawne',
          detail: 'Puste',
          action: '[E / LPM] Zasadź nasiona · [B] Usuń',
        };
      } else if (f.data.state === 'growing') {
        const pct = Math.floor(f.data.growth * 100);
        this.contextHints = [{ key: 'B', label: 'Usuń pole' }];
        this.targetPrompt = {
          title: `${cropName} (rośnie)`,
          detail: `${pct}%`,
          progress: f.data.growth,
        };
      } else {
        this.targetPrompt = {
          title: `Dojrzałe: ${cropName}`,
          detail: 'Gotowe do zbioru',
          action: '[E / LPM] Zbierz plon',
          progress: 1,
        };
      }
    } else {
      this.targetPrompt = null;
    }
  }

  private isPlayerSheltered(): boolean {
    const px = this.playerPos.x;
    const pz = this.playerPos.z;
    const py = this.playerPos.y;
    let hasRoofAbove = false;
    let wallCount = 0;
    for (const v of this.builds.values()) {
      const b = v.data;
      const baseY = getPieceBaseY(b);
      if (b.type === 'floor' || b.type === 'roof' || b.type === 'ramp' || b.type === 'stairs') {
        const cx = b.gx * CELL_W + CELL_W / 2;
        const cz = b.gz * CELL_W + CELL_W / 2;
        if (
          Math.abs(px - cx) < CELL_W * 0.72 &&
          Math.abs(pz - cz) < CELL_W * 0.72 &&
          baseY >= py + 1.5 &&
          baseY <= py + CELL_H * 1.6
        ) {
          hasRoofAbove = true;
        }
      } else if (isEdgePiece(b.type)) {
        const cx = b.gx * CELL_W + CELL_W / 2;
        const cz = b.gz * CELL_W + CELL_W / 2;
        if (Math.hypot(px - cx, pz - cz) < CELL_W * 1.35 && Math.abs(baseY - py) < CELL_H) {
          wallCount++;
        }
      }
    }
    return hasRoofAbove || wallCount >= 2;
  }

  // ==================== MAIN SIMULATION LOOP ====================

  private sendMultiplayerMoveSync(dt: number): void {
    if (!this.isMultiplayer) return;
    this.netPosSyncTimer += dt;
    if (this.netPosSyncTimer < 0.065) return;
    this.netPosSyncTimer = 0;
    this.sendNet({
      type: 'player:move',
      x: this.playerPos.x,
      y: this.playerPos.y,
      z: this.playerPos.z,
      yaw: this.yaw,
      pitch: this.pitch,
      hp: this.hp,
      armorTier: this.armorTier,
      heldItemId: this.slots[this.selectedHotbar]?.itemId ?? null,
      isBlocking: this.isBlocking,
      isSailing: this.activeBoatId !== null,
      sailingBoatId: this.activeBoatId,
      boatSeatIndex: this.activeBoatId !== null ? this.boatSeatIndex : null,
      ridingHorseId: this.activeHorseId,
      isGliding: this.isGliding,
      isFlying: this.isFlying,
      swingTick: this.swingTick,
      team: this.localTeam,
    });
  }

  private updateSurvivalVitals(
    dt: number,
    isMoving: boolean,
    wantsSprint: boolean,
    inWater: boolean,
    holdingTorch: boolean
  ): void {
    if (this.isCreative) {
      this.hp = 100;
      this.hunger = 100;
      this.thirst = 100;
      this.stamina = 100;
      this.warmth = 100;
      this.oxygen = 100;
      this.wetness = 0;
      this.woundLevel = 0;
      this.bleedSeverity = 0;
      this.woundStabilized = false;
      this.frostSeverity = 0;
      this.isCold = false;
      this.sprintExhausted = false;
      return;
    }
    const sunSin = Math.sin((this.timeOfDay - 0.25) * Math.PI * 2);
    const dayFactor = THREE.MathUtils.clamp((sunSin + 0.15) / 0.55, 0, 1);

    let nearCampfire = false;
    let nearFurnace = false;
    let nearLantern = false;
    if (!inWater && this.activeBoatId === null) {
      for (const cf of this.campfires.values()) {
        if (!cf.data.lit) continue;
        const dFire = Math.hypot(cf.data.x - this.playerPos.x, cf.data.z - this.playerPos.z);
        const dyFire = Math.abs(cf.data.y - this.playerPos.y);
        if (dFire < 0.78 && dyFire < 0.95 && this.burnDamageCooldown <= 0 && this.activeHorseId === null) {
          this.burnDamageCooldown = 0.85;
          sound.playFireBurn();
          this.spawnParticles(
            new THREE.Vector3(cf.data.x, cf.data.y + 0.45, cf.data.z),
            '#ff7426',
            8
          );
          this.applyPlayerDamage(7, 'Oparzenie ogniem', {
            sourcePos: new THREE.Vector3(cf.data.x, cf.data.y, cf.data.z),
            blood: true,
            knockback: 4.0,
            playHurt: false,
            respawnToast: 'Spaliłeś się w ognisku — ocknąłeś się przy bezpiecznym brzegu!',
          });
          this.pushToast('Oparzenie od ogniska! -7 HP', 'warn');
        }
        if (dFire <= 6.8 && dyFire <= 3.6) {
          nearCampfire = true;
        }
      }
      if (!nearCampfire) {
        for (const st of this.stations.values()) {
          if (st.data.type !== 'furnace') continue;
          if (
            Math.hypot(st.data.x - this.playerPos.x, st.data.z - this.playerPos.z) <= 6.2 &&
            Math.abs(st.data.y - this.playerPos.y) <= 3.6
          ) {
            nearFurnace = true;
            break;
          }
        }
      }
      if (!nearCampfire && !nearFurnace) {
        for (const sp of this.survivalProps.values()) {
          if (sp.data.type !== 'ward_brazier' || sp.data.fill <= 0.5) continue;
          if (
            Math.hypot(sp.data.x - this.playerPos.x, sp.data.z - this.playerPos.z) <= 9.5 &&
            Math.abs(sp.data.y - this.playerPos.y) <= 4.0
          ) {
            nearCampfire = true;
            break;
          }
        }
      }
      if (!nearCampfire && !nearFurnace) {
        for (const l of this.lanterns.values()) {
          if (!l.data.lit) continue;
          if (
            Math.hypot(l.data.x - this.playerPos.x, l.data.z - this.playerPos.z) <= 4.4 &&
            Math.abs(l.data.y - this.playerPos.y) <= 3.8
          ) {
            nearLantern = true;
            break;
          }
        }
      }
    }

    if (holdingTorch) nearLantern = true;

    this.isSheltered = this.activeBoatId === null ? this.isPlayerSheltered() : false;
    this.isNearWarmth = nearCampfire || nearFurnace || nearLantern;

    const bonuses = this.getUpgradeBonuses();
    // === Tick 50 New Gameplay Mechanics ===
    if (this.mechanics.frenzyTimer > 0) {
      this.mechanics.frenzyTimer = Math.max(0, this.mechanics.frenzyTimer - dt);
      if (this.mechanics.frenzyTimer <= 0) this.mechanics.frenzyStacks = 0;
    }
    if (this.mechanics.harvestComboTimer > 0) {
      this.mechanics.harvestComboTimer = Math.max(0, this.mechanics.harvestComboTimer - dt);
      if (this.mechanics.harvestComboTimer <= 0) this.mechanics.harvestCombo = 0;
    }
    if (this.mechanics.secondWindCooldown > 0) {
      this.mechanics.secondWindCooldown = Math.max(0, this.mechanics.secondWindCooldown - dt);
    }
    if (this.mechanics.adrenalineTimer > 0) {
      this.mechanics.adrenalineTimer = Math.max(0, this.mechanics.adrenalineTimer - dt);
    }
    // Second Wind rescue burst
    if (this.hp > 0 && this.hp <= this.getMaxHp() * 0.2 && this.mechanics.secondWindCooldown <= 0) {
      this.mechanics.secondWindCooldown = 60;
      this.hp = Math.min(this.getMaxHp(), this.hp + 28);
      this.stamina = 100;
      this.pushToast('Drugi oddech! +28 HP i pełna energia!', 'gold');
    }
    // Morning Dew thirst restoration at dawn
    if (sunSin > 0.05 && sunSin < 0.25 && this.mechanics.dewDoneDay !== this.dayCount && !inWater) {
      this.mechanics.dewDoneDay = this.dayCount;
      this.thirst = Math.min(100, this.thirst + 14);
      this.pushToast('Poranna rosa odświeża! (+14 pragnienia)', 'gain');
    }
    // Clotting: standing still slows bleeding
    if (!isMoving && this.bleedSeverity > 0) {
      this.bleedSeverity = Math.max(0, this.bleedSeverity - dt * 2.4);
    }
    // Campfire Sanctuary: bonus healing near lit fire
    if (nearCampfire && this.hp < this.getMaxHp()) {
      this.hp = Math.min(this.getMaxHp(), this.hp + dt * 0.85);
    }
    // Shipwright auto-repair while sailing gently
    if (this.activeBoatId) {
      const ab = this.boats.get(this.activeBoatId);
      if (ab && typeof ab.data.hp === 'number' && typeof ab.data.maxHp === 'number' && ab.data.hp < ab.data.maxHp) {
        ab.data.hp = Math.min(ab.data.maxHp, ab.data.hp + bonuses.hullRegen * dt);
      }
    }
    // Glider thermal updrafts
    if (this.isGliding) {
      this.mechanics.updraftTimer -= dt;
      if (this.mechanics.updraftTimer <= 0) {
        this.mechanics.updraftTimer = 8;
        this.playerPos.y += 2.2;
        this.pushToast('Prąd termiczny unosi paralotnię!', 'gain');
      }
    }
    // Pearl diver bonus discovery underwater
    if (this.isUnderwater) {
      this.mechanics.diveLootTimer -= dt;
      if (this.mechanics.diveLootTimer <= 0) {
        this.mechanics.diveLootTimer = 26;
        if (Math.random() < 0.55) {
          const item = Math.random() < 0.5 ? 'pearl' : 'amber';
          if (addItemToSlots(this.slots, item, 1) > 0) {
            this.pushToast(`Nurkowa gracja: znaleziono +1 ${item === 'pearl' ? 'Perła' : 'Bursztyn'}!`, 'gold');
          }
        }
      }
    }
    // Lucky find periodic wander bonus
    if (!inWater && this.activeBoatId === null && isMoving) {
      this.mechanics.luckyFindTimer -= dt;
      if (this.mechanics.luckyFindTimer <= 0) {
        this.mechanics.luckyFindTimer = 55;
        const gifts: ItemId[] = ['berries', 'wood', 'ancient_coin'];
        const pick = gifts[Math.floor(Math.random() * gifts.length)];
        if (addItemToSlots(this.slots, pick, 1) > 0) {
          this.pushToast(`Fart rozbitka: +1 ${pick === 'berries' ? 'Jagody' : pick === 'wood' ? 'Drewno' : 'Starożytna moneta'}!`, 'gold');
        }
      }
    }
    // Starlight mastery night wave
    if (sunSin < -0.1) {
      this.mechanics.starlightTimer -= dt;
      if (this.mechanics.starlightTimer <= 0) {
        this.mechanics.starlightTimer = 60;
        this.stamina = Math.min(100, this.stamina + 35);
        this.grantXp(16);
        this.pushToast('Gwiezdna aura: +35 energii i +16 PD!', 'gold');
      }
    }

    // Stamina drain / regeneration (scaled by hunger strength, thirst & upgrade bonuses)
    if (wantsSprint && isMoving) {
      const drainRate = (this.activeHorseId !== null ? 11 : inWater ? 14 : 16) * bonuses.staminaCostMult;
      this.stamina = Math.max(0, this.stamina - drainRate * dt);
      if (this.stamina <= 4) this.sprintExhausted = true;
    } else {
      const totemStamina = this.hasHunterTotemBuff() ? 1.25 : 1;
      const regenBase = this.wellRestedTimer > 0 ? 18.5 : 13.0;
      const thirstMult = this.thirst < 20 ? 0.55 : 1;
      const strengthRegen = 0.72 + 0.28 * this.getStrengthMult();
      this.stamina = Math.min(100, this.stamina + regenBase * thirstMult * strengthRegen * totemStamina * dt);
      if (this.sprintExhausted && this.stamina >= 14) {
        this.sprintExhausted = false;
      }
    }

    // Wetness from swimming or rain/storm
    const raining = this.weather === 'rain' || this.weather === 'storm';
    let wetDelta = 0;
    if (inWater) {
      wetDelta = 55;
    } else if (raining && !this.isSheltered) {
      wetDelta = this.weather === 'storm' ? 14 : 9;
    } else if (nearCampfire || nearFurnace) {
      wetDelta = -24;
    } else if (nearLantern) {
      wetDelta = -12;
    } else {
      wetDelta = this.isSheltered ? -4.5 : -7.5 * Math.max(0.35, dayFactor);
    }
    this.wetness = THREE.MathUtils.clamp(this.wetness + wetDelta * dt, 0, 100);

    // Warmth affected by fire, shelter, biome temperature, snow weather, armor insulation, upgrades, and wetness
    const landBiome = getBiomeAt(this.playerPos.x, this.playerPos.z);
    const biomeWarmth = getBiomeWarmthOffset(this.playerPos.x, this.playerPos.z, this.playerPos.y);
    const biomeThirst = getBiomeThirstMult(landBiome);
    const armorColdMult =
      this.armorTier === 3
        ? 0.18
        : this.armorTier === 5
        ? 0.42
        : this.armorTier === 2
        ? 0.55
        : this.armorTier === 1
        ? 0.75
        : this.armorTier === 4
        ? 0.85
        : 1;
    const wetChillMult = 1 + (this.wetness / 100) * 0.75;
    const snowChill = this.weather === 'snow' && !this.isSheltered ? 0.14 : 0;
    const effectiveWarmFactor = dayFactor + biomeWarmth * 0.022 - snowChill;
    let warmthDelta = 0;
    if (nearCampfire || nearFurnace) {
      warmthDelta = 16;
    } else if (nearLantern) {
      warmthDelta = 7.5;
    } else if (inWater) {
      warmthDelta = (effectiveWarmFactor < 0.35 ? -4.4 : -1.8) * armorColdMult * bonuses.coldLossMult;
    } else if (effectiveWarmFactor < 0.35 || raining || this.weather === 'snow') {
      const chill = Math.max(0.35, 1 - effectiveWarmFactor / 0.35);
      warmthDelta =
        -(this.isSheltered ? 1.1 : this.weather === 'snow' ? 3.2 : 2.9) *
        (0.45 + 0.55 * chill) *
        armorColdMult *
        wetChillMult *
        bonuses.coldLossMult;
    } else {
      warmthDelta = (4.2 + Math.max(0, biomeWarmth) * 0.18) * Math.max(0.35, dayFactor);
    }

    this.warmth = THREE.MathUtils.clamp(this.warmth + warmthDelta * dt, 0, 100);
    this.isCold = this.warmth <= 0;
    this.frostSeverity = THREE.MathUtils.clamp((38 - this.warmth) / 38, 0, 1);

    // Frost shiver camera shake & sound
    if (this.frostSeverity > 0.25 && !this.isNearWarmth) {
      this.shiverCooldown -= dt;
      if (this.shiverCooldown <= 0) {
        this.shiverCooldown = THREE.MathUtils.lerp(5.8, 2.2, this.frostSeverity);
        this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.32);
        this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.008 + this.frostSeverity * 0.015);
        sound.playShiver();
      }
    }

    // Slow HP recovery only when well-fed, hydrated, warm & not actively bleeding
    const maxHpCap = this.getMaxHp();
    if (
      this.hp < maxHpCap &&
      this.warmth > 45 &&
      this.hunger > 35 &&
      this.thirst > 25 &&
      this.bleedSeverity < 8
    ) {
      this.hp = Math.min(maxHpCap, this.hp + (this.wellRestedTimer > 0 ? 2.1 : 1.25) * bonuses.hpRegenMult * dt);
    }

    if (this.warmth <= 20 && !this.isNearWarmth) {
      this.coldWarnCooldown -= dt;
      if (this.coldWarnCooldown <= 0) {
        this.coldWarnCooldown = 14;
        this.pushToast(
          this.isCold
            ? 'Zamarzasz! Rozpal ognisko lub wejdź pod dach!'
            : 'Mróz osłabia widoczność i ruch — ogrzej się przy ognisku!',
          'warn'
        );
      }
    }

    if (this.isCold && this.coldDamageCooldown <= 0) {
      this.coldDamageCooldown = 1.6;
      this.applyPlayerDamage(4, 'Wychłodzenie', {
        blood: false,
        playHurt: false,
        respawnToast: 'Odmroziłeś się — ocknąłeś się przy bezpiecznym brzegu!',
      });
    }

    // Bleeding, blood scent trail & slow realistic wound healing
    if (this.bleedSeverity > 0) {
      const bleedInterval = this.woundStabilized ? 4.2 : 2.6;
      this.bleedDamageCooldown += dt;
      if (this.bleedDamageCooldown >= bleedInterval && this.bleedSeverity >= 12) {
        this.bleedDamageCooldown = 0;
        const dmg = this.woundStabilized
          ? 1
          : Math.max(1, Math.min(4, Math.round((this.bleedSeverity / 26) * bonuses.bleedMult)));
        this.applyPlayerDamage(dmg, 'Krwotok', {
          blood: false,
          playHurt: false,
          respawnToast: 'Wykrwawiłeś się — ocknąłeś się opatrzywszy brzegi!',
        });
      }

      // Drop visible blood decals / ocean blood trail behind player
      this.bloodDecalTimer -= dt;
      if (this.bloodDecalTimer <= 0 && (this.bleedSeverity >= 10 || this.woundLevel >= 18)) {
        this.bloodDecalTimer = inWater ? 1.15 : isMoving ? 1.35 : 2.6;
        const decalY = inWater
          ? getWaterSurfaceY(this.playerPos.x, this.playerPos.z, this.elapsedSeconds) + 0.01
          : this.getGroundHeight(this.playerPos.x, this.playerPos.z) + 0.02;
        this.spawnBloodDecal(this.playerPos.x, decalY, this.playerPos.z, inWater);
      }

      if (inWater && this.getBloodScentLevel() >= 35) {
        this.scentWarnCooldown -= dt;
        if (this.scentWarnCooldown <= 0) {
          this.scentWarnCooldown = 11;
          this.pushToast('Krew w wodzie wabi rekiny! Uciekaj na brzeg lub opatrz ranę!', 'warn');
        }
      }

      // Coagulation / bleed decay (much faster when stabilized with bandage)
      const bleedDecay = (this.woundStabilized ? 2.4 : 0.48) * bonuses.woundHealMult;
      this.bleedSeverity = Math.max(0, this.bleedSeverity - bleedDecay * dt);
    } else {
      this.bleedDamageCooldown = 0;
    }

    // Deep bite wounds heal slowly over time
    if (this.woundLevel > 0) {
      const canHealWound = this.woundStabilized || this.bleedSeverity <= 8;
      if (canHealWound) {
        const healRate =
          (this.woundStabilized ? 1.05 : 0.35) *
          (this.wellRestedTimer > 0 ? 1.4 : 1) *
          (this.hunger > 45 ? 1 : 0.45) *
          bonuses.woundHealMult;
        this.woundLevel = Math.max(0, this.woundLevel - healRate * dt);
        if (this.woundLevel <= 0.1) {
          this.woundLevel = 0;
          this.woundStabilized = false;
        }
      }
    }

    // Hunger drain & exhaustion damage
    const coldHungerDrain = this.isCold ? 0.52 * bonuses.coldLossMult : 0;
    const moveHungerDrain =
      this.activeHorseId !== null
        ? 0.06
        : this.activeBoatId !== null
        ? isMoving
          ? 0.09
          : 0.05
        : wantsSprint && isMoving
        ? 0.32
        : isMoving
        ? 0.14
        : 0.06;
    this.hunger = Math.max(0, this.hunger - (moveHungerDrain + coldHungerDrain) * dt);
    if (this.hunger <= 0 && !this.isUnderwater && this.starveDamageCooldown <= 0) {
      this.starveDamageCooldown = 2.2;
      this.applyPlayerDamage(4, 'Wyczerpanie z głodu', {
        blood: false,
        playHurt: false,
        respawnToast: 'Zemdlałeś z głodu — ocknąłeś się przy bezpiecznym brzegu!',
      });
    } else if (this.hunger <= 15) {
      this.hungerWarnCooldown -= dt;
      if (this.hungerWarnCooldown <= 0) {
        this.hungerWarnCooldown = 28;
        this.pushToast('Głód osłabia Twoją siłę — zjedz chleb, mięso lub rybę!', 'warn');
      }
    }

    // Thirst simulation (accelerated in desert/savanna, reduced by Desert Cloak & upgrades)
    const cloakThirstMult = this.armorTier === 4 ? 0.55 : 1;
    const thirstMoveDrain =
      this.activeBoatId !== null || this.activeHorseId !== null
        ? 0.14
        : wantsSprint && isMoving
        ? 0.38
        : isMoving
        ? 0.19
        : 0.1;
    const thirstDrain =
      (thirstMoveDrain * biomeThirst + (this.isNearWarmth ? 0.04 : 0)) *
      cloakThirstMult *
      bonuses.thirstDrainMult;
    this.thirst = Math.max(0, this.thirst - thirstDrain * dt);
    if (this.thirst <= 0 && !this.isUnderwater && this.dehydrateDamageCooldown <= 0) {
      this.dehydrateDamageCooldown = 2.4;
      this.applyPlayerDamage(3, 'Odwodnienie', {
        blood: false,
        playHurt: false,
        respawnToast: 'Omdlałeś z pragnienia — ocknąłeś się przy słodkim brzegu!',
      });
    } else if (this.thirst <= 18) {
      this.thirstWarnCooldown -= dt;
      if (this.thirstWarnCooldown <= 0) {
        this.thirstWarnCooldown = 26;
        this.pushToast('Chce Ci się pić — napij się z jeziora, bukłaka lub jagód!', 'warn');
      }
    }
  }

  private updatePlayer(dt: number): void {
    this.damageFlash = Math.max(0, this.damageFlash - dt * 2.2);
    this.bloodSplatter = Math.max(0, this.bloodSplatter - dt * 0.42);
    if (this.damageLabelTimer > 0) {
      this.damageLabelTimer = Math.max(0, this.damageLabelTimer - dt);
      if (this.damageLabelTimer <= 0) this.lastDamageLabel = null;
    }
    this.burnDamageCooldown = Math.max(0, this.burnDamageCooldown - dt);
    this.coldDamageCooldown = Math.max(0, this.coldDamageCooldown - dt);
    this.drownDamageCooldown = Math.max(0, this.drownDamageCooldown - dt);
    this.starveDamageCooldown = Math.max(0, this.starveDamageCooldown - dt);
    this.dehydrateDamageCooldown = Math.max(0, this.dehydrateDamageCooldown - dt);
    this.oceanDangerSoundCd = Math.max(0, this.oceanDangerSoundCd - dt);
    if (this.cameraShakeTimer > 0) {
      this.cameraShakeTimer = Math.max(0, this.cameraShakeTimer - dt);
    }
    if (this.wellRestedTimer > 0) {
      this.wellRestedTimer = Math.max(0, this.wellRestedTimer - dt);
    }
    if (this.sharpenTimer > 0) {
      this.sharpenTimer = Math.max(0, this.sharpenTimer - dt);
    }
    if (this.dodgeCooldown > 0) this.dodgeCooldown = Math.max(0, this.dodgeCooldown - dt);
    if (this.dodgeIframes > 0) this.dodgeIframes = Math.max(0, this.dodgeIframes - dt);
    if (this.meleeComboTimer > 0) {
      this.meleeComboTimer = Math.max(0, this.meleeComboTimer - dt);
      if (this.meleeComboTimer <= 0) this.meleeCombo = 0;
    }

    // Track Island Discovery across all 8 archipelago islands
    const curIsland = getNearestIsland(this.playerPos.x, this.playerPos.z);
    if (
      curIsland.dist <= curIsland.island.radius + 10 &&
      !this.discoveredIslands.has(curIsland.island.id)
    ) {
      this.discoveredIslands.add(curIsland.island.id);
      this.achievements.stats.islandsDiscovered = Math.max(
        this.achievements.stats.islandsDiscovered,
        this.discoveredIslands.size
      );
      this.evaluateAchievements();
      this.grantXp(50);
      sound.playAchievement();
      this.pushToast(`Odkryto nową wyspę: ${curIsland.island.name}! (+50 XP)`, 'gold');
      this.emitSnapshot();
    }

    const bonuses = this.getUpgradeBonuses();
    const targetFov = this.isSpyglassZoom
      ? 24
      : this.isCrouching
      ? 65
      : this.isDoubleShiftSprinting && this.keys.has('KeyW')
      ? 76
      : 72;
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 14, dt);
      this.camera.updateProjectionMatrix();
    }

    const forward = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const right = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const wantsSprint =
      this.isDoubleShiftSprinting &&
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) &&
      forward > 0 &&
      this.hunger > 4 &&
      !this.sprintExhausted &&
      this.stamina > 1;

    const heldSlot = this.slots[this.selectedHotbar];
    const holdingTorch =
      !this.buildMode &&
      (heldSlot?.itemId === 'torch' || heldSlot?.itemId === 'resin_torch') &&
      !this.isUnderwater;
    if (holdingTorch) {
      const baseIntensity = heldSlot?.itemId === 'resin_torch' ? 19.5 : 13.5;
      this.handTorchLight.intensity =
        baseIntensity +
        Math.sin(this.elapsedSeconds * 10.5) * 0.9 +
        Math.cos(this.elapsedSeconds * 17.3) * 0.5;
    } else {
      this.handTorchLight.intensity = 0;
    }

    if (this.boatCannonCooldown > 0) {
      this.boatCannonCooldown = Math.max(0, this.boatCannonCooldown - dt);
    }

    // ---- Sailing Boat Mode ----
    if (this.activeBoatId !== null) {
      const bv = this.boats.get(this.activeBoatId);
      if (!bv) {
        this.activeBoatId = null;
        this.boatSeatIndex = 0;
        this.boatCamReady = false;
        this.localPlayerRig.group.visible = false;
        this.boatSpeedKnots = 0;
      } else {
        const boatTier: BoatTier = bv.data.tier ?? 1;
        const isDriver = this.boatSeatIndex === 0;
        let speedNow = 0;

        if (isDriver) {
          const steer = -right * (boatTier === 3 ? 1.35 : boatTier === 2 ? 1.55 : 1.65);
          bv.data.rotY += steer * dt;
          const fx = -Math.sin(bv.data.rotY);
          const fz = -Math.cos(bv.data.rotY);
          const tailwind = Math.max(0, fx * Math.cos(this.windAngle) + fz * Math.sin(this.windAngle));
          const windBonus = boatTier >= 2 ? 0.86 + tailwind * this.windStrength * 0.44 : 1;
          const baseBoatSpeed =
            (wantsSprint ? 13.8 : 9.8) * getBoatSpeedMult(boatTier) * bonuses.boatSpeedMult * windBonus;
          const thrust = forward * baseBoatSpeed;
          this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, fx * thrust, 3.6, dt);
          this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, fz * thrust, 3.6, dt);

          const nextX = bv.data.x + this.playerVel.x * dt;
          const nextZ = bv.data.z + this.playerVel.z * dt;
          const cosB = Math.cos(bv.data.rotY);
          const sinB = Math.sin(bv.data.rotY);
          const hullHalfW = boatTier === 3 ? 5.9 : boatTier === 2 ? 4.3 : 3.0;
          const hullBowZ = boatTier === 3 ? 12.6 : boatTier === 2 ? 9.1 : 6.2;
          const isHullClear = (bx: number, bz: number): boolean => {
            if (Math.abs(bx) > WORLD_HALF_EXTENT + 20 || Math.abs(bz) > WORLD_HALF_EXTENT + 20) {
              return false;
            }
            if (this.getGroundHeight(bx, bz) >= WATER_LEVEL - 0.16) return false;
            if (this.getGroundHeight(bx - sinB * hullBowZ, bz - cosB * hullBowZ) >= WATER_LEVEL - 0.16) return false;
            if (this.getGroundHeight(bx + cosB * hullHalfW, bz - sinB * hullHalfW) >= WATER_LEVEL - 0.16) return false;
            if (this.getGroundHeight(bx - cosB * hullHalfW, bz + sinB * hullHalfW) >= WATER_LEVEL - 0.16) return false;
            return true;
          };

          if (isHullClear(nextX, nextZ)) {
            bv.data.x = nextX;
            bv.data.z = nextZ;
          } else if (isHullClear(nextX, bv.data.z)) {
            bv.data.x = nextX;
            this.playerVel.z *= -0.15;
          } else if (isHullClear(bv.data.x, nextZ)) {
            bv.data.z = nextZ;
            this.playerVel.x *= -0.15;
          } else {
            this.playerVel.x *= -0.25;
            this.playerVel.z *= -0.25;
          }
          speedNow = Math.hypot(this.playerVel.x, this.playerVel.z);
        } else {
          speedNow = Math.hypot(bv.data.x - this.playerPos.x, bv.data.z - this.playerPos.z) / Math.max(0.01, dt);
          speedNow = Math.min(20, speedNow);
        }

        const waveY = getWaterSurfaceY(bv.data.x, bv.data.z, this.elapsedSeconds, 1 + this.waterUniforms.uStorm.value);
        bv.group.position.set(bv.data.x, waveY, bv.data.z);
        bv.group.rotation.y = bv.data.rotY;

        this.boatSpeedKnots = speedNow * 1.15;
        const rowPhase = this.elapsedSeconds * (speedNow > 0.6 ? 7.5 : 1.5);
        bv.oarLeft.rotation.y = Math.sin(rowPhase) * (speedNow > 0.6 ? 0.42 : 0.06);
        bv.oarRight.rotation.y = -Math.sin(rowPhase) * (speedNow > 0.6 ? 0.42 : 0.06);
        bv.hullGroup.rotation.z =
          Math.sin(this.elapsedSeconds * 2.1 + bv.data.x) * 0.025 + (isDriver ? right * 0.04 : 0);
        bv.deckBuildsGroup.rotation.z = bv.hullGroup.rotation.z;

        const seatPos = this.getBoatSeatWorldPos(bv, this.boatSeatIndex, _v1);
        this.playerPos.copy(seatPos);
        this.isUnderwater = false;
        this.oxygen = 100;
        this.oceanDrownTimer = 0;

        this.boatAimSide = bv.cannonNodes.length > 0 ? this.computeBoatAimSide(bv) : null;
        this.updateSurvivalVitals(dt, speedNow > 0.8 && isDriver, wantsSprint && isDriver, false, holdingTorch);
        this.sendMultiplayerMoveSync(dt);

        if (this.isMultiplayer && isDriver) {
          this.boatNetSyncTimer += dt;
          if (this.boatNetSyncTimer >= 0.09) {
            this.boatNetSyncTimer = 0;
            this.sendNet({ type: 'world:upsert_boat', boat: bv.data });
          }
        }

        const shakeX =
          this.cameraShakeTimer > 0 ? (Math.random() - 0.5) * this.cameraShakeIntensity * 2 : 0;
        const shakeY =
          this.cameraShakeTimer > 0 ? (Math.random() - 0.5) * this.cameraShakeIntensity * 2 : 0;

        if (this.boatThirdPerson) {
          this.handRoot.visible = false;
          this.localPlayerRig.group.visible = true;
          this.localPlayerRig.group.position.copy(seatPos);
          this.localPlayerRig.group.rotation.y = bv.data.rotY;
          updateLocalPlayerRig(this.localPlayerRig, {
            armorTier: this.armorTier,
            team: this.localTeam,
            isSteering: isDriver,
            speed: speedNow,
            rudderSteer: isDriver ? right : 0,
            dt,
          });

          const camDist = boatTier === 3 ? 46.0 : boatTier === 2 ? 34.0 : 23.5;
          const focusHeight = boatTier === 3 ? 8.8 : boatTier === 2 ? 6.6 : 4.6;
          const cosP = Math.cos(this.pitch);
          const camDirX = -Math.sin(this.yaw) * cosP;
          const camDirY = Math.sin(this.pitch);
          const camDirZ = -Math.cos(this.yaw) * cosP;

          const desiredCamX = bv.data.x - camDirX * camDist;
          const desiredCamZ = bv.data.z - camDirZ * camDist;
          const desiredWaterY = getWaterSurfaceY(desiredCamX, desiredCamZ, this.elapsedSeconds);
          const desiredCamY = Math.max(desiredWaterY + 0.9, waveY + focusHeight - camDirY * camDist);

          if (!this.boatCamReady) {
            this.boatCamPos.set(desiredCamX, desiredCamY, desiredCamZ);
            this.boatCamReady = true;
          } else {
            this.boatCamPos.x = THREE.MathUtils.damp(this.boatCamPos.x, desiredCamX, 12, dt);
            this.boatCamPos.y = THREE.MathUtils.damp(this.boatCamPos.y, desiredCamY, 12, dt);
            this.boatCamPos.z = THREE.MathUtils.damp(this.boatCamPos.z, desiredCamZ, 12, dt);
          }

          this.camera.position.copy(this.boatCamPos);
          this.camera.rotation.set(this.pitch + shakeX, this.yaw + shakeY, 0, 'YXZ');
        } else {
          this.localPlayerRig.group.visible = false;
          this.handRoot.visible = true;
          const camY = seatPos.y + PLAYER_EYE_HEIGHT - 0.35;
          this.camera.position.set(seatPos.x, camY, seatPos.z);
          this.camera.rotation.set(this.pitch + shakeX, this.yaw + shakeY, 0, 'YXZ');

          let swingAngle = 0;
          let swingZ = 0;
          if (this.swingTimer > 0) {
            this.swingTimer = Math.max(0, this.swingTimer - dt);
            const t = 1 - this.swingTimer / 0.24;
            const arc = Math.sin(t * Math.PI);
            swingAngle = -arc * 1.15;
            swingZ = -arc * 0.18;
          }
          this.handRoot.position.set(0.46, -0.34, -0.68 + swingZ);
          this.handRoot.rotation.set(swingAngle, 0.18, swingAngle * 0.25);
        }

        if (this.harvestCooldown > 0) this.harvestCooldown -= dt;
        if (this.mouseDownLeft && !this.buildMode && !this.editingPieceId && this.pointerLocked) {
          this.performPrimaryAction(false);
        }
        return;
      }
    } else if (this.localPlayerRig.group.visible) {
      this.localPlayerRig.group.visible = false;
    }

    // ---- Horseback Riding Mode ----
    if (this.activeHorseId !== null) {
      const hv = this.horses.get(this.activeHorseId);
      if (!hv) {
        this.activeHorseId = null;
        this.horseSpeed = 0;
      } else {
        const sinY = Math.sin(this.yaw);
        const cosY = Math.cos(this.yaw);
        let moveX = -sinY * forward + cosY * right;
        let moveZ = -cosY * forward - sinY * right;
        const len = Math.hypot(moveX, moveZ);
        if (len > 0) {
          moveX /= len;
          moveZ /= len;
        }
        const targetSpeed =
          len > 0
            ? (wantsSprint ? 15.6 : 9.4) * bonuses.horseSpeedMult * (1 - this.frostSeverity * 0.14)
            : 0;
        this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, moveX * targetSpeed, 7.5, dt);
        this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, moveZ * targetSpeed, 7.5, dt);

        if (this.keys.has('Space') && this.onGround) {
          this.playerVel.y = 8.4;
          this.onGround = false;
          this.stamina = Math.max(0, this.stamina - 6 * bonuses.staminaCostMult);
        }
        this.playerVel.y -= GRAVITY * dt;

        const prevX = hv.data.x;
        const prevZ = hv.data.z;
        const candX = THREE.MathUtils.clamp(
          prevX + this.playerVel.x * dt,
          -WORLD_HALF_EXTENT + 2,
          WORLD_HALF_EXTENT - 2
        );
        const gx = this.getGroundHeight(candX, prevZ);
        if (gx >= WATER_LEVEL - 0.25 && gx - this.playerPos.y <= 1.25) {
          hv.data.x = candX;
        } else {
          this.playerVel.x = 0;
        }

        const candZ = THREE.MathUtils.clamp(
          prevZ + this.playerVel.z * dt,
          -WORLD_HALF_EXTENT + 2,
          WORLD_HALF_EXTENT - 2
        );
        const gz = this.getGroundHeight(hv.data.x, candZ);
        if (gz >= WATER_LEVEL - 0.25 && gz - this.playerPos.y <= 1.25) {
          hv.data.z = candZ;
        } else {
          this.playerVel.z = 0;
        }

        const horsePos = _v3.set(hv.data.x, this.playerPos.y, hv.data.z);
        resolveWallCollisions(this.builds.values(), horsePos, 0.72, 1.8);
        hv.data.x = horsePos.x;
        hv.data.z = horsePos.z;

        const supportY = Math.max(
          this.getGroundHeight(hv.data.x, hv.data.z),
          sampleBuildSupportHeight(this.builds.values(), hv.data.x, hv.data.z, this.playerPos.y)
        );
        let horseY = this.playerPos.y + this.playerVel.y * dt;
        if (horseY <= supportY) {
          horseY = supportY;
          this.playerVel.y = 0;
          this.onGround = true;
        } else {
          this.onGround = false;
        }
        this.playerPos.set(hv.data.x, horseY, hv.data.z);

        const hSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
        this.horseSpeed = hSpeed;
        if (hSpeed > 0.6) {
          const targetRot = Math.atan2(this.playerVel.x, this.playerVel.z);
          let diff = targetRot - hv.data.rotY;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          hv.data.rotY += diff * Math.min(1, dt * 8.5);

          hv.walkPhase += dt * hSpeed * 1.45;
          for (let i = 0; i < hv.legPivots.length; i++) {
            const sign = i % 2 === 0 ? 1 : -1;
            hv.legPivots[i].rotation.x = Math.sin(hv.walkPhase) * 0.62 * sign;
          }
          hv.headPivot.rotation.x = Math.sin(hv.walkPhase * 2) * 0.08;
          hv.tailPivot.rotation.x = 0.34 + Math.sin(hv.walkPhase * 2) * 0.16;
        } else {
          for (const lp of hv.legPivots) lp.rotation.x *= 0.82;
          hv.headPivot.rotation.x = Math.sin(this.elapsedSeconds * 1.6) * 0.04;
          hv.tailPivot.rotation.x = 0.16 + Math.sin(this.elapsedSeconds * 2.4) * 0.05;
        }

        hv.group.position.set(hv.data.x, horseY, hv.data.z);
        hv.group.rotation.y = hv.data.rotY;

        this.isUnderwater = false;
        this.oxygen = 100;
        this.oceanDrownTimer = 0;

        this.updateSurvivalVitals(dt, len > 0, wantsSprint, false, holdingTorch);
        this.sendMultiplayerMoveSync(dt);

        if (this.isMultiplayer) {
          this.horseNetSyncTimer += dt;
          if (this.horseNetSyncTimer >= 0.12) {
            this.horseNetSyncTimer = 0;
            this.sendNet({ type: 'world:upsert_horse', horse: hv.data });
          }
        }

        const gallopBob = this.onGround && hSpeed > 0.8 ? Math.abs(Math.sin(hv.walkPhase)) * 0.085 : 0;
        const shakeX =
          this.cameraShakeTimer > 0 ? (Math.random() - 0.5) * this.cameraShakeIntensity * 2 : 0;
        const shakeY =
          this.cameraShakeTimer > 0 ? (Math.random() - 0.5) * this.cameraShakeIntensity * 2 : 0;
        const camY = horseY + 1.28 + PLAYER_EYE_HEIGHT + gallopBob;
        this.camera.position.set(hv.data.x, camY, hv.data.z);
        this.camera.rotation.set(this.pitch + shakeX, this.yaw + shakeY, 0, 'YXZ');

        let swingAngle = 0;
        let swingZ = 0;
        if (this.swingTimer > 0) {
          this.swingTimer = Math.max(0, this.swingTimer - dt);
          const t = 1 - this.swingTimer / 0.24;
          const arc = Math.sin(t * Math.PI);
          swingAngle = -arc * 1.15;
          swingZ = -arc * 0.18;
        }
        this.handRoot.position.set(0.46, -0.34, -0.68 + swingZ);
        this.handRoot.rotation.set(swingAngle, 0.18, swingAngle * 0.25);

        if (this.harvestCooldown > 0) this.harvestCooldown -= dt;
        if (this.mouseDownLeft && !this.buildMode && !this.editingPieceId && this.pointerLocked) {
          this.performPrimaryAction(false);
        }
        return;
      }
    }

    // ---- On-Foot / Swimming Mode ----
    const waterSurfaceY = getWaterSurfaceY(
      this.playerPos.x,
      this.playerPos.z,
      this.elapsedSeconds
    );
    const inWater = this.playerPos.y < waterSurfaceY - 0.55;
    if (inWater && !this.wasInWater) {
      sound.playSplash(false);
      this.spawnParticles(
        new THREE.Vector3(this.playerPos.x, waterSurfaceY + 0.05, this.playerPos.z),
        '#d9f2fa',
        8
      );
    }
    this.wasInWater = inWater;

    const isLimping = !this.isCreative && (this.woundLevel >= 22 || this.bleedSeverity >= 15);
    const limpSpeedMult = isLimping
      ? Math.max(0.64, 1 - (this.woundLevel * 0.24 + this.bleedSeverity * 0.18) / 100)
      : 1;
    const frostSpeedMult = this.isCreative ? 1 : 1 - this.frostSeverity * 0.28;
    const coldMult = !this.isCreative && this.isCold ? 0.78 : 1;
    const stormSpeedMult = this.weather === 'storm' ? 1.12 : 1;
    const isNightNow = Math.sin((this.timeOfDay - 0.25) * Math.PI * 2) < -0.06;
    const nightSpeedMult = isNightNow ? this.getUpgradeBonuses().nightSpeedMult : 1;
    const baseSpeed = wantsSprint
      ? SPRINT_SPEED
      : this.isCrouching
      ? WALK_SPEED * 0.52
      : WALK_SPEED;
    let speed = (inWater
      ? (wantsSprint ? 7.2 : 4.8) * frostSpeedMult * limpSpeedMult
      : (!this.isCreative && this.hunger <= 0 ? WALK_SPEED * 0.72 : baseSpeed) *
        coldMult *
        frostSpeedMult *
        limpSpeedMult) *
      stormSpeedMult *
      nightSpeedMult;
    if (this.isFlying) {
      speed = wantsSprint ? 26.0 : 14.0;
    } else if (this.isGliding) {
      speed = Math.max(speed, wantsSprint ? 15.2 : 11.4);
    }

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    let moveX = -sinY * forward + cosY * right;
    let moveZ = -cosY * forward - sinY * right;
    const len = Math.hypot(moveX, moveZ);
    if (len > 0) {
      moveX /= len;
      moveZ /= len;
    }

    const damping = this.isFlying ? 10 : this.isGliding ? 3.5 : inWater ? 6.2 : this.onGround ? 14 : 5;
    if (this.dodgeTimer > 0 && !inWater && !this.isFlying && !this.isGliding) {
      this.dodgeTimer = Math.max(0, this.dodgeTimer - dt);
      this.playerVel.x = this.dodgeDirX * 16.5;
      this.playerVel.z = this.dodgeDirZ * 16.5;
    } else {
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, moveX * speed, damping, dt);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, moveZ * speed, damping, dt);
    }

    let onLadder = false;
    if (!this.isFlying && !this.isGliding && !inWater) {
      for (const b of this.builds.values()) {
        if (b.data.type !== 'ladder') continue;
        const baseY = getPieceBaseY(b.data);
        if (this.playerPos.y < baseY - 0.35 || this.playerPos.y > baseY + CELL_H + 0.35) continue;
        const alongX = b.data.rotation === 0;
        const lx = b.data.gx * CELL_W + (alongX ? CELL_W / 2 : 0);
        const lz = b.data.gz * CELL_W + (alongX ? 0 : CELL_W / 2);
        if (Math.hypot(this.playerPos.x - lx, this.playerPos.z - lz) <= 1.15) {
          onLadder = true;
          break;
        }
      }
    }

    if (this.isFlying) {
      this.isGliding = false;
      const up = this.keys.has('Space') ? 1 : 0;
      const down = this.keys.has('ControlLeft') || this.keys.has('ControlRight') ? 1 : 0;
      const flyVy = (up - down) * (wantsSprint ? 16.5 : 11.5);
      this.playerVel.y = THREE.MathUtils.damp(this.playerVel.y, flyVy, 9, dt);
    } else if (onLadder) {
      const wantsUp = this.keys.has('Space') || this.keys.has('KeyW');
      const wantsDown = this.keys.has('KeyS') || this.keys.has('ControlLeft');
      const climbVy = wantsUp ? 5.6 : wantsDown ? -3.4 : 0;
      this.playerVel.y = THREE.MathUtils.damp(this.playerVel.y, climbVy, 12, dt);
      this.onGround = true;
    } else if (inWater) {
      if (this.isGliding) this.isGliding = false;
      const wantsUp = this.keys.has('Space');
      const wantsDive =
        this.keys.has('ControlLeft') || this.keys.has('ControlRight');
      const surfaceDepth = waterSurfaceY - (this.playerPos.y + PLAYER_EYE_HEIGHT);

      let targetVy = 0;
      if (wantsUp) {
        targetVy = surfaceDepth < 0.25 ? 6.4 : 4.5;
      } else if (wantsDive) {
        targetVy = -4.2;
      } else if (forward !== 0) {
        targetVy = Math.sin(this.pitch) * forward * speed * 0.8;
        if (surfaceDepth < 0.05 && targetVy > 0) targetVy = 0;
      } else {
        targetVy = surfaceDepth > 0.12 ? 0.55 : -0.35;
      }
      this.playerVel.y = THREE.MathUtils.damp(this.playerVel.y, targetVy, 6.5, dt);
    } else if (this.isGliding) {
      // Thermal updrafts over lit campfires or volcanic island crater
      let nearThermal = Math.hypot(this.playerPos.x - ISLANDS[3].cx, this.playerPos.z - ISLANDS[3].cz) < 42;
      if (!nearThermal) {
        for (const cf of this.campfires.values()) {
          if (cf.data.lit && Math.hypot(cf.data.x - this.playerPos.x, cf.data.z - this.playerPos.z) < 5.5) {
            nearThermal = true;
            break;
          }
        }
      }
      if (nearThermal) {
        this.playerVel.y = THREE.MathUtils.damp(this.playerVel.y, 4.4, 3.2, dt);
      } else {
        this.playerVel.y = Math.max(-2.35 * bonuses.glideSinkMult, this.playerVel.y - 4.8 * dt);
      }
    } else {
      if (this.keys.has('Space') && this.onGround) {
        this.playerVel.y = JUMP_SPEED * limpSpeedMult;
        this.onGround = false;
        this.stamina = Math.max(0, this.stamina - 9 * bonuses.staminaCostMult);
      }
      this.playerVel.y -= GRAVITY * dt;
    }

    const prevX = this.playerPos.x;
    const prevZ = this.playerPos.z;
    const prevGround = this.getGroundHeight(prevX, prevZ);

    const candX = prevX + this.playerVel.x * dt;
    const dxStep = Math.abs(candX - prevX);
    if (dxStep > 0.0005) {
      const gx = this.getGroundHeight(candX, prevZ);
      if (gx - this.playerPos.y > 0.72 && (gx - prevGround) / dxStep > 1.35) {
        this.playerVel.x = 0;
      } else {
        this.playerPos.x = candX;
      }
    }

    const curGround = this.getGroundHeight(this.playerPos.x, prevZ);
    const candZ = prevZ + this.playerVel.z * dt;
    const dzStep = Math.abs(candZ - prevZ);
    if (dzStep > 0.0005) {
      const gz = this.getGroundHeight(this.playerPos.x, candZ);
      if (gz - this.playerPos.y > 0.72 && (gz - curGround) / dzStep > 1.35) {
        this.playerVel.z = 0;
      } else {
        this.playerPos.z = candZ;
      }
    }

    this.playerPos.y += this.playerVel.y * dt;

    if (inWater && !this.keys.has('Space') && this.playerPos.y > waterSurfaceY - 0.55) {
      this.playerPos.y = Math.min(this.playerPos.y, waterSurfaceY - 0.55);
    }

    this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x, -WORLD_HALF_EXTENT, WORLD_HALF_EXTENT);
    this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -WORLD_HALF_EXTENT, WORLD_HALF_EXTENT);

    for (const t of this.trees) {
      if (t.state === 'removed') continue;
      const r = (t.state === 'full' ? 0.56 : 0.48) * t.scale + PLAYER_RADIUS;
      const dx = this.playerPos.x - t.x;
      const dz = this.playerPos.z - t.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (r - d) / d;
        this.playerPos.x += dx * push;
        this.playerPos.z += dz * push;
      }
    }

    for (const o of this.ores) {
      if (o.remaining <= 0) continue;
      if (Math.abs(o.y - this.playerPos.y) > 2.2) continue;
      const r = o.baseScale * 0.62 + PLAYER_RADIUS;
      const dx = this.playerPos.x - o.x;
      const dz = this.playerPos.z - o.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (r - d) / d;
        this.playerPos.x += dx * push;
        this.playerPos.z += dz * push;
      }
    }
    for (const st of this.stations.values()) {
      if (Math.abs(st.data.y - this.playerPos.y) > 2.1) continue;
      const r = 0.72 + PLAYER_RADIUS;
      const dx = this.playerPos.x - st.data.x;
      const dz = this.playerPos.z - st.data.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (r - d) / d;
        this.playerPos.x += dx * push;
        this.playerPos.z += dz * push;
      }
    }
    for (const ch of this.chests.values()) {
      if (Math.abs(ch.data.y - this.playerPos.y) > 2.0) continue;
      const r = 0.58 + PLAYER_RADIUS;
      const dx = this.playerPos.x - ch.data.x;
      const dz = this.playerPos.z - ch.data.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (r - d) / d;
        this.playerPos.x += dx * push;
        this.playerPos.z += dz * push;
      }
    }
    for (const sp of this.survivalProps.values()) {
      if (sp.data.type === 'spike_trap' || sp.data.type === 'fish_trap') continue;
      if (Math.abs(sp.data.y - this.playerPos.y) > 2.0) continue;
      const r = 0.52 + PLAYER_RADIUS;
      const dx = this.playerPos.x - sp.data.x;
      const dz = this.playerPos.z - sp.data.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (r - d) / d;
        this.playerPos.x += dx * push;
        this.playerPos.z += dz * push;
      }
    }
    for (const bv of this.boats.values()) {
      if (bv.data.id === this.activeBoatId) continue;
      if (Math.abs(bv.group.position.y - this.playerPos.y) > 2.1) continue;
      const r = 1.15 + PLAYER_RADIUS;
      const dx = this.playerPos.x - bv.data.x;
      const dz = this.playerPos.z - bv.data.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = (r - d) / d;
        this.playerPos.x += dx * push;
        this.playerPos.z += dz * push;
      }
    }

    resolveWallCollisions(this.builds.values(), this.playerPos, PLAYER_RADIUS, PLAYER_EYE_HEIGHT);
    this.playerVel.y = resolveCeilingCollisions(
      this.builds.values(),
      this.playerPos,
      this.playerVel.y,
      PLAYER_EYE_HEIGHT
    );

    const groundY = this.getGroundHeight(this.playerPos.x, this.playerPos.z);
    const buildY = sampleBuildSupportHeight(
      this.builds.values(),
      this.playerPos.x,
      this.playerPos.z,
      this.playerPos.y
    );
    // Solid boat hull pushback so player cannot clip sideways through hulls when swimming/walking near ships
    if (this.activeBoatId === null) {
      for (const bv of this.boats.values()) {
        const m = getBoatDeckMetrics(bv.data.tier ?? 1);
        const waveY = getWaterSurfaceY(bv.data.x, bv.data.z, this.elapsedSeconds, 1 + this.waterUniforms.uStorm.value);
        const deckTop = waveY + m.deckY;
        if (this.playerPos.y >= deckTop - 0.55) continue;
        const dx = this.playerPos.x - bv.data.x;
        const dz = this.playerPos.z - bv.data.z;
        const cosR = Math.cos(bv.data.rotY);
        const sinR = Math.sin(bv.data.rotY);
        const lx = dx * cosR - dz * sinR;
        const lz = dx * sinR + dz * cosR;
        const hW = m.halfWidth + PLAYER_RADIUS + 0.12;
        const minZ = m.minZ - PLAYER_RADIUS - 0.12;
        const maxZ = m.maxZ + PLAYER_RADIUS + 0.12;
        if (Math.abs(lx) < hW && lz > minZ && lz < maxZ) {
          const penX = hW - Math.abs(lx);
          const penZMin = lz - minZ;
          const penZMax = maxZ - lz;
          let pushLx = 0;
          let pushLz = 0;
          if (penX <= penZMin && penX <= penZMax) {
            pushLx = lx >= 0 ? penX : -penX;
          } else if (penZMin <= penZMax) {
            pushLz = -penZMin;
          } else {
            pushLz = penZMax;
          }
          // Inverse back to world (M_y(+rotY))
          this.playerPos.x += pushLx * cosR + pushLz * sinR;
          this.playerPos.z += -pushLx * sinR + pushLz * cosR;
        }
      }
    }

    const deckHit = this.getBoatDeckAt(this.playerPos.x, this.playerPos.z);
    const boatDeckY = deckHit ? deckHit.y : -999;
    // Floating Sky Island solid top deck (player MUST build up with stairs/ramps/floors to reach y=62!)
    const distSkyIsl = Math.hypot(
      this.playerPos.x - FLOATING_ISLAND.x,
      this.playerPos.z - FLOATING_ISLAND.z
    );
    const skyIslandY =
      distSkyIsl <= FLOATING_ISLAND.radius && this.playerPos.y >= FLOATING_ISLAND.y - 2.2
        ? FLOATING_ISLAND.y
        : -999;
    const supportY = Math.max(groundY, buildY, boatDeckY, skyIslandY);
    const fallImpactSpeed = !this.onGround && !inWater && this.playerVel.y < 0 ? -this.playerVel.y : 0;

    if (this.playerPos.y <= supportY) {
      this.playerPos.y = supportY;
      this.playerVel.y = 0;
      this.onGround = true;
      if (this.isGliding) {
        this.isGliding = false;
      }

      if (!this.isCreative && !inWater && supportY >= WATER_LEVEL - 0.15 && fallImpactSpeed > 13.8) {
        const fallDmg = Math.min(68, Math.round((fallImpactSpeed - 13.8) * 4.4));
        if (fallDmg >= 3) {
          sound.playFallImpact();
          this.applyPlayerDamage(fallDmg, 'Upadek z wysokości', {
            blood: true,
            woundInflict: Math.round(fallDmg * 0.85),
            bleedInflict: Math.round(fallDmg * 0.65),
            playHurt: false,
            respawnToast: 'Rozbiłeś się po upadku — ocknąłeś się przy bezpiecznym brzegu!',
          });
          this.pushToast(`Upadek z wysokości! -${fallDmg} HP`, 'warn');
        }
      }
    } else if (!this.isFlying && this.onGround && this.playerPos.y - supportY < 0.35 && this.playerVel.y <= 0) {
      this.playerPos.y = supportY;
      this.playerVel.y = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    this.gliderCanopyGroup.visible =
      this.isGliding && this.activeBoatId === null && this.activeHorseId === null;
    if (this.gliderCanopyGroup.visible) {
      this.gliderCanopyGroup.rotation.z = THREE.MathUtils.damp(
        this.gliderCanopyGroup.rotation.z,
        -right * 0.14,
        8,
        dt
      );
      this.gliderCanopyGroup.rotation.x = THREE.MathUtils.damp(
        this.gliderCanopyGroup.rotation.x,
        forward * 0.08,
        8,
        dt
      );
    }

    // 2-Second Deep Ocean Drowning Without a Boat (bypassed in Creative or while flying/gliding)
    const inDeepOcean =
      !this.isCreative &&
      !this.isFlying &&
      !this.isGliding &&
      inWater &&
      !isLakeWaterAt(this.playerPos.x, this.playerPos.z) &&
      waterSurfaceY - groundY > 0.75 &&
      buildY < WATER_LEVEL &&
      boatDeckY < WATER_LEVEL;
    if (inDeepOcean) {
      const prevOceanTimer = this.oceanDrownTimer;
      this.oceanDrownTimer = Math.min(2.0, this.oceanDrownTimer + dt);
      if (prevOceanTimer < 0.12 && this.oceanDrownTimer >= 0.12) {
        this.pushToast('Otwarty ocean! Bez łodzi utoniesz po 2 sekundach!', 'warn');
      }
      if (this.oceanDangerSoundCd <= 0) {
        this.oceanDangerSoundCd = 0.65;
        sound.playOceanDanger();
      }
      if (this.oceanDrownTimer >= 2.0) {
        this.oceanDrownTimer = 0;
        this.applyPlayerDamage(120, 'Utonięcie na otwartym oceanie', {
          blood: false,
          respawnToast: 'Utonąłeś na głębokim oceanie bez łodzi — fala wyrzuciła Cię na brzeg!',
        });
        return;
      }
    } else if (this.oceanDrownTimer > 0) {
      this.oceanDrownTimer = Math.max(0, this.oceanDrownTimer - dt * 2.5);
    }

    this.updateSurvivalVitals(dt, len > 0, wantsSprint, inWater, holdingTorch);
    this.sendMultiplayerMoveSync(dt);

    // Camera sync, limp sway & shiver/wound camera shake
    const hSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if ((this.onGround || inWater) && hSpeed > 0.5) {
      this.walkBobPhase += dt * (inWater ? 5.2 : wantsSprint ? 11.5 : 8.2);
      if (isLimping && this.onGround) {
        this.limpPhase += dt * 7.2;
      }
    }
    const limpDip =
      isLimping && this.onGround && hSpeed > 0.4 ? -Math.max(0, Math.sin(this.limpPhase)) * 0.075 : 0;
    const limpRoll =
      isLimping && this.onGround && hSpeed > 0.4 ? Math.sin(this.limpPhase) * 0.045 : 0;
    const bobY = this.onGround
      ? Math.sin(this.walkBobPhase) * Math.min(hSpeed / 10, 1) * 0.045 + limpDip
      : inWater
      ? Math.sin(this.elapsedSeconds * 2.6) * 0.04
      : 0;
    const shakeX =
      this.cameraShakeTimer > 0 ? (Math.random() - 0.5) * this.cameraShakeIntensity * 2 : 0;
    const shakeY =
      this.cameraShakeTimer > 0 ? (Math.random() - 0.5) * this.cameraShakeIntensity * 2 : 0;

    const stormRoll =
      this.stormDistortion > 0.04
        ? (Math.sin(this.elapsedSeconds * 5.3) * 0.048 + Math.sin(this.elapsedSeconds * 11.7) * 0.024) *
          this.stormDistortion
        : 0;
    const stormJitterX =
      this.stormDistortion > 0.04 ? (Math.random() - 0.5) * 0.028 * this.stormDistortion : 0;
    const stormJitterY =
      this.stormDistortion > 0.04 ? (Math.random() - 0.5) * 0.028 * this.stormDistortion : 0;
    this.crouchCamOffset = THREE.MathUtils.damp(
      this.crouchCamOffset,
      this.isCrouching ? -0.68 : 0,
      14,
      dt
    );
    const camY = this.playerPos.y + PLAYER_EYE_HEIGHT + this.crouchCamOffset + bobY * (this.isCrouching ? 0.35 : 1);
    this.camera.position.set(this.playerPos.x, camY, this.playerPos.z);
    this.camera.rotation.set(
      this.pitch + shakeX + stormJitterX,
      this.yaw + shakeY + stormJitterY,
      limpRoll + stormRoll,
      'YXZ'
    );

    // Underwater breath & bubble particles (oxygen bar is shown ONLY while submerged)
    const nowSubmerged = camY < waterSurfaceY - 0.04;
    if (nowSubmerged !== this.isUnderwater) {
      this.isUnderwater = nowSubmerged;
      this.emitSnapshot();
    }
    if (this.isUnderwater) {
      this.oxygen = Math.max(0, this.oxygen - 5.6 * bonuses.oxygenDrainMult * dt);
      this.bubbleTimer -= dt;
      if (this.bubbleTimer <= 0) {
        this.bubbleTimer = 0.45 + Math.random() * 0.4;
        const fx = -Math.sin(this.yaw) * 0.7;
        const fz = -Math.cos(this.yaw) * 0.7;
        this.spawnParticles(
          new THREE.Vector3(this.playerPos.x + fx, camY - 0.12, this.playerPos.z + fz),
          '#d8f6ff',
          2
        );
      }
      if (this.oxygen <= 0) {
        this.oxygenWarnCooldown -= dt;
        if (this.oxygenWarnCooldown <= 0) {
          this.oxygenWarnCooldown = 2.4;
          this.pushToast('Brak powietrza! Wypłyń na powierzchnię [Spacja]', 'warn');
        }
        if (this.drownDamageCooldown <= 0) {
          this.drownDamageCooldown = 1.0;
          this.applyPlayerDamage(8, 'Brak powietrza', {
            blood: false,
            respawnToast: 'Fala wyrzuciła Cię bezpiecznie na brzeg!',
          });
        }
      }
    } else if (this.oxygen < 100) {
      this.oxygen = Math.min(100, this.oxygen + 28 * dt);
    }

    // Held viewmodel swing, recoil & sway
    const heldDefVm = this.slots[this.selectedHotbar]
      ? ITEMS[this.slots[this.selectedHotbar]!.itemId]
      : undefined;
    const heldKindVm = heldDefVm?.weaponKind;
    const isRangedVm =
      heldDefVm?.id === 'bow' ||
      heldDefVm?.id === 'pirate_pistol' ||
      heldKindVm === 'bow' ||
      heldKindVm === 'crossbow' ||
      heldKindVm === 'pistol' ||
      heldKindVm === 'war_machine';
    const isShieldVm = heldKindVm === 'shield';

    let swingAngle = 0;
    let swingZ = 0;
    if (this.swingTimer > 0) {
      this.swingTimer = Math.max(0, this.swingTimer - dt);
      const t = 1 - this.swingTimer / 0.24;
      const arc = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
      if (isRangedVm) {
        swingAngle = arc * 0.24;
        swingZ = arc * 0.14;
      } else {
        swingAngle = -arc * 1.15;
        swingZ = -arc * 0.18;
      }
    }
    if (this.isBlocking) {
      if (isShieldVm) {
        this.handRoot.position.set(0.08, -0.14, -0.5);
        this.handRoot.rotation.set(0.02, 0.36, -0.04);
      } else {
        this.handRoot.position.set(0.14, -0.18, -0.58);
        this.handRoot.rotation.set(0.15, 0.85, 0.92);
      }
    } else if (this.isSpyglassZoom) {
      this.handRoot.position.set(0.06, -0.08, -0.46);
      this.handRoot.rotation.set(0, 0, 0);
    } else {
      const bobX = Math.cos(this.walkBobPhase * 0.5) * 0.015 * Math.min(hSpeed / 6, 1);
      const bobY = Math.abs(Math.sin(this.walkBobPhase)) * -0.02 * Math.min(hSpeed / 6, 1);
      if (isShieldVm) {
        this.handRoot.position.set(0.42 + bobX, -0.28 + bobY, -0.62 + swingZ);
        this.handRoot.rotation.set(swingAngle * 0.35, 0.18, swingAngle * 0.15);
      } else if (heldKindVm === 'pistol' || heldKindVm === 'war_machine' || heldDefVm?.id === 'pirate_pistol') {
        this.handRoot.position.set(0.36 + bobX, -0.26 + bobY, -0.58 + swingZ);
        this.handRoot.rotation.set(swingAngle, 0.06, 0);
      } else if (heldKindVm === 'crossbow') {
        this.handRoot.position.set(0.34 + bobX, -0.24 + bobY, -0.56 + swingZ);
        this.handRoot.rotation.set(swingAngle, 0.08, 0);
      } else if (heldKindVm === 'bow') {
        this.handRoot.position.set(0.38 + bobX, -0.26 + bobY, -0.56 + swingZ);
        this.handRoot.rotation.set(swingAngle * 0.6, 0.06, 0);
      } else {
        this.handRoot.position.set(0.46 + bobX, -0.34 + bobY, -0.68 + swingZ);
        this.handRoot.rotation.set(swingAngle, 0.18, swingAngle * 0.25);
      }
    }
    animateHeldWeapon(this.handRoot, this.elapsedSeconds);

    // Continuous hold-LPM harvesting
    if (this.harvestCooldown > 0) this.harvestCooldown -= dt;
    if (this.mouseDownLeft && !this.buildMode && !this.editingPieceId && this.pointerLocked) {
      this.performPrimaryAction(false);
    }
  }

  // ==================== TITAN BOSSES (KRAKEN, MONSTRUM, JAPANESE DRAGON) ====================

  private spawnTitans(): void {
    if (!this.kraken) {
      this.kraken = createKraken();
      this.scene.add(this.kraken.root);
    }
    if (!this.monstrum) {
      const gy = Math.max(WATER_LEVEL + 0.5, this.getGroundHeight(MONSTRUM_ARENA.x, MONSTRUM_ARENA.z));
      this.monstrum = createMonstrum(gy);
      this.scene.add(this.monstrum.root);
    }
    if (!this.dragon) {
      this.dragon = createJapaneseDragon();
      this.scene.add(this.dragon.root);
    }
    if (!this.floatingIsland) {
      this.floatingIsland = createFloatingIsland();
      this.scene.add(this.floatingIsland.root);
    }
    this.syncFairyAltarVisuals();
  }

  private syncFairyAltarVisuals(): void {
    if (!this.floatingIsland) return;
    (['kraken', 'monstrum', 'dragon'] as TitanId[]).forEach((id) => {
      this.floatingIsland!.pedestalHearts[id].visible = this.altarHeartsPlaced.has(id);
    });
  }

  private spawnTitanHeartDrop(id: TitanId, x: number, y: number, z: number): void {
    const group = createTitanHeartDropMesh(id);
    group.position.set(x, y, z);
    this.scene.add(group);
    this.titanHeartDrops.push({ id, group, x, y, z, bobPhase: Math.random() * Math.PI * 2 });
    const names: Record<TitanId, string> = {
      kraken: 'Serce Krakena',
      monstrum: 'Serce Monstrum',
      dragon: 'Serce Smoka',
    };
    this.pushToast(`Wypadło ${names[id]}! Zanieś 3 serca do Ołtarza Wróżki na latającej wyspie!`, 'gold');
  }

  private collectTitanHeartDrop(index: number): void {
    const hd = this.titanHeartDrops[index];
    if (!hd) return;
    const itemId: ItemId =
      hd.id === 'kraken' ? 'heart_kraken' : hd.id === 'monstrum' ? 'heart_monstrum' : 'heart_dragon';
    addItemToSlots(this.slots, itemId, 1);
    disposeTitanGroup(hd.group);
    this.scene.remove(hd.group);
    this.titanHeartDrops.splice(index, 1);
    sound.playLevelUp();
    this.pushToast(`Zebrano: ${ITEMS[itemId].name}! (${this.altarHeartsPlaced.size + countItem(this.slots, 'heart_kraken') + countItem(this.slots, 'heart_monstrum') + countItem(this.slots, 'heart_dragon')}/3)`, 'gold');
    this.emitSnapshot();
  }

  private spawnDeathDebris(origin: THREE.Vector3, color: string, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const size = 0.45 + Math.random() * 0.95;
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(size, 0),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.7,
          roughness: 0.45,
        })
      );
      mesh.position.copy(origin);
      this.scene.add(mesh);
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      this.deathDebris.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * spd, (0.5 + Math.random() * 0.9) * speed, Math.sin(ang) * spd),
        life: 1.9 + Math.random() * 1.1,
        maxLife: 2.8,
      });
    }
  }

  private tryOfferHeartsToFairyAltar(): void {
    const map: { id: TitanId; itemId: ItemId }[] = [
      { id: 'kraken', itemId: 'heart_kraken' },
      { id: 'monstrum', itemId: 'heart_monstrum' },
      { id: 'dragon', itemId: 'heart_dragon' },
    ];
    let placedNow = 0;
    for (const entry of map) {
      if (!this.altarHeartsPlaced.has(entry.id) && countItem(this.slots, entry.itemId) > 0) {
        removeItemFromSlots(this.slots, entry.itemId, 1);
        this.altarHeartsPlaced.add(entry.id);
        placedNow++;
      }
    }
    this.syncFairyAltarVisuals();
    if (placedNow > 0) {
      sound.playLevelUp();
      this.spawnParticles(
        new THREE.Vector3(FLOATING_ISLAND.x, FLOATING_ISLAND.y + 4, FLOATING_ISLAND.z),
        '#fff0a6',
        36
      );
      if (this.altarHeartsPlaced.size >= 3) {
        // GRAND FINALE — GAME COMPLETED!
        this.exitPointerLock();
        this.screen = 'victory';
        sound.playLevelUp();
        sound.playDragonRoar();
        this.pushToast('Złożono 3 Serca Tytanów! Ołtarz Wróżki rozbłysnął — ukończyłeś grę!', 'gold');
      } else {
        this.pushToast(
          `Złożono serce w Ołtarzu Wróżki (${this.altarHeartsPlaced.size}/3)!`,
          'gold'
        );
      }
      this.emitSnapshot();
    } else if (this.altarHeartsPlaced.size >= 3) {
      this.exitPointerLock();
      this.screen = 'victory';
      this.emitSnapshot();
    } else {
      this.pushToast(
        `Ołtarz Wróżki wymaga 3 Serc Tytanów (${this.altarHeartsPlaced.size}/3). Pokonaj Krakena, Monstrum i Smoka!`,
        'warn'
      );
    }
  }

  public continueAfterVictory(): void {
    this.screen = 'playing';
    this.requestPointerLock();
    this.emitSnapshot();
  }

  public returnToTitleFromVictory(): void {
    this.exitPointerLock();
    this.screen = 'title';
    this.emitSnapshot();
  }

  private handleTitanHitObject(obj: THREE.Object3D, hitPoint: THREE.Vector3, dmg: number): void {
    const tId = obj.userData.titanId as string | undefined;
    if (tId === 'kraken') {
      if (obj.userData.part === 'tentacle') {
        this.damageKrakenTentacle(obj.userData.tentacleIndex as number, dmg, hitPoint);
      } else {
        this.damageKrakenHead(dmg, hitPoint);
      }
    } else if (tId === 'monstrum') {
      this.damageMonstrum(dmg, hitPoint);
    } else if (tId === 'dragon') {
      this.damageDragon(dmg, hitPoint);
    }
  }

  private tryHitTitanWithSphere(pos: THREE.Vector3, pad: number, dmg: number): boolean {
    if (this.kraken && this.kraken.alive) {
      // Head hitbox (massive cephalopod mantle — 5000 HP!)
      const hdx = pos.x - this.kraken.x;
      const hdy = pos.y - (this.kraken.headY + 7.5);
      const hdz = pos.z - this.kraken.z;
      if (Math.hypot(hdx, hdz) <= 11.5 + pad && Math.abs(hdy) <= 15 + pad) {
        this.damageKrakenHead(dmg, pos);
        return true;
      }
      // 8 Tentacles (800 HP each)
      for (const ten of this.kraken.tentacles) {
        if (!ten.alive) continue;
        const dTip = pos.distanceTo(ten.tipWorldPos);
        const dMid = pos.distanceTo(ten.midWorldPos);
        const dBase = Math.hypot(
          pos.x - (this.kraken.x + Math.cos(ten.baseAngle) * 25),
          pos.z - (this.kraken.z + Math.sin(ten.baseAngle) * 25)
        );
        if (dTip <= 4.5 + pad || dMid <= 4.8 + pad || (dBase <= 4.2 + pad && pos.y >= -2 && pos.y <= 14)) {
          this.damageKrakenTentacle(ten.index, dmg, pos);
          return true;
        }
      }
    }
    if (this.monstrum && this.monstrum.alive) {
      const dx = pos.x - this.monstrum.x;
      const dz = pos.z - this.monstrum.z;
      const dy = pos.y - (this.monstrum.y + 6.5);
      if (Math.hypot(dx, dz) <= 5.2 + pad && Math.abs(dy) <= 7.8 + pad) {
        this.damageMonstrum(dmg, pos);
        return true;
      }
    }
    if (this.dragon && this.dragon.alive) {
      // Generous hit detection across dragon head & all 26 serpentine segments
      for (let i = 0; i < this.dragon.segments.length; i += 2) {
        const segPos = this.dragon.segments[i].position;
        if (pos.distanceTo(segPos) <= (i === 0 ? 6.5 : 4.6) + pad) {
          this.damageDragon(dmg, pos);
          return true;
        }
      }
    }
    return false;
  }

  private damageKrakenHead(dmg: number, hitPoint: THREE.Vector3): void {
    const kr = this.kraken;
    if (!kr || !kr.alive || kr.dying) return;
    kr.hp = Math.max(0, kr.hp - dmg);
    kr.hitFlash = 0.16;
    this.spawnParticles(hitPoint, '#5ef2de', 10);
    if (kr.hp <= 0) {
      kr.dying = true;
      kr.deathTimer = 2.4;
      kr.deathBlastCount = 0;
      kr.defeatedAt = this.elapsedSeconds;
      sound.playKrakenRoar();
      this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 1.4);
      this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.06);
      this.pushToast('Kraken Otchłani pada! Nadchodzi gigantyczna eksplozja!', 'gold');
      this.emitSnapshot();
    }
  }

  private damageKrakenTentacle(index: number, dmg: number, hitPoint: THREE.Vector3): void {
    const kr = this.kraken;
    if (!kr || !kr.alive || kr.dying) return;
    const ten = kr.tentacles[index];
    if (!ten || !ten.alive) return;
    ten.hp = Math.max(0, ten.hp - dmg);
    ten.hitFlash = 0.18;
    this.spawnParticles(hitPoint, '#6bf0e2', 8);
    if (ten.hp <= 0) {
      ten.alive = false;
      ten.regrowTimer = 18 + Math.random() * 8;
      ten.group.visible = false;
      sound.playTentacleSlam();
      this.spawnParticles(ten.midWorldPos.clone(), '#c4f5ff', 22);
      this.grantXp(120);
      this.pushToast(`Zniszczono mackę (${TENTACLE_ROLE_LABELS[ten.role]})! Odrośnie za ${Math.round(ten.regrowTimer)}s.`, 'gain');
    }
  }

  private damageMonstrum(dmg: number, hitPoint: THREE.Vector3): void {
    const m = this.monstrum;
    if (!m || !m.alive || m.dying) return;
    // Slight steel shield deflection chance when struck from front-left!
    const toPlayerX = this.playerPos.x - m.x;
    const toPlayerZ = this.playerPos.z - m.z;
    const angleToPlayer = Math.atan2(toPlayerX, toPlayerZ);
    const rel = Math.atan2(Math.sin(angleToPlayer - m.rotY), Math.cos(angleToPlayer - m.rotY));
    let actual = dmg;
    if (rel > -1.35 && rel < -0.15) {
      actual = Math.max(1, Math.round(dmg * 0.65));
      this.spawnParticles(hitPoint, '#d8e7ff', 10);
    } else {
      this.spawnParticles(hitPoint, '#ff6242', 10);
    }
    m.hp = Math.max(0, m.hp - actual);
    m.hitFlash = 0.16;
    if (m.hp <= 0) {
      m.dying = true;
      m.deathTimer = 2.4;
      m.deathBlastCount = 0;
      sound.playGuardianSlam();
      this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 1.3);
      this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.055);
      this.pushToast('Szkielet Monstrum rozpada się w wybuchu!', 'gold');
      this.emitSnapshot();
    }
  }

  private damageDragon(dmg: number, hitPoint: THREE.Vector3): void {
    const dr = this.dragon;
    if (!dr || !dr.alive || dr.dying) return;
    dr.hp = Math.max(0, dr.hp - dmg);
    dr.hitFlash = 0.15;
    if (!dr.aggro) {
      dr.aggro = true;
      dr.aggroTimer = 32;
      dr.aggroAngle = Math.atan2(dr.headPos.z - this.playerPos.z, dr.headPos.x - this.playerPos.x);
      dr.breathCooldown = 1.6;
      dr.meteorCooldown = 2.6;
      sound.playDragonRoar();
      this.pushToast('Ryūjin wpadł w szał! Walka rozpoczęta — smok jest szybki i agresywny!', 'warn');
    } else {
      dr.aggroTimer = 32;
    }
    this.spawnParticles(hitPoint, '#ffae3d', 12);
    if (dr.hp <= 0) {
      dr.dying = true;
      dr.deathTimer = 2.8;
      dr.deathBlastCount = 0;
      dr.breathActive = false;
      dr.breathCone.visible = false;
      dr.breathCore.visible = false;
      sound.playDragonRoar();
      this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 1.8);
      this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.065);
      this.pushToast('Ryūjin wybucha na niebie! Złote serce spada na wyspę!', 'gold');
      this.emitSnapshot();
    }
  }

  private spawnTitanProjectile(
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    kind: 'bone_orb' | 'meteor',
    damage: number,
    label: string,
    life: number
  ): void {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(kind === 'meteor' ? 1.85 : 0.72, 10, 8),
      new THREE.MeshBasicMaterial({
        color: kind === 'meteor' ? '#ff6a14' : '#ff3026',
      })
    );
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.titanProjectiles.push({
      mesh,
      pos: pos.clone(),
      vel: vel.clone(),
      life,
      damage,
      kind,
      label,
      radius: kind === 'meteor' ? 2.4 : 1.15,
    });
  }

  private spawnTitanHazard(
    x: number,
    y: number,
    z: number,
    radius: number,
    life: number,
    damagePerSec: number,
    kind: 'blood_trail' | 'fire_patch'
  ): void {
    if (this.titanHazards.length > 48) {
      const old = this.titanHazards.shift()!;
      this.scene.remove(old.mesh);
      old.mesh.geometry.dispose();
      (old.mesh.material as THREE.Material).dispose();
    }
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 18),
      new THREE.MeshBasicMaterial({
        color: kind === 'fire_patch' ? '#ff6210' : '#a81414',
        transparent: true,
        opacity: kind === 'fire_patch' ? 0.65 : 0.58,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.set(x, y + 0.16, z);
    this.scene.add(mesh);
    this.titanHazards.push({
      mesh,
      x,
      y,
      z,
      radius,
      life,
      maxLife: life,
      damagePerSec,
      kind,
      tickTimer: 0.25,
    });
  }

  private spawnTitanShockwave(x: number, y: number, z: number, maxRadius: number): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 2.2, 32),
      new THREE.MeshBasicMaterial({
        color: '#ff4226',
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.set(x, y + 0.3, z);
    this.scene.add(mesh);
    this.titanShockwaves.push({
      mesh,
      radius: 1.5,
      maxRadius,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  private updateTitans(dt: number, elapsed: number): void {
    if (this.titanRoarCooldown > 0) this.titanRoarCooldown = Math.max(0, this.titanRoarCooldown - dt);
    if (this.burningTimer > 0) {
      this.burningTimer = Math.max(0, this.burningTimer - dt);
      this.burningTick -= dt;
      if (this.burningTick <= 0) {
        this.burningTick = 0.65;
        this.applyPlayerDamage(5, 'Płomienie smoka (Oparzenie)', { playHurt: false });
      }
    }

    // ---- 1. KRAKEN (5000 HP Head, 8×800 HP Tentacles with random roles, 2 Tornadoes, Wild Storm & Screen Distortion) ----
    if (this.kraken) {
      const kr = this.kraken;
      if (kr.dying) {
        kr.deathTimer -= dt;
        const p = 1 - Math.max(0, kr.deathTimer / 2.4);
        kr.headGroup.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.42);
        kr.headGroup.rotation.z = Math.sin(elapsed * 32) * 0.25;
        kr.headSkinMat.emissive.set(Math.floor(elapsed * 18) % 2 === 0 ? '#6effec' : '#ffffff');
        kr.headSkinMat.emissiveIntensity = 2.6;
        if (kr.deathBlastCount < 4 && p >= kr.deathBlastCount * 0.24) {
          kr.deathBlastCount++;
          sound.playCannonImpact(false);
          const pos = new THREE.Vector3(kr.x + (Math.random() - 0.5) * 14, kr.headY + 4 + Math.random() * 10, kr.z + (Math.random() - 0.5) * 14);
          this.spawnDeathDebris(pos, '#4de8d5', 9, 20);
          this.spawnTitanShockwave(kr.x, WATER_LEVEL + 0.5, kr.z, 36);
        }
        if (kr.deathTimer <= 0) {
          kr.dying = false;
          kr.alive = false;
          this.stormDistortion = 0;
          addItemToSlots(this.slots, 'ancient_coin', 25);
          addItemToSlots(this.slots, 'pearl', 8);
          addItemToSlots(this.slots, 'crystal_shard', 10);
          addItemToSlots(this.slots, 'treasure_map', 2);
          this.grantXp(2200);
          this.spawnDeathDebris(new THREE.Vector3(kr.x, 8, kr.z), '#5ef2de', 22, 26);
          if (!kr.heartDropped) {
            kr.heartDropped = true;
            this.spawnTitanHeartDrop('kraken', kr.x, 2.8, kr.z);
          }
          this.emitSnapshot();
        }
      } else if (!kr.alive) {
        kr.root.position.y = THREE.MathUtils.damp(kr.root.position.y, -34, 1.4, dt);
        this.stormDistortion = THREE.MathUtils.damp(this.stormDistortion, 0, 2.0, dt);
      } else {
        kr.bobPhase += dt * 1.15;
        kr.headY = 7.8 + Math.sin(kr.bobPhase) * 2.2;
        kr.headGroup.position.y = kr.headY;
        const dxP = this.playerPos.x - kr.x;
        const dzP = this.playerPos.z - kr.z;
        const distK = Math.hypot(dxP, dzP);
        kr.headGroup.rotation.y = Math.atan2(dxP, dzP);
        if (kr.hitFlash > 0) {
          kr.hitFlash = Math.max(0, kr.hitFlash - dt);
          kr.headSkinMat.emissive.set('#28ffe3');
          kr.headSkinMat.emissiveIntensity = kr.hitFlash * 6.0;
        } else {
          kr.headSkinMat.emissiveIntensity = 0;
        }

        // Wild storm weather & strong screen distortion near Kraken!
        if (distK < 250) {
          const proximity = THREE.MathUtils.clamp(1 - (distK - 35) / 215, 0.25, 1);
          this.stormDistortion = THREE.MathUtils.damp(this.stormDistortion, proximity, 2.6, dt);
          this.weather = 'storm';
          this.weatherTimer = Math.max(this.weatherTimer, 20);
          this.windStrength = THREE.MathUtils.lerp(this.windStrength, 2.4, dt * 1.5);
          if (Math.random() < dt * 0.25) {
            this.lightningFlash = Math.max(this.lightningFlash, 0.75);
          }
          if (distK < 150 && this.titanRoarCooldown <= 0) {
            this.titanRoarCooldown = 18;
            sound.playKrakenRoar();
            this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.65);
            this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.045);
          }
        } else {
          this.stormDistortion = THREE.MathUtils.damp(this.stormDistortion, 0, 2.0, dt);
        }

        // 2 Swirling Tornadoes around the Kraken
        for (const tor of kr.tornadoes) {
          tor.angle += tor.speed * dt;
          const rMod = tor.orbitRadius + Math.sin(elapsed * 0.6 + tor.orbitRadius) * 18;
          const lx = Math.cos(tor.angle) * rMod;
          const lz = Math.sin(tor.angle) * rMod;
          tor.x = kr.x + lx;
          tor.z = kr.z + lz;
          tor.group.position.set(lx, 0, lz);
          for (let ri = 0; ri < tor.ribbons.length; ri++) {
            tor.ribbons[ri].rotation.z += dt * (4.2 - ri * 0.22);
            tor.ribbons[ri].position.x = Math.sin(elapsed * 2.5 + ri * 0.65) * (1.1 + ri * 0.35);
          }
          // Pull & damage player or ship caught in tornado!
          const td = Math.hypot(this.playerPos.x - tor.x, this.playerPos.z - tor.z);
          if (td < 24 && this.screen === 'playing') {
            const pullStr = (1 - td / 24) * 11;
            const pxn = (tor.x - this.playerPos.x) / Math.max(0.5, td);
            const pzn = (tor.z - this.playerPos.z) / Math.max(0.5, td);
            this.playerVel.x += (pxn * 0.7 - pzn * 0.9) * pullStr * dt;
            this.playerVel.z += (pzn * 0.7 + pxn * 0.9) * pullStr * dt;
            if (td < 10 && Math.random() < dt * 1.4) {
              this.applyPlayerDamage(7, 'Tornado Krakena', { sourcePos: new THREE.Vector3(tor.x, 2, tor.z) });
            }
          }
        }

        // 8 Articulated Tentacles (800 HP each, random roles, regrow after death!)
        const targetShip = this.activeBoatId ? this.boats.get(this.activeBoatId) : null;
        for (const ten of kr.tentacles) {
          if (!ten.alive) {
            ten.regrowTimer -= dt;
            if (ten.regrowTimer <= 0) {
              ten.alive = true;
              ten.hp = ten.maxHp;
              ten.role = rollTentacleRole();
              ten.attackPhase = 'idle';
              ten.attackTimer = 2.5 + Math.random() * 2;
              ten.group.visible = true;
              this.pushToast(`Odrosta nowa macka Krakena (${TENTACLE_ROLE_LABELS[ten.role]})!`, 'warn');
            }
            continue;
          }

          if (ten.hitFlash > 0) {
            ten.hitFlash = Math.max(0, ten.hitFlash - dt);
            ten.skinMat.emissive.set('#80fff0');
            ten.skinMat.emissiveIntensity = ten.hitFlash * 5;
          } else {
            ten.skinMat.emissiveIntensity = 0;
          }

          // Orbit gently around Kraken head
          const orbitAngle = ten.baseAngle + Math.sin(elapsed * 0.35 + ten.index) * 0.14;
          const bx = Math.cos(orbitAngle) * 25;
          const bz = Math.sin(orbitAngle) * 25;
          ten.group.position.set(bx, -1.0, bz);
          const worldBaseX = kr.x + bx;
          const worldBaseZ = kr.z + bz;

          // Decide tentacle attack toward nearby player / ship
          ten.attackTimer -= dt;
          if (ten.attackPhase === 'idle') {
            for (let s = 0; s < ten.segments.length; s++) {
              ten.segments[s].rotation.x = Math.sin(elapsed * 2.1 + ten.index * 0.9 + s * 0.55) * 0.19;
              ten.segments[s].rotation.z = Math.cos(elapsed * 1.7 + ten.index * 1.2 + s * 0.5) * 0.16;
            }
            ten.group.rotation.y = Math.atan2(this.playerPos.x - worldBaseX, this.playerPos.z - worldBaseZ);
            if (distK < 115 && ten.attackTimer <= 0) {
              ten.attackPhase = 'windup';
              ten.phaseProgress = 0;
              ten.strikeSign = Math.random() < 0.5 ? -1 : 1;
              ten.targetPos.set(
                targetShip ? targetShip.data.x : this.playerPos.x,
                targetShip ? 1.5 : this.playerPos.y + 1,
                targetShip ? targetShip.data.z : this.playerPos.z
              );
            }
          } else if (ten.attackPhase === 'windup') {
            ten.phaseProgress += dt * 1.25;
            const p = Math.min(1, ten.phaseProgress);
            ten.group.rotation.y = Math.atan2(ten.targetPos.x - worldBaseX, ten.targetPos.z - worldBaseZ);
            for (let s = 0; s < ten.segments.length; s++) {
              if (ten.role === 'slap_lr') {
                ten.segments[s].rotation.z = ten.strikeSign * -0.22 * p;
                ten.segments[s].rotation.x = 0.08 * p;
              } else if (ten.role === 'slam_tb') {
                ten.segments[s].rotation.x = -0.14 * p; // Rear straight up tall!
                ten.segments[s].rotation.z = 0;
              } else {
                // grabber arches back then lunges
                ten.segments[s].rotation.x = -0.18 * p;
              }
            }
            if (p >= 1) {
              ten.attackPhase = 'strike';
              ten.phaseProgress = 0;
            }
          } else if (ten.attackPhase === 'strike') {
            ten.phaseProgress += dt * 3.1;
            const p = Math.min(1, ten.phaseProgress);
            for (let s = 0; s < ten.segments.length; s++) {
              if (ten.role === 'slap_lr') {
                // Left-to-right violent whip across the ship!
                ten.segments[s].rotation.z = ten.strikeSign * THREE.MathUtils.lerp(-0.22, 0.28, p);
                ten.segments[s].rotation.x = 0.22 * Math.sin(p * Math.PI);
              } else if (ten.role === 'slam_tb') {
                // Top-to-bottom crushing slam!
                ten.segments[s].rotation.x = THREE.MathUtils.lerp(-0.14, 0.34, p);
              } else {
                // Grabber lunges straight at the vessel!
                ten.segments[s].rotation.x = THREE.MathUtils.lerp(-0.18, 0.38, p);
              }
            }
            if (p >= 1) {
              ten.attackPhase = 'recover';
              ten.phaseProgress = 0;
              sound.playTentacleSlam();
              this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.28);
              this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.025);
              this.spawnParticles(ten.tipWorldPos.clone(), '#c8f3ff', 14);
              // Apply hit if player/ship near tip or target
              const tipDist = this.playerPos.distanceTo(ten.tipWorldPos);
              const tgtDist = Math.hypot(this.playerPos.x - ten.targetPos.x, this.playerPos.z - ten.targetPos.z);
              if (tipDist < 14 || tgtDist < 11) {
                const dmg = ten.role === 'slam_tb' ? 22 : ten.role === 'slap_lr' ? 16 : 14;
                if (targetShip) {
                  this.damageBoat(targetShip.data.id, dmg * 2, ten.tipWorldPos);
                }
                this.applyPlayerDamage(dmg, `Macka Krakena (${TENTACLE_ROLE_LABELS[ten.role]})`, {
                  sourcePos: ten.tipWorldPos,
                  knockback: ten.role === 'slap_lr' ? 12 : 7,
                });
              }
            }
          } else {
            ten.phaseProgress += dt * 1.1;
            const p = Math.min(1, ten.phaseProgress);
            for (let s = 0; s < ten.segments.length; s++) {
              ten.segments[s].rotation.x *= 1 - p * 0.2;
              ten.segments[s].rotation.z *= 1 - p * 0.2;
            }
            if (p >= 1) {
              ten.attackPhase = 'idle';
              ten.attackTimer = 2.8 + Math.random() * 3.0;
            }
          }

          ten.segments[3].getWorldPosition(ten.midWorldPos);
          ten.segments[6].getWorldPosition(ten.tipWorldPos);
        }
      }
    }

    // ---- 2. SZKIELET MONSTRUM (2500 HP, 4 arms, 1 eye, steel armor, mace, shield + Skeleton King helper!) ----
    if (this.monstrum && this.monstrum.alive && this.monstrum.dying) {
      const m = this.monstrum;
      m.deathTimer -= dt;
      const p = 1 - Math.max(0, m.deathTimer / 2.4);
      m.root.rotation.x = -p * 0.55;
      m.bodyGroup.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.25);
      m.armorMat.emissive.set(Math.floor(elapsed * 20) % 2 === 0 ? '#ff3c20' : '#ffcf66');
      m.armorMat.emissiveIntensity = 2.8;
      if (m.deathBlastCount < 4 && p >= m.deathBlastCount * 0.24) {
        m.deathBlastCount++;
        sound.playGuardianSlam();
        this.spawnDeathDebris(new THREE.Vector3(m.x, m.y + 6, m.z), '#ff5530', 10, 18);
        this.spawnTitanShockwave(m.x, m.y, m.z, 26);
      }
      if (m.deathTimer <= 0) {
        m.dying = false;
        m.alive = false;
        m.root.visible = false;
        addItemToSlots(this.slots, 'iron', 18);
        addItemToSlots(this.slots, 'gold', 12);
        addItemToSlots(this.slots, 'bone', 20);
        addItemToSlots(this.slots, 'ancient_coin', 15);
        this.grantXp(1600);
        this.spawnDeathDebris(new THREE.Vector3(m.x, m.y + 5, m.z), '#d8d0c0', 22, 22);
        if (!m.heartDropped) {
          m.heartDropped = true;
          this.spawnTitanHeartDrop('monstrum', m.x, m.y + 2.6, m.z);
        }
        this.emitSnapshot();
      }
    } else if (this.monstrum && this.monstrum.alive) {
      const m = this.monstrum;
      const dx = this.playerPos.x - m.x;
      const dz = this.playerPos.z - m.z;
      const dist = Math.hypot(dx, dz);

      if (m.hitFlash > 0) {
        m.hitFlash = Math.max(0, m.hitFlash - dt);
        m.armorMat.emissive.set('#ff5522');
        m.armorMat.emissiveIntensity = m.hitFlash * 5;
      } else {
        m.armorMat.emissiveIntensity = 0;
      }

      if (dist < 170) {
        // Spawn Król Szkieletów (Skeleton King) helper once & respawn after 40s if slain
        const helperAlive = m.helperAliveId ? this.skeletons.has(m.helperAliveId) : false;
        if (!helperAlive) {
          m.helperRespawnTimer -= dt;
          if (!m.helperSpawnedOnce || m.helperRespawnTimer <= 0) {
            m.helperSpawnedOnce = true;
            m.helperRespawnTimer = 42;
            const hid = `sk_king_${this.skeletonSeq++}`;
            const hx = m.x + 8;
            const hz = m.z + 6;
            const hy = this.getGroundHeight(hx, hz);
            const king = createSkeletonVisual(hid, hx, hy, hz, { isArmored: true, skeletonType: 'giant' });
            king.label = 'Król Szkieletów (Pomagier)';
            king.maxHp = 380;
            king.hp = 380;
            king.group.scale.setScalar(1.22);
            this.scene.add(king.group);
            this.skeletons.set(hid, king);
            m.helperAliveId = hid;
            this.pushToast('Szkielet Monstrum przyzwał Króla Szkieletów do pomocy!', 'warn');
          }
        }

        // Turn & stalk player
        const targetRot = Math.atan2(dx, dz);
        const diff = Math.atan2(Math.sin(targetRot - m.rotY), Math.cos(targetRot - m.rotY));
        m.rotY += diff * Math.min(1, dt * 3.0);
        m.root.rotation.y = m.rotY;

        if (m.slamState === 'idle') {
          m.attackTimer -= dt;
          if (dist > 7.5 && dist < 110) {
            const spd = 6.2;
            const nx = m.x + Math.sin(m.rotY) * spd * dt;
            const nz = m.z + Math.cos(m.rotY) * spd * dt;
            const ny = this.getGroundHeight(nx, nz);
            if (ny > WATER_LEVEL + 0.25) {
              m.x = nx;
              m.z = nz;
              m.y = THREE.MathUtils.damp(m.y, ny, 8, dt);
              m.root.position.set(m.x, m.y, m.z);
            }
            m.walkPhase += dt * 4.5;
            m.legL.rotation.x = Math.sin(m.walkPhase) * 0.42;
            m.legR.rotation.x = -Math.sin(m.walkPhase) * 0.42;
            m.bodyGroup.position.y = 4.6 + Math.abs(Math.sin(m.walkPhase)) * 0.35;
          }
          m.armUR.rotation.x = -0.35 + Math.sin(elapsed * 2) * 0.15;
          m.armUL.rotation.x = -0.22;
          m.armLR.rotation.x = Math.sin(elapsed * 2.6) * 0.2;
          m.armLL.rotation.x = -Math.sin(elapsed * 2.6) * 0.2;
          (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;

          if (m.attackTimer <= 0 && dist < 38) {
            m.slamState = 'windup';
            m.slamProgress = 0;
          }
        } else if (m.slamState === 'windup') {
          m.slamProgress += dt * 1.15;
          const p = Math.min(1, m.slamProgress);
          m.armUR.rotation.x = THREE.MathUtils.lerp(-0.35, -2.65, p);
          m.armLR.rotation.x = THREE.MathUtils.lerp(0, -1.9, p);
          m.armLL.rotation.x = THREE.MathUtils.lerp(0, -1.9, p);
          (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0.25 + p * 0.42;
          m.telegraphRing.scale.setScalar(0.55 + p * 0.45);
          if (p >= 1) {
            m.slamState = 'slam';
            m.slamProgress = 0;
          }
        } else if (m.slamState === 'slam') {
          m.slamProgress += dt * 5.0;
          const p = Math.min(1, m.slamProgress);
          m.armUR.rotation.x = THREE.MathUtils.lerp(-2.65, 0.55, p);
          m.armLR.rotation.x = THREE.MathUtils.lerp(-1.9, 0.45, p);
          m.armLL.rotation.x = THREE.MathUtils.lerp(-1.9, 0.45, p);
          if (p >= 1) {
            m.slamState = 'recover';
            m.slamProgress = 0;
            (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            sound.playGuardianSlam();
            this.cameraShakeTimer = Math.max(this.cameraShakeTimer, 0.45);
            this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.036);
            this.spawnTitanShockwave(m.x, m.y, m.z, 17.5);
            this.spawnParticles(new THREE.Vector3(m.x, m.y + 0.5, m.z), '#ff4624', 28);

            // AoE Slam Damage
            if (dist < 17.5) {
              this.applyPlayerDamage(26, 'Uderzenie Szkieleta Monstrum', {
                sourcePos: new THREE.Vector3(m.x, m.y + 1, m.z),
                knockback: 14,
              });
            }

            // Deadly cursed ground trail (zabójczy ślad!)
            for (let ti = 0; ti < 4; ti++) {
              const ang = m.rotY + (Math.random() - 0.5) * 0.65;
              const trDist = 4.5 + ti * 3.8;
              const hx = m.x + Math.sin(ang) * trDist;
              const hz = m.z + Math.cos(ang) * trDist;
              this.spawnTitanHazard(hx, this.getGroundHeight(hx, hz), hz, 3.0, 9.0, 9, 'blood_trail');
            }

            // Radial 360° projectile burst (pociski wokół!)
            for (let bi = 0; bi < 12; bi++) {
              const a = (bi / 12) * Math.PI * 2;
              this.spawnTitanProjectile(
                new THREE.Vector3(m.x, m.y + 2.4, m.z),
                new THREE.Vector3(Math.cos(a) * 22, 1.5, Math.sin(a) * 22),
                'bone_orb',
                14,
                'Pocisk Behemota',
                3.2
              );
            }
          }
        } else {
          m.slamProgress += dt * 1.4;
          if (m.slamProgress >= 1) {
            m.slamState = 'idle';
            m.attackTimer = 3.2 + Math.random() * 1.5;
          }
        }
      }
    }

    // ---- 3. JAPOŃSKI SMOK (9000 HP, 7× slower 10-loop island patrol + fast transit, FAST & AGGRESSIVE in combat!) ----
    if (this.dragon && this.dragon.alive && this.dragon.dying) {
      const dr = this.dragon;
      dr.deathTimer -= dt;
      const p = 1 - Math.max(0, dr.deathTimer / 2.8);
      dr.scaleMat.emissive.set(Math.floor(elapsed * 22) % 2 === 0 ? '#ff6a14' : '#fff0a6');
      dr.scaleMat.emissiveIntensity = 3.2;
      for (let i = 0; i < dr.segments.length; i++) {
        dr.segments[i].position.y += dt * (8 + Math.sin(i * 0.6 + elapsed * 10) * 6);
        dr.segments[i].rotation.z += dt * 4;
      }
      if (dr.deathBlastCount < 5 && p >= dr.deathBlastCount * 0.2) {
        dr.deathBlastCount++;
        sound.playMeteorImpact();
        const seg = dr.segments[Math.min(dr.segments.length - 1, dr.deathBlastCount * 4)];
        this.spawnDeathDebris(seg.position.clone(), '#ff881c', 12, 24);
        this.spawnTitanShockwave(dr.headPos.x, Math.max(WATER_LEVEL + 1, this.getGroundHeight(dr.headPos.x, dr.headPos.z)), dr.headPos.z, 32);
      }
      if (dr.deathTimer <= 0) {
        dr.dying = false;
        dr.alive = false;
        dr.root.visible = false;
        addItemToSlots(this.slots, 'gold', 35);
        addItemToSlots(this.slots, 'obsidian', 15);
        addItemToSlots(this.slots, 'ancient_coin', 40);
        addItemToSlots(this.slots, 'crystal_shard', 14);
        addItemToSlots(this.slots, 'treasure_map', 3);
        this.grantXp(4000);
        this.spawnDeathDebris(dr.headPos.clone(), '#ffae2b', 28, 30);
        if (!dr.heartDropped) {
          dr.heartDropped = true;
          const isl = DRAGON_ISLANDS[dr.islandIndex];
          const hx = Math.abs(this.playerPos.x - isl.x) < 280 ? this.playerPos.x + 4 : isl.x;
          const hz = Math.abs(this.playerPos.z - isl.z) < 280 ? this.playerPos.z + 4 : isl.z;
          const hy = Math.max(WATER_LEVEL + 2.6, this.getGroundHeight(hx, hz) + 2.6);
          this.spawnTitanHeartDrop('dragon', hx, hy, hz);
        }
        this.emitSnapshot();
      }
    } else if (this.dragon && this.dragon.alive) {
      const dr = this.dragon;
      const playerGroundY = this.getGroundHeight(this.playerPos.x, this.playerPos.z);
      const playerOverDryWarmLand =
        this.activeBoatId === null &&
        playerGroundY > WATER_LEVEL + 0.6 &&
        this.playerPos.y >= WATER_LEVEL + 0.1;

      const nextHead = _v1.set(dr.headPos.x, dr.headPos.y, dr.headPos.z);

      if (dr.aggro) {
        dr.aggroTimer -= dt;
        const dPlayer = dr.headPos.distanceTo(this.playerPos);
        if (dr.aggroTimer <= 0 || dPlayer > 290 || !playerOverDryWarmLand) {
          if (dr.aggroTimer <= 0 || dPlayer > 290) {
            dr.aggro = false;
            dr.breathActive = false;
          }
        }
        // FAST & AGGRESSIVE combat orbit tightening around the player!
        dr.aggroAngle += dt * 0.85;
        const cx = this.playerPos.x + Math.cos(dr.aggroAngle) * 72;
        const cz = this.playerPos.z + Math.sin(dr.aggroAngle) * 72;
        const cy = Math.max(playerGroundY + 24, 30) + Math.sin(elapsed * 4.0) * 6;
        nextHead.set(
          THREE.MathUtils.damp(dr.headPos.x, cx, 3.2, dt),
          THREE.MathUtils.damp(dr.headPos.y, cy, 3.2, dt),
          THREE.MathUtils.damp(dr.headPos.z, cz, 3.2, dt)
        );
      } else if (dr.transitMode) {
        // FAST TRANSIT across the ocean between the two warm islands!
        dr.transitProgress += dt * 0.14;
        const tp = Math.min(1, dr.transitProgress);
        nextHead.lerpVectors(dr.transitStart, dr.transitEnd, tp);
        nextHead.y = 48 + Math.sin(tp * Math.PI) * 38;
        if (tp >= 1) {
          dr.transitMode = false;
          dr.loopsDone = 0;
          dr.orbitAngle = Math.atan2(nextHead.z - DRAGON_ISLANDS[dr.islandIndex].z, nextHead.x - DRAGON_ISLANDS[dr.islandIndex].x);
        }
      } else {
        // 7× SLOWER calm patrol: 10 loops around Island 1, then quick switch to Island 2 for 10 loops!
        const isl = DRAGON_ISLANDS[dr.islandIndex];
        const prevAngle = dr.orbitAngle;
        dr.orbitAngle += dt * 0.021; // ~7× slower serene patrol!
        if (Math.floor(dr.orbitAngle / (Math.PI * 2)) > Math.floor(prevAngle / (Math.PI * 2))) {
          dr.loopsDone += 1;
          if (dr.loopsDone >= 10) {
            dr.transitMode = true;
            dr.transitProgress = 0;
            dr.transitStart.copy(dr.headPos);
            dr.islandIndex = dr.islandIndex === 0 ? 1 : 0;
            const nextIsl = DRAGON_ISLANDS[dr.islandIndex];
            dr.transitEnd.set(nextIsl.x + nextIsl.orbitR, 40, nextIsl.z);
          }
        }
        nextHead.set(
          isl.x + Math.cos(dr.orbitAngle) * isl.orbitR,
          38 + Math.sin(dr.orbitAngle * 2.0) * 6,
          isl.z + Math.sin(dr.orbitAngle) * isl.orbitR
        );
      }

      const sway = Math.sin(elapsed * (dr.aggro ? 5.2 : 1.5)) * (dr.aggro ? 2.5 : 1.6);
      nextHead.x += sway * 0.25;
      const headClone = nextHead.clone();
      dr.history.unshift(headClone);
      const maxHist = dr.segments.length * 6;
      if (dr.history.length > maxHist) dr.history.length = maxHist;
      dr.headPos.copy(headClone);

      if (dr.hitFlash > 0) {
        dr.hitFlash = Math.max(0, dr.hitFlash - dt);
        dr.scaleMat.emissive.set('#ffcf5c');
        dr.scaleMat.emissiveIntensity = dr.hitFlash * 4.5 + 0.35;
      } else {
        dr.scaleMat.emissive.set('#3a0604');
        dr.scaleMat.emissiveIntensity = dr.aggro ? 0.72 : 0.38;
      }

      // Position & orient all 26 serpentine segments along history trail
      for (let i = 0; i < dr.segments.length; i++) {
        const hi = Math.min(dr.history.length - 1, i * (dr.aggro ? 2 : 5));
        const cur = dr.history[hi];
        const seg = dr.segments[i];
        seg.position.copy(cur);
        if (i === 0) {
          if (dr.history.length > 1) {
            const lookVec = _v2.copy(dr.history[0]).sub(dr.history[Math.min(dr.history.length - 1, 2)]).normalize();
            seg.lookAt(_v3.copy(cur).add(lookVec));
          }
        } else {
          const ahead = dr.history[Math.max(0, hi - (dr.aggro ? 2 : 4))];
          seg.lookAt(ahead);
        }
      }

      const distDr = dr.headPos.distanceTo(this.playerPos);
      dr.breathCooldown -= dt;
      dr.meteorCooldown -= dt;

      if (dr.breathActive) {
        dr.breathTimer -= dt;
        dr.jawGroup.rotation.x = THREE.MathUtils.damp(dr.jawGroup.rotation.x, 0.55, 10, dt);
        dr.breathCone.visible = true;
        dr.breathCore.visible = true;
        dr.breathCone.rotation.z += dt * 7;
        if (playerOverDryWarmLand && distDr < 200) {
          dr.segments[0].lookAt(this.playerPos.x, this.playerPos.y + 1, this.playerPos.z);
          const beamDir = new THREE.Vector3(0, 0, 1).applyQuaternion(dr.segments[0].quaternion);
          const toP = _v3.copy(this.playerPos).sub(dr.headPos);
          const proj = toP.dot(beamDir);
          if (proj > 0 && proj < 68) {
            const perpSq = toP.lengthSq() - proj * proj;
            if (perpSq < 11 * 11) {
              this.burningTimer = Math.max(this.burningTimer, 3.2);
              if (Math.random() < dt * 2.5) {
                this.applyPlayerDamage(dr.aggro ? 20 : 14, 'Struga ognia Smoka (Oparzenie)', { sourcePos: dr.headPos });
              }
            }
          }
          if (Math.random() < dt * 4.5) {
            const gx = this.playerPos.x + (Math.random() - 0.5) * 14;
            const gz = this.playerPos.z + (Math.random() - 0.5) * 14;
            const gy = this.getGroundHeight(gx, gz);
            if (gy > WATER_LEVEL + 0.5) {
              this.spawnTitanHazard(gx, gy, gz, 3.4, 10.0, 10, 'fire_patch');
              for (const b of Array.from(this.builds.values())) {
                if (b.data.isBlueprint) continue;
                const bPos = b.group.position;
                if (Math.hypot(bPos.x - gx, bPos.z - gz) < 8.5) {
                  b.data.hp -= 140;
                  if (b.data.hp <= 0) {
                    this.spawnParticles(bPos.clone(), '#ff6614', 12);
                    this.removeBuild(b.data.id, bPos.clone(), false);
                  }
                }
              }
            }
          }
        }
        if (dr.breathTimer <= 0 || !playerOverDryWarmLand) {
          dr.breathActive = false;
          dr.breathCone.visible = false;
          dr.breathCore.visible = false;
          dr.breathCooldown = dr.aggro ? 2.6 + Math.random() * 1.2 : 5.5 + Math.random() * 2.5;
        }
      } else {
        dr.jawGroup.rotation.x = THREE.MathUtils.damp(dr.jawGroup.rotation.x, 0.05, 8, dt);
        dr.breathCone.visible = false;
        dr.breathCore.visible = false;
        if (dr.aggro && playerOverDryWarmLand && distDr < 175 && dr.breathCooldown <= 0) {
          dr.breathActive = true;
          dr.breathTimer = 3.6;
          sound.playDragonRoar();
        }
      }

      // Meteor Fire Rain (dense & fast when aggro!)
      if (dr.aggro && playerOverDryWarmLand && distDr < 290 && dr.meteorCooldown <= 0) {
        dr.meteorCooldown = 4.6 + Math.random() * 1.8;
        sound.playDragonRoar();
        for (let mi = 0; mi < 12; mi++) {
          const tx = this.playerPos.x + (Math.random() - 0.5) * 44;
          const tz = this.playerPos.z + (Math.random() - 0.5) * 44;
          const startPos = new THREE.Vector3(tx + (Math.random() - 0.5) * 16, 95 + Math.random() * 25, tz + (Math.random() - 0.5) * 16);
          const vel = new THREE.Vector3((tx - startPos.x) * 0.55, -42 - Math.random() * 14, (tz - startPos.z) * 0.55);
          this.spawnTitanProjectile(startPos, vel, 'meteor', 24, 'Deszcz ognia Smoka (Oparzenie)', 4.5);
        }
        this.pushToast('Wściekły Ryūjin zsyła deszcz ognistych meteorów!', 'warn');
      }
    }

    // ---- 3b. Animate Floating Sky Island, Heart Drops & Death Debris ----
    if (this.floatingIsland) {
      for (let i = 0; i < this.floatingIsland.crystals.length; i++) {
        const cr = this.floatingIsland.crystals[i];
        cr.rotation.y += dt * 1.2;
        if (i < 6) {
          cr.position.y = 4.5 + (i % 2) * 2.2 + Math.sin(elapsed * 2.2 + i) * 0.6;
        }
      }
      (['kraken', 'monstrum', 'dragon'] as TitanId[]).forEach((id) => {
        const hg = this.floatingIsland!.pedestalHearts[id];
        if (hg.visible) hg.rotation.y += dt * 1.6;
      });
    }
    for (let i = this.titanHeartDrops.length - 1; i >= 0; i--) {
      const hd = this.titanHeartDrops[i];
      hd.bobPhase += dt * 2.4;
      hd.group.position.y = hd.y + Math.sin(hd.bobPhase) * 0.45;
      hd.group.rotation.y += dt * 1.5;
      const halo = hd.group.getObjectByName('heartHalo');
      if (halo) halo.rotation.x += dt * 2.2;
      // Auto-pickup when player sails/walks right up to the glowing heart!
      if (Math.hypot(this.playerPos.x - hd.x, this.playerPos.z - hd.z) <= 5.2) {
        this.collectTitanHeartDrop(i);
      }
    }
    for (let i = this.deathDebris.length - 1; i >= 0; i--) {
      const db = this.deathDebris[i];
      db.life -= dt;
      if (db.life <= 0) {
        this.scene.remove(db.mesh);
        db.mesh.geometry.dispose();
        (db.mesh.material as THREE.Material).dispose();
        this.deathDebris.splice(i, 1);
        continue;
      }
      db.vel.y -= 24 * dt;
      db.mesh.position.addScaledVector(db.vel, dt);
      db.mesh.rotation.x += dt * 4;
      db.mesh.rotation.z += dt * 3;
      const sc = Math.max(0.05, db.life / db.maxLife);
      db.mesh.scale.setScalar(sc);
    }

    // ---- 4. Update Titan Projectiles ----
    for (let i = this.titanProjectiles.length - 1; i >= 0; i--) {
      const p = this.titanProjectiles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        this.titanProjectiles.splice(i, 1);
        continue;
      }
      if (p.kind === 'meteor') p.vel.y -= 10 * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);

      let hit = false;
      if (this.playerPos.distanceTo(p.pos) <= p.radius + 1.2) {
        hit = true;
        this.applyPlayerDamage(p.damage, p.label, { sourcePos: p.pos });
        if (p.kind === 'meteor') this.burningTimer = Math.max(this.burningTimer, 2.5);
      }
      const gy = this.getGroundHeight(p.pos.x, p.pos.z);
      if (!hit && p.pos.y <= gy + 0.3) {
        hit = true;
        if (p.kind === 'meteor' && gy > WATER_LEVEL + 0.2) {
          sound.playMeteorImpact();
          this.spawnParticles(p.pos, '#ff6a14', 16);
          this.spawnTitanHazard(p.pos.x, gy, p.pos.z, 3.8, 9.5, 10, 'fire_patch');
          if (Math.hypot(this.playerPos.x - p.pos.x, this.playerPos.z - p.pos.z) < 6.5) {
            this.applyPlayerDamage(Math.round(p.damage * 0.7), p.label, { sourcePos: p.pos });
            this.burningTimer = Math.max(this.burningTimer, 2.5);
          }
        }
      }
      if (hit) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        this.titanProjectiles.splice(i, 1);
      }
    }

    // ---- 5. Update Titan Hazards (Deadly ground trails & Dragon fire patches) ----
    for (let i = this.titanHazards.length - 1; i >= 0; i--) {
      const h = this.titanHazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        this.scene.remove(h.mesh);
        h.mesh.geometry.dispose();
        (h.mesh.material as THREE.Material).dispose();
        this.titanHazards.splice(i, 1);
        continue;
      }
      const frac = h.life / h.maxLife;
      (h.mesh.material as THREE.MeshBasicMaterial).opacity =
        (h.kind === 'fire_patch' ? 0.65 : 0.58) * Math.min(1, frac * 1.4);
      h.tickTimer -= dt;
      if (h.tickTimer <= 0) {
        h.tickTimer = 0.45;
        if (Math.hypot(this.playerPos.x - h.x, this.playerPos.z - h.z) <= h.radius + 0.5 && Math.abs(this.playerPos.y - h.y) < 3.0) {
          this.applyPlayerDamage(
            Math.max(2, Math.round(h.damagePerSec * 0.45)),
            h.kind === 'fire_patch' ? 'Ogień smoka (Oparzenie)' : 'Zabójczy ślad Behemota'
          );
          if (h.kind === 'fire_patch') this.burningTimer = Math.max(this.burningTimer, 1.8);
        }
      }
    }

    // ---- 6. Update Expanding Shockwaves ----
    for (let i = this.titanShockwaves.length - 1; i >= 0; i--) {
      const sw = this.titanShockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        (sw.mesh.material as THREE.Material).dispose();
        this.titanShockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - sw.life / sw.maxLife;
      sw.mesh.scale.setScalar(1 + prog * (sw.maxRadius * 0.55));
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - prog);
    }
  }

  private buildActiveTitanAlert(
    px: number,
    pz: number,
    fwdX: number,
    fwdZ: number,
    rightX: number,
    rightZ: number
  ): HudSnapshot['activeTitanAlert'] {
    const candidates: {
      id: 'kraken' | 'monstrum' | 'dragon';
      name: string;
      subtitle: string;
      hp: number;
      maxHp: number;
      x: number;
      z: number;
      dist: number;
      tentaclesAlive?: number;
      helperActive?: boolean;
    }[] = [];
    if (this.kraken && this.kraken.alive) {
      const dist = Math.hypot(this.kraken.x - px, this.kraken.z - pz);
      if (dist < 260) {
        candidates.push({
          id: 'kraken',
          name: 'Kraken Otchłani',
          subtitle: 'Cel: zadaj obrażenia głowie!',
          hp: Math.ceil(this.kraken.hp),
          maxHp: this.kraken.maxHp,
          x: this.kraken.x,
          z: this.kraken.z,
          dist,
          tentaclesAlive: this.kraken.tentacles.filter((t) => t.alive).length,
        });
      }
    }
    if (this.monstrum && this.monstrum.alive) {
      const dist = Math.hypot(this.monstrum.x - px, this.monstrum.z - pz);
      if (dist < 200) {
        candidates.push({
          id: 'monstrum',
          name: 'Szkielet Monstrum',
          subtitle: '4 ręce · 1 oko · Pancerz ze stali',
          hp: Math.ceil(this.monstrum.hp),
          maxHp: this.monstrum.maxHp,
          x: this.monstrum.x,
          z: this.monstrum.z,
          dist,
          helperActive: Boolean(this.monstrum.helperAliveId && this.skeletons.has(this.monstrum.helperAliveId)),
        });
      }
    }
    if (this.dragon && this.dragon.alive) {
      const dist = Math.hypot(this.dragon.headPos.x - px, this.dragon.headPos.z - pz);
      if (dist < 320) {
        const sub = this.dragon.aggro
          ? 'AGRESYWNY! Szybkie okrążenia i ogień!'
          : this.dragon.transitMode
          ? 'Przelot między wyspami ciepłymi'
          : `${DRAGON_ISLANDS[this.dragon.islandIndex].name} · Okrążenie ${this.dragon.loopsDone + 1}/10`;
        candidates.push({
          id: 'dragon',
          name: 'Ryūjin — Japoński Smok',
          subtitle: sub,
          hp: Math.ceil(this.dragon.hp),
          maxHp: this.dragon.maxHp,
          x: this.dragon.headPos.x,
          z: this.dragon.headPos.z,
          dist,
        });
      }
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.dist - b.dist);
    const b = candidates[0];
    const dx = b.x - px;
    const dz = b.z - pz;
    return {
      id: b.id,
      name: b.name,
      subtitle: b.subtitle,
      hp: b.hp,
      maxHp: b.maxHp,
      distance: Math.round(b.dist),
      relativeAngle: Math.atan2(dx * rightX + dz * rightZ, dx * fwdX + dz * fwdZ),
      tentaclesAlive: b.tentaclesAlive,
      helperActive: b.helperActive,
    };
  }

  private buildTitanMarkers(
    px: number,
    pz: number,
    fwdX: number,
    fwdZ: number,
    rightX: number,
    rightZ: number
  ): HudSnapshot['titanMarkers'] {
    const out: HudSnapshot['titanMarkers'] = [];
    const push = (id: 'kraken' | 'monstrum' | 'dragon', name: string, x: number, z: number, hp: number, maxHp: number) => {
      const dx = x - px;
      const dz = z - pz;
      out.push({
        id,
        name,
        distance: Math.round(Math.hypot(dx, dz)),
        relativeAngle: Math.atan2(dx * rightX + dz * rightZ, dx * fwdX + dz * fwdZ),
        hpPct: Math.round((hp / Math.max(1, maxHp)) * 100),
      });
    };
    if (this.kraken && this.kraken.alive) {
      push('kraken', 'Kraken', this.kraken.x, this.kraken.z, this.kraken.hp, this.kraken.maxHp);
    }
    if (this.monstrum && this.monstrum.alive) {
      push('monstrum', 'Behemot', this.monstrum.x, this.monstrum.z, this.monstrum.hp, this.monstrum.maxHp);
    }
    if (this.dragon && this.dragon.alive) {
      push('dragon', 'Smok', this.dragon.headPos.x, this.dragon.headPos.z, this.dragon.hp, this.dragon.maxHp);
    }
    return out;
  }

  private updateWorldEntities(dt: number, elapsed: number): void {
    // Animate ocean & lake shader waves with dynamic storm/Kraken swell
    this.waterUniforms.uTime.value = elapsed;
    const krakenNear = Boolean(
      this.kraken &&
        this.kraken.alive &&
        Math.hypot(this.kraken.x - this.playerPos.x, this.kraken.z - this.playerPos.z) < 220
    );
    const targetStorm = krakenNear ? 1.0 : this.weather === 'storm' ? 0.92 : this.weather === 'rain' ? 0.42 : 0.0;
    this.waterUniforms.uStorm.value = THREE.MathUtils.damp(this.waterUniforms.uStorm.value, targetStorm, 1.2, dt);

    // Tree shake & regrowth
    for (const t of this.trees) {
      if (t.shakeTimer > 0) {
        t.shakeTimer = Math.max(0, t.shakeTimer - dt);
        const s = Math.sin(t.shakeTimer * 65) * 0.045 * (t.shakeTimer / 0.16);
        t.root.rotation.z = s;
      } else if (t.root.rotation.z !== 0) {
        t.root.rotation.z = 0;
      }

      if (t.state === 'stump') {
        t.regrowTimer -= dt;
        if (t.regrowTimer <= 0) {
          t.state = 'full';
          t.woodLeft = TREE_MAX_WOOD;
          t.upperGroup.visible = true;
          t.upperGroup.scale.setScalar(0.15);
          if (this.isMultiplayer) {
            this.sendNet({
              type: 'world:tree_state',
              tree: {
                id: t.id,
                woodLeft: t.woodLeft,
                stumpLeft: t.stumpLeft,
                state: t.state,
              },
            });
          }
        }
      } else if (t.state === 'full' && t.upperGroup.scale.x < 0.999) {
        const next = THREE.MathUtils.damp(t.upperGroup.scale.x, 1, 3.2, dt);
        t.upperGroup.scale.setScalar(next > 0.995 ? 1 : next);
      }
    }

    // Ore shake
    for (const o of this.ores) {
      if (o.shakeTimer > 0) {
        o.shakeTimer = Math.max(0, o.shakeTimer - dt);
        o.mesh.position.x = o.x + Math.sin(o.shakeTimer * 75) * 0.05;
      } else if (o.mesh.position.x !== o.x) {
        o.mesh.position.x = o.x;
      }
    }

    // Slow grass & pebble respawn so island stays abundant
    let grassDirty = false;
    for (const g of this.grassData) {
      if (!g.alive) {
        g.respawnTimer -= dt;
        if (g.respawnTimer <= 0 && Math.hypot(g.x - this.playerPos.x, g.z - this.playerPos.z) > 14) {
          g.alive = true;
          this.setInstanceTransform(this.grassMesh, g.index, g.x, g.y - 0.02, g.z, g.rotY, g.scale);
          grassDirty = true;
        }
      }
    }
    if (grassDirty) this.grassMesh.instanceMatrix.needsUpdate = true;

    let pebbleDirty = false;
    for (const p of this.pebbleData) {
      if (!p.alive) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0 && Math.hypot(p.x - this.playerPos.x, p.z - this.playerPos.z) > 14) {
          p.alive = true;
          this.setInstanceTransform(
            this.pebbleMesh,
            p.index,
            p.x,
            p.y + 0.08 * p.scale,
            p.z,
            p.rotY,
            p.scale
          );
          pebbleDirty = true;
        }
      }
    }
    if (pebbleDirty) this.pebbleMesh.instanceMatrix.needsUpdate = true;

    // Smooth door, gate & trapdoor hinge animation
    for (const v of this.builds.values()) {
      if (!v.data.door.hasDoor || !v.doorPivot) continue;
      const target = v.data.door.isOpen ? 1 : 0;
      if (Math.abs(v.data.door.openProgress - target) > 0.002) {
        v.data.door.openProgress = THREE.MathUtils.damp(v.data.door.openProgress, target, 9, dt);
        if (v.data.type === 'trapdoor') {
          v.doorPivot.rotation.x = -v.data.door.openProgress * (Math.PI * 0.48);
        } else {
          v.doorPivot.rotation.y = v.data.door.openProgress * (Math.PI * 0.54);
          if (v.secondaryDoorPivot) {
            v.secondaryDoorPivot.rotation.y = -v.data.door.openProgress * (Math.PI * 0.54);
          }
        }
      }
    }

    // Regrow island berries, herbs & mushrooms
    for (const fl of this.flora) {
      if (fl.harvested) {
        fl.regrowTimer -= dt;
        if (fl.regrowTimer <= 0) {
          fl.harvested = false;
          fl.harvestGroup.visible = true;
        }
      }
    }

    // Farm wheat growth (2x faster in rain/storm!) & gentle sway
    const rainGrowMult = this.weather === 'rain' || this.weather === 'storm' ? 2.0 : 1.0;
    for (const f of this.farms.values()) {
      if (f.data.state === 'growing') {
        f.data.growth = Math.min(1, f.data.growth + (dt * rainGrowMult) / WHEAT_GROW_SECONDS);
        if (f.data.growth >= 1) {
          f.data.state = 'mature';
        }
        this.syncFarmStageVisibility(f);
      }
      if (f.data.state === 'mature') {
        f.stage3.rotation.z = Math.sin(elapsed * 2.1 + f.data.x) * 0.05;
      }
    }

    // Fishing bobber & line animation
    if (this.fishingState === 'waiting' || this.fishingState === 'bite') {
      this.fishTimer -= dt;
      if (this.fishingState === 'waiting' && this.fishTimer <= 0) {
        this.fishingState = 'bite';
        this.fishTimer = 3.0;
        sound.playBite();
        this.spawnParticles(this.bobberPos, '#ffffff', 8);
        this.emitSnapshot();
      } else if (this.fishingState === 'bite' && this.fishTimer <= 0) {
        this.cancelFishing();
        this.pushToast('Ryba zerwała się z haczyka!', 'warn');
        this.emitSnapshot();
      }

      if (this.bobberGroup.visible) {
        const waveY = getWaterSurfaceY(this.bobberPos.x, this.bobberPos.z, elapsed, 1 + this.waterUniforms.uStorm.value);
        const dip =
          this.fishingState === 'bite'
            ? -0.22 + Math.sin(elapsed * 26) * 0.08
            : Math.sin(elapsed * 3.2) * 0.03;
        this.bobberGroup.position.set(
          this.bobberPos.x,
          waveY + dip,
          this.bobberPos.z
        );
        const ripScale =
          this.fishingState === 'bite'
            ? 1.5 + ((elapsed * 2.5) % 1.8) * 1.4
            : 1 + Math.sin(elapsed * 2.4) * 0.25;
        this.bobberRipple.scale.setScalar(ripScale);
        this.bobberRipple.position.y = waveY + 0.04;

        // Update fishing line from rod tip in world space to bobber
        _v1.set(0.46, 0.22, -1.45).applyMatrix4(this.camera.matrixWorld);
        const lPos = this.fishingLine.geometry.attributes.position as THREE.BufferAttribute;
        lPos.setXYZ(0, _v1.x, _v1.y, _v1.z);
        lPos.setXYZ(
          1,
          this.bobberGroup.position.x,
          this.bobberGroup.position.y + 0.16,
          this.bobberGroup.position.z
        );
        lPos.needsUpdate = true;
      }
    }

    // Subtle warm flame flicker for lit lanterns, furnaces & campfires (stronger glow in true night)
    const sunSin = Math.sin((this.timeOfDay - 0.25) * Math.PI * 2);

    // Idle boats gently bob on waves when moored
    for (const bv of this.boats.values()) {
      if (this.activeBoatId === bv.data.id) continue;
      const stormM = 1 + this.waterUniforms.uStorm.value;
      const waveY = getWaterSurfaceY(bv.data.x, bv.data.z, elapsed, stormM);
      bv.group.position.set(bv.data.x, waveY, bv.data.z);
      bv.hullGroup.rotation.z = Math.sin(elapsed * 1.7 + bv.data.x) * (0.03 + this.waterUniforms.uStorm.value * 0.045);
      bv.deckBuildsGroup.rotation.z = bv.hullGroup.rotation.z;
    }

    // Dynamic Weather, Night Skeletons, Wild Fauna, Farm Livestock, Horses, Sharks, Remote Players & Blood Decals
    this.updateWeather(dt);
    this.updateSkeletons(dt, elapsed, sunSin);
    this.updateAnimals(dt, elapsed, sunSin);
    this.updateLivestock(dt, elapsed);
    this.updateHorses(dt, elapsed);
    this.updateSharks(dt, elapsed);
    this.tickMobNetworkSync(dt);
    this.updateArrowsAndTraps(dt);
    this.updateCannonballs(dt);
    this.updatePirateShips(dt, elapsed);
    this.updateTitans(dt, elapsed);
    this.updatePistolBullets(dt);
    this.updateCoopPings(dt, elapsed);

    for (const rp of this.remotePlayers.values()) {
      if (rp.state.isSailing && rp.state.sailingBoatId) {
        const bv = this.boats.get(rp.state.sailingBoatId);
        if (bv) {
          const sp = this.getBoatSeatWorldPos(bv, rp.state.boatSeatIndex ?? 0, _v1);
          rp.state.x = sp.x;
          rp.state.y = sp.y;
          rp.state.z = sp.z;
          rp.group.position.copy(sp);
        }
      }
      updateRemotePlayerVisual(rp, rp.state, this.roomMode === 'pvp', dt);
    }

    for (let i = this.bloodDecals.length - 1; i >= 0; i--) {
      const d = this.bloodDecals[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        d.mesh.geometry.dispose();
        (d.mesh.material as THREE.Material).dispose();
        this.bloodDecals.splice(i, 1);
      } else {
        const baseOp = d.inWater ? 0.56 : 0.78;
        (d.mesh.material as THREE.MeshBasicMaterial).opacity =
          baseOp * Math.max(0, d.life / d.maxLife);
      }
    }

    const nightBoost = THREE.MathUtils.clamp(1.0 + (0.25 - sunSin) * 1.15, 0.9, 2.35);
    for (const l of this.lanterns.values()) {
      if (!l.data.lit) continue;
      const isTorch = l.data.kind === 'standing_torch';
      const flicker =
        1 +
        Math.sin(elapsed * 7.5 + l.flickerSeed) * (isTorch ? 0.1 : 0.06) +
        Math.sin(elapsed * 13.2 + l.flickerSeed * 1.7) * (isTorch ? 0.07 : 0.04);
      l.light.intensity = (isTorch ? 15 : 18) * nightBoost * flicker;
      l.coreMat.emissiveIntensity = (isTorch ? 2.4 : 2.0) * flicker;
      if (l.flame) {
        l.flame.scale.set(
          0.92 + Math.sin(elapsed * 11 + l.flickerSeed) * 0.1,
          0.88 + Math.cos(elapsed * 14 + l.flickerSeed) * 0.15,
          0.92 + Math.cos(elapsed * 9 + l.flickerSeed) * 0.1
        );
      }
    }
    for (const s of this.stations.values()) {
      if (s.data.type !== 'furnace' || !s.light || !s.emberMat) continue;
      const flicker =
        1 +
        Math.sin(elapsed * 8.1 + s.flickerSeed) * 0.08 +
        Math.cos(elapsed * 14.3 + s.flickerSeed) * 0.05;
      s.light.intensity = 11 * nightBoost * flicker;
      s.emberMat.emissiveIntensity = 1.9 * flicker;
    }
    for (const sp of this.survivalProps.values()) {
      if (sp.data.type === 'hunter_totem' && sp.light && sp.coreMat) {
        const seed = sp.flickerSeed ?? 0;
        const pulse = 1 + Math.sin(elapsed * 4.2 + seed) * 0.14;
        sp.light.intensity = 15 * nightBoost * pulse;
        sp.coreMat.emissiveIntensity = 2.1 * pulse;
        if (sp.flame) sp.flame.rotation.y = elapsed * 1.1;
        continue;
      }
      if (sp.data.type === 'smokehouse' && sp.light && sp.coreMat) {
        const smoking = sp.data.timer > 0 && sp.data.fill < 1;
        const seed = sp.flickerSeed ?? 0;
        const flicker = 1 + Math.sin(elapsed * 9.1 + seed) * 0.1;
        sp.light.intensity = (smoking ? 11 : 2.5) * nightBoost * flicker;
        sp.coreMat.emissiveIntensity = (smoking ? 2.2 : 0.25) * flicker;
        continue;
      }
      if (sp.data.type !== 'ward_brazier' || sp.data.fill <= 0.5 || !sp.light || !sp.coreMat) continue;
      const seed = sp.flickerSeed ?? 0;
      const flicker =
        1 +
        Math.sin(elapsed * 8.4 + seed) * 0.1 +
        Math.cos(elapsed * 15.1 + seed) * 0.06;
      sp.light.intensity = 19 * nightBoost * flicker;
      sp.coreMat.emissiveIntensity = 2.4 * flicker;
      if (sp.flame) {
        sp.flame.scale.set(
          0.92 + Math.sin(elapsed * 11 + seed) * 0.1,
          0.88 + Math.cos(elapsed * 14 + seed) * 0.14,
          0.92 + Math.cos(elapsed * 9 + seed) * 0.1
        );
      }
    }
    for (const tc of this.treasureChests.values()) {
      tc.glintMesh.rotation.y += dt * 1.8;
      tc.glintMesh.position.y = 1.05 + Math.sin(elapsed * 2.5) * 0.06;
    }

    this.fireSparkTimer -= dt;
    const emitSpark = this.fireSparkTimer <= 0;
    if (emitSpark) this.fireSparkTimer = 0.28;

    for (const cf of this.campfires.values()) {
      if (!cf.data.lit) continue;
      const f1 =
        1 +
        Math.sin(elapsed * 9.5 + cf.flickerSeed) * 0.14 +
        Math.cos(elapsed * 16.4 + cf.flickerSeed * 1.3) * 0.08;
      cf.flameOuter.scale.set(
        0.92 + Math.sin(elapsed * 11 + cf.flickerSeed) * 0.12,
        0.88 + Math.cos(elapsed * 14 + cf.flickerSeed) * 0.18,
        0.92 + Math.cos(elapsed * 9.8 + cf.flickerSeed) * 0.12
      );
      cf.flameOuter.rotation.y = elapsed * 2.1 + cf.flickerSeed;
      cf.flameInner.scale.set(
        0.9 + Math.cos(elapsed * 13 + cf.flickerSeed) * 0.12,
        0.86 + Math.sin(elapsed * 17 + cf.flickerSeed) * 0.22,
        0.9 + Math.sin(elapsed * 12 + cf.flickerSeed) * 0.12
      );
      cf.light.intensity = 22 * nightBoost * f1;
      cf.emberMat.emissiveIntensity = 1.85 * f1;

      if (emitSpark && !this.isSoftwareGl && this.particles.length < 48) {
        if (Math.hypot(cf.data.x - this.playerPos.x, cf.data.z - this.playerPos.z) < 28) {
          this.spawnParticles(
            new THREE.Vector3(cf.data.x, cf.data.y + 0.55, cf.data.z),
            Math.random() < 0.5 ? '#ff9436' : '#ffd25a',
            1
          );
        }
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 13.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 4;
      p.mesh.scale.setScalar(Math.max(0.01, p.life / p.maxLife));
    }
  }

  private emitSnapshot(): void {
    const { timeLabel, phaseLabel } = this.getTimeLabels();
    const editingVisual = this.editingPieceId ? this.builds.get(this.editingPieceId) : null;
    const activeChest = this.activeChestId ? this.chests.get(this.activeChestId) : null;
    const px = this.playerPos.x;
    const pz = this.playerPos.z;
    const biome = getBiomeAt(px, pz);
    const nearest = getNearestIsland(px, pz);
    const currentBiomeLabel = getBiomeLabel(biome);
    const currentIslandName =
      nearest.dist <= nearest.island.radius + 16 ? nearest.island.name : 'Otwarty Ocean';
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);
    const islandNavTargets = ISLANDS.map((isl) => {
      const dx = isl.cx - px;
      const dz = isl.cz - pz;
      const distance = Math.round(Math.hypot(dx, dz));
      const fwdDot = dx * fwdX + dz * fwdZ;
      const rightDot = dx * rightX + dz * rightZ;
      const relativeAngle = Math.atan2(rightDot, fwdDot);
      return {
        id: isl.id,
        name: isl.name,
        distance,
        relativeAngle,
        isHere: distance <= isl.radius + 16,
      };
    });

    const activeBoat = this.activeBoatId ? this.boats.get(this.activeBoatId) : null;
    const boatTier: BoatTier = activeBoat?.data.tier ?? 1;
    const boatMaxHp = activeBoat?.data.maxHp ?? getBoatMaxHp(boatTier);
    const boatHp = activeBoat?.data.hp ?? boatMaxHp;
    const boatSeatCount = getBoatMaxSeats(boatTier);
    const boatCrewNames: string[] = activeBoat
      ? Array.from({ length: boatSeatCount }, (_, i) => this.getBoatCrewMap(activeBoat.data.id).get(i) ?? '')
      : [];
    const coopPingTargets = this.coopPings.map((cp) => {
      const dx = cp.x - px;
      const dz = cp.z - pz;
      const distance = Math.round(Math.hypot(dx, dz));
      const fwdDot = dx * fwdX + dz * fwdZ;
      const rightDot = dx * rightX + dz * rightZ;
      return {
        id: cp.id,
        senderName: cp.senderName,
        distance,
        relativeAngle: Math.atan2(rightDot, fwdDot),
        label: cp.label,
      };
    });

    this.onSnapshot({
      screen: this.screen,
      inventoryTab: this.inventoryTab,
      slots: this.slots.map((s) => (s ? { ...s } : null)),
      selectedHotbar: this.selectedHotbar,
      activeChestId: this.activeChestId,
      activeChestTier: activeChest?.data.tier ?? 'wood',
      activeChestSlots: activeChest
        ? activeChest.data.slots.map((s) => (s ? { ...s } : null))
        : [],
      hp: this.hp,
      maxHp: this.getMaxHp(),
      hunger: this.hunger,
      thirst: this.thirst,
      stamina: this.stamina,
      warmth: this.warmth,
      wetness: this.wetness,
      armorTier: this.armorTier,
      wellRestedSeconds: Math.ceil(this.wellRestedTimer),
      sharpenSeconds: Math.ceil(this.sharpenTimer),
      isCold: this.isCold,
      isNearWarmth: this.isNearWarmth,
      isSheltered: this.isSheltered,
      oxygen: this.oxygen,
      oceanDrownSeconds: this.oceanDrownTimer,
      isUnderwater: this.isUnderwater,
      isSailing: this.activeBoatId !== null,
      boatThirdPerson: this.boatThirdPerson,
      boatSeatIndex: this.boatSeatIndex,
      boatSeatCount,
      boatCrewNames,
      boatCannonCount: activeBoat?.cannonNodes.length ?? 0,
      boatMaxCannons: getBoatMaxCannons(boatTier),
      cannonballCount: countItem(this.slots, 'cannonball'),
      pistolAmmoCount: countItem(this.slots, 'pistol_ammo'),
      boatAimSide: this.boatAimSide,
      boatCannonCooldown: this.boatCannonCooldown,
      boatSpeedKnots: this.boatSpeedKnots,
      boatTier,
      boatHp,
      boatMaxHp,
      windAngle: this.windAngle,
      windStrength: this.windStrength,
      isRidingHorse: this.activeHorseId !== null,
      horseSpeed: this.horseSpeed,
      woundLevel: this.woundLevel,
      bleedSeverity: this.bleedSeverity,
      woundStabilized: this.woundStabilized,
      strengthMult: this.getStrengthMult(),
      taskSpeedMult: this.getTaskSpeedMult(),
      frostSeverity: this.frostSeverity,
      bloodScentLevel: this.getBloodScentLevel(),
      activeSharkCount: this.sharks.size,
      isLimping: this.woundLevel >= 22 || this.bleedSeverity >= 15,
      damageFlash: this.damageFlash,
      bloodSplatter: this.bloodSplatter,
      lastDamageLabel: this.lastDamageLabel,
      weather: this.weather,
      weatherLabel: WEATHER_LABELS[this.weather],
      currentBiomeLabel,
      currentIslandName,
      islandNavTargets,
      activeSkeletonCount: this.skeletons.size,
      activeAnimalCount: this.animals.size,
      activeLivestockCount: this.livestock.size,
      isCreative: this.isCreative,
      isFlying: this.isFlying,
      isGliding: this.isGliding,
      hasParaglider: this.isCreative || countItem(this.slots, 'paraglider') > 0,
      deathCause: this.deathCause,
      deathStats: this.deathStats,
      isSpawnProtected: this.isSpawnBlockedByLightOrBuild(px, pz),
      isBloodMoon: this.isBloodMoon,
      isBlocking: this.isBlocking,
      isSpyglassZoom: this.isSpyglassZoom,
      isCrouching: this.isCrouching,
      isSprinting: this.isDoubleShiftSprinting,
      arrowCount:
        countItem(this.slots, 'arrow') +
        countItem(this.slots, 'arrow_fire') +
        countItem(this.slots, 'arrow_obsidian'),
      nearbyStations: this.getAvailableStations(),
      activeStation: this.activeStation,
      timeOfDay: this.timeOfDay,
      dayCount: this.dayCount,
      timeLabel,
      phaseLabel,
      buildMode: this.buildMode,
      buildTab: this.buildTab,
      buildPiece: this.buildPiece,
      buildPieceVariant: this.buildPieceVariant,
      buildOtherItem: this.buildOtherItem,
      selectedPrefabId: this.selectedPrefabId,
      selectedDecorId: this.selectedDecorId,
      placedDecorCount: this.decorations.size,
      buildMaterial: this.buildMaterial,
      buildRotation: this.buildRotation,
      buildLevelOffset: this.buildLevelOffset,
      canPlaceBuild: this.ghostValid,
      canCeilingMount: this.propGhostCeiling,
      editingPieceId: this.editingPieceId,
      editingType: editingVisual?.data.type ?? null,
      fishingState: this.fishingState,
      fishingZone: this.fishingZone,
      targetPrompt: this.targetPrompt,
      contextHints: this.contextHints,
      toasts: [...this.toasts],
      showHints: this.showHints,
      muted: sound.muted,
      hasSave: this.hasSavedWorld(),
      lastSavedAt: this.lastSavedAt,
      activeSaveSlot: this.activeSaveSlot,
      saveSlots: this.getSaveSlotsMeta(),
      activeTreasureHunt: this.treasureHunt
        ? (() => {
            const dx = this.treasureHunt!.x - px;
            const dz = this.treasureHunt!.z - pz;
            const distance = Math.round(Math.hypot(dx, dz));
            const fwdDot = dx * fwdX + dz * fwdZ;
            const rightDot = dx * rightX + dz * rightZ;
            return {
              id: this.treasureHunt!.id,
              label: this.treasureHunt!.label,
              x: this.treasureHunt!.x,
              z: this.treasureHunt!.z,
              distance,
              relativeAngle: Math.atan2(rightDot, fwdDot),
            } satisfies ActiveTreasureHunt;
          })()
        : null,
      pirateShipAlert: (() => {
        let best: PirateShipVisual | null = null;
        let bestDist = 170;
        for (const ps of this.pirateShips.values()) {
          const d = Math.hypot(ps.x - px, ps.z - pz);
          if (d < bestDist) {
            bestDist = d;
            best = ps;
          }
        }
        if (!best) return null;
        const dx = best.x - px;
        const dz = best.z - pz;
        const fwdDot = dx * fwdX + dz * fwdZ;
        const rightDot = dx * rightX + dz * rightZ;
        return {
          name: best.name,
          hp: Math.ceil(best.hp),
          maxHp: best.maxHp,
          distance: Math.round(bestDist),
          relativeAngle: Math.atan2(rightDot, fwdDot),
        };
      })(),
      pirateShipsDefeated: this.pirateShipsDefeated,
      activeTitanAlert: this.buildActiveTitanAlert(px, pz, fwdX, fwdZ, rightX, rightZ),
      titanMarkers: this.buildTitanMarkers(px, pz, fwdX, fwdZ, rightX, rightZ),
      stormDistortion: this.stormDistortion,
      burningIntensity: Math.min(1, this.burningTimer / 2.2),
      altarHeartsPlaced: Array.from(this.altarHeartsPlaced),
      pointerLocked: this.pointerLocked,
      isMultiplayer: this.isMultiplayer,
      isConnectingRoom: this.isConnectingRoom,
      roomError: this.roomError,
      roomCode: this.roomCode,
      roomName: this.roomName,
      roomMode: this.roomMode,
      localPlayerId: this.localPlayerId,
      localPlayerName: this.localPlayerName,
      localTeam: this.localTeam,
      localKills: this.localKills,
      localDeaths: this.localDeaths,
      remotePlayers: Array.from(this.remotePlayers.values()).map((rp) => ({ ...rp.state })),
      coopPings: coopPingTargets,
      chatMessages: [...this.chatMessages],
      chatOpen: this.chatOpen,
      availableRooms: [...this.availableRooms],
      resourceTotals: {
        wood: countItem(this.slots, 'wood'),
        stone: countItem(this.slots, 'stone'),
        coal: countItem(this.slots, 'coal'),
        copper: countItem(this.slots, 'copper'),
        iron: countItem(this.slots, 'iron'),
        gold: countItem(this.slots, 'gold'),
      },
      achievements: {
        unlocked: [...this.achievements.unlocked],
        stats: { ...this.achievements.stats },
      },
      upgrades: {
        xp: this.upgrades.xp,
        level: this.upgrades.level,
        skillPoints: this.upgrades.skillPoints,
        unlocked: [...this.upgrades.unlocked],
      },
      xpForNextLevel: getXpRequiredForLevel(this.upgrades.level),
      mechanics: { ...this.mechanics },
      discoveredIslands: Array.from(this.discoveredIslands),
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const elapsed = now * 0.001;
    this.elapsedSeconds = elapsed;

    if (this.screen === 'title') {
      this.titleOrbitAngle += dt * 0.085;
      const r = 68;
      this.camera.position.set(
        Math.cos(this.titleOrbitAngle) * r,
        25 + Math.sin(elapsed * 0.35) * 1.8,
        Math.sin(this.titleOrbitAngle) * r
      );
      this.camera.lookAt(0, 4.5, -2);
      this.handRoot.visible = false;
      this.isUnderwater = false;
      this.waterUniforms.uTime.value = elapsed;
      this.updateSkyAndLights(dt);
    } else if (this.screen === 'playing') {
      this.handRoot.visible = true;
      this.updatePlayer(dt);
      this.updateWorldEntities(dt, elapsed);
      this.updateSkyAndLights(dt);
      this.updateBuildGhost();

      this.updateBlueprintConstruction(dt);

      this.raycastTimer += dt;
      if (this.raycastTimer >= 0.08) {
        this.raycastTimer = 0;
        this.updateTargetPrompt();
      }

      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.14) {
        this.hudSyncTimer = 0;
        this.emitSnapshot();
      }

      this.autoSaveTimer += dt;
      if (this.autoSaveTimer >= 20) {
        this.autoSaveTimer = 0;
        this.saveToStorage(true);
      }
    } else {
      // Inventory or Paused: keep world waves alive softly
      this.waterUniforms.uTime.value = elapsed;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.exitPointerLock();

    window.removeEventListener('resize', this.handleResizeBound);
    window.removeEventListener('keydown', this.handleKeyDownBound);
    window.removeEventListener('keyup', this.handleKeyUpBound);
    window.removeEventListener('mousemove', this.handleMouseMoveBound);
    window.removeEventListener('mousedown', this.handleMouseDownBound);
    window.removeEventListener('mouseup', this.handleMouseUpBound);
    window.removeEventListener('wheel', this.handleWheelBound);
    this.renderer.domElement.removeEventListener('contextmenu', this.handleContextMenuBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChangeBound);

    this.disconnectRoomSocket();
    this.clearDynamicWorld();
    if (this.kraken) {
      disposeTitanGroup(this.kraken.root);
      this.scene.remove(this.kraken.root);
      this.kraken = null;
    }
    if (this.monstrum) {
      disposeTitanGroup(this.monstrum.root);
      this.scene.remove(this.monstrum.root);
      this.monstrum = null;
    }
    if (this.dragon) {
      disposeTitanGroup(this.dragon.root);
      this.scene.remove(this.dragon.root);
      this.dragon = null;
    }
    if (this.floatingIsland) {
      disposeTitanGroup(this.floatingIsland.root);
      this.scene.remove(this.floatingIsland.root);
      this.floatingIsland = null;
    }
    for (const hd of this.titanHeartDrops) {
      disposeTitanGroup(hd.group);
      this.scene.remove(hd.group);
    }
    this.titanHeartDrops = [];
    for (const db of this.deathDebris) {
      this.scene.remove(db.mesh);
      db.mesh.geometry.dispose();
      (db.mesh.material as THREE.Material).dispose();
    }
    this.deathDebris = [];
    for (const fl of this.flora) {
      disposePropGroup(fl.group);
      this.scene.remove(fl.group);
    }
    this.flora = [];
    this.rainPoints.geometry.dispose();
    (this.rainPoints.material as THREE.Material).dispose();
    this.scene.remove(this.rainPoints);

    if (this.propGhostGroup) {
      disposePropGroup(this.propGhostGroup, true);
      this.scene.remove(this.propGhostGroup);
    }
    disposePropGroup(this.localPlayerRig.group, false);
    this.scene.remove(this.localPlayerRig.group);
    disposePropGroup(this.propGridGroup, true);
    this.scene.remove(this.propGridGroup);
    this.propGridLineMat.dispose();
    this.propGridHighlightMat.dispose();
    this.propGhostMat.dispose();
    this.propGhostOutlineMat.dispose();
    this.textures.dispose();
    this.buildMats.dispose();
    this.particleGeo.dispose();
    this.envRT?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
