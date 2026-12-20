import * as THREE from 'three';
import type { OreType } from './types';

export const WATER_LEVEL = 0.0;
export const ISLAND_RADIUS = 170;
export const WORLD_EXTENT = 1650;
export const WORLD_HALF_EXTENT = 2500;

export type IslandId =
  | 'starter'
  | 'mountain'
  | 'sunlands'
  | 'volcanic'
  | 'jungle'
  | 'swamp'
  | 'crystal'
  | 'ruins';
export type BiomeId =
  | 'meadow'
  | 'mountain'
  | 'desert'
  | 'prairie'
  | 'savanna'
  | 'volcanic'
  | 'jungle'
  | 'swamp'
  | 'crystal'
  | 'ruins'
  | 'ocean';

export interface IslandDef {
  id: IslandId;
  name: string;
  subtitle: string;
  cx: number;
  cz: number;
  radius: number;
  lakeCx: number;
  lakeCz: number;
  lakeRx: number;
  lakeRz: number;
  harborX: number;
  harborZ: number;
}

export const ISLANDS: IslandDef[] = [
  {
    id: 'starter',
    name: 'Zielony Brzeg',
    subtitle: 'Łąki, las i słodkie jezioro',
    cx: 0,
    cz: 0,
    radius: 170,
    lakeCx: 25,
    lakeCz: -14,
    lakeRx: 32,
    lakeRz: 25,
    harborX: -71,
    harborZ: 110,
  },
  {
    id: 'mountain',
    name: 'Mroźne Góry',
    subtitle: 'Alpejskie szczyty, śnieg i bogate złoża',
    cx: 930,
    cz: -650,
    radius: 152,
    lakeCx: 909,
    lakeCz: -665,
    lakeRx: 21,
    lakeRz: 18,
    harborX: 828,
    harborZ: -560,
  },
  {
    id: 'sunlands',
    name: 'Słoneczne Krainy',
    subtitle: 'Pustynia, Preria i Sawanna z oazą',
    cx: -910,
    cz: 630,
    radius: 172,
    lakeCx: -876,
    lakeCz: 605,
    lakeRx: 22,
    lakeRz: 20,
    harborX: -792,
    harborZ: 544,
  },
  {
    id: 'volcanic',
    name: 'Wulkaniczna Grań',
    subtitle: 'Bazaltowa kaldera, gęsty węgiel i złoto',
    cx: 1030,
    cz: 890,
    radius: 160,
    lakeCx: 1057,
    lakeCz: 866,
    lakeRx: 20,
    lakeRz: 17,
    harborX: 922,
    harborZ: 785,
  },
  {
    id: 'jungle',
    name: 'Szmaragdowa Dżungla',
    subtitle: 'Tropikalna puszcza, zioła i błękitna laguna',
    cx: -980,
    cz: -820,
    radius: 166,
    lakeCx: -960,
    lakeCz: -802,
    lakeRx: 25,
    lakeRz: 21,
    harborX: -865,
    harborZ: -727,
  },
  {
    id: 'swamp',
    name: 'Mroczne Bagna',
    subtitle: 'Mgliste torfowiska, rzadkie zioła bagienne i dzikie rozlewiska',
    cx: 42,
    cz: 1175,
    radius: 160,
    lakeCx: 59,
    lakeCz: 1188,
    lakeRx: 29,
    lakeRz: 24,
    harborX: 36,
    harborZ: 1034,
  },
  {
    id: 'crystal',
    name: 'Kryształowy Atol',
    subtitle: 'Koralowa laguna, kryształy głębin i lśniące złoża',
    cx: -1380,
    cz: -64,
    radius: 152,
    lakeCx: -1376,
    lakeCz: -56,
    lakeRx: 31,
    lakeRz: 25,
    harborX: -1242,
    harborZ: -58,
  },
  {
    id: 'ruins',
    name: 'Zatopione Ruiny',
    subtitle: 'Kamienne tarasy pradawnych strażników, złoto i monety',
    cx: 1420,
    cz: 78,
    radius: 158,
    lakeCx: 1402,
    lakeCz: 67,
    lakeRx: 22,
    lakeRz: 20,
    harborX: 1282,
    harborZ: 72,
  },
];

export function getWaterWaveOffset(
  x: number,
  z: number,
  elapsed: number,
  stormMult = 1
): number {
  const s = 1 + Math.max(0, stormMult - 1) * 0.9;
  const w1 = Math.sin(x * 0.14 + z * 0.05 + elapsed * 1.45);
  const w2 = Math.cos(z * 0.18 - x * 0.07 - elapsed * 1.18);
  const w3 = Math.sin((x + z) * 0.095 + elapsed * 0.85);
  const w4 = Math.sin((x * 0.27 - z * 0.22) + elapsed * 2.15);
  // Sharper crests (positive peaks lifted slightly higher, troughs gentler)
  const raw = w1 * 0.18 + w2 * 0.14 + w3 * 0.11 + w4 * 0.055;
  const sharpened = raw + (raw > 0 ? raw * raw * 0.42 : 0);
  return sharpened * s;
}

export function getWaterSurfaceY(
  x: number,
  z: number,
  elapsed: number,
  stormMult = 1
): number {
  return WATER_LEVEL + getWaterWaveOffset(x, z, elapsed, stormMult);
}

export interface ClimbableRockDef {
  id: number;
  x: number;
  z: number;
  baseY: number;
  radius: number;
  height: number;
  /** Direction (radians) pointing FROM rock center OUT toward the gentle climbable ramp foot */
  rampAngle: number;
  rampLength: number;
  rampWidth: number;
  ores: {
    type: OreType;
    /** Offset in rock local plane */
    lx: number;
    lz: number;
  }[];
}

