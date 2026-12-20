import * as THREE from 'three';
import type {
  AnimalSpecies,
  ArmorTier,
  BoatCannonSlot,
  BoatData,
  BoatDeckBuildData,
  BoatTier,
  CampfireData,
  ChestData,
  ChestTier,
  HorseData,
  LanternData,
  LivestockData,
  PlaceableBuildId,
  PvpTeam,
  SkeletonType,
  StationData,
  SurvivalPropData,
} from './types';
import { getBoatCannonMounts } from './recipes';
import {
  createBuildPieceData,
  rebuildPieceVisual,
  type BuildPieceMaterials,
  type BuildPieceVisual,
} from './building';
import type { RemotePlayerState } from './netProtocol';

const HITBOX_PROXY_MAT = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
});

export interface ChestVisual {
  data: ChestData;
  group: THREE.Group;
  lidPivot: THREE.Group;
}

export interface LanternVisual {
  data: LanternData;
  group: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  light: THREE.PointLight;
  flame?: THREE.Mesh;
  flickerSeed: number;
}

export interface StationVisual {
  data: StationData;
  group: THREE.Group;
  emberMat?: THREE.MeshStandardMaterial;
  light?: THREE.PointLight;
  flickerSeed: number;
}

export interface CampfireVisual {
  data: CampfireData;
  group: THREE.Group;
  flameOuter: THREE.Mesh;
  flameInner: THREE.Mesh;
  emberMat: THREE.MeshStandardMaterial;
  light: THREE.PointLight;
  flickerSeed: number;
}

export interface BoatCannonVisual {
  slot: BoatCannonSlot;
  mountGroup: THREE.Group;
  barrelPivot: THREE.Group;
  muzzleNode: THREE.Object3D;
  recoilTimer: number;
}

export interface BoatVisual {
  data: BoatData;
  group: THREE.Group;
  hullGroup: THREE.Group;
  deckBuildsGroup: THREE.Group;
  sailGroup?: THREE.Group;
  pennantMat?: THREE.MeshStandardMaterial;
  oarLeft: THREE.Mesh;
  oarRight: THREE.Mesh;
  cannonNodes: BoatCannonVisual[];
}

export function getBoatHullScale(tier: BoatTier): { sx: number; sy: number; sz: number } {
  if (tier === 3) return { sx: 6.8, sy: 4.0, sz: 7.3 };
  if (tier === 2) return { sx: 5.0, sy: 3.05, sz: 5.35 };
  return { sx: 3.5, sy: 2.25, sz: 3.7 };
}

export function getBoatDeckMetrics(tier: BoatTier): {
  halfWidth: number;
  minZ: number;
  maxZ: number;
  deckY: number;
  sternDeckMinZ: number;
  sternDeckY: number;
} {
  const { sx, sy, sz } = getBoatHullScale(tier);
  return {
    halfWidth: 0.78 * sx,
    minZ: -1.3 * sz,
    maxZ: 1.46 * sz,
    deckY: 0.14 * sy,
    sternDeckMinZ: tier === 3 ? 0.56 * sz : 999,
    sternDeckY: tier === 3 ? 0.72 * sy : 0.14 * sy,
  };
}

export function getBoatCombatBounds(tier: BoatTier): {
  halfWidth: number;
  halfLength: number;
  minY: number;
  maxY: number;
} {
  const { sx, sy, sz } = getBoatHullScale(tier);
  return {
    halfWidth: 0.88 * sx,
    halfLength: 1.54 * sz,
    minY: -0.6,
    maxY: 1.45 * sy + (tier === 3 ? 5.2 : tier === 2 ? 3.4 : 2.1),
  };
}

export const SKELETON_TYPE_LABELS: Record<SkeletonType, string> = {
  normal: 'Nocny szkielet',
  armored: 'Opancerzony szkielet',
  archer: 'Szkielet łucznik',
  pirate: 'Szkielet pirat',
  berserker: 'Szkielet berserker',
  frost: 'Lodowy szkielet',
  pyro: 'Ognisty szkielet',
  giant: 'Olbrzymi Król Szkieletów',
};

export const SKELETON_TYPE_HP: Record<SkeletonType, number> = {
  normal: 95,
  armored: 135,
  archer: 80,
  pirate: 110,
  berserker: 125,
  frost: 115,
  pyro: 120,
  giant: 320,
};

export interface SkeletonVisual {
  id: string;
  skeletonType: SkeletonType;
  label: string;
  isArmored?: boolean;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  jawPivot?: THREE.Group;
  armLeftPivot: THREE.Group;
  armRightPivot: THREE.Group;
  legLeftPivot: THREE.Group;
  legRightPivot: THREE.Group;
  boneMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshStandardMaterial;
  hp: number;
  maxHp: number;
  attackCooldown: number;
  rangedCooldown: number;
  swingAnim: number;
  hitFlash: number;
  walkPhase: number;
  retreating: boolean;
  emergeProgress: number;
  stunTimer: number;
  lungeTimer: number;
  lungeCooldown: number;
  knockbackVel: THREE.Vector3;
}

const CHEST_PALETTES: Record<
  ChestTier,
  {
    body: string;
    trim: string;
    band: string;
    bandMetal: number;
    bandRough: number;
    clasp: string;
    scale: [number, number, number];
  }
> = {
  wood: {
    body: '#8f5e32',
    trim: '#633e1e',
    band: '#4e555c',
    bandMetal: 0.65,
    bandRough: 0.45,
    clasp: '#e5b842',
    scale: [1, 1, 1],
  },
  copper: {
    body: '#6e4526',
    trim: '#4f3018',
    band: '#cf6f39',
    bandMetal: 0.82,
    bandRough: 0.3,
    clasp: '#f0c850',
    scale: [1.08, 1.04, 1.04],
  },
  iron: {
    body: '#515a63',
    trim: '#3a4149',
    band: '#8d99a6',
    bandMetal: 0.88,
    bandRough: 0.28,
    clasp: '#f2ca52',
    scale: [1.16, 1.08, 1.08],
  },
};

export function createChestVisual(data: ChestData): ChestVisual {
  const tier: ChestTier = data.tier ?? 'wood';
  const pal = CHEST_PALETTES[tier];

  const group = new THREE.Group();
  group.position.set(data.x, data.y, data.z);
  group.rotation.y = data.rotY;
  group.scale.set(pal.scale[0], pal.scale[1], pal.scale[2]);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: pal.body,
    roughness: tier === 'iron' ? 0.48 : 0.78,
    metalness: tier === 'iron' ? 0.58 : 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: pal.trim,
    roughness: tier === 'iron' ? 0.54 : 0.84,
    metalness: tier === 'iron' ? 0.48 : 0.05,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    color: pal.band,
    roughness: pal.bandRough,
    metalness: pal.bandMetal,
  });
  const claspMat = new THREE.MeshStandardMaterial({
    color: pal.clasp,
    roughness: 0.24,
    metalness: 0.9,
  });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'chest', chestId: data.id };
  };

  // Base body
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.52, 0.68), bodyMat);
  body.position.y = 0.28;
  tag(body);
  group.add(body);

  // Corner feet
  const footGeo = new THREE.BoxGeometry(0.14, 0.06, 0.14);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const f = new THREE.Mesh(footGeo, trimMat);
      f.position.set(sx * 0.48, 0.03, sz * 0.26);
      tag(f);
      group.add(f);
    }
  }

  // Side reinforcement corner brackets for copper & iron tiers
  if (tier !== 'wood') {
    const cornerGeo = new THREE.BoxGeometry(0.08, 0.54, 0.08);
    for (const sx of [-0.54, 0.54]) {
      for (const sz of [-0.32, 0.32]) {
        const c = new THREE.Mesh(cornerGeo, bandMat);
        c.position.set(sx, 0.28, sz);
        tag(c);
        group.add(c);
      }
    }
  }

  // Metal bands around base
  const bandXs = tier === 'iron' ? [-0.39, 0, 0.39] : [-0.36, 0.36];
  for (const sx of bandXs) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.71), bandMat);
    band.position.set(sx, 0.28, 0);
    tag(band);
    group.add(band);
  }

  // Hinged lid pivot at rear top edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.54, -0.34);

  const lidBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, 0.72), bodyMat);
  lidBase.position.set(0, 0.09, 0.34);
  tag(lidBase);
  lidPivot.add(lidBase);

  const lidCrown = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.52), trimMat);
  lidCrown.position.set(0, 0.22, 0.34);
  tag(lidCrown);
  lidPivot.add(lidCrown);

  for (const sx of bandXs) {
    const lBand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.21, 0.74), bandMat);
    lBand.position.set(sx, 0.1, 0.34);
    tag(lBand);
    lidPivot.add(lBand);
  }

  // Front golden latch clasp
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.07), claspMat);
  clasp.position.set(0, 0.01, 0.71);
  tag(clasp);
  lidPivot.add(clasp);

  group.add(lidPivot);
  return { data, group, lidPivot };
}

export function createLanternVisual(data: LanternData): LanternVisual {
  const isCeiling = data.mount === 'ceiling';
  const group = new THREE.Group();
  group.position.set(data.x, data.y, data.z);
  group.rotation.y = data.rotY;

  const copperMat = new THREE.MeshStandardMaterial({
    color: '#c96c37',
    roughness: 0.34,
    metalness: 0.78,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#ecc044',
    roughness: 0.22,
    metalness: 0.92,
  });
  const chainMat = new THREE.MeshStandardMaterial({
    color: '#464d55',
    roughness: 0.42,
    metalness: 0.85,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: data.lit ? '#ffe8a3' : '#7c766c',
    emissive: new THREE.Color('#ffaa3b'),
    emissiveIntensity: data.lit ? 2.2 : 0,
    roughness: 0.2,
    metalness: 0.05,
  });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = false;
    m.receiveShadow = true;
    m.userData = { kind: 'lantern', lanternId: data.id };
  };

  // Shift entire lantern assembly down when suspended from a ceiling
  const offsetY = isCeiling ? -1.12 : 0;

  if (isCeiling) {
    const mountPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.19, 0.05, 8),
      chainMat
    );
    mountPlate.position.y = -0.025;
    tag(mountPlate);
    group.add(mountPlate);

    // Interlocking hanging chain links down to the lantern finial ring
    for (let i = 0; i < 3; i++) {
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 5, 10), chainMat);
      link.position.y = -0.08 - i * 0.075;
      if (i % 2 === 1) link.rotation.y = Math.PI / 2;
      tag(link);
      group.add(link);
    }
  }

  // Tiered copper pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.09, 6), copperMat);
  base.position.y = offsetY + 0.045;
  tag(base);
  group.add(base);

  const goldRingBot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 6), goldMat);
  goldRingBot.position.y = offsetY + 0.11;
  tag(goldRingBot);
  group.add(goldRingBot);

  // Glowing golden glass core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.38, 6), coreMat);
  core.position.y = offsetY + 0.32;
  tag(core);
  group.add(core);

  // 4 slender copper corner struts
  const strutGeo = new THREE.BoxGeometry(0.032, 0.4, 0.032);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(strutGeo, copperMat);
    strut.position.set(Math.cos(a) * 0.17, offsetY + 0.32, Math.sin(a) * 0.17);
    tag(strut);
    group.add(strut);
  }

  // Gold upper collar + flared copper roof cap
  const goldRingTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.05, 6), goldMat);
  goldRingTop.position.y = offsetY + 0.53;
  tag(goldRingTop);
  group.add(goldRingTop);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.22, 6), copperMat);
  cap.position.y = offsetY + 0.66;
  tag(cap);
  group.add(cap);

  // Gold hanging ring finial
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 10), goldMat);
  ring.position.y = offsetY + 0.81;
  tag(ring);
  group.add(ring);

  // Real warm dynamic light (no shadow casting to preserve crisp FPS)
  const light = new THREE.PointLight('#ffbd61', data.lit ? 18 : 0, 26, 1.35);
  light.position.set(0, isCeiling ? offsetY + 0.28 : 0.45, 0);
  light.castShadow = false;
  group.add(light);

  // Solid hitbox proxy so ceiling/floor lanterns are effortless to toggle or remove
  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 6), HITBOX_PROXY_MAT);
  hitbox.position.y = offsetY + 0.42;
  hitbox.userData = { kind: 'lantern', lanternId: data.id, isHitbox: true, sharedHitboxMat: true };
  group.add(hitbox);

  return {
    data,
    group,
    coreMat,
    light,
    flickerSeed: Math.random() * 100,
  };
}

export function createCampfireVisual(data: CampfireData): CampfireVisual {
  const group = new THREE.Group();
  group.position.set(data.x, data.y, data.z);
  group.rotation.y = data.rotY;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#6e6a63',
    roughness: 0.92,
    metalness: 0.04,
    flatShading: true,
  });
  const ashMat = new THREE.MeshStandardMaterial({
    color: '#2e2925',
    roughness: 0.96,
    metalness: 0.02,
  });
  const logMat = new THREE.MeshStandardMaterial({
    color: '#5c3c22',
    roughness: 0.86,
    metalness: 0.02,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: data.lit ? '#ff7d26' : '#3a2d24',
    emissive: new THREE.Color('#ff4e12'),
    emissiveIntensity: data.lit ? 1.85 : 0,
    roughness: 0.45,
  });
  const flameOuterMat = new THREE.MeshStandardMaterial({
    color: '#ff7b24',
    emissive: new THREE.Color('#ff5d16'),
    emissiveIntensity: 2.3,
    transparent: true,
    opacity: 0.88,
    roughness: 0.2,
    flatShading: true,
  });
  const flameInnerMat = new THREE.MeshStandardMaterial({
    color: '#ffe066',
    emissive: new THREE.Color('#ffb833'),
    emissiveIntensity: 2.7,
    roughness: 0.15,
    flatShading: true,
  });

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'campfire', campfireId: data.id };
  };

  // Ash & glowing ember bed
  const ashBed = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.07, 10), ashMat);
  ashBed.position.y = 0.035;
  tag(ashBed, false);
  group.add(ashBed);

  const emberMound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), emberMat);
  emberMound.scale.set(1.1, 0.35, 1.1);
  emberMound.position.y = 0.09;
  tag(emberMound, false);
  group.add(emberMound);

  // Ring of 8 stones
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), stoneMat);
    stone.position.set(Math.cos(a) * 0.68, 0.11, Math.sin(a) * 0.68);
    stone.scale.set(1.15, 0.72, 0.95);
    stone.rotation.set(i * 0.4, a, 0.2);
    tag(stone);
    group.add(stone);
  }

  // 4 crossed firewood logs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.98, 6), logMat);
    log.position.set(Math.cos(a) * 0.18, 0.2, Math.sin(a) * 0.18);
    log.rotation.order = 'YXZ';
    log.rotation.y = -a + Math.PI / 2;
    log.rotation.x = 1.16;
    tag(log);
    group.add(log);
  }

  // Dual-layer animated 3D flame
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 6), flameOuterMat);
  flameOuter.position.y = 0.46;
  flameOuter.visible = data.lit;
  tag(flameOuter, false);
  group.add(flameOuter);

  const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 5), flameInnerMat);
  flameInner.position.y = 0.38;
  flameInner.visible = data.lit;
  tag(flameInner, false);
  group.add(flameInner);

  const light = new THREE.PointLight('#ff8f36', data.lit ? 24 : 0, 28, 1.3);
  light.position.set(0, 0.75, 0);
  light.castShadow = false;
  group.add(light);

  return {
    data,
    group,
    flameOuter,
    flameInner,
    emberMat,
    light,
    flickerSeed: Math.random() * 100,
  };
}

/**
 * Composite procedural 3D crafting stations (workbench, furnace, anvil), anchored at y = 0.
 */
