import type { ChatMessage, RemotePlayerState, RoomMode, RoomSummary } from './netProtocol';
export type { RoomMode };

import type { LiveMechanicsState } from './mechanics';
export type ItemId =
  | 'grass'
  | 'pebble'
  | 'wood'
  | 'stone'
  | 'coal'
  | 'ore_copper'
  | 'ore_iron'
  | 'ore_gold'
  | 'copper'
  | 'iron'
  | 'gold'
  | 'amber'
  | 'pearl'
  | 'ancient_coin'
  | 'bone'
  | 'leather'
  | 'berries'
  | 'herbs'
  | 'mushroom'
  | 'honey'
  | 'raw_meat'
  | 'cooked_meat'
  | 'cooked_fish'
  | 'jerky'
  | 'mushroom_stew'
  | 'herbal_tea'
  | 'bandage'
  | 'water_flask'
  | 'spyglass'
  | 'seeds'
  | 'seeds_gold'
  | 'seeds_rye'
  | 'wheat'
  | 'wheat_gold'
  | 'wheat_rye'
  | 'bread'
  | 'bread_gold'
  | 'bread_rye'
  | 'fish'
  | 'fish_perch'
  | 'fish_carp'
  | 'fish_pike'
  | 'fish_herring'
  | 'fish_cod'
  | 'fish_tuna'
  | 'hatchet'
  | 'axe_stone'
  | 'axe_copper'
  | 'axe_iron'
  | 'pick_starter'
  | 'pick_stone'
  | 'pick_copper'
  | 'pick_iron'
  | 'sword_stone'
  | 'sword_copper'
  | 'sword_iron'
  | 'sword_gold'
  | 'bow'
  | 'arrow'
  | 'torch'
  | 'armor_leather'
  | 'armor_iron'
  | 'armor_fur'
  | 'desert_cloak'
  | 'hoe'
  | 'fishing_rod'
  | 'glass'
  | 'workbench'
  | 'furnace'
  | 'anvil'
  | 'tailor'
  | 'boatyard'
  | 'boat'
  | 'chest'
  | 'chest_copper'
  | 'chest_iron'
  | 'lantern'
  | 'standing_torch'
  | 'campfire'
  | 'bed'
  | 'rain_barrel'
  | 'beehive'
  | 'spike_trap'
  | 'ward_brazier'
  | 'fish_trap'
  | 'drying_rack'
  | 'key'
  | 'paraglider'
  | 'milk'
  | 'wool'
  | 'egg'
  | 'cooked_egg'
  | 'crystal_shard'
  | 'swamp_herb'
  | 'healing_potion'
  | 'whetstone'
  | 'boat_sloop'
  | 'boat_galleon'
  | 'boat_upgrade_2'
  | 'boat_upgrade_3'
  | 'flint'
  | 'resin'
  | 'sulfur'
  | 'obsidian'
  | 'wolf_fang'
  | 'chitin'
  | 'flint_spear'
  | 'sword_obsidian'
  | 'axe_obsidian'
  | 'pick_obsidian'
  | 'resin_torch'
  | 'arrow_fire'
  | 'arrow_obsidian'
  | 'armor_chitin'
  | 'smoked_meat'
  | 'antidote_salve'
  | 'bear_trap'
  | 'smokehouse'
  | 'hunter_totem'
  | 'ship_cannon'
  | 'cannonball'
  | 'pirate_pistol'
  | 'pistol_ammo'
  | 'treasure_map'
  | 'shovel_wood'
  | 'shovel_iron'
  | 'heart_kraken'
  | 'heart_monstrum'
  | 'heart_dragon'
  | 'shield_wood'
  | 'shield_iron'
  | 'shield_spiked'
  | 'shield_aegis'
  | 'shield_dragon'
  | 'bow_recurve'
  | 'bow_long'
  | 'bow_obsidian'
  | 'crossbow_heavy'
  | 'crossbow_repeat'
  | 'pistol_dual'
  | 'pistol_blunderbuss'
  | 'pistol_musket'
  | 'pistol_flare'
  | 'pistol_hand_cannon'
  | 'wm_ballista'
  | 'wm_catapult'
  | 'wm_flamethrower'
  | 'wm_mortar'
  | 'wm_tesla'
  | 'weapon_halberd'
  | 'weapon_warhammer'
  | 'weapon_katana'
  | 'weapon_scythe'
  | 'weapon_trident';

