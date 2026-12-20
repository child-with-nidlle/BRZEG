import * as THREE from 'three';
import type {
  BuildMaterial,
  BuildPieceData,
  BuildPieceType,
  DoorState,
  PieceVariant,
} from './types';
import { MATERIAL_MAX_HP } from './recipes';
import type { ProceduralTextures } from './textures';

export const CELL_W = 4.0;
export const CELL_H = 3.2;
export const WALL_THICK = 0.24;
export const SLAB_THICK = 0.22;

export function isWallLike(type: BuildPieceType): boolean {
  return type === 'wall' || type === 'window_wall' || type === 'door_wall';
}

export function isEdgePiece(type: BuildPieceType): boolean {
  return (
    isWallLike(type) ||
    type === 'fence' ||
    type === 'grate' ||
    type === 'half_wall' ||
    type === 'arch' ||
    type === 'gable' ||
    type === 'gate' ||
    type === 'palisade' ||
    type === 'ladder'
  );
}

export function hasPieceVariants(type: BuildPieceType): boolean {
  return (
    type === 'fence' ||
    type === 'grate' ||
    type === 'half_wall' ||
    type === 'arch' ||
    type === 'pillar' ||
    type === 'gable' ||
    type === 'gate' ||
    type === 'dock' ||
    type === 'balcony' ||
    type === 'palisade' ||
    type === 'ladder' ||
    type === 'stairs'
  );
}

export const PIECE_LABELS: Record<BuildPieceType, string> = {
  wall: 'Ściana',
  window_wall: 'Ściana z oknem',
  door_wall: 'Ściana z drzwiami',
  fence: 'Płot',
  grate: 'Krata',
  half_wall: 'Murek',
  arch: 'Łuk',
  pillar: 'Filar',
  gable: 'Szczyt dachu',
  gate: 'Brama',
  dock: 'Pomost',
  trapdoor: 'Właz',
  floor: 'Podłoga',
  ramp: 'Rampa',
  stairs: 'Schody',
  roof: 'Dach',
  balcony: 'Balkon',
  palisade: 'Palisada',
  ladder: 'Drabina',
};

export const FENCE_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Sztachety',
  1: 'Poręcz',
  2: 'Palisada',
};

export const GRATE_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Kratka',
  1: 'Pręty pionowe',
  2: 'Krata skośna',
};

export const HALF_WALL_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Gładki murek',
  1: 'Blanki zamkowe',
  2: 'Parapet z półką',
};

export const ARCH_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Łuk klasyczny',
  1: 'Łuk gotycki',
  2: 'Brama z belką',
};

export const PILLAR_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Filar środkowy',
  1: 'Altana (4 słupy)',
  2: 'Podpora bliźniacza',
};

export const GABLE_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Szczyt trójkątny',
  1: 'Skos lewy',
  2: 'Skos prawy',
};

export const GATE_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Brama palisadowa',
  1: 'Brama kratowa',
  2: 'Brama warowna',
};

export const DOCK_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Pomost otwarty',
  1: 'Z pachołkami',
  2: 'Z zadaszeniem',
};

export const BALCONY_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Balkon prosty',
  1: 'Taras narożny',
  2: 'Taras pełny',
};

export const PALISADE_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Palisada wysoka',
  1: 'Zapory z kolcami',
  2: 'Palisada z pomostem',
};

export const LADDER_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Drabina prosta',
  1: 'Drabina szeroka',
  2: 'Drabina z podestem',
};

export const STAIRS_VARIANT_LABELS: Record<PieceVariant, string> = {
  0: 'Schody z poręczą',
  1: 'Schody otwarte',
  2: 'Schody szerokie z balustradą',
};

export function getPieceVariantLabels(type: BuildPieceType): Record<PieceVariant, string> | null {
  if (type === 'fence') return FENCE_VARIANT_LABELS;
  if (type === 'grate') return GRATE_VARIANT_LABELS;
  if (type === 'half_wall') return HALF_WALL_VARIANT_LABELS;
  if (type === 'arch') return ARCH_VARIANT_LABELS;
  if (type === 'pillar') return PILLAR_VARIANT_LABELS;
  if (type === 'gable') return GABLE_VARIANT_LABELS;
  if (type === 'gate') return GATE_VARIANT_LABELS;
  if (type === 'dock') return DOCK_VARIANT_LABELS;
  if (type === 'balcony') return BALCONY_VARIANT_LABELS;
  if (type === 'palisade') return PALISADE_VARIANT_LABELS;
  if (type === 'ladder') return LADDER_VARIANT_LABELS;
  if (type === 'stairs') return STAIRS_VARIANT_LABELS;
  return null;
}

export function getPieceVariantLabel(type: BuildPieceType, variant: PieceVariant = 0): string {
  const labels = getPieceVariantLabels(type);
  return labels ? labels[variant] : '';
}

export interface BuildPieceMaterials {
  wood: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  trimWood: THREE.MeshStandardMaterial;
  doorWood: THREE.MeshStandardMaterial;
  glassPane: THREE.MeshStandardMaterial;
  windowHitMat: THREE.MeshBasicMaterial;
  goldLock: THREE.MeshStandardMaterial;
  handleMetal: THREE.MeshStandardMaterial;
  ghostValid: THREE.MeshStandardMaterial;
  ghostInvalid: THREE.MeshStandardMaterial;
  blueprint: THREE.MeshStandardMaterial;
  editIdle: THREE.MeshBasicMaterial;
  editSelected: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createBuildMaterials(textures: ProceduralTextures): BuildPieceMaterials {
  const wood = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    roughness: 0.78,
    metalness: 0.04,
  });
  const stone = new THREE.MeshStandardMaterial({
    map: textures.stoneBrick,
    roughness: 0.88,
    metalness: 0.05,
  });
  const metal = new THREE.MeshStandardMaterial({
    map: textures.metalSheet,
    roughness: 0.34,
    metalness: 0.78,
  });
  const trimWood = new THREE.MeshStandardMaterial({
    color: '#6b4729',
    roughness: 0.82,
    metalness: 0.05,
  });
  const doorWood = new THREE.MeshStandardMaterial({
    map: textures.doorWood,
    roughness: 0.72,
    metalness: 0.06,
  });
  const glassPane = new THREE.MeshStandardMaterial({
    color: '#c2e6f2',
    emissive: '#4d8ca3',
    emissiveIntensity: 0.08,
    roughness: 0.08,
    metalness: 0.22,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const windowHitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const goldLock = new THREE.MeshStandardMaterial({
    color: '#ecc044',
    roughness: 0.2,
    metalness: 0.92,
  });
  const handleMetal = new THREE.MeshStandardMaterial({
    color: '#3a3c3f',
    roughness: 0.35,
    metalness: 0.8,
  });
  const ghostValid = new THREE.MeshStandardMaterial({
    color: '#4ea8de',
    emissive: '#1e6091',
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    roughness: 0.3,
  });
  const ghostInvalid = new THREE.MeshStandardMaterial({
    color: '#e05a47',
    emissive: '#8f2419',
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    roughness: 0.3,
  });
  const blueprint = new THREE.MeshStandardMaterial({
    color: '#46c8ff',
    emissive: '#0c5b82',
    emissiveIntensity: 0.58,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    roughness: 0.25,
    wireframe: false,
  });
  const editIdle = new THREE.MeshBasicMaterial({
    color: '#3b9ed8',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const editSelected = new THREE.MeshBasicMaterial({
    color: '#e8a838',
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  return {
    wood,
    stone,
    metal,
    trimWood,
    doorWood,
    glassPane,
    windowHitMat,
    goldLock,
    handleMetal,
    ghostValid,
    ghostInvalid,
    blueprint,
    editIdle,
    editSelected,
    dispose: () => {
      wood.dispose();
      stone.dispose();
      metal.dispose();
      trimWood.dispose();
      doorWood.dispose();
      glassPane.dispose();
      windowHitMat.dispose();
      goldLock.dispose();
      handleMetal.dispose();
      ghostValid.dispose();
      ghostInvalid.dispose();
      blueprint.dispose();
      editIdle.dispose();
      editSelected.dispose();
    },
  };
}

export function defaultEditMask(type: BuildPieceType): boolean[] {
  if (type === 'roof' || type === 'pillar') return new Array(4).fill(false);
  if (
    type === 'fence' ||
    type === 'half_wall' ||
    type === 'arch' ||
    type === 'gable' ||
    type === 'balcony' ||
    type === 'palisade' ||
    type === 'ladder'
  ) {
    return new Array(3).fill(false);
  }
  if (type === 'gate' || type === 'dock' || type === 'trapdoor') {
    return new Array(3).fill(false);
  }
  const mask = new Array(9).fill(false);
  if (type === 'window_wall') {
    mask[4] = true; // crisp center window opening
  } else if (type === 'door_wall') {
    mask[4] = true; // center mid
    mask[7] = true; // center bottom -> spawns interactive hinged door
  }
  return mask;
}

export function getEdgeOccupancyKey(
  gx: number,
  gy: number,
  gz: number,
  rotation: number
): string {
  const norm = normalizeGridSlot(gx, gy, gz, 'wall', rotation);
  return `${norm.gx}:${norm.gy}:${norm.gz}:${norm.rotation}`;
}

export function normalizeGridSlot(
  gx: number,
  gy: number,
  gz: number,
  type: BuildPieceType,
  rotation: number
): { gx: number; gy: number; gz: number; rotation: number; key: string } {
  const r = ((rotation % 4) + 4) % 4;
  if (isEdgePiece(type)) {
    const prefix = isWallLike(type) ? 'wall' : type;
    if (r === 1) {
      return { gx: gx + 1, gy, gz, rotation: 3, key: `${prefix}:${gx + 1}:${gy}:${gz}:3` };
    }
    if (r === 2) {
      return { gx, gy, gz: gz + 1, rotation: 0, key: `${prefix}:${gx}:${gy}:${gz + 1}:0` };
    }
    return { gx, gy, gz, rotation: r, key: `${prefix}:${gx}:${gy}:${gz}:${r}` };
  }
  return { gx, gy, gz, rotation: r, key: `${type}:${gx}:${gy}:${gz}` };
}

/**
 * Detects if a 3x3 wall edit mask defines a classic door opening:
 * bottom (row 2) + middle (row 1) cut in a single column, with solid header (row 0) above.
 */
export function detectDoorColumn(mask: boolean[]): number {
  const isColCut = (c: number) => mask[3 + c] && mask[6 + c] && !mask[c];
  const cutCols: number[] = [];
  for (let c = 0; c < 3; c++) {
    if (isColCut(c)) cutCols.push(c);
  }
  if (cutCols.length !== 1) return -1;
  const col = cutCols[0];
  const solidBottomCount = [0, 1, 2].filter((c) => !mask[6 + c]).length;
  if (solidBottomCount === 0) return -1;
  return col;
}

/**
 * Returns tile indices (0..8) in a wall that qualify as glazeable window openings.
 */
export function getWindowTileIndices(mask: boolean[]): number[] {
  const doorCol = detectDoorColumn(mask);
  const out: number[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      if (!mask[idx]) continue;
      if (doorCol === col && (row === 1 || row === 2)) continue;
      // Middle or top row cut tiles, or bottom tile if framed above, can hold glass
      if (row === 1 || (row === 0 && !mask[3 + col])) {
        out.push(idx);
      }
    }
  }
  return out;
}

export function createEmptyDoorState(): DoorState {
  return {
    hasDoor: false,
    doorCol: -1,
    isOpen: false,
    openProgress: 0,
    lockId: null,
    keyColor: null,
    keyColorName: null,
    keyInserted: false,
    ownerId: null,
  };
}

export function createBuildPieceData(
  gx: number,
  gy: number,
  gz: number,
  type: BuildPieceType,
  rotation: number,
  material: BuildMaterial,
  baseYOffset = 0,
  variant: PieceVariant = 0
): BuildPieceData {
  const norm = normalizeGridSlot(gx, gy, gz, type, rotation);
  const maxHp = MATERIAL_MAX_HP[material];
  return {
    id: norm.key,
    gx: norm.gx,
    gy: norm.gy,
    gz: norm.gz,
    type,
    rotation: norm.rotation,
    material,
    variant,
    hp: maxHp,
    maxHp,
    editMask: defaultEditMask(type),
    glassWindows: [],
    baseYOffset,
    door: createEmptyDoorState(),
  };
}

export interface BuildPieceVisual {
  data: BuildPieceData;
  group: THREE.Group;
  doorPivot: THREE.Group | null;
  secondaryDoorPivot?: THREE.Group | null;
  editOverlay: THREE.Group | null;
}

export function getPieceBaseY(data: Pick<BuildPieceData, 'gy' | 'baseYOffset'>): number {
  return data.gy * CELL_H + (data.baseYOffset ?? 0);
}

export function getPieceWorldOrigin(
  data: Pick<BuildPieceData, 'gx' | 'gy' | 'gz' | 'type' | 'rotation' | 'baseYOffset'>
): {
  x: number;
  y: number;
  z: number;
  rotY: number;
} {
  const baseX = data.gx * CELL_W;
  const baseY = getPieceBaseY(data);
  const baseZ = data.gz * CELL_W;

  if (isEdgePiece(data.type)) {
    if (data.rotation === 0) {
      return { x: baseX + CELL_W / 2, y: baseY, z: baseZ, rotY: 0 };
    }
    return { x: baseX, y: baseY, z: baseZ + CELL_W / 2, rotY: Math.PI / 2 };
  }

  return {
    x: baseX + CELL_W / 2,
    y: baseY,
    z: baseZ + CELL_W / 2,
    rotY: (data.rotation * Math.PI) / 2,
  };
}

function disposeGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (m.userData?.disposeMaterial && m.material) {
          (m.material as THREE.Material).dispose();
        }
      }
    });
  }
}

