import type {
  AnimalSpecies,
  ArmorTier,
  BoatData,
  BuildPieceData,
  CampfireData,
  ChestData,
  FarmPlotData,
  HorseData,
  ItemId,
  LanternData,
  LivestockData,
  PvpTeam,
  StationData,
  SurvivalPropData,
  WeatherType,
} from './types';

export interface MobSyncSkeleton {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  isArmored?: boolean;
  isMoving?: boolean;
}

export interface MobSyncAnimal {
  id: string;
  species: AnimalSpecies;
  x: number;
  y: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  isMoving?: boolean;
}

export interface MobSyncShark {
  id: string;
  x: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
}

export interface MobSyncSnapshot {
  skeletons: MobSyncSkeleton[];
  animals: MobSyncAnimal[];
  sharks: MobSyncShark[];
}

export type RoomMode = 'coop' | 'pvp';

export interface RoomSummary {
  code: string;
  name: string;
  mode: RoomMode;
  playerCount: number;
  maxPlayers: number;
  dayCount: number;
}

export interface RemotePlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  hp: number;
  maxHp: number;
  armorTier: ArmorTier;
  heldItemId: ItemId | null;
  isBlocking: boolean;
  isSailing: boolean;
  sailingBoatId?: string | null;
  boatSeatIndex?: number | null;
  isGliding?: boolean;
  isFlying?: boolean;
  ridingHorseId: string | null;
  swingTick: number;
  team?: PvpTeam;
  kills?: number;
  deaths?: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  system?: boolean;
  timestamp: number;
}

export interface RoomWorldState {
  timeOfDay: number;
  dayCount: number;
  weather: WeatherType;
  nextLockId: number;
  builds: BuildPieceData[];
  chests: ChestData[];
  lanterns: LanternData[];
  stations: StationData[];
  campfires: CampfireData[];
  survivalProps: SurvivalPropData[];
  farms: FarmPlotData[];
  boats: BoatData[];
  horses: HorseData[];
  livestock?: LivestockData[];
  lootedTreasures: string[];
  treesDepleted: Array<{ id: number; state: 'full' | 'stump' | 'removed'; woodLeft: number; stumpLeft: number }>;
  oresRemaining: Array<{ id: number; remaining: number }>;
}

export type ClientToServerMessage =
  | {
      type: 'join_room';
      roomCode: string;
      roomName?: string;
      mode?: RoomMode;
      createIfMissing?: boolean;
      playerName: string;
      clientToken: string;
      initialWorld?: Partial<RoomWorldState>;
      mergeWorld?: Partial<RoomWorldState>;
    }
  | {
      type: 'leave_room';
    }
  | {
      type: 'player:move';
      x: number;
      y: number;
      z: number;
      yaw: number;
      pitch: number;
      hp: number;
      armorTier: ArmorTier;
      heldItemId: ItemId | null;
      isBlocking: boolean;
      isSailing: boolean;
      sailingBoatId?: string | null;
      boatSeatIndex?: number | null;
      isGliding?: boolean;
      isFlying?: boolean;
      ridingHorseId: string | null;
      swingTick: number;
      team?: PvpTeam;
    }
  | {
      type: 'world:upsert_build';
      build: BuildPieceData;
    }
  | {
      type: 'world:remove_build';
      id: string;
    }
  | {
      type: 'world:upsert_chest';
      chest: ChestData;
    }
  | {
      type: 'world:remove_chest';
      id: string;
    }
  | {
      type: 'world:upsert_lantern';
      lantern: LanternData;
    }
  | {
      type: 'world:remove_lantern';
      id: string;
    }
  | {
      type: 'world:upsert_station';
      station: StationData;
    }
  | {
      type: 'world:remove_station';
      id: string;
    }
  | {
      type: 'world:upsert_campfire';
      campfire: CampfireData;
    }
  | {
      type: 'world:remove_campfire';
      id: string;
    }
  | {
      type: 'world:upsert_prop';
      prop: SurvivalPropData;
    }
  | {
      type: 'world:remove_prop';
      id: string;
    }
  | {
      type: 'world:upsert_farm';
      farm: FarmPlotData;
    }
  | {
      type: 'world:remove_farm';
      id: string;
    }
  | {
      type: 'world:upsert_boat';
      boat: BoatData;
    }
  | {
      type: 'world:remove_boat';
      id: string;
    }
  | {
      type: 'world:upsert_horse';
      horse: HorseData;
    }
  | {
      type: 'world:upsert_livestock';
      livestock: LivestockData;
    }
  | {
      type: 'world:remove_livestock';
      id: string;
    }
  | {
      type: 'world:treasure_looted';
      treasureId: string;
    }
  | {
      type: 'world:tree_state';
      tree: { id: number; state: 'full' | 'stump' | 'removed'; woodLeft: number; stumpLeft: number };
    }
  | {
      type: 'world:ore_state';
      ore: { id: number; remaining: number };
    }
  | {
      type: 'world:alloc_lock';
      requestId: string;
    }
  | {
      type: 'player:set_team';
      team: PvpTeam;
    }
  | {
      type: 'cannon:fire';
      boatId: string;
      mountIndex: number;
      ox: number;
      oy: number;
      oz: number;
      vx: number;
      vy: number;
      vz: number;
    }
  | {
      type: 'boat:damage';
      boatId: string;
      damage: number;
    }
  | {
      type: 'pvp:attack';
      targetPlayerId: string;
      damage: number;
      weaponLabel: string;
      isCrit?: boolean;
      knockback?: number;
      woundInflict?: number;
    }
  | {
      type: 'pvp:report_death';
      killerId: string | null;
      killerName: string;
      weaponLabel: string;
    }
  | {
      type: 'coop:heal';
      targetPlayerId: string;
      healHp: number;
      healWound: number;
      itemLabel: string;
    }
  | {
      type: 'coop:ping';
      x: number;
      y: number;
      z: number;
      label: string;
    }
  | {
      type: 'world:mobs_sync';
      mobs: MobSyncSnapshot;
    }
  | {
      type: 'mob:damage';
      mobKind: 'skeleton' | 'animal' | 'shark';
      mobId: string;
      damage: number;
    }
  | {
      type: 'mob:died';
      targetPlayerId: string;
      mobKind: 'skeleton' | 'animal' | 'shark';
      mobId: string;
      species?: AnimalSpecies;
      isArmored?: boolean;
      x: number;
      y: number;
      z: number;
    }
  | {
      type: 'world:sleep_skip';
    }
  | {
      type: 'chat:send';
      text: string;
    };