export type StationType = 'workbench' | 'furnace' | 'anvil' | 'tailor' | 'boatyard';
export type ChestTier = 'wood' | 'copper' | 'iron';
export type BoatTier = 1 | 2 | 3;
export type BuildTab = 'structures' | 'other' | 'prefabs' | 'decor';
export type SurvivalPropType =
  | 'bed'
  | 'rain_barrel'
  | 'beehive'
  | 'spike_trap'
  | 'ward_brazier'
  | 'fish_trap'
  | 'drying_rack'
  | 'bear_trap'
  | 'smokehouse'
  | 'hunter_totem';
export type PlaceableBuildId =
  | 'workbench'
  | 'furnace'
  | 'anvil'
  | 'tailor'
  | 'boatyard'
  | 'boat'
  | 'chest'
  | 'chest_copper'
  | 'chest_iron'
  | 'lantern'
  | 'standing_torch'
  | 'campfire'
  | 'bed'
  | 'rain_barrel'
  | 'beehive'
  | 'spike_trap'
  | 'ward_brazier'
  | 'fish_trap'
  | 'drying_rack'
  | 'boat_sloop'
  | 'boat_galleon'
  | 'bear_trap'
  | 'smokehouse'
  | 'hunter_totem'
  | 'ship_cannon';

export type WheatVariety = 'wheat' | 'wheat_gold' | 'wheat_rye';
export type PieceVariant = 0 | 1 | 2;
export type WeatherType = 'clear' | 'breeze' | 'rain' | 'storm' | 'snow';
export type AnimalSpecies = 'boar' | 'wolf' | 'crab' | 'scorpion' | 'guardian';
export type LivestockSpecies = 'cow' | 'sheep' | 'chicken' | 'pig';
export type HorseCoat = 'chestnut' | 'bay' | 'white' | 'black';
export type ArmorTier = 0 | 1 | 2 | 3 | 4 | 5;
export type PvpTeam = 'none' | 'red' | 'blue';
export type BoatCannonSide = 'bow' | 'port' | 'starboard';

export interface BoatCannonSlot {
  mountIndex: number;
  side: BoatCannonSide;
}

export type SkeletonType =
  | 'normal'
  | 'armored'
  | 'archer'
  | 'pirate'
  | 'berserker'
  | 'frost'
  | 'pyro'
  | 'giant';

export type UpgradeBranchId =
  | 'survival'
  | 'gathering'
  | 'combat'
  | 'exploration'
  | 'ranged'
  | 'naval'
  | 'farming'
  | 'building'
  | 'frostfire'
  | 'fortune';

export type UpgradeId = string;

export interface UpgradeTreeState {
  xp: number;
  level: number;
  skillPoints: number;
  unlocked: UpgradeId[];
}

export type AchievementId =
  | 'first_harvest'
  | 'lumberjack'
  | 'miner'
  | 'builder'
  | 'locksmith'
  | 'farmer'
  | 'angler'
  | 'craftsman'
  | 'blacksmith'
  | 'skeleton_slayer'
  | 'treasure_hunter'
  | 'shipwright'
  | 'hunter'
  | 'archer'
  | 'botanist'
  | 'camp_chef'
  | 'rested_soul'
  | 'storm_survivor'
  | 'parry_master'
  | 'treasure_seeker'
  | 'protector'
  | 'horse_rider'
  | 'explorer'
  | 'master_sailor'
  | 'skill_seeker'
  | 'ruins_conqueror'
  | 'grand_archipelago';

