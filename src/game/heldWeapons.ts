import * as THREE from 'three';
import { ItemId } from './types';

export const NEW_HELD_WEAPON_IDS = new Set<ItemId>([
  'shield_wood',
  'shield_iron',
  'shield_spiked',
  'shield_aegis',
  'shield_dragon',
  'bow_recurve',
  'bow_long',
  'bow_obsidian',
  'crossbow_heavy',
  'crossbow_repeat',
  'pistol_dual',
  'pistol_blunderbuss',
  'pistol_musket',
  'pistol_flare',
  'pistol_hand_cannon',
  'wm_ballista',
  'wm_catapult',
  'wm_flamethrower',
  'wm_mortar',
  'wm_tesla',
  'weapon_halberd',
  'weapon_warhammer',
  'weapon_katana',
  'weapon_scythe',
  'weapon_trident',
]);

export function isNewHeldWeapon(id: ItemId): boolean {
  return NEW_HELD_WEAPON_IDS.has(id);
}

function makeShieldShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, h * 0.5);
  s.lineTo(w * 0.5, h * 0.34);
  s.lineTo(w * 0.46, -h * 0.08);
  s.quadraticCurveTo(w * 0.3, -h * 0.36, 0, -h * 0.5);
  s.quadraticCurveTo(-w * 0.3, -h * 0.36, -w * 0.46, -h * 0.08);
  s.lineTo(-w * 0.5, h * 0.34);
  s.closePath();
  return s;
}