function buildRoofGeometry(mask: boolean[]): THREE.BufferGeometry {
  const hw = CELL_W / 2;
  const raisedCount = mask.filter(Boolean).length;
  const h0 = mask[0] ? CELL_H * 0.72 : 0;
  const h1 = mask[1] ? CELL_H * 0.72 : 0;
  const h2 = mask[2] ? CELL_H * 0.72 : 0;
  const h3 = mask[3] ? CELL_H * 0.72 : 0;

  const centerY =
    raisedCount === 0
      ? CELL_H * 0.62
      : raisedCount === 4
      ? CELL_H * 0.72
      : (h0 + h1 + h2 + h3) / 4 + (raisedCount === 1 ? 0.25 : 0);

  const p0 = [-hw, h0, -hw];
  const p1 = [hw, h1, -hw];
  const p2 = [-hw, h2, hw];
  const p3 = [hw, h3, hw];
  const pc = [0, centerY, 0];

  const t = SLAB_THICK * 0.8;
  const verts: number[] = [];
  const uvs: number[] = [];

  const pushTri = (a: number[], b: number[], c: number[]) => {
    verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(
      (a[0] + hw) / CELL_W,
      (a[2] + hw) / CELL_W,
      (b[0] + hw) / CELL_W,
      (b[2] + hw) / CELL_W,
      (c[0] + hw) / CELL_W,
      (c[2] + hw) / CELL_W
    );
  };

  pushTri(p0, pc, p1);
  pushTri(p1, pc, p3);
  pushTri(p3, pc, p2);
  pushTri(p2, pc, p0);

  const b0 = [p0[0], p0[1] - t, p0[2]];
  const b1 = [p1[0], p1[1] - t, p1[2]];
  const b2 = [p2[0], p2[1] - t, p2[2]];
  const b3 = [p3[0], p3[1] - t, p3[2]];
  const bc = [pc[0], pc[1] - t, pc[2]];
  pushTri(b1, bc, b0);
  pushTri(b3, bc, b1);
  pushTri(b2, bc, b3);
  pushTri(b0, bc, b2);

  const rim = (ta: number[], tb: number[], ba: number[], bb: number[]) => {
    pushTri(ta, tb, bb);
    pushTri(ta, bb, ba);
  };
  rim(p0, p1, b0, b1);
  rim(p1, p3, b1, b3);
  rim(p3, p2, b3, b2);
  rim(p2, p0, b2, b0);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function buildGablePrismGeometry(variant: PieceVariant): THREE.BufferGeometry {
  const hw = CELL_W / 2;
  const ht = WALL_THICK / 2;
  const peakH = variant === 0 ? CELL_H * 0.72 : CELL_H;

  let a: [number, number];
  let b: [number, number];
  let c: [number, number];
  if (variant === 1) {
    // Skos lewy: slopes up from left (-hw, 0) to right-top (+hw, CELL_H)
    a = [-hw, 0];
    b = [hw, 0];
    c = [hw, peakH];
  } else if (variant === 2) {
    // Skos prawy: high on left (-hw, CELL_H), slopes down to right (+hw, 0)
    a = [-hw, 0];
    b = [hw, 0];
    c = [-hw, peakH];
  } else {
    // Symmetric roof gable triangle
    a = [-hw, 0];
    b = [hw, 0];
    c = [0, peakH];
  }

  const verts: number[] = [];
  const uvs: number[] = [];

  const pushTri = (p1: [number, number, number], p2: [number, number, number], p3: [number, number, number]) => {
    verts.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]);
    uvs.push(
      (p1[0] + hw) / CELL_W,
      p1[1] / CELL_H,
      (p2[0] + hw) / CELL_W,
      p2[1] / CELL_H,
      (p3[0] + hw) / CELL_W,
      p3[1] / CELL_H
    );
  };

  const pushQuad = (
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    p4: [number, number, number]
  ) => {
    pushTri(p1, p2, p3);
    pushTri(p1, p3, p4);
  };

  // Front (+Z) and Back (-Z) triangles
  pushTri([a[0], a[1], ht], [b[0], b[1], ht], [c[0], c[1], ht]);
  pushTri([b[0], b[1], -ht], [a[0], a[1], -ht], [c[0], c[1], -ht]);

  // Perimeter bevel/edges
  pushQuad([a[0], a[1], -ht], [b[0], b[1], -ht], [b[0], b[1], ht], [a[0], a[1], ht]);
  pushQuad([b[0], b[1], -ht], [c[0], c[1], -ht], [c[0], c[1], ht], [b[0], b[1], ht]);
  pushQuad([c[0], c[1], -ht], [a[0], a[1], -ht], [a[0], a[1], ht], [c[0], c[1], ht]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

export function rebuildPieceVisual(
  visual: BuildPieceVisual,
  mats: BuildPieceMaterials,
  isGhost = false,
  ghostValid = true,
  getGroundY?: (x: number, z: number) => number
): void {
  const { data, group } = visual;
  disposeGroupChildren(group);
  visual.doorPivot = null;
  visual.secondaryDoorPivot = null;
  visual.editOverlay = null;
  if (!data.glassWindows) data.glassWindows = [];

  const origin = getPieceWorldOrigin(data);
  group.position.set(origin.x, origin.y, origin.z);
  group.rotation.set(0, origin.rotY, 0);

  const isBp = !isGhost && Boolean(data.isBlueprint);
  const mainMat = isGhost
    ? ghostValid
      ? mats.ghostValid
      : mats.ghostInvalid
    : isBp
    ? mats.blueprint
    : mats[data.material];

  const tagMesh = (mesh: THREE.Mesh, kind: 'build' | 'door' | 'window_slot' = 'build', extra?: Record<string, unknown>) => {
    mesh.castShadow = !isGhost && !isBp && kind !== 'window_slot';
    mesh.receiveShadow = !isGhost && !isBp && kind !== 'window_slot';
    if (!isGhost) {
      mesh.userData = {
        ...mesh.userData,
        kind,
        buildId: data.id,
        ...(extra ?? {}),
      };
    }
  };

  if (isWallLike(data.type)) {
    const tileW = CELL_W / 3;
    const tileH = CELL_H / 3;
    const doorCol = isGhost ? detectDoorColumn(data.editMask) : detectDoorColumn(data.editMask);

    if (!isGhost) {
      if (doorCol !== -1) {
        data.door.hasDoor = true;
        data.door.doorCol = doorCol;
      } else {
        data.door.hasDoor = false;
        data.door.doorCol = -1;
        data.door.isOpen = false;
        data.door.openProgress = 0;
      }
      // Prune glass from tiles that are no longer open window slots
      const validWin = new Set(getWindowTileIndices(data.editMask));
      data.glassWindows = data.glassWindows.filter((idx) => validWin.has(idx));
    }

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        if (data.editMask[idx]) continue;

        const geo = new THREE.BoxGeometry(tileW + 0.01, tileH + 0.01, WALL_THICK);
        const mesh = new THREE.Mesh(geo, mainMat);
        const lx = (col - 1) * tileW;
        const ly = (2 - row) * tileH + tileH / 2;
        mesh.position.set(lx, ly, 0);
        tagMesh(mesh);
        group.add(mesh);
      }
    }

    // Subtle foundation skirt into sloped terrain beneath solid bottom tiles
    if (!isGhost && getGroundY) {
      const alongX = data.rotation === 0;
      for (let col = 0; col < 3; col++) {
        if (data.editMask[6 + col]) continue;
        const lx = (col - 1) * tileW;
        const wx = alongX ? origin.x + lx : origin.x;
        const wz = alongX ? origin.z : origin.z - lx;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.08 && gap < 2.8) {
          const skirtH = gap + 0.35;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(tileW + 0.01, skirtH, WALL_THICK * 0.92),
            mats.trimWood
          );
          skirt.position.set(lx, -skirtH / 2, 0);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    }

    // Window frames, interactive raycast slots, and installed glass panes!
    const winIndices = getWindowTileIndices(data.editMask);
    for (const idx of winIndices) {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const lx = (col - 1) * tileW;
      const ly = (2 - row) * tileH + tileH / 2;
      const hasGlass = !isGhost && data.glassWindows.includes(idx);

      if (!isGhost) {
        // Wooden frame perimeter around window cutout
        const sill = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.06, 0.09, WALL_THICK + 0.07),
          mats.trimWood
        );
        sill.position.set(lx, ly - tileH / 2 + 0.03, 0);
        tagMesh(sill);
        group.add(sill);

        const head = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.04, 0.07, WALL_THICK + 0.05),
          mats.trimWood
        );
        head.position.set(lx, ly + tileH / 2 - 0.03, 0);
        tagMesh(head);
        group.add(head);

        for (const side of [-1, 1]) {
          const jamb = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, tileH, WALL_THICK + 0.05),
            mats.trimWood
          );
          jamb.position.set(lx + side * (tileW / 2 - 0.03), ly, 0);
          tagMesh(jamb);
          group.add(jamb);
        }

        if (hasGlass) {
          const pane = new THREE.Mesh(
            new THREE.PlaneGeometry(tileW - 0.08, tileH - 0.08),
            mats.glassPane
          );
          pane.position.set(lx, ly, 0);
          pane.renderOrder = 8;
          tagMesh(pane, 'window_slot', { tileIndex: idx, hasGlass: true });
          group.add(pane);

          // Delicate cross mullions for cozy cabin feel
          const mullV = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, tileH - 0.08, 0.05),
            mats.trimWood
          );
          mullV.position.set(lx, ly, 0);
          tagMesh(mullV, 'window_slot', { tileIndex: idx, hasGlass: true });
          group.add(mullV);

          const mullH = new THREE.Mesh(
            new THREE.BoxGeometry(tileW - 0.08, 0.035, 0.05),
            mats.trimWood
          );
          mullH.position.set(lx, ly, 0);
          tagMesh(mullH, 'window_slot', { tileIndex: idx, hasGlass: true });
          group.add(mullH);
        } else {
          // Invisible raycast plane so aiming directly into empty window hole detects it for installing glass
          const hitPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(tileW - 0.08, tileH - 0.08),
            mats.windowHitMat
          );
          hitPlane.position.set(lx, ly, 0);
          tagMesh(hitPlane, 'window_slot', { tileIndex: idx, hasGlass: false });
          group.add(hitPlane);
        }
      }
    }

    // Build interactive hinged door inside doorway
    if (doorCol !== -1) {
      const doorW = tileW - 0.12;
      const doorH = tileH * 2 - 0.06;
      const centerX = (doorCol - 1) * tileW;

      if (isGhost) {
        const ghostDoor = new THREE.Mesh(
          new THREE.BoxGeometry(doorW, doorH, 0.1),
          mainMat
        );
        ghostDoor.position.set(centerX, doorH / 2 + 0.02, 0);
        group.add(ghostDoor);
      } else {
        const topFrame = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.04, 0.12, WALL_THICK + 0.06),
          mats.trimWood
        );
        topFrame.position.set(centerX, tileH * 2 - 0.02, 0);
        tagMesh(topFrame);
        group.add(topFrame);

        for (const side of [-1, 1]) {
          const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, tileH * 2, WALL_THICK + 0.06),
            mats.trimWood
          );
          post.position.set(centerX + side * (tileW / 2 - 0.03), tileH, 0);
          tagMesh(post);
          group.add(post);
        }

        const pivot = new THREE.Group();
        pivot.position.set(centerX - doorW / 2, 0, 0);
        pivot.rotation.y = data.door.openProgress * (Math.PI * 0.56);

        const leaf = new THREE.Mesh(
          new THREE.BoxGeometry(doorW, doorH, 0.12),
          mats.doorWood
        );
        leaf.position.set(doorW / 2, doorH / 2 + 0.02, 0);
        tagMesh(leaf, 'door');
        pivot.add(leaf);

        for (const zSide of [-1, 1]) {
          const handle = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.06, 0.08),
            mats.handleMetal
          );
          handle.position.set(doorW - 0.22, doorH * 0.48, zSide * 0.085);
          tagMesh(handle, 'door');
          pivot.add(handle);
        }

        if (data.door.lockId !== null) {
          for (const zSide of [-1, 1]) {
            const lockBody = new THREE.Mesh(
              new THREE.BoxGeometry(0.2, 0.22, 0.07),
              mats.goldLock
            );
            lockBody.position.set(doorW - 0.22, doorH * 0.37, zSide * 0.085);
            tagMesh(lockBody, 'door');
            pivot.add(lockBody);

            const shackle = new THREE.Mesh(
              new THREE.TorusGeometry(0.065, 0.018, 6, 12, Math.PI),
              mats.goldLock
            );
            shackle.position.set(doorW - 0.22, doorH * 0.37 + 0.11, zSide * 0.085);
            tagMesh(shackle, 'door');
            pivot.add(shackle);

            if (data.door.keyColor) {
              const dotMat = new THREE.MeshBasicMaterial({ color: data.door.keyColor });
              const dot = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), dotMat);
              dot.userData.disposeMaterial = true;
              dot.position.set(doorW - 0.22, doorH * 0.37, zSide * 0.123);
              if (zSide < 0) dot.rotation.y = Math.PI;
              tagMesh(dot, 'door');
              pivot.add(dot);
            }

            if (data.door.keyInserted) {
              const shaft = new THREE.Mesh(
                new THREE.BoxGeometry(0.03, 0.03, 0.14),
                mats.goldLock
              );
              shaft.position.set(doorW - 0.22, doorH * 0.37 - 0.04, zSide * 0.16);
              tagMesh(shaft, 'door');
              pivot.add(shaft);

              const bow = new THREE.Mesh(
                new THREE.TorusGeometry(0.045, 0.014, 6, 10),
                mats.goldLock
              );
              bow.rotation.y = Math.PI / 2;
              bow.position.set(doorW - 0.22, doorH * 0.37 - 0.04, zSide * 0.24);
              tagMesh(bow, 'door');
              pivot.add(bow);
            }
          }
        }

        group.add(pivot);
        visual.doorPivot = pivot;
      }
    }
  } else if (data.type === 'fence') {
    const tileW = CELL_W / 3;
    const variant: PieceVariant = data.variant ?? 0;
    const fenceH = variant === 2 ? 1.56 : variant === 1 ? 1.08 : 1.26;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;

    // 4 Fence posts along the edge
    for (let c = 0; c <= 3; c++) {
      const leftSolid = c > 0 && !data.editMask[c - 1];
      const rightSolid = c < 3 && !data.editMask[c];
      if (!leftSolid && !rightSolid) continue;

      const px = -CELL_W / 2 + c * tileW;
      const postW = data.material === 'stone' ? 0.28 : variant === 1 ? 0.2 : 0.17;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(postW, fenceH + 0.08, postW),
        mainMat
      );
      post.position.set(px, (fenceH + 0.08) / 2, 0);
      tagMesh(post);
      group.add(post);

      const cap = new THREE.Mesh(
        variant === 2
          ? new THREE.ConeGeometry(postW * 0.72, 0.22, 4)
          : new THREE.BoxGeometry(postW + 0.06, 0.08, postW + 0.06),
        capMat
      );
      if (variant === 2) cap.rotation.y = Math.PI / 4;
      cap.position.set(px, fenceH + (variant === 2 ? 0.18 : 0.1), 0);
      tagMesh(cap);
      group.add(cap);
    }

    for (let col = 0; col < 3; col++) {
      if (data.editMask[col]) continue;
      const lx = (col - 1) * tileW;

      if (variant === 2) {
        // Palisada: dense pointed defensive stakes
        const stakes = 5;
        for (let s = 0; s < stakes; s++) {
          const sx = lx + ((s + 0.5) / stakes - 0.5) * (tileW - 0.06);
          const stake = new THREE.Mesh(
            new THREE.CylinderGeometry(0.085, 0.105, fenceH - 0.1, 6),
            mainMat
          );
          stake.position.set(sx, (fenceH - 0.1) / 2, 0);
          tagMesh(stake);
          group.add(stake);

          const tip = new THREE.Mesh(
            new THREE.ConeGeometry(0.09, 0.24, 6),
            capMat
          );
          tip.position.set(sx, fenceH + 0.02, 0);
          tagMesh(tip);
          group.add(tip);
        }
        const crossBrace = new THREE.Mesh(
          new THREE.BoxGeometry(tileW, 0.11, 0.18),
          capMat
        );
        crossBrace.position.set(lx, 0.65, 0);
        tagMesh(crossBrace);
        group.add(crossBrace);
      } else if (variant === 1) {
        // Poręcz / barierka: clean horizontal double rails + slim center baluster
        for (const ry of [0.5, 0.96]) {
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(tileW, 0.11, 0.12),
            mainMat
          );
          rail.position.set(lx, ry, 0);
          tagMesh(rail);
          group.add(rail);
        }
        const centerBaluster = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.96, 0.11),
          capMat
        );
        centerBaluster.position.set(lx, 0.48, 0);
        tagMesh(centerBaluster);
        group.add(centerBaluster);
      } else if (data.material === 'stone') {
        // Płot kamienny (Sztachety/Murek)
        const wallSeg = new THREE.Mesh(
          new THREE.BoxGeometry(tileW, 1.02, 0.24),
          mainMat
        );
        wallSeg.position.set(lx, 0.51, 0);
        tagMesh(wallSeg);
        group.add(wallSeg);

        const coping = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.04, 0.1, 0.3),
          capMat
        );
        coping.position.set(lx, 1.07, 0);
        tagMesh(coping);
        group.add(coping);
      } else {
        // Classic Sztachety
        for (const ry of [0.42, 0.96]) {
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(tileW, 0.09, 0.09),
            mainMat
          );
          rail.position.set(lx, ry, 0);
          tagMesh(rail);
          group.add(rail);
        }
        const pickets = 3;
        for (let p = 0; p < pickets; p++) {
          const px = lx + ((p + 0.5) / pickets - 0.5) * (tileW - 0.16);
          const picket = new THREE.Mesh(
            new THREE.BoxGeometry(data.material === 'metal' ? 0.06 : 0.11, 1.08, 0.06),
            mainMat
          );
          picket.position.set(px, 0.62, 0);
          tagMesh(picket);
          group.add(picket);
        }
      }

      if (!isGhost) {
        // Invisible thin hitbox for clean raycast targeting between pickets
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(tileW, fenceH, 0.22),
          mats.windowHitMat
        );
        hitBox.position.set(lx, fenceH / 2, 0);
        tagMesh(hitBox, 'build');
        group.add(hitBox);
      }

      if (!isGhost && getGroundY) {
        const alongX = data.rotation === 0;
        const wx = alongX ? origin.x + lx : origin.x;
        const wz = alongX ? origin.z : origin.z - lx;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.08 && gap < 2.8) {
          const skirtH = gap + 0.35;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(tileW + 0.01, skirtH, 0.2),
            capMat
          );
          skirt.position.set(lx, -skirtH / 2, 0);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    }
  } else if (data.type === 'grate') {
    const tileW = CELL_W / 3;
    const tileH = CELL_H / 3;
    const variant: PieceVariant = data.variant ?? 0;
    const frameMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;

    // Side anchor uprights
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, CELL_H, 0.16),
        frameMat
      );
      post.position.set(side * (CELL_W / 2 - 0.05), CELL_H / 2, 0);
      tagMesh(post);
      group.add(post);
    }

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        if (data.editMask[idx]) continue;

        const lx = (col - 1) * tileW;
        const ly = (2 - row) * tileH + tileH / 2;

        if (variant === 1) {
          // Pręty pionowe (jail/castle vertical bars with top/bottom collars)
          for (const yOff of [-tileH / 2 + 0.045, tileH / 2 - 0.045]) {
            const collar = new THREE.Mesh(
              new THREE.BoxGeometry(tileW, 0.09, 0.1),
              frameMat
            );
            collar.position.set(lx, ly + yOff, 0);
            tagMesh(collar);
            group.add(collar);
          }
          const barCount = 5;
          for (let b = 0; b < barCount; b++) {
            const bx = lx + ((b + 0.5) / barCount - 0.5) * tileW;
            const vBar = new THREE.Mesh(
              new THREE.CylinderGeometry(
                data.material === 'stone' ? 0.055 : 0.036,
                data.material === 'stone' ? 0.055 : 0.036,
                tileH,
                6
              ),
              mainMat
            );
            vBar.position.set(bx, ly, 0);
            tagMesh(vBar);
            group.add(vBar);
          }
        } else if (variant === 2) {
          // Krata skośna (diamond / diagonal lattice X-bars inside tile frame)
          for (const yOff of [-tileH / 2 + 0.04, tileH / 2 - 0.04]) {
            const hFrame = new THREE.Mesh(
              new THREE.BoxGeometry(tileW, 0.075, 0.09),
              frameMat
            );
            hFrame.position.set(lx, ly + yOff, 0);
            tagMesh(hFrame);
            group.add(hFrame);
          }
          const diagLen = Math.hypot(tileW, tileH) * 0.94;
          const diagAngle = Math.atan2(tileH, tileW);
          for (const dir of [-1, 1]) {
            const dBar = new THREE.Mesh(
              new THREE.BoxGeometry(diagLen, 0.075, 0.065),
              mainMat
            );
            dBar.position.set(lx, ly, 0);
            dBar.rotation.z = dir * diagAngle;
            tagMesh(dBar);
            group.add(dBar);
          }
          const hub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.09), frameMat);
          hub.position.set(lx, ly, 0);
          hub.rotation.z = Math.PI / 4;
          tagMesh(hub);
          group.add(hub);
        } else {
          // Kratka (classic orthogonal grid)
          for (const yOff of [-tileH / 2 + 0.04, 0, tileH / 2 - 0.04]) {
            const hBar = new THREE.Mesh(
              new THREE.BoxGeometry(tileW, yOff === 0 ? 0.055 : 0.08, 0.08),
              mainMat
            );
            hBar.position.set(lx, ly + yOff, 0);
            tagMesh(hBar);
            group.add(hBar);
          }
          for (let b = 0; b < 4; b++) {
            const bx = lx + ((b + 0.5) / 4 - 0.5) * tileW;
            const vBar = new THREE.Mesh(
              new THREE.BoxGeometry(data.material === 'stone' ? 0.11 : 0.065, tileH, 0.075),
              mainMat
            );
            vBar.position.set(bx, ly, 0);
            tagMesh(vBar);
            group.add(vBar);
          }
        }

        if (!isGhost) {
          // Invisible raycast pane so aiming anywhere on the grate hits cleanly
          const hitPane = new THREE.Mesh(
            new THREE.BoxGeometry(tileW, tileH, 0.16),
            mats.windowHitMat
          );
          hitPane.position.set(lx, ly, 0);
          tagMesh(hitPane, 'build');
          group.add(hitPane);
        }
      }
    }
  } else if (data.type === 'half_wall') {
    const tileW = CELL_W / 3;
    const variant: PieceVariant = data.variant ?? 0;
    const wallH = CELL_H * 0.5;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;

    for (let col = 0; col < 3; col++) {
      if (data.editMask[col]) continue;
      const lx = (col - 1) * tileW;
      const baseWall = new THREE.Mesh(
        new THREE.BoxGeometry(tileW + 0.01, wallH, WALL_THICK),
        mainMat
      );
      baseWall.position.set(lx, wallH / 2, 0);
      tagMesh(baseWall);
      group.add(baseWall);

      if (variant === 1) {
        // Blanki zamkowe: 2 crenellations per segment
        for (const mx of [-tileW * 0.24, tileW * 0.24]) {
          const merlon = new THREE.Mesh(
            new THREE.BoxGeometry(tileW * 0.34, 0.34, WALL_THICK + 0.04),
            mainMat
          );
          merlon.position.set(lx + mx, wallH + 0.17, 0);
          tagMesh(merlon);
          group.add(merlon);

          const mCap = new THREE.Mesh(
            new THREE.BoxGeometry(tileW * 0.38, 0.06, WALL_THICK + 0.08),
            capMat
          );
          mCap.position.set(lx + mx, wallH + 0.35, 0);
          tagMesh(mCap);
          group.add(mCap);
        }
      } else if (variant === 2) {
        // Parapet z półką: wide ledge + decorative posts
        const ledge = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.03, 0.11, WALL_THICK + 0.22),
          capMat
        );
        ledge.position.set(lx, wallH + 0.05, 0);
        tagMesh(ledge);
        group.add(ledge);

        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.02, 0.08, 0.09),
          capMat
        );
        rail.position.set(lx, wallH + 0.38, 0);
        tagMesh(rail);
        group.add(rail);

        for (const px of [-tileW * 0.36, tileW * 0.36]) {
          const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.32, 0.11),
            mainMat
          );
          post.position.set(lx + px, wallH + 0.22, 0);
          tagMesh(post);
          group.add(post);
        }
      } else {
        // Gładki murek z nakryciem
        const coping = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.04, 0.1, WALL_THICK + 0.08),
          capMat
        );
        coping.position.set(lx, wallH + 0.05, 0);
        tagMesh(coping);
        group.add(coping);
      }

      if (!isGhost && getGroundY) {
        const alongX = data.rotation === 0;
        const wx = alongX ? origin.x + lx : origin.x;
        const wz = alongX ? origin.z : origin.z - lx;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.08 && gap < 2.8) {
          const skirtH = gap + 0.35;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(tileW + 0.01, skirtH, WALL_THICK * 0.92),
            capMat
          );
          skirt.position.set(lx, -skirtH / 2, 0);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    }
  } else if (data.type === 'arch') {
    const variant: PieceVariant = data.variant ?? 0;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;
    const pillarW = 0.68;
    const pillarH = CELL_H - 0.56;
    const pillarOffset = CELL_W / 2 - pillarW / 2;

    // Left & Right structural arch piers
    for (const side of [-1, 1]) {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(pillarW, pillarH, WALL_THICK + 0.04),
        mainMat
      );
      pier.position.set(side * pillarOffset, pillarH / 2, 0);
      tagMesh(pier);
      group.add(pier);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(pillarW + 0.1, 0.18, WALL_THICK + 0.12),
        capMat
      );
      plinth.position.set(side * pillarOffset, 0.09, 0);
      tagMesh(plinth);
      group.add(plinth);

      const impost = new THREE.Mesh(
        new THREE.BoxGeometry(pillarW + 0.1, 0.12, WALL_THICK + 0.1),
        capMat
      );
      impost.position.set(side * pillarOffset, pillarH - 0.06, 0);
      tagMesh(impost);
      group.add(impost);

      if (!isGhost && getGroundY) {
        const alongX = data.rotation === 0;
        const lx = side * pillarOffset;
        const wx = alongX ? origin.x + lx : origin.x;
        const wz = alongX ? origin.z : origin.z - lx;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.08 && gap < 2.8) {
          const skirtH = gap + 0.35;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(pillarW, skirtH, WALL_THICK * 0.92),
            capMat
          );
          skirt.position.set(lx, -skirtH / 2, 0);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    }

    // Overhead lintel header across top
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_W + 0.02, 0.58, WALL_THICK + 0.02),
      mainMat
    );
    header.position.set(0, CELL_H - 0.29, 0);
    tagMesh(header);
    group.add(header);

    if (variant === 1) {
      // Łuk gotycki: sharp diagonal spandrel braces + pointed keystone
      for (const side of [-1, 1]) {
        const brace = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.22, WALL_THICK),
          capMat
        );
        brace.position.set(side * 0.96, CELL_H - 0.72, 0);
        brace.rotation.z = side * 0.58;
        tagMesh(brace);
        group.add(brace);
      }
      const keystone = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.34, 4),
        capMat
      );
      keystone.position.set(0, CELL_H - 0.52, 0);
      keystone.rotation.z = Math.PI;
      keystone.rotation.y = Math.PI / 4;
      tagMesh(keystone);
      group.add(keystone);
    } else if (variant === 2) {
      // Brama z belką: heavy horizontal crossbeam + twin corner struts
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(CELL_W - pillarW * 1.4, 0.22, WALL_THICK + 0.1),
        capMat
      );
      beam.position.set(0, CELL_H - 0.62, 0);
      tagMesh(beam);
      group.add(beam);

      for (const side of [-1, 1]) {
        const strut = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.16, WALL_THICK * 0.9),
          capMat
        );
        strut.position.set(side * 1.02, CELL_H - 0.88, 0);
        strut.rotation.z = side * 0.72;
        tagMesh(strut);
        group.add(strut);
      }
    } else {
      // Łuk klasyczny: stepped rounded voussoir spandrels + keystone
      for (const side of [-1, 1]) {
        const step1 = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.38, WALL_THICK),
          mainMat
        );
        step1.position.set(side * 1.06, CELL_H - 0.75, 0);
        tagMesh(step1);
        group.add(step1);

        const step2 = new THREE.Mesh(
          new THREE.BoxGeometry(0.44, 0.2, WALL_THICK),
          mainMat
        );
        step2.position.set(side * 0.62, CELL_H - 0.66, 0);
        tagMesh(step2);
        group.add(step2);
      }
      const keystone = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.3, WALL_THICK + 0.08),
        capMat
      );
      keystone.position.set(0, CELL_H - 0.62, 0);
      tagMesh(keystone);
      group.add(keystone);
    }

    // EditMask[0..2] optionally fills Left / Center / Right with iron/timber gate bars
    const tileW = CELL_W / 3;
    for (let col = 0; col < 3; col++) {
      if (!data.editMask[col]) continue;
      const lx = (col - 1) * tileW;
      const barSpan = col === 1 ? tileW + 0.1 : 0.62;
      for (let b = 0; b < 3; b++) {
        const bx = lx + ((b + 0.5) / 3 - 0.5) * barSpan;
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, CELL_H - 0.65, 6),
          capMat
        );
        bar.position.set(bx, (CELL_H - 0.65) / 2, 0);
        tagMesh(bar);
        group.add(bar);
      }
      const cross = new THREE.Mesh(
        new THREE.BoxGeometry(barSpan, 0.1, 0.1),
        capMat
      );
      cross.position.set(lx, 1.15, 0);
      tagMesh(cross);
      group.add(cross);
    }
  } else if (data.type === 'gable') {
    const variant: PieceVariant = data.variant ?? 0;
    const geo = buildGablePrismGeometry(variant);
    const mesh = new THREE.Mesh(geo, mainMat);
    tagMesh(mesh);
    group.add(mesh);

    if (!isGhost) {
      const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;
      const baseBeam = new THREE.Mesh(
        new THREE.BoxGeometry(CELL_W + 0.02, 0.1, WALL_THICK + 0.05),
        capMat
      );
      baseBeam.position.set(0, 0.05, 0);
      tagMesh(baseBeam);
      group.add(baseBeam);

      if (data.editMask[1]) {
        // Decorative attic shutter/vent trim inside gable when toggled in edit mode
        const shutter = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.58, WALL_THICK + 0.08),
          capMat
        );
        shutter.position.set(variant === 1 ? 0.85 : variant === 2 ? -0.85 : 0, 0.72, 0);
        tagMesh(shutter);
        group.add(shutter);
      }
    }
  } else if (data.type === 'pillar') {
    const variant: PieceVariant = data.variant ?? 0;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;

    const addColumn = (lx: number, lz: number, thick = 0.36) => {
      const shaft = new THREE.Mesh(
        new THREE.BoxGeometry(thick, CELL_H, thick),
        mainMat
      );
      shaft.position.set(lx, CELL_H / 2, lz);
      tagMesh(shaft);
      group.add(shaft);

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(thick + 0.14, 0.22, thick + 0.14),
        capMat
      );
      base.position.set(lx, 0.11, lz);
      tagMesh(base);
      group.add(base);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(thick + 0.16, 0.18, thick + 0.16),
        capMat
      );
      cap.position.set(lx, CELL_H - 0.09, lz);
      tagMesh(cap);
      group.add(cap);

      if (!isGhost && getGroundY) {
        const cos = Math.cos(origin.rotY);
        const sin = Math.sin(origin.rotY);
        const wx = origin.x + lx * cos + lz * sin;
        const wz = origin.z - lx * sin + lz * cos;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.1 && gap < 3.2) {
          const skirtH = gap + 0.4;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(thick + 0.06, skirtH, thick + 0.06),
            capMat
          );
          skirt.position.set(lx, -skirtH / 2, lz);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    };

    if (variant === 1) {
      // Altana: 4 corner columns + overhead perimeter beams
      const off = CELL_W / 2 - 0.24;
      const corners: [number, number][] = [
        [-off, -off],
        [off, -off],
        [-off, off],
        [off, off],
      ];
      let anyPlaced = false;
      for (let i = 0; i < 4; i++) {
        if (data.editMask[i]) continue;
        anyPlaced = true;
        addColumn(corners[i][0], corners[i][1], 0.28);
      }
      if (!anyPlaced) addColumn(corners[0][0], corners[0][1], 0.28);

      // Perimeter ceiling eaves beams
      for (const zSide of [-off, off]) {
        const beamX = new THREE.Mesh(
          new THREE.BoxGeometry(CELL_W - 0.2, 0.2, 0.22),
          capMat
        );
        beamX.position.set(0, CELL_H - 0.1, zSide);
        tagMesh(beamX);
        group.add(beamX);
      }
      for (const xSide of [-off, off]) {
        const beamZ = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.2, CELL_W - 0.2),
          capMat
        );
        beamZ.position.set(xSide, CELL_H - 0.1, 0);
        tagMesh(beamZ);
        group.add(beamZ);
      }
    } else if (variant === 2) {
      // Podpora bliźniacza: 2 stout side columns + heavy overhead crossbeam
      const offX = CELL_W / 2 - 0.34;
      if (!data.editMask[0]) addColumn(-offX, 0, 0.34);
      if (!data.editMask[1]) addColumn(offX, 0, 0.34);
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(CELL_W - 0.24, 0.26, 0.34),
        capMat
      );
      lintel.position.set(0, CELL_H - 0.13, 0);
      tagMesh(lintel);
      group.add(lintel);
    } else {
      // Filar środkowy: stout load-bearing column + 4 diagonal knee braces
      addColumn(0, 0, 0.44);
      for (const dir of [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, Math.PI / 2],
        [0, -1, Math.PI / 2],
      ]) {
        const brace = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.14, 0.16),
          capMat
        );
        brace.position.set(dir[0] * 0.42, CELL_H - 0.42, dir[1] * 0.42);
        if (dir[0] !== 0) brace.rotation.z = dir[0] * 0.72;
        if (dir[1] !== 0) brace.rotation.x = -dir[1] * 0.72;
        tagMesh(brace);
        group.add(brace);
      }
    }
  } else if (data.type === 'gate') {
    const variant: PieceVariant = data.variant ?? 0;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;
    const postW = 0.34;
    const postH = CELL_H;
    const postOffset = CELL_W / 2 - postW / 2;
    const innerHalf = CELL_W / 2 - postW;
    const gateH = CELL_H - 0.5;

    if (!isGhost) {
      data.door.hasDoor = true;
      data.door.doorCol = 1;
    }

    // Left & Right sturdy gate posts
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(postW, postH, WALL_THICK + 0.08),
        mainMat
      );
      post.position.set(side * postOffset, postH / 2, 0);
      tagMesh(post);
      group.add(post);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(postW + 0.1, 0.16, WALL_THICK + 0.16),
        capMat
      );
      cap.position.set(side * postOffset, postH + 0.04, 0);
      tagMesh(cap);
      group.add(cap);

      if (!isGhost && getGroundY) {
        const alongX = data.rotation === 0;
        const lx = side * postOffset;
        const wx = alongX ? origin.x + lx : origin.x;
        const wz = alongX ? origin.z : origin.z - lx;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.08 && gap < 3.0) {
          const skirtH = gap + 0.35;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(postW, skirtH, WALL_THICK),
            capMat
          );
          skirt.position.set(lx, -skirtH / 2, 0);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    }

    // Top lintel header high enough for mounted horses & riders (clearance ~2.7m)
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_W + 0.04, 0.44, WALL_THICK + 0.06),
      capMat
    );
    header.position.set(0, CELL_H - 0.22, 0);
    tagMesh(header);
    group.add(header);

    const buildGateLeaf = (pivot: THREE.Group, dirSign: number) => {
      const leafW = innerHalf - 0.03;
      const leafMat = variant === 1 ? capMat : mats.doorWood;

      if (variant === 1) {
        // Brama kratowa: wrought-iron / timber bars
        for (const barY of [0.22, gateH - 0.22]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.12, 0.12), capMat);
          rail.position.set(dirSign * (leafW / 2), barY, 0);
          tagMesh(rail, isGhost ? 'build' : 'door');
          pivot.add(rail);
        }
        for (let b = 0; b < 5; b++) {
          const bx = dirSign * ((b + 0.5) / 5) * leafW;
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, gateH - 0.16, 6), mainMat);
          bar.position.set(bx, gateH / 2, 0);
          tagMesh(bar, isGhost ? 'build' : 'door');
          pivot.add(bar);
        }
      } else {
        // Brama palisadowa (0) or Brama warowna (2)
        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(leafW, gateH - 0.18, variant === 2 ? 0.16 : 0.12),
          leafMat
        );
        plank.position.set(dirSign * (leafW / 2), (gateH - 0.18) / 2 + 0.04, 0);
        tagMesh(plank, isGhost ? 'build' : 'door');
        pivot.add(plank);

        const strapCount = variant === 2 ? 3 : 2;
        for (let s = 0; s < strapCount; s++) {
          const sy = 0.42 + s * 0.88;
          const strap = new THREE.Mesh(
            new THREE.BoxGeometry(leafW * 0.94, 0.11, 0.2),
            mats.handleMetal
          );
          strap.position.set(dirSign * (leafW / 2), sy, 0);
          tagMesh(strap, isGhost ? 'build' : 'door');
          pivot.add(strap);
        }

        if (variant === 0) {
          for (let k = 0; k < 4; k++) {
            const sx = dirSign * ((k + 0.5) / 4) * leafW;
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 4), mainMat);
            spike.position.set(sx, gateH - 0.06, 0);
            tagMesh(spike, isGhost ? 'build' : 'door');
            pivot.add(spike);
          }
        }
      }
    };

    if (isGhost) {
      const dummyL = new THREE.Group();
      dummyL.position.set(-innerHalf, 0, 0);
      buildGateLeaf(dummyL, 1);
      group.add(dummyL);

      const dummyR = new THREE.Group();
      dummyR.position.set(innerHalf, 0, 0);
      buildGateLeaf(dummyR, -1);
      group.add(dummyR);
    } else {
      const openAngle = data.door.openProgress * (Math.PI * 0.52);

      const leftPivot = new THREE.Group();
      leftPivot.position.set(-innerHalf, 0, 0);
      leftPivot.rotation.y = openAngle;
      buildGateLeaf(leftPivot, 1);

      // Center padlock on left gate leaf when locked
      if (data.door.lockId !== null) {
        for (const zSide of [-1, 1]) {
          const lockBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.26, 0.08),
            mats.goldLock
          );
          lockBody.position.set(innerHalf - 0.18, gateH * 0.45, zSide * 0.11);
          tagMesh(lockBody, 'door');
          leftPivot.add(lockBody);

          if (data.door.keyColor) {
            const dotMat = new THREE.MeshBasicMaterial({ color: data.door.keyColor });
            const dot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), dotMat);
            dot.userData.disposeMaterial = true;
            dot.position.set(innerHalf - 0.18, gateH * 0.45, zSide * 0.155);
            if (zSide < 0) dot.rotation.y = Math.PI;
            tagMesh(dot, 'door');
            leftPivot.add(dot);
          }
        }
      }

      group.add(leftPivot);
      visual.doorPivot = leftPivot;

      const rightPivot = new THREE.Group();
      rightPivot.position.set(innerHalf, 0, 0);
      rightPivot.rotation.y = -openAngle;
      buildGateLeaf(rightPivot, -1);
      group.add(rightPivot);
      visual.secondaryDoorPivot = rightPivot;
    }
  } else if (data.type === 'dock') {
    const variant: PieceVariant = data.variant ?? 0;
    const trimMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;

    // Pier timber planks with hairline gaps + support joists
    const plankCount = 8;
    const plankW = CELL_W / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const px = -CELL_W / 2 + (i + 0.5) * plankW;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(plankW - 0.05, SLAB_THICK * 0.72, CELL_W),
        mainMat
      );
      plank.position.set(px, SLAB_THICK * 0.64, 0);
      tagMesh(plank);
      group.add(plank);
    }
    for (const jz of [-CELL_W * 0.36, 0, CELL_W * 0.36]) {
      const joist = new THREE.Mesh(
        new THREE.BoxGeometry(CELL_W, SLAB_THICK * 0.55, 0.22),
        trimMat
      );
      joist.position.set(0, SLAB_THICK * 0.25, jz);
      tagMesh(joist);
      group.add(joist);
    }

    // 4 Deep submerged pilings anchoring dock to seabed
    const cornerOff = CELL_W / 2 - 0.26;
    const pilingH = Math.max(2.2, origin.y + 5.8);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.17, pilingH, 7),
          trimMat
        );
        post.position.set(sx * cornerOff, -pilingH / 2 + 0.1, sz * cornerOff);
        tagMesh(post);
        group.add(post);

        if (variant === 1) {
          // Mooring bollards extending slightly above dock edge
          const bollard = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.16, 0.56, 8),
            trimMat
          );
          bollard.position.set(sx * cornerOff, SLAB_THICK + 0.28, sz * cornerOff);
          tagMesh(bollard);
          group.add(bollard);

          const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.14, 0.08, 8),
            mats.handleMetal
          );
          cap.position.set(sx * cornerOff, SLAB_THICK + 0.58, sz * cornerOff);
          tagMesh(cap);
          group.add(cap);
        } else if (variant === 2) {
          // Canopy pavilion posts
          const cPost = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, CELL_H, 0.22),
            trimMat
          );
          cPost.position.set(sx * cornerOff, SLAB_THICK + CELL_H / 2, sz * cornerOff);
          tagMesh(cPost);
          group.add(cPost);
        }
      }
    }

    if (variant === 2) {
      const canopy = new THREE.Mesh(buildRoofGeometry([false, false, false, false]), mainMat);
      canopy.position.y = SLAB_THICK + CELL_H * 0.78;
      canopy.scale.set(1.04, 0.55, 1.04);
      tagMesh(canopy);
      group.add(canopy);
    }
  } else if (data.type === 'trapdoor') {
    const hatchHalf = 0.86;
    const frameRim = (CELL_W - hatchHalf * 2) / 2;

    if (!isGhost) {
      data.door.hasDoor = true;
      data.door.doorCol = 1;
    }

    // 4-part deck slab framing central 1.72x1.72 hatch opening
    const north = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_W, SLAB_THICK, frameRim),
      mainMat
    );
    north.position.set(0, SLAB_THICK / 2, -(hatchHalf + frameRim / 2));
    tagMesh(north);
    group.add(north);

    const south = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_W, SLAB_THICK, frameRim),
      mainMat
    );
    south.position.set(0, SLAB_THICK / 2, hatchHalf + frameRim / 2);
    tagMesh(south);
    group.add(south);

    const west = new THREE.Mesh(
      new THREE.BoxGeometry(frameRim, SLAB_THICK, hatchHalf * 2),
      mainMat
    );
    west.position.set(-(hatchHalf + frameRim / 2), SLAB_THICK / 2, 0);
    tagMesh(west);
    group.add(west);

    const east = new THREE.Mesh(
      new THREE.BoxGeometry(frameRim, SLAB_THICK, hatchHalf * 2),
      mainMat
    );
    east.position.set(hatchHalf + frameRim / 2, SLAB_THICK / 2, 0);
    tagMesh(east);
    group.add(east);

    // Timber hatch collar frame
    for (const sz of [-hatchHalf, hatchHalf]) {
      const rimZ = new THREE.Mesh(
        new THREE.BoxGeometry(hatchHalf * 2 + 0.18, 0.1, 0.12),
        mats.trimWood
      );
      rimZ.position.set(0, SLAB_THICK + 0.04, sz);
      tagMesh(rimZ);
      group.add(rimZ);
    }
    for (const sx of [-hatchHalf, hatchHalf]) {
      const rimX = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.1, hatchHalf * 2),
        mats.trimWood
      );
      rimX.position.set(sx, SLAB_THICK + 0.04, 0);
      tagMesh(rimX);
      group.add(rimX);
    }

    // Hinged floor hatch leaf (swings upward around -Z edge)
    const hatchPivot = new THREE.Group();
    hatchPivot.position.set(0, SLAB_THICK, -hatchHalf);
    if (!isGhost) {
      hatchPivot.rotation.x = -data.door.openProgress * (Math.PI * 0.49);
    }

    const hatchLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(hatchHalf * 1.94, 0.12, hatchHalf * 1.94),
      mats.doorWood
    );
    hatchLeaf.position.set(0, 0.04, hatchHalf);
    tagMesh(hatchLeaf, isGhost ? 'build' : 'door');
    hatchPivot.add(hatchLeaf);

    const handleRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.025, 6, 12),
      mats.handleMetal
    );
    handleRing.rotation.x = Math.PI / 2;
    handleRing.position.set(0, 0.12, hatchHalf * 1.65);
    tagMesh(handleRing, isGhost ? 'build' : 'door');
    hatchPivot.add(handleRing);

    if (!isGhost && data.door.lockId !== null) {
      const lockPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.06, 0.24),
        mats.goldLock
      );
      lockPlate.position.set(0.32, 0.12, hatchHalf * 1.55);
      tagMesh(lockPlate, 'door');
      hatchPivot.add(lockPlate);

      if (data.door.keyColor) {
        const dotMat = new THREE.MeshBasicMaterial({ color: data.door.keyColor });
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), dotMat);
        dot.userData.disposeMaterial = true;
        dot.rotation.x = -Math.PI / 2;
        dot.position.set(0.32, 0.155, hatchHalf * 1.55);
        tagMesh(dot, 'door');
        hatchPivot.add(dot);
      }
    }

    group.add(hatchPivot);
    if (!isGhost) {
      visual.doorPivot = hatchPivot;
    }
  } else if (data.type === 'floor') {
    const tileW = CELL_W / 3;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (data.editMask[row * 3 + col]) continue;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.01, SLAB_THICK, tileW + 0.01),
          mainMat
        );
        mesh.position.set((col - 1) * tileW, SLAB_THICK / 2, (row - 1) * tileW);
        tagMesh(mesh);
        group.add(mesh);
      }
    }

    // Automatic wooden/stone corner foundation stilts on sloped terrain so flat decks never float!
    if (!isGhost && getGroundY) {
      const cos = Math.cos(origin.rotY);
      const sin = Math.sin(origin.rotY);
      const corners = [
        { lx: -CELL_W / 2 + 0.2, lz: -CELL_W / 2 + 0.2, maskIdx: 0 },
        { lx: CELL_W / 2 - 0.2, lz: -CELL_W / 2 + 0.2, maskIdx: 2 },
        { lx: -CELL_W / 2 + 0.2, lz: CELL_W / 2 - 0.2, maskIdx: 6 },
        { lx: CELL_W / 2 - 0.2, lz: CELL_W / 2 - 0.2, maskIdx: 8 },
      ];
      for (const c of corners) {
        if (data.editMask[c.maskIdx]) continue;
        const wx = origin.x + c.lx * cos + c.lz * sin;
        const wz = origin.z - c.lx * sin + c.lz * cos;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.14 && gap < 3.5) {
          const postH = gap + 0.45;
          const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, postH, 0.28),
            mats.trimWood
          );
          post.position.set(c.lx, -postH / 2, c.lz);
          tagMesh(post);
          group.add(post);
        }
      }
    }
  } else if (data.type === 'ramp') {
    const slopeLen = Math.hypot(CELL_W, CELL_H);
    const slopeAngle = Math.atan2(CELL_H, CELL_W);
    const colW = CELL_W / 3;

    let keptAny = false;
    const activeCols = [0, 1, 2].map((col) => {
      const cutCount =
        (data.editMask[col] ? 1 : 0) +
        (data.editMask[3 + col] ? 1 : 0) +
        (data.editMask[6 + col] ? 1 : 0);
      const keep = cutCount < 2;
      if (keep) keptAny = true;
      return keep;
    });
    if (!keptAny) activeCols[1] = true;

    for (let col = 0; col < 3; col++) {
      if (!activeCols[col]) continue;
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(colW + 0.01, SLAB_THICK, slopeLen),
        mainMat
      );
      slab.position.set((col - 1) * colW, CELL_H / 2, 0);
      slab.rotation.x = slopeAngle;
      tagMesh(slab);
      group.add(slab);

      if (!isGhost) {
        const steps = 6;
        for (let s = 1; s < steps; s++) {
          const f = s / steps;
          const rib = new THREE.Mesh(
            new THREE.BoxGeometry(colW - 0.06, 0.07, 0.16),
            mats.trimWood
          );
          rib.position.set(
            (col - 1) * colW,
            f * CELL_H + 0.08,
            CELL_W / 2 - f * CELL_W
          );
          tagMesh(rib);
          group.add(rib);
        }
      }
    }
  } else if (data.type === 'stairs') {
    const variant: PieceVariant = data.variant ?? 0;
    const trimMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;
    const stepCount = variant === 2 ? 10 : 8;
    const stepW = variant === 2 ? CELL_W - 0.14 : CELL_W - 0.56;
    const stepD = CELL_W / stepCount;
    const isClosedRiser = variant !== 1;

    for (let i = 0; i < stepCount; i++) {
      const fTop = (i + 1) / stepCount;
      const treadY = fTop * CELL_H;
      const zCenter = CELL_W / 2 - (i + 0.5) * stepD;

      // Solid overhanging tread plank/slab
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(stepW, 0.14, stepD + 0.08),
        mainMat
      );
      tread.position.set(0, treadY - 0.05, zCenter - 0.02);
      tagMesh(tread);
      group.add(tread);

      if (isClosedRiser) {
        // Solid riser filling height underneath each step (closed staircase look)
        const riserH = treadY - 0.08;
        const riser = new THREE.Mesh(
          new THREE.BoxGeometry(stepW - 0.04, riserH, stepD * 0.96),
          variant === 2 && i % 2 === 0 ? trimMat : mainMat
        );
        riser.position.set(0, riserH * 0.5, zCenter);
        tagMesh(riser);
        group.add(riser);
      } else {
        // Open-riser architectural floating step lip
        const nosing = new THREE.Mesh(
          new THREE.BoxGeometry(stepW + 0.04, 0.06, 0.09),
          trimMat
        );
        nosing.position.set(0, treadY - 0.03, zCenter + stepD * 0.5 + 0.01);
        tagMesh(nosing);
        group.add(nosing);
      }
    }

    // Twin diagonal structural stringers (policzki schodów)
    const slopeLen = Math.hypot(CELL_W, CELL_H);
    const slopeAngle = Math.atan2(CELL_H, CELL_W);
    for (const sx of [-stepW / 2 - 0.05, stepW / 2 + 0.05]) {
      const stringer = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.34, slopeLen + 0.12),
        trimMat
      );
      stringer.position.set(sx, CELL_H / 2 - 0.06, 0);
      stringer.rotation.x = slopeAngle;
      tagMesh(stringer);
      group.add(stringer);

      // Handrails & balusters on variant 0 (classic) & variant 2 (grand wide)
      if (!isGhost && variant !== 1) {
        const railH = variant === 2 ? 1.05 : 0.92;
        const handrail = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.09, slopeLen + 0.16),
          trimMat
        );
        handrail.position.set(sx, CELL_H / 2 + railH, 0);
        handrail.rotation.x = slopeAngle;
        tagMesh(handrail);
        group.add(handrail);

        // Bottom, middle, and top vertical newel posts
        for (const pf of [0.06, 0.36, 0.66, 0.94]) {
          const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, railH + 0.08, 0.12),
            mainMat
          );
          post.position.set(sx, pf * CELL_H + railH * 0.5, CELL_W / 2 - pf * CELL_W);
          tagMesh(post);
          group.add(post);
        }
      }
    }
  } else if (data.type === 'roof') {
    const geo = buildRoofGeometry(data.editMask);
    const mesh = new THREE.Mesh(geo, mainMat);
    tagMesh(mesh);
    group.add(mesh);
  } else if (data.type === 'balcony') {
    const variant: PieceVariant = data.variant ?? 0;
    const trimMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;

    // Deck planks with subtle recessed beams beneath
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(CELL_W, SLAB_THICK, CELL_W),
      mainMat
    );
    deck.position.set(0, SLAB_THICK / 2, 0);
    tagMesh(deck);
    group.add(deck);

    for (const bx of [-CELL_W * 0.42, 0, CELL_W * 0.42]) {
      const joist = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, CELL_W + 0.04),
        trimMat
      );
      joist.position.set(bx, -0.04, 0);
      tagMesh(joist);
      group.add(joist);
    }

    const addBalustrade = (side: 'front' | 'left' | 'right') => {
      const railH = 1.02;
      const isX = side === 'front';
      const span = CELL_W - 0.12;
      const offset = CELL_W / 2 - 0.1;

      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(isX ? span : 0.12, 0.1, isX ? 0.12 : span),
        trimMat
      );
      topRail.position.set(
        side === 'left' ? -offset : side === 'right' ? offset : 0,
        SLAB_THICK + railH,
        side === 'front' ? -offset : 0
      );
      tagMesh(topRail);
      group.add(topRail);

      const midRail = new THREE.Mesh(
        new THREE.BoxGeometry(isX ? span : 0.08, 0.06, isX ? 0.08 : span),
        mainMat
      );
      midRail.position.set(
        side === 'left' ? -offset : side === 'right' ? offset : 0,
        SLAB_THICK + railH * 0.48,
        side === 'front' ? -offset : 0
      );
      tagMesh(midRail);
      group.add(midRail);

      for (let b = 0; b < 5; b++) {
        const t = (b / 4 - 0.5) * (CELL_W - 0.36);
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(b === 0 || b === 4 ? 0.14 : 0.08, railH, b === 0 || b === 4 ? 0.14 : 0.08),
          b === 0 || b === 4 ? trimMat : mainMat
        );
        post.position.set(
          side === 'front' ? t : side === 'left' ? -offset : offset,
          SLAB_THICK + railH / 2,
          side === 'front' ? -offset : t
        );
        tagMesh(post);
        group.add(post);
      }
    };

    if (!data.editMask[1]) addBalustrade('front');
    if (variant === 1 && !data.editMask[2]) addBalustrade('right');
    if (variant === 2) {
      if (!data.editMask[0]) addBalustrade('left');
      if (!data.editMask[2]) addBalustrade('right');
    }

    // Diagonal support brackets under front edge
    for (const bx of [-CELL_W * 0.36, CELL_W * 0.36]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.92), trimMat);
      bracket.position.set(bx, -0.32, -CELL_W / 2 + 0.35);
      bracket.rotation.x = 0.65;
      tagMesh(bracket);
      group.add(bracket);
    }
  } else if (data.type === 'palisade') {
    const variant: PieceVariant = data.variant ?? 0;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;
    const tileW = CELL_W / 3;
    const stakeH = variant === 1 ? 1.85 : CELL_H + 0.18;

    for (let col = 0; col < 3; col++) {
      if (data.editMask[col]) continue;
      const lx = (col - 1) * tileW;
      const stakeCount = 4;
      for (let s = 0; s < stakeCount; s++) {
        const sx = lx + ((s + 0.5) / stakeCount - 0.5) * tileW;
        const hVar = stakeH + ((s + col) % 2) * 0.14;
        const log = new THREE.Mesh(
          new THREE.CylinderGeometry(0.125, 0.145, hVar - 0.25, 7),
          mainMat
        );
        log.position.set(sx, (hVar - 0.25) / 2, 0);
        tagMesh(log);
        group.add(log);

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.34, 7), capMat);
        tip.position.set(sx, hVar - 0.08, 0);
        tagMesh(tip);
        group.add(tip);
      }

      // Crossbeam binding stakes
      for (const by of variant === 1 ? [0.55, 1.28] : [0.75, 2.25]) {
        const beam = new THREE.Mesh(
          new THREE.BoxGeometry(tileW + 0.02, 0.14, 0.34),
          capMat
        );
        beam.position.set(lx, by, 0);
        tagMesh(beam);
        group.add(beam);
      }

      // Outward defense spikes (both faces so orientation never fails to protect)
      const spikeCount = variant === 1 ? 3 : 2;
      for (let k = 0; k < spikeCount; k++) {
        const kx = lx + ((k + 0.5) / spikeCount - 0.5) * (tileW - 0.14);
        for (const zDir of [-1, 1]) {
          const pike = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.72, 5), capMat);
          pike.position.set(kx, variant === 1 ? 0.95 : 1.18, zDir * 0.32);
          pike.rotation.x = zDir * (Math.PI * 0.34);
          tagMesh(pike);
          group.add(pike);
        }
      }

      if (variant === 2) {
        // Rear defender step ledge
        const catwalk = new THREE.Mesh(
          new THREE.BoxGeometry(tileW, 0.14, 0.62),
          capMat
        );
        catwalk.position.set(lx, 1.32, 0.42);
        tagMesh(catwalk);
        group.add(catwalk);
      }

      if (!isGhost) {
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(tileW, stakeH, 0.48),
          mats.windowHitMat
        );
        hitBox.position.set(lx, stakeH / 2, 0);
        tagMesh(hitBox, 'build');
        group.add(hitBox);
      }

      if (!isGhost && getGroundY) {
        const alongX = data.rotation === 0;
        const wx = alongX ? origin.x + lx : origin.x;
        const wz = alongX ? origin.z : origin.z - lx;
        const gy = getGroundY(wx, wz);
        const gap = origin.y - gy;
        if (gap > 0.08 && gap < 2.8) {
          const skirtH = gap + 0.35;
          const skirt = new THREE.Mesh(
            new THREE.BoxGeometry(tileW + 0.01, skirtH, 0.28),
            capMat
          );
          skirt.position.set(lx, -skirtH / 2, 0);
          tagMesh(skirt);
          group.add(skirt);
        }
      }
    }
  } else if (data.type === 'ladder') {
    const variant: PieceVariant = data.variant ?? 0;
    const capMat = data.material === 'metal' ? mats.handleMetal : mats.trimWood;
    const halfSpan = variant === 1 ? 0.72 : 0.46;

    // Two vertical stiles
    for (const sx of [-halfSpan, halfSpan]) {
      const stile = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, CELL_H + 0.14, 0.13),
        capMat
      );
      stile.position.set(sx, (CELL_H + 0.14) / 2, 0);
      tagMesh(stile);
      group.add(stile);
    }

    // 8 climbing rungs
    const rungCount = 8;
    for (let r = 0; r < rungCount; r++) {
      const ry = 0.28 + r * ((CELL_H - 0.38) / (rungCount - 1));
      const rung = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, halfSpan * 2, 6),
        mainMat
      );
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, ry, 0.02);
      tagMesh(rung);
      group.add(rung);
    }

    if (variant === 2) {
      // Top step-off lip platform
      const topLip = new THREE.Mesh(
        new THREE.BoxGeometry(halfSpan * 2.2, 0.12, 0.56),
        mainMat
      );
      topLip.position.set(0, CELL_H - 0.04, 0.22);
      tagMesh(topLip);
      group.add(topLip);
    }

    if (!isGhost) {
      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(halfSpan * 2 + 0.35, CELL_H, 0.36),
        mats.windowHitMat
      );
      hitBox.position.set(0, CELL_H / 2, 0);
      tagMesh(hitBox, 'build');
      group.add(hitBox);
    }
  }
}

