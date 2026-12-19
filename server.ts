import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  BuildPieceData,
  CampfireData,
  ChestData,
  FarmPlotData,
  HorseData,
  LanternData,
  LivestockData,
  PvpTeam,
  StationData,
  SurvivalPropData,
  WeatherType,
  BoatData,
} from './src/game/types.ts';
import type {
  ChatMessage,
  ClientToServerMessage,
  RemotePlayerState,
  RoomMode,
  RoomSummary,
  RoomWorldState,
  ServerToClientMessage,
} from './src/game/netProtocol.ts';

const PORT = Number(process.env.PORT ?? 3000);
const MAX_PLAYERS_PER_ROOM = 8;
const ROOM_IDLE_TTL_MS = 20 * 60 * 1000;

interface PlayerConnection {
  ws: WebSocket;
  playerId: string;
  playerName: string;
  roomCode: string | null;
  lastPvpAt: number;
  lastChatAt: number;
}

interface InternalRoomState {
  code: string;
  name: string;
  mode: RoomMode;
  hostPlayerId: string | null;
  createdAt: number;
  lastActiveAt: number;
  timeOfDay: number;
  dayCount: number;
  weather: WeatherType;
  weatherTimer: number;
  nextLockId: number;
  builds: Map<string, BuildPieceData>;
  chests: Map<string, ChestData>;
  lanterns: Map<string, LanternData>;
  stations: Map<string, StationData>;
  campfires: Map<string, CampfireData>;
  survivalProps: Map<string, SurvivalPropData>;
  farms: Map<string, FarmPlotData>;
  boats: Map<string, BoatData>;
  horses: Map<string, HorseData>;
  livestock: Map<string, LivestockData>;
  lootedTreasures: Set<string>;
  treesDepleted: Map<number, { id: number; state: 'full' | 'stump' | 'removed'; woodLeft: number; stumpLeft: number }>;
  oresRemaining: Map<number, { id: number; remaining: number }>;
  players: Map<string, RemotePlayerState>;
  connections: Map<string, PlayerConnection>;
  chat: ChatMessage[];
}

function sanitizeText(raw: unknown, maxLen: number, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/\s+/g, ' ');
  return cleaned.length > 0 ? cleaned.slice(0, maxLen) : fallback;
}

function normalizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}

function isFiniteRange(n: unknown, min: number, max: number): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
}

function clampNum(n: unknown, fallback: number, min: number, max: number): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function derivePlayerId(clientToken: unknown): string {
  const raw = typeof clientToken === 'string' && clientToken.length >= 6
    ? clientToken
    : crypto.randomUUID();
  const digest = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 14);
  return `pl_${digest}`;
}

