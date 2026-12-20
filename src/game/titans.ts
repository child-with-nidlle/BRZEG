import * as THREE from 'three';

export type TitanId = 'kraken' | 'monstrum' | 'dragon';
export type KrakenTentacleRole = 'grabber' | 'slap_lr' | 'slam_tb';

export const KRAKEN_ARENA = { x: -480, z: -420, maxHp: 5000, tentacleMaxHp: 800 };
export const MONSTRUM_ARENA = { x: 1420, z: 78, maxHp: 2500 };
export const DRAGON_ISLANDS = [
  { name: 'Słoneczne Krainy', x: -910, z: 630, orbitR: 155 },
  { name: 'Wulkaniczna Grań', x: 1030, z: 890, orbitR: 155 },
] as const;

export const FLOATING_ISLAND = {
  x: 0,
  y: 62,
  z: -22,
  radius: 18,
};

export const DRAGON_PATH = {
  cx: 60,
  cz: 760,
  ampX: 1030,
  ampZ: 440,
  maxHp: 9000,
};

export const TENTACLE_ROLE_LABELS: Record<KrakenTentacleRole, string> = {
  grabber: 'Porywacz',
  slap_lr: 'Bicz boczny',
  slam_tb: 'Młot głębin',
};

export function rollTentacleRole(): KrakenTentacleRole {
  const r = Math.random();
  if (r < 0.34) return 'grabber';
  if (r < 0.67) return 'slap_lr';
  return 'slam_tb';
}

// ==================== SHARED HELPERS ====================