export interface AchievementState {
  unlocked: AchievementId[];
  stats: {
    foraged: number;
    woodChopped: number;
    oresMined: number;
    buildsPlaced: number;
    locksInstalled: number;
    cropsHarvested: number;
    fishCaught: number;
    itemsCrafted: number;
    metalGearCrafted: number;
    skeletonsSlain: number;
    valuablesFound: number;
    boatsSailed: number;
    animalsHunted: number;
    bowHits: number;
    floraPicked: number;
    mealsCooked: number;
    nightsSlept: number;
    daysSurvived: number;
    attacksBlocked: number;
    treasuresOpened: number;
    wardsBuilt: number;
    horsesRidden: number;
    islandsDiscovered: number;
    boatsUpgraded: number;
    upgradesUnlocked: number;
    guardiansSlain: number;
  };
}

export interface ContextKeyHint {
  key: string;
  label: string;
  highlight?: boolean;
}

export type ItemCategory = 'resource' | 'tool' | 'weapon' | 'food' | 'placeable' | 'key' | 'armor';

export interface ItemDefinition {
  id: ItemId;
  name: string;
  description: string;
  category: ItemCategory;
  stackable: boolean;
  maxStack: number;
  woodPower?: number;
  rockPower?: number;
  swordDamage?: number;
  bowDamage?: number;
  bowSpeedMult?: number;
  pistolDamage?: number;
  blockMult?: number;
  thornsDamage?: number;
  lifestealHit?: number;
  weaponKind?: 'shield' | 'bow' | 'crossbow' | 'pistol' | 'war_machine' | 'melee';
  weaponReach?: number;
  armorTier?: ArmorTier;
  hungerRestore?: number;
  thirstRestore?: number;
  healthRestore?: number;
  warmthRestore?: number;
  staminaRestore?: number;
}

export interface InventorySlot {
  itemId: ItemId;
  count: number;
  charges?: number;
  lockId?: number;
  keyColor?: string;
  keyColorName?: string;
}

export interface CraftingIngredient {
  itemId: ItemId;
  count: number;
}

export type RecipeGroup =
  | 'stations'
  | 'smelt'
  | 'wood_tools'
  | 'pickaxes'
  | 'weapons'
  | 'armor'
  | 'building'
  | 'cooking'
  | 'survival';

export interface CraftingRecipe {
  id: string;
  outputId: ItemId;
  outputCount: number;
  group: RecipeGroup;
  ingredients: CraftingIngredient[];
  statNote: string;
  requiredStation?: StationType;
}

export type OreType = 'coal' | 'copper' | 'iron' | 'gold' | 'sulfur' | 'obsidian';

export type BuildPieceType =
  | 'wall'
  | 'window_wall'
  | 'door_wall'
  | 'fence'
  | 'grate'
  | 'half_wall'
  | 'arch'
  | 'pillar'
  | 'gable'
  | 'gate'
  | 'dock'
  | 'trapdoor'
  | 'floor'
  | 'ramp'
  | 'stairs'
  | 'roof'
  | 'balcony'
  | 'palisade'
  | 'ladder';
export type BuildMaterial = 'wood' | 'stone' | 'metal';

export interface DoorState {
  hasDoor: boolean;
  /** Which column (0, 1, 2) holds the door opening in a 3x3 wall */
  doorCol: number;
  isOpen: boolean;
  openProgress: number;
  lockId: number | null;
  keyColor: string | null;
  keyColorName: string | null;
  /** True when the owner left the key inserted inside the lock */
  keyInserted: boolean;
  /** Prepared for future co-op ownership verification */
  ownerId: string | null;
}