export function attachEditOverlay(
  visual: BuildPieceVisual,
  draftMask: boolean[],
  mats: BuildPieceMaterials
): THREE.Mesh[] {
  removeEditOverlay(visual);
  const overlay = new THREE.Group();
  const tiles: THREE.Mesh[] = [];
  const { type } = visual.data;

  if (isWallLike(type) || type === 'grate') {
    const tileW = CELL_W / 3;
    const tileH = CELL_H / 3;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(tileW * 0.86, tileH * 0.86),
          draftMask[idx] ? mats.editSelected : mats.editIdle
        );
        m.position.set((col - 1) * tileW, (2 - row) * tileH + tileH / 2, 0);
        m.userData = { kind: 'edit_tile', tileIndex: idx };
        m.renderOrder = 20;
        overlay.add(m);
        tiles.push(m);

        const border = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.PlaneGeometry(tileW * 0.88, tileH * 0.88)),
          new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 })
        );
        border.userData.disposeMaterial = true;
        border.position.copy(m.position);
        overlay.add(border);
      }
    }
  } else if (
    type === 'fence' ||
    type === 'half_wall' ||
    type === 'arch' ||
    type === 'gable' ||
    type === 'palisade' ||
    type === 'balcony' ||
    type === 'ladder'
  ) {
    const tileW = CELL_W / 3;
    const tileH =
      type === 'fence'
        ? 1.24
        : type === 'half_wall'
        ? CELL_H * 0.52
        : type === 'balcony'
        ? 1.05
        : CELL_H * 0.72;
    for (let col = 0; col < 3; col++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(tileW * 0.86, tileH * 0.86),
        draftMask[col] ? mats.editSelected : mats.editIdle
      );
      m.position.set((col - 1) * tileW, tileH / 2 + 0.05, type === 'balcony' ? -CELL_W * 0.32 : 0);
      m.userData = { kind: 'edit_tile', tileIndex: col };
      m.renderOrder = 20;
      overlay.add(m);
      tiles.push(m);

      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.PlaneGeometry(tileW * 0.88, tileH * 0.88)),
        new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 })
      );
      border.userData.disposeMaterial = true;
      border.position.copy(m.position);
      overlay.add(border);
    }
  } else if (type === 'pillar') {
    const tileW = CELL_W / 2;
    const coords = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    for (let idx = 0; idx < 4; idx++) {
      const [cx, cz] = coords[idx];
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(tileW * 0.76, tileW * 0.76),
        draftMask[idx] ? mats.editSelected : mats.editIdle
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx * (tileW / 2), 0.28, cz * (tileW / 2));
      m.userData = { kind: 'edit_tile', tileIndex: idx };
      m.renderOrder = 20;
      overlay.add(m);
      tiles.push(m);
    }
  } else if (type === 'floor') {
    const tileW = CELL_W / 3;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(tileW * 0.86, tileW * 0.86),
          draftMask[idx] ? mats.editSelected : mats.editIdle
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set((col - 1) * tileW, SLAB_THICK + 0.08, (row - 1) * tileW);
        m.userData = { kind: 'edit_tile', tileIndex: idx };
        m.renderOrder = 20;
        overlay.add(m);
        tiles.push(m);
      }
    }
  } else if (type === 'ramp') {
    const tileW = CELL_W / 3;
    const slopeLen = Math.hypot(CELL_W, CELL_H);
    const tileL = slopeLen / 3;
    const slopeAngle = Math.atan2(CELL_H, CELL_W);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const f = (row + 0.5) / 3;
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(tileW * 0.86, tileL * 0.84),
          draftMask[idx] ? mats.editSelected : mats.editIdle
        );
        m.position.set(
          (col - 1) * tileW,
          (1 - f) * CELL_H + 0.22,
          -CELL_W / 2 + f * CELL_W
        );
        m.rotation.x = -Math.PI / 2 + slopeAngle;
        m.userData = { kind: 'edit_tile', tileIndex: idx };
        m.renderOrder = 20;
        overlay.add(m);
        tiles.push(m);
      }
    }
  } else if (type === 'roof') {
    const tileW = CELL_W / 2;
    const coords = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    for (let idx = 0; idx < 4; idx++) {
      const [cx, cz] = coords[idx];
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(tileW * 0.84, tileW * 0.84),
        draftMask[idx] ? mats.editSelected : mats.editIdle
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx * (tileW / 2), CELL_H * 0.45, cz * (tileW / 2));
      m.userData = { kind: 'edit_tile', tileIndex: idx };
      m.renderOrder = 20;
      overlay.add(m);
      tiles.push(m);
    }
  }

  visual.group.add(overlay);
  visual.editOverlay = overlay;
  return tiles;
}

