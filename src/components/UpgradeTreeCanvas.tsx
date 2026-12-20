import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ZoomIn,
  ZoomOut,
  Crosshair,
  Lock,
  CheckCircle2,
  ArrowUpCircle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { HudSnapshot, UpgradeBranchId, UpgradeId } from '../game/types';
import {
  UPGRADE_BRANCHES,
  UPGRADE_EDGES,
  UPGRADE_NODES,
  UPGRADE_NODE_MAP,
  TOTAL_UPGRADE_NODE_TARGET,
  canUnlockUpgrade,
  computeUpgradeBonuses,
  type UpgradeNodeDef,
  type UpgradeStatKey,
} from '../game/upgrades';

interface UpgradeTreeCanvasProps {
  snap: HudSnapshot;
  onUnlockUpgrade?: (id: UpgradeId) => void;
}

const WORLD_BOUND = 2480;
const MIN_ZOOM = 0.13;
const MAX_ZOOM = 5.5;

const BRANCH_COLOR_MAP: Record<UpgradeBranchId, string> = Object.fromEntries(
  UPGRADE_BRANCHES.map((b) => [b.id, b.accentHex])
) as Record<UpgradeBranchId, string>;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Crisp vector icons drawn right inside every upgrade node (zero text clutter!)
function drawStatIcon(
  ctx: CanvasRenderingContext2D,
  statKey: UpgradeStatKey,
  x: number,
  y: number,
  s: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.1, s * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (statKey) {
    case 'maxHp':
    case 'hpRegenMult':
    case 'lifesteal': {
      // Heart
      ctx.beginPath();
      ctx.moveTo(0, s * 0.72);
      ctx.bezierCurveTo(-s * 0.95, s * 0.1, -s * 0.9, -s * 0.75, 0, -s * 0.25);
      ctx.bezierCurveTo(s * 0.9, -s * 0.75, s * 0.95, s * 0.1, 0, s * 0.72);
      ctx.fill();
      break;
    }
    case 'damageMult':
    case 'swingSpeedMult':
    case 'executeBonus': {
      // Sword
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, s * 0.65);
      ctx.lineTo(s * 0.65, -s * 0.65);
      ctx.moveTo(-s * 0.45, s * 0.1);
      ctx.lineTo(-s * 0.1, s * 0.45);
      ctx.stroke();
      break;
    }
    case 'critChanceBonus':
    case 'critMult':
    case 'xpGainMult': {
      // 4-point spark/star
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(s * 0.22, -s * 0.22);
      ctx.lineTo(s * 0.8, 0);
      ctx.lineTo(s * 0.22, s * 0.22);
      ctx.lineTo(0, s * 0.8);
      ctx.lineTo(-s * 0.22, s * 0.22);
      ctx.lineTo(-s * 0.8, 0);
      ctx.lineTo(-s * 0.22, -s * 0.22);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'buildMaxHpMult':
    case 'noBleedOnBlock':
    case 'thorns': {
      // Shield
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.lineTo(s * 0.62, -s * 0.42);
      ctx.lineTo(s * 0.5, s * 0.25);
      ctx.lineTo(0, s * 0.78);
      ctx.lineTo(-s * 0.5, s * 0.25);
      ctx.lineTo(-s * 0.62, -s * 0.42);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'pistolDmgMult':
    case 'quickdraw': {
      // Crosshair
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.moveTo(-s * 0.8, 0); ctx.lineTo(-s * 0.3, 0);
      ctx.moveTo(s * 0.3, 0); ctx.lineTo(s * 0.8, 0);
      ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, -s * 0.3);
      ctx.moveTo(0, s * 0.3); ctx.lineTo(0, s * 0.8);
      ctx.stroke();
      break;
    }
    case 'bowDmgMult': {
      // Bow + arrow
      ctx.beginPath();
      ctx.arc(-s * 0.15, 0, s * 0.62, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, 0);
      ctx.lineTo(s * 0.72, 0);
      ctx.stroke();
      break;
    }
    case 'cannonDmgMult':
    case 'hullRegen': {
      // Cannonball / Anchor ring
      ctx.beginPath();
      ctx.arc(0, s * 0.05, s * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.32, -s * 0.45);
      ctx.lineTo(s * 0.65, -s * 0.75);
      ctx.stroke();
      break;
    }
    case 'boatSpeedMult':
    case 'tailwind': {
      // Sail triangle
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.lineTo(s * 0.62, s * 0.38);
      ctx.lineTo(0, s * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.6);
      ctx.lineTo(s * 0.65, s * 0.6);
      ctx.stroke();
      break;
    }
    case 'coldLossMult': {
      // Snowflake crystal
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75); ctx.lineTo(0, s * 0.75);
      ctx.moveTo(-s * 0.65, -s * 0.38); ctx.lineTo(s * 0.65, s * 0.38);
      ctx.moveTo(-s * 0.65, s * 0.38); ctx.lineTo(s * 0.65, -s * 0.38);
      ctx.stroke();
      break;
    }
    case 'thirstDrainMult':
    case 'oxygenDrainMult':
    case 'bleedMult': {
      // Water/blood droplet
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.quadraticCurveTo(s * 0.7, s * 0.1, 0, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.7, s * 0.1, 0, -s * 0.75);
      ctx.fill();
      break;
    }
    case 'coalCostMult': {
      // Flame
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.quadraticCurveTo(s * 0.72, -s * 0.05, 0, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.72, -s * 0.05, 0, -s * 0.78);
      ctx.stroke();
      break;
    }
    case 'gatherMult':
    case 'taskSpeedBonus': {
      // Pickaxe T
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, -s * 0.32);
      ctx.quadraticCurveTo(0, -s * 0.85, s * 0.62, -s * 0.32);
      ctx.moveTo(0, -s * 0.52);
      ctx.lineTo(0, s * 0.72);
      ctx.stroke();
      break;
    }
    case 'treasureBonusMult':
    case 'doubleDropChance': {
      // Diamond gem
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.lineTo(s * 0.62, 0);
      ctx.lineTo(0, s * 0.72);
      ctx.lineTo(-s * 0.62, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'glideSinkMult':
    case 'evasion':
    case 'horseSpeedMult': {
      // Wing / double chevron speed
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, -s * 0.45);
      ctx.lineTo(s * 0.05, 0);
      ctx.lineTo(-s * 0.6, s * 0.45);
      ctx.moveTo(s * 0.05, -s * 0.45);
      ctx.lineTo(s * 0.7, 0);
      ctx.lineTo(s * 0.05, s * 0.45);
      ctx.stroke();
      break;
    }
    case 'staminaCostMult': {
      // Lightning bolt
      ctx.beginPath();
      ctx.moveTo(s * 0.2, -s * 0.78);
      ctx.lineTo(-s * 0.42, s * 0.06);
      ctx.lineTo(s * 0.05, s * 0.06);
      ctx.lineTo(-s * 0.2, s * 0.78);
      ctx.lineTo(s * 0.42, -s * 0.06);
      ctx.lineTo(-s * 0.05, -s * 0.06);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'blueprintSpeedMult':
    case 'blueprintRefund': {
      // Blueprint grid square
      ctx.strokeRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24);
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, 0); ctx.lineTo(s * 0.62, 0);
      ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, s * 0.62);
      ctx.stroke();
      break;
    }
    case 'bossDmgMult': {
      // Crown
      ctx.beginPath();
      ctx.moveTo(-s * 0.68, s * 0.5);
      ctx.lineTo(-s * 0.68, -s * 0.35);
      ctx.lineTo(-s * 0.25, s * 0.05);
      ctx.lineTo(0, -s * 0.62);
      ctx.lineTo(s * 0.25, s * 0.05);
      ctx.lineTo(s * 0.68, -s * 0.35);
      ctx.lineTo(s * 0.68, s * 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'fireResistMult': {
      // Flame inside shield arc
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.quadraticCurveTo(s * 0.66, -s * 0.05, 0, s * 0.72);
      ctx.quadraticCurveTo(-s * 0.66, -s * 0.05, 0, -s * 0.72);
      ctx.fill();
      break;
    }
    case 'nightSpeedMult': {
      // Crescent moon
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.62, Math.PI * 0.25, Math.PI * 1.75);
      ctx.quadraticCurveTo(s * 0.08, 0, Math.cos(Math.PI * 0.25) * s * 0.62, Math.sin(Math.PI * 0.25) * s * 0.62);
      ctx.fill();
      break;
    }
    case 'rainGatherMult': {
      // Twin raindrops
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.62); ctx.lineTo(-s * 0.5, s * 0.22);
      ctx.moveTo(s * 0.3, -s * 0.32); ctx.lineTo(s * 0.1, s * 0.56);
      ctx.stroke();
      break;
    }
    case 'woundHealMult':
    default: {
      // Medical plus / cross
      ctx.beginPath();
      ctx.moveTo(-s * 0.58, 0); ctx.lineTo(s * 0.58, 0);
      ctx.moveTo(0, -s * 0.58); ctx.lineTo(0, s * 0.58);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

const BG_STARS = Array.from({ length: 180 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 1.4) * 43758.5453;
  const s3 = Math.sin(i * 41.123 + 3.7) * 43758.5453;
  return {
    x: ((s1 - Math.floor(s1)) - 0.5) * WORLD_BOUND * 2.5,
    y: ((s2 - Math.floor(s2)) - 0.5) * WORLD_BOUND * 2.5,
    r: 0.9 + (s3 - Math.floor(s3)) * 1.9,
    a: 0.08 + (s3 - Math.floor(s3)) * 0.24,
  };
});