export interface BuildPieceData {
  id: string;
  gx: number;
  gy: number;
  gz: number;
  type: BuildPieceType;
  rotation: number; // 0, 1, 2, 3 (multiples of 90 deg)
  material: BuildMaterial;
  /** Style variant for fences, grates & new architectural pieces (0, 1, 2) */
  variant?: PieceVariant;
  hp: number;
  maxHp: number;
  /** 3x3 mask for wall/floor/ramp (length 9), 2x2 mask for roof (length 4). true = edited/cut/raised */
  editMask: boolean[];
  /** Tile indices (0..8) of cut wall window slots filled with glass panes */
  glassWindows?: number[];
  /** Optional world base Y for smooth foundation snapping on uneven terrain */
  baseYOffset?: number;
  /** True while placed as a translucent blueprint sketch awaiting hold-[E] construction */
  isBlueprint?: boolean;
  /** Progress 0..1 while constructing a blueprint sketch */
  buildProgress?: number;
  door: DoorState;
}

export interface ChestData {
  id: string;
  tier?: ChestTier;
  x: number;
  y: number;
  z: number;
  rotY: number;
  slots: (InventorySlot | null)[];
  hp?: number;
  maxHp?: number;
}

export interface LanternData {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  lit: boolean;
  mount?: 'floor' | 'ceiling';
  kind?: 'lantern' | 'standing_torch';
  hp?: number;
  maxHp?: number;
}

export interface StationData {
  id: string;
  type: StationType;
  x: number;
  y: number;
  z: number;
  rotY: number;
  hp?: number;
  maxHp?: number;
}

export interface CampfireData {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  lit: boolean;
  hp?: number;
  maxHp?: number;
}

export interface SurvivalPropData {
  id: string;
  type: SurvivalPropType;
  x: number;
  y: number;
  z: number;
  rotY: number;
  /** Water level 0..100 for rain_barrel, honey 0..3 for beehive, fish 0..3 for fish_trap, 0/1 lit for ward_brazier, durability for trap */
  fill: number;
  timer: number;
  hp?: number;
  maxHp?: number;
}

export interface BoatDeckBuildData {
  id: string;
  kind: 'piece' | 'station' | 'chest' | 'lantern' | 'campfire' | 'prop';
  itemId?: ItemId;
  buildType?: BuildPieceType;
  material?: BuildMaterial;
  variant?: PieceVariant;
  lx: number;
  ly: number;
  lz: number;
  rotY: number;
}

export interface BoatData {
  id: string;
  tier?: BoatTier;
  x: number;
  z: number;
  rotY: number;
  hp?: number;
  maxHp?: number;
  ownerId?: string | null;
  team?: PvpTeam;
  cannons?: BoatCannonSlot[];
  deckBuilds?: BoatDeckBuildData[];
}

export interface HorseData {
  id: string;
  coat: HorseCoat;
  x: number;
  z: number;
  rotY: number;
  tamed: boolean;
  ownerId: string | null;
  riderId: string | null;
  hp: number;
  maxHp: number;
}

export interface LivestockData {
  id: string;
  species: LivestockSpecies;
  x: number;
  z: number;
  rotY: number;
  tamed: boolean;
  isBaby: boolean;
  growth: number; // 0..1
  fedTimer: number;
  produceTimer: number;
  hp: number;
  maxHp: number;
}

export interface DeathStats {
  daysSurvived: number;
  skeletonsSlain: number;
  buildsPlaced: number;
  animalsHunted: number;
}

export interface TreeSaveData {
  id: number;
  woodLeft: number;
  stumpLeft: number;
  state: 'full' | 'stump' | 'removed';
  regrowTimer: number;
}

export interface OreSaveData {
  id: number;
  remaining: number;
}

export interface FarmPlotData {
  id: string;
  x: number;
  y: number;
  z: number;
  state: 'tilled' | 'growing' | 'mature';
  cropType?: WheatVariety;
  growth: number; // 0..1
}