// Smooth deterministic 2D value noise
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm(x: number, z: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * (noise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return v;
}

function angularDelta(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

/**
 * Returns smoothed weights [desert, prairie, savanna] for Sunlands Island (-260, 180).
 */
export function getSunlandsSectorWeights(x: number, z: number): {
  desert: number;
  prairie: number;
  savanna: number;
} {
  const dx = x - ISLANDS[2].cx;
  const dz = z - ISLANDS[2].cz;
  const angle = Math.atan2(dz, dx) + fbm(x * 0.015 + 2.1, z * 0.015 - 1.4) * 0.25;
  // Desert centered in WSW (+2.45 rad), Prairie in NNW (-1.55 rad), Savanna in E/NE (-0.15 rad)
  const wDesert = Math.pow(Math.max(0, Math.cos(angularDelta(angle, 2.45) * 0.85)), 1.7);
  const wPrairie = Math.pow(Math.max(0, Math.cos(angularDelta(angle, -1.55) * 0.85)), 1.7);
  const wSavanna = Math.pow(Math.max(0, Math.cos(angularDelta(angle, -0.15) * 0.85)), 1.7);
  const sum = Math.max(0.0001, wDesert + wPrairie + wSavanna);
  return {
    desert: wDesert / sum,
    prairie: wPrairie / sum,
    savanna: wSavanna / sum,
  };
}

function getStarterIslandHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  if (dist > ISLAND_RADIUS * 1.48) return -5.5;
  const angle = Math.atan2(z, x);

  const coastMod =
    1 +
    0.12 * Math.sin(angle * 3 + 0.5) +
    0.08 * Math.cos(angle * 5 - 1.1) +
    0.05 * Math.sin(angle * 7 + 2.2);
  const effectiveR = ISLAND_RADIUS * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.62) {
    const s = THREE.MathUtils.clamp((t - 0.62) / 0.44, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  const hills =
    fbm(x * 0.016 + 3.1, z * 0.016 - 1.7) * 5.2 +
    fbm(x * 0.045 - 8.4, z * 0.045 + 4.2) * 1.15;

  let h = oceanFloor + islandMask * (8.6 + hills);

  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: -14, z: 18, r: 26, flatR: 13, y: 3.2 },
    { x: -8, z: -14, r: 19, flatR: 9.5, y: 3.2 },
    { x: 6, z: 42, r: 18, flatR: 9, y: 3.2 },
    { x: 10, z: -46, r: 19, flatR: 9.5, y: 3.6 },
    { x: -46, z: 32, r: 17, flatR: 8.5, y: 3.2 },
  ];

  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  const lx = (x - 18) / 23;
  const lz = (z + 10) / 18;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.14;
  if (lakeDist < 1.28) {
    const k = THREE.MathUtils.clamp((1.28 - lakeDist) / 0.65, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.8, smooth);
  }

  return h;
}

function getMountainIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[1];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.13 * Math.sin(angle * 3 - 0.9) +
    0.09 * Math.cos(angle * 4 + 1.4) +
    0.05 * Math.sin(angle * 6 + 0.3);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.6) {
    const s = THREE.MathUtils.clamp((t - 0.6) / 0.42, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  // Dramatic alpine ridges + tall snowy twin summits
  const ridge = 1 - Math.abs(fbm(dx * 0.024 + 9.2, dz * 0.024 - 6.1));
  const crag = fbm(dx * 0.055 - 3.3, dz * 0.055 + 7.4) * 2.1;
  const coreRise = Math.max(0, 1 - t * 1.05);
  const mountainMass = 7.4 + coreRise * 12.2 + Math.pow(ridge, 1.35) * 9.5 + crag;

  let h = oceanFloor + islandMask * mountainMass;

  // Gentle harbor landing cove & walkable camp plateau facing SW toward Starter Island
  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx - 50, z: isl.cz + 46, r: 24, flatR: 11, y: 2.3 }, // Harbor camp
    { x: isl.cx - 22, z: isl.cz + 18, r: 18, flatR: 8.5, y: 5.4 }, // Mid alpine terrace
    { x: isl.cx + 24, z: isl.cz - 24, r: 19, flatR: 9.0, y: 9.2 }, // High mountain build plateau
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  // Glacial freshwater lake
  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.14;
  if (lakeDist < 1.25) {
    const k = THREE.MathUtils.clamp((1.25 - lakeDist) / 0.62, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.5, smooth);
  }

  return h;
}

function getSunlandsIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[2];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.11 * Math.sin(angle * 3 + 1.8) +
    0.07 * Math.cos(angle * 5 - 0.7) +
    0.04 * Math.sin(angle * 7 + 1.1);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.63) {
    const s = THREE.MathUtils.clamp((t - 0.63) / 0.43, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  const weights = getSunlandsSectorWeights(x, z);

  // Desert: wind-swept rolling dunes
  const duneWaves =
    Math.sin(dx * 0.13 + dz * 0.09 + fbm(dx * 0.03, dz * 0.03) * 2.2) * 1.9 +
    fbm(dx * 0.028 + 12, dz * 0.028 - 4) * 2.6;
  const desertProfile = 8.4 + duneWaves;

  // Prairie: open gentle rolling golden grass plains
  const prairieProfile =
    8.2 +
    fbm(dx * 0.015 - 5.1, dz * 0.015 + 2.8) * 2.4 +
    fbm(dx * 0.05, dz * 0.05) * 0.55;

  // Savanna: warm terrace hills
  const savannaProfile =
    8.8 +
    fbm(dx * 0.02 + 4.3, dz * 0.02 + 9.1) * 3.1 +
    Math.sin(dx * 0.05) * 0.45;

  const blendedLand =
    desertProfile * weights.desert +
    prairieProfile * weights.prairie +
    savannaProfile * weights.savanna;

  let h = oceanFloor + islandMask * blendedLand;

  // Flat camp/build terraces + sandy NE landing bay
  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx + 58, z: isl.cz - 42, r: 24, flatR: 11, y: 2.3 }, // NE arrival landing bay
    { x: isl.cx - 4, z: isl.cz - 42, r: 22, flatR: 11, y: 3.4 }, // Prairie build glade
    { x: isl.cx - 44, z: isl.cz + 30, r: 17, flatR: 8.5, y: 6.4 }, // Desert mesa summit terrace
    { x: isl.cx + 34, z: isl.cz + 26, r: 20, flatR: 10, y: 3.6 }, // Savanna acacia plateau
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  // Oasis freshwater pond in the Savanna/East center
  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.14;
  if (lakeDist < 1.25) {
    const k = THREE.MathUtils.clamp((1.25 - lakeDist) / 0.62, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.5, smooth);
  }

  return h;
}

function getVolcanicIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[3];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.14 * Math.sin(angle * 3 - 1.2) +
    0.09 * Math.cos(angle * 5 + 0.7) +
    0.05 * Math.sin(angle * 7 - 0.5);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.6) {
    const s = THREE.MathUtils.clamp((t - 0.6) / 0.42, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  // Dramatic caldera crater ring centered slightly SW of island center
  const calD = Math.hypot(dx + 14, dz - 16);
  const rimPeak = Math.exp(-Math.pow((calD - 30) / 14, 2)) * 13.5;
  const craterDip = calD < 20 ? (1 - calD / 20) * 6.8 : 0;
  const basaltNoise =
    fbm(dx * 0.025 + 6.4, dz * 0.025 - 3.1) * 3.4 +
    fbm(dx * 0.06 - 2.1, dz * 0.06 + 5.7) * 1.1;

  let h = oceanFloor + islandMask * (8.4 + rimPeak - craterDip + basaltNoise);

  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx - 48, z: isl.cz - 46, r: 23, flatR: 10.5, y: 2.4 }, // NW arrival harbor beach
    { x: isl.cx + 38, z: isl.cz + 34, r: 19, flatR: 9.0, y: 4.2 }, // SE basalt camp shelf
    { x: isl.cx - 14, z: isl.cz + 16, r: 16, flatR: 8.0, y: 5.1 }, // Caldera inner floor
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.14;
  if (lakeDist < 1.25) {
    const k = THREE.MathUtils.clamp((1.25 - lakeDist) / 0.62, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.2, smooth);
  }

  return h;
}

function getJungleIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[4];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.12 * Math.sin(angle * 3 + 2.1) +
    0.08 * Math.cos(angle * 4 - 1.3) +
    0.05 * Math.sin(angle * 6 + 0.9);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.62) {
    const s = THREE.MathUtils.clamp((t - 0.62) / 0.43, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  const hills =
    fbm(dx * 0.017 - 4.2, dz * 0.017 + 7.1) * 5.6 +
    fbm(dx * 0.048 + 3.1, dz * 0.048 - 2.6) * 1.3;
  const canopyRidge = Math.max(0, 1 - t * 1.1) * 3.8;

  let h = oceanFloor + islandMask * (8.9 + canopyRidge + hills);

  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx + 50, z: isl.cz + 42, r: 24, flatR: 11, y: 2.3 }, // SE landing bay
    { x: isl.cx - 32, z: isl.cz + 26, r: 19, flatR: 9.5, y: 4.2 }, // Emerald glade
    { x: isl.cx - 18, z: isl.cz - 38, r: 18, flatR: 8.5, y: 6.2 }, // Rainforest upper plateau
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.14;
  if (lakeDist < 1.25) {
    const k = THREE.MathUtils.clamp((1.25 - lakeDist) / 0.62, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.5, smooth);
  }

  return h;
}

function getSwampIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[5];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.13 * Math.sin(angle * 3 - 0.4) +
    0.09 * Math.cos(angle * 5 + 1.2) +
    0.06 * Math.sin(angle * 7 - 1.5);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.62) {
    const s = THREE.MathUtils.clamp((t - 0.62) / 0.43, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  const bogUndulation =
    fbm(dx * 0.02 + 2.4, dz * 0.02 - 5.2) * 3.1 +
    fbm(dx * 0.055 - 1.7, dz * 0.055 + 3.4) * 1.1;
  const puddleDip = Math.sin(dx * 0.09 + dz * 0.07) * 0.55;

  let h = oceanFloor + islandMask * (7.3 + bogUndulation + puddleDip);

  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx - 4, z: isl.cz - 52, r: 22, flatR: 10, y: 2.1 }, // N landing marsh
    { x: isl.cx - 38, z: isl.cz + 22, r: 18, flatR: 8.5, y: 2.8 }, // Western peat mound
    { x: isl.cx + 42, z: isl.cz - 18, r: 18, flatR: 8.5, y: 3.1 }, // Eastern mossy shelf
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.16;
  if (lakeDist < 1.3) {
    const k = THREE.MathUtils.clamp((1.3 - lakeDist) / 0.65, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.0, smooth);
  }

  return h;
}

function getCrystalIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[6];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.12 * Math.sin(angle * 4 + 0.6) +
    0.07 * Math.cos(angle * 6 - 0.9);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.64) {
    const s = THREE.MathUtils.clamp((t - 0.64) / 0.4, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  // Atoll ring ridge surrounding a central crystal lagoon
  const ringProfile = Math.exp(-Math.pow((t - 0.56) / 0.24, 2)) * 5.2;
  const spires = Math.max(0, fbm(dx * 0.032 + 7.1, dz * 0.032 - 3.8)) * 4.4;

  let h = oceanFloor + islandMask * (7.4 + ringProfile + spires);

  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx + 56, z: isl.cz + 4, r: 22, flatR: 10, y: 2.2 }, // E coral harbor beach
    { x: isl.cx - 48, z: isl.cz - 28, r: 17, flatR: 8.5, y: 4.5 }, // Crystal spire terrace
    { x: isl.cx + 12, z: isl.cz - 50, r: 16, flatR: 8.0, y: 3.8 }, // North reef ridge
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.055, z * 0.055) * 0.12;
  if (lakeDist < 1.24) {
    const k = THREE.MathUtils.clamp((1.24 - lakeDist) / 0.58, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.2, smooth);
  }

  return h;
}