export function createStationVisual(data: StationData): StationVisual {
  const group = new THREE.Group();
  group.position.set(data.x, data.y, data.z);
  group.rotation.y = data.rotY;

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'station', stationId: data.id, stationType: data.type };
  };

  if (data.type === 'workbench') {
    const plankMat = new THREE.MeshStandardMaterial({ color: '#9c6c3b', roughness: 0.78, metalness: 0.03 });
    const legMat = new THREE.MeshStandardMaterial({ color: '#6b4725', roughness: 0.85, metalness: 0.04 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#58626b', roughness: 0.36, metalness: 0.78 });
    const clothMat = new THREE.MeshStandardMaterial({ color: '#3b7ea8', roughness: 0.68 });

    // 4 legs
    const legGeo = new THREE.BoxGeometry(0.14, 0.82, 0.14);
    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(sx, 0.41, sz);
        tag(leg);
        group.add(leg);
      }
    }

    // Lower shelf & cross beams
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.64), legMat);
    shelf.position.set(0, 0.24, 0);
    tag(shelf);
    group.add(shelf);

    // Thick plank tabletop
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.11, 0.88), plankMat);
    top.position.set(0, 0.87, 0);
    tag(top);
    group.add(top);

    // Side vise clamp
    const vise = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.32), ironMat);
    vise.position.set(-0.79, 0.84, 0.18);
    tag(vise);
    group.add(vise);

    // Blueprint sheet & wooden mallet resting on top
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.34), clothMat);
    paper.position.set(-0.22, 0.935, 0.04);
    paper.rotation.y = 0.14;
    tag(paper, false);
    group.add(paper);

    const malletHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.36, 6), legMat);
    malletHandle.position.set(0.38, 0.95, 0.08);
    malletHandle.rotation.set(Math.PI / 2, 0, 0.55);
    tag(malletHandle, false);
    group.add(malletHandle);

    const malletHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), ironMat);
    malletHead.position.set(0.48, 0.97, -0.06);
    malletHead.rotation.y = 0.55;
    tag(malletHead, false);
    group.add(malletHead);

    return { data, group, flickerSeed: 0 };
  }

  if (data.type === 'furnace') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#78736b', roughness: 0.92, metalness: 0.05 });
    const darkStoneMat = new THREE.MeshStandardMaterial({ color: '#54504b', roughness: 0.94, metalness: 0.06 });
    const emberMat = new THREE.MeshStandardMaterial({
      color: '#ff9436',
      emissive: new THREE.Color('#ff5e1a'),
      emissiveIntensity: 1.9,
      roughness: 0.35,
    });

    // Stepped hearth foundation
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 1.18), darkStoneMat);
    base.position.set(0, 0.11, 0);
    tag(base);
    group.add(base);

    // Main stone kiln body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.92, 0.96), stoneMat);
    body.position.set(0, 0.68, -0.04);
    tag(body);
    group.add(body);

    // Chimney collar & tapered stack
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.76), darkStoneMat);
    collar.position.set(0, 1.24, -0.06);
    tag(collar);
    group.add(collar);

    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.72, 6), stoneMat);
    chimney.position.set(0, 1.66, -0.08);
    tag(chimney);
    group.add(chimney);

    // Front hearth frame & glowing ember mouth
    const cheekL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.18), darkStoneMat);
    cheekL.position.set(-0.36, 0.5, 0.46);
    tag(cheekL);
    group.add(cheekL);

    const cheekR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.18), darkStoneMat);
    cheekR.position.set(0.36, 0.5, 0.46);
    tag(cheekR);
    group.add(cheekR);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 0.2), darkStoneMat);
    lintel.position.set(0, 0.84, 0.46);
    tag(lintel);
    group.add(lintel);

    const ember = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.14), emberMat);
    ember.position.set(0, 0.42, 0.41);
    tag(ember, false);
    group.add(ember);

    const light = new THREE.PointLight('#ff8f3a', 9.5, 14, 1.5);
    light.position.set(0, 0.52, 0.78);
    light.castShadow = false;
    group.add(light);

    return {
      data,
      group,
      emberMat,
      light,
      flickerSeed: Math.random() * 100,
    };
  }

  if (data.type === 'boatyard') {
    const timberMat = new THREE.MeshStandardMaterial({ color: '#7d532c', roughness: 0.84, metalness: 0.03 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#a27241', roughness: 0.78, metalness: 0.04 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#ebc044', roughness: 0.22, metalness: 0.9 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#5b6670', roughness: 0.35, metalness: 0.8 });
    const sailMat = new THREE.MeshStandardMaterial({ color: '#ede3cf', roughness: 0.72, side: THREE.DoubleSide });

    // Heavy timber slipway skids
    for (const sx of [-0.82, 0.82]) {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 2.2), timberMat);
      skid.position.set(sx, 0.11, 0);
      tag(skid);
      group.add(skid);
    }
    const plankDeck = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 1.95), deckMat);
    plankDeck.position.set(0, 0.26, 0);
    tag(plankDeck);
    group.add(plankDeck);

    // Gantry frame & hanging golden lantern/compass sign
    for (const sx of [-0.86, 0.86]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.78, 0.14), timberMat);
      post.position.set(sx, 1.15, -0.68);
      tag(post);
      group.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.16), timberMat);
    beam.position.set(0, 2.02, -0.68);
    tag(beam);
    group.add(beam);

    // Miniature curved boat rib-hull under construction on cradle
    for (const rz of [-0.36, 0.05, 0.46]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 5, 10, Math.PI), deckMat);
      rib.rotation.z = Math.PI;
      rib.position.set(0, 0.74, rz);
      tag(rib);
      group.add(rib);
    }
    const keel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.35), timberMat);
    keel.position.set(0, 0.36, 0.05);
    tag(keel);
    group.add(keel);

    // Golden compass rose & rolled sailcloth + iron anchor accent
    const compass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 8), goldMat);
    compass.position.set(-0.62, 0.35, 0.65);
    tag(compass);
    group.add(compass);

    const sailRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.92, 8), sailMat);
    sailRoll.rotation.z = Math.PI / 2;
    sailRoll.position.set(0.32, 0.41, 0.68);
    tag(sailRoll);
    group.add(sailRoll);

    const anchorStem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), ironMat);
    anchorStem.position.set(0.78, 0.56, 0.62);
    anchorStem.rotation.z = -0.35;
    tag(anchorStem);
    group.add(anchorStem);

    const light = new THREE.PointLight('#ffca6a', 9.0, 14, 1.45);
    light.position.set(0, 1.75, -0.52);
    light.castShadow = false;
    group.add(light);

    return { data, group, light, flickerSeed: Math.random() * 100 };
  }

  if (data.type === 'tailor') {
    const plankMat = new THREE.MeshStandardMaterial({ color: '#8f5f32', roughness: 0.78, metalness: 0.03 });
    const legMat = new THREE.MeshStandardMaterial({ color: '#5e3c1e', roughness: 0.86, metalness: 0.03 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: '#7a4928', roughness: 0.72, metalness: 0.05 });
    const clothRedMat = new THREE.MeshStandardMaterial({ color: '#a83e36', roughness: 0.84, metalness: 0.02 });
    const clothLinenMat = new THREE.MeshStandardMaterial({ color: '#e6dbc2', roughness: 0.88, metalness: 0.02 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#9aa4ad', roughness: 0.28, metalness: 0.86 });

    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.82, 0.13), legMat);
        leg.position.set(sx, 0.41, sz);
        tag(leg);
        group.add(leg);
      }
    }

    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.62), legMat);
    shelf.position.set(0, 0.24, 0);
    tag(shelf);
    group.add(shelf);

    // Rolled hides resting on lower shelf
    const hideRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 8), leatherMat);
    hideRoll.rotation.z = Math.PI / 2;
    hideRoll.position.set(-0.12, 0.36, 0);
    tag(hideRoll);
    group.add(hideRoll);

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.1, 0.88), plankMat);
    top.position.set(0, 0.86, 0);
    tag(top);
    group.add(top);

    // Draped crimson & linen bolts across tabletop
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.92), clothRedMat);
    drape.position.set(-0.34, 0.92, 0.02);
    tag(drape);
    group.add(drape);

    const clothBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.64, 8), clothRedMat);
    clothBolt.rotation.x = Math.PI / 2;
    clothBolt.position.set(-0.38, 0.99, -0.04);
    tag(clothBolt);
    group.add(clothBolt);

    // Leather pattern hide + iron shears + linen thread spool
    const hideSheet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.42), leatherMat);
    hideSheet.position.set(0.28, 0.92, 0.06);
    hideSheet.rotation.y = 0.22;
    tag(hideSheet);
    group.add(hideSheet);

    const shearA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.035), steelMat);
    shearA.position.set(0.16, 0.94, 0.24);
    shearA.rotation.y = 0.45;
    tag(shearA, false);
    group.add(shearA);

    const shearB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.035), steelMat);
    shearB.position.set(0.18, 0.945, 0.24);
    shearB.rotation.y = -0.25;
    tag(shearB, false);
    group.add(shearB);

    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 8), clothLinenMat);
    spool.position.set(0.58, 0.98, -0.24);
    tag(spool, false);
    group.add(spool);

    // Wooden tailor bust / stand at back corner
    const bustPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.48, 6), legMat);
    bustPost.position.set(0.56, 1.15, -0.28);
    tag(bustPost);
    group.add(bustPost);

    const bustTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.34, 7), clothLinenMat);
    bustTorso.position.set(0.56, 1.44, -0.28);
    tag(bustTorso);
    group.add(bustTorso);

    return { data, group, flickerSeed: 0 };
  }

  // Anvil (Kowadło)
  const stumpMat = new THREE.MeshStandardMaterial({ color: '#7b522c', roughness: 0.86, metalness: 0.02 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#3b434c', roughness: 0.34, metalness: 0.84 });
  const faceMat = new THREE.MeshStandardMaterial({ color: '#788491', roughness: 0.22, metalness: 0.92 });
  const handleMat = new THREE.MeshStandardMaterial({ color: '#9c6c3b', roughness: 0.8 });

  // Heavy oak stump pedestal
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.54, 8), stumpMat);
  stump.position.y = 0.27;
  tag(stump);
  group.add(stump);

  const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.07, 8), ironMat);
  hoop.position.y = 0.42;
  tag(hoop);
  group.add(hoop);

  // Forged iron anvil feet & waist
  const anvilFoot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.42), ironMat);
  anvilFoot.position.y = 0.6;
  tag(anvilFoot);
  group.add(anvilFoot);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.28), ironMat);
  waist.position.y = 0.76;
  tag(waist);
  group.add(waist);

  // Flat top working face + tapered horn
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.34), faceMat);
  face.position.set(-0.04, 0.94, 0);
  tag(face);
  group.add(face);

  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.46, 6), faceMat);
  horn.position.set(0.54, 0.93, 0);
  horn.rotation.z = -Math.PI / 2;
  tag(horn);
  group.add(horn);

  // Small hammer resting on anvil face
  const hammerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.3, 6), handleMat);
  hammerShaft.position.set(-0.18, 1.04, 0.04);
  hammerShaft.rotation.set(Math.PI / 2, 0, -0.45);
  tag(hammerShaft, false);
  group.add(hammerShaft);

  const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.08), ironMat);
  hammerHead.position.set(-0.06, 1.06, -0.06);
  hammerHead.rotation.y = -0.45;
  tag(hammerHead, false);
  group.add(hammerHead);

  return { data, group, flickerSeed: 0 };
}

/**
 * Translucent ghost preview mesh used before placing chests, lanterns, stations, or farmland plots.
 */
export function createPlaceableGhost(
  itemId: PlaceableBuildId | 'farm_plot' | 'lantern_ceiling',
  ghostMat: THREE.MeshBasicMaterial,
  outlineMat: THREE.LineBasicMaterial
): THREE.Group {
  const group = new THREE.Group();

  const addGhostMesh = (geo: THREE.BufferGeometry, x: number, y: number, z: number, addOutline = true) => {
    const m = new THREE.Mesh(geo, ghostMat);
    m.position.set(x, y, z);
    m.renderOrder = 12;
    group.add(m);
    if (addOutline) {
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), outlineMat);
      edges.position.set(x, y, z);
      edges.renderOrder = 13;
      group.add(edges);
    }
  };

  if (itemId === 'farm_plot') {
    addGhostMesh(new THREE.BoxGeometry(1.92, 0.14, 1.92), 0, 0.07, 0);
    return group;
  }

  if (itemId === 'campfire') {
    addGhostMesh(new THREE.CylinderGeometry(0.68, 0.74, 0.16, 8), 0, 0.08, 0);
    addGhostMesh(new THREE.ConeGeometry(0.28, 0.62, 6), 0, 0.46, 0);
    return group;
  }

  if (itemId === 'workbench') {
    addGhostMesh(new THREE.BoxGeometry(1.54, 0.12, 0.88), 0, 0.87, 0);
    addGhostMesh(new THREE.BoxGeometry(1.36, 0.78, 0.72), 0, 0.4, 0);
    return group;
  }

  if (itemId === 'furnace') {
    addGhostMesh(new THREE.BoxGeometry(1.36, 0.22, 1.18), 0, 0.11, 0);
    addGhostMesh(new THREE.BoxGeometry(1.16, 0.94, 0.96), 0, 0.68, -0.04);
    addGhostMesh(new THREE.CylinderGeometry(0.24, 0.34, 0.72, 6), 0, 1.54, -0.06);
    return group;
  }

  if (itemId === 'anvil') {
    addGhostMesh(new THREE.CylinderGeometry(0.42, 0.48, 0.54, 8), 0, 0.27, 0);
    addGhostMesh(new THREE.BoxGeometry(0.84, 0.32, 0.36), 0, 0.86, 0);
    return group;
  }

  if (itemId === 'tailor') {
    addGhostMesh(new THREE.BoxGeometry(1.54, 0.12, 0.88), 0, 0.86, 0);
    addGhostMesh(new THREE.BoxGeometry(1.36, 0.78, 0.72), 0, 0.4, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.15, 0.12, 0.38, 7), 0.56, 1.42, -0.28);
    return group;
  }

  if (itemId === 'boatyard') {
    addGhostMesh(new THREE.BoxGeometry(2.05, 0.28, 2.05), 0, 0.14, 0);
    addGhostMesh(new THREE.BoxGeometry(1.9, 1.8, 0.2), 0, 1.15, -0.68);
    return group;
  }

  if (itemId === 'boat' || itemId === 'boat_sloop' || itemId === 'boat_galleon') {
    const scale = itemId === 'boat_galleon' ? 1.32 : itemId === 'boat_sloop' ? 1.14 : 1.0;
    group.scale.setScalar(scale);
    addGhostMesh(new THREE.BoxGeometry(1.68, 0.58, 3.35), 0, 0.28, 0);
    addGhostMesh(new THREE.ConeGeometry(0.75, 1.1, 4), 0, 0.35, -2.0);
    if (itemId === 'boat_sloop' || itemId === 'boat_galleon') {
      addGhostMesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), 0, 1.9, -0.1);
      addGhostMesh(new THREE.BoxGeometry(1.9, 1.8, 0.08), 0, 2.15, -0.05);
    }
    if (itemId === 'boat_galleon') {
      addGhostMesh(new THREE.BoxGeometry(1.5, 0.45, 0.95), 0, 0.8, 1.15);
      addGhostMesh(new THREE.ConeGeometry(0.22, 0.9, 4), 0, 0.32, -2.55);
    }
    return group;
  }

  if (itemId === 'lantern' || itemId === 'lantern_ceiling') {
    const oy = itemId === 'lantern_ceiling' ? -1.12 : 0;
    if (itemId === 'lantern_ceiling') {
      addGhostMesh(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 8), 0, -0.03, 0);
      addGhostMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 6), 0, -0.18, 0);
    }
    addGhostMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.12, 6), 0, oy + 0.06, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.16, 0.15, 0.4, 6), 0, oy + 0.32, 0);
    addGhostMesh(new THREE.ConeGeometry(0.29, 0.22, 6), 0, oy + 0.64, 0);
    if (itemId === 'lantern') {
      const ringGeo = new THREE.RingGeometry(0.29, 0.35, 16);
      const ring = new THREE.Mesh(ringGeo, ghostMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      group.add(ring);
    }
    return group;
  }

  if (itemId === 'standing_torch') {
    addGhostMesh(new THREE.CylinderGeometry(0.14, 0.22, 0.16, 6), 0, 0.08, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.055, 0.075, 1.55, 6), 0, 0.85, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.12, 0.08, 0.22, 6), 0, 1.7, 0);
    return group;
  }

  if (itemId === 'bed') {
    addGhostMesh(new THREE.BoxGeometry(1.18, 0.34, 2.05), 0, 0.22, 0);
    addGhostMesh(new THREE.BoxGeometry(1.22, 0.72, 0.14), 0, 0.48, -0.96);
    addGhostMesh(new THREE.BoxGeometry(0.84, 0.14, 0.42), 0, 0.46, -0.68);
    return group;
  }

  if (itemId === 'rain_barrel') {
    addGhostMesh(new THREE.CylinderGeometry(0.46, 0.44, 0.96, 10), 0, 0.48, 0);
    return group;
  }

  if (itemId === 'beehive') {
    addGhostMesh(new THREE.BoxGeometry(0.86, 0.36, 0.82), 0, 0.18, 0);
    addGhostMesh(new THREE.BoxGeometry(0.76, 0.68, 0.74), 0, 0.7, 0);
    addGhostMesh(new THREE.ConeGeometry(0.62, 0.28, 4), 0, 1.18, 0);
    return group;
  }

  if (itemId === 'spike_trap') {
    addGhostMesh(new THREE.BoxGeometry(1.55, 0.1, 1.55), 0, 0.05, 0);
    addGhostMesh(new THREE.ConeGeometry(0.1, 0.56, 4), -0.42, 0.36, -0.42);
    addGhostMesh(new THREE.ConeGeometry(0.1, 0.56, 4), 0.42, 0.36, 0.42);
    return group;
  }

  if (itemId === 'ward_brazier') {
    addGhostMesh(new THREE.CylinderGeometry(0.46, 0.58, 0.24, 8), 0, 0.12, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.24, 0.3, 0.65, 8), 0, 0.55, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.56, 0.34, 0.34, 8), 0, 1.04, 0);
    return group;
  }

  if (itemId === 'fish_trap') {
    addGhostMesh(new THREE.CylinderGeometry(0.46, 0.32, 1.32, 8), 0, 0.46, 0);
    const pad = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 16), ghostMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.05;
    group.add(pad);
    return group;
  }

  if (itemId === 'drying_rack') {
    addGhostMesh(new THREE.BoxGeometry(0.14, 1.38, 0.14), -0.68, 0.69, 0);
    addGhostMesh(new THREE.BoxGeometry(0.14, 1.38, 0.14), 0.68, 0.69, 0);
    addGhostMesh(new THREE.BoxGeometry(1.62, 0.1, 0.12), 0, 1.34, 0);
    return group;
  }

  if (itemId === 'bear_trap') {
    addGhostMesh(new THREE.CylinderGeometry(0.54, 0.56, 0.12, 10), 0, 0.06, 0);
    addGhostMesh(new THREE.BoxGeometry(1.18, 0.08, 0.18), 0, 0.08, 0);
    addGhostMesh(new THREE.BoxGeometry(0.84, 0.24, 0.12), 0, 0.2, 0.34);
    addGhostMesh(new THREE.BoxGeometry(0.84, 0.24, 0.12), 0, 0.2, -0.34);
    return group;
  }

  if (itemId === 'smokehouse') {
    addGhostMesh(new THREE.BoxGeometry(1.18, 0.52, 1.06), 0, 0.26, 0);
    addGhostMesh(new THREE.BoxGeometry(1.04, 1.12, 0.94), 0, 1.08, 0);
    addGhostMesh(new THREE.ConeGeometry(0.84, 0.54, 4), 0, 1.91, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.13, 0.16, 0.52, 6), 0, 2.22, -0.1);
    return group;
  }

  if (itemId === 'hunter_totem') {
    addGhostMesh(new THREE.CylinderGeometry(0.5, 0.66, 0.34, 7), 0, 0.17, 0);
    addGhostMesh(new THREE.CylinderGeometry(0.18, 0.24, 1.95, 7), 0, 1.24, 0);
    addGhostMesh(new THREE.OctahedronGeometry(0.26, 0), 0, 2.42, 0);
    return group;
  }

  if (itemId === 'ship_cannon') {
    addGhostMesh(new THREE.BoxGeometry(0.46, 0.18, 0.54), 0, 0.18, 0.04);
    const barrelGeo = new THREE.CylinderGeometry(0.09, 0.13, 0.88, 10);
    barrelGeo.rotateX(Math.PI / 2);
    addGhostMesh(barrelGeo, 0, 0.34, -0.1);
    return group;
  }

  const tier: ChestTier =
    itemId === 'chest_iron' ? 'iron' : itemId === 'chest_copper' ? 'copper' : 'wood';
  const [sx, sy, sz] = CHEST_PALETTES[tier].scale;
  group.scale.set(sx, sy, sz);

  addGhostMesh(new THREE.BoxGeometry(1.12, 0.52, 0.68), 0, 0.28, 0);
  addGhostMesh(new THREE.BoxGeometry(1.16, 0.22, 0.72), 0, 0.65, 0);
  addGhostMesh(new THREE.BoxGeometry(0.2, 0.2, 0.08), 0, 0.54, 0.38, true);

  const padGeo = new THREE.PlaneGeometry(1.26, 0.82);
  const pad = new THREE.Mesh(padGeo, ghostMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.02;
  group.add(pad);

  return group;
}

/**
 * Composite wooden sailing & rowing boat anchored on water surface.
 */