export interface WorldSaveData {
  version: number;
  savedAt: number;
  player: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
    hp?: number;
    hunger: number;
    thirst?: number;
    stamina?: number;
    warmth?: number;
    wetness?: number;
    armorTier?: ArmorTier;
    wellRestedTimer?: number;
    woundLevel?: number;
    bleedSeverity?: number;
    woundStabilized?: boolean;
    selectedHotbar: number;
  };
  slots: (InventorySlot | null)[];
  nextLockId: number;
  timeOfDay: number; // 0..1 (0.25 = dawn, 0.5 = noon, 0.75 = dusk, 0 = midnight)
  dayCount: number;
  weather?: WeatherType;
  weatherTimer?: number;
  trees: TreeSaveData[];
  ores: OreSaveData[];
  builds: BuildPieceData[];
  farms: FarmPlotData[];
  chests?: ChestData[];
  lanterns?: LanternData[];
  stations?: StationData[];
  campfires?: CampfireData[];
  survivalProps?: SurvivalPropData[];
  boats?: BoatData[];
  horses?: HorseData[];
  livestock?: LivestockData[];
  isCreative?: boolean;
  lootedTreasures?: string[];
  achievements?: AchievementState;
  upgrades?: UpgradeTreeState;
  discoveredIslands?: string[];
  sharpenTimer?: number;
  decorations?: Array<{
    id: string;
    decorId: string;
    x: number;
    y: number;
    z: number;
    rotY: number;
  }>;
}

export interface TargetPrompt {
  title: string;
  detail?: string;
  action?: string;
  secondaryAction?: string;
  progress?: number; // 0..1 optional bar (e.g. tree HP, ore left, wheat growth)
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'gain' | 'warn' | 'gold';
}

export type GameScreen = 'title' | 'playing' | 'inventory' | 'chest' | 'station' | 'paused' | 'dead' | 'victory';
export type InventoryTab = 'backpack' | 'crafting' | 'upgrades' | 'mechanics' | 'achievements';

export interface IslandNavTarget {
  id: string;
  name: string;
  distance: number;
  relativeAngle: number; // radians relative to camera forward (-PI..PI, 0 = straight ahead)
  isHere: boolean;
}