export const UpgradeTreeCanvas: React.FC<UpgradeTreeCanvasProps> = ({
  snap,
  onUnlockUpgrade,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedId, setSelectedId] = useState<UpgradeId>('u_0_0');
  const [hoveredId, setHoveredId] = useState<UpgradeId | null>(null);
  const [hoverScreen, setHoverScreen] = useState<{ x: number; y: number } | null>(null);
  const [activeBranch, setActiveBranch] = useState<UpgradeBranchId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCursor, setSearchCursor] = useState(0);
  const [zoomDisplay, setZoomDisplay] = useState(32);

  const camRef = useRef({
    x: 0,
    y: 0,
    zoom: 0.32,
    tx: 0,
    ty: 0,
    tz: 0.32,
  });
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
  });
  const miniDragRef = useRef(false);
  const hoveredRef = useRef<UpgradeId | null>(null);
  const selectedRef = useRef<UpgradeId>('u_0_0');
  const activeBranchRef = useRef<UpgradeBranchId | 'all'>('all');

  const unlockedSet = useMemo(() => new Set(snap.upgrades.unlocked), [snap.upgrades.unlocked]);
  const unlockedSetRef = useRef(unlockedSet);
  unlockedSetRef.current = unlockedSet;

  const frontierSet = useMemo(() => {
    const set = new Set<UpgradeId>();
    for (const node of UPGRADE_NODES) {
      if (unlockedSet.has(node.id)) continue;
      if (node.parents.length === 0 || node.parents.some((pid) => unlockedSet.has(pid))) {
        set.add(node.id);
      }
    }
    return set;
  }, [unlockedSet]);
  const frontierSetRef = useRef(frontierSet);
  frontierSetRef.current = frontierSet;

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [] as UpgradeNodeDef[];
    const matches: UpgradeNodeDef[] = [];
    for (const node of UPGRADE_NODES) {
      if (
        node.name.toLowerCase().includes(q) ||
        node.bonusSummary.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q)
      ) {
        matches.push(node);
      }
    }
    return matches;
  }, [searchQuery]);

  const searchMatchSet = useMemo(
    () => new Set(searchMatches.map((m) => m.id)),
    [searchMatches]
  );
  const searchMatchSetRef = useRef(searchMatchSet);
  searchMatchSetRef.current = searchMatchSet;

  const bonuses = useMemo(
    () => computeUpgradeBonuses(snap.upgrades.unlocked),
    [snap.upgrades.unlocked]
  );

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);
  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);
  useEffect(() => {
    activeBranchRef.current = activeBranch;
  }, [activeBranch]);

  const focusNode = useCallback((node: UpgradeNodeDef, targetZoom = 1.55) => {
    camRef.current.tx = node.x;
    camRef.current.ty = node.y;
    camRef.current.tz = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
    setSelectedId(node.id);
    setActiveBranch(node.branch);
  }, []);

  const jumpToBranch = useCallback((branchId: UpgradeBranchId | 'all') => {
    setActiveBranch(branchId);
    if (branchId === 'all') {
      camRef.current.tx = 0;
      camRef.current.ty = 0;
      camRef.current.tz = 0.2;
      return;
    }
    const b = UPGRADE_BRANCHES.find((br) => br.id === branchId);
    if (!b) return;
    const dist = 820;
    camRef.current.tx = Math.cos(b.angle) * dist;
    camRef.current.ty = Math.sin(b.angle) * dist;
    camRef.current.tz = 0.72;
    const firstNode = UPGRADE_NODE_MAP[`u_${b.index}_0`];
    if (firstNode) setSelectedId(firstNode.id);
  }, []);

  const handleSearchNext = useCallback(() => {
    if (searchMatches.length === 0) return;
    const nextIdx = (searchCursor + 1) % searchMatches.length;
    setSearchCursor(nextIdx);
    focusNode(searchMatches[nextIdx], 1.75);
  }, [searchMatches, searchCursor, focusNode]);

  useEffect(() => {
    setSearchCursor(0);
    if (searchMatches.length > 0 && searchQuery.trim().length >= 2) {
      focusNode(searchMatches[0], 1.35);
    }
  }, [searchQuery, searchMatches.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const adjustZoom = useCallback((factor: number) => {
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, camRef.current.tz * factor));
    camRef.current.tz = next;
  }, []);

  const centerCore = useCallback(() => {
    camRef.current.tx = 0;
    camRef.current.ty = 0;
    camRef.current.tz = 0.2;
    setActiveBranch('all');
  }, []);

  const screenToWorld = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left - rect.width / 2;
    const sy = clientY - rect.top - rect.height / 2;
    return {
      wx: camRef.current.x + sx / camRef.current.zoom,
      wy: camRef.current.y + sy / camRef.current.zoom,
    };
  }, []);

  const pickNodeAt = useCallback(
    (clientX: number, clientY: number): UpgradeNodeDef | null => {
      const { wx, wy } = screenToWorld(clientX, clientY);
      const basePad = Math.max(14, 18 / camRef.current.zoom);
      let best: UpgradeNodeDef | null = null;
      let bestDistSq = Infinity;
      for (let i = 0; i < UPGRADE_NODES.length; i++) {
        const n = UPGRADE_NODES[i];
        const dx = n.x - wx;
        const dy = n.y - wy;
        const dSq = dx * dx + dy * dy;
        const nodeR = n.tier === 4 ? 22 : n.tier === 3 ? 17 : n.tier === 2 ? 13.5 : 10.5;
        const limit = Math.max(nodeR * 1.15, basePad);
        if (dSq <= limit * limit && dSq < bestDistSq) {
          bestDistSq = dSq;
          best = n;
        }
      }
      return best;
    },
    [screenToWorld]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 800;
    let height = 500;
    let lastZoomDisplay = 32;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(200, Math.floor(rect.width));
      height = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const drawNodeShape = (
      x: number,
      y: number,
      tier: UpgradeNodeDef['tier'],
      r: number
    ) => {
      ctx.beginPath();
      if (tier === 4) {
        for (let i = 0; i < 8; i++) {
          const ang = (Math.PI * i) / 4 - Math.PI / 2;
          const rad = i % 2 === 0 ? r * 1.32 : r * 0.72;
          const px = x + Math.cos(ang) * rad;
          const py = y + Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else if (tier === 3) {
        ctx.moveTo(x, y - r * 1.2);
        ctx.lineTo(x + r * 1.2, y);
        ctx.lineTo(x, y + r * 1.2);
        ctx.lineTo(x - r * 1.2, y);
        ctx.closePath();
      } else if (tier === 2) {
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * i) / 3;
          const px = x + Math.cos(ang) * r * 1.1;
          const py = y + Math.sin(ang) * r * 1.1;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    };

    const renderMinimap = () => {
      const mini = minimapRef.current;
      if (!mini) return;
      const mctx = mini.getContext('2d');
      if (!mctx) return;
      const mw = mini.width;
      const mh = mini.height;
      mctx.fillStyle = 'rgba(14,12,10,0.92)';
      mctx.fillRect(0, 0, mw, mh);

      const scale = mw / (WORLD_BOUND * 2.08);
      const cx = mw / 2;
      const cy = mh / 2;
      const uSet = unlockedSetRef.current;
      const sSet = searchMatchSetRef.current;

      mctx.strokeStyle = 'rgba(245,240,230,0.08)';
      mctx.lineWidth = 1;
      mctx.beginPath();
      mctx.arc(cx, cy, 2240 * scale, 0, Math.PI * 2);
      mctx.stroke();

      for (let i = 0; i < UPGRADE_NODES.length; i++) {
        const n = UPGRADE_NODES[i];
        const px = cx + n.x * scale;
        const py = cy + n.y * scale;
        if (sSet.has(n.id)) {
          mctx.fillStyle = '#5AF2FF';
          mctx.fillRect(px - 1.5, py - 1.5, 3, 3);
        } else if (uSet.has(n.id)) {
          mctx.fillStyle = '#F7DC88';
          mctx.fillRect(px - 1, py - 1, 2.2, 2.2);
        } else {
          mctx.fillStyle = hexToRgba(BRANCH_COLOR_MAP[n.branch], 0.45);
          mctx.fillRect(px, py, 1.4, 1.4);
        }
      }
      mctx.fillStyle = '#F7DC88';
      mctx.fillRect(cx - 2, cy - 2, 4, 4);

      const cam = camRef.current;
      const vw = (width / cam.zoom) * scale;
      const vh = (height / cam.zoom) * scale;
      mctx.strokeStyle = '#F5F0E6';
      mctx.lineWidth = 1.25;
      mctx.strokeRect(cx + cam.x * scale - vw / 2, cy + cam.y * scale - vh / 2, vw, vh);
    };

    const draw = (time: number) => {
      const cam = camRef.current;
      if (!dragRef.current.active) {
        cam.x += (cam.tx - cam.x) * 0.16;
        cam.y += (cam.ty - cam.y) * 0.16;
      }
      cam.zoom += (cam.tz - cam.zoom) * 0.18;

      const zPct = Math.round(cam.zoom * 100);
      if (zPct !== lastZoomDisplay) {
        lastZoomDisplay = zPct;
        setZoomDisplay(zPct);
      }

      const hw = width / 2;
      const hh = height / 2;
      const z = cam.zoom;
      const viewLeft = cam.x - hw / z - 100;
      const viewRight = cam.x + hw / z + 100;
      const viewTop = cam.y - hh / z - 100;
      const viewBottom = cam.y + hh / z + 100;

      const bg = ctx.createRadialGradient(hw, hh, 40, hw, hh, Math.max(width, height) * 0.72);
      bg.addColorStop(0, '#1e1813');
      bg.addColorStop(0.65, '#130f0c');
      bg.addColorStop(1, '#0b0907');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(hw, hh);
      ctx.scale(z, z);
      ctx.translate(-cam.x, -cam.y);

      for (let i = 0; i < BG_STARS.length; i++) {
        const s = BG_STARS[i];
        if (s.x < viewLeft || s.x > viewRight || s.y < viewTop || s.y > viewBottom) continue;
        ctx.fillStyle = `rgba(245,230,200,${s.a})`;
        ctx.fillRect(s.x, s.y, s.r / Math.max(0.5, z), s.r / Math.max(0.5, z));
      }

      ctx.strokeStyle = 'rgba(245,240,230,0.045)';
      ctx.lineWidth = Math.max(1, 1.3 / z);
      for (const rr of [210, 720, 1230, 1740, 2250]) {
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      const branchFilter = activeBranchRef.current;
      const sectorSpan = (Math.PI * 2) / UPGRADE_BRANCHES.length;
      for (const b of UPGRADE_BRANCHES) {
        const edgeAng = b.angle - sectorSpan / 2;
        ctx.strokeStyle =
          branchFilter === b.id
            ? hexToRgba(b.accentHex, 0.28)
            : 'rgba(245,240,230,0.04)';
        ctx.beginPath();
        ctx.moveTo(Math.cos(edgeAng) * 110, Math.sin(edgeAng) * 110);
        ctx.lineTo(Math.cos(edgeAng) * 2380, Math.sin(edgeAng) * 2380);
        ctx.stroke();
      }

      const uSet = unlockedSetRef.current;
      const fSet = frontierSetRef.current;
      const sSet = searchMatchSetRef.current;
      const selId = selectedRef.current;
      const hovId = hoveredRef.current;
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.0055);

      for (const b of UPGRADE_BRANCHES) {
        for (let sIdx = 0; sIdx < 5; sIdx++) {
          const root = UPGRADE_NODE_MAP[`u_${b.index}_${sIdx * 40}`];
          if (!root) continue;
          const isRootUnlocked = uSet.has(root.id);
          ctx.strokeStyle = isRootUnlocked
            ? '#F7DC88'
            : hexToRgba(b.accentHex, branchFilter === 'all' || branchFilter === b.id ? 0.48 : 0.14);
          ctx.lineWidth = (isRootUnlocked ? 3.2 : 1.8) / Math.min(1.2, Math.max(0.42, z));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(root.x, root.y);
          ctx.stroke();
        }
      }

      const invLine = 1 / Math.min(1.4, Math.max(0.45, z));
      for (let i = 0; i < UPGRADE_EDGES.length; i++) {
        const e = UPGRADE_EDGES[i];
        const a = UPGRADE_NODE_MAP[e.from];
        const b = UPGRADE_NODE_MAP[e.to];
        if (!a || !b) continue;
        if (
          Math.max(a.x, b.x) < viewLeft ||
          Math.min(a.x, b.x) > viewRight ||
          Math.max(a.y, b.y) < viewTop ||
          Math.min(a.y, b.y) > viewBottom
        ) {
          continue;
        }
        const bothUnlocked = uSet.has(e.from) && uSet.has(e.to);
        const isFrontier = (uSet.has(e.from) && fSet.has(e.to)) || (uSet.has(e.to) && fSet.has(e.from));
        const dimmed = branchFilter !== 'all' && e.branch !== branchFilter && !bothUnlocked;

        if (bothUnlocked) {
          ctx.strokeStyle = '#F7DC88';
          ctx.lineWidth = 3.0 * invLine;
        } else if (isFrontier) {
          ctx.strokeStyle = hexToRgba(BRANCH_COLOR_MAP[e.branch], 0.9);
          ctx.lineWidth = 2.4 * invLine;
        } else if (e.isCrossLink) {
          ctx.strokeStyle = hexToRgba(BRANCH_COLOR_MAP[e.branch], dimmed ? 0.08 : 0.25);
          ctx.lineWidth = 1.15 * invLine;
        } else {
          ctx.strokeStyle = hexToRgba(BRANCH_COLOR_MAP[e.branch], dimmed ? 0.07 : 0.3);
          ctx.lineWidth = 1.45 * invLine;
        }
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Draw enlarged clean icon nodes — ZERO always-on label clutter!
      const showIcons = z >= 0.34;
      for (let i = 0; i < UPGRADE_NODES.length; i++) {
        const n = UPGRADE_NODES[i];
        if (n.x < viewLeft || n.x > viewRight || n.y < viewTop || n.y > viewBottom) continue;

        const accent = BRANCH_COLOR_MAP[n.branch];
        const isUnlocked = uSet.has(n.id);
        const isFrontier = fSet.has(n.id);
        const isSelected = selId === n.id;
        const isHovered = hovId === n.id;
        const isSearchHit = sSet.has(n.id);
        const dimmed = branchFilter !== 'all' && n.branch !== branchFilter && !isUnlocked && !isSearchHit;

        // Much bigger readable spheres!
        const baseR = n.tier === 4 ? 22 : n.tier === 3 ? 17 : n.tier === 2 ? 13.5 : 10.5;
        const drawR = z < 0.28 ? Math.max(baseR, baseR * (0.28 / z) * 0.65) : baseR;

        if (isSearchHit) {
          ctx.fillStyle = `rgba(90,242,255,${0.26 + pulse * 0.36})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, drawR * 1.95, 0, Math.PI * 2);
          ctx.fill();
        } else if (isUnlocked) {
          ctx.fillStyle = 'rgba(247,220,136,0.24)';
          ctx.beginPath();
          ctx.arc(n.x, n.y, drawR * 1.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (isFrontier && !dimmed) {
          ctx.fillStyle = hexToRgba(accent, 0.18 + pulse * 0.2);
          ctx.beginPath();
          ctx.arc(n.x, n.y, drawR * 1.7, 0, Math.PI * 2);
          ctx.fill();
        } else if (n.tier === 4 && !dimmed) {
          ctx.fillStyle = hexToRgba(accent, 0.22);
          ctx.beginPath();
          ctx.arc(n.x, n.y, drawR * 1.7, 0, Math.PI * 2);
          ctx.fill();
        }

        drawNodeShape(n.x, n.y, n.tier, drawR);
        if (isUnlocked) {
          ctx.fillStyle = '#F7DC88';
          ctx.strokeStyle = '#FFF7D9';
          ctx.lineWidth = Math.max(1.5, 2.2 / Math.max(0.6, z));
        } else if (isFrontier) {
          ctx.fillStyle = dimmed ? '#231f1b' : hexToRgba(accent, 0.36);
          ctx.strokeStyle = dimmed ? hexToRgba(accent, 0.35) : '#FFFFFF';
          ctx.lineWidth = Math.max(1.5, 2.2 / Math.max(0.6, z));
        } else {
          ctx.fillStyle = dimmed ? '#181512' : '#251f1a';
          ctx.strokeStyle = dimmed ? hexToRgba(accent, 0.22) : hexToRgba(accent, n.tier >= 3 ? 0.96 : 0.72);
          ctx.lineWidth = Math.max(1.2, (n.tier >= 3 ? 2.4 : 1.6) / Math.max(0.65, z));
        }
        ctx.fill();
        ctx.stroke();

        // Draw crisp vector icon INSIDE every visible node!
        if (showIcons || isSelected || isHovered || isSearchHit) {
          const iconColor = isUnlocked
            ? '#181410'
            : dimmed
            ? hexToRgba(accent, 0.35)
            : isFrontier
            ? '#FFFFFF'
            : accent;
          drawStatIcon(ctx, n.statKey, n.x, n.y, drawR * 0.56, iconColor);
        }

        if (isSelected || isHovered) {
          ctx.strokeStyle = isSelected ? '#F7DC88' : '#FFFFFF';
          ctx.lineWidth = Math.max(2, 3.0 / Math.max(0.65, z));
          ctx.beginPath();
          ctx.arc(n.x, n.y, drawR + 6 / Math.max(0.65, z), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Constellation sector titles on outer ring when zoomed out / medium
      if (z <= 0.85) {
        for (const b of UPGRADE_BRANCHES) {
          const lx = Math.cos(b.angle) * 2395;
          const ly = Math.sin(b.angle) * 2395;
          ctx.save();
          ctx.font = `700 ${Math.round(Math.max(22, 24 / Math.max(0.24, z)))}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle =
            branchFilter === 'all' || branchFilter === b.id
              ? hexToRgba(b.accentHex, 0.96)
              : hexToRgba(b.accentHex, 0.25);
          ctx.fillText(b.name.toUpperCase(), lx, ly);
          ctx.restore();
        }
      }

      // Central Core
      const coreGlow = ctx.createRadialGradient(0, 0, 12, 0, 0, 130);
      coreGlow.addColorStop(0, `rgba(247,220,136,${0.62 + pulse * 0.16})`);
      coreGlow.addColorStop(0.5, 'rgba(224,164,70,0.2)');
      coreGlow.addColorStop(1, 'rgba(224,164,70,0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 130, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E0A446';
      ctx.strokeStyle = '#FFF3C4';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#181410';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('START', 0, 0);

      ctx.restore();
      renderMinimap();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camStartX: camRef.current.x,
      camStartY: camRef.current.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
      const z = camRef.current.zoom;
      const nx = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, dragRef.current.camStartX - dx / z));
      const ny = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, dragRef.current.camStartY - dy / z));
      camRef.current.x = nx;
      camRef.current.y = ny;
      camRef.current.tx = nx;
      camRef.current.ty = ny;
      setHoverScreen(null);
      return;
    }
    const hit = pickNodeAt(e.clientX, e.clientY);
    setHoveredId(hit ? hit.id : null);
    if (hit && rect) {
      setHoverScreen({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    } else {
      setHoverScreen(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (!wasMoved) {
      const hit = pickNodeAt(e.clientX, e.clientY);
      if (hit) setSelectedId(hit.id);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = pickNodeAt(e.clientX, e.clientY);
    if (!hit) return;
    setSelectedId(hit.id);
    const check = canUnlockUpgrade(snap.upgrades, hit.id, snap.isCreative);
    if (check.ok) onUnlockUpgrade?.(hit.id);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left - rect.width / 2;
    const sy = e.clientY - rect.top - rect.height / 2;
    const prevZ = camRef.current.tz;
    const factor = e.deltaY < 0 ? 1.24 : 0.81;
    const nextZ = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prevZ * factor));
    const wx = camRef.current.tx + sx / prevZ;
    const wy = camRef.current.ty + sy / prevZ;
    camRef.current.tz = nextZ;
    camRef.current.tx = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, wx - sx / nextZ));
    camRef.current.ty = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, wy - sy / nextZ));
  };

  const jumpMinimap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mini = minimapRef.current;
    if (!mini) return;
    const rect = mini.getBoundingClientRect();
    const scale = mini.width / (WORLD_BOUND * 2.08);
    const lx = (e.clientX - rect.left) * (mini.width / rect.width) - mini.width / 2;
    const ly = (e.clientY - rect.top) * (mini.height / rect.height) - mini.height / 2;
    camRef.current.tx = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, lx / scale));
    camRef.current.ty = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, ly / scale));
  };

  const hoveredNode = hoveredId ? UPGRADE_NODE_MAP[hoveredId] : null;
  const selectedNode = UPGRADE_NODE_MAP[selectedId] ?? UPGRADE_NODES[0];
  const selectedBranch = UPGRADE_BRANCHES[selectedNode.branchIndex];
  const selectedUnlocked = unlockedSet.has(selectedNode.id);
  const selectedCheck = canUnlockUpgrade(snap.upgrades, selectedNode.id, snap.isCreative);

  const xpPct = Math.max(
    2,
    Math.min(100, Math.round((snap.upgrades.xp / Math.max(1, snap.xpForNextLevel)) * 100))
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#120e0b]">
      {/* Top Toolbar */}
      <div className="px-4 py-2.5 border-b border-[rgba(245,240,230,0.1)] bg-[rgba(24,20,16,0.96)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-2 py-1 rounded bg-[#E0A446]/20 border border-[#E0A446]/50 text-[#F7DC88] font-display text-xs font-semibold tabular-nums whitespace-nowrap">
            Poz. {snap.upgrades.level}
          </span>
          <div className="w-28 sm:w-36 flex flex-col gap-0.5">
            <div className="flex justify-between text-[10px] text-[#B8AE9E] tabular-nums">
              <span>PD</span>
              <span>
                {snap.upgrades.xp}/{snap.xpForNextLevel}
              </span>
            </div>
            <div className="h-1.5 bg-[rgba(245,240,230,0.1)] rounded overflow-hidden">
              <div className="h-full bg-[#E0A446]" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
          <span className="text-xs text-[#F5F0E6] tabular-nums whitespace-nowrap">
            Odblokowane:{' '}
            <strong className="text-[#F7DC88]">
              {snap.upgrades.unlocked.length} / {TOTAL_UPGRADE_NODE_TARGET}
            </strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-[rgba(40,34,28,0.95)] border border-[rgba(245,240,230,0.16)] text-xs text-[#F7DC88] font-semibold tabular-nums whitespace-nowrap">
            {snap.isCreative ? 'Punkty: ∞' : `Punkty: ${snap.upgrades.skillPoints}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[#8E8578] absolute left-2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj w 2000 odnogach..."
              className="w-40 sm:w-48 pl-7 pr-2 py-1 rounded bg-[rgba(38,32,27,0.95)] border border-[rgba(245,240,230,0.16)] text-xs text-[#F5F0E6] placeholder-[#8E8578] focus:outline-none focus:border-[#E0A446]/65"
            />
          </div>
          {searchMatches.length > 0 && (
            <button
              type="button"
              onClick={handleSearchNext}
              className="px-2 py-1 rounded bg-[#5AF2FF]/15 border border-[#5AF2FF]/45 text-[#9BF8FF] text-[11px] font-semibold tabular-nums flex items-center gap-0.5 hover:bg-[#5AF2FF]/25 cursor-pointer"
            >
              {searchCursor + 1}/{searchMatches.length}
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => adjustZoom(0.72)}
              className="p-1.5 rounded bg-[rgba(40,34,28,0.95)] border border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#E0A446]/55 cursor-pointer"
              aria-label="Oddal"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] text-[#B8AE9E] w-11 text-center tabular-nums">
              {zoomDisplay}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoom(1.38)}
              className="p-1.5 rounded bg-[rgba(40,34,28,0.95)] border border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#E0A446]/55 cursor-pointer"
              aria-label="Przybliż"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={centerCore}
              className="px-2 py-1.5 rounded bg-[rgba(40,34,28,0.95)] border border-[rgba(245,240,230,0.14)] text-[#F5F0E6] hover:border-[#E0A446]/55 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              Start
            </button>
          </div>
        </div>
      </div>

      {/* 10 Constellation Quick-Jump Strip */}
      <div className="px-4 py-1.5 border-b border-[rgba(245,240,230,0.08)] bg-[rgba(20,16,13,0.96)] flex items-center gap-1.5 overflow-x-auto brzeg-scroll">
        <button
          type="button"
          onClick={() => jumpToBranch('all')}
          className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
            activeBranch === 'all'
              ? 'bg-[#E0A446] text-[#181512] border-[#E0A446]'
              : 'bg-[rgba(34,29,24,0.9)] text-[#B8AE9E] border-[rgba(245,240,230,0.1)] hover:text-[#F5F0E6]'
          }`}
        >
          Wszystkie (10)
        </button>
        {UPGRADE_BRANCHES.map((b) => {
          const isAct = activeBranch === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => jumpToBranch(b.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 border flex items-center gap-1.5 transition-colors cursor-pointer ${
                isAct
                  ? 'text-[#F5F0E6] bg-[rgba(48,40,32,0.95)]'
                  : 'text-[#B8AE9E] bg-[rgba(28,24,20,0.85)] border-[rgba(245,240,230,0.08)] hover:text-[#F5F0E6]'
              }`}
              style={{ borderColor: isAct ? b.accentHex : undefined }}
            >
              <span
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: b.accentHex }}
              />
              {b.name}
            </button>
          );
        })}
      </div>

      {/* Main Split */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        <div
          ref={containerRef}
          className="relative flex-1 min-h-[340px] overflow-hidden select-none bg-[#0d0a08]"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              dragRef.current.active = false;
              setHoveredId(null);
              setHoverScreen(null);
            }}
            onDoubleClick={handleDoubleClick}
            onWheel={handleWheel}
            className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
          />

          {/* Floating tooltip ONLY when hovering a node */}
          {hoveredNode && hoverScreen && (
            <div
              className="pointer-events-none absolute z-10 max-w-[240px] px-3 py-2 rounded-lg bg-[rgba(18,15,12,0.96)] border shadow-2xl"
              style={{
                left: Math.min(hoverScreen.x + 16, (containerRef.current?.clientWidth ?? 500) - 256),
                top: Math.max(10, hoverScreen.y - 18),
                borderColor: hexToRgba(BRANCH_COLOR_MAP[hoveredNode.branch], 0.7),
              }}
            >
              <div className="text-[10px] uppercase font-semibold tracking-wider text-[#B8AE9E]">
                {UPGRADE_BRANCHES[hoveredNode.branchIndex].name} · {hoveredNode.tierLabel}
              </div>
              <div className="font-display text-xs font-semibold text-[#F5F0E6] mt-0.5 leading-snug">
                {hoveredNode.name}
              </div>
              <div className="text-[11px] font-semibold text-[#CBE8C2] mt-1">
                {hoveredNode.bonusSummary}
              </div>
              <div className="text-[10px] text-[#F7DC88] mt-0.5 tabular-nums">
                {unlockedSet.has(hoveredNode.id)
                  ? 'Aktywne'
                  : snap.isCreative
                  ? 'Darmowe (2× klik)'
                  : `Koszt: ${hoveredNode.cost} pkt`}
              </div>
            </div>
          )}

          {/* Hint overlay */}
          <div className="pointer-events-none absolute left-3 bottom-3 px-2.5 py-1.5 rounded bg-[rgba(16,13,10,0.82)] border border-[rgba(245,240,230,0.12)] text-[10px] text-[#B8AE9E]">
            Najedź: podgląd · Przeciągnij: ruch · Kółko: zoom do 550% · 2× klik: odblokuj
          </div>

          {/* Minimap */}
          <div className="absolute right-3 bottom-3 rounded-lg overflow-hidden border border-[rgba(245,240,230,0.2)] shadow-xl bg-[#0e0c0a]">
            <canvas
              ref={minimapRef}
              width={132}
              height={132}
              onPointerDown={(e) => {
                miniDragRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                jumpMinimap(e);
              }}
              onPointerMove={(e) => {
                if (miniDragRef.current) jumpMinimap(e);
              }}
              onPointerUp={(e) => {
                miniDragRef.current = false;
                e.currentTarget.releasePointerCapture(e.pointerId);
              }}
              className="block w-[124px] h-[124px] cursor-crosshair"
            />
          </div>
        </div>

        {/* Right Node Inspector */}
        <div className="w-full lg:w-[290px] shrink-0 border-t lg:border-t-0 lg:border-l border-[rgba(245,240,230,0.12)] bg-[rgba(22,18,14,0.98)] p-4 flex flex-col justify-between gap-4 overflow-y-auto brzeg-scroll">
          <div className="flex flex-col gap-3">
            <div
              className="pl-2.5 border-l-2"
              style={{ borderColor: selectedBranch.accentHex }}
            >
              <div className="text-[10px] uppercase tracking-wider font-semibold text-[#B8AE9E]">
                {selectedBranch.name} · {selectedBranch.subNames[selectedNode.subBranchIndex]}
              </div>
              <h3 className="font-display text-base font-semibold text-[#F5F0E6] leading-tight mt-0.5">
                {selectedNode.name}
              </h3>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className="px-2 py-0.5 rounded font-semibold border"
                style={{
                  borderColor: hexToRgba(selectedBranch.accentHex, 0.6),
                  color: selectedBranch.accentHex,
                  backgroundColor: hexToRgba(selectedBranch.accentHex, 0.12),
                }}
              >
                {selectedNode.tierLabel}
              </span>
              <span className="tabular-nums font-semibold text-[#F7DC88]">
                {selectedUnlocked
                  ? 'Aktywne'
                  : snap.isCreative
                  ? 'Darmowe'
                  : `${selectedNode.cost} pkt`}
              </span>
            </div>

            <div className="rounded-lg p-3 bg-[rgba(38,32,26,0.92)] border border-[rgba(245,240,230,0.1)]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#CBE8C2]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {selectedNode.bonusSummary}
              </div>
              <p className="text-[11px] text-[#B8AE9E] leading-relaxed mt-1.5">
                {selectedNode.description}
              </p>
            </div>

            {selectedNode.parents.length > 0 && !selectedUnlocked && (
              <div className="rounded-lg p-2.5 bg-[rgba(28,24,20,0.9)] border border-[rgba(245,240,230,0.08)] flex flex-col gap-1.5">
                <div className="text-[10px] uppercase tracking-wider text-[#B8AE9E] font-semibold">
                  Połączenia (wystarczy 1 odblokowane):
                </div>
                {selectedNode.parents.map((pid) => {
                  const pNode = UPGRADE_NODE_MAP[pid];
                  if (!pNode) return null;
                  const pDone = unlockedSet.has(pid);
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => focusNode(pNode, 1.55)}
                      className="flex items-center justify-between gap-2 text-left text-[11px] px-2 py-1 rounded bg-[rgba(40,34,28,0.75)] hover:bg-[rgba(54,46,38,0.95)] cursor-pointer transition-colors"
                    >
                      <span className="truncate text-[#F5F0E6]">{pNode.name}</span>
                      {pDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#78B367] shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 text-[#8E8578] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {selectedUnlocked ? (
              <div className="px-3 py-2.5 rounded-lg bg-[#78B367]/15 border border-[#78B367]/45 text-[#CBE8C2] text-xs font-semibold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Ulepszenie aktywne
              </div>
            ) : (
              <button
                type="button"
                disabled={!selectedCheck.ok}
                onClick={() => onUnlockUpgrade?.(selectedNode.id)}
                className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                  selectedCheck.ok
                    ? 'bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] cursor-pointer'
                    : 'bg-[rgba(245,240,230,0.06)] text-[#8E8578] border border-[rgba(245,240,230,0.08)] cursor-not-allowed'
                }`}
              >
                {selectedCheck.ok ? (
                  <>
                    <ArrowUpCircle className="w-4 h-4" />
                    Odblokuj ({snap.isCreative ? '0 pkt' : `${selectedNode.cost} pkt`})
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    {selectedCheck.reason ?? 'Zablokowane'}
                  </>
                )}
              </button>
            )}
          </div>

          <div className="border-t border-[rgba(245,240,230,0.1)] pt-3 flex flex-col gap-1.5 text-[11px] tabular-nums">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#B8AE9E] mb-0.5">
              Łączne premie z drzewka
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Maks. zdrowie</span>
              <span className="font-semibold text-[#CBE8C2]">{bonuses.maxHp} HP</span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Obrażenia wręcz</span>
              <span className="font-semibold text-[#F2B179]">
                +{Math.round((bonuses.damageMult - 1) * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Pistolet / Łuk / Armaty</span>
              <span className="font-semibold text-[#F7DC88]">
                +{Math.round((bonuses.pistolDmgMult - 1) * 100)}% / +
                {Math.round((bonuses.bowDmgMult - 1) * 100)}% / +
                {Math.round((bonuses.cannonDmgMult - 1) * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Wampiryzm / Ciernie / Unik</span>
              <span className="font-semibold text-[#E8859A]">
                {bonuses.lifesteal.toFixed(1)} / {bonuses.thorns.toFixed(1)} / {Math.round(bonuses.evasion * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Zbiór / Skarby</span>
              <span className="font-semibold text-[#E0A446]">
                +{Math.round((bonuses.gatherMult - 1) * 100)}% / +{Math.round((bonuses.treasureBonusMult - 1) * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Tempo szkicu / Zwrot</span>
              <span className="font-semibold text-[#46C8FF]">
                +{Math.round((bonuses.blueprintSpeedMult - 1) * 100)}% / {Math.round(bonuses.blueprintRefund * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Bossowie / Ogień</span>
              <span className="font-semibold text-[#C478FF]">
                +{Math.round((bonuses.bossDmgMult - 1) * 100)}% / -{Math.round((1 - bonuses.fireResistMult) * 100)}%
              </span>
            </div>
            <div className="flex justify-between text-[#F5F0E6]">
              <span className="text-[#B8AE9E]">Prędkość statków / PD</span>
              <span className="font-semibold text-[#7FD0F5]">
                +{Math.round((bonuses.boatSpeedMult - 1) * 100)}% / +{Math.round((bonuses.xpGainMult - 1) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