export function createBoatVisual(data: BoatData, buildMats?: BuildPieceMaterials): BoatVisual {
  const tier = data.tier ?? 1;
  const group = new THREE.Group();
  group.position.set(data.x, 0, data.z);
  group.rotation.y = data.rotY;

  const hullGroup = new THREE.Group();
  const hullScale = getBoatHullScale(tier);
  hullGroup.scale.set(hullScale.sx, hullScale.sy, hullScale.sz);
  group.add(hullGroup);

  const deckBuildsGroup = new THREE.Group();
  group.add(deckBuildsGroup);

  const hullMat = new THREE.MeshStandardMaterial({
    color: tier === 3 ? '#4c3220' : tier === 2 ? '#784b26' : '#87572d',
    roughness: 0.78,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: tier === 3 ? '#2c2018' : '#5c381a',
    roughness: 0.86,
    metalness: 0.03,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: tier === 3 ? '#8c623a' : '#a87846',
    roughness: 0.8,
    metalness: 0.03,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#4d5760', roughness: 0.35, metalness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ecc044', roughness: 0.22, metalness: 0.9 });
  const sailClothMat = new THREE.MeshStandardMaterial({
    color: tier === 3 ? '#1e3554' : '#f2ead8',
    roughness: 0.84,
    side: THREE.DoubleSide,
  });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: '#ffe8a3',
    emissive: new THREE.Color('#ffaa3b'),
    emissiveIntensity: tier === 3 ? 2.4 : 1.8,
  });

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'boat', boatId: data.id };
  };

  // Floor deck planks (wide, flat, truly walkable)
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 2.74), deckMat);
  floorDeck.position.set(0, 0.06, 0.08);
  tag(floorDeck);
  hullGroup.add(floorDeck);

  // Port & Starboard gunwales
  for (const sx of [-0.76, 0.76]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 2.65), hullMat);
    sideWall.position.set(sx, 0.32, 0.1);
    tag(sideWall);
    hullGroup.add(sideWall);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 2.75), trimMat);
    rail.position.set(sx, 0.62, 0.1);
    tag(rail);
    hullGroup.add(rail);

    if (tier >= 2) {
      const armorBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.14, 2.45),
        tier === 3 ? ironMat : goldMat
      );
      armorBand.position.set(sx + (sx > 0 ? 0.07 : -0.07), 0.44, 0.1);
      tag(armorBand);
      hullGroup.add(armorBand);
    }
  }

  // Stern transom
  const stern = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.58, 0.16), hullMat);
  stern.position.set(0, 0.34, 1.42);
  tag(stern);
  hullGroup.add(stern);

  // Tapered bow prow pointing toward -Z
  const bowLeft = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 1.15), hullMat);
  bowLeft.position.set(-0.39, 0.35, -1.62);
  bowLeft.rotation.y = -0.68;
  tag(bowLeft);
  hullGroup.add(bowLeft);

  const bowRight = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 1.15), hullMat);
  bowRight.position.set(0.39, 0.35, -1.62);
  bowRight.rotation.y = 0.68;
  tag(bowRight);
  hullGroup.add(bowRight);

  const bowDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.85, 0.92, 4), deckMat);
  bowDeck.rotation.x = -Math.PI / 2;
  bowDeck.rotation.z = Math.PI / 4;
  bowDeck.scale.set(1.1, 1.0, 0.28);
  bowDeck.position.set(0, 0.42, -1.52);
  tag(bowDeck);
  hullGroup.add(bowDeck);

  // Wooden benches
  for (const bz of [-0.48, 0.62]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.09, 0.34), deckMat);
    bench.position.set(0, 0.34, bz);
    tag(bench);
    hullGroup.add(bench);
  }

  // Bow brass lantern post for night navigation
  const bowPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.72, 6), trimMat);
  bowPost.position.set(0, 0.76, -1.85);
  tag(bowPost);
  hullGroup.add(bowPost);

  const lampCore = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 6), lanternGlow);
  lampCore.position.set(0, 1.14, -1.85);
  tag(lampCore, false);
  hullGroup.add(lampCore);

  const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.1, 6), goldMat);
  lampCap.position.set(0, 1.25, -1.85);
  tag(lampCap);
  hullGroup.add(lampCap);

  const bowLight = new THREE.PointLight('#ffbf63', tier === 3 ? 13 : 8.5, tier === 3 ? 22 : 16, 1.4);
  bowLight.position.set(0, 1.2, -1.9);
  bowLight.castShadow = false;
  hullGroup.add(bowLight);

  // Tier 2 & 3 Sail Mast + Animated Sail Pivot + Tier 3 Ram Prow & Captain Deck
  let sailGroup: THREE.Group | undefined;
  let pennantMat: THREE.MeshStandardMaterial | undefined;
  const pennantColor =
    data.team === 'red' ? '#e05646' : data.team === 'blue' ? '#4998f5' : '#ecc044';
  pennantMat = new THREE.MeshStandardMaterial({ color: pennantColor, roughness: 0.45, metalness: 0.25 });

  if (tier >= 2) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, tier === 3 ? 3.55 : 2.85, 7), trimMat);
    mast.position.set(0, tier === 3 ? 1.95 : 1.58, -0.15);
    tag(mast);
    hullGroup.add(mast);

    sailGroup = new THREE.Group();
    sailGroup.position.set(0, tier === 3 ? 2.15 : 1.72, -0.15);
    const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, tier === 3 ? 2.25 : 1.78, 6), trimMat);
    spar.rotation.z = Math.PI / 2;
    spar.position.y = tier === 3 ? 0.92 : 0.72;
    tag(spar);
    sailGroup.add(spar);

    const sailMesh = new THREE.Mesh(
      new THREE.BoxGeometry(tier === 3 ? 2.08 : 1.62, tier === 3 ? 1.78 : 1.38, 0.05),
      sailClothMat
    );
    sailMesh.position.set(0, 0.04, 0.04);
    tag(sailMesh);
    sailGroup.add(sailMesh);

    const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 3), pennantMat);
    pennant.rotation.x = Math.PI / 2;
    pennant.position.set(0, tier === 3 ? 1.48 : 1.15, 0.2);
    tag(pennant, false);
    sailGroup.add(pennant);

    hullGroup.add(sailGroup);

    // Deck supply chest prop on sloop/galleon
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.42), deckMat);
    cargo.position.set(0.36, 0.32, 0.96);
    tag(cargo);
    hullGroup.add(cargo);
  } else {
    // Small bow flag ribbon on Tier 1 boat for team identification
    const pennant = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.28), pennantMat);
    pennant.position.set(0, 0.95, -1.72);
    tag(pennant, false);
    hullGroup.add(pennant);
  }

  if (tier === 3) {
    // Iron ramming spur at bow
    const ram = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 4), ironMat);
    ram.rotation.x = -Math.PI / 2;
    ram.rotation.z = Math.PI / 4;
    ram.position.set(0, 0.28, -2.35);
    tag(ram);
    hullGroup.add(ram);

    // Secondary foremast so the galleon looks like a real ocean vessel
    const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 2.95, 7), trimMat);
    foreMast.position.set(0, 1.56, -0.95);
    tag(foreMast);
    hullGroup.add(foreMast);

    const foreSpar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.65, 6), trimMat);
    foreSpar.rotation.z = Math.PI / 2;
    foreSpar.position.set(0, 2.55, -0.95);
    tag(foreSpar);
    hullGroup.add(foreSpar);

    const foreSail = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.26, 0.045), sailClothMat);
    foreSail.position.set(0, 1.85, -0.91);
    tag(foreSail);
    hullGroup.add(foreSail);

    // Raised stern captain deck & gold-trimmed helm wheel
    const sternDeck = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.28, 0.88), trimMat);
    sternDeck.position.set(0, 0.56, 1.02);
    tag(sternDeck);
    hullGroup.add(sternDeck);

    // Side stair rails leading up to stern captain deck
    for (const rx of [-0.62, 0.62]) {
      const stair = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.28), deckMat);
      stair.position.set(rx, 0.34, 0.52);
      tag(stair);
      hullGroup.add(stair);
    }

    const helm = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 6, 10), goldMat);
    helm.position.set(0, 0.96, 0.72);
    tag(helm);
    hullGroup.add(helm);
  }

  // Iron oarlocks & animated oars
  const oarLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.12), deckMat);
  oarLeft.position.set(-1.12, 0.48, 0.05);
  oarLeft.rotation.z = 0.22;
  tag(oarLeft);
  hullGroup.add(oarLeft);

  const oarRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.12), deckMat);
  oarRight.position.set(1.12, 0.48, 0.05);
  oarRight.rotation.z = -0.22;
  tag(oarRight);
  hullGroup.add(oarRight);

  const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.36), ironMat);
  rudder.position.set(0, 0.18, 1.62);
  tag(rudder);
  hullGroup.add(rudder);

  // Accurate full-hull hitbox proxy covering exact gunwales, deck & bow without floating air boxes
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.55, 3.9), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.72, -0.1);
  hitbox.userData = { kind: 'boat', boatId: data.id, isHitbox: true, sharedHitboxMat: true };
  hullGroup.add(hitbox);

  const bv: BoatVisual = {
    data,
    group,
    hullGroup,
    deckBuildsGroup,
    sailGroup,
    pennantMat,
    oarLeft,
    oarRight,
    cannonNodes: [],
  };
  syncBoatCannons(bv, data.cannons);
  syncBoatDeckBuilds(bv, data.deckBuilds, buildMats);
  return bv;
}

export function syncBoatDeckBuilds(
  bv: BoatVisual,
  deckBuilds: BoatDeckBuildData[] | undefined,
  buildMats?: BuildPieceMaterials
): void {
  const g = bv.deckBuildsGroup;
  while (g.children.length > 0) {
    const child = g.children[0];
    g.remove(child);
    if (child instanceof THREE.Group) {
      disposePropGroup(child, true);
    }
  }
  if (!deckBuilds || deckBuilds.length === 0) return;

  const markTree = (root: THREE.Object3D, deckBuildId: string) => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.userData = {
          ...obj.userData,
          kind: 'boat_deck_build',
          boatId: bv.data.id,
          deckBuildId,
        };
      }
    });
  };

  for (const d of deckBuilds) {
    let sub: THREE.Group | null = null;
    if (d.kind === 'piece' && d.buildType && buildMats) {
      const pieceData = createBuildPieceData(
        0,
        0,
        0,
        d.buildType,
        0,
        d.material ?? 'wood',
        0,
        d.variant ?? 0
      );
      pieceData.id = d.id;
      const vis: BuildPieceVisual = {
        data: pieceData,
        group: new THREE.Group(),
        doorPivot: null,
        secondaryDoorPivot: null,
        editOverlay: null,
      };
      rebuildPieceVisual(vis, buildMats, false, true);
      // Scale building pieces cleanly so they feel natural on massive floating ship decks
      const deckScale = d.buildType === 'floor' || d.buildType === 'roof' ? 0.82 : 0.88;
      vis.group.scale.set(deckScale, deckScale, deckScale);
      sub = vis.group;
    } else if (d.kind === 'station' && d.itemId) {
      const sv = createStationVisual({
        id: d.id,
        type: d.itemId as StationData['type'],
        x: 0,
        y: 0,
        z: 0,
        rotY: 0,
      });
      sub = sv.group;
    } else if (d.kind === 'chest' && d.itemId) {
      const tier: ChestTier =
        d.itemId === 'chest_iron' ? 'iron' : d.itemId === 'chest_copper' ? 'copper' : 'wood';
      const cv = createChestVisual({
        id: d.id,
        tier,
        x: 0,
        y: 0,
        z: 0,
        rotY: 0,
        slots: [],
      });
      sub = cv.group;
    } else if (d.kind === 'lantern') {
      const lv = createLanternVisual({
        id: d.id,
        x: 0,
        y: 0,
        z: 0,
        rotY: 0,
        lit: true,
        mount: 'floor',
        kind: d.itemId === 'standing_torch' ? 'standing_torch' : 'lantern',
      });
      sub = lv.group;
    } else if (d.kind === 'campfire') {
      const cf = createCampfireVisual({
        id: d.id,
        x: 0,
        y: 0,
        z: 0,
        rotY: 0,
        lit: true,
      });
      sub = cf.group;
    } else if (d.kind === 'prop' && d.itemId) {
      const pv = createSurvivalPropVisual({
        id: d.id,
        type: d.itemId as SurvivalPropData['type'],
        x: 0,
        y: 0,
        z: 0,
        rotY: 0,
        fill: 0,
        timer: 0,
      });
      sub = pv.group;
    }
    if (!sub) continue;
    sub.position.set(d.lx, d.ly, d.lz);
    sub.rotation.set(0, d.rotY, 0);
    markTree(sub, d.id);
    g.add(sub);
  }
}

export function createShipCannonMesh(boatId?: string): {
  mountGroup: THREE.Group;
  barrelPivot: THREE.Group;
  muzzleNode: THREE.Object3D;
} {
  const mountGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4222', roughness: 0.85 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.38, metalness: 0.82 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a644', roughness: 0.28, metalness: 0.88 });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    if (boatId) {
      m.userData = { kind: 'boat', boatId };
    }
  };

  // Timber carriage base
  const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.52), woodMat);
  carriage.position.set(0, 0.14, 0.04);
  tag(carriage);
  mountGroup.add(carriage);

  // 4 carriage wheels
  for (const wx of [-0.24, 0.24]) {
    for (const wz of [-0.14, 0.2]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 8), ironMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.09, wz);
      tag(wheel);
      mountGroup.add(wheel);
    }
  }

  // Recoiling barrel assembly (-Z forward)
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.32, 0.02);
  mountGroup.add(barrelPivot);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.86, 10), ironMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0, -0.14);
  tag(barrel);
  barrelPivot.add(barrel);

  // Muzzle flare ring
  const muzzleRing = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 10), ironMat);
  muzzleRing.rotation.x = Math.PI / 2;
  muzzleRing.position.set(0, 0, -0.56);
  tag(muzzleRing);
  barrelPivot.add(muzzleRing);

  // Brass reinforcement band & touchhole
  const brassBand = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.06, 10), brassMat);
  brassBand.rotation.x = Math.PI / 2;
  brassBand.position.set(0, 0, 0.08);
  tag(brassBand);
  barrelPivot.add(brassBand);

  const cascabel = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), brassMat);
  cascabel.position.set(0, 0, 0.32);
  tag(cascabel);
  barrelPivot.add(cascabel);

  const muzzleNode = new THREE.Object3D();
  muzzleNode.position.set(0, 0.02, -0.62);
  barrelPivot.add(muzzleNode);

  return { mountGroup, barrelPivot, muzzleNode };
}

export function syncBoatCannons(bv: BoatVisual, cannons: BoatCannonSlot[] | undefined): void {
  for (const cn of bv.cannonNodes) {
    bv.hullGroup.remove(cn.mountGroup);
    disposePropGroup(cn.mountGroup, true);
  }
  bv.cannonNodes = [];

  if (bv.pennantMat) {
    const teamColor =
      bv.data.team === 'red' ? '#e05646' : bv.data.team === 'blue' ? '#4998f5' : '#ecc044';
    bv.pennantMat.color.set(teamColor);
  }

  const slots = cannons ?? [];
  if (slots.length === 0) return;

  const tier = bv.data.tier ?? 1;
  const mountDefs = getBoatCannonMounts(tier);
  const hx = bv.hullGroup.scale.x || 1;
  const hy = bv.hullGroup.scale.y || 1;
  const hz = bv.hullGroup.scale.z || 1;
  const sizeBoost = tier === 3 ? 2.15 : tier === 2 ? 1.75 : 1.45;

  for (const slot of slots) {
    const def = mountDefs.find((m) => m.mountIndex === slot.mountIndex);
    if (!def) continue;
    const { mountGroup, barrelPivot, muzzleNode } = createShipCannonMesh(bv.data.id);
    mountGroup.position.set(def.lx, def.ly, def.lz);
    mountGroup.rotation.y = def.rotY;
    mountGroup.scale.set(sizeBoost / hx, sizeBoost / hy, sizeBoost / hz);
    bv.hullGroup.add(mountGroup);
    bv.cannonNodes.push({
      slot: { ...slot },
      mountGroup,
      barrelPivot,
      muzzleNode,
      recoilTimer: 0,
    });
  }
}

export interface PirateCrewMember {
  id: string;
  group: THREE.Group;
  hp: number;
  maxHp: number;
  lx: number;
  ly: number;
  lz: number;
  hitFlash: number;
  bodyMat: THREE.MeshStandardMaterial;
  shootCd: number;
}

export interface PirateShipVisual {
  id: string;
  name: string;
  group: THREE.Group;
  hullGroup: THREE.Group;
  hp: number;
  maxHp: number;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  rotY: number;
  patrolAngle: number;
  patrolRadius: number;
  cannonCooldown: number;
  hitFlash: number;
  hullMat: THREE.MeshStandardMaterial;
  crew: PirateCrewMember[];
}

export function createPirateShipVisual(
  id: string,
  name: string,
  x: number,
  z: number,
  rotY: number,
  maxHp: number
): PirateShipVisual {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const hullGroup = new THREE.Group();
  const hullScale = getBoatHullScale(3);
  hullGroup.scale.set(hullScale.sx * 1.06, hullScale.sy * 1.06, hullScale.sz * 1.06);
  group.add(hullGroup);

  const hullMat = new THREE.MeshStandardMaterial({ color: '#2b1e19', roughness: 0.82, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#5c1818', roughness: 0.72, metalness: 0.12 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#4c3525', roughness: 0.88, metalness: 0.02 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#2f363d', roughness: 0.35, metalness: 0.84 });
  const blackSailMat = new THREE.MeshStandardMaterial({
    color: '#19191d',
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const crimsonSailMat = new THREE.MeshStandardMaterial({
    color: '#8e1b1b',
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const glowRedMat = new THREE.MeshStandardMaterial({
    color: '#ff6644',
    emissive: new THREE.Color('#d9291d'),
    emissiveIntensity: 2.2,
  });

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'pirate_ship', pirateShipId: id };
  };

  // Wide hull deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 2.86), deckMat);
  deck.position.set(0, 0.06, 0.06);
  tag(deck);
  hullGroup.add(deck);

  for (const sx of [-0.8, 0.8]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 2.8), hullMat);
    side.position.set(sx, 0.34, 0.06);
    tag(side);
    hullGroup.add(side);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 2.88), trimMat);
    rail.position.set(sx, 0.72, 0.06);
    tag(rail);
    hullGroup.add(rail);

    // Broadside iron cannons visible on both flanks
    for (const cz of [-0.8, 0.05, 0.75]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.56, 8), ironMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(sx + (sx > 0 ? 0.18 : -0.18), 0.52, cz);
      tag(barrel);
      hullGroup.add(barrel);
    }
  }

  // Stern captain quarters & red lantern
  const stern = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.9, 0.92), hullMat);
  stern.position.set(0, 0.54, 1.15);
  tag(stern);
  hullGroup.add(stern);

  const sternTrim = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.98), trimMat);
  sternTrim.position.set(0, 1.0, 1.15);
  tag(sternTrim);
  hullGroup.add(sternTrim);

  const sternLamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), glowRedMat);
  sternLamp.position.set(0, 1.24, 1.56);
  tag(sternLamp, false);
  hullGroup.add(sternLamp);

  const lampLight = new THREE.PointLight('#ff3b2f', 16, 36, 1.3);
  lampLight.position.set(0, 1.3, 1.6);
  lampLight.castShadow = false;
  hullGroup.add(lampLight);

  // Tapered bow & iron ram
  const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 1.25), hullMat);
  bowL.position.set(-0.42, 0.36, -1.7);
  bowL.rotation.y = -0.66;
  tag(bowL);
  hullGroup.add(bowL);
  const bowR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 1.25), hullMat);
  bowR.position.set(0.42, 0.36, -1.7);
  bowR.rotation.y = 0.66;
  tag(bowR);
  hullGroup.add(bowR);

  const ram = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.3, 4), ironMat);
  ram.rotation.x = -Math.PI / 2;
  ram.position.set(0, 0.3, -2.55);
  tag(ram);
  hullGroup.add(ram);

  // Twin tall pirate masts with black & crimson sails
  for (const mCfg of [
    { z: -0.15, h: 3.9, sw: 2.25, sh: 1.95, mat: blackSailMat },
    { z: -1.05, h: 3.15, sw: 1.7, sh: 1.4, mat: crimsonSailMat },
  ]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, mCfg.h, 7), hullMat);
    mast.position.set(0, mCfg.h * 0.5, mCfg.z);
    tag(mast);
    hullGroup.add(mast);

    const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, mCfg.sw + 0.25, 6), trimMat);
    spar.rotation.z = Math.PI / 2;
    spar.position.set(0, mCfg.h * 0.72, mCfg.z);
    tag(spar);
    hullGroup.add(spar);

    const sail = new THREE.Mesh(new THREE.BoxGeometry(mCfg.sw, mCfg.sh, 0.05), mCfg.mat);
    sail.position.set(0, mCfg.h * 0.48, mCfg.z + 0.06);
    tag(sail);
    hullGroup.add(sail);
  }

  // Skull emblem patch on main black sail
  const skullPatch = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 10),
    new THREE.MeshBasicMaterial({ color: '#ece5d5', side: THREE.DoubleSide })
  );
  skullPatch.position.set(0, 2.0, -0.05);
  tag(skullPatch, false);
  hullGroup.add(skullPatch);

  // Red Jolly Roger flag flying high on main mast
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.86), crimsonSailMat);
  flag.position.set(0, 3.85, 0.35);
  tag(flag, false);
  hullGroup.add(flag);

  // Accurate full-hull hitbox proxy matching enlarged pirate galleon hull & deck
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.65, 4.2), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 1.2, -0.12);
  hitbox.userData = { kind: 'pirate_ship', pirateShipId: id, isHitbox: true, sharedHitboxMat: true };
  hullGroup.add(hitbox);

  // Spawn 3 Pirate Skeleton crew members on deck with tricorn hats & glowing red eyes
  const crew: PirateCrewMember[] = [];
  const crewSpots = [
    { lx: 0, ly: 3.15, lz: 6.2 },
    { lx: -2.4, ly: 0.45, lz: -1.4 },
    { lx: 2.4, ly: 0.45, lz: -1.4 },
  ];
  crewSpots.forEach((spot, idx) => {
    const cid = `${id}_crew_${idx}`;
    const cGroup = new THREE.Group();
    cGroup.position.set(spot.lx, spot.ly, spot.lz);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#dfd6c2', roughness: 0.72 });
    const coatMat = new THREE.MeshStandardMaterial({
      color: idx === 0 ? '#7c1a1a' : '#26303d',
      roughness: 0.8,
    });
    const hatMat = new THREE.MeshStandardMaterial({ color: '#1b1715', roughness: 0.85 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.9, 0.38), coatMat);
    torso.position.y = 1.15;
    torso.castShadow = true;
    torso.userData = { kind: 'pirate_crew', pirateShipId: id, crewId: cid };
    cGroup.add(torso);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), bodyMat);
    skull.position.y = 1.88;
    skull.castShadow = true;
    skull.userData = { kind: 'pirate_crew', pirateShipId: id, crewId: cid };
    cGroup.add(skull);

    // Glowing red pirate eyes
    for (const ex of [-0.1, 0.1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), glowRedMat);
      eye.position.set(ex, 1.9, -0.24);
      cGroup.add(eye);
    }

    // Pirate tricorn hat
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.1, 3), hatMat);
    hatBrim.position.y = 2.15;
    hatBrim.rotation.y = Math.PI;
    cGroup.add(hatBrim);

    // Legs
    for (const lx of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.2), bodyMat);
      leg.position.set(lx, 0.36, 0);
      cGroup.add(leg);
    }

    // Pirate crew generous hitbox
    const cHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.3, 1.1), HITBOX_PROXY_MAT);
    cHit.position.y = 1.15;
    cHit.userData = { kind: 'pirate_crew', pirateShipId: id, crewId: cid, isHitbox: true, sharedHitboxMat: true };
    cGroup.add(cHit);

    group.add(cGroup);
    crew.push({
      id: cid,
      group: cGroup,
      hp: idx === 0 ? 140 : 85,
      maxHp: idx === 0 ? 140 : 85,
      lx: spot.lx,
      ly: spot.ly,
      lz: spot.lz,
      hitFlash: 0,
      bodyMat,
      shootCd: 3.5 + idx * 1.4,
    });
  });

  return {
    id,
    name,
    group,
    hullGroup,
    hp: maxHp,
    maxHp,
    x,
    z,
    homeX: x,
    homeZ: z,
    rotY,
    patrolAngle: Math.random() * Math.PI * 2,
    patrolRadius: 68,
    cannonCooldown: 2.5,
    hitFlash: 0,
    hullMat,
    crew,
  };
}