function getRuinsIslandHeight(x: number, z: number): number {
  const isl = ISLANDS[7];
  const dx = x - isl.cx;
  const dz = z - isl.cz;
  const dist = Math.hypot(dx, dz);
  if (dist > isl.radius * 1.48) return -5.5;

  const angle = Math.atan2(dz, dx);
  const coastMod =
    1 +
    0.11 * Math.sin(angle * 4 - 1.1) +
    0.07 * Math.cos(angle * 5 + 0.5);
  const effectiveR = isl.radius * coastMod;

  const t = dist / effectiveR;
  let islandMask = 1;
  if (t > 0.62) {
    const s = THREE.MathUtils.clamp((t - 0.62) / 0.42, 0, 1);
    islandMask = 1 - s * s * (3 - 2 * s);
  }
  const oceanFloor = -5.5;

  // Stepped ancient citadel stone terraces
  const rawSteps = Math.max(0, 1 - t * 0.95) * 9.5;
  const stepped = Math.floor(rawSteps * 0.6) / 0.6 + (rawSteps % 1.65) * 0.25;
  const ruinNoise = fbm(dx * 0.028 - 3.9, dz * 0.028 + 6.3) * 2.4;

  let h = oceanFloor + islandMask * (7.9 + stepped + ruinNoise);

  const clearings: Array<{ x: number; z: number; r: number; flatR: number; y: number }> = [
    { x: isl.cx - 56, z: isl.cz - 4, r: 22, flatR: 10.5, y: 2.3 }, // W ancient pier
    { x: isl.cx + 2, z: isl.cz + 2, r: 22, flatR: 11.5, y: 7.4 }, // Citadel courtyard plateau
    { x: isl.cx + 42, z: isl.cz - 34, r: 17, flatR: 8.5, y: 5.2 }, // NE temple terrace
  ];
  for (const cl of clearings) {
    const cd = Math.hypot(x - cl.x, z - cl.z);
    if (cd < cl.r) {
      if (cd <= cl.flatR) {
        h = cl.y;
      } else {
        const k = 1 - (cd - cl.flatR) / (cl.r - cl.flatR);
        const smooth = k * k * (3 - 2 * k);
        h = THREE.MathUtils.lerp(h, cl.y, smooth);
      }
    }
  }

  const lx = (x - isl.lakeCx) / isl.lakeRx;
  const lz = (z - isl.lakeCz) / isl.lakeRz;
  const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.12;
  if (lakeDist < 1.24) {
    const k = THREE.MathUtils.clamp((1.24 - lakeDist) / 0.62, 0, 1);
    const smooth = k * k * (3 - 2 * k);
    h = THREE.MathUtils.lerp(h, -2.3, smooth);
  }

  return h;
}

/**
 * Unified terrain height across all 8 archipelago islands + deep ocean seabed.
 * Starter Island (0, 0) height is preserved 1:1 for full save compatibility.
 */
export function getBaseTerrainHeight(x: number, z: number): number {
  const h0 = getStarterIslandHeight(x, z);
  const h1 = getMountainIslandHeight(x, z);
  const h2 = getSunlandsIslandHeight(x, z);
  const h3 = getVolcanicIslandHeight(x, z);
  const h4 = getJungleIslandHeight(x, z);
  const h5 = getSwampIslandHeight(x, z);
  const h6 = getCrystalIslandHeight(x, z);
  const h7 = getRuinsIslandHeight(x, z);
  return Math.max(-5.5, h0, h1, h2, h3, h4, h5, h6, h7);
}

export function getIslandAt(x: number, z: number): IslandDef | null {
  for (const isl of ISLANDS) {
    if (Math.hypot(x - isl.cx, z - isl.cz) <= isl.radius + 16) {
      return isl;
    }
  }
  return null;
}

export function getNearestIsland(x: number, z: number): { island: IslandDef; dist: number } {
  let best = ISLANDS[0];
  let bestDist = Infinity;
  for (const isl of ISLANDS) {
    const d = Math.hypot(x - isl.cx, z - isl.cz);
    if (d < bestDist) {
      bestDist = d;
      best = isl;
    }
  }
  return { island: best, dist: bestDist };
}

export function getBiomeAt(x: number, z: number): BiomeId {
  const h = getBaseTerrainHeight(x, z);
  if (h < WATER_LEVEL - 0.15 && !isLakeWaterAt(x, z)) return 'ocean';

  const isl = getIslandAt(x, z);
  if (!isl) return 'ocean';
  if (isl.id === 'starter') return 'meadow';
  if (isl.id === 'mountain') return 'mountain';
  if (isl.id === 'volcanic') return 'volcanic';
  if (isl.id === 'jungle') return 'jungle';
  if (isl.id === 'swamp') return 'swamp';
  if (isl.id === 'crystal') return 'crystal';
  if (isl.id === 'ruins') return 'ruins';

  const w = getSunlandsSectorWeights(x, z);
  if (w.desert >= w.prairie && w.desert >= w.savanna) return 'desert';
  if (w.prairie >= w.savanna) return 'prairie';
  return 'savanna';
}

export function getBiomeLabel(biome: BiomeId): string {
  switch (biome) {
    case 'meadow':
      return 'Zielony Brzeg';
    case 'mountain':
      return 'Mroźne Góry';
    case 'desert':
      return 'Pustynia';
    case 'prairie':
      return 'Preria';
    case 'savanna':
      return 'Sawanna';
    case 'volcanic':
      return 'Wulkaniczna Grań';
    case 'jungle':
      return 'Szmaragdowa Dżungla';
    case 'swamp':
      return 'Mroczne Bagna';
    case 'crystal':
      return 'Kryształowy Atol';
    case 'ruins':
      return 'Zatopione Ruiny';
    case 'ocean':
      return 'Otwarty Ocean';
  }
}

export function getBiomeWarmthOffset(x: number, z: number, y: number): number {
  const biome = getBiomeAt(x, z);
  if (biome === 'mountain') {
    return -13 - Math.max(0, y - 5) * 0.75;
  }
  if (biome === 'swamp') return -5;
  if (biome === 'ruins') return -2;
  if (biome === 'volcanic') return 16;
  if (biome === 'desert') return 14;
  if (biome === 'savanna') return 8;
  if (biome === 'jungle') return 6;
  if (biome === 'crystal') return 5;
  if (biome === 'prairie') return 3;
  return 0;
}

export function getBiomeThirstMult(biome: BiomeId): number {
  if (biome === 'desert') return 1.42;
  if (biome === 'volcanic') return 1.28;
  if (biome === 'savanna') return 1.18;
  if (biome === 'jungle') return 1.12;
  if (biome === 'crystal') return 1.08;
  if (biome === 'swamp') return 0.92;
  return 1.0;
}

export function isGrasslandAt(x: number, z: number): boolean {
  const h = getBaseTerrainHeight(x, z);
  if (h <= 1.15) return false;
  const biome = getBiomeAt(x, z);
  if (biome === 'desert') {
    const oasis = ISLANDS[2];
    return Math.hypot(x - oasis.lakeCx, z - oasis.lakeCz) < 28;
  }
  if (biome === 'volcanic') {
    return h < 4.8;
  }
  if (biome === 'mountain') {
    return h < 9.5;
  }
  if (biome === 'jungle' || biome === 'swamp') {
    return h < 13.5;
  }
  if (biome === 'crystal' || biome === 'ruins') {
    return h < 11.5;
  }
  return h < 12.5;
}