function buildShieldMesh(
  id: 'shield_wood' | 'shield_iron' | 'shield_spiked' | 'shield_aegis' | 'shield_dragon'
): THREE.Group {
  const g = new THREE.Group();
  const shape = makeShieldShape(0.46, 0.58);
  const rimShape = makeShieldShape(0.5, 0.62);

  const woodDark = new THREE.MeshStandardMaterial({ color: '#6b4222', roughness: 0.82, metalness: 0.05 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#9aa8b4', roughness: 0.28, metalness: 0.88 });
  const darkIron = new THREE.MeshStandardMaterial({ color: '#3f474f', roughness: 0.36, metalness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e2b64d', roughness: 0.26, metalness: 0.9 });

  const bodyMat =
    id === 'shield_wood'
      ? new THREE.MeshStandardMaterial({ color: '#8f5a2c', roughness: 0.84, metalness: 0.04 })
      : id === 'shield_iron'
      ? new THREE.MeshStandardMaterial({ color: '#b4c0ca', roughness: 0.26, metalness: 0.88 })
      : id === 'shield_spiked'
      ? new THREE.MeshStandardMaterial({ color: '#4f565e', roughness: 0.34, metalness: 0.85 })
      : id === 'shield_aegis'
      ? new THREE.MeshStandardMaterial({ color: '#1b6d8f', roughness: 0.2, metalness: 0.58, emissive: '#0a3347', emissiveIntensity: 0.45 })
      : new THREE.MeshStandardMaterial({ color: '#7a1912', roughness: 0.32, metalness: 0.52, emissive: '#3d0904', emissiveIntensity: 0.45 });

  const rimMat =
    id === 'shield_wood'
      ? darkIron
      : id === 'shield_iron'
      ? darkIron
      : id === 'shield_spiked'
      ? steelMat
      : goldMat;

  const rim = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rimShape, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }),
    rimMat
  );
  rim.position.z = -0.016;
  g.add(rim);

  const face = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.006, bevelSegments: 2 }),
    bodyMat
  );
  face.position.z = -0.008;
  g.add(face);

  if (id === 'shield_wood') {
    for (const px of [-0.11, 0, 0.11]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.5, 0.044), woodDark);
      plank.position.set(px, -0.01, 0.014);
      g.add(plank);
    }
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), steelMat);
    boss.scale.set(1, 1, 0.55);
    boss.position.set(0, 0.03, 0.038);
    g.add(boss);
  } else if (id === 'shield_iron') {
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.5, 0.022), darkIron);
    crossV.position.set(0, -0.01, 0.032);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.042, 0.022), darkIron);
    crossH.position.set(0, 0.06, 0.032);
    const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.062, 0), goldMat);
    boss.scale.set(1, 1, 0.6);
    boss.position.set(0, 0.06, 0.044);
    g.add(crossV, crossH, boss);
  } else if (id === 'shield_spiked') {
    const crimson = new THREE.MeshStandardMaterial({ color: '#992424', roughness: 0.4, metalness: 0.35 });
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.045, 8), crimson);
    boss.rotation.x = Math.PI / 2;
    boss.position.set(0, 0.03, 0.035);
    g.add(boss);
    const centerSpike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 6), steelMat);
    centerSpike.rotation.x = Math.PI / 2;
    centerSpike.position.set(0, 0.03, 0.098);
    g.add(centerSpike);
    const spikePts: [number, number, number][] = [
      [0, 0.31, 0],
      [0.24, 0.21, -0.55],
      [0.26, -0.04, -1.55],
      [0.14, -0.22, -2.3],
      [0, -0.32, Math.PI],
      [-0.14, -0.22, 2.3],
      [-0.26, -0.04, 1.55],
      [-0.24, 0.21, 0.55],
    ];
    for (const [sx, sy, rot] of spikePts) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.095, 5), steelMat);
      sp.position.set(sx, sy, 0.012);
      sp.rotation.z = rot;
      g.add(sp);
    }
  } else if (id === 'shield_aegis') {
    const gemMat = new THREE.MeshStandardMaterial({
      color: '#6df0ff',
      emissive: '#22c8ff',
      emissiveIntensity: 1.5,
      roughness: 0.12,
      metalness: 0.25,
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), gemMat);
    gem.scale.set(0.85, 1.45, 0.55);
    gem.position.set(0, 0.02, 0.048);
    gem.userData.pulse = 'emissive';
    g.add(gem);
    for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.02), goldMat);
      fin.position.set(Math.sin(ang) * 0.11, 0.02 + Math.cos(ang) * 0.14, 0.04);
      fin.rotation.z = -ang;
      g.add(fin);
    }
  } else if (id === 'shield_dragon') {
    const scaleMat = new THREE.MeshStandardMaterial({ color: '#c4341a', roughness: 0.34, metalness: 0.4 });
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col <= 1; col++) {
        const sc = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.09, 4), scaleMat);
        sc.rotation.x = Math.PI / 2;
        sc.rotation.z = Math.PI / 4;
        sc.scale.set(1, 0.35, 1.15);
        sc.position.set(col * 0.1, 0.14 - row * 0.13, 0.036);
        g.add(sc);
      }
    }
    const coreMat = new THREE.MeshStandardMaterial({
      color: '#ffba30',
      emissive: '#ff5d00',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), coreMat);
    core.scale.set(0.85, 1.35, 0.6);
    core.position.set(0, 0.04, 0.055);
    core.userData.pulse = 'emissive';
    g.add(core);
  }

  // Rear grip handle so it looks finished from the player's angle
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.045), woodDark);
  handle.position.set(0, 0.0, -0.042);
  g.add(handle);

  // Hold angled facing forward/slightly right in front of the player
  g.rotation.set(0.08, -0.45, 0.06);
  g.position.set(-0.08, 0.04, -0.04);
  return g;
}