export function createPiratePistolMesh(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6e3f1d', roughness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#3b424a', roughness: 0.32, metalness: 0.85 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d8a944', roughness: 0.25, metalness: 0.9 });

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.19, 0.085), woodMat);
  grip.position.set(0, -0.06, 0.1);
  grip.rotation.x = 0.42;
  g.add(grip);

  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.068, 0.28), woodMat);
  stock.position.set(0, 0.02, -0.03);
  g.add(stock);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.34, 8), ironMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.055, -0.14);
  g.add(barrel);

  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.09), brassMat);
  lockPlate.position.set(0, 0.045, 0.01);
  g.add(lockPlate);

  const buttCap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 6), brassMat);
  buttCap.position.set(0, -0.14, 0.14);
  g.add(buttCap);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 0.035, 8), brassMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, 0.055, -0.31);
  g.add(muzzle);

  return g;
}

export function createPistolBulletMesh(): THREE.Group {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 6),
    new THREE.MeshBasicMaterial({ color: '#ffd98a' })
  );
  g.add(ball);
  return g;
}

export function createShovelMesh(variant: 'wood' | 'iron'): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a4d28', roughness: 0.85 });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: variant === 'iron' ? '#95a3af' : '#a87442',
    metalness: variant === 'iron' ? 0.85 : 0.08,
    roughness: variant === 'iron' ? 0.28 : 0.82,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: variant === 'iron' ? '#49525c' : '#5e3c1f',
    metalness: variant === 'iron' ? 0.72 : 0.05,
    roughness: 0.55,
  });

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.96, 8), woodMat);
  handle.position.set(0, 0.08, 0);
  g.add(handle);

  const gripBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.036), collarMat);
  gripBar.position.set(0, 0.55, 0);
  g.add(gripBar);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.12, 8), collarMat);
  collar.position.set(0, -0.34, 0);
  g.add(collar);

  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.028), bladeMat);
  blade.position.set(0, -0.5, 0.015);
  blade.rotation.x = -0.14;
  g.add(blade);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.12, 4), bladeMat);
  tip.scale.set(1.25, 1, 0.24);
  tip.rotation.x = Math.PI - 0.14;
  tip.rotation.y = Math.PI / 4;
  tip.position.set(0, -0.68, 0.035);
  g.add(tip);

  return g;
}

export function createTreasureXMarkerVisual(): THREE.Group {
  const g = new THREE.Group();
  const xMat = new THREE.MeshBasicMaterial({ color: '#ff3b2f', side: THREE.DoubleSide });
  const bar1 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.72), xMat);
  bar1.rotation.x = -Math.PI / 2;
  bar1.rotation.z = Math.PI / 4;
  bar1.position.y = 0.2;
  g.add(bar1);

  const bar2 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.72), xMat);
  bar2.rotation.x = -Math.PI / 2;
  bar2.rotation.z = -Math.PI / 4;
  bar2.position.y = 0.21;
  g.add(bar2);

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.55, 36, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#ffcf54',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  pillar.position.y = 18;
  g.add(pillar);
  return g;
}

export function createCannonballMesh(): THREE.Group {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 8),
    new THREE.MeshStandardMaterial({
      color: '#1e2126',
      emissive: '#ff6d28',
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.85,
    })
  );
  ball.castShadow = true;
  g.add(ball);
  return g;
}

/**
 * Articulated composite 3D Night Skeleton warrior with sculpted skull, horned iron helm,
 * hollow arched ribcage, tattered gravecloth, broadsword, and round buckler shield.
 */
export function createSkeletonVisual(
  id: string,
  x: number,
  y: number,
  z: number,
  options?: { isArmored?: boolean; skeletonType?: SkeletonType }
): SkeletonVisual {
  const skeletonType: SkeletonType =
    options?.skeletonType ?? (options?.isArmored ? 'armored' : 'normal');
  const isArmored = skeletonType === 'armored' || skeletonType === 'giant';
  const label = SKELETON_TYPE_LABELS[skeletonType];
  const baseHp = SKELETON_TYPE_HP[skeletonType];

  const group = new THREE.Group();
  group.position.set(x, y, z);

  const bodyPivot = new THREE.Group();
  if (skeletonType === 'giant') bodyPivot.scale.setScalar(2.05);
  else if (skeletonType === 'armored') bodyPivot.scale.setScalar(1.09);
  else if (skeletonType === 'berserker') bodyPivot.scale.setScalar(1.06);
  else if (skeletonType === 'archer') bodyPivot.scale.setScalar(0.96);
  group.add(bodyPivot);

  const palette: Record<
    SkeletonType,
    { bone: string; aged: string; eye: string; eyeEm: string; eyeInt: number; iron: string; edge: string; cloth: string; trim: string }
  > = {
    normal: { bone: '#e3dccb', aged: '#aea48f', eye: '#ff6e3b', eyeEm: '#ff2d18', eyeInt: 2.8, iron: '#464d54', edge: '#737d87', cloth: '#2d2830', trim: '#9c7338' },
    armored: { bone: '#cfc6b3', aged: '#8f8675', eye: '#ff3a70', eyeEm: '#c9184a', eyeInt: 3.2, iron: '#282f38', edge: '#808b96', cloth: '#262129', trim: '#b08642' },
    archer: { bone: '#d9d3be', aged: '#989179', eye: '#4dff9a', eyeEm: '#12c465', eyeInt: 3.2, iron: '#3b4a3e', edge: '#6d8272', cloth: '#2c4d32', trim: '#826441' },
    pirate: { bone: '#ddd2ba', aged: '#9e9075', eye: '#ffd452', eyeEm: '#d99316', eyeInt: 3.1, iron: '#2c292b', edge: '#7f8991', cloth: '#8f2222', trim: '#c99b3b' },
    berserker: { bone: '#524440', aged: '#302523', eye: '#ff2e2e', eyeEm: '#d90429', eyeInt: 3.8, iron: '#2a1f1f', edge: '#b53a2b', cloth: '#6b1212', trim: '#a66d2e' },
    frost: { bone: '#c7f1ff', aged: '#76b9d1', eye: '#70f8ff', eyeEm: '#00c8ff', eyeInt: 3.6, iron: '#386378', edge: '#a6efff', cloth: '#1f4d63', trim: '#9be7ff' },
    pyro: { bone: '#38302e', aged: '#1f1918', eye: '#ff962e', eyeEm: '#ff4500', eyeInt: 4.0, iron: '#2e221e', edge: '#ff6f24', cloth: '#5c2110', trim: '#e07a24' },
    giant: { bone: '#dfd7c8', aged: '#8a8275', eye: '#c478ff', eyeEm: '#7e22ce', eyeInt: 4.2, iron: '#242430', edge: '#9da7b5', cloth: '#3c1e4a', trim: '#f2c14e' },
  };
  const pal = palette[skeletonType];

  const boneMat = new THREE.MeshStandardMaterial({
    color: pal.bone,
    roughness: skeletonType === 'frost' ? 0.35 : 0.72,
    metalness: skeletonType === 'frost' ? 0.25 : 0.04,
    flatShading: true,
    emissive: skeletonType === 'frost' ? new THREE.Color('#134e6f') : skeletonType === 'pyro' ? new THREE.Color('#3d1200') : new THREE.Color('#000000'),
    emissiveIntensity: skeletonType === 'frost' ? 0.35 : skeletonType === 'pyro' ? 0.45 : 0,
  });
  const agedBoneMat = new THREE.MeshStandardMaterial({
    color: pal.aged,
    roughness: 0.82,
    metalness: 0.04,
    flatShading: true,
  });
  const cavityMat = new THREE.MeshStandardMaterial({
    color: '#141112',
    roughness: 0.95,
    metalness: 0.05,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: pal.eye,
    emissive: new THREE.Color(pal.eyeEm),
    emissiveIntensity: pal.eyeInt,
    roughness: 0.15,
  });
  const rustIronMat = new THREE.MeshStandardMaterial({
    color: pal.iron,
    roughness: isArmored ? 0.36 : 0.48,
    metalness: isArmored ? 0.86 : 0.72,
    flatShading: true,
  });
  const darkEdgeMat = new THREE.MeshStandardMaterial({
    color: pal.edge,
    roughness: skeletonType === 'frost' ? 0.18 : 0.3,
    metalness: skeletonType === 'pyro' ? 0.5 : 0.85,
    emissive:
      skeletonType === 'pyro'
        ? new THREE.Color('#ff4800')
        : skeletonType === 'frost'
        ? new THREE.Color('#22b8cf')
        : skeletonType === 'berserker'
        ? new THREE.Color('#991111')
        : new THREE.Color('#000000'),
    emissiveIntensity: skeletonType === 'pyro' ? 1.8 : skeletonType === 'frost' ? 0.8 : skeletonType === 'berserker' ? 0.7 : 0,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: pal.trim,
    roughness: 0.34,
    metalness: 0.8,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: pal.cloth,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });
  const shieldWoodMat = new THREE.MeshStandardMaterial({
    color: skeletonType === 'frost' ? '#2c6c85' : skeletonType === 'pyro' ? '#4a2315' : '#5c3c22',
    roughness: 0.86,
    metalness: 0.04,
  });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'skeleton', skeletonId: id };
  };

  // Sculpted iliac pelvis + tattered gravecloth belt & loincloth
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.24), agedBoneMat);
  pelvis.position.set(0, 0.89, 0);
  tag(pelvis);
  bodyPivot.add(pelvis);

  for (const sx of [-0.19, 0.19]) {
    const hipWing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.17, 0.22), boneMat);
    hipWing.position.set(sx, 0.93, 0.01);
    hipWing.rotation.z = sx > 0 ? -0.22 : 0.22;
    tag(hipWing);
    bodyPivot.add(hipWing);
  }

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.08, 0.27), clothMat);
  belt.position.set(0, 0.96, 0);
  tag(belt);
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.05), bronzeMat);
  buckle.position.set(0, 0.96, 0.145);
  tag(buckle);
  bodyPivot.add(buckle);

  const frontTatter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.03), clothMat);
  frontTatter.position.set(0, 0.77, 0.13);
  frontTatter.rotation.x = -0.08;
  tag(frontTatter);
  bodyPivot.add(frontTatter);

  const backTatter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.03), clothMat);
  backTatter.position.set(0, 0.76, -0.13);
  backTatter.rotation.x = 0.09;
  tag(backTatter);
  bodyPivot.add(backTatter);

  // Segmented vertebral column (5 stacked vertebrae)
  for (let v = 0; v < 5; v++) {
    const vy = 1.02 + v * 0.12;
    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.095, 6), agedBoneMat);
    vert.position.set(0, vy, -0.075);
    tag(vert);
    bodyPivot.add(vert);

    const spinous = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.055, 0.06), boneMat);
    spinous.position.set(0, vy, -0.13);
    tag(spinous);
    bodyPivot.add(spinous);
  }

  // Sculpted sternum & hollow arched ribcage (3 pairs of curved ribs with clear gap inside)
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.4, 0.06), boneMat);
  sternum.position.set(0, 1.32, 0.145);
  tag(sternum);
  bodyPivot.add(sternum);

  const ribLevels = [
    { y: 1.18, w: 0.21, d: 0.24 },
    { y: 1.31, w: 0.24, d: 0.26 },
    { y: 1.44, w: 0.22, d: 0.24 },
  ];
  for (const rl of ribLevels) {
    for (const sx of [-1, 1]) {
      const backArc = new THREE.Mesh(new THREE.BoxGeometry(rl.w, 0.045, 0.05), agedBoneMat);
      backArc.position.set(sx * (rl.w * 0.48), rl.y, -0.07);
      backArc.rotation.y = sx * -0.22;
      tag(backArc);
      bodyPivot.add(backArc);

      const sideRib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.048, rl.d), boneMat);
      sideRib.position.set(sx * (rl.w + 0.01), rl.y, 0.03);
      tag(sideRib);
      bodyPivot.add(sideRib);

      const frontArc = new THREE.Mesh(new THREE.BoxGeometry(rl.w * 0.92, 0.045, 0.05), boneMat);
      frontArc.position.set(sx * (rl.w * 0.46), rl.y, 0.125);
      frontArc.rotation.y = sx * 0.24;
      tag(frontArc);
      bodyPivot.add(frontArc);
    }
  }

  // Clavicles & rusted iron shoulder pauldrons
  const clavicle = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.12), agedBoneMat);
  clavicle.position.set(0, 1.56, 0.02);
  tag(clavicle);
  bodyPivot.add(clavicle);

  if (isArmored) {
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.36), rustIronMat);
    chestPlate.position.set(0, 1.32, 0.02);
    tag(chestPlate);
    bodyPivot.add(chestPlate);
  } else if (skeletonType === 'archer' || skeletonType === 'pirate') {
    // Cloak / coat back drape
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.92, 0.05), clothMat);
    cape.position.set(0, 1.08, -0.17);
    cape.rotation.x = 0.08;
    tag(cape);
    bodyPivot.add(cape);
  } else if (skeletonType === 'berserker') {
    // War-paint rib sash
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.3), clothMat);
    sash.position.set(0, 1.3, 0.02);
    sash.rotation.z = 0.48;
    tag(sash);
    bodyPivot.add(sash);
  }

  for (const sx of [-1, 1]) {
    const pauldron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 0.15, 6, 1, false, 0, Math.PI),
      rustIronMat
    );
    pauldron.position.set(sx * 0.38, 1.55, 0);
    pauldron.rotation.z = sx * -0.35;
    pauldron.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    tag(pauldron);
    bodyPivot.add(pauldron);

    const pTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.2), bronzeMat);
    pTrim.position.set(sx * 0.39, 1.51, 0);
    pTrim.rotation.z = sx * -0.3;
    tag(pTrim);
    bodyPivot.add(pTrim);
  }

  // Cervical neck vertebrae
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 6), agedBoneMat);
  neck.position.set(0, 1.63, -0.01);
  tag(neck);
  bodyPivot.add(neck);

  // Sculpted Skull + Hinged Jaw + Horned Crypt Helm
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.69, 0.01);
  bodyPivot.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), boneMat);
  cranium.position.set(0, 0.22, 0);
  tag(cranium);
  headPivot.add(cranium);

  const skullTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.09, 6), boneMat);
  skullTop.position.set(0, 0.37, 0);
  tag(skullTop);
  headPivot.add(skullTop);

  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.09), agedBoneMat);
  browRidge.position.set(0, 0.26, 0.16);
  tag(browRidge);
  headPivot.add(browRidge);

  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.11), boneMat);
    cheek.position.set(sx * 0.125, 0.13, 0.145);
    tag(cheek);
    headPivot.add(cheek);

    // Sunken black eye socket + glowing fiery pupil
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.045), cavityMat);
    socket.position.set(sx * 0.08, 0.2, 0.165);
    tag(socket);
    headPivot.add(socket);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), eyeMat);
    pupil.position.set(sx * 0.08, 0.2, 0.18);
    tag(pupil);
    headPivot.add(pupil);
  }

  // Nasal cavity + maxilla + upper teeth
  const noseHole = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.065, 3), cavityMat);
  noseHole.position.set(0, 0.13, 0.175);
  tag(noseHole);
  headPivot.add(noseHole);

  const maxilla = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.12), boneMat);
  maxilla.position.set(0, 0.08, 0.12);
  tag(maxilla);
  headPivot.add(maxilla);

  for (let t = 0; t < 4; t++) {
    const tx = (t - 1.5) * 0.048;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.036, 0.03), boneMat);
    tooth.position.set(tx, 0.04, 0.172);
    tag(tooth);
    headPivot.add(tooth);
  }

  // Articulated lower jaw with lower teeth
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.05, 0.02);
  headPivot.add(jawPivot);

  const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.065, 0.22), agedBoneMat);
  mandible.position.set(0, -0.04, 0.05);
  tag(mandible);
  jawPivot.add(mandible);

  for (let t = 0; t < 4; t++) {
    const tx = (t - 1.5) * 0.046;
    const lTooth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.028, 0.028), boneMat);
    lTooth.position.set(tx, 0.0, 0.148);
    tag(lTooth);
    jawPivot.add(lTooth);
  }

  // Archetype-specific headgear!
  if (skeletonType === 'pirate') {
    const bandana = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.1, 8), clothMat);
    bandana.position.set(0, 0.32, 0);
    tag(bandana);
    headPivot.add(bandana);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.05, 3), rustIronMat);
    brim.position.set(0, 0.4, 0);
    brim.rotation.y = Math.PI / 6;
    tag(brim);
    headPivot.add(brim);

    const crownHat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.16, 6), rustIronMat);
    crownHat.position.set(0, 0.47, 0);
    tag(crownHat);
    headPivot.add(crownHat);

    const hatBadge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), bronzeMat);
    hatBadge.position.set(0, 0.45, 0.2);
    tag(hatBadge);
    headPivot.add(hatBadge);
  } else if (skeletonType === 'archer') {
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.34, 6), clothMat);
    hood.position.set(0, 0.42, -0.02);
    hood.rotation.x = -0.22;
    tag(hood);
    headPivot.add(hood);

    const hoodBand = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.225, 0.11, 6), clothMat);
    hoodBand.position.set(0, 0.29, -0.03);
    tag(hoodBand);
    headPivot.add(hoodBand);
  } else if (skeletonType === 'giant') {
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.12, 8), bronzeMat);
    crownBand.position.set(0, 0.4, 0);
    tag(crownBand);
    headPivot.add(crownBand);
    for (let p = 0; p < 5; p++) {
      const ang = (Math.PI * 2 * p) / 5;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.2, 4), bronzeMat);
      spike.position.set(Math.cos(ang) * 0.18, 0.54, Math.sin(ang) * 0.18);
      tag(spike);
      headPivot.add(spike);
    }
  } else if (skeletonType === 'frost' || skeletonType === 'pyro') {
    // Glowing elemental crystal / ember crown
    for (let p = 0; p < 6; p++) {
      const ang = (Math.PI * 2 * p) / 6;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.2 + (p % 2) * 0.08, 4), darkEdgeMat);
      shard.position.set(Math.cos(ang) * 0.17, 0.44, Math.sin(ang) * 0.17);
      shard.rotation.z = Math.cos(ang) * -0.28;
      shard.rotation.x = Math.sin(ang) * 0.28;
      tag(shard);
      headPivot.add(shard);
    }
  } else {
    // Weathered Crypt Iron Helmet with Bronze Band & Curved Horns (normal / armored / berserker)
    const helmDome = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.16, 8), rustIronMat);
    helmDome.position.set(0, 0.36, -0.01);
    tag(helmDome);
    headPivot.add(helmDome);

    const helmBand = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.045, 8), bronzeMat);
    helmBand.position.set(0, 0.3, -0.01);
    tag(helmBand);
    headPivot.add(helmBand);

    const noseGuard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.04), rustIronMat);
    noseGuard.position.set(0, 0.25, 0.195);
    tag(noseGuard);
    headPivot.add(noseGuard);

    for (const sx of [-1, 1]) {
      const hornScale = skeletonType === 'berserker' ? 1.45 : 1.0;
      const hornBase = new THREE.Mesh(new THREE.ConeGeometry(0.046 * hornScale, 0.18 * hornScale, 6), agedBoneMat);
      hornBase.position.set(sx * 0.22, 0.38, -0.01);
      hornBase.rotation.z = sx * -0.95;
      hornBase.rotation.x = 0.25;
      tag(hornBase);
      headPivot.add(hornBase);

      const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.028 * hornScale, 0.14 * hornScale, 5), boneMat);
      hornTip.position.set(sx * (0.31 + (hornScale - 1) * 0.08), 0.48, 0.03);
      hornTip.rotation.z = sx * -0.35;
      hornTip.rotation.x = 0.35;
      tag(hornTip);
      headPivot.add(hornTip);
    }
  }

  // Articulated Legs with knee caps & iron greaves
  const makeLeg = (sx: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(sx * 0.16, 0.84, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 5), agedBoneMat);
    tag(hipJoint);
    legPivot.add(hipJoint);

    const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.39, 6), boneMat);
    femur.position.y = -0.21;
    tag(femur);
    legPivot.add(femur);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 5), rustIronMat);
    knee.position.set(0, -0.42, 0.015);
    tag(knee);
    legPivot.add(knee);

    const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.39, 6), agedBoneMat);
    tibia.position.y = -0.62;
    tag(tibia);
    legPivot.add(tibia);

    const greave = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.085), rustIronMat);
    greave.position.set(0, -0.62, 0.02);
    tag(greave);
    legPivot.add(greave);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.23), boneMat);
    foot.position.set(0, -0.82, 0.06);
    tag(foot);
    legPivot.add(foot);

    bodyPivot.add(legPivot);
    return legPivot;
  };
  const legLeftPivot = makeLeg(-1);
  const legRightPivot = makeLeg(1);

  // Articulated Arms: Left arm carries Round Buckler Shield; Right arm wields Notched Broadsword
  const makeArm = (sx: number, armRole: 'sword' | 'shield'): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(sx * 0.36, 1.5, 0);

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), agedBoneMat);
    tag(shoulderJoint);
    armPivot.add(shoulderJoint);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.35, 6), boneMat);
    upper.position.y = -0.18;
    tag(upper);
    armPivot.add(upper);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), agedBoneMat);
    elbow.position.y = -0.36;
    tag(elbow);
    armPivot.add(elbow);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.33, 6), agedBoneMat);
    fore.position.set(0, -0.46, 0.12);
    fore.rotation.x = -0.7;
    tag(fore);
    armPivot.add(fore);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.09), boneMat);
    hand.position.set(0, -0.57, 0.24);
    tag(hand);
    armPivot.add(hand);

    if (armRole === 'sword') {
      if (skeletonType === 'pirate') {
        // Flintlock pirate pistol in right hand
        const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.28), shieldWoodMat);
        stock.position.set(0, -0.57, 0.34);
        tag(stock);
        armPivot.add(stock);

        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.36, 7), darkEdgeMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, -0.52, 0.48);
        tag(barrel);
        armPivot.add(barrel);

        const brassRing = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 7), bronzeMat);
        brassRing.rotation.x = Math.PI / 2;
        brassRing.position.set(0, -0.52, 0.63);
        tag(brassRing);
        armPivot.add(brassRing);
      } else if (skeletonType === 'berserker' || skeletonType === 'giant') {
        // Heavy Battle Axe / Greataxe
        const handleLen = skeletonType === 'giant' ? 1.15 : 0.78;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, handleLen, 6), shieldWoodMat);
        shaft.rotation.x = Math.PI / 2;
        shaft.position.set(0, -0.57, 0.48);
        tag(shaft);
        armPivot.add(shaft);

        const axeHead = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, skeletonType === 'giant' ? 0.42 : 0.28, 0.26),
          darkEdgeMat
        );
        axeHead.position.set(0, -0.57, skeletonType === 'giant' ? 0.96 : 0.78);
        tag(axeHead);
        armPivot.add(axeHead);
      } else {
        const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), bronzeMat);
        pommel.position.set(0, -0.57, 0.16);
        tag(pommel);
        armPivot.add(pommel);

        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.14, 6), clothMat);
        grip.rotation.x = Math.PI / 2;
        grip.position.set(0, -0.57, 0.23);
        tag(grip);
        armPivot.add(grip);

        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.055), bronzeMat);
        guard.position.set(0, -0.57, 0.3);
        tag(guard);
        armPivot.add(guard);

        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.085, 0.62), darkEdgeMat);
        blade.position.set(0, -0.57, 0.62);
        tag(blade);
        armPivot.add(blade);

        const bladeSpine = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, 0.58), rustIronMat);
        bladeSpine.position.set(0, -0.57, 0.61);
        tag(bladeSpine);
        armPivot.add(bladeSpine);

        const guardCapL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 5, 5), bronzeMat);
        guardCapL.position.set(-0.12, -0.57, 0.3);
        tag(guardCapL);
        armPivot.add(guardCapL);

        const guardCapR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 5, 5), bronzeMat);
        guardCapR.position.set(0.12, -0.57, 0.3);
        tag(guardCapR);
        armPivot.add(guardCapR);

        const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 4), darkEdgeMat);
        bladeTip.rotation.x = Math.PI / 2;
        bladeTip.rotation.z = Math.PI / 4;
        bladeTip.scale.set(0.42, 1, 1);
        bladeTip.position.set(0, -0.57, 1.0);
        tag(bladeTip);
        armPivot.add(bladeTip);
      }
    } else {
      if (skeletonType === 'archer') {
        // Curved wooden bow in left hand
        const bowGroup = new THREE.Group();
        bowGroup.position.set(-0.04, -0.54, 0.28);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 12, Math.PI), shieldWoodMat);
        arc.rotation.z = -Math.PI / 2;
        tag(arc);
        bowGroup.add(arc);
        const stringMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 4), boneMat);
        stringMesh.position.set(0, 0, -0.02);
        tag(stringMesh);
        bowGroup.add(stringMesh);
        armPivot.add(bowGroup);
      } else if (skeletonType === 'berserker') {
        // Second blazing battle axe in left hand!
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.72, 6), shieldWoodMat);
        shaft.rotation.x = Math.PI / 2;
        shaft.position.set(0, -0.57, 0.45);
        tag(shaft);
        armPivot.add(shaft);
        const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.26, 0.24), darkEdgeMat);
        axeHead.position.set(0, -0.57, 0.74);
        tag(axeHead);
        armPivot.add(axeHead);
      } else if (skeletonType === 'pirate') {
        // Pirate cutlass in left hand
        const cutlass = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.075, 0.56), darkEdgeMat);
        cutlass.position.set(-0.04, -0.56, 0.5);
        tag(cutlass);
        armPivot.add(cutlass);
        const guard = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), bronzeMat);
        guard.position.set(-0.04, -0.56, 0.24);
        tag(guard);
        armPivot.add(guard);
      } else {
        // Round wooden & iron-rimmed buckler shield strapped to left forearm
        const shieldGroup = new THREE.Group();
        shieldGroup.position.set(-0.08, -0.49, 0.19);
        shieldGroup.rotation.y = -Math.PI / 2 + 0.35;

        const shieldWood = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.045, 10), shieldWoodMat);
        shieldWood.rotation.x = Math.PI / 2;
        tag(shieldWood);
        shieldGroup.add(shieldWood);

        const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.03, 6, 12), rustIronMat);
        tag(shieldRim);
        shieldGroup.add(shieldRim);

        const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), darkEdgeMat);
        shieldBoss.rotation.x = Math.PI / 2;
        shieldBoss.position.z = 0.02;
        tag(shieldBoss);
        shieldGroup.add(shieldBoss);

        armPivot.add(shieldGroup);
      }
    }

    bodyPivot.add(armPivot);
    return armPivot;
  };
  const armLeftPivot = makeArm(-1, 'shield');
  const armRightPivot = makeArm(1, 'sword');

  // Tight enclosing raycast hitbox cylinder matching full skeleton torso & shield silhouette
  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.98, 8), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.99, 0);
  hitbox.userData = { kind: 'skeleton', skeletonId: id, isHitbox: true, sharedHitboxMat: true };
  bodyPivot.add(hitbox);

  return {
    id,
    skeletonType,
    label,
    isArmored,
    group,
    bodyPivot,
    headPivot,
    jawPivot,
    armLeftPivot,
    armRightPivot,
    legLeftPivot,
    legRightPivot,
    boneMat,
    eyeMat,
    hp: baseHp,
    maxHp: baseHp,
    attackCooldown: 0.55,
    rangedCooldown: 1.6 + Math.random() * 1.4,
    swingAnim: 0,
    hitFlash: 0,
    walkPhase: Math.random() * Math.PI * 2,
    retreating: false,
    emergeProgress: 0,
    stunTimer: 0,
    lungeTimer: 0,
    lungeCooldown: 1.5 + Math.random() * 2,
    knockbackVel: new THREE.Vector3(),
  };
}