export function disposeTitanGroup(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

// ==================== 1. KRAKEN (HEAD + 8 TENTACLES + 2 TORNADOES) ====================

export interface KrakenTentacleState {
  index: number;
  baseAngle: number;
  role: KrakenTentacleRole;
  hp: number;
  maxHp: number;
  alive: boolean;
  regrowTimer: number;
  attackTimer: number;
  attackPhase: 'idle' | 'windup' | 'strike' | 'recover';
  phaseProgress: number;
  strikeSign: number; // +1 or -1 for left/right slap
  targetPos: THREE.Vector3;
  group: THREE.Group;
  segments: THREE.Group[]; // Nested chain for smooth wave/whip kinematics
  hitFlash: number;
  skinMat: THREE.MeshStandardMaterial;
  tipWorldPos: THREE.Vector3;
  midWorldPos: THREE.Vector3;
}

export interface TornadoState {
  angle: number;
  orbitRadius: number;
  speed: number;
  x: number;
  z: number;
  group: THREE.Group;
  ribbons: THREE.Mesh[];
}

export interface KrakenState {
  alive: boolean;
  dying: boolean;
  deathTimer: number;
  deathBlastCount: number;
  heartDropped: boolean;
  hp: number;
  maxHp: number;
  x: number;
  z: number;
  headY: number;
  bobPhase: number;
  hitFlash: number;
  defeatedAt: number;
  root: THREE.Group;
  headGroup: THREE.Group;
  headSkinMat: THREE.MeshStandardMaterial;
  eyeMats: THREE.MeshStandardMaterial[];
  tentacles: KrakenTentacleState[];
  tornadoes: TornadoState[];
}

export function createKraken(): KrakenState {
  const root = new THREE.Group();
  root.position.set(KRAKEN_ARENA.x, 0, KRAKEN_ARENA.z);

  const headSkinMat = new THREE.MeshStandardMaterial({
    color: '#1b3d4a',
    roughness: 0.28,
    metalness: 0.14,
  });
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: '#11252e',
    roughness: 0.62,
    metalness: 0.08,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: '#2e6b73',
    roughness: 0.42,
    metalness: 0.1,
  });
  const glowSpotMat = new THREE.MeshStandardMaterial({
    color: '#4de8d5',
    emissive: '#1fa89f',
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  const eyeMatL = new THREE.MeshStandardMaterial({
    color: '#ffd24d',
    emissive: '#ff8a00',
    emissiveIntensity: 2.1,
    roughness: 0.1,
  });
  const eyeMatR = eyeMatL.clone();
  const pupilMat = new THREE.MeshStandardMaterial({
    color: '#06080a',
    roughness: 0.1,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: '#1a1514',
    roughness: 0.35,
    metalness: 0.2,
  });

  // Composite head/mantle (12+ parts)
  const headGroup = new THREE.Group();
  headGroup.position.y = 8;

  const mainMantle = new THREE.Mesh(new THREE.SphereGeometry(9.5, 22, 18), headSkinMat);
  mainMantle.scale.set(0.95, 1.55, 1.15);
  mainMantle.position.set(0, 7.5, -1.5);
  mainMantle.rotation.x = -0.18;
  mainMantle.userData = { kind: 'titan', titanId: 'kraken', part: 'head' };
  headGroup.add(mainMantle);

  const lowerHead = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 6.4, 9, 18), headSkinMat);
  lowerHead.position.set(0, 1.5, 0.5);
  lowerHead.userData = { kind: 'titan', titanId: 'kraken', part: 'head' };
  headGroup.add(lowerHead);

  // Dorsal armored crest ridge & side fins
  const crest = new THREE.Mesh(new THREE.ConeGeometry(4.2, 11, 7), ridgeMat);
  crest.scale.set(0.45, 1, 1.6);
  crest.position.set(0, 18, -3.5);
  crest.rotation.x = -0.35;
  headGroup.add(crest);

  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(5.5, 10, 5), ridgeMat);
    fin.scale.set(0.22, 1.15, 1.45);
    fin.position.set(side * 8.2, 12.5, -4.0);
    fin.rotation.z = side * -1.05;
    fin.rotation.y = side * 0.25;
    headGroup.add(fin);

    // Brow plate
    const brow = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.9, 4.2), ridgeMat);
    brow.position.set(side * 5.2, 5.2, 6.4);
    brow.rotation.z = side * -0.28;
    brow.rotation.y = side * 0.32;
    headGroup.add(brow);

    // Glowing eye + vertical slit pupil
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 14, 12),
      side < 0 ? eyeMatL : eyeMatR
    );
    eye.position.set(side * 5.4, 3.2, 6.8);
    eye.userData = { kind: 'titan', titanId: 'kraken', part: 'head' };
    headGroup.add(eye);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 0.9), pupilMat);
    pupil.position.set(side * 5.55, 3.2, 8.65);
    pupil.rotation.y = side * 0.28;
    headGroup.add(pupil);

    // Collar gill frill
    const frill = new THREE.Mesh(new THREE.TorusGeometry(6.8, 1.25, 8, 16, Math.PI * 0.65), bellyMat);
    frill.position.set(side * 2.5, -2.0, 2.0);
    frill.rotation.x = Math.PI * 0.45;
    frill.rotation.z = side * 0.85;
    headGroup.add(frill);
  }

  // Bioluminescent abyss spots across mantle
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.85 + (i % 3) * 0.22, 8, 8), glowSpotMat);
    spot.position.set(Math.sin(a) * 8.4, 9.5 + (i % 3) * 3.1, -1.5 + Math.cos(a) * 9.5);
    headGroup.add(spot);
  }

  // Razor parrot beak maw
  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.2, 6), beakMat);
  upperBeak.position.set(0, -1.2, 7.6);
  upperBeak.rotation.x = Math.PI * 0.82;
  headGroup.add(upperBeak);
  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.8, 6), beakMat);
  lowerBeak.position.set(0, -3.5, 6.8);
  lowerBeak.rotation.x = Math.PI * 0.42;
  headGroup.add(lowerBeak);

  root.add(headGroup);

  // 8 Articulated Tentacles circling the Kraken
  const tentacles: KrakenTentacleState[] = [];
  const segCount = 7;
  const ringRadius = 25;

  for (let i = 0; i < 8; i++) {
    const baseAngle = (i / 8) * Math.PI * 2;
    const tGroup = new THREE.Group();
    tGroup.position.set(Math.cos(baseAngle) * ringRadius, -1.2, Math.sin(baseAngle) * ringRadius);
    tGroup.rotation.y = -baseAngle;

    const skinMat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? '#1c4654' : '#213c4f',
      roughness: 0.3,
      metalness: 0.1,
    });
    const suctionMat = new THREE.MeshStandardMaterial({
      color: '#5ec7bd',
      roughness: 0.55,
      emissive: '#144d4b',
      emissiveIntensity: 0.45,
    });

    const segments: THREE.Group[] = [];
    let parent: THREE.Group = tGroup;
    for (let s = 0; s < segCount; s++) {
      const segGroup = new THREE.Group();
      const segLen = 4.6 - s * 0.32;
      const rBot = 2.65 - s * 0.28;
      const rTop = 2.38 - s * 0.29;
      segGroup.position.y = s === 0 ? 0 : segLen * 0.96;

      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.max(0.42, rTop), Math.max(0.55, rBot), segLen, 10),
        skinMat
      );
      mesh.position.y = segLen * 0.5;
      mesh.userData = { kind: 'titan', titanId: 'kraken', part: 'tentacle', tentacleIndex: i };
      segGroup.add(mesh);

      // Glowing underside suction pads
      if (s >= 1 && s <= 5) {
        for (const ox of [-0.45, 0.45]) {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.45, 8), suctionMat);
          cup.position.set(ox * rBot, segLen * 0.48, -rBot * 0.85);
          cup.rotation.x = Math.PI * 0.5;
          segGroup.add(cup);
        }
      }

      parent.add(segGroup);
      segments.push(segGroup);
      parent = segGroup;
    }

    root.add(tGroup);
    tentacles.push({
      index: i,
      baseAngle,
      role: rollTentacleRole(),
      hp: KRAKEN_ARENA.tentacleMaxHp,
      maxHp: KRAKEN_ARENA.tentacleMaxHp,
      alive: true,
      regrowTimer: 0,
      attackTimer: 1.5 + i * 0.8 + Math.random() * 2.5,
      attackPhase: 'idle',
      phaseProgress: 0,
      strikeSign: i % 2 === 0 ? 1 : -1,
      targetPos: new THREE.Vector3(),
      group: tGroup,
      segments,
      hitFlash: 0,
      skinMat,
      tipWorldPos: new THREE.Vector3(),
      midWorldPos: new THREE.Vector3(),
    });
  }

  // 2 Towering Swirling Ocean Tornadoes
  const tornadoes: TornadoState[] = [];
  for (let t = 0; t < 2; t++) {
    const tGroup = new THREE.Group();
    const ribbons: THREE.Mesh[] = [];
    for (let r = 0; r < 10; r++) {
      const h = r * 7.5;
      const rad = 2.8 + r * 2.05;
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 0.9 + r * 0.14, 7, 20),
        new THREE.MeshStandardMaterial({
          color: r < 2 ? '#c9ebff' : '#6f8ea1',
          roughness: 0.9,
          transparent: true,
          opacity: r < 2 ? 0.62 : Math.max(0.18, 0.52 - r * 0.03),
          depthWrite: false,
        })
      );
      torus.position.y = h + 1.2;
      torus.rotation.x = Math.PI * 0.5 + (Math.random() - 0.5) * 0.16;
      torus.position.x = Math.sin(r * 0.7) * (1.2 + r * 0.25);
      tGroup.add(torus);
      ribbons.push(torus);
    }
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 2.2, 74, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#88a8bd',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    core.position.y = 37;
    tGroup.add(core);

    const ang = t * Math.PI;
    const rad = 62 + t * 24;
    const tx = KRAKEN_ARENA.x + Math.cos(ang) * rad;
    const tz = KRAKEN_ARENA.z + Math.sin(ang) * rad;
    tGroup.position.set(tx, 0, tz);
    root.add(tGroup);
    // Use local offset relative to root
    tGroup.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
    tornadoes.push({
      angle: ang,
      orbitRadius: rad,
      speed: t === 0 ? 0.26 : -0.21,
      x: tx,
      z: tz,
      group: tGroup,
      ribbons,
    });
  }

  return {
    alive: true,
    dying: false,
    deathTimer: 0,
    deathBlastCount: 0,
    heartDropped: false,
    hp: KRAKEN_ARENA.maxHp,
    maxHp: KRAKEN_ARENA.maxHp,
    x: KRAKEN_ARENA.x,
    z: KRAKEN_ARENA.z,
    headY: 8,
    bobPhase: 0,
    hitFlash: 0,
    defeatedAt: 0,
    root,
    headGroup,
    headSkinMat,
    eyeMats: [eyeMatL, eyeMatR],
    tentacles,
    tornadoes,
  };
}