export function removeEditOverlay(visual: BuildPieceVisual): void {
  if (!visual.editOverlay) return;
  disposeGroupChildren(visual.editOverlay);
  visual.group.remove(visual.editOverlay);
  visual.editOverlay = null;
}

export function sampleBuildSupportHeight(
  pieces: Iterable<BuildPieceVisual>,
  x: number,
  z: number,
  footY: number
): number {
  let best = -Infinity;
  const maxStepUp = 1.25;

  for (const v of pieces) {
    const d = v.data;
    if (isEdgePiece(d.type)) continue;

    const cx = d.gx * CELL_W + CELL_W / 2;
    const cz = d.gz * CELL_W + CELL_W / 2;
    const dx = x - cx;
    const dz = z - cz;
    const hw = CELL_W / 2 + 0.15;
    if (Math.abs(dx) > hw || Math.abs(dz) > hw) continue;

    const ang = (d.rotation * Math.PI) / 2;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    const baseY = getPieceBaseY(d);

    if (d.type === 'floor' || d.type === 'dock' || d.type === 'trapdoor' || d.type === 'balcony') {
      if (d.type === 'floor') {
        const col = THREE.MathUtils.clamp(Math.floor((lx + CELL_W / 2) / (CELL_W / 3)), 0, 2);
        const row = THREE.MathUtils.clamp(Math.floor((lz + CELL_W / 2) / (CELL_W / 3)), 0, 2);
        if (d.editMask[row * 3 + col]) continue;
      } else if (d.type === 'trapdoor') {
        const insideHatch = Math.abs(lx) < 0.84 && Math.abs(lz) < 0.84;
        if (insideHatch && d.door.openProgress >= 0.45) continue;
      }
      const topY = baseY + SLAB_THICK;
      if (topY <= footY + maxStepUp && topY > best) {
        best = topY;
      }
    } else if (d.type === 'ramp') {
      const col = THREE.MathUtils.clamp(Math.floor((lx + CELL_W / 2) / (CELL_W / 3)), 0, 2);
      const cutCount =
        (d.editMask[col] ? 1 : 0) +
        (d.editMask[3 + col] ? 1 : 0) +
        (d.editMask[6 + col] ? 1 : 0);
      const anyKept = [0, 1, 2].some(
        (c) =>
          (d.editMask[c] ? 1 : 0) +
            (d.editMask[3 + c] ? 1 : 0) +
            (d.editMask[6 + c] ? 1 : 0) <
          2
      );
      if (cutCount >= 2 && (anyKept || col !== 1)) continue;

      const f = THREE.MathUtils.clamp((CELL_W / 2 - lz) / CELL_W, 0, 1);
      const topY = baseY + f * CELL_H + SLAB_THICK * 0.5;
      if (topY <= footY + maxStepUp + 0.35 && topY > best) {
        best = topY;
      }
    } else if (d.type === 'stairs') {
      const f = THREE.MathUtils.clamp((CELL_W / 2 - lz) / CELL_W, 0, 1);
      const stepCount = (d.variant ?? 0) === 2 ? 10 : 8;
      // Smooth hybrid climb between exact step height and linear ramp so feet glide smoothly
      const stepIdx = Math.min(stepCount - 1, Math.floor(f * stepCount));
      const stepY = ((stepIdx + 1) / stepCount) * CELL_H;
      const smoothY = f * CELL_H + 0.08;
      const topY = baseY + THREE.MathUtils.lerp(stepY, smoothY, 0.62);
      if (topY <= footY + maxStepUp + 0.45 && topY > best) {
        best = topY;
      }
    } else if (d.type === 'roof') {
      const raised = d.editMask.filter(Boolean).length;
      const u = THREE.MathUtils.clamp((lx + CELL_W / 2) / CELL_W, 0, 1);
      const w = THREE.MathUtils.clamp((lz + CELL_W / 2) / CELL_W, 0, 1);
      let topY = baseY;
      if (raised === 0) {
        const edgeDist = Math.min(u, 1 - u, w, 1 - w) * 2;
        topY = baseY + edgeDist * CELL_H * 0.62;
      } else {
        const h0 = d.editMask[0] ? CELL_H * 0.72 : 0;
        const h1 = d.editMask[1] ? CELL_H * 0.72 : 0;
        const h2 = d.editMask[2] ? CELL_H * 0.72 : 0;
        const h3 = d.editMask[3] ? CELL_H * 0.72 : 0;
        topY =
          baseY +
          h0 * (1 - u) * (1 - w) +
          h1 * u * (1 - w) +
          h2 * (1 - u) * w +
          h3 * u * w;
      }
      if (topY <= footY + maxStepUp && topY > best) {
        best = topY;
      }
    }
  }

  return best;
}