function buildBowMesh(id: 'bow_recurve' | 'bow_long' | 'bow_obsidian'): THREE.Group {
  const g = new THREE.Group();
  const isObsidian = id === 'bow_obsidian';
  const isLong = id === 'bow_long';
  const limbMat = isObsidian
    ? new THREE.MeshStandardMaterial({ color: '#241834', roughness: 0.18, metalness: 0.68, emissive: '#6e22c9', emissiveIntensity: 0.5 })
    : isLong
    ? new THREE.MeshStandardMaterial({ color: '#70441f', roughness: 0.72, metalness: 0.06 })
    : new THREE.MeshStandardMaterial({ color: '#9c5c2a', roughness: 0.62, metalness: 0.08 });
  const trimMat = isObsidian
    ? new THREE.MeshStandardMaterial({ color: '#c475ff', emissive: '#8f30ff', emissiveIntensity: 1.3, roughness: 0.2 })
    : new THREE.MeshStandardMaterial({ color: '#e6d6b5', roughness: 0.55 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.9 });
  const stringMat = new THREE.MeshStandardMaterial({ color: isObsidian ? '#d9b3ff' : '#eee9dd', roughness: 0.9 });

  const rad = isLong ? 0.34 : isObsidian ? 0.28 : 0.25;
  const tube = isLong ? 0.017 : isObsidian ? 0.022 : 0.019;

  // Curved bow limbs oriented in Y-Z plane (facing -Z)
  const curve = new THREE.CatmullRomCurve3(
    id === 'bow_recurve'
      ? [
          new THREE.Vector3(0, rad * 1.15, -0.07),
          new THREE.Vector3(0, rad * 0.78, -0.01),
          new THREE.Vector3(0, rad * 0.42, -0.17),
          new THREE.Vector3(0, 0, -0.22),
          new THREE.Vector3(0, -rad * 0.42, -0.17),
          new THREE.Vector3(0, -rad * 0.78, -0.01),
          new THREE.Vector3(0, -rad * 1.15, -0.07),
        ]
      : [
          new THREE.Vector3(0, rad * 1.12, 0.02),
          new THREE.Vector3(0, rad * 0.68, -0.14),
          new THREE.Vector3(0, 0, -0.22),
          new THREE.Vector3(0, -rad * 0.68, -0.14),
          new THREE.Vector3(0, -rad * 1.12, 0.02),
        ]
  );
  const limb = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, tube, 7, false), limbMat);
  g.add(limb);

  // Decorative horn/obsidian limb caps
  for (const sy of [1, -1]) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(tube * 1.3, 0.075, 6), trimMat);
    cap.position.set(0, sy * rad * (id === 'bow_recurve' ? 1.18 : 1.14), id === 'bow_recurve' ? -0.07 : 0.02);
    cap.rotation.x = sy > 0 ? -0.45 : Math.PI + 0.45;
    g.add(cap);
  }

  // Grip
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.13, 8), leatherMat);
  grip.position.set(0, 0, -0.22);
  g.add(grip);

  // Bowstring
  const stringZ = id === 'bow_recurve' ? -0.06 : 0.02;
  const stringH = rad * 2.26;
  const bowString = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, stringH, 5), stringMat);
  bowString.position.set(0, 0, stringZ);
  g.add(bowString);

  // Nocked arrow pointing straight along -Z
  const arrowShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, 0.56, 5),
    new THREE.MeshStandardMaterial({ color: isObsidian ? '#58348a' : '#b88c58', roughness: 0.7 })
  );
  arrowShaft.rotation.x = Math.PI / 2;
  arrowShaft.position.set(0.022, 0.02, -0.26);
  const arrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.018, 0.07, 4),
    isObsidian
      ? trimMat
      : new THREE.MeshStandardMaterial({ color: '#d0dae2', metalness: 0.9, roughness: 0.2 })
  );
  arrowHead.rotation.x = -Math.PI / 2;
  arrowHead.position.set(0.022, 0.02, -0.56);
  const fletch = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.008, 0.07),
    new THREE.MeshStandardMaterial({ color: isObsidian ? '#b366ff' : '#d64136', roughness: 0.85 })
  );
  fletch.position.set(0.022, 0.02, -0.01);
  g.add(arrowShaft, arrowHead, fletch);

  g.rotation.set(0.05, 0.14, 0.14);
  g.position.set(-0.04, 0.02, -0.02);
  return g;
}