function createInitialHorses(): HorseData[] {
  return [
    { id: 'horse_1', coat: 'chestnut', x: -34, z: 36, rotY: 0.4, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_2', coat: 'bay', x: 38, z: 18, rotY: 2.1, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_3', coat: 'white', x: -58, z: -6, rotY: 1.2, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_4', coat: 'black', x: 8, z: -56, rotY: -0.9, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_5', coat: 'chestnut', x: -528, z: 280, rotY: 0.8, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_6', coat: 'white', x: -460, z: 410, rotY: -1.7, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_7', coat: 'black', x: 494, z: 418, rotY: 1.1, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_8', coat: 'bay', x: -460, z: -386, rotY: -0.6, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_9', coat: 'black', x: 44, z: 650, rotY: 0.3, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_10', coat: 'white', x: -776, z: -48, rotY: -1.2, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
    { id: 'horse_11', coat: 'chestnut', x: 796, z: 32, rotY: 2.0, tamed: false, ownerId: null, riderId: null, hp: 110, maxHp: 110 },
  ];
}

function createInitialLivestock(): LivestockData[] {
  return [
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
}

const rooms = new Map<string, InternalRoomState>();

function createRoom(code: string, name: string, mode: RoomMode, initialWorld?: Partial<RoomWorldState>): InternalRoomState {
  const room: InternalRoomState = {
    code,
    name,
    mode,
    hostPlayerId: null,
    createdAt: Date.now(),
    lastActiveAt: Date.now(),
    timeOfDay: clampNum(initialWorld?.timeOfDay, 0.39, 0, 1),
    dayCount: Math.max(1, Math.round(clampNum(initialWorld?.dayCount, 1, 1, 9999))),
    weather:
      initialWorld?.weather === 'clear' ||
      initialWorld?.weather === 'breeze' ||
      initialWorld?.weather === 'rain' ||
      initialWorld?.weather === 'storm' ||
      initialWorld?.weather === 'snow'
        ? initialWorld.weather
        : 'clear',
    weatherTimer: 95,
    nextLockId: Math.max(1, Math.round(clampNum(initialWorld?.nextLockId, 1, 1, 100000))),
    builds: new Map(),
    chests: new Map(),
    lanterns: new Map(),
    stations: new Map(),
    campfires: new Map(),
    survivalProps: new Map(),
    farms: new Map(),
    boats: new Map(),
    horses: new Map(),
    livestock: new Map(),
    lootedTreasures: new Set(Array.isArray(initialWorld?.lootedTreasures) ? initialWorld.lootedTreasures.slice(0, 32) : []),
    treesDepleted: new Map(),
    oresRemaining: new Map(),
    players: new Map(),
    connections: new Map(),
    chat: [],
  };

  if (Array.isArray(initialWorld?.builds)) {
    for (const b of initialWorld.builds.slice(0, 1500)) {
      if (b && typeof b.id === 'string') room.builds.set(b.id, b);
    }
  }
  if (Array.isArray(initialWorld?.chests)) {
    for (const c of initialWorld.chests.slice(0, 200)) {
      if (c && typeof c.id === 'string') room.chests.set(c.id, c);
    }
  }
  if (Array.isArray(initialWorld?.lanterns)) {
    for (const l of initialWorld.lanterns.slice(0, 300)) {
      if (l && typeof l.id === 'string') room.lanterns.set(l.id, l);
    }
  }
  if (Array.isArray(initialWorld?.stations)) {
    for (const s of initialWorld.stations.slice(0, 150)) {
      if (s && typeof s.id === 'string') room.stations.set(s.id, s);
    }
  }
  if (Array.isArray(initialWorld?.campfires)) {
    for (const cf of initialWorld.campfires.slice(0, 150)) {
      if (cf && typeof cf.id === 'string') room.campfires.set(cf.id, cf);
    }
  }
  if (Array.isArray(initialWorld?.survivalProps)) {
    for (const sp of initialWorld.survivalProps.slice(0, 300)) {
      if (sp && typeof sp.id === 'string') room.survivalProps.set(sp.id, sp);
    }
  }
  if (Array.isArray(initialWorld?.farms)) {
    for (const f of initialWorld.farms.slice(0, 400)) {
      if (f && typeof f.id === 'string') room.farms.set(f.id, f);
    }
  }
  if (Array.isArray(initialWorld?.boats)) {
    for (const bt of initialWorld.boats.slice(0, 60)) {
      if (bt && typeof bt.id === 'string') room.boats.set(bt.id, bt);
    }
  }
  const horsesList =
    Array.isArray(initialWorld?.horses) && initialWorld.horses.length > 0
      ? initialWorld.horses.slice(0, 24)
      : createInitialHorses();
  for (const h of horsesList) {
    if (h && typeof h.id === 'string') {
      room.horses.set(h.id, { ...h, riderId: null });
    }
  }
  const livestockList =
    Array.isArray(initialWorld?.livestock) && initialWorld.livestock.length > 0
      ? initialWorld.livestock.slice(0, 60)
      : createInitialLivestock();
  for (const lv of livestockList) {
    if (lv && typeof lv.id === 'string') {
      room.livestock.set(lv.id, lv);
    }
  }

  rooms.set(code, room);
  return room;
}

function serializeRoomWorld(room: InternalRoomState): RoomWorldState {
  return {
    timeOfDay: room.timeOfDay,
    dayCount: room.dayCount,
    weather: room.weather,
    nextLockId: room.nextLockId,
    builds: Array.from(room.builds.values()),
    chests: Array.from(room.chests.values()),
    lanterns: Array.from(room.lanterns.values()),
    stations: Array.from(room.stations.values()),
    campfires: Array.from(room.campfires.values()),
    survivalProps: Array.from(room.survivalProps.values()),
    farms: Array.from(room.farms.values()),
    boats: Array.from(room.boats.values()),
    horses: Array.from(room.horses.values()),
    livestock: Array.from(room.livestock.values()),
    lootedTreasures: Array.from(room.lootedTreasures),
    treesDepleted: Array.from(room.treesDepleted.values()),
    oresRemaining: Array.from(room.oresRemaining.values()),
  };
}

function mergeWorldIntoRoom(
  room: InternalRoomState,
  merge: Partial<RoomWorldState>,
  playerId: string
): number {
  let added = 0;
  const tagId = (rawId: string, existing: Map<string, unknown>): string => {
    const clean = rawId.slice(0, 64);
    if (!existing.has(clean)) return clean;
    return `${playerId}_${clean}`.slice(0, 80);
  };

  if (Array.isArray(merge.builds)) {
    const existingKeys = new Set(
      Array.from(room.builds.values()).map((b) => `${b.type}:${b.gx}:${b.gy}:${b.gz}:${b.rotation}`)
    );
    for (const b of merge.builds.slice(0, 400)) {
      if (!b || typeof b.id !== 'string') continue;
      const key = `${b.type}:${b.gx}:${b.gy}:${b.gz}:${b.rotation}`;
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);
      const id = tagId(b.id, room.builds);
      room.builds.set(id, { ...b, id });
      added++;
    }
  }
  if (Array.isArray(merge.chests)) {
    for (const c of merge.chests.slice(0, 60)) {
      if (!c || typeof c.id !== 'string') continue;
      const dup = Array.from(room.chests.values()).some((e) => Math.hypot(e.x - c.x, e.z - c.z) < 0.8);
      if (dup) continue;
      const id = tagId(c.id, room.chests);
      room.chests.set(id, { ...c, id });
      added++;
    }
  }
  if (Array.isArray(merge.lanterns)) {
    for (const l of merge.lanterns.slice(0, 80)) {
      if (!l || typeof l.id !== 'string') continue;
      const dup = Array.from(room.lanterns.values()).some((e) => Math.hypot(e.x - l.x, e.z - l.z) < 0.6);
      if (dup) continue;
      const id = tagId(l.id, room.lanterns);
      room.lanterns.set(id, { ...l, id });
      added++;
    }
  }
  if (Array.isArray(merge.stations)) {
    for (const s of merge.stations.slice(0, 50)) {
      if (!s || typeof s.id !== 'string') continue;
      const dup = Array.from(room.stations.values()).some((e) => Math.hypot(e.x - s.x, e.z - s.z) < 0.8);
      if (dup) continue;
      const id = tagId(s.id, room.stations);
      room.stations.set(id, { ...s, id });
      added++;
    }
  }
  if (Array.isArray(merge.campfires)) {
    for (const cf of merge.campfires.slice(0, 50)) {
      if (!cf || typeof cf.id !== 'string') continue;
      const dup = Array.from(room.campfires.values()).some((e) => Math.hypot(e.x - cf.x, e.z - cf.z) < 0.8);
      if (dup) continue;
      const id = tagId(cf.id, room.campfires);
      room.campfires.set(id, { ...cf, id });
      added++;
    }
  }
  if (Array.isArray(merge.survivalProps)) {
    for (const sp of merge.survivalProps.slice(0, 80)) {
      if (!sp || typeof sp.id !== 'string') continue;
      const dup = Array.from(room.survivalProps.values()).some((e) => Math.hypot(e.x - sp.x, e.z - sp.z) < 0.8);
      if (dup) continue;
      const id = tagId(sp.id, room.survivalProps);
      room.survivalProps.set(id, { ...sp, id });
      added++;
    }
  }
  if (Array.isArray(merge.farms)) {
    for (const f of merge.farms.slice(0, 80)) {
      if (!f || typeof f.id !== 'string') continue;
      const dup = Array.from(room.farms.values()).some((e) => Math.hypot(e.x - f.x, e.z - f.z) < 0.8);
      if (dup) continue;
      const id = tagId(f.id, room.farms);
      room.farms.set(id, { ...f, id });
      added++;
    }
  }
  if (Array.isArray(merge.boats)) {
    for (const bt of merge.boats.slice(0, 20)) {
      if (!bt || typeof bt.id !== 'string') continue;
      const dup = Array.from(room.boats.values()).some((e) => Math.hypot(e.x - bt.x, e.z - bt.z) < 3.0);
      if (dup) continue;
      const id = tagId(bt.id, room.boats);
      room.boats.set(id, { ...bt, id });
      added++;
    }
  }
  return added;
}

function getRoomSummaryList(): RoomSummary[] {
  const list: RoomSummary[] = [];
  for (const room of rooms.values()) {
    list.push({
      code: room.code,
      name: room.name,
      mode: room.mode,
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS_PER_ROOM,
      dayCount: room.dayCount,
    });
  }
  list.sort((a, b) => b.playerCount - a.playerCount || a.code.localeCompare(b.code));
  return list;
}

function sendMsg(ws: WebSocket, msg: ServerToClientMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function broadcastRoom(
  room: InternalRoomState,
  msg: ServerToClientMessage,
  excludePlayerId?: string
): void {
  const raw = JSON.stringify(msg);
  for (const conn of room.connections.values()) {
    if (excludePlayerId && conn.playerId === excludePlayerId) continue;
    if (conn.ws.readyState === WebSocket.OPEN) {
      conn.ws.send(raw);
    }
  }
}

function pushSystemChat(room: InternalRoomState, text: string): void {
  const msg: ChatMessage = {
    id: `sys_${Date.now()}_${crypto.randomInt(1000, 9999)}`,
    senderId: 'system',
    senderName: 'System',
    text,
    system: true,
    timestamp: Date.now(),
  };
  room.chat.push(msg);
  if (room.chat.length > 40) room.chat.shift();
  broadcastRoom(room, { type: 'chat:message', message: msg });
}

function detachPlayerFromRoom(conn: PlayerConnection): void {
  if (!conn.roomCode) return;
  const room = rooms.get(conn.roomCode);
  conn.roomCode = null;
  if (!room) return;

  const prev = room.players.get(conn.playerId);
  room.connections.delete(conn.playerId);
  room.players.delete(conn.playerId);
  room.lastActiveAt = Date.now();

  // Release any horse ridden by this player
  for (const horse of room.horses.values()) {
    if (horse.riderId === conn.playerId) {
      horse.riderId = null;
      broadcastRoom(room, { type: 'world:upsert_horse', senderId: conn.playerId, horse });
    }
  }

  // Promote next connected player to host if host left
  if (room.hostPlayerId === conn.playerId) {
    const nextHost = room.connections.keys().next().value ?? null;
    room.hostPlayerId = nextHost;
    if (nextHost) {
      broadcastRoom(room, { type: 'room:host', hostPlayerId: nextHost });
    }
  }

  broadcastRoom(room, {
    type: 'room:players',
    players: Array.from(room.players.values()),
  });

  if (prev) {
    pushSystemChat(room, `${prev.name} opuścił pokój.`);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  app.get('/api/rooms', (_req, res) => {
    res.json({ rooms: getRoomSummaryList() });
  });

  app.post('/api/rooms', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const mode: RoomMode = body?.mode === 'pvp' ? 'pvp' : 'coop';
    const name = sanitizeText(body?.name, 28, mode === 'pvp' ? 'Arena Brzegu' : 'Osada Brzegu');
    let code = normalizeRoomCode(body?.code);
    if (!code || code.length < 3) {
      code = generateRoomCode();
    }
    while (rooms.has(code)) {
      code = generateRoomCode();
    }
    createRoom(code, name, mode);
    res.status(201).json({
      room: {
        code,
        name,
        mode,
        playerCount: 0,
        maxPlayers: MAX_PLAYERS_PER_ROOM,
        dayCount: 1,
      },
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1024 * 1024 });

  wss.on('error', (err) => {
    console.error('WebSocket server error:', err);
  });

  wss.on('connection', (ws) => {
    const trackedWs = ws as WebSocket & { isAlive?: boolean };
    trackedWs.isAlive = true;
    ws.on('pong', () => {
      trackedWs.isAlive = true;
    });
    ws.on('error', () => {
      detachPlayerFromRoom(conn);
    });

    const conn: PlayerConnection = {
      ws,
      playerId: '',
      playerName: 'Żeglarz',
      roomCode: null,
      lastPvpAt: 0,
      lastChatAt: 0,
    };

    ws.on('message', (rawData) => {
      let msg: ClientToServerMessage;
      try {
        msg = JSON.parse(rawData.toString()) as ClientToServerMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'join_room') {
        detachPlayerFromRoom(conn);

        const code = normalizeRoomCode(msg.roomCode) || generateRoomCode();
        const mode: RoomMode = msg.mode === 'pvp' ? 'pvp' : 'coop';
        const roomName = sanitizeText(msg.roomName, 28, `Pokój ${code}`);
        const playerName = sanitizeText(msg.playerName, 18, 'Żeglarz');
        const playerId = derivePlayerId(msg.clientToken);

        let room = rooms.get(code);
        let mergedCount = 0;
        if (!room) {
          if (msg.createIfMissing === false) {
            sendMsg(ws, { type: 'room:error', message: `Pokój ${code} nie istnieje.` });
            return;
          }
          room = createRoom(code, roomName, mode, msg.initialWorld);
        } else if (msg.mergeWorld && typeof msg.mergeWorld === 'object') {
          mergedCount = mergeWorldIntoRoom(room, msg.mergeWorld, playerId);
        }

        if (room.players.size >= MAX_PLAYERS_PER_ROOM && !room.players.has(playerId)) {
          sendMsg(ws, { type: 'room:error', message: `Pokój ${code} jest pełny.` });
          return;
        }

        // Kick stale duplicate socket for same clientToken if any
        const oldConn = room.connections.get(playerId);
        if (oldConn && oldConn.ws !== ws) {
          oldConn.roomCode = null;
          oldConn.ws.close();
        }

        conn.playerId = playerId;
        conn.playerName = playerName;
        conn.roomCode = room.code;
        room.lastActiveAt = Date.now();
        room.connections.set(playerId, conn);
        if (!room.hostPlayerId || !room.connections.has(room.hostPlayerId)) {
          room.hostPlayerId = playerId;
        }

        const spawnState: RemotePlayerState = {
          id: playerId,
          name: playerName,
          x: -14,
          y: 3.3,
          z: 18,
          yaw: -0.75,
          pitch: -0.06,
          hp: 100,
          maxHp: 100,
          armorTier: 0,
          heldItemId: null,
          isBlocking: false,
          isSailing: false,
          sailingBoatId: null,
          boatSeatIndex: null,
          isGliding: false,
          isFlying: false,
          ridingHorseId: null,
          swingTick: 0,
          team: 'none',
          kills: 0,
          deaths: 0,
        };
        room.players.set(playerId, spawnState);

        sendMsg(ws, {
          type: 'room:joined',
          roomCode: room.code,
          roomName: room.name,
          mode: room.mode,
          playerId,
          hostPlayerId: room.hostPlayerId,
          players: Array.from(room.players.values()),
          world: serializeRoomWorld(room),
          chat: [...room.chat],
        });

        broadcastRoom(
          room,
          {
            type: 'room:players',
            players: Array.from(room.players.values()),
          },
          playerId
        );

        if (mergedCount > 0) {
          broadcastRoom(
            room,
            {
              type: 'world:merged',
              senderName: playerName,
              addedCount: mergedCount,
              world: serializeRoomWorld(room),
            },
            playerId
          );
          pushSystemChat(room, `${playerName} połączył swój świat (${mergedCount} obiektów).`);
        }
        pushSystemChat(room, `${playerName} dołączył do pokoju (${room.mode === 'pvp' ? 'PvP' : 'Co-op'}).`);
        return;
      }

      if (msg.type === 'leave_room') {
        detachPlayerFromRoom(conn);
        return;
      }

      if (!conn.roomCode || !conn.playerId) return;
      const room = rooms.get(conn.roomCode);
      if (!room) return;
      room.lastActiveAt = Date.now();

      switch (msg.type) {
        case 'player:move': {
          const p = room.players.get(conn.playerId);
          if (!p) return;
          p.x = clampNum(msg.x, p.x, -1620, 1620);
          p.y = clampNum(msg.y, p.y, -25, 180);
          p.z = clampNum(msg.z, p.z, -1620, 1620);
          p.yaw = clampNum(msg.yaw, p.yaw, -100, 100);
          p.pitch = clampNum(msg.pitch, p.pitch, -2, 2);
          p.hp = clampNum(msg.hp, p.hp, 0, 200);
          p.armorTier =
            msg.armorTier === 1 ||
            msg.armorTier === 2 ||
            msg.armorTier === 3 ||
            msg.armorTier === 4 ||
            msg.armorTier === 5
              ? msg.armorTier
              : 0;
          p.heldItemId = typeof msg.heldItemId === 'string' ? msg.heldItemId : null;
          p.isBlocking = Boolean(msg.isBlocking);
          p.isSailing = Boolean(msg.isSailing);
          p.sailingBoatId = p.isSailing && typeof msg.sailingBoatId === 'string' ? msg.sailingBoatId.slice(0, 64) : null;
          p.boatSeatIndex = p.isSailing && typeof msg.boatSeatIndex === 'number' && Number.isInteger(msg.boatSeatIndex)
            ? Math.max(0, Math.min(7, msg.boatSeatIndex))
            : null;
          p.isGliding = Boolean(msg.isGliding);
          p.isFlying = Boolean(msg.isFlying);
          p.ridingHorseId = typeof msg.ridingHorseId === 'string' ? msg.ridingHorseId : null;
          p.swingTick = isFiniteRange(msg.swingTick, 0, 1e9) ? msg.swingTick : p.swingTick;
          if (msg.team === 'red' || msg.team === 'blue' || msg.team === 'none') {
            p.team = room.mode === 'pvp' ? msg.team : 'none';
          }
          break;
        }

        case 'world:alloc_lock': {
          const lockId = room.nextLockId++;
          sendMsg(ws, {
            type: 'world:lock_allocated',
            requestId: sanitizeText(msg.requestId, 40, ''),
            lockId,
          });
          break;
        }

        case 'world:upsert_build': {
          const b = msg.build;
          if (!b || typeof b.id !== 'string') return;
          const prev = room.builds.get(b.id);
          // Protect existing locked doors from ownerId hijacking
          if (prev?.door?.hasDoor && prev.door.lockId !== null && prev.door.ownerId && prev.door.ownerId !== conn.playerId) {
            // Other players may toggle isOpen only if server sees owner left it unlocked or key logic passed client-side,
            // never overwrite lockId/ownerId/keyInserted!
            b.door.lockId = prev.door.lockId;
            b.door.ownerId = prev.door.ownerId;
            b.door.keyColor = prev.door.keyColor;
            b.door.keyColorName = prev.door.keyColorName;
            b.door.keyInserted = prev.door.keyInserted;
          }
          if (b.door?.lockId !== null && !b.door.ownerId) {
            b.door.ownerId = conn.playerId;
          }
          if (b.door?.lockId !== null && b.door.lockId >= room.nextLockId) {
            room.nextLockId = b.door.lockId + 1;
          }
          room.builds.set(b.id, b);
          broadcastRoom(room, { type: 'world:upsert_build', senderId: conn.playerId, build: b }, conn.playerId);
          break;
        }

        case 'world:remove_build': {
          if (typeof msg.id !== 'string') return;
          const prev = room.builds.get(msg.id);
          if (
            prev?.door?.hasDoor &&
            prev.door.lockId !== null &&
            prev.door.keyInserted &&
            prev.door.ownerId &&
            prev.door.ownerId !== conn.playerId &&
            prev.hp > 0
          ) {
            // Only owner can casually demolish their key-inserted locked door while intact
            return;
          }
          if (room.builds.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_build', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_chest': {
          if (!msg.chest || typeof msg.chest.id !== 'string') return;
          room.chests.set(msg.chest.id, msg.chest);
          broadcastRoom(room, { type: 'world:upsert_chest', senderId: conn.playerId, chest: msg.chest }, conn.playerId);
          break;
        }

        case 'world:remove_chest': {
          if (typeof msg.id === 'string' && room.chests.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_chest', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_lantern': {
          if (!msg.lantern || typeof msg.lantern.id !== 'string') return;
          room.lanterns.set(msg.lantern.id, msg.lantern);
          broadcastRoom(room, { type: 'world:upsert_lantern', senderId: conn.playerId, lantern: msg.lantern }, conn.playerId);
          break;
        }

        case 'world:remove_lantern': {
          if (typeof msg.id === 'string' && room.lanterns.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_lantern', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_station': {
          if (!msg.station || typeof msg.station.id !== 'string') return;
          room.stations.set(msg.station.id, msg.station);
          broadcastRoom(room, { type: 'world:upsert_station', senderId: conn.playerId, station: msg.station }, conn.playerId);
          break;
        }

        case 'world:remove_station': {
          if (typeof msg.id === 'string' && room.stations.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_station', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_campfire': {
          if (!msg.campfire || typeof msg.campfire.id !== 'string') return;
          room.campfires.set(msg.campfire.id, msg.campfire);
          broadcastRoom(room, { type: 'world:upsert_campfire', senderId: conn.playerId, campfire: msg.campfire }, conn.playerId);
          break;
        }

        case 'world:remove_campfire': {
          if (typeof msg.id === 'string' && room.campfires.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_campfire', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_prop': {
          if (!msg.prop || typeof msg.prop.id !== 'string') return;
          room.survivalProps.set(msg.prop.id, msg.prop);
          broadcastRoom(room, { type: 'world:upsert_prop', senderId: conn.playerId, prop: msg.prop }, conn.playerId);
          break;
        }

        case 'world:remove_prop': {
          if (typeof msg.id === 'string' && room.survivalProps.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_prop', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_farm': {
          if (!msg.farm || typeof msg.farm.id !== 'string') return;
          room.farms.set(msg.farm.id, msg.farm);
          broadcastRoom(room, { type: 'world:upsert_farm', senderId: conn.playerId, farm: msg.farm }, conn.playerId);
          break;
        }

        case 'world:remove_farm': {
          if (typeof msg.id === 'string' && room.farms.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_farm', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_boat': {
          if (!msg.boat || typeof msg.boat.id !== 'string') return;
          room.boats.set(msg.boat.id, msg.boat);
          broadcastRoom(room, { type: 'world:upsert_boat', senderId: conn.playerId, boat: msg.boat }, conn.playerId);
          break;
        }

        case 'world:remove_boat': {
          if (typeof msg.id === 'string' && room.boats.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_boat', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:upsert_horse': {
          if (!msg.horse || typeof msg.horse.id !== 'string') return;
          const prev = room.horses.get(msg.horse.id);
          // Prevent stealing an occupied horse mid-ride
          if (prev?.riderId && prev.riderId !== conn.playerId && msg.horse.riderId === conn.playerId) {
            return;
          }
          room.horses.set(msg.horse.id, msg.horse);
          broadcastRoom(room, { type: 'world:upsert_horse', senderId: conn.playerId, horse: msg.horse }, conn.playerId);
          break;
        }

        case 'world:upsert_livestock': {
          if (!msg.livestock || typeof msg.livestock.id !== 'string') return;
          room.livestock.set(msg.livestock.id, msg.livestock);
          broadcastRoom(room, { type: 'world:upsert_livestock', senderId: conn.playerId, livestock: msg.livestock }, conn.playerId);
          break;
        }

        case 'world:remove_livestock': {
          if (typeof msg.id === 'string' && room.livestock.delete(msg.id)) {
            broadcastRoom(room, { type: 'world:remove_livestock', senderId: conn.playerId, id: msg.id }, conn.playerId);
          }
          break;
        }

        case 'world:treasure_looted': {
          if (typeof msg.treasureId !== 'string') return;
          room.lootedTreasures.add(msg.treasureId.slice(0, 48));
          broadcastRoom(room, { type: 'world:treasure_looted', senderId: conn.playerId, treasureId: msg.treasureId }, conn.playerId);
          break;
        }

        case 'world:tree_state': {
          if (!msg.tree || typeof msg.tree.id !== 'number') return;
          room.treesDepleted.set(msg.tree.id, msg.tree);
          broadcastRoom(room, { type: 'world:tree_state', senderId: conn.playerId, tree: msg.tree }, conn.playerId);
          break;
        }

        case 'world:ore_state': {
          if (!msg.ore || typeof msg.ore.id !== 'number') return;
          room.oresRemaining.set(msg.ore.id, msg.ore);
          broadcastRoom(room, { type: 'world:ore_state', senderId: conn.playerId, ore: msg.ore }, conn.playerId);
          break;
        }

        case 'player:set_team': {
          const p = room.players.get(conn.playerId);
          if (!p) return;
          const nextTeam: PvpTeam =
            room.mode === 'pvp' && (msg.team === 'red' || msg.team === 'blue' || msg.team === 'none')
              ? msg.team
              : 'none';
          if (p.team !== nextTeam) {
            p.team = nextTeam;
            broadcastRoom(room, {
              type: 'room:players',
              players: Array.from(room.players.values()),
            });
            const teamLabel =
              nextTeam === 'red' ? 'Czerwoni' : nextTeam === 'blue' ? 'Niebiescy' : 'Wolny strzelec';
            pushSystemChat(room, `${p.name} wybrał drużynę: ${teamLabel}.`);
          }
          break;
        }

        case 'cannon:fire': {
          if (typeof msg.boatId !== 'string') return;
          const boat = room.boats.get(msg.boatId);
          if (!boat) return;
          const ox = clampNum(msg.ox, boat.x, -1650, 1650);
          const oy = clampNum(msg.oy, 1.5, -5, 80);
          const oz = clampNum(msg.oz, boat.z, -1650, 1650);
          const vx = clampNum(msg.vx, 0, -110, 110);
          const vy = clampNum(msg.vy, 0, -40, 80);
          const vz = clampNum(msg.vz, 0, -110, 110);
          const mountIndex = Math.max(0, Math.min(7, Math.round(clampNum(msg.mountIndex, 0, 0, 7))));
          broadcastRoom(
            room,
            {
              type: 'cannon:fired',
              shooterId: conn.playerId,
              shooterName: conn.playerName,
              boatId: boat.id,
              mountIndex,
              ox,
              oy,
              oz,
              vx,
              vy,
              vz,
            },
            conn.playerId
          );
          break;
        }

        case 'boat:damage': {
          if (room.mode !== 'pvp') return;
          if (typeof msg.boatId !== 'string') return;
          const boat = room.boats.get(msg.boatId);
          if (!boat) return;
          const attacker = room.players.get(conn.playerId);
          const attackerTeam = attacker?.team ?? 'none';
          // Block friendly fire against same-team boats or crew
          if (attackerTeam !== 'none') {
            if (boat.team && boat.team === attackerTeam) return;
            for (const pl of room.players.values()) {
              if (pl.sailingBoatId === boat.id && pl.team === attackerTeam) {
                return;
              }
            }
          }
          const defaultMax = boat.tier === 3 ? 420 : boat.tier === 2 ? 240 : 120;
          const maxHp = boat.maxHp ?? defaultMax;
          const curHp = boat.hp ?? maxHp;
          const dmg = clampNum(Math.round(msg.damage), 25, 1, 140);
          const nextHp = Math.max(0, curHp - dmg);
          boat.hp = nextHp;
          boat.maxHp = maxHp;
          if (nextHp <= 0) {
            room.boats.delete(boat.id);
            broadcastRoom(room, {
              type: 'boat:hit',
              boatId: boat.id,
              hp: 0,
              maxHp,
              destroyed: true,
              attackerName: conn.playerName,
            });
            broadcastRoom(room, {
              type: 'world:remove_boat',
              senderId: conn.playerId,
              id: boat.id,
            });
            pushSystemChat(room, `Okręt został zatopiony przez ${conn.playerName}!`);
          } else {
            broadcastRoom(room, {
              type: 'boat:hit',
              boatId: boat.id,
              hp: nextHp,
              maxHp,
              destroyed: false,
              attackerName: conn.playerName,
            });
          }
          break;
        }

        case 'pvp:attack': {
          if (room.mode !== 'pvp') return;
          const now = Date.now();
          if (now - conn.lastPvpAt < 220) return;
          if (typeof msg.targetPlayerId !== 'string' || msg.targetPlayerId === conn.playerId) return;
          const attacker = room.players.get(conn.playerId);
          const target = room.players.get(msg.targetPlayerId);
          const targetConn = room.connections.get(msg.targetPlayerId);
          if (!attacker || !target || !targetConn) return;

          // Block friendly fire within same non-neutral PvP team
          if (attacker.team && attacker.team !== 'none' && attacker.team === target.team) {
            return;
          }

          const dist = Math.hypot(attacker.x - target.x, attacker.z - target.z);
          const weaponLabel = sanitizeText(msg.weaponLabel, 32, 'Atak gracza');
          const maxReach = weaponLabel.includes('Armata') ? 130 : weaponLabel.includes('Łuk') ? 56 : 7.5;
          if (dist > maxReach) return;

          conn.lastPvpAt = now;
          const maxAllowedDmg = weaponLabel.includes('Armata') ? 95 : 65;
          const dmg = clampNum(Math.round(msg.damage), 10, 1, maxAllowedDmg);
          sendMsg(targetConn.ws, {
            type: 'pvp:damaged',
            attackerId: conn.playerId,
            attackerName: conn.playerName,
            damage: dmg,
            weaponLabel,
            isCrit: Boolean(msg.isCrit),
            knockback: isFiniteRange(msg.knockback, 0, 30) ? msg.knockback : undefined,
            woundInflict: isFiniteRange(msg.woundInflict, 0, 60) ? msg.woundInflict : undefined,
          });
          break;
        }

        case 'pvp:report_death': {
          const victim = room.players.get(conn.playerId);
          if (!victim) return;
          victim.deaths = (victim.deaths ?? 0) + 1;
          let killerName = sanitizeText(msg.killerName, 24, 'Los');
          if (typeof msg.killerId === 'string' && msg.killerId && msg.killerId !== conn.playerId) {
            const killer = room.players.get(msg.killerId);
            if (killer) {
              killer.kills = (killer.kills ?? 0) + 1;
              killerName = killer.name;
            }
          }
          const weaponLabel = sanitizeText(msg.weaponLabel, 32, 'Walka');
          broadcastRoom(room, {
            type: 'pvp:killfeed',
            killerName,
            victimName: victim.name,
            weaponLabel,
          });
          broadcastRoom(room, {
            type: 'room:players',
            players: Array.from(room.players.values()),
          });
          break;
        }

        case 'coop:heal': {
          if (typeof msg.targetPlayerId !== 'string' || msg.targetPlayerId === conn.playerId) return;
          const healer = room.players.get(conn.playerId);
          const target = room.players.get(msg.targetPlayerId);
          const targetConn = room.connections.get(msg.targetPlayerId);
          if (!healer || !target || !targetConn) return;
          if (room.mode === 'pvp' && (!healer.team || healer.team === 'none' || healer.team !== target.team)) {
            return;
          }
          const dist = Math.hypot(healer.x - target.x, healer.z - target.z);
          if (dist > 12) return;
          const healHp = clampNum(Math.round(msg.healHp), 20, 1, 100);
          const healWound = clampNum(Math.round(msg.healWound), 0, 0, 100);
          const itemLabel = sanitizeText(msg.itemLabel, 28, 'Bandaż');
          sendMsg(targetConn.ws, {
            type: 'coop:healed',
            healerId: conn.playerId,
            healerName: conn.playerName,
            healHp,
            healWound,
            itemLabel,
          });
          break;
        }

        case 'coop:ping': {
          const sender = room.players.get(conn.playerId);
          if (!sender) return;
          const senderTeam: PvpTeam = sender.team ?? 'none';
          const pingMsg: ServerToClientMessage = {
            type: 'coop:pinged',
            senderId: conn.playerId,
            senderName: conn.playerName,
            x: clampNum(msg.x, sender.x, -1620, 1620),
            y: clampNum(msg.y, sender.y, -5, 160),
            z: clampNum(msg.z, sender.z, -1620, 1620),
            label: sanitizeText(msg.label, 32, 'Sygnał'),
            team: senderTeam,
          };
          const raw = JSON.stringify(pingMsg);
          for (const targetConn of room.connections.values()) {
            const targetState = room.players.get(targetConn.playerId);
            if (room.mode === 'pvp') {
              if (senderTeam === 'none') {
                if (targetConn.playerId !== conn.playerId) continue;
              } else if (targetState?.team !== senderTeam) {
                continue;
              }
            }
            if (targetConn.ws.readyState === WebSocket.OPEN) {
              targetConn.ws.send(raw);
            }
          }
          break;
        }

        case 'chat:send': {
          const now = Date.now();
          if (now - conn.lastChatAt < 350) return;
          const text = sanitizeText(msg.text, 160, '');
          if (!text) return;
          conn.lastChatAt = now;
          const chatMsg: ChatMessage = {
            id: `chat_${now}_${crypto.randomInt(1000, 9999)}`,
            senderId: conn.playerId,
            senderName: conn.playerName,
            text,
            timestamp: now,
          };
          room.chat.push(chatMsg);
          if (room.chat.length > 40) room.chat.shift();
          broadcastRoom(room, { type: 'chat:message', message: chatMsg });
          break;
        }

        case 'world:mobs_sync': {
          if (room.hostPlayerId !== conn.playerId) return;
          if (!msg.mobs || typeof msg.mobs !== 'object') return;
          const skeletons = Array.isArray(msg.mobs.skeletons)
            ? msg.mobs.skeletons.slice(0, 48).filter((s) => s && typeof s.id === 'string').map((s) => ({
                id: s.id.slice(0, 48),
                x: clampNum(s.x, 0, -1650, 1650),
                y: clampNum(s.y, 0, -30, 180),
                z: clampNum(s.z, 0, -1650, 1650),
                rotY: clampNum(s.rotY, 0, -100, 100),
                hp: clampNum(s.hp, 1, 0, 500),
                maxHp: clampNum(s.maxHp, 100, 1, 500),
                isArmored: Boolean(s.isArmored),
                isMoving: Boolean(s.isMoving),
              }))
            : [];
          const animals = Array.isArray(msg.mobs.animals)
            ? msg.mobs.animals.slice(0, 64).filter((a) => a && typeof a.id === 'string').map((a) => ({
                id: a.id.slice(0, 48),
                species: a.species,
                x: clampNum(a.x, 0, -1650, 1650),
                y: clampNum(a.y, 0, -30, 180),
                z: clampNum(a.z, 0, -1650, 1650),
                rotY: clampNum(a.rotY, 0, -100, 100),
                hp: clampNum(a.hp, 1, 0, 500),
                maxHp: clampNum(a.maxHp, 100, 1, 500),
                isMoving: Boolean(a.isMoving),
              }))
            : [];
          const sharks = Array.isArray(msg.mobs.sharks)
            ? msg.mobs.sharks.slice(0, 24).filter((sh) => sh && typeof sh.id === 'string').map((sh) => ({
                id: sh.id.slice(0, 48),
                x: clampNum(sh.x, 0, -1650, 1650),
                z: clampNum(sh.z, 0, -1650, 1650),
                rotY: clampNum(sh.rotY, 0, -100, 100),
                hp: clampNum(sh.hp, 1, 0, 500),
                maxHp: clampNum(sh.maxHp, 100, 1, 500),
              }))
            : [];
          broadcastRoom(
            room,
            { type: 'world:mobs_sync', hostId: conn.playerId, mobs: { skeletons, animals, sharks } },
            conn.playerId
          );
          break;
        }

        case 'mob:damage': {
          if (!room.hostPlayerId) return;
          const hostConn = room.connections.get(room.hostPlayerId);
          if (!hostConn) return;
          if (msg.mobKind !== 'skeleton' && msg.mobKind !== 'animal' && msg.mobKind !== 'shark') return;
          if (typeof msg.mobId !== 'string' || !msg.mobId) return;
          sendMsg(hostConn.ws, {
            type: 'mob:damage',
            attackerId: conn.playerId,
            attackerName: conn.playerName,
            mobKind: msg.mobKind,
            mobId: msg.mobId.slice(0, 48),
            damage: clampNum(Math.round(msg.damage), 10, 1, 160),
          });
          break;
        }

        case 'mob:died': {
          if (room.hostPlayerId !== conn.playerId) return;
          if (msg.mobKind !== 'skeleton' && msg.mobKind !== 'animal' && msg.mobKind !== 'shark') return;
          const targetConn = room.connections.get(msg.targetPlayerId);
          if (!targetConn) return;
          sendMsg(targetConn.ws, {
            type: 'mob:died',
            mobKind: msg.mobKind,
            mobId: String(msg.mobId ?? '').slice(0, 48),
            species: msg.species,
            isArmored: Boolean(msg.isArmored),
            x: clampNum(msg.x, 0, -1650, 1650),
            y: clampNum(msg.y, 0, -30, 180),
            z: clampNum(msg.z, 0, -1650, 1650),
          });
          break;
        }

        case 'world:sleep_skip': {
          if (room.timeOfDay > 0.25 && room.timeOfDay < 0.72) return;
          if (room.timeOfDay >= 0.72) {
            room.dayCount += 1;
          }
          room.timeOfDay = 0.26;
          broadcastRoom(room, {
            type: 'room:env',
            timeOfDay: room.timeOfDay,
            dayCount: room.dayCount,
            weather: room.weather,
          });
          pushSystemChat(room, `${conn.playerName} przespał noc — nadszedł świt (dzień ${room.dayCount}).`);
          break;
        }
      }
    });

    ws.on('close', () => {
      detachPlayerFromRoom(conn);
    });
  });

  // Periodic room player broadcast (20 Hz)
  setInterval(() => {
    for (const room of rooms.values()) {
      if (room.players.size === 0) continue;
      broadcastRoom(room, {
        type: 'room:players',
        players: Array.from(room.players.values()),
      });
    }
  }, 50);

  // Periodic room day/time/weather simulation & stale room cleanup (1 Hz)
  const DAY_DURATION_SECONDS = 360;
  setInterval(() => {
    const now = Date.now();
    for (const [code, room] of Array.from(rooms.entries())) {
      if (room.players.size === 0) {
        if (now - room.lastActiveAt > ROOM_IDLE_TTL_MS) {
          rooms.delete(code);
        }
        continue;
      }

      room.timeOfDay += 1 / DAY_DURATION_SECONDS;
      if (room.timeOfDay >= 1) {
        room.timeOfDay -= 1;
        room.dayCount += 1;
      }
      room.weatherTimer -= 1;
      if (room.weatherTimer <= 0) {
        room.weatherTimer = 85 + Math.random() * 85;
        const r = Math.random();
        room.weather =
          r < 0.36 ? 'clear' : r < 0.56 ? 'breeze' : r < 0.74 ? 'rain' : r < 0.84 ? 'storm' : 'snow';
      }

      broadcastRoom(room, {
        type: 'room:env',
        timeOfDay: room.timeOfDay,
        dayCount: room.dayCount,
        weather: room.weather,
      });
    }
  }, 1000);

  // WebSocket keepalive heartbeat (20s)
  setInterval(() => {
    for (const ws of wss.clients) {
      const tracked = ws as WebSocket & { isAlive?: boolean };
      if (tracked.isAlive === false) {
        ws.terminate();
        continue;
      }
      tracked.isAlive = false;
      try {
        ws.ping();
      } catch {
        // ignore closed sockets
      }
    }
  }, 20000);

  // Vite dev middleware or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not built');
      }
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Brzeg server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Brzeg server:', err);
  process.exit(1);
});