export function createStandingTorchVisual(data: LanternData): LanternVisual {
  const group = new THREE.Group();
  group.position.set(data.x, data.y, data.z);
  group.rotation.y = data.rotY;

  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4524', roughness: 0.88, metalness: 0.02 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#454c54', roughness: 0.42, metalness: 0.78 });
  const clothMat = new THREE.MeshStandardMaterial({ color: '#382a20', roughness: 0.94, metalness: 0.02 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: data.lit ? '#ffb84d' : '#5e5349',
    emissive: new THREE.Color('#ff6a18'),
    emissiveIntensity: data.lit ? 2.5 : 0,
    roughness: 0.25,
    flatShading: true,
  });

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'lantern', lanternId: data.id };
  };

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.14, 6), ironMat);
  base.position.y = 0.07;
  tag(base);
  group.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.56, 6), woodMat);
  post.position.y = 0.86;
  tag(post);
  group.add(post);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.14, 6), ironMat);
  collar.position.y = 1.66;
  tag(collar);
  group.add(collar);

  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.2, 6), clothMat);
  wrap.position.y = 1.76;
  tag(wrap);
  group.add(wrap);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 5), coreMat);
  flame.position.y = 1.98;
  flame.visible = data.lit;
  tag(flame, false);
  group.add(flame);

  const light = new THREE.PointLight('#ffa246', data.lit ? 15 : 0, 22, 1.4);
  light.position.set(0, 2.02, 0);
  light.castShadow = false;
  group.add(light);

  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 2.08, 6), HITBOX_PROXY_MAT);
  hitbox.position.y = 1.04;
  hitbox.userData = { kind: 'lantern', lanternId: data.id, isHitbox: true, sharedHitboxMat: true };
  group.add(hitbox);

  return {
    data,
    group,
    coreMat,
    light,
    flame,
    flickerSeed: Math.random() * 100,
  };
}

export interface SurvivalPropVisual {
  data: SurvivalPropData;
  group: THREE.Group;
  waterMesh?: THREE.Mesh;
  honeyNodes?: THREE.Mesh[];
  trapMat?: THREE.MeshStandardMaterial;
  coreMat?: THREE.MeshStandardMaterial;
  light?: THREE.PointLight;
  flame?: THREE.Mesh;
  flickerSeed?: number;
  trapFishNodes?: THREE.Mesh[];
  dryRawNode?: THREE.Mesh;
  dryCuredNode?: THREE.Mesh;
  jawA?: THREE.Group;
  jawB?: THREE.Group;
  smokeRawNode?: THREE.Mesh;
  smokeDoneNode?: THREE.Mesh;
  totemRing?: THREE.Mesh;
}

export function createSurvivalPropVisual(data: SurvivalPropData): SurvivalPropVisual {
  const group = new THREE.Group();
  group.position.set(data.x, data.y, data.z);
  group.rotation.y = data.rotY;

  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a4f28', roughness: 0.84, metalness: 0.03 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#4f3218', roughness: 0.88, metalness: 0.03 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#4d555e', roughness: 0.4, metalness: 0.8 });

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'survival_prop', propId: data.id };
  };

  if (data.type === 'bed') {
    const blanketMat = new THREE.MeshStandardMaterial({ color: '#9c3b33', roughness: 0.88, metalness: 0.02 });
    const linenMat = new THREE.MeshStandardMaterial({ color: '#dfd4be', roughness: 0.9, metalness: 0.02 });

    // 4 legs
    for (const sx of [-0.52, 0.52]) {
      for (const sz of [-0.94, 0.94]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.11), darkWoodMat);
        leg.position.set(sx, 0.12, sz);
        tag(leg);
        group.add(leg);
      }
    }

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 2.04), woodMat);
    frame.position.y = 0.26;
    tag(frame);
    group.add(frame);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 0.12), darkWoodMat);
    headboard.position.set(0, 0.48, -0.96);
    tag(headboard);
    group.add(headboard);

    const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.44, 0.1), darkWoodMat);
    footboard.position.set(0, 0.34, 0.96);
    tag(footboard);
    group.add(footboard);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.82), linenMat);
    mattress.position.set(0, 0.39, 0);
    tag(mattress);
    group.add(mattress);

    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.24), blanketMat);
    blanket.position.set(0, 0.41, 0.26);
    tag(blanket);
    group.add(blanket);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.11, 0.38), linenMat);
    pillow.position.set(0, 0.5, -0.66);
    pillow.rotation.x = 0.12;
    tag(pillow);
    group.add(pillow);

    return { data, group };
  }

  if (data.type === 'rain_barrel') {
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#2e88b8',
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.88,
    });

    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.08, 12), darkWoodMat);
    bottom.position.y = 0.04;
    tag(bottom);
    group.add(bottom);

    // 10 barrel staves around perimeter
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const stave = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.94, 0.07), woodMat);
      stave.position.set(Math.cos(a) * 0.42, 0.47, Math.sin(a) * 0.42);
      stave.rotation.y = -a + Math.PI / 2;
      tag(stave);
      group.add(stave);
    }

    for (const hy of [0.22, 0.74]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.024, 6, 16), ironMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = hy;
      tag(hoop);
      group.add(hoop);
    }

    const waterMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.06, 12), waterMat);
    waterMesh.position.y = 0.14 + (Math.max(0, Math.min(100, data.fill)) / 100) * 0.72;
    waterMesh.visible = data.fill > 2;
    tag(waterMesh, false);
    group.add(waterMesh);

    return { data, group, waterMesh };
  }

  if (data.type === 'beehive') {
    const boxMat = new THREE.MeshStandardMaterial({ color: '#d8b46a', roughness: 0.78, metalness: 0.02 });
    const honeyMat = new THREE.MeshStandardMaterial({
      color: '#f2ab1d',
      emissive: new THREE.Color('#8c4f00'),
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });

    for (const sx of [-0.34, 0.34]) {
      for (const sz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.1), darkWoodMat);
        leg.position.set(sx, 0.18, sz);
        tag(leg);
        group.add(leg);
      }
    }

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.82), woodMat);
    stand.position.y = 0.38;
    tag(stand);
    group.add(stand);

    const lowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.7), boxMat);
    lowerBox.position.y = 0.59;
    tag(lowerBox);
    group.add(lowerBox);

    const upperBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.3, 0.66), boxMat);
    upperBox.position.y = 0.91;
    tag(upperBox);
    group.add(upperBox);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.26, 4), darkWoodMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.19;
    tag(roof);
    group.add(roof);

    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.05), darkWoodMat);
    slot.position.set(0, 0.46, 0.36);
    tag(slot);
    group.add(slot);

    const honeyNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), honeyMat);
      drop.position.set((i - 1) * 0.14, 0.48, 0.38);
      drop.visible = i < Math.floor(data.fill);
      tag(drop, false);
      group.add(drop);
      honeyNodes.push(drop);
    }

    return { data, group, honeyNodes };
  }

  if (data.type === 'ward_brazier') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#585b60', roughness: 0.9, flatShading: true });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: '#a86f38', roughness: 0.38, metalness: 0.78 });
    const lit = data.fill > 0.5;
    const coreMat = new THREE.MeshStandardMaterial({
      color: lit ? '#ffb84d' : '#3a2d24',
      emissive: new THREE.Color('#ff6e1c'),
      emissiveIntensity: lit ? 2.4 : 0.0,
      roughness: 0.35,
      flatShading: true,
    });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.24, 8), stoneMat);
    plinth.position.y = 0.12;
    tag(plinth);
    group.add(plinth);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.64, 8), stoneMat);
    pillar.position.y = 0.56;
    tag(pillar);
    group.add(pillar);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.34, 0.34, 8), bronzeMat);
    bowl.position.y = 1.02;
    tag(bowl);
    group.add(bowl);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.16), ironMat);
      fin.position.set(Math.cos(a) * 0.44, 1.08, Math.sin(a) * 0.44);
      fin.rotation.y = -a;
      tag(fin);
      group.add(fin);
    }

    const coals = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), coreMat);
    coals.scale.set(1.2, 0.55, 1.2);
    coals.position.y = 1.15;
    tag(coals, false);
    group.add(coals);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 6), coreMat);
    flame.position.y = 1.44;
    flame.visible = lit;
    tag(flame, false);
    group.add(flame);

    const light = new THREE.PointLight('#ff9f43', lit ? 19 : 0, 28, 1.35);
    light.position.set(0, 1.72, 0);
    light.castShadow = false;
    group.add(light);

    return {
      data,
      group,
      coreMat,
      light,
      flame,
      flickerSeed: Math.random() * 100,
    };
  }

  if (data.type === 'fish_trap') {
    const wickerMat = new THREE.MeshStandardMaterial({ color: '#9c7844', roughness: 0.9, flatShading: true });
    const ropeMat = new THREE.MeshStandardMaterial({ color: '#c4ab7a', roughness: 0.9 });
    const fishMat = new THREE.MeshStandardMaterial({ color: '#7ea6ba', roughness: 0.45, metalness: 0.15 });

    // Horizontal submerged conical wicker creel + floating wooden buoy
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.3, 1.28, 9), wickerMat);
    basket.rotation.x = Math.PI / 2;
    basket.position.y = 0.42;
    tag(basket);
    group.add(basket);

    for (const hz of [-0.4, 0, 0.4]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.42 - hz * 0.1, 0.032, 6, 12), darkWoodMat);
      hoop.position.set(0, 0.42, hz);
      tag(hoop);
      group.add(hoop);
    }

    const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.24, 7), ropeMat);
    buoy.position.set(0, 0.96, -0.35);
    tag(buoy);
    group.add(buoy);

    const trapFishNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), fishMat);
      f.scale.set(0.65, 0.7, 1.7);
      f.position.set((i - 1) * 0.16, 0.44, 0.12 - i * 0.1);
      f.visible = i < Math.floor(data.fill);
      tag(f, false);
      group.add(f);
      trapFishNodes.push(f);
    }

    return { data, group, trapFishNodes };
  }

  if (data.type === 'drying_rack') {
    const cordMat = new THREE.MeshStandardMaterial({ color: '#cbb488', roughness: 0.9 });
    const rawMat = new THREE.MeshStandardMaterial({ color: '#b54842', roughness: 0.72 });
    const curedMat = new THREE.MeshStandardMaterial({ color: '#6b3222', roughness: 0.8 });

    for (const sx of [-0.68, 0.68]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.4, 6), woodMat);
      post.position.set(sx, 0.7, 0);
      tag(post);
      group.add(post);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.56), darkWoodMat);
      foot.position.set(sx, 0.05, 0);
      tag(foot);
      group.add(foot);
    }

    const topBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.62, 6), darkWoodMat);
    topBeam.rotation.z = Math.PI / 2;
    topBeam.position.set(0, 1.34, 0);
    tag(topBeam);
    group.add(topBeam);

    const lowerBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.44, 6), cordMat);
    lowerBar.rotation.z = Math.PI / 2;
    lowerBar.position.set(0, 0.96, 0);
    tag(lowerBar);
    group.add(lowerBar);

    const dryRawNode = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.09), rawMat);
    dryRawNode.position.set(-0.18, 1.08, 0);
    dryRawNode.visible = data.timer > 0 && data.fill < 1;
    tag(dryRawNode);
    group.add(dryRawNode);

    const dryCuredNode = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.08), curedMat);
    dryCuredNode.position.set(0.18, 1.08, 0);
    dryCuredNode.visible = data.fill >= 1;
    tag(dryCuredNode);
    group.add(dryCuredNode);

    return { data, group, dryRawNode, dryCuredNode };
  }

  if (data.type === 'bear_trap') {
    const steelMat = new THREE.MeshStandardMaterial({ color: '#5c646d', roughness: 0.34, metalness: 0.85 });
    const armed = data.fill > 0.5;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 6, 14), ironMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;
    tag(ring);
    group.add(ring);

    const springBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.14), steelMat);
    springBar.position.y = 0.04;
    tag(springBar);
    group.add(springBar);

    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 8), steelMat);
    pan.position.y = armed ? 0.08 : 0.03;
    tag(pan);
    group.add(pan);

    const makeJaw = (dir: number): THREE.Group => {
      const jp = new THREE.Group();
      jp.position.set(0, 0.08, dir * 0.04);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 5, 10, Math.PI), steelMat);
      arc.rotation.x = Math.PI / 2;
      if (dir < 0) arc.rotation.z = Math.PI;
      tag(arc);
      jp.add(arc);

      for (let t = -2; t <= 2; t++) {
        const a = (t / 3) * 1.1;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 4), steelMat);
        tooth.position.set(Math.sin(a) * 0.38, 0.06, dir * Math.cos(a) * 0.38);
        tag(tooth);
        jp.add(tooth);
      }
      jp.rotation.x = armed ? dir * 0.58 : dir * 0.04;
      group.add(jp);
      return jp;
    };

    const jawA = makeJaw(1);
    const jawB = makeJaw(-1);

    const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.35, 8), HITBOX_PROXY_MAT);
    hitbox.position.y = 0.18;
    hitbox.userData = { kind: 'survival_prop', propId: data.id, isHitbox: true, sharedHitboxMat: true };
    group.add(hitbox);

    return { data, group, jawA, jawB };
  }

  if (data.type === 'smokehouse') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#585b60', roughness: 0.9, flatShading: true });
    const rawMat = new THREE.MeshStandardMaterial({ color: '#b54842', roughness: 0.7 });
    const smokedMat = new THREE.MeshStandardMaterial({ color: '#4d2116', roughness: 0.78 });
    const smoking = data.timer > 0 && data.fill < 1;
    const coreMat = new THREE.MeshStandardMaterial({
      color: smoking ? '#ff9f43' : '#3a2b22',
      emissive: new THREE.Color('#ff5e14'),
      emissiveIntensity: smoking ? 2.2 : 0.25,
      roughness: 0.4,
    });

    // Stone firebox base
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 1.06), stoneMat);
    base.position.y = 0.26;
    tag(base);
    group.add(base);

    const embers = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.54), coreMat);
    embers.position.set(0, 0.34, 0.28);
    tag(embers, false);
    group.add(embers);

    // Timber smoking chamber
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.12, 0.94), woodMat);
    cabin.position.y = 1.08;
    tag(cabin);
    group.add(cabin);

    for (const sx of [-0.46, 0.46]) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.16, 0.98), darkWoodMat);
      trim.position.set(sx, 1.08, 0);
      tag(trim);
      group.add(trim);
    }

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.54, 4), darkWoodMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.91;
    tag(roof);
    group.add(roof);

    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.52, 6), stoneMat);
    chimney.position.set(0, 2.22, -0.1);
    tag(chimney);
    group.add(chimney);

    const smokeRawNode = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.14), rawMat);
    smokeRawNode.position.set(-0.2, 1.16, 0.5);
    smokeRawNode.visible = smoking;
    tag(smokeRawNode);
    group.add(smokeRawNode);

    const smokeDoneNode = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.14), smokedMat);
    smokeDoneNode.position.set(0.2, 1.16, 0.5);
    smokeDoneNode.visible = data.fill >= 1;
    tag(smokeDoneNode);
    group.add(smokeDoneNode);

    const light = new THREE.PointLight('#ff8f3a', smoking ? 11 : 2.5, 14, 1.5);
    light.position.set(0, 0.56, 0.65);
    light.castShadow = false;
    group.add(light);

    return {
      data,
      group,
      coreMat,
      light,
      flickerSeed: Math.random() * 100,
      smokeRawNode,
      smokeDoneNode,
    };
  }

  if (data.type === 'hunter_totem') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#4f5359', roughness: 0.9, flatShading: true });
    const boneMat = new THREE.MeshStandardMaterial({ color: '#e6dcc5', roughness: 0.62 });
    const coreMat = new THREE.MeshStandardMaterial({
      color: '#ff9642',
      emissive: new THREE.Color('#ff5514'),
      emissiveIntensity: 2.2,
      roughness: 0.25,
      flatShading: true,
    });

    const cairn = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.66, 0.34, 7), stoneMat);
    cairn.position.y = 0.17;
    tag(cairn);
    group.add(cairn);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.95, 7), darkWoodMat);
    post.position.y = 1.24;
    tag(post);
    group.add(post);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.44), boneMat);
    skull.position.set(0, 1.72, 0.12);
    tag(skull);
    group.add(skull);

    for (const sx of [-1, 1]) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.36, 5), boneMat);
      fang.position.set(sx * 0.28, 1.96, 0.08);
      fang.rotation.z = sx * -0.58;
      tag(fang);
      group.add(fang);
    }

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), coreMat);
    gem.position.y = 2.42;
    tag(gem, false);
    group.add(gem);

    const totemRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.032, 6, 14), coreMat);
    totemRing.position.y = 2.42;
    tag(totemRing, false);
    group.add(totemRing);

    const light = new THREE.PointLight('#ff7e2e', 16, 22, 1.4);
    light.position.set(0, 2.48, 0);
    light.castShadow = false;
    group.add(light);

    return {
      data,
      group,
      coreMat,
      light,
      flame: gem,
      totemRing,
      flickerSeed: Math.random() * 100,
    };
  }

  // spike_trap
  const trapMat = new THREE.MeshStandardMaterial({ color: '#9c7849', roughness: 0.72, metalness: 0.08 });
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.09, 1.56), darkWoodMat);
  basePlate.position.y = 0.045;
  tag(basePlate);
  group.add(basePlate);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.12, 0.12), ironMat);
  rim.position.set(0, 0.06, 0.76);
  tag(rim);
  group.add(rim);

  const rim2 = rim.clone();
  rim2.position.z = -0.76;
  tag(rim2);
  group.add(rim2);

  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 1; iz++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.54, 4), trapMat);
      spike.position.set(ix * 0.44, 0.35, iz * 0.44);
      spike.rotation.set((ix + iz) * 0.06, Math.PI / 4, (ix - iz) * 0.06);
      tag(spike);
      group.add(spike);
    }
  }

  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.72, 1.62), HITBOX_PROXY_MAT);
  hitbox.position.y = 0.36;
  hitbox.userData = { kind: 'survival_prop', propId: data.id, isHitbox: true, sharedHitboxMat: true };
  group.add(hitbox);

  return { data, group, trapMat };
}