function buildCrossbowMesh(id: 'crossbow_heavy' | 'crossbow_repeat'): THREE.Group {
  const g = new THREE.Group();
  const isRepeat = id === 'crossbow_repeat';
  const stockMat = new THREE.MeshStandardMaterial({ color: isRepeat ? '#643f20' : '#4f3018', roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#8f9ea9', roughness: 0.26, metalness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d9ac43', roughness: 0.28, metalness: 0.86 });

  // Main wooden stock along -Z
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.56), stockMat);
  stock.position.set(0, -0.02, -0.2);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.075), stockMat);
  grip.position.set(0, -0.1, 0.03);
  grip.rotation.x = 0.28;
  g.add(stock, grip);

  // Horizontal prod bow across X
  const prodCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.01, -0.32),
    new THREE.Vector3(-0.18, 0.01, -0.44),
    new THREE.Vector3(0, 0.01, -0.47),
    new THREE.Vector3(0.18, 0.01, -0.44),
    new THREE.Vector3(0.34, 0.01, -0.32),
  ]);
  const prod = new THREE.Mesh(
    new THREE.TubeGeometry(prodCurve, 14, isRepeat ? 0.016 : 0.021, 6, false),
    isRepeat ? brassMat : steelMat
  );
  g.add(prod);

  // Bowstring pulled back to latch
  for (const sx of [-1, 1]) {
    const strCurve = new THREE.LineCurve3(
      new THREE.Vector3(sx * 0.34, 0.01, -0.32),
      new THREE.Vector3(0, 0.025, -0.16)
    );
    const str = new THREE.Mesh(
      new THREE.TubeGeometry(strCurve, 4, 0.004, 4, false),
      new THREE.MeshStandardMaterial({ color: '#eee8da', roughness: 0.9 })
    );
    g.add(str);
  }

  // Loaded bolt
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 6), steelMat);
  bolt.rotation.x = Math.PI / 2;
  bolt.position.set(0, 0.032, -0.34);
  const boltTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.02, 0.08, 4),
    isRepeat ? steelMat : new THREE.MeshStandardMaterial({ color: '#3b1f5c', metalness: 0.72, roughness: 0.18 })
  );
  boltTip.rotation.x = -Math.PI / 2;
  boltTip.position.set(0, 0.032, -0.58);
  g.add(bolt, boltTip);

  if (isRepeat) {
    // Top box magazine + crank lever
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.11, 0.24), brassMat);
    mag.position.set(0, 0.082, -0.18);
    const magSide = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.055, 0.18), steelMat);
    magSide.position.set(0, 0.082, -0.18);
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 5), brassMat);
    lever.rotation.z = Math.PI / 2;
    lever.position.set(0.07, 0.08, -0.08);
    g.add(mag, magSide, lever);
  } else {
    // Stirrup & heavy rail trim
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.018, 0.44), steelMat);
    rail.position.set(0, 0.022, -0.25);
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.009, 6, 12), steelMat);
    stirrup.rotation.x = Math.PI / 2;
    stirrup.position.set(0, 0.0, -0.53);
    g.add(rail, stirrup);
  }

  g.position.set(-0.04, -0.02, -0.04);
  return g;
}

function buildSingleFlintlock(
  woodColor: string,
  metalColor: string,
  barrelLen: number,
  barrelRad: number,
  flareTip = false
): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: woodColor, roughness: 0.78 });
  const metalMat = new THREE.MeshStandardMaterial({ color: metalColor, roughness: 0.28, metalness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ad46', roughness: 0.26, metalness: 0.88 });

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.15, 0.078), woodMat);
  grip.position.set(0, -0.068, 0.05);
  grip.rotation.x = 0.42;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.058, barrelLen * 0.7), woodMat);
  body.position.set(0, -0.005, -barrelLen * 0.22);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(barrelRad, barrelRad * 1.15, barrelLen, 10), metalMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.025, -barrelLen * 0.45);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(barrelRad * 1.25, barrelRad * 1.25, 0.026, 10), brassMat);
  band.rotation.x = Math.PI / 2;
  band.position.set(0, 0.025, -barrelLen * 0.25);
  const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.06, 0.03), metalMat);
  hammer.position.set(0.032, 0.055, -0.01);
  hammer.rotation.x = -0.35;
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 7), brassMat);
  pommel.position.set(0, -0.135, 0.085);
  g.add(grip, body, barrel, band, hammer, pommel);

  if (flareTip) {
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(barrelRad * 2.15, barrelRad * 1.05, 0.11, 12), brassMat);
    bell.rotation.x = Math.PI / 2;
    bell.position.set(0, 0.025, -barrelLen * 0.94);
    const bore = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRad * 1.65, barrelRad * 1.65, 0.02, 10),
      new THREE.MeshStandardMaterial({ color: '#141618', roughness: 0.95 })
    );
    bore.rotation.x = Math.PI / 2;
    bore.position.set(0, 0.025, -barrelLen * 0.99);
    g.add(bell, bore);
  }
  return g;
}