// ==================== 2. SZKIELET MONSTRUM (4 ARMS, 1 EYE, STEEL ARMOR, MACE, SHIELD) ====================

export interface MonstrumState {
  alive: boolean;
  dying: boolean;
  deathTimer: number;
  deathBlastCount: number;
  heartDropped: boolean;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  hitFlash: number;
  attackTimer: number;
  slamState: 'idle' | 'windup' | 'slam' | 'recover';
  slamProgress: number;
  walkPhase: number;
  helperSpawnedOnce: boolean;
  helperAliveId: string | null;
  helperRespawnTimer: number;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  armUR: THREE.Group; // Upper Right — Mace (Buzdygan)
  armUL: THREE.Group; // Upper Left — Tower Shield (Tarcza)
  armLR: THREE.Group; // Lower Right — Claw
  armLL: THREE.Group; // Lower Left — Claw
  legL: THREE.Group;
  legR: THREE.Group;
  eyeMat: THREE.MeshStandardMaterial;
  armorMat: THREE.MeshStandardMaterial;
  telegraphRing: THREE.Mesh;
}

export function createMonstrum(groundY: number): MonstrumState {
  const root = new THREE.Group();
  root.position.set(MONSTRUM_ARENA.x, groundY, MONSTRUM_ARENA.z);

  const boneMat = new THREE.MeshStandardMaterial({
    color: '#d8ceb8',
    roughness: 0.72,
    metalness: 0.05,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: '#8f9aa6',
    roughness: 0.24,
    metalness: 0.92,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: '#3c444f',
    roughness: 0.36,
    metalness: 0.85,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#d4a33b',
    roughness: 0.28,
    metalness: 0.88,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: '#ff3624',
    emissive: '#ff1f0e',
    emissiveIntensity: 2.8,
    roughness: 0.12,
  });

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 4.6;
  root.add(bodyGroup);

  // Armored pelvis & spine
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 2.2), armorMat);
  pelvis.position.y = 0;
  pelvis.userData = { kind: 'titan', titanId: 'monstrum' };
  bodyGroup.add(pelvis);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 3.6, 8), boneMat);
  spine.position.y = 2.1;
  bodyGroup.add(spine);

  // Heavy riveted steel cuirass
  const torso = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.1, 3.0), armorMat);
  torso.position.y = 3.8;
  torso.userData = { kind: 'titan', titanId: 'monstrum' };
  bodyGroup.add(torso);

  // Gold sternum cross & shoulder gorget
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.2, 3.25), goldTrimMat);
  trim.position.y = 3.9;
  bodyGroup.add(trim);
  const gorget = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 0.95, 10), darkSteelMat);
  gorget.position.y = 5.9;
  bodyGroup.add(gorget);

  // Massive spiked pauldrons for upper & lower arms
  for (const s of [-1, 1]) {
    const pTop = new THREE.Mesh(new THREE.SphereGeometry(1.65, 12, 10), armorMat);
    pTop.position.set(s * 3.1, 5.2, 0);
    pTop.scale.set(1.05, 0.88, 1.1);
    bodyGroup.add(pTop);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.1, 6), darkSteelMat);
    spike.position.set(s * 3.85, 6.45, 0);
    spike.rotation.z = -s * 0.55;
    bodyGroup.add(spike);

    const pLow = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), darkSteelMat);
    pLow.position.set(s * 2.6, 2.6, 0.15);
    bodyGroup.add(pLow);
  }

  // Head — Cyclops skull with 1 giant glowing eye & forged half-helm
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 7.2, 0.3);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1.85, 14, 12), boneMat);
  skull.scale.set(0.95, 1.12, 1.0);
  skull.userData = { kind: 'titan', titanId: 'monstrum' };
  headGroup.add(skull);

  const helm = new THREE.Mesh(
    new THREE.SphereGeometry(2.02, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    armorMat
  );
  helm.position.y = 0.25;
  headGroup.add(helm);

  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.2, 6), goldTrimMat);
  hornL.position.set(-1.75, 1.25, 0);
  hornL.rotation.z = 0.68;
  headGroup.add(hornL);
  const hornR = hornL.clone();
  hornR.position.x = 1.75;
  hornR.rotation.z = -0.68;
  headGroup.add(hornR);

  // Single colossal cyclops eye!
  const eyeSocket = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.18, 8, 16), darkSteelMat);
  eyeSocket.position.set(0, 0.1, 1.72);
  headGroup.add(eyeSocket);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 12), eyeMat);
  eye.position.set(0, 0.1, 1.65);
  eye.userData = { kind: 'titan', titanId: 'monstrum' };
  headGroup.add(eye);

  // Jaw teeth
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 1.4), boneMat);
  jaw.position.set(0, -1.35, 0.7);
  headGroup.add(jaw);
  bodyGroup.add(headGroup);

  // Helper to build steel-armored skeletal arms
  const makeArmBone = (len: number) => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, len * 0.52, 8), armorMat);
    upper.position.y = -len * 0.26;
    upper.userData = { kind: 'titan', titanId: 'monstrum' };
    g.add(upper);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 8), darkSteelMat);
    elbow.position.y = -len * 0.52;
    g.add(elbow);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.42, len * 0.52, 8), boneMat);
    lower.position.y = -len * 0.78;
    lower.userData = { kind: 'titan', titanId: 'monstrum' };
    g.add(lower);
    const fist = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), armorMat);
    fist.position.y = -len * 1.04;
    fist.userData = { kind: 'titan', titanId: 'monstrum' };
    g.add(fist);
    return g;
  };

  // UPPER RIGHT ARM — Massive Spiked Steel Mace (Buzdygan)
  const armUR = makeArmBone(4.8);
  armUR.position.set(3.4, 5.1, 0);
  const maceShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 6.2, 8), darkSteelMat);
  maceShaft.position.set(0, -5.2, 2.2);
  maceShaft.rotation.x = Math.PI * 0.5;
  armUR.add(maceShaft);
  const maceHead = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), armorMat);
  maceHead.position.set(0, -5.2, 5.1);
  armUR.add(maceHead);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 5), goldTrimMat);
    sp.position.set(Math.cos(a) * 1.65, -5.2 + Math.sin(a) * 1.65, 5.1);
    sp.rotation.z = a - Math.PI * 0.5;
    armUR.add(sp);
  }
  bodyGroup.add(armUR);

  // UPPER LEFT ARM — Towering Riveted Steel Shield (Tarcza)
  const armUL = makeArmBone(4.8);
  armUL.position.set(-3.4, 5.1, 0);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(4.1, 6.2, 0.55), armorMat);
  shield.position.set(-0.6, -4.4, 1.85);
  shield.userData = { kind: 'titan', titanId: 'monstrum' };
  armUL.add(shield);
  const shieldRim = new THREE.Mesh(new THREE.BoxGeometry(4.45, 6.55, 0.35), darkSteelMat);
  shieldRim.position.set(-0.6, -4.4, 1.65);
  armUL.add(shieldRim);
  const shieldEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), goldTrimMat);
  shieldEmblem.position.set(-0.6, -4.3, 2.3);
  shieldEmblem.scale.set(0.9, 1.35, 0.45);
  armUL.add(shieldEmblem);
  bodyGroup.add(armUL);

  // LOWER RIGHT & LOWER LEFT ARMS — Armored claws
  const armLR = makeArmBone(4.0);
  armLR.position.set(2.85, 2.45, 0.45);
  const clawR = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.1, 5), darkSteelMat);
  clawR.position.set(0, -4.4, 0.9);
  clawR.rotation.x = Math.PI * 0.45;
  armLR.add(clawR);
  bodyGroup.add(armLR);

  const armLL = makeArmBone(4.0);
  armLL.position.set(-2.85, 2.45, 0.45);
  const clawL = clawR.clone();
  armLL.add(clawL);
  bodyGroup.add(armLL);

  // Armored Legs
  const makeLeg = (sx: number) => {
    const lg = new THREE.Group();
    lg.position.set(sx * 1.45, 4.3, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.62, 2.4, 8), boneMat);
    thigh.position.y = -1.2;
    thigh.userData = { kind: 'titan', titanId: 'monstrum' };
    lg.add(thigh);
    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.68, 2.1, 8), armorMat);
    greave.position.y = -3.1;
    greave.userData = { kind: 'titan', titanId: 'monstrum' };
    lg.add(greave);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 2.3), darkSteelMat);
    foot.position.set(0, -4.05, 0.42);
    lg.add(foot);
    return lg;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  root.add(legL);
  root.add(legR);

  // AoE Slam Telegraph Ring
  const telegraphRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 16.5, 36),
    new THREE.MeshBasicMaterial({
      color: '#ff3d24',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  telegraphRing.rotation.x = -Math.PI * 0.5;
  telegraphRing.position.y = 0.25;
  root.add(telegraphRing);

  return {
    alive: true,
    dying: false,
    deathTimer: 0,
    deathBlastCount: 0,
    heartDropped: false,
    hp: MONSTRUM_ARENA.maxHp,
    maxHp: MONSTRUM_ARENA.maxHp,
    x: MONSTRUM_ARENA.x,
    y: groundY,
    z: MONSTRUM_ARENA.z,
    rotY: 0,
    hitFlash: 0,
    attackTimer: 3.0,
    slamState: 'idle',
    slamProgress: 0,
    walkPhase: 0,
    helperSpawnedOnce: false,
    helperAliveId: null,
    helperRespawnTimer: 0,
    root,
    bodyGroup,
    headGroup,
    armUR,
    armUL,
    armLR,
    armLL,
    legL,
    legR,
    eyeMat,
    armorMat,
    telegraphRing,
  };
}

// ==================== 3. JAPOŃSKI SMOK (WINGLESS SERPENTINE EASTERN DRAGON) ====================

export interface DragonState {
  alive: boolean;
  dying: boolean;
  deathTimer: number;
  deathBlastCount: number;
  heartDropped: boolean;
  hp: number;
  maxHp: number;
  t: number; // Legacy phase / wave counter
  islandIndex: 0 | 1;
  orbitAngle: number;
  loopsDone: number;
  transitMode: boolean;
  transitProgress: number;
  transitStart: THREE.Vector3;
  transitEnd: THREE.Vector3;
  aggro: boolean;
  aggroTimer: number;
  aggroAngle: number;
  hitFlash: number;
  breathActive: boolean;
  breathTimer: number;
  breathCooldown: number;
  meteorCooldown: number;
  headPos: THREE.Vector3;
  history: THREE.Vector3[];
  root: THREE.Group;
  segments: THREE.Group[]; // 26 serpentine body segments (0 = head)
  jawGroup: THREE.Group;
  breathCone: THREE.Mesh;
  breathCore: THREE.Mesh;
  scaleMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
}

export function sampleDragonPath(t: number, out: THREE.Vector3): THREE.Vector3 {
  const isl = DRAGON_ISLANDS[0];
  return out.set(
    isl.x + Math.cos(t) * isl.orbitR,
    38 + Math.sin(t * 2.0) * 6,
    isl.z + Math.sin(t) * isl.orbitR
  );
}

export function createJapaneseDragon(): DragonState {
  const root = new THREE.Group();

  const scaleMat = new THREE.MeshStandardMaterial({
    color: '#b81d18',
    roughness: 0.30,
    metalness: 0.52,
    emissive: '#3a0604',
    emissiveIntensity: 0.38,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: '#e6b85c',
    roughness: 0.38,
    metalness: 0.45,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f2c14e',
    roughness: 0.22,
    metalness: 0.88,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: '#ff731d',
    emissive: '#ff4800',
    emissiveIntensity: 1.4,
    roughness: 0.5,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: '#ffe169',
    emissive: '#ffaa00',
    emissiveIntensity: 2.5,
    roughness: 0.1,
  });

  const segments: THREE.Group[] = [];
  const segCount = 26;
  const jawGroup = new THREE.Group();

  for (let i = 0; i < segCount; i++) {
    const sg = new THREE.Group();
    const frac = i / (segCount - 1);

    if (i === 0) {
      // Sculpted Eastern Dragon Head — horned with golden antlers & long flowing whiskers (NO WINGS!)
      const skull = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 7.6), scaleMat);
      skull.position.set(0, 0.4, 0.6);
      skull.userData = { kind: 'titan', titanId: 'dragon', segIndex: 0 };
      sg.add(skull);

      const snout = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.3, 5.4), scaleMat);
      snout.position.set(0, 0.0, 6.2);
      snout.userData = { kind: 'titan', titanId: 'dragon', segIndex: 0 };
      sg.add(snout);

      // Hinged lower jaw
      jawGroup.position.set(0, -1.2, 1.5);
      const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.2, 6.8), bellyMat);
      jawMesh.position.set(0, -0.2, 3.4);
      jawGroup.add(jawMesh);
      const mouthGlow = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#ff8e1c' })
      );
      mouthGlow.position.set(0, 0.35, 4.6);
      jawGroup.add(mouthGlow);
      sg.add(jawGroup);

      // Golden branched antlers & flowing whiskers
      for (const s of [-1, 1]) {
        const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.44, 8.2, 6), goldMat);
        antler.position.set(s * 2.1, 4.2, -2.5);
        antler.rotation.z = -s * 0.38;
        antler.rotation.x = -0.68;
        sg.add(antler);

        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 3.8, 5), goldMat);
        branch.position.set(s * 3.5, 5.6, -4.1);
        branch.rotation.z = -s * 0.72;
        sg.add(branch);

        // Glowing golden eyes
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 10), eyeMat);
        eye.position.set(s * 2.25, 1.2, 2.9);
        sg.add(eye);

        // Long sinuous eastern dragon whiskers
        const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.04, 12, 6), goldMat);
        whisker.position.set(s * 4.1, -0.8, 6.9);
        whisker.rotation.z = s * 1.15;
        whisker.rotation.y = -s * 0.35;
        sg.add(whisker);
      }

      // Flaming head mane collar
      for (let m = 0; m < 7; m++) {
        const ma = ((m / 6) - 0.5) * Math.PI * 1.3;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.85, 5.2, 5), maneMat);
        spike.position.set(Math.sin(ma) * 2.8, Math.cos(ma) * 2.4 + 0.5, -2.6);
        spike.rotation.x = -0.85;
        spike.rotation.z = -ma * 0.5;
        sg.add(spike);
      }
    } else {
      // Tapered serpentine cylindrical body + belly scale plate + dorsal fire spike
      const rad = THREE.MathUtils.lerp(2.7, 0.65, Math.pow(frac, 1.25));
      const bodyMesh = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad, 5.4, 10), scaleMat);
      bodyMesh.rotation.x = Math.PI * 0.5;
      bodyMesh.userData = { kind: 'titan', titanId: 'dragon', segIndex: i };
      sg.add(bodyMesh);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(rad * 1.45, rad * 0.5, 4.6), bellyMat);
      plate.position.y = -rad * 0.72;
      sg.add(plate);

      const fin = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(0.32, rad * 0.38), Math.max(1.4, rad * 1.55), 4),
        maneMat
      );
      fin.position.set(0, rad * 1.18, 0);
      fin.rotation.x = -0.45;
      sg.add(fin);

      // 4 Eastern Claws tucked close to torso (NO wings!)
      if (i === 5 || i === 14) {
        for (const s of [-1, 1]) {
          const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 4.8, 6), scaleMat);
          limb.position.set(s * (rad + 1.4), -1.4, 0);
          limb.rotation.z = s * 0.55;
          limb.rotation.x = -0.5;
          sg.add(limb);
          const claw = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 5), goldMat);
          claw.position.set(s * (rad + 2.4), -3.5, 0.9);
          claw.rotation.x = -0.8;
          sg.add(claw);
        }
      }

      // Flaming tail plume at tip
      if (i === segCount - 1) {
        const tailFlame = new THREE.Mesh(new THREE.ConeGeometry(2.2, 10, 7), maneMat);
        tailFlame.rotation.x = -Math.PI * 0.5;
        tailFlame.position.z = -5.5;
        sg.add(tailFlame);
      }
    }

    root.add(sg);
    segments.push(sg);
  }

  // Colossal Fire Breath Beam (attached to head forward direction)
  const breathCone = new THREE.Mesh(
    new THREE.ConeGeometry(10.5, 62, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#ff5210',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  breathCone.rotation.x = -Math.PI * 0.5;
  breathCone.position.set(0, -0.5, 38);
  breathCone.visible = false;
  segments[0].add(breathCone);

  const breathCore = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 58, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#fff2a6',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  breathCore.rotation.x = -Math.PI * 0.5;
  breathCore.position.set(0, -0.5, 36);
  breathCore.visible = false;
  segments[0].add(breathCore);

  // Pre-seed smooth history buffer orbiting Island 1 (Słoneczne Krainy)
  const history: THREE.Vector3[] = [];
  const startT = 0;
  for (let i = 0; i < segCount * 6; i++) {
    const p = new THREE.Vector3();
    sampleDragonPath(startT - i * 0.032, p);
    history.push(p);
  }

  return {
    alive: true,
    dying: false,
    deathTimer: 0,
    deathBlastCount: 0,
    heartDropped: false,
    hp: DRAGON_PATH.maxHp,
    maxHp: DRAGON_PATH.maxHp,
    t: startT,
    islandIndex: 0,
    orbitAngle: startT,
    loopsDone: 0,
    transitMode: false,
    transitProgress: 0,
    transitStart: new THREE.Vector3(),
    transitEnd: new THREE.Vector3(),
    aggro: false,
    aggroTimer: 0,
    aggroAngle: 0,
    hitFlash: 0,
    breathActive: false,
    breathTimer: 0,
    breathCooldown: 4.5,
    meteorCooldown: 6.0,
    headPos: history[0].clone(),
    history,
    root,
    segments,
    jawGroup,
    breathCone,
    breathCore,
    scaleMat,
    goldMat,
  };
}

// ==================== 4. TITAN HEART DROP & FLOATING SKY ISLAND (FAIRY ALTAR) ====================

export const TITAN_HEART_COLORS: Record<TitanId, { color: string; emissive: string }> = {
  kraken: { color: '#2df0d9', emissive: '#10b8a8' },
  monstrum: { color: '#ff382b', emissive: '#b8160e' },
  dragon: { color: '#ffba2e', emissive: '#d95e0b' },
};

export function createTitanHeartDropMesh(id: TitanId): THREE.Group {
  const g = new THREE.Group();
  const c = TITAN_HEART_COLORS[id];
  const coreMat = new THREE.MeshStandardMaterial({
    color: c.color,
    emissive: c.emissive,
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.4,
  });

  // Sculpted crystalline heart core (two upper lobes + tapered lower crystal)
  const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), coreMat);
  lobeL.position.set(-0.38, 0.35, 0);
  g.add(lobeL);
  const lobeR = lobeL.clone();
  lobeR.position.x = 0.38;
  g.add(lobeR);
  const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.45, 8), coreMat);
  bottom.rotation.x = Math.PI;
  bottom.position.set(0, -0.35, 0);
  g.add(bottom);

  // Rotating halo ring
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.1, 8, 24),
    new THREE.MeshBasicMaterial({ color: c.color, transparent: true, opacity: 0.78 })
  );
  halo.name = 'heartHalo';
  g.add(halo);

  // Tall vertical sky beacon beam so dropped hearts are impossible to miss!
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.7, 90, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: c.color,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.y = 45;
  g.add(beam);

  g.userData = { kind: 'titan_heart', titanId: id };
  return g;
}