export interface AnimalVisual {
  id: string;
  species: AnimalSpecies;
  frostWolf?: boolean;
  isAlpha?: boolean;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  legPivots: THREE.Group[];
  bodyMat: THREE.MeshStandardMaterial;
  hp: number;
  maxHp: number;
  aggro: boolean;
  wanderAngle: number;
  wanderTimer: number;
  attackCooldown: number;
  hitFlash: number;
  walkPhase: number;
  strafeDir: number;
  howlCooldown: number;
  pounceWindup: number;
  pounceTimer: number;
  pounceCooldown: number;
  pounceDirX: number;
  pounceDirZ: number;
  stunTimer: number;
  slamCooldown: number;
  knockbackVel: THREE.Vector3;
}

export function createAnimalVisual(
  id: string,
  species: AnimalSpecies,
  x: number,
  y: number,
  z: number,
  options?: { frostWolf?: boolean; alphaWolf?: boolean }
): AnimalVisual {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'animal', animalId: id };
  };

  if (species === 'boar') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#5c3b27', roughness: 0.88, flatShading: true });
    const snoutMat = new THREE.MeshStandardMaterial({ color: '#b57b65', roughness: 0.8 });
    const tuskMat = new THREE.MeshStandardMaterial({ color: '#ede3cf', roughness: 0.45 });
    const hoofMat = new THREE.MeshStandardMaterial({ color: '#241e1a', roughness: 0.9 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 1.12), bodyMat);
    torso.position.set(0, 0.62, 0);
    tag(torso);
    bodyPivot.add(torso);

    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.84), hoofMat);
    crest.position.set(0, 0.96, 0.04);
    tag(crest);
    bodyPivot.add(crest);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.66, 0.56);
    bodyPivot.add(headPivot);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.46), bodyMat);
    head.position.set(0, 0, 0.16);
    tag(head);
    headPivot.add(head);

    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.18, 6), snoutMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.05, 0.44);
    tag(snout);
    headPivot.add(snout);

    for (const sx of [-1, 1]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 5), tuskMat);
      tusk.position.set(sx * 0.16, 0.02, 0.42);
      tusk.rotation.x = -0.5;
      tusk.rotation.z = sx * -0.35;
      tag(tusk);
      headPivot.add(tusk);

      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.08), bodyMat);
      ear.position.set(sx * 0.21, 0.24, 0.08);
      ear.rotation.z = sx * -0.4;
      tag(ear);
      headPivot.add(ear);
    }

    const legPivots: THREE.Group[] = [];
    for (const [lx, lz] of [
      [-0.22, 0.36],
      [0.22, 0.36],
      [-0.22, -0.38],
      [0.22, -0.38],
    ]) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.42, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.38, 0.15), bodyMat);
      leg.position.y = -0.19;
      tag(leg);
      lp.add(leg);
      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.17), hoofMat);
      hoof.position.y = -0.38;
      tag(hoof);
      lp.add(hoof);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.88, 1.24), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.5, 0.1);
    hitbox.userData = { kind: 'animal', animalId: id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);

    return {
      id,
      species,
      group,
      bodyPivot,
      headPivot,
      legPivots,
      bodyMat,
      hp: 85,
      maxHp: 85,
      aggro: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 2 + Math.random() * 4,
      attackCooldown: 0.6,
      hitFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      howlCooldown: 2,
      pounceWindup: 0,
      pounceTimer: 0,
      pounceCooldown: 2.2,
      pounceDirX: 0,
      pounceDirZ: 0,
      stunTimer: 0,
      slamCooldown: 0,
      knockbackVel: new THREE.Vector3(),
    };
  }

  if (species === 'wolf') {
    const frostWolf = Boolean(options?.frostWolf);
    const isAlpha = Boolean(options?.alphaWolf);
    if (isAlpha) bodyPivot.scale.setScalar(1.24);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isAlpha
        ? frostWolf
          ? '#829fb8'
          : '#31353d'
        : frostWolf
        ? '#cdd8e2'
        : '#6b7078',
      roughness: 0.86,
      flatShading: true,
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: isAlpha
        ? frostWolf
          ? '#d6e7f5'
          : '#5a5f69'
        : frostWolf
        ? '#f0f5fa'
        : '#a5aab0',
      roughness: 0.88,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: isAlpha ? '#ff4b2b' : frostWolf ? '#7ee4ff' : '#ffd24d',
      emissive: new THREE.Color(isAlpha ? '#e01e00' : frostWolf ? '#23a6d5' : '#d98a00'),
      emissiveIntensity: isAlpha ? 2.1 : 1.15,
    });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 1.06), bodyMat);
    torso.position.set(0, 0.66, 0);
    tag(torso);
    bodyPivot.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.48), bellyMat);
    chest.position.set(0, 0.68, 0.34);
    tag(chest);
    bodyPivot.add(chest);

    if (isAlpha) {
      for (let s = 0; s < 4; s++) {
        const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 4), bellyMat);
        ridge.position.set(0, 0.96, 0.34 - s * 0.22);
        ridge.rotation.x = -0.35;
        tag(ridge);
        bodyPivot.add(ridge);
      }
    }

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.48), bodyMat);
    tail.position.set(0, 0.72, -0.7);
    tail.rotation.x = 0.5;
    tag(tail);
    bodyPivot.add(tail);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.86, 0.56);
    bodyPivot.add(headPivot);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.42), bodyMat);
    skull.position.set(0, 0, 0.14);
    tag(skull);
    headPivot.add(skull);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.32), bellyMat);
    muzzle.position.set(0, -0.05, 0.42);
    tag(muzzle);
    headPivot.add(muzzle);

    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), bodyMat);
      ear.position.set(sx * 0.14, 0.24, 0.08);
      tag(ear);
      headPivot.add(ear);

      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), eyeMat);
      eye.position.set(sx * 0.11, 0.07, 0.35);
      tag(eye);
      headPivot.add(eye);
    }

    const legPivots: THREE.Group[] = [];
    for (const [lx, lz] of [
      [-0.17, 0.36],
      [0.17, 0.36],
      [-0.17, -0.36],
      [0.17, -0.36],
    ]) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.48, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.11), bodyMat);
      leg.position.y = -0.24;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 1.24), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.52, 0.12);
    hitbox.userData = { kind: 'animal', animalId: id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);

    const maxHp = isAlpha ? (frostWolf ? 135 : 115) : frostWolf ? 88 : 74;
    return {
      id,
      species,
      frostWolf,
      isAlpha,
      group,
      bodyPivot,
      headPivot,
      legPivots,
      bodyMat,
      hp: maxHp,
      maxHp,
      aggro: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 2 + Math.random() * 4,
      attackCooldown: 0.55,
      hitFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      howlCooldown: 1 + Math.random() * 3,
      pounceWindup: 0,
      pounceTimer: 0,
      pounceCooldown: 1.5 + Math.random() * 2,
      pounceDirX: 0,
      pounceDirZ: 0,
      stunTimer: 0,
      slamCooldown: 0,
      knockbackVel: new THREE.Vector3(),
    };
  }

  if (species === 'scorpion') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#7a4522', roughness: 0.48, metalness: 0.18, flatShading: true });
    const plateMat = new THREE.MeshStandardMaterial({ color: '#b57b3b', roughness: 0.42, metalness: 0.22, flatShading: true });
    const venomMat = new THREE.MeshStandardMaterial({
      color: '#d4482a',
      emissive: new THREE.Color('#8c1e0c'),
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });

    const thorax = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.72), bodyMat);
    thorax.position.set(0, 0.24, 0);
    tag(thorax);
    bodyPivot.add(thorax);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.56), plateMat);
    ridge.position.set(0, 0.36, -0.02);
    tag(ridge);
    bodyPivot.add(ridge);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.28, 0.34);
    bodyPivot.add(headPivot);

    // Front pincers
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.42), bodyMat);
      arm.position.set(sx * 0.32, 0, 0.22);
      arm.rotation.y = sx * -0.35;
      tag(arm);
      headPivot.add(arm);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 5), plateMat);
      claw.rotation.x = Math.PI / 2;
      claw.position.set(sx * 0.42, 0.02, 0.44);
      claw.rotation.z = sx * 0.3;
      tag(claw);
      headPivot.add(claw);
    }

    // Segmented arching scorpion tail + venom stinger
    const tailSeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.3), bodyMat);
    tailSeg1.position.set(0, 0.34, -0.44);
    tailSeg1.rotation.x = 0.45;
    tag(tailSeg1);
    bodyPivot.add(tailSeg1);

    const tailSeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.26), plateMat);
    tailSeg2.position.set(0, 0.58, -0.56);
    tailSeg2.rotation.x = 0.25;
    tag(tailSeg2);
    bodyPivot.add(tailSeg2);

    const tailSeg3 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.24), bodyMat);
    tailSeg3.position.set(0, 0.8, -0.42);
    tailSeg3.rotation.x = -0.6;
    tag(tailSeg3);
    bodyPivot.add(tailSeg3);

    const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 5), venomMat);
    stinger.position.set(0, 0.88, -0.2);
    stinger.rotation.x = Math.PI / 2 + 0.35;
    tag(stinger);
    bodyPivot.add(stinger);

    const legPivots: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const lp = new THREE.Group();
        lp.position.set(sx * 0.28, 0.2, (i - 1.5) * 0.18);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), plateMat);
        leg.position.set(sx * 0.15, -0.09, 0);
        leg.rotation.z = sx * -0.45;
        tag(leg);
        lp.add(leg);
        bodyPivot.add(lp);
        legPivots.push(lp);
      }
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 1.05), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.36, 0.04);
    hitbox.userData = { kind: 'animal', animalId: id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);

    return {
      id,
      species,
      group,
      bodyPivot,
      headPivot,
      legPivots,
      bodyMat,
      hp: 68,
      maxHp: 68,
      aggro: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 2 + Math.random() * 3,
      attackCooldown: 0.55,
      hitFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      howlCooldown: 0,
      pounceWindup: 0,
      pounceTimer: 0,
      pounceCooldown: 3,
      pounceDirX: 0,
      pounceDirZ: 0,
      stunTimer: 0,
      slamCooldown: 0,
      knockbackVel: new THREE.Vector3(),
    };
  }

  if (species === 'guardian') {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#4e5859',
      roughness: 0.88,
      metalness: 0.14,
      flatShading: true,
    });
    const mossMat = new THREE.MeshStandardMaterial({ color: '#3b6647', roughness: 0.92, flatShading: true });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#52e3e8',
      emissive: new THREE.Color('#19a4b8'),
      emissiveIntensity: 2.1,
      roughness: 0.18,
      metalness: 0.2,
    });

    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.94, 0.64), bodyMat);
    chest.position.set(0, 1.38, 0);
    tag(chest);
    bodyPivot.add(chest);

    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.48), bodyMat);
    waist.position.set(0, 0.84, 0);
    tag(waist);
    bodyPivot.add(waist);

    const mossShoulders = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.68), mossMat);
    mossShoulders.position.set(0, 1.84, 0);
    tag(mossShoulders);
    bodyPivot.add(mossShoulders);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
    core.position.set(0, 1.4, 0.34);
    tag(core);
    bodyPivot.add(core);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.94, 0.05);
    bodyPivot.add(headPivot);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.5), bodyMat);
    head.position.y = 0.22;
    tag(head);
    headPivot.add(head);

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.05), crystalMat);
      eye.position.set(sx * 0.12, 0.24, 0.25);
      tag(eye);
      headPivot.add(eye);

      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), crystalMat);
      horn.position.set(sx * 0.24, 0.48, 0);
      horn.rotation.z = sx * -0.45;
      tag(horn);
      headPivot.add(horn);
    }

    const legPivots: THREE.Group[] = [];
    for (const lx of [-0.28, 0.28]) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.72, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.34), bodyMat);
      leg.position.y = -0.36;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }
    for (const sx of [-1, 1]) {
      const armP = new THREE.Group();
      armP.position.set(sx * 0.72, 1.72, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.34), bodyMat);
      arm.position.y = -0.44;
      tag(arm);
      armP.add(arm);
      const fistCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), crystalMat);
      fistCrystal.position.set(0, -0.92, 0.06);
      tag(fistCrystal);
      armP.add(fistCrystal);
      bodyPivot.add(armP);
      legPivots.push(armP);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.38, 1.05), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 1.2, 0);
    hitbox.userData = { kind: 'animal', animalId: id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);

    return {
      id,
      species,
      group,
      bodyPivot,
      headPivot,
      legPivots,
      bodyMat,
      hp: 210,
      maxHp: 210,
      aggro: true,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 2 + Math.random() * 3,
      attackCooldown: 0.9,
      hitFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      strafeDir: 1,
      howlCooldown: 0,
      pounceWindup: 0,
      pounceTimer: 0,
      pounceCooldown: 0,
      pounceDirX: 0,
      pounceDirZ: 0,
      stunTimer: 0,
      slamCooldown: 3.2,
      knockbackVel: new THREE.Vector3(),
    };
  }

  // crab
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#c4452b', roughness: 0.62, flatShading: true });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.2 });

  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.24, 8), bodyMat);
  shell.scale.set(1.25, 1, 0.92);
  shell.position.set(0, 0.22, 0);
  tag(shell);
  bodyPivot.add(shell);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.32, 0.28);
  bodyPivot.add(headPivot);

  for (const sx of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 5), bodyMat);
    stalk.position.set(sx * 0.14, 0.06, 0.04);
    tag(stalk);
    headPivot.add(stalk);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), eyeMat);
    eye.position.set(sx * 0.14, 0.14, 0.04);
    tag(eye);
    headPivot.add(eye);

    // Front pincer claw
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.28), bodyMat);
    arm.position.set(sx * 0.44, -0.06, 0.22);
    arm.rotation.y = sx * -0.45;
    tag(arm);
    headPivot.add(arm);
  }

  const legPivots: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const lp = new THREE.Group();
      lp.position.set(sx * 0.38, 0.18, (i - 1) * 0.18);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.06), bodyMat);
      leg.position.set(sx * 0.14, -0.08, 0);
      leg.rotation.z = sx * -0.45;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }
  }

  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.44, 8), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.24, 0.02);
  hitbox.userData = { kind: 'animal', animalId: id, isHitbox: true, sharedHitboxMat: true };
  bodyPivot.add(hitbox);

  return {
    id,
    species,
    group,
    bodyPivot,
    headPivot,
    legPivots,
    bodyMat,
    hp: 34,
    maxHp: 34,
    aggro: false,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 2 + Math.random() * 4,
    attackCooldown: 0.7,
    hitFlash: 0,
    walkPhase: Math.random() * Math.PI * 2,
    strafeDir: 1,
    howlCooldown: 0,
    pounceWindup: 0,
    pounceTimer: 0,
    pounceCooldown: 0,
    pounceDirX: 0,
    pounceDirZ: 0,
    stunTimer: 0,
    slamCooldown: 0,
    knockbackVel: new THREE.Vector3(),
  };
}

export interface FloraVisual {
  id: string;
  kind: 'berry_bush' | 'herb_plant' | 'mushroom';
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
  harvestGroup: THREE.Group;
  harvested: boolean;
  regrowTimer: number;
}