/**
 * Returns true when (x, z) lies inside any island's freshwater lake/oasis rather than the ocean.
 */
export function isLakeWaterAt(x: number, z: number): boolean {
  for (const isl of ISLANDS) {
    if (Math.hypot(x - isl.cx, z - isl.cz) > 64) continue;
    const lx = (x - isl.lakeCx) / isl.lakeRx;
    const lz = (z - isl.lakeCz) / isl.lakeRz;
    const lakeDist = Math.hypot(lx, lz) + fbm(x * 0.06, z * 0.06) * 0.14;
    if (lakeDist < 1.32) return true;
  }
  return false;
}

/**
 * Curated climbable ore-bearing rock outcrops across all 3 islands.
 */
export function generateClimbableRocks(): ClimbableRockDef[] {
  const specs: Array<{
    x: number;
    z: number;
    radius: number;
    height: number;
    rampAngle: number;
    ores: OreType[];
  }> = [
    // --- Starter Island (identical coordinates preserved for save compatibility) ---
    {
      x: -36,
      z: 6,
      radius: 10.5,
      height: 5.4,
      rampAngle: -0.25,
      ores: ['coal', 'coal', 'copper', 'copper', 'iron'],
    },
    {
      x: 24,
      z: 38,
      radius: 12.0,
      height: 6.8,
      rampAngle: -2.2,
      ores: ['coal', 'coal', 'copper', 'iron', 'gold'],
    },
    {
      x: -18,
      z: -48,
      radius: 14.0,
      height: 8.2,
      rampAngle: 1.4,
      ores: ['coal', 'coal', 'coal', 'iron', 'iron', 'gold', 'copper'],
    },
    {
      x: 56,
      z: -8,
      radius: 11.5,
      height: 6.4,
      rampAngle: Math.PI + 0.15,
      ores: ['coal', 'coal', 'copper', 'iron', 'gold'],
    },
    {
      x: -62,
      z: -24,
      radius: 12.5,
      height: 7.2,
      rampAngle: 0.45,
      ores: ['coal', 'coal', 'copper', 'copper', 'iron', 'gold'],
    },
    {
      x: -34,
      z: 56,
      radius: 10.0,
      height: 5.0,
      rampAngle: -1.1,
      ores: ['coal', 'coal', 'copper', 'iron', 'sulfur'],
    },
    {
      x: 42,
      z: -54,
      radius: 13.0,
      height: 7.8,
      rampAngle: 2.35,
      ores: ['coal', 'coal', 'coal', 'iron', 'gold', 'gold', 'sulfur'],
    },
    // --- Mountain Island ("Mroźne Góry") — dense rich veins ---
    {
      x: ISLANDS[1].cx - 38,
      z: ISLANDS[1].cz + 6,
      radius: 12.0,
      height: 6.2,
      rampAngle: 0.4,
      ores: ['coal', 'coal', 'iron', 'iron', 'gold', 'sulfur'],
    },
    {
      x: ISLANDS[1].cx + 36,
      z: ISLANDS[1].cz + 24,
      radius: 13.5,
      height: 7.4,
      rampAngle: -2.4,
      ores: ['coal', 'coal', 'iron', 'iron', 'gold', 'obsidian'],
    },
    {
      x: ISLANDS[1].cx - 8,
      z: ISLANDS[1].cz - 48,
      radius: 14.0,
      height: 7.8,
      rampAngle: 1.35,
      ores: ['coal', 'coal', 'iron', 'iron', 'obsidian', 'gold', 'gold'],
    },
    {
      x: ISLANDS[1].cx + 48,
      z: ISLANDS[1].cz - 32,
      radius: 12.0,
      height: 6.8,
      rampAngle: 2.9,
      ores: ['coal', 'copper', 'iron', 'iron', 'sulfur'],
    },
    // --- Sunlands Island ("Słoneczne Krainy") — sandstone/savanna outcrops ---
    {
      x: ISLANDS[2].cx + 28,
      z: ISLANDS[2].cz - 18,
      radius: 11.5,
      height: 5.4,
      rampAngle: 1.8,
      ores: ['coal', 'copper', 'copper', 'iron', 'gold'],
    },
    {
      x: ISLANDS[2].cx - 46,
      z: ISLANDS[2].cz + 36,
      radius: 12.5,
      height: 5.8,
      rampAngle: -0.6,
      ores: ['coal', 'coal', 'copper', 'gold', 'sulfur', 'iron'],
    },
    {
      x: ISLANDS[2].cx - 14,
      z: ISLANDS[2].cz - 54,
      radius: 11.0,
      height: 5.0,
      rampAngle: 1.5,
      ores: ['coal', 'copper', 'iron', 'iron'],
    },
    {
      x: ISLANDS[2].cx + 48,
      z: ISLANDS[2].cz + 34,
      radius: 12.0,
      height: 5.6,
      rampAngle: -2.5,
      ores: ['coal', 'coal', 'copper', 'copper', 'gold'],
    },
    // --- Volcanic Island ("Wulkaniczna Grań") — obsidian & sulfur veins with dense coal/iron/gold ---
    {
      x: ISLANDS[3].cx - 42,
      z: ISLANDS[3].cz + 22,
      radius: 12.5,
      height: 6.4,
      rampAngle: 0.6,
      ores: ['coal', 'coal', 'sulfur', 'sulfur', 'iron', 'obsidian', 'obsidian'],
    },
    {
      x: ISLANDS[3].cx + 28,
      z: ISLANDS[3].cz - 42,
      radius: 13.0,
      height: 7.2,
      rampAngle: 2.1,
      ores: ['coal', 'sulfur', 'iron', 'gold', 'obsidian', 'obsidian'],
    },
    {
      x: ISLANDS[3].cx + 48,
      z: ISLANDS[3].cz + 12,
      radius: 11.5,
      height: 5.8,
      rampAngle: -2.6,
      ores: ['coal', 'sulfur', 'copper', 'iron', 'obsidian'],
    },
    // --- Jungle Island ("Szmaragdowa Dżungla") — mossy copper & gold cliffs ---
    {
      x: ISLANDS[4].cx - 46,
      z: ISLANDS[4].cz - 12,
      radius: 12.0,
      height: 5.8,
      rampAngle: 0.3,
      ores: ['coal', 'copper', 'copper', 'iron', 'gold'],
    },
    {
      x: ISLANDS[4].cx + 26,
      z: ISLANDS[4].cz - 52,
      radius: 12.5,
      height: 6.2,
      rampAngle: 1.9,
      ores: ['coal', 'coal', 'copper', 'iron', 'gold', 'sulfur'],
    },
    {
      x: ISLANDS[4].cx + 48,
      z: ISLANDS[4].cz + 6,
      radius: 11.0,
      height: 5.2,
      rampAngle: -2.7,
      ores: ['coal', 'copper', 'copper', 'iron'],
    },
    // --- Swamp Island ("Mroczne Bagna") — dense sulfur, coal, iron & copper ---
    {
      x: ISLANDS[5].cx - 38,
      z: ISLANDS[5].cz + 16,
      radius: 11.5,
      height: 5.2,
      rampAngle: 0.4,
      ores: ['coal', 'sulfur', 'sulfur', 'iron', 'iron'],
    },
    {
      x: ISLANDS[5].cx + 40,
      z: ISLANDS[5].cz - 12,
      radius: 12.0,
      height: 5.8,
      rampAngle: -2.3,
      ores: ['coal', 'sulfur', 'iron', 'iron', 'gold'],
    },
    // --- Crystal Atoll ("Kryształowy Atol") — copper, gold & rich crystal cliffs ---
    {
      x: ISLANDS[6].cx - 44,
      z: ISLANDS[6].cz - 22,
      radius: 12.0,
      height: 6.2,
      rampAngle: 0.5,
      ores: ['copper', 'copper', 'iron', 'gold', 'obsidian'],
    },
    {
      x: ISLANDS[6].cx + 14,
      z: ISLANDS[6].cz + 48,
      radius: 11.5,
      height: 5.6,
      rampAngle: -1.8,
      ores: ['coal', 'copper', 'iron', 'gold', 'gold'],
    },
    // --- Ruins Island ("Zatopione Ruiny") — dense iron, sulfur, obsidian & gold ---
    {
      x: ISLANDS[7].cx + 32,
      z: ISLANDS[7].cz - 42,
      radius: 13.0,
      height: 6.8,
      rampAngle: 2.1,
      ores: ['coal', 'sulfur', 'iron', 'iron', 'obsidian', 'gold'],
    },
    {
      x: ISLANDS[7].cx - 26,
      z: ISLANDS[7].cz + 46,
      radius: 12.5,
      height: 6.2,
      rampAngle: -0.9,
      ores: ['coal', 'copper', 'iron', 'obsidian', 'gold'],
    },
  ];

  return specs.map((s, idx) => {
    const baseY = getBaseTerrainHeight(s.x, s.z) - 0.6;
    const ores = s.ores.map((type, oi) => {
      const a = (oi / s.ores.length) * Math.PI * 2 + idx * 0.9;
      const r = s.ores.length <= 4 ? 0.36 : oi % 2 === 0 ? 0.42 : 0.25;
      return {
        type,
        lx: Math.cos(a) * r * s.radius,
        lz: Math.sin(a) * r * s.radius,
      };
    });
    return {
      id: idx,
      x: s.x,
      z: s.z,
      baseY,
      radius: s.radius,
      height: s.height,
      rampAngle: s.rampAngle,
      rampLength: s.radius * 1.45,
      rampWidth: Math.max(4.4, s.radius * 0.48),
      ores,
    };
  });
}