function buildPistolMesh(
  id: 'pistol_dual' | 'pistol_blunderbuss' | 'pistol_musket' | 'pistol_flare' | 'pistol_hand_cannon'
): THREE.Group {
  const g = new THREE.Group();
  if (id === 'pistol_dual') {
    const pRight = buildSingleFlintlock('#7c4c24', '#a4b2be', 0.34, 0.022);
    pRight.position.set(0.06, 0.01, -0.08);
    pRight.rotation.y = 0.04;
    const pLeft = buildSingleFlintlock('#633b1c', '#82909c', 0.34, 0.022);
    pLeft.position.set(-0.22, -0.01, -0.1);
    pLeft.rotation.y = -0.08;
    g.add(pRight, pLeft);
  } else if (id === 'pistol_blunderbuss') {
    const bb = buildSingleFlintlock('#7a4822', '#8f9aa3', 0.38, 0.032, true);
    bb.position.set(0.0, -0.01, -0.08);
    g.add(bb);
  } else if (id === 'pistol_musket') {
    const mk = buildSingleFlintlock('#693e1e', '#93a0ab', 0.72, 0.02);
    const sight = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.028, 0.02),
      new THREE.MeshStandardMaterial({ color: '#e2b64d', metalness: 0.9, roughness: 0.25 })
    );
    sight.position.set(0, 0.056, -0.66);
    mk.add(sight);
    mk.position.set(0.02, -0.01, 0.02);
    g.add(mk);
  } else if (id === 'pistol_flare') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#dc4a1c', roughness: 0.36, metalness: 0.25 });
    const gripMat = new THREE.MeshStandardMaterial({ color: '#2b3138', roughness: 0.85 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#e2b84a', roughness: 0.28, metalness: 0.88 });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.28, 12), bodyMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.035, -0.2);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.16, 0.08), gripMat);
    grip.position.set(0, -0.06, -0.03);
    grip.rotation.x = 0.28;
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.085, 8), brassMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, -0.005, -0.14);
    const flareGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: '#ffe57a', emissive: '#ff6600', emissiveIntensity: 2.0 })
    );
    flareGlow.rotation.x = Math.PI / 2;
    flareGlow.position.set(0, 0.035, -0.34);
    flareGlow.userData.pulse = 'emissive';
    g.add(barrel, grip, hinge, flareGlow);
  } else {
    // pistol_hand_cannon
    const ironMat = new THREE.MeshStandardMaterial({ color: '#3b4248', roughness: 0.38, metalness: 0.86 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#d8a63c', roughness: 0.26, metalness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#6b3e1b', roughness: 0.8 });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.44, 12), ironMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.02, -0.22);
    for (const bz of [-0.08, -0.24, -0.4]) {
      const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.034, 12), goldMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(0, 0.02, bz);
      g.add(hoop);
    }
    const bore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10),
      new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.95 })
    );
    bore.rotation.x = Math.PI / 2;
    bore.position.set(0, 0.02, -0.43);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.17, 0.095), woodMat);
    grip.position.set(0, -0.08, -0.02);
    grip.rotation.x = 0.34;
    const fuse = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 6, 6),
      new THREE.MeshStandardMaterial({ color: '#ffae33', emissive: '#ff4800', emissiveIntensity: 2.2 })
    );
    fuse.position.set(0, 0.095, -0.05);
    fuse.userData.pulse = 'emissive';
    g.add(tube, bore, grip, fuse);
  }
  return g;
}