export function createFloraVisual(
  id: string,
  kind: 'berry_bush' | 'herb_plant' | 'mushroom',
  x: number,
  y: number,
  z: number
): FloraVisual {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  const harvestGroup = new THREE.Group();
  group.add(harvestGroup);

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'flora', floraId: id };
  };

  if (kind === 'berry_bush') {
    const leafMat = new THREE.MeshStandardMaterial({ color: '#396a35', roughness: 0.88, flatShading: true });
    const berryMat = new THREE.MeshStandardMaterial({ color: '#9f2347', roughness: 0.42 });

    const baseBush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), leafMat);
    baseBush.scale.set(1.15, 0.82, 1.15);
    baseBush.position.y = 0.3;
    tag(baseBush);
    group.add(baseBush);

    const upperLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), leafMat);
    upperLeaf.position.set(0.12, 0.56, -0.06);
    tag(upperLeaf);
    group.add(upperLeaf);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 5), berryMat);
      berry.position.set(Math.cos(a) * 0.42, 0.34 + (i % 2) * 0.2, Math.sin(a) * 0.42);
      tag(berry, false);
      harvestGroup.add(berry);
    }
  } else if (kind === 'herb_plant') {
    const stemMat = new THREE.MeshStandardMaterial({ color: '#458a4f', roughness: 0.82, flatShading: true });
    const blossomMat = new THREE.MeshStandardMaterial({ color: '#78d993', roughness: 0.55 });

    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.08, 6), stemMat);
    root.position.y = 0.04;
    tag(root, false);
    group.add(root);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.04), stemMat);
      blade.position.set(Math.cos(a) * 0.12, 0.22, Math.sin(a) * 0.12);
      blade.rotation.y = -a;
      blade.rotation.x = 0.42;
      tag(blade, false);
      harvestGroup.add(blade);

      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.055, 5, 5), blossomMat);
      bud.position.set(Math.cos(a) * 0.2, 0.42, Math.sin(a) * 0.2);
      tag(bud, false);
      harvestGroup.add(bud);
    }
  } else {
    // mushroom cluster
    const stalkMat = new THREE.MeshStandardMaterial({ color: '#ece3cf', roughness: 0.78 });
    const capMat = new THREE.MeshStandardMaterial({ color: '#b5572c', roughness: 0.55, flatShading: true });

    const moss = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 7), new THREE.MeshStandardMaterial({ color: '#47683a', roughness: 0.92 }));
    moss.position.y = 0.025;
    tag(moss, false);
    group.add(moss);

    const offsets = [
      [0, 0, 1.0],
      [0.14, 0.1, 0.72],
      [-0.13, -0.09, 0.65],
    ];
    for (const [ox, oz, s] of offsets) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.06 * s, 0.24 * s, 6), stalkMat);
      stalk.position.set(ox, 0.12 * s, oz);
      tag(stalk, false);
      harvestGroup.add(stalk);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 0.14 * s, 7), capMat);
      cap.position.set(ox, 0.26 * s, oz);
      tag(cap);
      harvestGroup.add(cap);
    }
  }

  const floraHitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.85, 8), HITBOX_PROXY_MAT);
  floraHitbox.position.y = 0.42;
  floraHitbox.userData = { kind: 'flora', floraId: id, isHitbox: true, sharedHitboxMat: true };
  group.add(floraHitbox);

  return {
    id,
    kind,
    x,
    y,
    z,
    group,
    harvestGroup,
    harvested: false,
    regrowTimer: 0,
  };
}

export function createArrowProjectileMesh(
  arrowKind: 'arrow' | 'arrow_fire' | 'arrow_obsidian' = 'arrow'
): THREE.Group {
  const group = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({
    color: arrowKind === 'arrow_obsidian' ? '#3d2a3d' : '#8f6234',
    roughness: 0.8,
  });
  const tipMat =
    arrowKind === 'arrow_fire'
      ? new THREE.MeshStandardMaterial({
          color: '#ffb84d',
          emissive: new THREE.Color('#ff5d14'),
          emissiveIntensity: 2.2,
          roughness: 0.35,
        })
      : arrowKind === 'arrow_obsidian'
      ? new THREE.MeshStandardMaterial({
          color: '#221436',
          emissive: new THREE.Color('#7c3aed'),
          emissiveIntensity: 0.85,
          roughness: 0.16,
          metalness: 0.4,
        })
      : new THREE.MeshStandardMaterial({ color: '#9aa4ad', roughness: 0.3, metalness: 0.85 });
  const fletchMat = new THREE.MeshStandardMaterial({
    color:
      arrowKind === 'arrow_fire'
        ? '#e86a33'
        : arrowKind === 'arrow_obsidian'
        ? '#9d76d9'
        : '#e6e0d4',
    roughness: 0.8,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.76, 5), shaftMat);
  shaft.rotation.x = Math.PI / 2;
  group.add(shaft);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 4), tipMat);
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.43;
  group.add(tip);

  const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 0.16), fletchMat);
  fletch.position.z = -0.32;
  group.add(fletch);

  const fletch2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.1, 0.16), fletchMat);
  fletch2.position.z = -0.32;
  group.add(fletch2);

  return group;
}

export interface TreasureChestVisual {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
  glintMesh: THREE.Mesh;
}

export function createTreasureChestVisual(
  id: string,
  label: string,
  x: number,
  y: number,
  z: number,
  rotY: number
): TreasureChestVisual {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;

  const woodMat = new THREE.MeshStandardMaterial({ color: '#4d3019', roughness: 0.84, flatShading: true });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#efc246',
    roughness: 0.24,
    metalness: 0.86,
    emissive: new THREE.Color('#6b4806'),
    emissiveIntensity: 0.25,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#3b4147', roughness: 0.45, metalness: 0.78 });

  const tag = (m: THREE.Mesh, shadow = true) => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.userData = { kind: 'treasure', treasureId: id };
  };

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.52, 0.74), woodMat);
  base.position.y = 0.26;
  tag(base);
  group.add(base);

  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 1.18, 7, 1, false, 0, Math.PI), woodMat);
  lid.rotation.z = Math.PI / 2;
  lid.rotation.y = Math.PI / 2;
  lid.position.y = 0.52;
  tag(lid);
  group.add(lid);

  for (const bx of [-0.46, 0.46]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.78), ironMat);
    band.position.set(bx, 0.28, 0);
    tag(band);
    group.add(band);
  }

  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.1), goldMat);
  clasp.position.set(0, 0.52, 0.39);
  tag(clasp);
  group.add(clasp);

  const glintMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldMat);
  glintMesh.position.set(0, 1.05, 0);
  tag(glintMesh, false);
  group.add(glintMesh);

  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.12, 1.04), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.56, 0);
  hitbox.userData = { kind: 'treasure', treasureId: id, isHitbox: true, sharedHitboxMat: true };
  group.add(hitbox);

  return { id, label, x, y, z, group, glintMesh };
}

export interface HorseVisual {
  data: HorseData;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  tailPivot: THREE.Group;
  legPivots: THREE.Group[];
  saddleGroup: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  walkPhase: number;
  stepTimer: number;
  wanderAngle: number;
  wanderTimer: number;
  hitFlash: number;
}

export function createHorseVisual(data: HorseData, y: number): HorseVisual {
  const group = new THREE.Group();
  group.position.set(data.x, y, data.z);
  group.rotation.y = data.rotY;

  const coatHex =
    data.coat === 'white'
      ? '#e2e5ea'
      : data.coat === 'black'
      ? '#262528'
      : data.coat === 'bay'
      ? '#6b3e24'
      : '#9d562d';
  const maneHex =
    data.coat === 'white'
      ? '#b9bec7'
      : data.coat === 'chestnut'
      ? '#5b2f16'
      : '#1b1817';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: coatHex,
    roughness: 0.78,
    flatShading: true,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: maneHex,
    roughness: 0.88,
    flatShading: true,
  });
  const hoofMat = new THREE.MeshStandardMaterial({ color: '#1b1918', roughness: 0.9 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: '#5c341d', roughness: 0.72 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#cfa346', roughness: 0.3, metalness: 0.78 });

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'horse', horseId: data.id };
  };

  // Muscular barrel torso & chest
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 1.56), bodyMat);
  torso.position.set(0, 1.18, 0);
  tag(torso);
  bodyPivot.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.62, 0.56), bodyMat);
  chest.position.set(0, 1.24, 0.56);
  tag(chest);
  bodyPivot.add(chest);

  // Arched neck & head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.44, 0.72);
  bodyPivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.38), bodyMat);
  neck.position.set(0, 0.28, 0.14);
  neck.rotation.x = 0.42;
  tag(neck);
  headPivot.add(neck);

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.16), maneMat);
  mane.position.set(0, 0.34, -0.02);
  mane.rotation.x = 0.42;
  tag(mane);
  headPivot.add(mane);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.42), bodyMat);
  skull.position.set(0, 0.58, 0.32);
  skull.rotation.x = 0.26;
  tag(skull);
  headPivot.add(skull);

  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.34), bodyMat);
  muzzle.position.set(0, 0.46, 0.58);
  muzzle.rotation.x = 0.38;
  tag(muzzle);
  headPivot.add(muzzle);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), bodyMat);
    ear.position.set(sx * 0.11, 0.78, 0.22);
    tag(ear);
    headPivot.add(ear);
  }

  // Tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.38, -0.78);
  bodyPivot.add(tailPivot);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.16), maneMat);
  tail.position.set(0, -0.32, -0.1);
  tail.rotation.x = 0.28;
  tag(tail);
  tailPivot.add(tail);

  // 4 articulated legs
  const legPivots: THREE.Group[] = [];
  for (const [lx, lz] of [
    [-0.22, 0.56],
    [0.22, 0.56],
    [-0.22, -0.58],
    [0.22, -0.58],
  ]) {
    const lp = new THREE.Group();
    lp.position.set(lx, 0.92, lz);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.18), bodyMat);
    upper.position.y = -0.24;
    tag(upper);
    lp.add(upper);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.42, 0.14), bodyMat);
    lower.position.y = -0.64;
    tag(lower);
    lp.add(lower);
    const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.17), hoofMat);
    hoof.position.y = -0.86;
    tag(hoof);
    lp.add(hoof);
    bodyPivot.add(lp);
    legPivots.push(lp);
  }

  // Leather saddle & stirrups (shown once tamed)
  const saddleGroup = new THREE.Group();
  saddleGroup.visible = data.tamed;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.14, 0.62), saddleMat);
  seat.position.set(0, 1.52, 0.04);
  tag(seat);
  saddleGroup.add(seat);
  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.14), saddleMat);
  pommel.position.set(0, 1.6, 0.3);
  tag(pommel);
  saddleGroup.add(pommel);
  for (const sx of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.08), saddleMat);
    strap.position.set(sx * 0.37, 1.24, 0.06);
    tag(strap);
    saddleGroup.add(strap);
    const stirrup = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.12), brassMat);
    stirrup.position.set(sx * 0.38, 0.98, 0.06);
    tag(stirrup);
    saddleGroup.add(stirrup);
  }
  bodyPivot.add(saddleGroup);

  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.62, 1.72), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.92, 0.06);
  hitbox.userData = { kind: 'horse', horseId: data.id, isHitbox: true, sharedHitboxMat: true };
  bodyPivot.add(hitbox);

  return {
    data: { ...data },
    group,
    bodyPivot,
    headPivot,
    tailPivot,
    legPivots,
    saddleGroup,
    bodyMat,
    walkPhase: Math.random() * Math.PI * 2,
    stepTimer: 0,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 2 + Math.random() * 4,
    hitFlash: 0,
  };
}

export interface RemotePlayerVisual {
  id: string;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  legPivots: THREE.Group[];
  torsoMat: THREE.MeshStandardMaterial;
  cloakMesh: THREE.Mesh;
  heldSword: THREE.Group;
  heldTorch: THREE.Group;
  shieldMesh: THREE.Mesh;
  paragliderGroup: THREE.Group;
  nameSprite: THREE.Sprite;
  nameCanvas: HTMLCanvasElement;
  nameTex: THREE.CanvasTexture;
  lastLabelKey: string;
  targetPos: THREE.Vector3;
  targetYaw: number;
  lastSwingTick: number;
  swingTimer: number;
  walkPhase: number;
  state: RemotePlayerState;
}

function drawRemotePlayerBanner(
  canvas: HTMLCanvasElement,
  name: string,
  hp: number,
  isPvp: boolean,
  team: PvpTeam = 'none'
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const strokeCol = !isPvp
    ? 'rgba(120, 179, 103, 0.8)'
    : team === 'red'
      ? 'rgba(232, 93, 76, 0.92)'
      : team === 'blue'
        ? 'rgba(77, 166, 255, 0.92)'
        : 'rgba(224, 164, 70, 0.78)';

  ctx.fillStyle = 'rgba(20, 17, 14, 0.82)';
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(16, 12, canvas.width - 32, canvas.height - 24, 12);
  ctx.fill();
  ctx.stroke();

  const teamPrefix = isPvp && team === 'red' ? '[CZ] ' : isPvp && team === 'blue' ? '[NB] ' : '';
  ctx.font = 'bold 25px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle =
    isPvp && team === 'red'
      ? '#ffd2cc'
      : isPvp && team === 'blue'
        ? '#cce5ff'
        : '#F5F0E6';
  ctx.fillText(`${teamPrefix}${name}`.slice(0, 20), canvas.width / 2, isPvp ? 38 : canvas.height / 2);

  if (isPvp) {
    const barW = canvas.width - 68;
    const pct = Math.max(0, Math.min(1, hp / 100));
    ctx.fillStyle = 'rgba(12, 10, 8, 0.9)';
    ctx.fillRect(34, 60, barW, 11);
    ctx.fillStyle =
      team === 'red'
        ? '#e85d4c'
        : team === 'blue'
          ? '#4da6ff'
          : pct > 0.5
            ? '#78b367'
            : pct > 0.25
              ? '#e0a446'
              : '#d96452';
    ctx.fillRect(34, 60, Math.round(barW * pct), 11);
  }
}

export function createRemotePlayerVisual(
  state: RemotePlayerState,
  isPvp: boolean
): RemotePlayerVisual {
  const group = new THREE.Group();
  group.position.set(state.x, state.y, state.z);
  group.rotation.y = state.yaw + Math.PI;

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: '#d7a47b', roughness: 0.78 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: '#456a4f', roughness: 0.76, flatShading: true });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#3b332c', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#3a2719', roughness: 0.86 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1c1814', roughness: 0.4 });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'remote_player', playerId: state.id };
  };

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.3), torsoMat);
  torso.position.y = 1.12;
  tag(torso);
  bodyPivot.add(torso);

  const cloakMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.78, 0.08),
    new THREE.MeshStandardMaterial({ color: '#c48f48', roughness: 0.82 })
  );
  cloakMesh.position.set(0, 1.06, -0.18);
  cloakMesh.visible = false;
  tag(cloakMesh);
  bodyPivot.add(cloakMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.54, 0);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
  head.position.y = 0.2;
  tag(head);
  headPivot.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.14, 0.41), hairMat);
  hair.position.set(0, 0.36, -0.01);
  tag(hair);
  headPivot.add(hair);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eyeMat);
    eye.position.set(sx * 0.09, 0.22, 0.19);
    tag(eye);
    headPivot.add(eye);
  }

  // Right arm & held weapon
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.36, 1.42, 0);
  bodyPivot.add(rightArmPivot);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.16), skinMat);
  rArm.position.y = -0.26;
  tag(rArm);
  rightArmPivot.add(rArm);

  const heldSword = new THREE.Group();
  heldSword.position.set(0, -0.52, 0.24);
  heldSword.rotation.x = Math.PI * 0.38;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.76, 0.03),
    new THREE.MeshStandardMaterial({ color: '#b4bec7', roughness: 0.28, metalness: 0.85 })
  );
  blade.position.y = 0.42;
  tag(blade);
  heldSword.add(blade);
  const hilt = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.05, 0.06),
    new THREE.MeshStandardMaterial({ color: '#c49642', roughness: 0.36, metalness: 0.75 })
  );
  hilt.position.y = 0.06;
  tag(hilt);
  heldSword.add(hilt);
  heldSword.visible = false;
  rightArmPivot.add(heldSword);

  const heldTorch = new THREE.Group();
  heldTorch.position.set(0, -0.5, 0.22);
  heldTorch.rotation.x = Math.PI * 0.32;
  const tStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 0.5, 6),
    new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.9 })
  );
  tStick.position.y = 0.22;
  heldTorch.add(tStick);
  const tFlame = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.09, 0),
    new THREE.MeshStandardMaterial({ color: '#ffb547', emissive: '#ff6e14', emissiveIntensity: 1.5 })
  );
  tFlame.position.y = 0.5;
  heldTorch.add(tFlame);
  heldTorch.visible = false;
  rightArmPivot.add(heldTorch);

  // Left arm & block shield stance
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.36, 1.42, 0);
  bodyPivot.add(leftArmPivot);
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.16), skinMat);
  lArm.position.y = -0.26;
  tag(lArm);
  leftArmPivot.add(lArm);

  const shieldMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.48, 0.06),
    new THREE.MeshStandardMaterial({ color: '#7a5430', roughness: 0.72, metalness: 0.25 })
  );
  shieldMesh.position.set(-0.08, -0.34, 0.18);
  shieldMesh.visible = false;
  tag(shieldMesh);
  leftArmPivot.add(shieldMesh);

  const legPivots: THREE.Group[] = [];
  for (const lx of [-0.14, 0.14]) {
    const lp = new THREE.Group();
    lp.position.set(lx, 0.74, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.74, 0.21), pantsMat);
    leg.position.y = -0.37;
    tag(leg);
    lp.add(leg);
    bodyPivot.add(lp);
    legPivots.push(lp);
  }

  // Nameplate Sprite
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 320;
  nameCanvas.height = 88;
  drawRemotePlayerBanner(nameCanvas, state.name, state.hp, isPvp, state.team ?? 'none');
  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  const nameMat = new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthTest: false });
  const nameSprite = new THREE.Sprite(nameMat);
  nameSprite.position.set(0, 2.28, 0);
  nameSprite.scale.set(1.85, 0.51, 1);
  group.add(nameSprite);

  const paragliderGroup = createParagliderVisual();
  paragliderGroup.position.set(0, 2.28, 0.06);
  paragliderGroup.scale.setScalar(0.86);
  paragliderGroup.visible = Boolean(state.isGliding);
  group.add(paragliderGroup);

  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.86, 0.46), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.95, 0);
  hitbox.userData = { kind: 'remote_player', playerId: state.id, isHitbox: true, sharedHitboxMat: true };
  bodyPivot.add(hitbox);

  return {
    id: state.id,
    group,
    bodyPivot,
    headPivot,
    rightArmPivot,
    leftArmPivot,
    legPivots,
    torsoMat,
    cloakMesh,
    heldSword,
    heldTorch,
    shieldMesh,
    paragliderGroup,
    nameSprite,
    nameCanvas,
    nameTex,
    lastLabelKey: `${state.name}|${Math.round(state.hp)}|${isPvp ? 1 : 0}|${state.team ?? 'none'}`,
    targetPos: new THREE.Vector3(state.x, state.y, state.z),
    targetYaw: state.yaw,
    lastSwingTick: state.swingTick,
    swingTimer: 0,
    walkPhase: 0,
    state: { ...state },
  };
}

export function updateRemotePlayerVisual(
  visual: RemotePlayerVisual,
  next: RemotePlayerState,
  isPvp: boolean,
  dt: number
): void {
  visual.state = { ...next };
  visual.targetPos.set(next.x, next.y, next.z);
  visual.targetYaw = next.yaw;

  if (next.swingTick !== visual.lastSwingTick) {
    visual.lastSwingTick = next.swingTick;
    visual.swingTimer = 0.25;
  }

  const prevX = visual.group.position.x;
  const prevZ = visual.group.position.z;
  visual.group.position.lerp(visual.targetPos, Math.min(1, dt * 14));

  // Shortest-angle yaw interpolation
  const targetRot = visual.targetYaw + Math.PI;
  let diff = targetRot - visual.group.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  visual.group.rotation.y += diff * Math.min(1, dt * 14);

  const moved = Math.hypot(visual.group.position.x - prevX, visual.group.position.z - prevZ) / Math.max(0.001, dt);
  if (next.isSailing) {
    visual.legPivots[0].rotation.x = -0.95;
    visual.legPivots[1].rotation.x = -0.95;
    visual.bodyPivot.position.y = -0.34;
  } else {
    visual.bodyPivot.position.y = 0;
    if (moved > 0.35 && !next.ridingHorseId) {
      visual.walkPhase += dt * Math.min(14, moved * 2.2);
      visual.legPivots[0].rotation.x = Math.sin(visual.walkPhase) * 0.65;
      visual.legPivots[1].rotation.x = -Math.sin(visual.walkPhase) * 0.65;
    } else {
      visual.legPivots[0].rotation.x *= 0.8;
      visual.legPivots[1].rotation.x *= 0.8;
    }
  }

  // Armor color
  const armorColors: Record<ArmorTier, string> = {
    0: '#456a4f',
    1: '#7d5232',
    2: '#8a949d',
    3: '#d6dce2',
    4: '#c79a4b',
    5: '#472c4a',
  };
  visual.torsoMat.color.set(armorColors[next.armorTier]);
  visual.cloakMesh.visible = next.armorTier === 3 || next.armorTier === 4 || next.armorTier === 5;

  // Held equipment & block/swing animation
  const held = next.heldItemId;
  visual.heldTorch.visible = held === 'torch' || held === 'resin_torch';
  visual.heldSword.visible = Boolean(held && held !== 'torch' && held !== 'resin_torch');
  visual.shieldMesh.visible = next.isBlocking;
  visual.paragliderGroup.visible = Boolean(next.isGliding);

  if (visual.swingTimer > 0) {
    visual.swingTimer = Math.max(0, visual.swingTimer - dt);
    const arc = Math.sin((1 - visual.swingTimer / 0.25) * Math.PI);
    visual.rightArmPivot.rotation.x = -arc * 1.45;
  } else if (next.isBlocking) {
    visual.rightArmPivot.rotation.x = -0.65;
    visual.leftArmPivot.rotation.x = -0.95;
  } else if (next.isSailing && (next.boatSeatIndex ?? 0) === 0) {
    visual.rightArmPivot.rotation.x = -0.78;
    visual.leftArmPivot.rotation.x = -0.78;
  } else {
    visual.rightArmPivot.rotation.x = moved > 0.35 ? -Math.sin(visual.walkPhase) * 0.45 : 0;
    visual.leftArmPivot.rotation.x = moved > 0.35 ? Math.sin(visual.walkPhase) * 0.45 : 0;
  }

  const labelKey = `${next.name}|${Math.round(next.hp)}|${isPvp ? 1 : 0}|${next.team ?? 'none'}`;
  if (labelKey !== visual.lastLabelKey) {
    visual.lastLabelKey = labelKey;
    drawRemotePlayerBanner(visual.nameCanvas, next.name, next.hp, isPvp, next.team ?? 'none');
    visual.nameTex.needsUpdate = true;
  }
}

