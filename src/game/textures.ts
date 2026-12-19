import * as THREE from 'three';

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAniso: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAniso || 1);
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ProceduralTextures {
  rock: THREE.CanvasTexture;
  oreCoal: THREE.CanvasTexture;
  oreCopper: THREE.CanvasTexture;
  oreIron: THREE.CanvasTexture;
  oreGold: THREE.CanvasTexture;
  oreSulfur: THREE.CanvasTexture;
  oreObsidian: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  stoneBrick: THREE.CanvasTexture;
  metalSheet: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  farmland: THREE.CanvasTexture;
  doorWood: THREE.CanvasTexture;
  dispose: () => void;
}

function createOreTexture(
  baseHex: string,
  veinHex: string,
  highlightHex: string,
  seed: number,
  maxAniso: number
): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size);
  const rand = seededRand(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Rock facets
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 32;
    const shade = Math.floor(96 + rand() * 34);
    ctx.fillStyle = `rgba(${shade}, ${shade - 3}, ${shade - 8}, 0.25)`;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    for (let k = 1; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + rand() * 0.4;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Distinct ore nuggets & crystal veins
  for (let i = 0; i < 36; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 7 + rand() * 17;
    const ry = 5 + rand() * 12;
    const rot = rand() * Math.PI;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Dark socket shadow
    ctx.fillStyle = 'rgba(30, 26, 22, 0.55)';
    ctx.beginPath();
    ctx.ellipse(2, 2, rx + 2, ry + 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main ore body
    ctx.fillStyle = veinHex;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.lineTo(-rx * 0.3, -ry);
    ctx.lineTo(rx * 0.5, -ry * 0.7);
    ctx.lineTo(rx, ry * 0.1);
    ctx.lineTo(rx * 0.2, ry);
    ctx.lineTo(-rx * 0.6, ry * 0.6);
    ctx.closePath();
    ctx.fill();

    // Specular facet highlight
    ctx.fillStyle = highlightHex;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.45, -ry * 0.2);
    ctx.lineTo(-rx * 0.1, -ry * 0.72);
    ctx.lineTo(rx * 0.38, -ry * 0.35);
    ctx.lineTo(0, ry * 0.05);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  return finalizeTexture(c, 1.5, 1.5, maxAniso);
}

export function createProceduralTextures(maxAniso: number): ProceduralTextures {
  // Rock texture
  const [rockC, rockCtx] = makeCanvas(256);
  const rr = seededRand(101);
  rockCtx.fillStyle = '#7e786f';
  rockCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 110; i++) {
    const x = rr() * 256;
    const y = rr() * 256;
    const r = 10 + rr() * 28;
    const l = Math.floor(96 + rr() * 52);
    rockCtx.fillStyle = `rgba(${l}, ${l - 4}, ${l - 10}, 0.28)`;
    rockCtx.beginPath();
    rockCtx.arc(x, y, r, 0, Math.PI * 2);
    rockCtx.fill();
  }
  for (let i = 0; i < 24; i++) {
    rockCtx.strokeStyle = 'rgba(42, 38, 34, 0.22)';
    rockCtx.lineWidth = 1.5;
    rockCtx.beginPath();
    const x = rr() * 256;
    const y = rr() * 256;
    rockCtx.moveTo(x, y);
    rockCtx.lineTo(x + (rr() - 0.5) * 60, y + (rr() - 0.5) * 40);
    rockCtx.stroke();
  }
  const rock = finalizeTexture(rockC, 2, 2, maxAniso);

  // Ore textures
  const oreCoal = createOreTexture('#625e57', '#1f2226', '#464d56', 155, maxAniso);
  const oreCopper = createOreTexture('#726c63', '#c86a34', '#f0a672', 202, maxAniso);
  const oreIron = createOreTexture('#6d6964', '#97a4b0', '#d5e0ea', 303, maxAniso);
  const oreGold = createOreTexture('#6e685e', '#dfb034', '#ffea8a', 404, maxAniso);
  const oreSulfur = createOreTexture('#5c584e', '#d6b629', '#fff07c', 455, maxAniso);
  const oreObsidian = createOreTexture('#35313b', '#221436', '#8d5ce6', 488, maxAniso);

  // Wood planks (building)
  const [woodC, woodCtx] = makeCanvas(256);
  const wr = seededRand(505);
  woodCtx.fillStyle = '#b4824c';
  woodCtx.fillRect(0, 0, 256, 256);
  const plankH = 32;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const tone = Math.floor((wr() - 0.5) * 26);
    woodCtx.fillStyle = `rgb(${178 + tone}, ${128 + Math.floor(tone * 0.7)}, ${75 + Math.floor(tone * 0.45)})`;
    woodCtx.fillRect(0, y, 256, plankH - 2);
    // Grain streaks
    woodCtx.strokeStyle = 'rgba(92, 58, 28, 0.2)';
    woodCtx.lineWidth = 1.2;
    for (let g = 0; g < 6; g++) {
      const gy = y + 4 + wr() * (plankH - 8);
      woodCtx.beginPath();
      woodCtx.moveTo(0, gy);
      woodCtx.bezierCurveTo(85, gy + (wr() - 0.5) * 5, 170, gy + (wr() - 0.5) * 5, 256, gy);
      woodCtx.stroke();
    }
    // Seam
    woodCtx.fillStyle = 'rgba(62, 38, 18, 0.55)';
    woodCtx.fillRect(0, y + plankH - 2, 256, 2);
    // Vertical joint
    const jx = Math.floor(((row * 79 + 40) % 210) + 20);
    woodCtx.fillRect(jx, y, 2, plankH);
    // Nail dots
    woodCtx.fillStyle = 'rgba(48, 34, 22, 0.55)';
    woodCtx.fillRect(jx - 6, y + 6, 3, 3);
    woodCtx.fillRect(jx - 6, y + plankH - 10, 3, 3);
    woodCtx.fillRect(jx + 5, y + 6, 3, 3);
    woodCtx.fillRect(jx + 5, y + plankH - 10, 3, 3);
  }
  const woodPlank = finalizeTexture(woodC, 1, 1, maxAniso);

  // Stone brick (building)
  const [stoneC, stoneCtx] = makeCanvas(256);
  const sr = seededRand(606);
  stoneCtx.fillStyle = '#5a5650';
  stoneCtx.fillRect(0, 0, 256, 256);
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 8; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < 5; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      const v = Math.floor(126 + (sr() - 0.5) * 32);
      stoneCtx.fillStyle = `rgb(${v}, ${v - 3}, ${v - 7})`;
      stoneCtx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      stoneCtx.fillStyle = 'rgba(255,250,242,0.1)';
      stoneCtx.fillRect(x + 2, y + 2, bw - 4, 3);
      stoneCtx.fillStyle = 'rgba(30,28,24,0.18)';
      stoneCtx.fillRect(x + 2, y + bh - 5, bw - 4, 3);
    }
  }
  const stoneBrick = finalizeTexture(stoneC, 1, 1, maxAniso);

  // Metal sheet (building)
  const [metalC, metalCtx] = makeCanvas(256);
  metalCtx.fillStyle = '#6f7c87';
  metalCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 16) {
    metalCtx.fillStyle = i % 32 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(20,28,36,0.08)';
    metalCtx.fillRect(i, 0, 8, 256);
  }
  // Panel frame & rivets
  metalCtx.strokeStyle = 'rgba(32, 40, 48, 0.6)';
  metalCtx.lineWidth = 4;
  metalCtx.strokeRect(4, 4, 248, 248);
  metalCtx.strokeRect(4, 128, 248, 124);
  metalCtx.fillStyle = '#9aa8b4';
  const rivetPos = [16, 64, 128, 192, 240];
  for (const rx of rivetPos) {
    for (const ry of [16, 118, 140, 240]) {
      metalCtx.beginPath();
      metalCtx.arc(rx, ry, 3, 0, Math.PI * 2);
      metalCtx.fill();
    }
  }
  const metalSheet = finalizeTexture(metalC, 1, 1, maxAniso);

  // Bark
  const [barkC, barkCtx] = makeCanvas(128);
  const br = seededRand(707);
  barkCtx.fillStyle = '#6e4e34';
  barkCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 42; i++) {
    const x = br() * 128;
    const w = 2 + br() * 5;
    barkCtx.fillStyle = br() > 0.5 ? 'rgba(54,36,22,0.4)' : 'rgba(130,96,66,0.28)';
    barkCtx.fillRect(x, 0, w, 128);
  }
  const bark = finalizeTexture(barkC, 1, 2, maxAniso);

  // Farmland tilled soil
  const [farmC, farmCtx] = makeCanvas(256);
  const fr = seededRand(808);
  farmCtx.fillStyle = '#5c3f28';
  farmCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const y = r * 32;
    farmCtx.fillStyle = '#472f1c';
    farmCtx.fillRect(0, y, 256, 10);
    farmCtx.fillStyle = '#6e4d32';
    farmCtx.fillRect(0, y + 10, 256, 14);
    farmCtx.fillStyle = '#7c593c';
    farmCtx.fillRect(0, y + 13, 256, 5);
  }
  for (let i = 0; i < 120; i++) {
    farmCtx.fillStyle = fr() > 0.5 ? 'rgba(36,22,12,0.28)' : 'rgba(135,102,70,0.2)';
    farmCtx.fillRect(fr() * 256, fr() * 256, 3, 3);
  }
  const farmland = finalizeTexture(farmC, 1, 1, maxAniso);

  // Door wood
  const [doorC, doorCtx] = makeCanvas(128);
  doorCtx.fillStyle = '#8b5c34';
  doorCtx.fillRect(0, 0, 128, 128);
  for (let col = 0; col < 4; col++) {
    doorCtx.fillStyle = col % 2 === 0 ? '#936238' : '#80532e';
    doorCtx.fillRect(col * 32, 0, 30, 128);
    doorCtx.fillStyle = '#4f3119';
    doorCtx.fillRect(col * 32 + 30, 0, 2, 128);
  }
  doorCtx.fillStyle = '#623d20';
  doorCtx.fillRect(0, 18, 128, 12);
  doorCtx.fillRect(0, 98, 128, 12);
  const doorWood = finalizeTexture(doorC, 1, 1, maxAniso);

  return {
    rock,
    oreCoal,
    oreCopper,
    oreIron,
    oreGold,
    oreSulfur,
    oreObsidian,
    woodPlank,
    stoneBrick,
    metalSheet,
    bark,
    farmland,
    doorWood,
    dispose: () => {
      rock.dispose();
      oreCoal.dispose();
      oreCopper.dispose();
      oreIron.dispose();
      oreGold.dispose();
      oreSulfur.dispose();
      oreObsidian.dispose();
      woodPlank.dispose();
      stoneBrick.dispose();
      metalSheet.dispose();
      bark.dispose();
      farmland.dispose();
      doorWood.dispose();
    },
  };
}