function buildWarMachineMesh(
  id: 'wm_ballista' | 'wm_catapult' | 'wm_flamethrower' | 'wm_mortar' | 'wm_tesla'
): THREE.Group {
  const g = new THREE.Group();
  const oakMat = new THREE.MeshStandardMaterial({ color: '#754822', roughness: 0.82 });
  const darkOak = new THREE.MeshStandardMaterial({ color: '#472a13', roughness: 0.85 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#485159', roughness: 0.34, metalness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#aebac4', roughness: 0.22, metalness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d49d38', roughness: 0.28, metalness: 0.88 });

  if (id === 'wm_ballista') {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.62), oakMat);
    rail.position.set(0, -0.02, -0.22);
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.048, 0.055), darkOak);
    leftArm.position.set(-0.2, 0.01, -0.44);
    leftArm.rotation.y = 0.28;
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.048, 0.055), darkOak);
    rightArm.position.set(0.2, 0.01, -0.44);
    rightArm.rotation.y = -0.28;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 6), steelMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, 0.038, -0.34);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.11, 4), steelMat);
    head.rotation.x = -Math.PI / 2;
    head.position.set(0, 0.038, -0.66);
    for (const sx of [-0.1, 0.1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.026, 10), ironMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, -0.07, -0.18);
      g.add(wheel);
    }
    g.add(rail, leftArm, rightArm, bolt, head);
    g.position.set(-0.04, -0.02, 0.02);
  } else if (id === 'wm_catapult') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.44), oakMat);
    base.position.set(0, -0.09, -0.2);
    for (const sx of [-0.11, 0.11]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.16, 0.06), darkOak);
      side.position.set(sx, -0.01, -0.26);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.028, 10), darkOak);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx * 1.45, -0.1, -0.2);
      g.add(side, wheel);
    }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.044, 0.38), oakMat);
    arm.position.set(0, 0.05, -0.12);
    arm.rotation.x = -0.58;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.048, 0.05, 8), darkOak);
    cup.position.set(0, 0.16, 0.02);
    const boulder = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.065, 0),
      new THREE.MeshStandardMaterial({ color: '#8f969c', roughness: 0.9, flatShading: true })
    );
    boulder.position.set(0, 0.21, 0.02);
    g.add(base, arm, cup, boulder);
    g.position.set(-0.04, -0.02, -0.04);
  } else if (id === 'wm_flamethrower') {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.28, 12), brassMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, -0.02, -0.14);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.28, 10), ironMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(0, 0.015, -0.4);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.05, 10), brassMat);
    shield.rotation.x = Math.PI / 2;
    shield.position.set(0, 0.015, -0.52);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.15, 0.07), darkOak);
    grip.position.set(0, -0.11, -0.05);
    grip.rotation.x = 0.24;
    const flameOuter = new THREE.Mesh(
      new THREE.ConeGeometry(0.058, 0.16, 7),
      new THREE.MeshStandardMaterial({ color: '#ff5d00', emissive: '#ff4200', emissiveIntensity: 2.3 })
    );
    flameOuter.rotation.x = -Math.PI / 2;
    flameOuter.position.set(0, 0.015, -0.61);
    flameOuter.userData.pulse = 'flame';
    const flameCore = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.09, 6),
      new THREE.MeshStandardMaterial({ color: '#fff0a0', emissive: '#ffae22', emissiveIntensity: 2.5 })
    );
    flameCore.rotation.x = -Math.PI / 2;
    flameCore.position.set(0, 0.015, -0.58);
    g.add(tank, nozzle, shield, grip, flameOuter, flameCore);
    g.position.set(-0.02, 0.0, -0.02);
  } else if (id === 'wm_mortar') {
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.36), oakMat);
    carriage.position.set(0, -0.1, -0.18);
    for (const sx of [-0.14, 0.14]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.03, 10), ironMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, -0.1, -0.16);
      g.add(wheel);
    }
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.34, 12), ironMat);
    tube.rotation.x = Math.PI * 0.28;
    tube.position.set(0, 0.02, -0.22);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 0.036, 12), brassMat);
    band.rotation.x = Math.PI * 0.28;
    band.position.set(0, 0.08, -0.29);
    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 6, 6),
      new THREE.MeshStandardMaterial({ color: '#ffbb33', emissive: '#ff4800', emissiveIntensity: 2.4 })
    );
    ember.position.set(0, -0.01, -0.04);
    ember.userData.pulse = 'emissive';
    g.add(carriage, tube, band, ember);
    g.position.set(-0.04, -0.02, -0.04);
  } else {
    // wm_tesla
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.32), ironMat);
    body.position.set(0, -0.01, -0.12);
    const copperMat = new THREE.MeshStandardMaterial({ color: '#c47436', roughness: 0.28, metalness: 0.88 });
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.072 - i * 0.008, 0.014, 7, 14), copperMat);
      coil.position.set(0, 0.0, -0.32 - i * 0.085);
      g.add(coil);
    }
    const coreMat = new THREE.MeshStandardMaterial({
      color: '#9cf7ff',
      emissive: '#22dcff',
      emissiveIntensity: 2.5,
      roughness: 0.1,
    });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.28, 8), coreMat);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(0, 0.0, -0.42);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), coreMat);
    orb.position.set(0, 0.0, -0.58);
    orb.userData.pulse = 'emissive';
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.14, 0.075), darkOak);
    grip.position.set(0, -0.11, -0.02);
    grip.rotation.x = 0.22;
    g.add(body, rod, orb, grip);
    g.position.set(-0.02, 0.0, -0.02);
  }
  return g;
}