export interface SharkVisual {
  id: string;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  tailPivot: THREE.Group;
  jawPivot: THREE.Group;
  finMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  hp: number;
  maxHp: number;
  attackCooldown: number;
  hitFlash: number;
  swimPhase: number;
  patrolAngle: number;
  patrolCenterX: number;
  patrolCenterZ: number;
  patrolRadius: number;
  knockbackVel: THREE.Vector3;
}

export function createSharkVisual(
  id: string,
  x: number,
  z: number,
  patrolCenterX: number,
  patrolCenterZ: number,
  patrolRadius: number
): SharkVisual {
  const group = new THREE.Group();
  group.position.set(x, -0.35, z);

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#4c5f6e',
    roughness: 0.48,
    metalness: 0.14,
    flatShading: true,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: '#cfd8df',
    roughness: 0.62,
    flatShading: true,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: '#11161a',
    roughness: 0.25,
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: '#f2eee4',
    roughness: 0.45,
  });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'shark', sharkId: id };
  };

  // Fuselage + pale belly
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.25, 4, 8), bodyMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.92, 1, 0.88);
  tag(torso);
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 1.32), bellyMat);
  belly.position.set(0, -0.2, 0.04);
  tag(belly);
  bodyPivot.add(belly);

  // Snout + eyes
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.64, 6), bodyMat);
  snout.rotation.x = Math.PI / 2;
  snout.scale.set(1, 1, 0.72);
  snout.position.set(0, 0.04, 0.96);
  tag(snout);
  bodyPivot.add(snout);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), eyeMat);
    eye.position.set(sx * 0.21, 0.09, 0.78);
    tag(eye);
    bodyPivot.add(eye);

    const pec = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.26), bodyMat);
    pec.position.set(sx * 0.42, -0.1, 0.25);
    pec.rotation.y = sx * -0.45;
    pec.rotation.z = sx * -0.18;
    tag(pec);
    bodyPivot.add(pec);
  }

  // Lower jaw + teeth
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.1, 0.56);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.44), bellyMat);
  jaw.position.set(0, -0.02, 0.22);
  tag(jaw);
  jawPivot.add(jaw);
  for (let i = -2; i <= 2; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 4), toothMat);
    tooth.position.set(i * 0.055, 0.04, 0.36 - Math.abs(i) * 0.03);
    tag(tooth);
    jawPivot.add(tooth);
  }
  bodyPivot.add(jawPivot);

  // Iconic dorsal fin breaking ocean waves
  const finMesh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.68, 4), bodyMat);
  finMesh.scale.set(0.32, 1, 0.95);
  finMesh.rotation.x = -0.28;
  finMesh.position.set(0, 0.5, 0.05);
  tag(finMesh);
  bodyPivot.add(finMesh);

  // Articulated caudal tail fin
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.78);
  const peduncle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 0.55, 6), bodyMat);
  peduncle.rotation.x = Math.PI / 2;
  peduncle.position.z = -0.25;
  tag(peduncle);
  tailPivot.add(peduncle);

  const upperFluke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.28), bodyMat);
  upperFluke.position.set(0, 0.24, -0.58);
  upperFluke.rotation.x = -0.42;
  tag(upperFluke);
  tailPivot.add(upperFluke);

  const lowerFluke = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.22), bodyMat);
  lowerFluke.position.set(0, -0.15, -0.52);
  lowerFluke.rotation.x = 0.48;
  tag(lowerFluke);
  tailPivot.add(lowerFluke);
  bodyPivot.add(tailPivot);

  // Tight hitbox proxy covering shark body & fin
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.66, 2.35), HITBOX_PROXY_MAT);
  hitbox.position.set(0, 0.08, 0.04);
  hitbox.userData = { kind: 'shark', sharkId: id, isHitbox: true, sharedHitboxMat: true };
  bodyPivot.add(hitbox);

  return {
    id,
    group,
    bodyPivot,
    tailPivot,
    jawPivot,
    finMesh,
    bodyMat,
    hp: 135,
    maxHp: 135,
    attackCooldown: 0.8,
    hitFlash: 0,
    swimPhase: Math.random() * Math.PI * 2,
    patrolAngle: Math.random() * Math.PI * 2,
    patrolCenterX,
    patrolCenterZ,
    patrolRadius,
    knockbackVel: new THREE.Vector3(),
  };
}

export interface BloodDecalVisual {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  inWater: boolean;
}

export function createBloodDecalVisual(
  x: number,
  y: number,
  z: number,
  inWater: boolean
): BloodDecalVisual {
  const radius = (inWater ? 0.52 : 0.34) + Math.random() * 0.24;
  const geo = new THREE.CircleGeometry(radius, 7);
  const mat = new THREE.MeshBasicMaterial({
    color: inWater ? '#9b151e' : '#730b12',
    transparent: true,
    opacity: inWater ? 0.56 : 0.78,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = Math.random() * Math.PI * 2;
  mesh.position.set(x, y + 0.03, z);
  const maxLife = inWater ? 26 : 45;
  return { mesh, life: maxLife, maxLife, inWater };
}

export function createParagliderVisual(): THREE.Group {
  const group = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({
    color: '#d96b38',
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#f2dfb8',
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.85 });
  const cordMat = new THREE.MeshStandardMaterial({ color: '#2b241d', roughness: 0.9 });

  const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.95), trimMat);
  centerPanel.position.set(0, 0.34, 0);
  group.add(centerPanel);

  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.04, 0.88), fabricMat);
    wing.position.set(sx * 1.0, 0.22, 0.02);
    wing.rotation.z = sx * -0.22;
    group.add(wing);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.72), trimMat);
    tip.position.set(sx * 1.66, 0.03, 0.06);
    tip.rotation.z = sx * -0.44;
    group.add(tip);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 5), cordMat);
    cord.position.set(sx * 0.45, -0.14, 0);
    cord.rotation.z = sx * 0.34;
    group.add(cord);
  }

  const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.75, 6), woodMat);
  spar.rotation.z = Math.PI / 2;
  spar.position.set(0, 0.25, -0.22);
  group.add(spar);

  const gripBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.74, 6), woodMat);
  gripBar.rotation.z = Math.PI / 2;
  gripBar.position.set(0, -0.54, 0);
  group.add(gripBar);

  return group;
}

export interface LivestockVisual {
  data: LivestockData;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  legPivots: THREE.Group[];
  woolGroup?: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  walkPhase: number;
  wanderAngle: number;
  wanderTimer: number;
  hitFlash: number;
}

export function createLivestockVisual(data: LivestockData, y: number): LivestockVisual {
  const group = new THREE.Group();
  group.position.set(data.x, y, data.z);
  group.rotation.y = data.rotY;

  const bodyPivot = new THREE.Group();
  if (data.isBaby) bodyPivot.scale.setScalar(0.58);
  group.add(bodyPivot);

  const legPivots: THREE.Group[] = [];
  const headPivot = new THREE.Group();
  let woolGroup: THREE.Group | undefined;

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData = { kind: 'livestock', livestockId: data.id };
  };

  let bodyMat: THREE.MeshStandardMaterial;

  if (data.species === 'cow') {
    bodyMat = new THREE.MeshStandardMaterial({ color: '#e6dfd3', roughness: 0.82, flatShading: true });
    const spotMat = new THREE.MeshStandardMaterial({ color: '#3b2c23', roughness: 0.85 });
    const muzzleMat = new THREE.MeshStandardMaterial({ color: '#dfa4a1', roughness: 0.75 });
    const hornMat = new THREE.MeshStandardMaterial({ color: '#dfd6be', roughness: 0.6 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.78, 1.46), bodyMat);
    torso.position.set(0, 0.92, 0);
    tag(torso);
    bodyPivot.add(torso);

    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.56), spotMat);
    spot1.position.set(0, 0.98, 0.22);
    tag(spot1);
    bodyPivot.add(spot1);

    const udder = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.34), muzzleMat);
    udder.position.set(0, 0.48, -0.32);
    tag(udder);
    bodyPivot.add(udder);

    headPivot.position.set(0, 1.08, 0.78);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.52), spotMat);
    head.position.set(0, 0.04, 0.24);
    tag(head);
    headPivot.add(head);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.18), muzzleMat);
    muzzle.position.set(0, -0.06, 0.52);
    tag(muzzle);
    headPivot.add(muzzle);

    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 5), hornMat);
      horn.position.set(sx * 0.24, 0.28, 0.18);
      horn.rotation.z = sx * -0.45;
      tag(horn);
      headPivot.add(horn);
    }
    bodyPivot.add(headPivot);

    const legCoords: [number, number][] = [
      [-0.28, 0.48],
      [0.28, 0.48],
      [-0.28, -0.48],
      [0.28, -0.48],
    ];
    for (const [lx, lz] of legCoords) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.58, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.18), bodyMat);
      leg.position.y = -0.29;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.4, 1.95), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.8, 0.15);
    hitbox.userData = { kind: 'livestock', livestockId: data.id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);
  } else if (data.species === 'sheep') {
    bodyMat = new THREE.MeshStandardMaterial({ color: '#d7cfc2', roughness: 0.9, flatShading: true });
    const woolMat = new THREE.MeshStandardMaterial({ color: '#f6f2e8', roughness: 0.94, flatShading: true });
    const faceMat = new THREE.MeshStandardMaterial({ color: '#332c26', roughness: 0.85 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.96), bodyMat);
    body.position.set(0, 0.66, 0);
    tag(body);
    bodyPivot.add(body);

    woolGroup = new THREE.Group();
    const fleece = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.64, 1.08), woolMat);
    fleece.position.set(0, 0.72, 0);
    tag(fleece);
    woolGroup.add(fleece);
    woolGroup.visible = data.produceTimer <= 0;
    bodyPivot.add(woolGroup);

    headPivot.position.set(0, 0.84, 0.52);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.38), faceMat);
    head.position.set(0, 0.02, 0.16);
    tag(head);
    headPivot.add(head);
    bodyPivot.add(headPivot);

    const legCoords: [number, number][] = [
      [-0.2, 0.34],
      [0.2, 0.34],
      [-0.2, -0.34],
      [0.2, -0.34],
    ];
    for (const [lx, lz] of legCoords) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.44, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.12), faceMat);
      leg.position.y = -0.22;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.1, 1.48), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.62, 0.1);
    hitbox.userData = { kind: 'livestock', livestockId: data.id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);
  } else if (data.species === 'chicken') {
    bodyMat = new THREE.MeshStandardMaterial({ color: '#f3ede2', roughness: 0.82, flatShading: true });
    const beakMat = new THREE.MeshStandardMaterial({ color: '#e8a235', roughness: 0.65 });
    const combMat = new THREE.MeshStandardMaterial({ color: '#cf382e', roughness: 0.65 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.44), bodyMat);
    body.position.set(0, 0.36, 0);
    tag(body);
    bodyPivot.add(body);

    headPivot.position.set(0, 0.48, 0.22);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.2), bodyMat);
    head.position.set(0, 0.08, 0.06);
    tag(head);
    headPivot.add(head);

    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.12), beakMat);
    beak.position.set(0, 0.06, 0.2);
    tag(beak);
    headPivot.add(beak);

    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.14), combMat);
    comb.position.set(0, 0.21, 0.06);
    tag(comb);
    headPivot.add(comb);
    bodyPivot.add(headPivot);

    for (const lx of [-0.09, 0.09]) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.22, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), beakMat);
      leg.position.y = -0.11;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.72), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.36, 0.06);
    hitbox.userData = { kind: 'livestock', livestockId: data.id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);
  } else {
    // pig
    bodyMat = new THREE.MeshStandardMaterial({ color: '#e69ea3', roughness: 0.78, flatShading: true });
    const snoutMat = new THREE.MeshStandardMaterial({ color: '#d47c83', roughness: 0.75 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 1.02), bodyMat);
    body.position.set(0, 0.56, 0);
    tag(body);
    bodyPivot.add(body);

    headPivot.position.set(0, 0.64, 0.54);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.4), bodyMat);
    head.position.set(0, 0, 0.16);
    tag(head);
    headPivot.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.12), snoutMat);
    snout.position.set(0, -0.05, 0.4);
    tag(snout);
    headPivot.add(snout);
    bodyPivot.add(headPivot);

    const legCoords: [number, number][] = [
      [-0.2, 0.34],
      [0.2, 0.34],
      [-0.2, -0.34],
      [0.2, -0.34],
    ];
    for (const [lx, lz] of legCoords) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.34, lz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), bodyMat);
      leg.position.y = -0.17;
      tag(leg);
      lp.add(leg);
      bodyPivot.add(lp);
      legPivots.push(lp);
    }

    const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.0, 1.48), HITBOX_PROXY_MAT);
    hitbox.position.set(0, 0.54, 0.12);
    hitbox.userData = { kind: 'livestock', livestockId: data.id, isHitbox: true, sharedHitboxMat: true };
    bodyPivot.add(hitbox);
  }

  return {
    data: { ...data },
    group,
    bodyPivot,
    headPivot,
    legPivots,
    woolGroup,
    bodyMat,
    walkPhase: Math.random() * Math.PI * 2,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 2 + Math.random() * 4,
    hitFlash: 0,
  };
}

export interface LocalPlayerRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  legLeftPivot: THREE.Group;
  legRightPivot: THREE.Group;
  torsoMat: THREE.MeshStandardMaterial;
  cloakMesh: THREE.Mesh;
  bandanaMat: THREE.MeshStandardMaterial;
  phase: number;
}

export function createLocalPlayerRig(): LocalPlayerRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: '#d7a47b', roughness: 0.78 });
  const torsoMat = new THREE.MeshStandardMaterial({ color: '#456a4f', roughness: 0.76, flatShading: true });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#3b332c', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#352315', roughness: 0.86 });
  const bandanaMat = new THREE.MeshStandardMaterial({ color: '#d99a44', roughness: 0.65 });

  const tag = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
  };

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.3), torsoMat);
  torso.position.y = 1.08;
  tag(torso);
  bodyPivot.add(torso);

  const cloakMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.76, 0.08),
    new THREE.MeshStandardMaterial({ color: '#c48f48', roughness: 0.82 })
  );
  cloakMesh.position.set(0, 1.04, 0.18);
  cloakMesh.visible = false;
  tag(cloakMesh);
  bodyPivot.add(cloakMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.48, 0);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
  head.position.y = 0.2;
  tag(head);
  headPivot.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.13, 0.39), hairMat);
  hair.position.set(0, 0.35, 0.01);
  tag(hair);
  headPivot.add(hair);

  const bandana = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.38), bandanaMat);
  bandana.position.set(0, 0.29, 0);
  tag(bandana);
  headPivot.add(bandana);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.35, 1.38, 0);
  bodyPivot.add(rightArmPivot);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 0.15), skinMat);
  rArm.position.y = -0.25;
  tag(rArm);
  rightArmPivot.add(rArm);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.35, 1.38, 0);
  bodyPivot.add(leftArmPivot);
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.58, 0.15), skinMat);
  lArm.position.y = -0.25;
  tag(lArm);
  leftArmPivot.add(lArm);

  const legLeftPivot = new THREE.Group();
  legLeftPivot.position.set(-0.14, 0.72, 0);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.2), pantsMat);
  legL.position.y = -0.34;
  tag(legL);
  legLeftPivot.add(legL);
  bodyPivot.add(legLeftPivot);

  const legRightPivot = new THREE.Group();
  legRightPivot.position.set(0.14, 0.72, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.2), pantsMat);
  legR.position.y = -0.34;
  tag(legR);
  legRightPivot.add(legR);
  bodyPivot.add(legRightPivot);

  // Seated by default on boat benches (facing -Z forward)
  legLeftPivot.rotation.x = 1.05;
  legRightPivot.rotation.x = 1.05;
  bodyPivot.position.y = -0.38;

  group.visible = false;
  return {
    group,
    bodyPivot,
    headPivot,
    rightArmPivot,
    leftArmPivot,
    legLeftPivot,
    legRightPivot,
    torsoMat,
    cloakMesh,
    bandanaMat,
    phase: 0,
  };
}

export function updateLocalPlayerRig(
  rig: LocalPlayerRig,
  opts: {
    armorTier: ArmorTier;
    team: PvpTeam;
    isSteering: boolean;
    speed: number;
    rudderSteer: number;
    dt: number;
  }
): void {
  const armorColors: Record<ArmorTier, string> = {
    0: '#456a4f',
    1: '#7d5232',
    2: '#8a949d',
    3: '#d6dce2',
    4: '#c79a4b',
    5: '#472c4a',
  };
  rig.torsoMat.color.set(armorColors[opts.armorTier]);
  rig.cloakMesh.visible = opts.armorTier >= 3;
  rig.bandanaMat.color.set(
    opts.team === 'red' ? '#e85d4c' : opts.team === 'blue' ? '#4da6ff' : '#d99a44'
  );

  rig.phase += opts.dt * (2.5 + Math.min(8, Math.abs(opts.speed) * 0.65));
  if (opts.isSteering) {
    rig.rightArmPivot.rotation.x = 0.85 + Math.sin(rig.phase) * 0.08 * Math.min(1, Math.abs(opts.speed));
    rig.leftArmPivot.rotation.x = 0.85 - Math.sin(rig.phase) * 0.08 * Math.min(1, Math.abs(opts.speed));
    rig.bodyPivot.rotation.z = -opts.rudderSteer * 0.08;
    rig.headPivot.rotation.y = opts.rudderSteer * 0.22;
  } else {
    rig.rightArmPivot.rotation.x = 0.35 + Math.sin(rig.phase * 0.6) * 0.05;
    rig.leftArmPivot.rotation.x = 0.35 - Math.sin(rig.phase * 0.6) * 0.05;
    rig.bodyPivot.rotation.z = 0;
    rig.headPivot.rotation.y = 0;
  }
}

export interface PingBeaconVisual {
  group: THREE.Group;
  diamond: THREE.Mesh;
  beam: THREE.Mesh;
  ring: THREE.Mesh;
}

export function createPingBeaconVisual(team: PvpTeam, senderName: string, label: string): PingBeaconVisual {
  const group = new THREE.Group();
  const hex = team === 'red' ? '#ff6252' : team === 'blue' ? '#5cb3ff' : '#f5c451';
  const beamMat = new THREE.MeshBasicMaterial({
    color: hex,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 26, 8, 1, true), beamMat);
  beam.position.y = 13;
  group.add(beam);

  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshBasicMaterial({ color: hex })
  );
  diamond.position.y = 2.6;
  group.add(diamond);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.92, 20),
    new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;
  group.add(ring);

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(18, 14, 11, 0.84)';
    ctx.strokeStyle = hex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(10, 8, 300, 60, 10);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#F5F0E6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${senderName}: ${label}`.slice(0, 26), 160, 38);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  );
  sprite.position.set(0, 3.6, 0);
  sprite.scale.set(2.4, 0.58, 1);
  group.add(sprite);

  return { group, diamond, beam, ring };
}

export function disposePropGroup(group: THREE.Group, skipSharedMaterials = false): void {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
      if (!skipSharedMaterials && !m.userData?.sharedHitboxMat) {
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
        else m.material?.dispose();
      }
    } else if ((obj as THREE.Sprite).isSprite) {
      const sp = obj as THREE.Sprite;
      sp.material.map?.dispose();
      sp.material.dispose();
    }
  });
}