export interface HudSnapshot {
  screen: GameScreen;
  inventoryTab: InventoryTab;
  slots: (InventorySlot | null)[];
  selectedHotbar: number;
  activeChestId: string | null;
  activeChestTier: ChestTier;
  activeChestSlots: (InventorySlot | null)[];
  hp: number;
  maxHp: number;
  hunger: number;
  thirst: number;
  stamina: number;
  warmth: number;
  wetness: number;
  armorTier: ArmorTier;
  wellRestedSeconds: number;
  sharpenSeconds: number;
  isCold: boolean;
  isNearWarmth: boolean;
  isSheltered: boolean;
  isSpawnProtected: boolean;
  isBloodMoon: boolean;
  isBlocking: boolean;
  isSpyglassZoom: boolean;
  isCrouching: boolean;
  isSprinting: boolean;
  oxygen: number;
  oceanDrownSeconds: number;
  isUnderwater: boolean;
  isSailing: boolean;
  boatThirdPerson: boolean;
  boatSeatIndex: number;
  boatSeatCount: number;
  boatCrewNames: string[];
  boatCannonCount: number;
  boatMaxCannons: number;
  cannonballCount: number;
  pistolAmmoCount: number;
  boatAimSide: BoatCannonSide | null;
  boatCannonCooldown: number;
  boatSpeedKnots: number;
  boatTier: BoatTier;
  boatHp: number;
  boatMaxHp: number;
  windAngle: number;
  windStrength: number;
  isRidingHorse: boolean;
  horseSpeed: number;
  woundLevel: number;
  bleedSeverity: number;
  woundStabilized: boolean;
  strengthMult: number;
  taskSpeedMult: number;
  frostSeverity: number;
  bloodScentLevel: number;
  activeSharkCount: number;
  isLimping: boolean;
  damageFlash: number;
  bloodSplatter: number;
  lastDamageLabel: string | null;
  weather: WeatherType;
  weatherLabel: string;
  currentBiomeLabel: string;
  currentIslandName: string;
  islandNavTargets: IslandNavTarget[];
  nearbyStations: StationType[];
  activeStation: StationType | null;
  timeOfDay: number;
  dayCount: number;
  timeLabel: string;
  phaseLabel: string;
  activeSkeletonCount: number;
  activeAnimalCount: number;
  activeLivestockCount: number;
  arrowCount: number;
  isCreative: boolean;
  isFlying: boolean;
  isGliding: boolean;
  hasParaglider: boolean;
  deathCause: string | null;
  deathStats: DeathStats | null;
  buildMode: boolean;
  buildTab: BuildTab;
  buildPiece: BuildPieceType;
  buildPieceVariant: PieceVariant;
  buildOtherItem: PlaceableBuildId;
  selectedPrefabId: string;
  selectedDecorId: string;
  placedDecorCount: number;
  buildMaterial: BuildMaterial;
  buildRotation: number;
  buildLevelOffset: number;
  canPlaceBuild: boolean;
  canCeilingMount: boolean;
  editingPieceId: string | null;
  editingType: BuildPieceType | null;
  fishingState: 'idle' | 'casting' | 'waiting' | 'bite';
  fishingZone: 'lake' | 'ocean' | null;
  targetPrompt: TargetPrompt | null;
  contextHints: ContextKeyHint[];
  toasts: ToastMessage[];
  showHints: boolean;
  muted: boolean;
  hasSave: boolean;
  lastSavedAt: number | null;
  activeSaveSlot: number;
  saveSlots: SaveSlotMeta[];
  activeTreasureHunt: ActiveTreasureHunt | null;
  pirateShipAlert: {
    name: string;
    hp: number;
    maxHp: number;
    distance: number;
    relativeAngle: number;
  } | null;
  pirateShipsDefeated: number;
  activeTitanAlert: {
    id: 'kraken' | 'monstrum' | 'dragon';
    name: string;
    subtitle: string;
    hp: number;
    maxHp: number;
    distance: number;
    relativeAngle: number;
    tentaclesAlive?: number;
    helperActive?: boolean;
  } | null;
  titanMarkers: {
    id: 'kraken' | 'monstrum' | 'dragon';
    name: string;
    distance: number;
    relativeAngle: number;
    hpPct: number;
  }[];
  stormDistortion: number;
  burningIntensity: number;
  altarHeartsPlaced: ('kraken' | 'monstrum' | 'dragon')[];
  pointerLocked: boolean;
  achievements: AchievementState;
  upgrades: UpgradeTreeState;
  xpForNextLevel: number;
  mechanics?: LiveMechanicsState;
  discoveredIslands: string[];
  isMultiplayer: boolean;
  isConnectingRoom: boolean;
  roomError: string | null;
  roomCode: string | null;
  roomName: string | null;
  roomMode: RoomMode;
  localPlayerId: string;
  localPlayerName: string;
  localTeam: PvpTeam;
  localKills: number;
  localDeaths: number;
  remotePlayers: RemotePlayerState[];
  coopPings: {
    id: string;
    senderName: string;
    distance: number;
    relativeAngle: number;
    label: string;
  }[];
  chatMessages: ChatMessage[];
  chatOpen: boolean;
  availableRooms: RoomSummary[];
  resourceTotals: {
    wood: number;
    stone: number;
    coal: number;
    copper: number;
    iron: number;
    gold: number;
  };
}

export interface SaveSlotMeta {
  slot: number;
  exists: boolean;
  savedAt: number | null;
  dayCount: number;
  hp: number;
  buildsCount: number;
  boatsCount: number;
  isCreative: boolean;
}

export interface ActiveTreasureHunt {
  id: string;
  label: string;
  x: number;
  z: number;
  distance: number;
  relativeAngle: number;
}