export type ServerToClientMessage =
  | {
      type: 'room:joined';
      roomCode: string;
      roomName: string;
      mode: RoomMode;
      playerId: string;
      hostPlayerId: string;
      players: RemotePlayerState[];
      world: RoomWorldState;
      chat: ChatMessage[];
    }
  | {
      type: 'room:host';
      hostPlayerId: string;
    }
  | {
      type: 'world:merged';
      senderName: string;
      addedCount: number;
      world: RoomWorldState;
    }
  | {
      type: 'room:error';
      message: string;
    }
  | {
      type: 'room:players';
      players: RemotePlayerState[];
    }
  | {
      type: 'room:env';
      timeOfDay: number;
      dayCount: number;
      weather: WeatherType;
    }
  | {
      type: 'world:upsert_build';
      senderId: string;
      build: BuildPieceData;
    }
  | {
      type: 'world:remove_build';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_chest';
      senderId: string;
      chest: ChestData;
    }
  | {
      type: 'world:remove_chest';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_lantern';
      senderId: string;
      lantern: LanternData;
    }
  | {
      type: 'world:remove_lantern';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_station';
      senderId: string;
      station: StationData;
    }
  | {
      type: 'world:remove_station';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_campfire';
      senderId: string;
      campfire: CampfireData;
    }
  | {
      type: 'world:remove_campfire';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_prop';
      senderId: string;
      prop: SurvivalPropData;
    }
  | {
      type: 'world:remove_prop';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_farm';
      senderId: string;
      farm: FarmPlotData;
    }
  | {
      type: 'world:remove_farm';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_boat';
      senderId: string;
      boat: BoatData;
    }
  | {
      type: 'world:remove_boat';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:upsert_horse';
      senderId: string;
      horse: HorseData;
    }
  | {
      type: 'world:upsert_livestock';
      senderId: string;
      livestock: LivestockData;
    }
  | {
      type: 'world:remove_livestock';
      senderId: string;
      id: string;
    }
  | {
      type: 'world:treasure_looted';
      senderId: string;
      treasureId: string;
    }
  | {
      type: 'world:tree_state';
      senderId: string;
      tree: { id: number; state: 'full' | 'stump' | 'removed'; woodLeft: number; stumpLeft: number };
    }
  | {
      type: 'world:ore_state';
      senderId: string;
      ore: { id: number; remaining: number };
    }
  | {
      type: 'world:lock_allocated';
      requestId: string;
      lockId: number;
    }
  | {
      type: 'cannon:fired';
      shooterId: string;
      shooterName: string;
      boatId: string;
      mountIndex: number;
      ox: number;
      oy: number;
      oz: number;
      vx: number;
      vy: number;
      vz: number;
    }
  | {
      type: 'boat:hit';
      boatId: string;
      hp: number;
      maxHp: number;
      destroyed: boolean;
      attackerName?: string;
    }
  | {
      type: 'pvp:damaged';
      attackerId: string;
      attackerName: string;
      damage: number;
      weaponLabel: string;
      isCrit?: boolean;
      knockback?: number;
      woundInflict?: number;
    }
  | {
      type: 'pvp:killfeed';
      killerName: string;
      victimName: string;
      weaponLabel: string;
    }
  | {
      type: 'coop:healed';
      healerId: string;
      healerName: string;
      healHp: number;
      healWound: number;
      itemLabel: string;
    }
  | {
      type: 'coop:pinged';
      senderId: string;
      senderName: string;
      x: number;
      y: number;
      z: number;
      label: string;
      team: PvpTeam;
    }
  | {
      type: 'world:mobs_sync';
      hostId: string;
      mobs: MobSyncSnapshot;
    }
  | {
      type: 'mob:damage';
      attackerId: string;
      attackerName: string;
      mobKind: 'skeleton' | 'animal' | 'shark';
      mobId: string;
      damage: number;
    }
  | {
      type: 'mob:died';
      mobKind: 'skeleton' | 'animal' | 'shark';
      mobId: string;
      species?: AnimalSpecies;
      isArmored?: boolean;
      x: number;
      y: number;
      z: number;
    }
  | {
      type: 'chat:message';
      message: ChatMessage;
    };