export function resolveWallCollisions(
  pieces: Iterable<BuildPieceVisual>,
  pos: THREE.Vector3,
  radius: number,
  playerHeight: number
): void {
  const halfT = WALL_THICK / 2 + radius + 0.05;
  const tileW = CELL_W / 3;
  const tileH = CELL_H / 3;

  for (let pass = 0; pass < 3; pass++) {
    for (const v of pieces) {
      const d = v.data;
      if (d.isBlueprint) continue;

      if (d.type === 'pillar') {
        const baseY = getPieceBaseY(d);
        if (pos.y + playerHeight < baseY + 0.1 || pos.y > baseY + CELL_H - 0.1) continue;
        const cx = d.gx * CELL_W + CELL_W / 2;
        const cz = d.gz * CELL_W + CELL_W / 2;
        const variant = d.variant ?? 0;
        const postPositions: [number, number, number][] = [];
        if (variant === 1) {
          const off = CELL_W / 2 - 0.24;
          const corners: [number, number][] = [
            [-off, -off],
            [off, -off],
            [-off, off],
            [off, off],
          ];
          for (let i = 0; i < 4; i++) {
            if (!d.editMask[i]) postPositions.push([corners[i][0], corners[i][1], 0.19]);
          }
        } else if (variant === 2) {
          const ang = (d.rotation * Math.PI) / 2;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const offX = CELL_W / 2 - 0.34;
          if (!d.editMask[0]) postPositions.push([-offX * cos, offX * sin, 0.21]);
          if (!d.editMask[1]) postPositions.push([offX * cos, -offX * sin, 0.21]);
        } else {
          postPositions.push([0, 0, 0.26]);
        }
        for (const [px, pz, pRad] of postPositions) {
          const dx = pos.x - (cx + px);
          const dz = pos.z - (cz + pz);
          const minD = pRad + radius;
          const distSq = dx * dx + dz * dz;
          if (distSq < minD * minD && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = (minD - dist) / dist;
            pos.x += dx * push;
            pos.z += dz * push;
          }
        }
        continue;
      }

      if (d.type === 'dock' && (d.variant ?? 0) === 2) {
        const baseY = getPieceBaseY(d);
        if (pos.y + playerHeight < baseY + 0.15 || pos.y > baseY + CELL_H) continue;
        const cx = d.gx * CELL_W + CELL_W / 2;
        const cz = d.gz * CELL_W + CELL_W / 2;
        const off = CELL_W / 2 - 0.26;
        for (const [px, pz] of [
          [-off, -off],
          [off, -off],
          [-off, off],
          [off, off],
        ]) {
          const dx = pos.x - (cx + px);
          const dz = pos.z - (cz + pz);
          const minD = 0.14 + radius;
          const distSq = dx * dx + dz * dz;
          if (distSq < minD * minD && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = (minD - dist) / dist;
            pos.x += dx * push;
            pos.z += dz * push;
          }
        }
        continue;
      }

      if (d.type === 'balcony') {
        const baseY = getPieceBaseY(d);
        if (pos.y + playerHeight < baseY + SLAB_THICK || pos.y > baseY + SLAB_THICK + 1.05) continue;
        const cx = d.gx * CELL_W + CELL_W / 2;
        const cz = d.gz * CELL_W + CELL_W / 2;
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const hw = CELL_W / 2 + radius + 0.1;
        if (Math.abs(dx) > hw || Math.abs(dz) > hw) continue;
        const ang = (d.rotation * Math.PI) / 2;
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        const railPos = CELL_W / 2 - 0.1;
        const rHalf = 0.08 + radius;
        const variant = d.variant ?? 0;

        let pushLx = 0;
        let pushLz = 0;
        if (!d.editMask[1] && Math.abs(lx) <= CELL_W / 2 + radius * 0.3 && Math.abs(lz + railPos) < rHalf) {
          pushLz = (lz + railPos >= 0 ? 1 : -1) * (rHalf - Math.abs(lz + railPos));
        }
        if (variant === 2 && !d.editMask[0] && Math.abs(lz) <= CELL_W / 2 + radius * 0.3 && Math.abs(lx + railPos) < rHalf) {
          pushLx = (lx + railPos >= 0 ? 1 : -1) * (rHalf - Math.abs(lx + railPos));
        }
        if ((variant === 1 || variant === 2) && !d.editMask[2] && Math.abs(lz) <= CELL_W / 2 + radius * 0.3 && Math.abs(lx - railPos) < rHalf) {
          pushLx = (lx - railPos >= 0 ? 1 : -1) * (rHalf - Math.abs(lx - railPos));
        }
        if (pushLx !== 0 || pushLz !== 0) {
          pos.x += pushLx * cos + pushLz * sin;
          pos.z += -pushLx * sin + pushLz * cos;
        }
        continue;
      }

      if (!isEdgePiece(d.type)) continue;
      if (d.type === 'ladder') continue;

      const baseY = getPieceBaseY(d);
      const maxEdgeH =
        d.type === 'fence'
          ? 1.56
          : d.type === 'half_wall'
          ? CELL_H * 0.62
          : d.type === 'palisade'
          ? CELL_H + 0.25
          : CELL_H;
      if (pos.y + playerHeight < baseY + 0.05 || pos.y > baseY + maxEdgeH - 0.04) continue;

      const alongX = d.rotation % 2 === 0;
      const originX = d.gx * CELL_W + (alongX ? CELL_W / 2 : 0);
      const originZ = d.gz * CELL_W + (alongX ? 0 : CELL_W / 2);

      const perp = alongX ? pos.z - originZ : pos.x - originX;
      const along = alongX ? pos.x - originX : -(pos.z - originZ);

      // Rounded edge-end cap push so player glides smoothly around exposed wall corners
      if (Math.abs(along) > CELL_W / 2 - 0.05 && Math.abs(along) < CELL_W / 2 + radius + WALL_THICK * 0.5) {
        const endAlong = along >= 0 ? CELL_W / 2 : -CELL_W / 2;
        const endCol = along >= 0 ? 2 : 0;
        const edgeBlocked =
          d.type === 'fence'
            ? !d.editMask[endCol] && pos.y < baseY + 1.4
            : d.type === 'half_wall'
            ? !d.editMask[endCol] && pos.y < baseY + CELL_H * 0.6
            : d.type === 'arch' || d.type === 'gate'
            ? true
            : !d.editMask[6 + endCol] || !d.editMask[3 + endCol] || !d.editMask[endCol];
        if (edgeBlocked) {
          const ex = alongX ? originX + endAlong : originX;
          const ez = alongX ? originZ : originZ - endAlong;
          const dx = pos.x - ex;
          const dz = pos.z - ez;
          const minD = WALL_THICK * 0.5 + radius * 0.92;
          const dSq = dx * dx + dz * dz;
          if (dSq < minD * minD && dSq > 0.0001) {
            const dist = Math.sqrt(dSq);
            const push = (minD - dist) / dist;
            pos.x += dx * push;
            pos.z += dz * push;
          }
        }
      }

      if (Math.abs(perp) >= halfT) continue;
      if (Math.abs(along) > CELL_W / 2 + radius * 0.35) continue;

      const col = THREE.MathUtils.clamp(Math.floor((along + CELL_W / 2) / tileW), 0, 2);

      if (d.type === 'gate') {
        const inSidePost = Math.abs(along) > CELL_W / 2 - 0.38;
        const hitsHeader = pos.y + playerHeight > baseY + CELL_H - 0.42;
        const leafClosed = d.door.openProgress < 0.55;
        if (inSidePost || hitsHeader || leafClosed) {
          const push = (perp >= 0 ? 1 : -1) * (halfT - Math.abs(perp));
          if (alongX) pos.z += push;
          else pos.x += push;
        }
        continue;
      }

      if (d.type === 'fence') {
        if (!d.editMask[col] && pos.y < baseY + 1.4) {
          const push = (perp >= 0 ? 1 : -1) * (halfT - Math.abs(perp));
          if (alongX) pos.z += push;
          else pos.x += push;
        }
        continue;
      }

      if (d.type === 'palisade') {
        const topY = baseY + ((d.variant ?? 0) === 1 ? 1.95 : CELL_H + 0.22);
        if (!d.editMask[col] && pos.y < topY) {
          const push = (perp >= 0 ? 1 : -1) * (halfT + 0.08 - Math.abs(perp));
          if (alongX) pos.z += push;
          else pos.x += push;
        }
        continue;
      }

      if (d.type === 'half_wall') {
        const topY = baseY + ((d.variant ?? 0) === 1 ? CELL_H * 0.6 : CELL_H * 0.52);
        if (!d.editMask[col] && pos.y < topY) {
          const push = (perp >= 0 ? 1 : -1) * (halfT - Math.abs(perp));
          if (alongX) pos.z += push;
          else pos.x += push;
        }
        continue;
      }

      if (d.type === 'arch') {
        const inSidePier = Math.abs(along) > CELL_W / 2 - 0.72;
        const barredByEdit = Boolean(d.editMask[col]);
        const hitsHeader = pos.y + playerHeight > baseY + CELL_H - 0.55;
        if (inSidePier || barredByEdit || hitsHeader) {
          const push = (perp >= 0 ? 1 : -1) * (halfT - Math.abs(perp));
          if (alongX) pos.z += push;
          else pos.x += push;
        }
        continue;
      }

      if (d.type === 'gable') {
        const gv = d.variant ?? 0;
        const u = THREE.MathUtils.clamp((along + CELL_W / 2) / CELL_W, 0, 1);
        const localH =
          gv === 1
            ? u * CELL_H
            : gv === 2
            ? (1 - u) * CELL_H
            : (1 - Math.abs(u - 0.5) * 2) * (CELL_H * 0.72);
        if (pos.y < baseY + localH) {
          const push = (perp >= 0 ? 1 : -1) * (halfT - Math.abs(perp));
          if (alongX) pos.z += push;
          else pos.x += push;
        }
        continue;
      }

      const bottomOpen = d.editMask[6 + col];
      const midOpen = d.editMask[3 + col];
      const isDoorCol = d.door.hasDoor && d.door.doorCol === col;

      let blocked = false;
      if (isDoorCol) {
        blocked = d.door.openProgress < 0.55;
      } else if (bottomOpen && midOpen) {
        blocked = false;
      } else if (bottomOpen && pos.y + playerHeight < baseY + tileH) {
        blocked = false;
      } else if (!bottomOpen && pos.y >= baseY + tileH * 0.9 && midOpen) {
        blocked = false;
      } else {
        for (let row = 0; row < 3; row++) {
          const idx = row * 3 + col;
          const hasGlass = d.glassWindows?.includes(idx) ?? false;
          if (d.editMask[idx] && !hasGlass) continue;
          const rMin = baseY + (2 - row) * tileH;
          const rMax = rMin + tileH;
          if (pos.y + playerHeight > rMin + 0.04 && pos.y < rMax - 0.04) {
            blocked = true;
            break;
          }
        }
      }

      if (blocked) {
        const push = (perp >= 0 ? 1 : -1) * (halfT - Math.abs(perp));
        if (alongX) pos.z += push;
        else pos.x += push;
      }
    }
  }
}

