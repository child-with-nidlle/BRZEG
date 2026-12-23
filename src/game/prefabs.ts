import type { BuildPieceType, PieceVariant } from './types';
import { getBuildPieceCost } from './recipes';

export interface PrefabPieceSpec {
  type: BuildPieceType;
  gx: number;
  gy: number;
  gz: number;
  rotation: number; // 0=N edge, 1=E edge, 2=S edge, 3=W edge
  variant?: PieceVariant;
}

export interface BuildingPrefabDef {
  id: string;
  name: string;
  subtitle: string;
  footprint: string;
  pieces: PrefabPieceSpec[];
}

function boxWalls(
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  gy: number,
  doorSide?: { side: 'N' | 'S' | 'E' | 'W'; x?: number; z?: number },
  windows = true,
  wallType: BuildPieceType = 'wall',
  variant: PieceVariant = 0
): PrefabPieceSpec[] {
  const out: PrefabPieceSpec[] = [];
  for (let x = minX; x <= maxX; x++) {
    const isDoorN = doorSide?.side === 'N' && (doorSide.x ?? Math.floor((minX + maxX) / 2)) === x;
    const isDoorS = doorSide?.side === 'S' && (doorSide.x ?? Math.floor((minX + maxX) / 2)) === x;
    out.push({
      type: isDoorN ? 'door_wall' : windows && !isDoorN && x % 2 === 0 ? 'window_wall' : wallType,
      gx: x,
      gy,
      gz: minZ,
      rotation: 0,
      variant,
    });
    out.push({
      type: isDoorS ? 'door_wall' : windows && !isDoorS && x % 2 === 0 ? 'window_wall' : wallType,
      gx: x,
      gy,
      gz: maxZ,
      rotation: 2,
      variant,
    });
  }
  for (let z = minZ; z <= maxZ; z++) {
    const isDoorW = doorSide?.side === 'W' && (doorSide.z ?? Math.floor((minZ + maxZ) / 2)) === z;
    const isDoorE = doorSide?.side === 'E' && (doorSide.z ?? Math.floor((minZ + maxZ) / 2)) === z;
    out.push({
      type: isDoorW ? 'door_wall' : windows && !isDoorW && z % 2 === 0 ? 'window_wall' : wallType,
      gx: minX,
      gy,
      gz: z,
      rotation: 3,
      variant,
    });
    out.push({
      type: isDoorE ? 'door_wall' : windows && !isDoorE && z % 2 === 0 ? 'window_wall' : wallType,
      gx: maxX,
      gy,
      gz: z,
      rotation: 1,
      variant,
    });
  }
  return out;
}

function floorRect(minX: number, maxX: number, minZ: number, maxZ: number, gy: number, type: BuildPieceType = 'floor', variant: PieceVariant = 0): PrefabPieceSpec[] {
  const out: PrefabPieceSpec[] = [];
  for (let x = minX; x <= maxX; x++) {
    for (let z = minZ; z <= maxZ; z++) {
      out.push({ type, gx: x, gy, gz: z, rotation: 0, variant });
    }
  }
  return out;
}

function roofRect(minX: number, maxX: number, minZ: number, maxZ: number, gy: number): PrefabPieceSpec[] {
  return floorRect(minX, maxX, minZ, maxZ, gy, 'floor', 0);
}