export function sampleSingleRockHeight(rock: ClimbableRockDef, x: number, z: number): number {
  const dx = x - rock.x;
  const dz = z - rock.z;

  const cos = Math.cos(rock.rampAngle);
  const sin = Math.sin(rock.rampAngle);
  const u = dx * cos + dz * sin;
  const v = -dx * sin + dz * cos;

  const angle = Math.atan2(dz, dx);
  const edgeNoise =
    1 +
    0.11 * Math.sin(angle * 3 + rock.id * 1.7) +
    0.07 * Math.cos(angle * 5 - rock.id * 0.8);
  const localR = rock.radius * edgeNoise;
  const dist = Math.hypot(dx, dz);

  let bestH = -Infinity;

  if (dist < localR) {
    const t = dist / localR;
    const plateauY = rock.baseY + rock.height;
    if (t <= 0.68) {
      bestH = Math.max(bestH, plateauY);
    } else {
      const k = (t - 0.68) / 0.32;
      const profile = 1 - k * k * (2.4 - 1.4 * k);
      const sideBump = fbm(x * 0.18 + rock.id * 5, z * 0.18) * 0.25 * Math.sin(k * Math.PI);
      bestH = Math.max(bestH, rock.baseY + Math.max(0, profile) * rock.height + sideBump);
    }
  }

  const rampStart = rock.radius * 0.45;
  const rampEnd = rock.radius + rock.rampLength * 0.55;
  if (u >= rampStart - 1.2 && u <= rampEnd) {
    const rt = THREE.MathUtils.clamp((u - rampStart) / (rampEnd - rampStart), 0, 1);
    const halfW = rock.rampWidth * (0.54 + 0.26 * rt);
    const absV = Math.abs(v);
    if (absV < halfW + 1.6) {
      const sideFactor =
        absV <= halfW ? 1 : 1 - THREE.MathUtils.clamp((absV - halfW) / 1.6, 0, 1);
      const smoothSide = sideFactor * sideFactor * (3 - 2 * sideFactor);
      const footY =
        getBaseTerrainHeight(rock.x + cos * rampEnd, rock.z + sin * rampEnd) - 0.25;
      const topY = rock.baseY + rock.height;
      const rampY = THREE.MathUtils.lerp(topY, footY, rt);
      const localGround = getBaseTerrainHeight(x, z) - 0.4;
      const h = THREE.MathUtils.lerp(localGround, rampY, smoothSide);
      if (h > localGround + 0.02) {
        bestH = Math.max(bestH, h);
      }
    }
  }

  return bestH;
}