function buildMeleeWeaponMesh(
  id: 'weapon_halberd' | 'weapon_warhammer' | 'weapon_katana' | 'weapon_scythe' | 'weapon_trident'
): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4220', roughness: 0.78 });
  const darkWood = new THREE.MeshStandardMaterial({ color: '#3b2618', roughness: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#c4d0da', roughness: 0.2, metalness: 0.92 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: '#58636d', roughness: 0.3, metalness: 0.88 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#dfae3f', roughness: 0.24, metalness: 0.9 });

  if (id === 'weapon_halberd') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.96, 8), woodMat);
    pole.position.y = 0.12;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.08, 8), goldMat);
    collar.position.y = 0.48;
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 4), steelMat);
    spearTip.position.y = 0.68;
    const axeShape = new THREE.Shape();
    axeShape.moveTo(0, 0.12);
    axeShape.quadraticCurveTo(0.18, 0.04, 0.15, -0.14);
    axeShape.quadraticCurveTo(0.08, -0.08, 0, -0.08);
    axeShape.closePath();
    const axe = new THREE.Mesh(
      new THREE.ExtrudeGeometry(axeShape, { depth: 0.016, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }),
      steelMat
    );
    axe.position.set(0.012, 0.46, -0.008);
    const fluke = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.13, 4), darkSteel);
    fluke.rotation.z = Math.PI / 2;
    fluke.position.set(-0.075, 0.48, 0);
    g.add(pole, collar, spearTip, axe, fluke);
    g.rotation.set(-0.42, -0.25, 0.14);
    g.position.set(0.04, -0.14, -0.08);
  } else if (id === 'weapon_warhammer') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.72, 8), darkWood);
    shaft.position.y = 0.08;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.12), darkSteel);
    head.position.y = 0.38;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.145, 0.135), goldMat);
    band.position.y = 0.38;
    for (const sx of [-0.145, 0.145]) {
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.032, 6), steelMat);
      face.rotation.z = Math.PI / 2;
      face.position.set(sx, 0.38, 0);
      g.add(face);
    }
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), steelMat);
    spike.position.y = 0.49;
    g.add(shaft, head, band, spike);
    g.rotation.set(-0.38, -0.28, 0.18);
    g.position.set(0.04, -0.12, -0.08);
  } else if (id === 'weapon_katana') {
    const bladeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(0, 0.32, -0.014),
      new THREE.Vector3(0, 0.68, -0.048),
    ]);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(bladeCurve, 14, 0.016, 4, false), steelMat);
    blade.scale.set(0.32, 1, 1.45);
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.016, 12), goldMat);
    tsuba.position.y = 0.01;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.019, 0.021, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: '#8f1b1b', roughness: 0.78 })
    );
    handle.position.y = -0.12;
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.03, 8), goldMat);
    pommel.position.y = -0.24;
    g.add(blade, tsuba, handle, pommel);
    g.rotation.set(-0.55, -0.32, 0.18);
    g.position.set(0.04, -0.08, -0.08);
  } else if (id === 'weapon_scythe') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.96, 8), darkWood);
    shaft.position.y = 0.1;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.06, 8), darkSteel);
    collar.position.y = 0.54;
    const scShape = new THREE.Shape();
    scShape.moveTo(0, 0.04);
    scShape.quadraticCurveTo(-0.28, 0.1, -0.46, -0.14);
    scShape.quadraticCurveTo(-0.26, -0.04, 0, -0.04);
    scShape.closePath();
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(scShape, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }),
      darkSteel
    );
    blade.position.set(0, 0.54, -0.007);
    const glowEdge = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.008, 5, 16, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: '#c88dff', emissive: '#8f30ff', emissiveIntensity: 1.5 })
    );
    glowEdge.position.set(-0.18, 0.36, 0);
    glowEdge.rotation.z = Math.PI * 0.25;
    glowEdge.userData.pulse = 'emissive';
    g.add(shaft, collar, blade, glowEdge);
    g.rotation.set(-0.34, 0.42, 0.22);
    g.position.set(0.04, -0.16, -0.08);
  } else {
    // weapon_trident
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.94, 8), goldMat);
    shaft.position.y = 0.1;
    const wrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: '#1a8b82', roughness: 0.72 })
    );
    wrap.position.y = -0.04;
    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.032), goldMat);
    crossbar.position.y = 0.52;
    const aquaMat = new THREE.MeshStandardMaterial({
      color: '#5cf7e2',
      emissive: '#14b8a6',
      emissiveIntensity: 1.2,
      roughness: 0.18,
      metalness: 0.5,
    });
    const centerProng = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.26, 5), aquaMat);
    centerProng.position.y = 0.67;
    centerProng.userData.pulse = 'emissive';
    for (const sx of [-0.1, 0.1]) {
      const sideStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 6), goldMat);
      sideStem.position.set(sx, 0.58, 0);
      const sideTip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.13, 4), aquaMat);
      sideTip.position.set(sx, 0.68, 0);
      g.add(sideStem, sideTip);
    }
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), aquaMat);
    jewel.position.set(0, 0.52, 0.024);
    g.add(shaft, wrap, crossbar, centerProng, jewel);
    g.rotation.set(-0.56, -0.22, 0.12);
    g.position.set(0.04, -0.14, -0.08);
  }
  return g;
}