export const BUILDING_PREFABS: BuildingPrefabDef[] = [
  {
    id: 'prefab_fisherman_hut',
    name: 'Chata rybaka',
    subtitle: 'Przytulny domek 2×2 z drzwiami i oknami',
    footprint: '2×2',
    pieces: [
      ...floorRect(0, 1, 0, 1, 0),
      ...boxWalls(0, 1, 0, 1, 0, { side: 'S', x: 0 }, true),
      ...roofRect(0, 1, 0, 1, 1),
      { type: 'half_wall', gx: 0, gy: 1, gz: 0, rotation: 0, variant: 2 },
      { type: 'half_wall', gx: 1, gy: 1, gz: 0, rotation: 0, variant: 2 },
      { type: 'half_wall', gx: 0, gy: 1, gz: 1, rotation: 2, variant: 2 },
      { type: 'half_wall', gx: 1, gy: 1, gz: 1, rotation: 2, variant: 2 },
    ],
  },
  {
    id: 'prefab_cozy_house',
    name: 'Domek z dachem',
    subtitle: 'Klasyczny dom 3×2 z tarasem i schodami',
    footprint: '3×3',
    pieces: [
      ...floorRect(0, 2, 0, 1, 0),
      ...boxWalls(0, 2, 0, 1, 0, { side: 'S', x: 1 }, true),
      ...roofRect(0, 2, 0, 1, 1),
      // Pitched roof ridge
      { type: 'roof', gx: 0, gy: 1, gz: 0, rotation: 0 },
      { type: 'roof', gx: 1, gy: 1, gz: 0, rotation: 0 },
      { type: 'roof', gx: 2, gy: 1, gz: 0, rotation: 0 },
      { type: 'roof', gx: 0, gy: 1, gz: 1, rotation: 2 },
      { type: 'roof', gx: 1, gy: 1, gz: 1, rotation: 2 },
      { type: 'roof', gx: 2, gy: 1, gz: 1, rotation: 2 },
      // Front porch
      { type: 'balcony', gx: 1, gy: 0, gz: 2, rotation: 0, variant: 0 },
    ],
  },
  {
    id: 'prefab_watchtower',
    name: 'Wieża strażnicza',
    subtitle: 'Wysoka wieża 3-piętrowa z blankami i schodami',
    footprint: '2×2',
    pieces: [
      ...floorRect(0, 1, 0, 1, 0),
      ...boxWalls(0, 1, 0, 1, 0, { side: 'S', x: 0 }, false),
      { type: 'stairs', gx: 1, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'floor', gx: 0, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 0, gy: 1, gz: 1, rotation: 0 },
      { type: 'floor', gx: 1, gy: 1, gz: 1, rotation: 0 },
      ...boxWalls(0, 1, 0, 1, 1, undefined, true),
      { type: 'stairs', gx: 1, gy: 1, gz: 1, rotation: 2, variant: 0 },
      { type: 'floor', gx: 0, gy: 2, gz: 0, rotation: 0 },
      { type: 'floor', gx: 1, gy: 2, gz: 0, rotation: 0 },
      { type: 'floor', gx: 0, gy: 2, gz: 1, rotation: 0 },
      ...boxWalls(0, 1, 0, 1, 2, undefined, false, 'half_wall', 1),
    ],
  },
  {
    id: 'prefab_fortress',
    name: 'Forteca z blankami',
    subtitle: 'Warowny fort 3×3 z bramą i murami',
    footprint: '3×3',
    pieces: [
      ...floorRect(0, 2, 0, 2, 0),
      ...boxWalls(0, 2, 0, 2, 0, { side: 'S', x: 1 }, true),
      // Gate upgrade over front entrance
      { type: 'gate' as const, gx: 1, gy: 0, gz: 2, rotation: 2, variant: 2 as PieceVariant },
      ...roofRect(0, 2, 0, 2, 1),
      ...boxWalls(0, 2, 0, 2, 1, undefined, false, 'half_wall', 1),
      { type: 'pillar' as const, gx: 0, gy: 1, gz: 0, rotation: 0, variant: 0 as PieceVariant },
      { type: 'pillar' as const, gx: 2, gy: 1, gz: 0, rotation: 0, variant: 0 as PieceVariant },
      { type: 'pillar' as const, gx: 0, gy: 1, gz: 2, rotation: 0, variant: 0 as PieceVariant },
      { type: 'pillar' as const, gx: 2, gy: 1, gz: 2, rotation: 0, variant: 0 as PieceVariant },
    ].filter((p, i, arr) => {
      // Remove duplicate south-center door wall where gate stands
      if (p.type === 'door_wall' && p.gx === 1 && p.gy === 0 && p.gz === 2 && p.rotation === 2) {
        return false;
      }
      return arr.indexOf(p) === i;
    }),
  },
  {
    id: 'prefab_gazebo',
    name: 'Altana ogrodowa',
    subtitle: 'Otwarta altana z łukami i tarasem',
    footprint: '2×2',
    pieces: [
      ...floorRect(0, 1, 0, 1, 0),
      { type: 'arch', gx: 0, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'arch', gx: 1, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'arch', gx: 0, gy: 0, gz: 1, rotation: 2, variant: 0 },
      { type: 'arch', gx: 1, gy: 0, gz: 1, rotation: 2, variant: 0 },
      { type: 'fence', gx: 0, gy: 0, gz: 0, rotation: 3, variant: 1 },
      { type: 'fence', gx: 0, gy: 0, gz: 1, rotation: 3, variant: 1 },
      { type: 'fence', gx: 1, gy: 0, gz: 0, rotation: 1, variant: 1 },
      { type: 'fence', gx: 1, gy: 0, gz: 1, rotation: 1, variant: 1 },
      ...roofRect(0, 1, 0, 1, 1),
    ],
  },
  {
    id: 'prefab_pier',
    name: 'Pomost portowy',
    subtitle: 'Długi pomost 1×5 z zadaszeniem na końcu',
    footprint: '1×5',
    pieces: [
      { type: 'dock', gx: 0, gy: 0, gz: 0, rotation: 0, variant: 1 },
      { type: 'dock', gx: 0, gy: 0, gz: 1, rotation: 0, variant: 0 },
      { type: 'dock', gx: 0, gy: 0, gz: 2, rotation: 0, variant: 1 },
      { type: 'dock', gx: 0, gy: 0, gz: 3, rotation: 0, variant: 0 },
      { type: 'dock', gx: 0, gy: 0, gz: 4, rotation: 0, variant: 2 },
      { type: 'fence', gx: 0, gy: 0, gz: 0, rotation: 3, variant: 1 },
      { type: 'fence', gx: 0, gy: 0, gz: 0, rotation: 1, variant: 1 },
      { type: 'fence', gx: 0, gy: 0, gz: 2, rotation: 3, variant: 1 },
      { type: 'fence', gx: 0, gy: 0, gz: 2, rotation: 1, variant: 1 },
    ],
  },
  {
    id: 'prefab_warehouse',
    name: 'Magazyn / Stodoła',
    subtitle: 'Przestronna hala 4×2 z bramą towarową',
    footprint: '4×2',
    pieces: [
      ...floorRect(0, 3, 0, 1, 0),
      ...boxWalls(0, 3, 0, 1, 0, undefined, true),
      // Wide gate replacing one front wall
      { type: 'gate' as const, gx: 1, gy: 0, gz: 1, rotation: 2, variant: 0 as PieceVariant },
      ...roofRect(0, 3, 0, 1, 1),
    ].filter((p) => !(p.type === 'wall' && p.gx === 1 && p.gy === 0 && p.gz === 1 && p.rotation === 2)),
  },
  {
    id: 'prefab_lighthouse',
    name: 'Latarnia morska',
    subtitle: 'Smukła wieża 1×1 wysoka na 4 piętra',
    footprint: '1×1',
    pieces: [
      { type: 'floor', gx: 0, gy: 0, gz: 0, rotation: 0 },
      ...boxWalls(0, 0, 0, 0, 0, { side: 'S', x: 0 }, false),
      { type: 'ladder', gx: 0, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'trapdoor', gx: 0, gy: 1, gz: 0, rotation: 0 },
      ...boxWalls(0, 0, 0, 0, 1, undefined, true),
      { type: 'ladder', gx: 0, gy: 1, gz: 0, rotation: 0, variant: 0 },
      { type: 'trapdoor', gx: 0, gy: 2, gz: 0, rotation: 0 },
      ...boxWalls(0, 0, 0, 0, 2, undefined, true),
      { type: 'ladder', gx: 0, gy: 2, gz: 0, rotation: 0, variant: 0 },
      { type: 'floor', gx: 0, gy: 3, gz: 0, rotation: 0 },
      { type: 'pillar', gx: 0, gy: 3, gz: 0, rotation: 0, variant: 1 },
      { type: 'floor', gx: 0, gy: 4, gz: 0, rotation: 0 },
    ],
  },
  {
    id: 'prefab_defense_wall',
    name: 'Mur obronny z bramą',
    subtitle: 'Odcinek 5 pól z palisadą, bramą i chodnikiem',
    footprint: '5×1',
    pieces: [
      { type: 'palisade', gx: 0, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'palisade', gx: 1, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'gate', gx: 2, gy: 0, gz: 0, rotation: 0, variant: 2 },
      { type: 'palisade', gx: 3, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'palisade', gx: 4, gy: 0, gz: 0, rotation: 0, variant: 0 },
      { type: 'floor', gx: 0, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 1, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 2, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 3, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 4, gy: 1, gz: 0, rotation: 0 },
      { type: 'half_wall', gx: 0, gy: 1, gz: 0, rotation: 0, variant: 1 },
      { type: 'half_wall', gx: 1, gy: 1, gz: 0, rotation: 0, variant: 1 },
      { type: 'half_wall', gx: 2, gy: 1, gz: 0, rotation: 0, variant: 1 },
      { type: 'half_wall', gx: 3, gy: 1, gz: 0, rotation: 0, variant: 1 },
      { type: 'half_wall', gx: 4, gy: 1, gz: 0, rotation: 0, variant: 1 },
    ],
  },
  {
    id: 'prefab_villa',
    name: 'Willa z balkonem',
    subtitle: 'Piętrowa willa 3×2 z prawdziwymi schodami i tarasem',
    footprint: '3×3',
    pieces: [
      ...floorRect(0, 2, 0, 1, 0),
      ...boxWalls(0, 2, 0, 1, 0, { side: 'S', x: 1 }, true),
      { type: 'stairs', gx: 2, gy: 0, gz: 0, rotation: 0, variant: 2 },
      { type: 'floor', gx: 0, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 1, gy: 1, gz: 0, rotation: 0 },
      { type: 'floor', gx: 0, gy: 1, gz: 1, rotation: 0 },
      { type: 'floor', gx: 1, gy: 1, gz: 1, rotation: 0 },
      { type: 'floor', gx: 2, gy: 1, gz: 1, rotation: 0 },
      ...boxWalls(0, 2, 0, 1, 1, { side: 'S', x: 1 }, true),
      // Upper balcony overlooking the sea
      { type: 'balcony', gx: 0, gy: 1, gz: 2, rotation: 0, variant: 2 },
      { type: 'balcony', gx: 1, gy: 1, gz: 2, rotation: 0, variant: 2 },
      { type: 'balcony', gx: 2, gy: 1, gz: 2, rotation: 0, variant: 2 },
      ...roofRect(0, 2, 0, 1, 2),
    ],
  },
];

export function getPrefabDef(id: string): BuildingPrefabDef | undefined {
  return BUILDING_PREFABS.find((p) => p.id === id);
}

export function getPrefabCost(prefab: BuildingPrefabDef): number {
  let total = 0;
  for (const p of prefab.pieces) {
    total += getBuildPieceCost(p.type);
  }
  return total;
}

/**
 * Rotates a prefab piece spec clockwise in the XZ plane by `rotSteps * 90°`.
 * Matches `normalizeGridSlot` edge indexing (0=N, 1=E, 2=S, 3=W) with zero seam drift.
 */
export function rotatePrefabPiece(
  p: PrefabPieceSpec,
  rotSteps: number
): { gx: number; gy: number; gz: number; rotation: number } {
  const steps = ((rotSteps % 4) + 4) % 4;
  let gx = p.gx;
  let gz = p.gz;
  let rot = p.rotation;
  for (let i = 0; i < steps; i++) {
    const nx = -gz - 1;
    const nz = gx;
    gx = nx;
    gz = nz;
    rot = (rot + 1) % 4;
  }
  return { gx, gy: p.gy, gz, rotation: rot };
}