export interface FloatingIslandVisual {
  root: THREE.Group;
  crystals: THREE.Mesh[];
  pedestalHearts: Record<TitanId, THREE.Group>;
  beaconBeam: THREE.Mesh;
}

export function createFloatingIsland(): FloatingIslandVisual {
  const root = new THREE.Group();
  root.position.set(FLOATING_ISLAND.x, FLOATING_ISLAND.y, FLOATING_ISLAND.z);

  const rockMat = new THREE.MeshStandardMaterial({ color: '#5c5864', roughness: 0.88, metalness: 0.08 });
  const grassMat = new THREE.MeshStandardMaterial({ color: '#4cb873', roughness: 0.78, metalness: 0.04 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: '#ede7f5', roughness: 0.28, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f2c85c', roughness: 0.22, metalness: 0.9 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: '#8cf5ff',
    emissive: '#3cc7e8',
    emissiveIntensity: 1.5,
    roughness: 0.12,
    metalness: 0.25,
  });

  // Main floating island deck & tapering inverted underside rock mass
  const grassTop = new THREE.Mesh(new THREE.CylinderGeometry(FLOATING_ISLAND.radius, FLOATING_ISLAND.radius - 0.6, 2.2, 24), grassMat);
  grassTop.position.y = -1.1;
  root.add(grassTop);

  const rockUnder = new THREE.Mesh(new THREE.ConeGeometry(FLOATING_ISLAND.radius - 0.4, 24, 16), rockMat);
  rockUnder.rotation.x = Math.PI;
  rockUnder.position.y = -14.0;
  root.add(rockUnder);

  // Glowing levitation crystal anchor beneath the floating island
  const anchorCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(3.6, 0), crystalMat);
  anchorCrystal.scale.set(0.85, 1.8, 0.85);
  anchorCrystal.position.y = -27.5;
  root.add(anchorCrystal);

  // Lush hanging vine ribbons around edge
  const vineMat = new THREE.MeshStandardMaterial({ color: '#2f824e', roughness: 0.85 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const vineLen = 7 + (i % 4) * 3.5;
    const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, vineLen, 5), vineMat);
    vine.position.set(
      Math.cos(a) * (FLOATING_ISLAND.radius - 1.2),
      -1.5 - vineLen * 0.5,
      Math.sin(a) * (FLOATING_ISLAND.radius - 1.2)
    );
    root.add(vine);
  }

  // Ornate Marble Fairy Altar (Ołtarz Wróżki) at center
  const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 0.65, 18), marbleMat);
  dais1.position.y = 0.32;
  dais1.userData = { kind: 'fairy_altar' };
  root.add(dais1);

  const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.5, 0.55, 18), marbleMat);
  dais2.position.y = 0.92;
  dais2.userData = { kind: 'fairy_altar' };
  root.add(dais2);

  // Golden rune ring inlay
  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.14, 8, 32), goldMat);
  runeRing.rotation.x = Math.PI * 0.5;
  runeRing.position.y = 1.22;
  root.add(runeRing);

  // Central Fairy Arch / Shrine Pillars
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2 + Math.PI * 0.25;
    const px = Math.cos(a) * 5.8;
    const pz = Math.sin(a) * 5.8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 7.2, 8), marbleMat);
    col.position.set(px, 4.1, pz);
    col.userData = { kind: 'fairy_altar' };
    root.add(col);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), goldMat);
    cap.position.set(px, 7.85, pz);
    root.add(cap);
  }

  const haloArch = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.28, 10, 32), goldMat);
  haloArch.rotation.x = Math.PI * 0.5;
  haloArch.position.y = 7.85;
  root.add(haloArch);

  // 3 Heart Sacrifice Pedestals (Kraken, Monstrum, Dragon)
  const pedestalAngles: Record<TitanId, number> = {
    kraken: -Math.PI * 0.5,
    monstrum: Math.PI / 6,
    dragon: (Math.PI * 5) / 6,
  };
  const pedestalHearts = {} as Record<TitanId, THREE.Group>;
  (Object.keys(pedestalAngles) as TitanId[]).forEach((id) => {
    const a = pedestalAngles[id];
    const px = Math.cos(a) * 3.1;
    const pz = Math.sin(a) * 3.1;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.85, 1.9, 8), marbleMat);
    ped.position.set(px, 2.0, pz);
    ped.userData = { kind: 'fairy_altar' };
    root.add(ped);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.1, 6, 16), goldMat);
    trim.rotation.x = Math.PI * 0.5;
    trim.position.set(px, 2.95, pz);
    root.add(trim);

    const heartGroup = createTitanHeartDropMesh(id);
    // Remove tall beam inside pedestal copy
    if (heartGroup.children.length > 0) {
      heartGroup.remove(heartGroup.children[heartGroup.children.length - 1]);
    }
    heartGroup.scale.setScalar(0.72);
    heartGroup.position.set(px, 4.1, pz);
    heartGroup.visible = false;
    root.add(heartGroup);
    pedestalHearts[id] = heartGroup;
  });

  // Orbiting Floating Fairy Crystals
  const crystals: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), crystalMat);
    cr.position.set(Math.cos(a) * 10.5, 4.5 + (i % 2) * 2.2, Math.sin(a) * 10.5);
    root.add(cr);
    crystals.push(cr);
  }
  crystals.push(anchorCrystal);

  // Soft tall golden-cyan beacon pointing players straight toward the Floating Island!
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 2.6, 140, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#a8f0ff',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beaconBeam.position.y = 66;
  root.add(beaconBeam);

  return { root, crystals, pedestalHearts, beaconBeam };
}