export function createNewHeldWeaponMesh(id: ItemId): THREE.Group | null {
  switch (id) {
    case 'shield_wood':
    case 'shield_iron':
    case 'shield_spiked':
    case 'shield_aegis':
    case 'shield_dragon':
      return buildShieldMesh(id);
    case 'bow_recurve':
    case 'bow_long':
    case 'bow_obsidian':
      return buildBowMesh(id);
    case 'crossbow_heavy':
    case 'crossbow_repeat':
      return buildCrossbowMesh(id);
    case 'pistol_dual':
    case 'pistol_blunderbuss':
    case 'pistol_musket':
    case 'pistol_flare':
    case 'pistol_hand_cannon':
      return buildPistolMesh(id);
    case 'wm_ballista':
    case 'wm_catapult':
    case 'wm_flamethrower':
    case 'wm_mortar':
    case 'wm_tesla':
      return buildWarMachineMesh(id);
    case 'weapon_halberd':
    case 'weapon_warhammer':
    case 'weapon_katana':
    case 'weapon_scythe':
    case 'weapon_trident':
      return buildMeleeWeaponMesh(id);
    default:
      return null;
  }
}

export function animateHeldWeapon(root: THREE.Object3D, elapsed: number): void {
  root.traverse((obj) => {
    const tag = obj.userData?.pulse;
    if (tag === 'emissive' && obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
      obj.material.emissiveIntensity = 1.45 + Math.sin(elapsed * 5.2) * 0.45;
    } else if (tag === 'flame' && obj instanceof THREE.Mesh) {
      const f = 0.85 + Math.sin(elapsed * 22) * 0.16 + Math.cos(elapsed * 37) * 0.08;
      obj.scale.set(0.95 + Math.sin(elapsed * 19) * 0.08, f, 0.95 + Math.cos(elapsed * 17) * 0.08);
    }
  });
}