export function resolveCeilingCollisions(
  pieces: Iterable<BuildPieceVisual>,
  pos: THREE.Vector3,
  velY: number,
  playerHeight: number
): number {
  if (velY <= 0) return velY;
  const headY = pos.y + playerHeight;
  for (const v of pieces) {
    const d = v.data;
    if (
      d.type !== 'floor' &&
      d.type !== 'roof' &&
      d.type !== 'dock' &&
      d.type !== 'trapdoor' &&
      d.type !== 'balcony'
    ) {
      continue;
    }
    const cx = d.gx * CELL_W + CELL_W / 2;
    const cz = d.gz * CELL_W + CELL_W / 2;
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const hw = CELL_W / 2 - 0.1;
    if (Math.abs(dx) > hw || Math.abs(dz) > hw) continue;

    const baseY = getPieceBaseY(d);
    if (d.type === 'floor' || d.type === 'trapdoor') {
      const ang = (d.rotation * Math.PI) / 2;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (d.type === 'trapdoor') {
        if (d.door.openProgress >= 0.45 && Math.abs(lx) < 0.84 && Math.abs(lz) < 0.84) {
          continue;
        }
      } else {
        const col = THREE.MathUtils.clamp(Math.floor((lx + CELL_W / 2) / (CELL_W / 3)), 0, 2);
        const row = THREE.MathUtils.clamp(Math.floor((lz + CELL_W / 2) / (CELL_W / 3)), 0, 2);
        if (d.editMask[row * 3 + col]) continue;
      }
    }

    if (headY >= baseY && pos.y < baseY - 0.25) {
      pos.y = baseY - playerHeight - 0.02;
      return 0;
    }
  }
  return velY;
}