export function buildClimbableRockGeometry(rock: ClimbableRockDef): THREE.BufferGeometry {
  const span = (rock.radius + rock.rampLength * 0.62) * 2;
  const segs = 28;
  const geo = new THREE.PlaneGeometry(span, span, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const lz = pos.getZ(i);
    const wx = rock.x + lx;
    const wz = rock.z + lz;
    const groundY = getBaseTerrainHeight(wx, wz);
    const rockY = sampleSingleRockHeight(rock, wx, wz);
    if (rockY > groundY - 0.15) {
      pos.setY(i, rockY);
    } else {
      pos.setY(i, groundY - 1.4);
    }
  }

  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  return flat;
}

/**
 * Generates high-detail faceted low-poly island mesh centered on `island`,
 * baked directly into world coordinates for 1:1 collision and raycast alignment.
 */
export function buildIslandTerrainGeometryFor(island: IslandDef): THREE.BufferGeometry {
  const span = Math.ceil(island.radius * 2.95);
  const segs = 128;
  const geo = new THREE.PlaneGeometry(span, span, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const wx = island.cx + pos.getX(i);
    const wz = island.cz + pos.getZ(i);
    pos.setX(i, wx);
    pos.setZ(i, wz);
    pos.setY(i, getBaseTerrainHeight(wx, wz));
  }

  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();

  const fPos = flat.attributes.position as THREE.BufferAttribute;
  const fNorm = flat.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(fPos.count * 3);

  const cDeepSand = new THREE.Color('#8e7f63');
  const cSand = new THREE.Color('#dcc38e');
  const cGrassLow = new THREE.Color('#74944e');
  const cGrassMid = new THREE.Color('#638544');
  const cGrassWarm = new THREE.Color('#8a9e52');
  const cRockSlope = new THREE.Color('#878074');

  // Mountain palette
  const cAlpineRock = new THREE.Color('#6f7782');
  const cAlpineSlate = new THREE.Color('#5a626d');
  const cAlpineGrass = new THREE.Color('#587654');
  const cSnow = new THREE.Color('#edf3f8');
  const cGlacialShore = new THREE.Color('#8e959c');

  // Sunlands palette (Desert, Prairie, Savanna)
  const cDesertDune = new THREE.Color('#e0ba6c');
  const cDesertOchre = new THREE.Color('#cc8a48');
  const cPrairieGold = new THREE.Color('#9faa4a');
  const cPrairieGreen = new THREE.Color('#7d9a45');
  const cSavannaDry = new THREE.Color('#b89a4e');
  const cSavannaOlive = new THREE.Color('#8e8c41');

  // Volcanic palette
  const cVolcanicAsh = new THREE.Color('#3b3736');
  const cVolcanicBasalt = new THREE.Color('#272529');
  const cVolcanicSulfur = new THREE.Color('#a68b38');
  const cVolcanicEmber = new THREE.Color('#7a3b26');

  // Jungle palette
  const cJungleLush = new THREE.Color('#2f6b35');
  const cJungleDeep = new THREE.Color('#21522b');
  const cJungleMoss = new THREE.Color('#4d853c');
  const cJungleClay = new THREE.Color('#6b563a');

  // Swamp palette
  const cSwampPeat = new THREE.Color('#3b4a33');
  const cSwampMoss = new THREE.Color('#536e3b');
  const cSwampMud = new THREE.Color('#4a3c2c');
  const cSwampGlow = new THREE.Color('#4f7d5b');

  // Crystal Atoll palette
  const cCoralSand = new THREE.Color('#e8dec0');
  const cCrystalTurq = new THREE.Color('#5bb8b2');
  const cCrystalLilac = new THREE.Color('#8e84b8');
  const cCrystalStone = new THREE.Color('#adb3be');

  // Ruins Citadel palette
  const cRuinStone = new THREE.Color('#7c7d78');
  const cRuinCarved = new THREE.Color('#979488');
  const cRuinMoss = new THREE.Color('#5b724b');
  const cRuinSlate = new THREE.Color('#575854');

  const tmp = new THREE.Color();
  const cBlendA = new THREE.Color();
  const cBlendB = new THREE.Color();

  for (let i = 0; i < fPos.count; i += 3) {
    const cx = (fPos.getX(i) + fPos.getX(i + 1) + fPos.getX(i + 2)) / 3;
    const cy = (fPos.getY(i) + fPos.getY(i + 1) + fPos.getY(i + 2)) / 3;
    const cz = (fPos.getZ(i) + fPos.getZ(i + 1) + fPos.getZ(i + 2)) / 3;
    const ny = fNorm.getY(i);
    const patch = noise2D(cx * 0.055 + 11, cz * 0.055 - 7);

    if (island.id === 'starter') {
      if (cy < -0.5) {
        tmp.copy(cDeepSand);
      } else if (cy < 1.15) {
        const t = THREE.MathUtils.clamp((cy + 0.5) / 1.65, 0, 1);
        tmp.copy(cDeepSand).lerp(cSand, t);
      } else if (cy < 2.15) {
        const t = (cy - 1.15) / 1.0;
        tmp.copy(cSand).lerp(cGrassLow, t);
      } else if (ny < 0.82) {
        tmp.copy(cRockSlope);
      } else {
        tmp.copy(cGrassLow).lerp(patch > 0.55 ? cGrassWarm : cGrassMid, Math.min(1, patch));
        const jitter = (hash2(Math.round(cx * 2), Math.round(cz * 2)) - 0.5) * 0.05;
        tmp.offsetHSL(jitter * 0.2, 0, jitter);
      }
    } else if (island.id === 'mountain') {
      if (cy < -0.5) {
        tmp.copy(cDeepSand);
      } else if (cy < 1.1) {
        const t = THREE.MathUtils.clamp((cy + 0.5) / 1.6, 0, 1);
        tmp.copy(cDeepSand).lerp(cGlacialShore, t);
      } else if (cy > 11.4 && ny > 0.58) {
        const snowT = THREE.MathUtils.clamp((cy - 11.4) / 2.2, 0, 1);
        tmp.copy(cAlpineRock).lerp(cSnow, snowT);
      } else if (ny < 0.78 || cy > 7.8) {
        tmp.copy(cAlpineSlate).lerp(cAlpineRock, patch);
      } else {
        tmp.copy(cAlpineGrass).lerp(cAlpineRock, THREE.MathUtils.clamp((cy - 2.0) / 6.5, 0, 0.55));
      }
    } else if (island.id === 'volcanic') {
      if (cy < -0.4) {
        tmp.copy(cVolcanicBasalt);
      } else if (cy < 1.2) {
        const t = THREE.MathUtils.clamp((cy + 0.4) / 1.6, 0, 1);
        tmp.copy(cVolcanicBasalt).lerp(cVolcanicAsh, t);
      } else if (cy > 10.2) {
        tmp.copy(cVolcanicEmber).lerp(cVolcanicSulfur, patch * 0.65);
      } else if (ny < 0.78 || cy > 5.4) {
        tmp.copy(cVolcanicBasalt).lerp(cVolcanicAsh, patch);
      } else {
        tmp.copy(cVolcanicAsh).lerp(cAlpineGrass, patch * 0.35);
      }
      const lakeD = Math.hypot(cx - island.lakeCx, cz - island.lakeCz);
      if (lakeD < 20) {
        tmp.lerp(cVolcanicSulfur, THREE.MathUtils.clamp(1 - lakeD / 20, 0, 1) * 0.55);
      }
    } else if (island.id === 'jungle') {
      if (cy < -0.5) {
        tmp.copy(cDeepSand);
      } else if (cy < 1.15) {
        const t = THREE.MathUtils.clamp((cy + 0.5) / 1.65, 0, 1);
        tmp.copy(cDeepSand).lerp(cSand, t);
      } else if (ny < 0.78) {
        tmp.copy(cJungleClay).lerp(cRockSlope, 0.35);
      } else {
        tmp.copy(cJungleLush).lerp(patch > 0.5 ? cJungleMoss : cJungleDeep, Math.min(1, patch));
      }
    } else if (island.id === 'swamp') {
      if (cy < -0.4) {
        tmp.copy(cSwampMud);
      } else if (cy < 1.1) {
        const t = THREE.MathUtils.clamp((cy + 0.4) / 1.5, 0, 1);
        tmp.copy(cSwampMud).lerp(cSwampPeat, t);
      } else if (ny < 0.78) {
        tmp.copy(cSwampMud).lerp(cRockSlope, 0.3);
      } else {
        tmp.copy(cSwampPeat).lerp(patch > 0.58 ? cSwampGlow : cSwampMoss, Math.min(1, patch));
      }
    } else if (island.id === 'crystal') {
      if (cy < -0.4) {
        tmp.copy(cDeepSand);
      } else if (cy < 1.2) {
        const t = THREE.MathUtils.clamp((cy + 0.4) / 1.6, 0, 1);
        tmp.copy(cDeepSand).lerp(cCoralSand, t);
      } else if (cy > 5.4) {
        tmp.copy(cCrystalStone).lerp(patch > 0.5 ? cCrystalLilac : cCrystalTurq, 0.65);
      } else if (ny < 0.78) {
        tmp.copy(cCrystalStone);
      } else {
        tmp.copy(cCoralSand).lerp(cCrystalTurq, patch * 0.48);
      }
    } else if (island.id === 'ruins') {
      if (cy < -0.4) {
        tmp.copy(cDeepSand);
      } else if (cy < 1.1) {
        const t = THREE.MathUtils.clamp((cy + 0.4) / 1.5, 0, 1);
        tmp.copy(cDeepSand).lerp(cSand, t);
      } else if (ny < 0.8 || cy > 6.4) {
        tmp.copy(cRuinSlate).lerp(cRuinCarved, patch * 0.7);
      } else {
        tmp.copy(cRuinStone).lerp(cRuinMoss, patch * 0.72);
      }
    } else {
      // Sunlands: smooth blend between Desert, Prairie & Savanna
      if (cy < -0.5) {
        tmp.copy(cDeepSand);
      } else if (cy < 1.1) {
        const t = THREE.MathUtils.clamp((cy + 0.5) / 1.6, 0, 1);
        tmp.copy(cDeepSand).lerp(cSand, t);
      } else {
        const w = getSunlandsSectorWeights(cx, cz);
        const desertCol = cBlendA.copy(cDesertDune).lerp(cDesertOchre, ny < 0.84 ? 0.85 : patch * 0.45);
        const prairieCol = cBlendB.copy(cPrairieGreen).lerp(cPrairieGold, patch);
        tmp.setRGB(
          desertCol.r * w.desert + prairieCol.r * w.prairie + (ny < 0.82 ? cDesertOchre.r : cSavannaDry.r * (1 - patch * 0.4) + cSavannaOlive.r * patch * 0.4) * w.savanna,
          desertCol.g * w.desert + prairieCol.g * w.prairie + (ny < 0.82 ? cDesertOchre.g : cSavannaDry.g * (1 - patch * 0.4) + cSavannaOlive.g * patch * 0.4) * w.savanna,
          desertCol.b * w.desert + prairieCol.b * w.prairie + (ny < 0.82 ? cDesertOchre.b : cSavannaDry.b * (1 - patch * 0.4) + cSavannaOlive.b * patch * 0.4) * w.savanna
        );
        // Lush green ring right around the Savanna oasis lake
        const oasisD = Math.hypot(cx - island.lakeCx, cz - island.lakeCz);
        if (oasisD < 27) {
          const greenK = Math.pow(THREE.MathUtils.clamp(1 - oasisD / 27, 0, 1), 1.4);
          tmp.lerp(cGrassLow, greenK * 0.85);
        }
      }
    }

    for (let k = 0; k < 3; k++) {
      colors[(i + k) * 3] = tmp.r;
      colors[(i + k) * 3 + 1] = tmp.g;
      colors[(i + k) * 3 + 2] = tmp.b;
    }
  }

  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return flat;
}

export function buildIslandTerrainGeometry(): THREE.BufferGeometry {
  return buildIslandTerrainGeometryFor(ISLANDS[0]);
}

export function buildOceanFloorGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(6800, 6800, 72, 72);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, -5.65);
  }
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  const count = flat.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const cFloor = new THREE.Color('#69604d');
  for (let i = 0; i < count; i++) {
    colors[i * 3] = cFloor.r;
    colors[i * 3 + 1] = cFloor.g;
    colors[i * 3 + 2] = cFloor.b;
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return flat;
}
