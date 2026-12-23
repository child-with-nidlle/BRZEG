import React from 'react';
import {
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Trophy,
  CloudRain,
  CloudLightning,
  Wind,
  Navigation,
  MapPin,
  Droplets,
  Snowflake,
  AlertTriangle,
  ArrowUpCircle,
  Skull,
  Crosshair,
} from 'lucide-react';
import type {
  BuildMaterial,
  BuildPieceType,
  BuildTab,
  HudSnapshot,
  InventoryTab,
  PieceVariant,
  PlaceableBuildId,
} from '../game/types';
import {
  HOTBAR_SIZE,
  ITEMS,
  MATERIAL_ITEM_MAP,
  MATERIAL_LABELS,
  PLACEABLE_BUILD_COSTS,
  STATION_LABELS,
  canPlaceOtherItem,
  countItem,
} from '../game/recipes';
import { getPieceVariantLabels } from '../game/building';
import { BUILDING_PREFABS, getPrefabCost } from '../game/prefabs';
import { DECOR_CATALOG_150, getDecorDef } from '../game/decorations';
import { ACHIEVEMENTS } from '../game/achievements';
import { ItemIcon } from './ItemIcon';
import { WeaponCrosshair } from './WeaponCrosshair';

interface GameHUDProps {
  snap: HudSnapshot;
  onSelectHotbar: (idx: number) => void;
  onSetBuildTab: (tab: BuildTab) => void;
  onSetBuildPiece: (piece: BuildPieceType) => void;
  onSetBuildPieceVariant: (variant: PieceVariant) => void;
  onSetBuildOtherItem: (item: PlaceableBuildId) => void;
  onSelectPrefab: (prefabId: string) => void;
  onSelectDecor: (decorId: string) => void;
  onSetBuildMaterial: (mat: BuildMaterial) => void;
  onOpenInventory: (tab?: InventoryTab) => void;
  onToggleMute: () => void;
  onRequestLock: () => void;
  onSendChat: (text: string) => void;
  onCloseChat: () => void;
}

const PIECE_LIST: { id: BuildPieceType; key: string; label: string }[] = [
  { id: 'wall', key: 'Z', label: 'Ściana' },
  { id: 'window_wall', key: 'N', label: 'Okno' },
  { id: 'door_wall', key: 'M', label: 'Drzwi' },
  { id: 'fence', key: 'J', label: 'Płot' },
  { id: 'grate', key: 'K', label: 'Krata' },
  { id: 'half_wall', key: 'L', label: 'Murek' },
  { id: 'arch', key: 'O', label: 'Łuk' },
  { id: 'pillar', key: 'P', label: 'Filar' },
  { id: 'gable', key: ',', label: 'Szczyt' },
  { id: 'gate', key: ';', label: 'Brama' },
  { id: 'dock', key: "'", label: 'Pomost' },
  { id: 'trapdoor', key: '/', label: 'Właz' },
  { id: 'floor', key: 'X', label: 'Podłoga' },
  { id: 'ramp', key: 'C', label: 'Rampa' },
  { id: 'stairs', key: '`', label: 'Schody' },
  { id: 'roof', key: 'V', label: 'Dach' },
  { id: 'balcony', key: '-', label: 'Balkon' },
  { id: 'palisade', key: '=', label: 'Palisada' },
  { id: 'ladder', key: '\\', label: 'Drabina' },
];

const OTHER_LIST: { id: PlaceableBuildId; shortLabel: string; sub: string }[] = [
  { id: 'workbench', shortLabel: 'Stół rzem.', sub: 'Narzędzia' },
  { id: 'furnace', shortLabel: 'Piec', sub: 'Przetop/jedz.' },
  { id: 'anvil', shortLabel: 'Kowadło', sub: 'Kucie' },
  { id: 'tailor', shortLabel: 'Krawiec', sub: 'Skóra/zbroje' },
  { id: 'boatyard', shortLabel: 'Warsztat łodzi', sub: '30 złota' },
  { id: 'boat', shortLabel: 'Łódź (Poz. I)', sub: 'Żegluga' },
  { id: 'boat_sloop', shortLabel: 'Slup (Poz. II)', sub: 'Szybki żaglowiec' },
  { id: 'boat_galleon', shortLabel: 'Galeon (Poz. III)', sub: 'Okręt taranowy' },
  { id: 'campfire', shortLabel: 'Ognisko', sub: 'Ciepło' },
  { id: 'standing_torch', shortLabel: 'Pochodnia st.', sub: 'Światło' },
  { id: 'lantern', shortLabel: 'Lampion', sub: 'Sufit/ziemia' },
  { id: 'bed', shortLabel: 'Łóżko', sub: 'Sen/odpocz.' },
  { id: 'rain_barrel', shortLabel: 'Beczka wody', sub: 'Deszczówka' },
  { id: 'beehive', shortLabel: 'Ul', sub: 'Miód' },
  { id: 'spike_trap', shortLabel: 'Pułapka', sub: 'Kolce' },
  { id: 'bear_trap', shortLabel: 'Sidła żel.', sub: 'Ogłusza' },
  { id: 'chest', shortLabel: 'Skrzynia drewn.', sub: '12 sl.' },
  { id: 'chest_copper', shortLabel: 'Skrzynia miedz.', sub: '18 sl.' },
  { id: 'chest_iron', shortLabel: 'Skrzynia żelaz.', sub: '24 sl.' },
  { id: 'ward_brazier', shortLabel: 'Żarnowiec str.', sub: 'Ochrona 24m' },
  { id: 'fish_trap', shortLabel: 'Więcierz ryb.', sub: 'Płytka woda' },
  { id: 'drying_rack', shortLabel: 'Suszarka', sub: 'Suszy mięso' },
  { id: 'smokehouse', shortLabel: 'Wędzarnia', sub: 'Wędzi mięso' },
  { id: 'hunter_totem', shortLabel: 'Totem łowcy', sub: '+20% obr.' },
  { id: 'ship_cannon', shortLabel: 'Armata pokł.', sub: 'Na statek' },
];

const SHORT_RES: Record<string, string> = {
  wood: 'dr.',
  stone: 'kam.',
  grass: 'tr.',
  pebble: 'kamcz.',
  flint: 'krzem.',
  resin: 'żyw.',
  coal: 'węg.',
  copper: 'miedź',
  iron: 'żel.',
  gold: 'zł.',
  sulfur: 'siar.',
  obsidian: 'obsyd.',
  amber: 'burszt.',
  pearl: 'perła',
  ancient_coin: 'mon.',
  leather: 'skóra',
  bone: 'kość',
  wolf_fang: 'kieł',
  chitin: 'chit.',
  berries: 'jag.',
  glass: 'szkło',
  wool: 'wełna',
  crystal_shard: 'kryształ',
  swamp_herb: 'ziele',
};

export const GameHUD: React.FC<GameHUDProps> = ({
  snap,
  onSelectHotbar,
  onSetBuildTab,
  onSetBuildPiece,
  onSetBuildPieceVariant,
  onSetBuildOtherItem,
  onSelectPrefab,
  onSelectDecor,
  onSetBuildMaterial,
  onOpenInventory,
  onToggleMute,
  onRequestLock,
}) => {
  const activeSlot = snap.slots[snap.selectedHotbar];
  const activeLabel = snap.isSailing
    ? 'Sterowanie łodzią'
    : snap.isRidingHorse
    ? 'Jazda konna'
    : snap.editingPieceId
    ? 'Edycja siatki'
    : snap.buildMode
    ? snap.buildTab === 'other'
      ? `Budowanie · ${ITEMS[snap.buildOtherItem].name}${
          snap.buildOtherItem === 'lantern' && snap.canCeilingMount ? ' (sufit)' : ''
        }`
      : `Budowanie · ${MATERIAL_LABELS[snap.buildMaterial]}`
    : activeSlot
    ? activeSlot.itemId === 'key' && activeSlot.lockId !== undefined
      ? `Klucz #${activeSlot.lockId} (${activeSlot.keyColorName ?? ''})`
      : `${ITEMS[activeSlot.itemId].name}${
          activeSlot.itemId === 'lantern' && snap.canCeilingMount ? ' (sufit)' : ''
        }`
    : 'Pusta ręka';

  const PhaseIcon =
    snap.phaseLabel === 'Świt'
      ? Sunrise
      : snap.phaseLabel === 'Dzień'
      ? Sun
      : snap.phaseLabel === 'Zachód'
      ? Sunset
      : Moon;

  const WeatherIcon =
    snap.weather === 'storm'
      ? CloudLightning
      : snap.weather === 'snow'
      ? Snowflake
      : snap.weather === 'rain'
      ? CloudRain
      : snap.weather === 'breeze'
      ? Wind
      : Sun;

  const maxHp = Math.max(100, snap.maxHp || 100);
  const hpPct = Math.round(snap.hp);
  const hpBarPct = Math.max(0, Math.min(100, Math.round((snap.hp / maxHp) * 100)));
  const hpBarColor = hpBarPct > 50 ? '#78b367' : hpBarPct > 25 ? '#e0a446' : '#d96452';
  const thirstPct = Math.round(snap.thirst);
  const thirstBarColor =
    thirstPct > 45 ? '#4ea6d1' : thirstPct > 20 ? '#e0a446' : '#d96452';
  const hungerPct = Math.round(snap.hunger);
  const hungerBarColor =
    hungerPct > 45 ? '#78b367' : hungerPct > 20 ? '#e0a446' : '#d96452';
  const staminaPct = Math.round(snap.stamina);
  const staminaBarColor =
    staminaPct > 35 ? '#e5b83b' : staminaPct > 15 ? '#e08946' : '#d96452';
  const warmthPct = Math.round(snap.warmth);
  const warmthBarColor =
    warmthPct >= 50 ? '#ef913d' : warmthPct >= 22 ? '#6cb2d9' : '#4a90d9';
  const oxygenPct = Math.round(snap.oxygen);
  const oxygenBarColor =
    oxygenPct > 35 ? '#4ec3e8' : oxygenPct > 15 ? '#e0a446' : '#e05a4a';

  const materialOptions: { id: BuildMaterial; label: string; count: number }[] = [
    { id: 'wood', label: 'Drewno', count: snap.resourceTotals.wood },
    { id: 'stone', label: 'Kamień', count: snap.resourceTotals.stone },
    { id: 'metal', label: 'Metal', count: snap.resourceTotals.iron },
  ];

  const variantLabels = getPieceVariantLabels(snap.buildPiece);
  const lowHpFactor = snap.hp <= 35 ? Math.max(0, Math.min(1, (35 - snap.hp) / 35)) : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      {/* Damage hit red vignette */}
      {snap.damageFlash > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at center, rgba(190,38,30,0) 48%, rgba(205,42,32,${(
              snap.damageFlash * 0.45
            ).toFixed(2)}) 100%)`,
          }}
          aria-hidden="true"
        />
      )}
      {/* Kraken Hurricane Wind Distortion Overlay */}
      {snap.stormDistortion > 0.04 && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            opacity: Math.min(0.95, snap.stormDistortion),
            background: `radial-gradient(circle at center, rgba(16,44,58,0) 38%, rgba(8,28,40,${(
              snap.stormDistortion * 0.68
            ).toFixed(2)}) 100%)`,
          }}
          aria-hidden="true"
        >
          <svg className="w-full h-full opacity-35" viewBox="0 0 1200 720" preserveAspectRatio="none">
            <line x1="-60" y1="90" x2="480" y2="140" stroke="#9be4ff" strokeWidth="2" />
            <line x1="210" y1="210" x2="860" y2="250" stroke="#cbeeff" strokeWidth="1.5" />
            <line x1="560" y1="120" x2="1240" y2="175" stroke="#8fd2f0" strokeWidth="2.5" />
            <line x1="-40" y1="440" x2="620" y2="490" stroke="#a6e6ff" strokeWidth="2" />
            <line x1="420" y1="560" x2="1250" y2="510" stroke="#c0ebff" strokeWidth="1.5" />
            <line x1="120" y1="640" x2="780" y2="600" stroke="#8ad4f5" strokeWidth="2" />
          </svg>
        </div>
      )}
      {/* Dragon Fire Burning Edge Vignette */}
      {snap.burningIntensity > 0.04 && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at center, rgba(255,110,20,0) 42%, rgba(220,62,14,${(
              snap.burningIntensity * 0.56
            ).toFixed(2)}) 100%)`,
          }}
          aria-hidden="true"
        />
      )}
      {/* Low-HP persistent crimson edge glow */}
      {lowHpFactor > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at center, rgba(140,18,16,0) 56%, rgba(165,24,20,${(
              lowHpFactor * 0.34
            ).toFixed(2)}) 100%)`,
          }}
          aria-hidden="true"
        />
      )}
      {/* Player blood splatter droplets around screen edges */}
      {snap.bloodSplatter > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{ opacity: Math.min(0.92, snap.bloodSplatter) }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <g fill="#8c1114">
              <ellipse cx="64" cy="72" rx="26" ry="18" transform="rotate(-18 64 72)" opacity="0.72" />
              <circle cx="96" cy="48" r="7" opacity="0.82" />
              <circle cx="42" cy="108" r="5" opacity="0.65" />
              <ellipse cx="922" cy="84" rx="22" ry="30" transform="rotate(22 922 84)" opacity="0.68" />
              <circle cx="888" cy="54" r="6" opacity="0.78" />
              <circle cx="955" cy="128" r="8" opacity="0.7" />
              <ellipse cx="82" cy="512" rx="34" ry="20" transform="rotate(14 82 512)" opacity="0.76" />
              <circle cx="126" cy="540" r="8" opacity="0.8" />
              <circle cx="48" cy="470" r="6" opacity="0.64" />
              <ellipse cx="910" cy="518" rx="30" ry="22" transform="rotate(-24 910 518)" opacity="0.74" />
              <circle cx="868" cy="548" r="7" opacity="0.8" />
              <circle cx="952" cy="476" r="5" opacity="0.66" />
              <path d="M180,14 C194,26 196,42 184,48 C172,44 170,28 180,14 Z" opacity="0.58" />
              <path d="M812,18 C824,34 818,52 806,50 C798,42 802,26 812,18 Z" opacity="0.6" />
              <circle cx="24" cy="295" r="10" opacity="0.52" />
              <circle cx="976" cy="312" r="11" opacity="0.52" />
            </g>
          </svg>
        </div>
      )}
      {/* Subtle non-blur aquatic tint when submerged underwater */}
      {snap.isUnderwater && (
        <div
          className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-[rgba(12,68,94,0.34)] via-[rgba(14,76,104,0.22)] to-[rgba(9,45,64,0.44)]"
          aria-hidden="true"
        />
      )}
      {/* Subtle non-blur frost edge vignette scaled with frostSeverity */}
      {!snap.isUnderwater && (snap.isCold || snap.frostSeverity > 0.08 || snap.warmth < 25) && (
        <div
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(circle at center, rgba(70,150,210,0) ${Math.round(
              64 - snap.frostSeverity * 18
            )}%, rgba(102,185,245,${Math.min(0.46, 0.14 + snap.frostSeverity * 0.32).toFixed(
              2
            )}) 100%)`,
          }}
          aria-hidden="true"
        />
      )}
      {/* Spyglass lens dark perimeter framing */}
      {snap.isSpyglassZoom && (
        <div
          className="pointer-events-none fixed inset-0 -z-10 flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at center, rgba(0,0,0,0) 38%, rgba(10,9,8,0.88) 64%, rgba(6,5,4,0.98) 100%)',
          }}
          aria-hidden="true"
        >
          <div className="w-[74vmin] h-[74vmin] rounded-full border border-[#d6b368]/35" />
        </div>
      )}
      {/* Top Row: Day/Time + Compact Contextual Keybinds (left) & Actions (right) */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col items-start gap-2">
          <div className="bg-[rgba(24,21,18,0.82)] border border-[rgba(245,240,230,0.14)] rounded-lg px-3.5 py-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#F5F0E6]">
            <PhaseIcon className="w-4 h-4 text-[#E0A446] shrink-0" />
            <span className="font-display font-semibold whitespace-nowrap">
              Dzień {snap.dayCount}
            </span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap">{snap.timeLabel}</span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="text-[#B8AE9E] whitespace-nowrap">{snap.phaseLabel}</span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-xs text-[#F7DC88] whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-[#E0A446] shrink-0" />
              {snap.currentIslandName}
              {snap.currentBiomeLabel !== snap.currentIslandName && (
                <span className="text-[#B8AE9E]">({snap.currentBiomeLabel})</span>
              )}
            </span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-xs text-[#CBE2EE] whitespace-nowrap">
              <WeatherIcon className="w-3.5 h-3.5 text-[#7FD0F5] shrink-0" />
              {snap.weatherLabel}
            </span>
            {snap.armorTier > 0 && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#CBE8C2] whitespace-nowrap">
                  {snap.armorTier === 5
                    ? 'Chityna V'
                    : snap.armorTier === 4
                    ? 'Płaszcz IV'
                    : snap.armorTier === 3
                    ? 'Kożuch III'
                    : snap.armorTier === 2
                    ? 'Pancerz II'
                    : 'Pancerz I'}
                </span>
              </>
            )}
            {snap.wellRestedSeconds > 0 && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#F7DC88] tabular-nums whitespace-nowrap">
                  Wypoczęty
                </span>
              </>
            )}
            {snap.sharpenSeconds > 0 && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#F7DC88] tabular-nums whitespace-nowrap">
                  Naostrzony {snap.sharpenSeconds}s
                </span>
              </>
            )}
            {snap.wetness > 20 && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#7FD0F5] tabular-nums whitespace-nowrap">
                  Mokry {Math.round(snap.wetness)}%
                </span>
              </>
            )}
            {snap.isBloodMoon && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs font-medium text-[#F4A193] whitespace-nowrap">
                  Krwawy Księżyc
                </span>
              </>
            )}
            {snap.isSpawnProtected && !snap.isUnderwater && !snap.isSailing && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#CBE8C2] whitespace-nowrap">
                  Strefa bezpieczna
                </span>
              </>
            )}
            {snap.activeSkeletonCount > 0 && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#F4A193] tabular-nums whitespace-nowrap">
                  Szkielety: {snap.activeSkeletonCount}
                </span>
              </>
            )}
            {snap.isCreative && (
              <>
                <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-[#F7DC88] whitespace-nowrap">
                  Tryb kreatywny
                </span>
              </>
            )}
          </div>

          {/* Hardcore Realistic Survival Status Badges (rectangular, no blur/pills) */}
          {(snap.woundLevel > 0 ||
            snap.bleedSeverity > 0 ||
            snap.frostSeverity > 0.15 ||
            snap.strengthMult < 0.95 ||
            snap.bloodScentLevel >= 20) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
              {(snap.woundLevel > 0 || snap.bleedSeverity > 0) && (
                <div className="bg-[rgba(72,18,22,0.88)] border border-[#D96452]/55 rounded-md px-2 py-1 flex items-center gap-1.5 text-[#FAD1CA] tabular-nums">
                  <Droplets className="w-3.5 h-3.5 text-[#F06464] shrink-0" />
                  <span>
                    Rana {Math.round(snap.woundLevel)}%
                    {snap.bleedSeverity >= 12
                      ? ` · Krwawienie ${Math.round(snap.bleedSeverity)}%`
                      : snap.woundStabilized
                      ? ' · Opatrzona'
                      : ''}
                    {snap.isLimping ? ' · Utykasz' : ''}
                  </span>
                </div>
              )}
              {snap.frostSeverity > 0.15 && (
                <div className="bg-[rgba(18,44,64,0.88)] border border-[#7FD0F5]/45 rounded-md px-2 py-1 flex items-center gap-1.5 text-[#CBEFFF] tabular-nums">
                  <Snowflake className="w-3.5 h-3.5 text-[#7FD0F5] shrink-0" />
                  <span>Mróz · -{Math.round(snap.frostSeverity * 28)}% ruchu</span>
                </div>
              )}
              {(snap.strengthMult < 0.95 || snap.taskSpeedMult < 0.95) && (
                <div className="bg-[rgba(46,34,18,0.88)] border border-[#E0A446]/45 rounded-md px-2 py-1 text-[#F7DC88] tabular-nums">
                  Siła {Math.round(snap.strengthMult * 100)}% · Tempo {Math.round(snap.taskSpeedMult * 100)}%
                </div>
              )}
              {snap.bloodScentLevel >= 20 && (
                <div className="bg-[rgba(64,16,24,0.88)] border border-[#E05A5A]/55 rounded-md px-2 py-1 text-[#FFBFBF] tabular-nums">
                  Zapach krwi {Math.round(snap.bloodScentLevel)}%
                  {snap.activeSharkCount > 0 ? ` · Rekiny: ${snap.activeSharkCount}` : ''}
                </div>
              )}
            </div>
          )}

          {snap.lastDamageLabel && (
            <div className="bg-[rgba(78,16,18,0.88)] border border-[#D96452]/55 rounded-md px-2.5 py-1 text-xs font-medium text-[#FAD1CA]">
              Obrażenia: {snap.lastDamageLabel}
            </div>
          )}

          {/* Compact Top-Left Contextual Action Hints (G, U, T, R, B, F, etc.) */}
          {snap.contextHints.length > 0 && (
            <div className="bg-[rgba(20,17,14,0.84)] border border-[rgba(245,240,230,0.14)] rounded-lg px-2.5 py-2 flex flex-col gap-1 text-[11px] leading-tight min-w-[164px]">
              {snap.contextHints.map((h) => (
                <div key={`${h.key}_${h.label}`} className="flex items-center gap-2">
                  <kbd
                    className={`inline-flex items-center justify-center min-w-[26px] px-1.5 py-0.5 rounded border text-[10px] font-semibold tracking-tight whitespace-nowrap ${
                      h.highlight
                        ? 'bg-[#E0A446]/24 border-[#E0A446] text-[#F7DC88]'
                        : 'bg-[rgba(245,240,230,0.08)] border-[rgba(245,240,230,0.16)] text-[#F5F0E6]'
                    }`}
                  >
                    {h.key}
                  </kbd>
                  <span
                    className={
                      h.highlight ? 'text-[#F5F0E6] font-medium' : 'text-[#B8AE9E]'
                    }
                  >
                    {h.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            {snap.showHints && (
              <div className="hidden lg:flex items-center gap-3 bg-[rgba(24,21,18,0.82)] border border-[rgba(245,240,230,0.14)] rounded-lg px-3.5 py-2 text-xs text-[#B8AE9E]">
                <span className="whitespace-nowrap">
                  <strong className="text-[#F5F0E6]">Tab</strong> Ekwipunek
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">
                  <strong className="text-[#F5F0E6]">Q</strong> Buduj
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">
                  <strong className="text-[#F5F0E6]">H</strong> Ukryj
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onOpenInventory('crafting')}
              className="bg-[rgba(24,21,18,0.86)] hover:bg-[rgba(40,35,30,0.95)] border border-[rgba(245,240,230,0.14)] rounded-lg px-3 py-2 text-xs font-medium text-[#F5F0E6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Crafting
            </button>
            <button
              type="button"
              onClick={() => onOpenInventory('upgrades')}
              className="bg-[rgba(24,21,18,0.86)] hover:bg-[rgba(40,35,30,0.95)] border border-[rgba(245,240,230,0.14)] rounded-lg px-3 py-2 text-xs font-medium text-[#F5F0E6] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              title="Drzewko ulepszeń (U)"
            >
              <ArrowUpCircle className="w-3.5 h-3.5 text-[#E0A446]" />
              Poz. {snap.upgrades.level}
              {snap.upgrades.skillPoints > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#E0A446] text-[#181512] text-[10px] font-bold leading-none">
                  +{snap.upgrades.skillPoints}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenInventory('achievements')}
              className="bg-[rgba(24,21,18,0.86)] hover:bg-[rgba(40,35,30,0.95)] border border-[rgba(245,240,230,0.14)] rounded-lg px-3 py-2 text-xs font-medium text-[#F5F0E6] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <Trophy className="w-3.5 h-3.5 text-[#E0A446]" />
              {snap.achievements.unlocked.length}/{ACHIEVEMENTS.length}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={snap.muted ? 'Włącz dźwięk' : 'Wycisz dźwięk'}
              className="bg-[rgba(24,21,18,0.86)] hover:bg-[rgba(40,35,30,0.95)] border border-[rgba(245,240,230,0.14)] rounded-lg p-2 text-[#F5F0E6] transition-colors cursor-pointer"
            >
              {snap.muted ? <VolumeX className="w-4 h-4 text-[#B8AE9E]" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Unobstructed Center: Crosshair dot only */}
      <div className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center">
        {snap.screen === 'playing' && !snap.pointerLocked && (
          <button
            type="button"
            onClick={onRequestLock}
            className="pointer-events-auto mb-10 bg-[rgba(24,21,18,0.92)] hover:bg-[rgba(40,35,30,0.96)] border border-[#E0A446]/60 rounded-lg px-4 py-2 text-sm font-medium text-[#F5F0E6] transition-colors cursor-pointer"
          >
            Kliknij ekran, aby przejąć sterowanie kamerą
          </button>
        )}

        {snap.isCrouching && !snap.isSpyglassZoom && snap.screen === 'playing' ? (
          <WeaponCrosshair
            itemId={snap.slots[snap.selectedHotbar]?.itemId ?? null}
            weaponLabel={
              snap.slots[snap.selectedHotbar]
                ? ITEMS[snap.slots[snap.selectedHotbar]!.itemId]?.name
                : undefined
            }
          />
        ) : (
          <div
            className={`w-2 h-2 rounded-full border transition-transform duration-100 ${
              snap.fishingState === 'bite'
                ? 'scale-150 bg-[#E0A446] border-[#181512]'
                : snap.editingPieceId
                ? 'scale-125 bg-[#3B9ED8] border-white'
                : 'bg-[#F5F0E6]/90 border-[#181512]/80'
            }`}
          />
        )}
      </div>

      {/* Bottom Dock: Toasts + Contextual Info Box + Build Strip (with tabs) + Hunger + 8-Slot Hotbar */}
      <div className="flex flex-col items-center gap-2 w-full">
        {/* Action Toasts */}
        {snap.toasts.length > 0 && (
          <div className="flex flex-col items-center gap-1">
            {snap.toasts.map((t) => (
              <div
                key={t.id}
                className={`px-3 py-1 rounded-md text-xs font-medium bg-[rgba(24,21,18,0.88)] border ${
                  t.tone === 'gold'
                    ? 'border-[#E0A446]/60 text-[#F7DC88]'
                    : t.tone === 'warn'
                    ? 'border-[#D96452]/60 text-[#F4A193]'
                    : t.tone === 'gain'
                    ? 'border-[#78B367]/45 text-[#CBE8C2]'
                    : 'border-[rgba(245,240,230,0.14)] text-[#F5F0E6]'
                }`}
              >
                {t.text}
              </div>
            ))}
          </div>
        )}

        {/* Contextual Target Info Box — clean, docked right above the action bar */}
        {snap.targetPrompt && (
          <div className="bg-[rgba(24,21,18,0.88)] border border-[rgba(245,240,230,0.16)] rounded-lg px-4 py-1.5 text-center max-w-lg">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="text-sm font-display font-semibold text-[#F5F0E6] leading-tight">
                {snap.targetPrompt.title}
              </span>
              {snap.targetPrompt.detail && (
                <>
                  <span className="text-[#B8AE9E] text-xs" aria-hidden="true">·</span>
                  <span className="text-xs text-[#B8AE9E] tabular-nums">
                    {snap.targetPrompt.detail}
                  </span>
                </>
              )}
            </div>
            {snap.targetPrompt.progress !== undefined && (
              <div className="w-52 h-1.5 bg-[rgba(245,240,230,0.12)] rounded-full overflow-hidden mx-auto mt-1.5">
                <div
                  className="h-full bg-[#E0A446] transition-all duration-100"
                  style={{ width: `${Math.max(2, Math.min(100, snap.targetPrompt.progress * 100))}%` }}
                />
              </div>
            )}
            {snap.targetPrompt.action && (
              <div className="text-xs text-[#E0A446] mt-0.5 font-medium">
                {snap.targetPrompt.action}
              </div>
            )}
          </div>
        )}

        {/* Build Mode Strip with Tabs: Budowle | Inne */}
        {snap.buildMode && (
          <div className="pointer-events-auto bg-[rgba(24,21,18,0.92)] border border-[rgba(245,240,230,0.16)] rounded-xl px-3 py-2 flex flex-col items-center gap-2 text-xs max-w-3xl">
            <div className="flex flex-wrap items-center justify-center gap-1 bg-[rgba(40,35,30,0.9)] p-0.5 rounded-lg border border-[rgba(245,240,230,0.08)]">
              <button
                type="button"
                onClick={() => onSetBuildTab('structures')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  snap.buildTab === 'structures'
                    ? 'bg-[#E0A446] text-[#181512]'
                    : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
                }`}
              >
                Budowle
              </button>
              <button
                type="button"
                onClick={() => onSetBuildTab('prefabs')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  snap.buildTab === 'prefabs'
                    ? 'bg-[#E0A446] text-[#181512]'
                    : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
                }`}
              >
                Gotowe szkice ({BUILDING_PREFABS.length})
              </button>
              <button
                type="button"
                onClick={() => onSetBuildTab('decor')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  snap.buildTab === 'decor'
                    ? 'bg-[#E0A446] text-[#181512]'
                    : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
                }`}
              >
                Ozdoby ({DECOR_CATALOG_150.length})
              </button>
              <button
                type="button"
                onClick={() => onSetBuildTab('other')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  snap.buildTab === 'other'
                    ? 'bg-[#E0A446] text-[#181512]'
                    : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
                }`}
              >
                Inne (stacje, obóz, skrzynie)
              </button>
            </div>

            {snap.buildTab === 'prefabs' ? (
              <div className="flex flex-col items-center gap-2 w-full">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {BUILDING_PREFABS.map((pf) => {
                    const active = snap.selectedPrefabId === pf.id;
                    const cost = getPrefabCost(pf);
                    const matRes = MATERIAL_ITEM_MAP[snap.buildMaterial];
                    const affordable = snap.isCreative || countItem(snap.slots, matRes) >= cost;
                    return (
                      <button
                        key={pf.id}
                        type="button"
                        onClick={() => onSelectPrefab(pf.id)}
                        className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer flex flex-col leading-tight ${
                          active
                            ? 'bg-[#E0A446]/24 border-[#E0A446] text-[#F5F0E6]'
                            : affordable
                            ? 'bg-[rgba(40,35,30,0.82)] border-[rgba(245,240,230,0.12)] text-[#F5F0E6] hover:bg-[rgba(58,50,42,0.9)]'
                            : 'bg-[rgba(32,28,24,0.68)] border-[rgba(245,240,230,0.08)] text-[#8E8578]'
                        }`}
                      >
                        <span className="font-semibold whitespace-nowrap">
                          {pf.name} <span className="text-[10px] text-[#B8AE9E]">({pf.footprint})</span>
                        </span>
                        <span className={`text-[10px] tabular-nums ${affordable ? 'text-[#CBE8C2]' : 'text-[#D96452]'}`}>
                          {pf.pieces.length} el. · {snap.isCreative ? '∞' : `${cost} ${MATERIAL_LABELS[snap.buildMaterial]}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-[rgba(245,240,230,0.08)] w-full tabular-nums">
                  {materialOptions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSetBuildMaterial(m.id)}
                      className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        snap.buildMaterial === m.id
                          ? 'bg-[rgba(245,240,230,0.16)] text-[#F5F0E6] font-semibold'
                          : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
                      }`}
                    >
                      {m.label} {snap.isCreative ? '∞' : m.count}
                    </button>
                  ))}
                  <span className="text-[11px] text-[#B8AE9E]">
                    · <strong className="text-[#E0A446]">R</strong> obróć · <strong className="text-[#E0A446]">LPM</strong> postaw szkic · przytrzymaj <strong className="text-[#E0A446]">E</strong> aby wybudować
                  </span>
                </div>
              </div>
            ) : snap.buildTab === 'decor' ? (
              (() => {
                const cur = getDecorDef(snap.selectedDecorId) ?? DECOR_CATALOG_150[0];
                const curIdx = DECOR_CATALOG_150.findIndex((d) => d.id === cur.id);
                const sliceStart = Math.max(0, Math.min(DECOR_CATALOG_150.length - 8, curIdx - 3));
                const quick = DECOR_CATALOG_150.slice(sliceStart, sliceStart + 8);
                return (
                  <div className="flex flex-col items-center gap-2 w-full">
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {quick.map((d) => {
                        const active = snap.selectedDecorId === d.id;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => onSelectDecor(d.id)}
                            className={`px-2 py-1 rounded border text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#E0A446]/24 border-[#E0A446] text-[#F5F0E6] font-semibold'
                                : 'bg-[rgba(40,35,30,0.82)] border-[rgba(245,240,230,0.12)] text-[#B8AE9E] hover:text-[#F5F0E6]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-sm border border-[rgba(255,255,255,0.3)] shrink-0"
                              style={{ background: d.primaryColor }}
                              aria-hidden="true"
                            />
                            <span className="whitespace-nowrap">#{d.index} {d.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-[rgba(245,240,230,0.08)] w-full">
                      <span className="text-[11px] text-[#B8AE9E] tabular-nums">
                        Scroll/R: zmień i obróć · LPM: postaw · E: obróć postawioną · B: usuń
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenInventory('mechanics')}
                        className="px-2.5 py-1 rounded bg-[#E0A446] hover:bg-[#f0b758] text-[#181512] font-semibold text-[11px] cursor-pointer"
                      >
                        Otwórz pełny katalog (150 ozdób)
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : snap.buildTab === 'structures' ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {PIECE_LIST.map((p) => {
                    const active = snap.buildPiece === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSetBuildPiece(p.id)}
                        className={`px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E0A446]/22 border-[#E0A446] text-[#F5F0E6] font-semibold'
                            : 'border-[rgba(245,240,230,0.1)] text-[#B8AE9E] hover:text-[#F5F0E6]'
                        }`}
                      >
                        <span className="text-[#E0A446] mr-1">{p.key}</span>
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[rgba(245,240,230,0.2)] hidden sm:inline" aria-hidden="true">|</span>
                <div className="flex items-center gap-1 tabular-nums">
                  {materialOptions.map((m) => {
                    const active = snap.buildMaterial === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSetBuildMaterial(m.id)}
                        className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[rgba(245,240,230,0.14)] text-[#F5F0E6] font-semibold'
                            : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
                        }`}
                      >
                        {m.label} {snap.isCreative ? '∞' : m.count}
                      </button>
                    );
                  })}
                  {snap.isCreative && (
                    <span className="ml-1.5 text-[11px] font-medium text-[#CBE8C2] whitespace-nowrap">
                      · Darmowe (Kreatywny)
                    </span>
                  )}
                </div>
                {variantLabels && (
                  <div className="w-full flex items-center justify-center gap-1.5 pt-1.5 border-t border-[rgba(245,240,230,0.08)]">
                    <span className="text-[11px] text-[#B8AE9E] mr-1">
                      <strong className="text-[#E0A446]">Y</strong> Styl:
                    </span>
                    {([0, 1, 2] as PieceVariant[]).map((v) => {
                      const active = snap.buildPieceVariant === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => onSetBuildPieceVariant(v)}
                          className={`px-2.5 py-0.5 rounded border text-[11px] transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E0A446]/24 border-[#E0A446] text-[#F5F0E6] font-semibold'
                              : 'border-[rgba(245,240,230,0.12)] text-[#B8AE9E] hover:text-[#F5F0E6]'
                          }`}
                        >
                          {variantLabels[v]}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {OTHER_LIST.map((item) => {
                  const active = snap.buildOtherItem === item.id;
                  const inEq = countItem(snap.slots, item.id);
                  const rawCheck = canPlaceOtherItem(snap.slots, item.id, snap.nearbyStations);
                  const check = snap.isCreative
                    ? { ok: true, fromInventory: false, missingStation: null }
                    : rawCheck;
                  const costStr = PLACEABLE_BUILD_COSTS[item.id]
                    .map((c) => `${c.count} ${SHORT_RES[c.itemId] ?? c.itemId}`)
                    .join(' · ');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSetBuildOtherItem(item.id)}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E0A446]/22 border-[#E0A446] text-[#F5F0E6]'
                          : check.ok
                          ? 'bg-[rgba(40,35,30,0.82)] border-[rgba(245,240,230,0.12)] text-[#F5F0E6] hover:bg-[rgba(58,50,42,0.9)]'
                          : 'bg-[rgba(32,28,24,0.65)] border-[rgba(245,240,230,0.08)] text-[#8E8578]'
                      }`}
                    >
                      <ItemIcon itemId={item.id} size={24} />
                      <div className="flex flex-col leading-tight">
                        <span className="font-medium whitespace-nowrap">
                          {item.shortLabel}{' '}
                          <span className="text-[10px] text-[#B8AE9E]">({item.sub})</span>
                        </span>
                        <span
                          className={`text-[10px] tabular-nums ${
                            snap.isCreative
                              ? 'text-[#CBE8C2]'
                              : inEq > 0
                              ? 'text-[#CBE8C2]'
                              : check.missingStation
                              ? 'text-[#D96452]'
                              : check.ok
                              ? 'text-[#E0A446]'
                              : 'text-[#D96452]'
                          }`}
                        >
                          {snap.isCreative
                            ? 'Darmowe (Kreatywny)'
                            : inEq > 0
                            ? `W EQ: ${inEq}`
                            : check.missingStation
                            ? `Wymaga: ${STATION_LABELS[check.missingStation]}`
                            : costStr}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2-Second Ocean Drowning Danger Alert (strictly on open deep ocean without a boat) */}
        {snap.oceanDrownSeconds > 0.05 && (
          <div className="w-full max-w-[340px] bg-[rgba(78,14,18,0.94)] border border-[#FF6B6B]/70 rounded-lg px-3 py-2 text-xs">
            <div className="flex items-center justify-between text-[#FFD9D9] font-semibold mb-1">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF8080]" />
                Otwarty ocean! Wracaj na brzeg lub łódź!
              </span>
              <span className="tabular-nums text-[#FFF0F0]">
                {Math.max(0, 2 - snap.oceanDrownSeconds).toFixed(1)}s
              </span>
            </div>
            <div className="h-2 w-full bg-[rgba(22,8,10,0.9)] rounded-md overflow-hidden">
              <div
                className="h-full bg-[#FF5A5A] transition-all duration-75"
                style={{ width: `${Math.min(100, (snap.oceanDrownSeconds / 2) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Underwater-only Breath Bar (renders strictly while submerged) */}
        {snap.isUnderwater && (
          <div className="flex items-center justify-between w-full max-w-[300px] bg-[rgba(14,34,46,0.88)] border border-[rgba(110,208,240,0.34)] rounded-lg px-3 py-1.5 text-xs">
            <span className="font-medium text-[#BEEFFF] whitespace-nowrap">Powietrze</span>
            <div className="flex-1 mx-2.5 h-2 bg-[rgba(12,20,26,0.9)] border border-[rgba(140,220,248,0.2)] rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{ width: `${oxygenPct}%`, backgroundColor: oxygenBarColor }}
              />
            </div>
            <span className="tabular-nums text-[#E4F8FF] w-8 text-right font-semibold">
              {oxygenPct}%
            </span>
          </div>
        )}

        {/* Horseback Riding Status Bar */}
        {snap.isRidingHorse && (
          <div className="flex items-center gap-2.5 bg-[rgba(32,24,18,0.9)] border border-[rgba(224,164,70,0.4)] rounded-lg px-3.5 py-1.5 text-xs text-[#F5F0E6] tabular-nums">
            <span className="font-semibold text-[#F7DC88]">
              Koń · {snap.horseSpeed.toFixed(1)} m/s
            </span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="text-[#B8AE9E]">WASD jedź · Shift galop · Spacja skok · E zsiądź</span>
          </div>
        )}

        {/* Active Treasure Map Compass */}
        {snap.activeTreasureHunt && (
          <div className="flex items-center gap-2 bg-[rgba(28,22,14,0.92)] border border-[#E0A446]/55 rounded-lg px-3 py-1.5 text-[11px] text-[#F7DC88] tabular-nums">
            <Navigation
              className="w-3.5 h-3.5 text-[#E0A446] shrink-0"
              style={{ transform: `rotate(${Math.round((snap.activeTreasureHunt.relativeAngle * 180) / Math.PI)}deg)` }}
            />
            <span className="font-semibold">Skarb (X): {snap.activeTreasureHunt.label}</span>
            <span className="text-[#E0A446] font-bold">{snap.activeTreasureHunt.distance}m</span>
          </div>
        )}

        {/* Active Pirate Ship Naval Battle Bar */}
        {snap.pirateShipAlert && (
          <div className="flex flex-col gap-1 bg-[rgba(34,14,14,0.92)] border border-[#D96452]/55 rounded-lg px-3 py-1.5 text-[11px] text-[#FAD1CA] min-w-[230px] tabular-nums">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 font-semibold text-[#FFABA0]">
                <Skull className="w-3.5 h-3.5 text-[#E05646]" />
                {snap.pirateShipAlert.name}
              </span>
              <span className="flex items-center gap-1 text-[#F5F0E6]">
                <Navigation
                  className="w-3 h-3 text-[#E05646]"
                  style={{ transform: `rotate(${Math.round((snap.pirateShipAlert.relativeAngle * 180) / Math.PI)}deg)` }}
                />
                {snap.pirateShipAlert.distance}m
              </span>
            </div>
            <div className="w-full h-1.5 bg-[rgba(255,255,255,0.12)] rounded overflow-hidden">
              <div
                className="h-full bg-[#D96452] transition-all duration-150"
                style={{
                  width: `${Math.max(0, Math.min(100, (snap.pirateShipAlert.hp / Math.max(1, snap.pirateShipAlert.maxHp)) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Titan Boss Health Bar */}
        {snap.activeTitanAlert && (
          <div className="flex flex-col gap-1.5 bg-[rgba(18,12,18,0.95)] border border-[#E0A446]/70 rounded-lg px-4 py-2 text-xs text-[#F5F0E6] min-w-[300px] max-w-[440px] w-[36vw] shadow-lg tabular-nums">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="font-bold tracking-wide text-sm text-[#FFE29E]">
                  {snap.activeTitanAlert.name}
                </span>
                <span className="text-[10px] text-[#C8B8A2]">
                  {snap.activeTitanAlert.subtitle}
                  {typeof snap.activeTitanAlert.tentaclesAlive === 'number' &&
                    ` · Macki: ${snap.activeTitanAlert.tentaclesAlive}/8`}
                  {snap.activeTitanAlert.helperActive && ' · Król Szkieletów aktywny!'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#F5F0E6]">
                <Navigation
                  className="w-3.5 h-3.5 text-[#E0A446]"
                  style={{
                    transform: `rotate(${Math.round(
                      (snap.activeTitanAlert.relativeAngle * 180) / Math.PI
                    )}deg)`,
                  }}
                />
                <span>{snap.activeTitanAlert.distance}m</span>
              </div>
            </div>
            <div className="relative w-full h-2.5 bg-[rgba(255,255,255,0.12)] rounded overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (snap.activeTitanAlert.hp / Math.max(1, snap.activeTitanAlert.maxHp)) * 100
                    )
                  )}%`,
                  background:
                    snap.activeTitanAlert.id === 'kraken'
                      ? 'linear-gradient(90deg, #1ea7a0, #55f0dc)'
                      : snap.activeTitanAlert.id === 'dragon'
                      ? 'linear-gradient(90deg, #b81d18, #ff9922)'
                      : 'linear-gradient(90deg, #707d8c, #e0523d)',
                }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-[#EADCC8]">
              <span>TYTAN</span>
              <span>
                {snap.activeTitanAlert.hp} / {snap.activeTitanAlert.maxHp} HP
              </span>
            </div>
          </div>
        )}

        {/* Compact Living Titan Compass Strip */}
        {snap.titanMarkers.length > 0 && !snap.activeTitanAlert && (
          <div className="flex items-center gap-2 flex-wrap justify-center bg-[rgba(18,16,20,0.84)] border border-[rgba(224,164,70,0.32)] rounded-lg px-2.5 py-1 text-[10px] text-[#E6DCCB] tabular-nums">
            <span className="text-[#E0A446] font-semibold">Tytani:</span>
            {snap.titanMarkers.map((tm) => (
              <span key={tm.id} className="flex items-center gap-1">
                <Navigation
                  className="w-2.5 h-2.5 shrink-0"
                  style={{
                    color:
                      tm.id === 'kraken' ? '#4de8d5' : tm.id === 'dragon' ? '#ff7a24' : '#d96452',
                    transform: `rotate(${Math.round((tm.relativeAngle * 180) / Math.PI)}deg)`,
                  }}
                />
                <span>{tm.name}</span>
                <span className="text-[#B8AE9E]">{tm.distance}m</span>
              </span>
            ))}
            {(snap.altarHeartsPlaced.length > 0 ||
              countItem(snap.slots, 'heart_kraken') +
                countItem(snap.slots, 'heart_monstrum') +
                countItem(snap.slots, 'heart_dragon') >
                0) && (
              <span className="text-[#8cf5ff] font-semibold border-l border-[rgba(255,255,255,0.15)] pl-2">
                Ołtarz: {snap.altarHeartsPlaced.length}/3
              </span>
            )}
          </div>
        )}

        {/* Pirate Pistol Ammo Strip */}
        {activeSlot?.itemId === 'pirate_pistol' && (
          <div className="flex items-center gap-1.5 bg-[rgba(24,20,16,0.9)] border border-[rgba(224,164,70,0.4)] rounded-lg px-2.5 py-1 text-[11px] text-[#F5F0E6] tabular-nums">
            <Crosshair className="w-3.5 h-3.5 text-[#E0A446]" />
            <span>Kule:</span>
            <strong className="text-[#F7DC88]">
              {snap.isCreative ? '∞' : snap.pistolAmmoCount}
            </strong>
          </div>
        )}

        {/* Sailing compass & crew/galleon status bars intentionally removed for clean sea view */}

        {/* Creative Flight / Paraglider Active Status Strips */}
        {snap.isFlying && (
          <div className="flex items-center gap-2.5 bg-[rgba(28,24,18,0.9)] border border-[rgba(224,164,70,0.45)] rounded-lg px-3.5 py-1.5 text-xs text-[#F5F0E6]">
            <span className="font-semibold text-[#F7DC88]">Lot kreatywny</span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="text-[#B8AE9E]">Spacja góra · Ctrl dół · Shift szybko · 2× Spacja ląduj</span>
          </div>
        )}
        {snap.isGliding && (
          <div className="flex items-center gap-2.5 bg-[rgba(22,30,36,0.9)] border border-[rgba(127,208,245,0.45)] rounded-lg px-3.5 py-1.5 text-xs text-[#F5F0E6]">
            <span className="font-semibold text-[#7FD0F5]">Paralotnia aktywna</span>
            <span className="text-[#B8AE9E]" aria-hidden="true">·</span>
            <span className="text-[#B8AE9E]">WASD szybuj · Ogień wznosi · Spacja złóż</span>
          </div>
        )}

        {/* Active Item Name + Organized Survival Vitals:
            Left: Active tool/item + Horizontal HP & Energia bars
            Right: Vertical icon gauges for Woda, Głód & Ciepło (dynamic SVG flame) */}
        <div className="flex items-end justify-between gap-4 w-full max-w-[780px] px-1 text-xs">
          {/* Left column: Held item label + Horizontal HP & Energia */}
          <div className="flex flex-col gap-1.5 min-w-0 flex-1 max-w-[360px]">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <span className="font-medium text-[#F5F0E6] truncate drop-shadow-sm">
                {activeLabel}
              </span>
              {!snap.buildMode && activeSlot?.itemId === 'bow' && (
                <span
                  className={`tabular-nums whitespace-nowrap drop-shadow-sm ${
                    snap.arrowCount > 0 ? 'text-[#F7DC88]' : 'text-[#F4A193]'
                  }`}
                >
                  · Strzały: {snap.isCreative ? '∞' : snap.arrowCount}
                </span>
              )}
              {snap.isCreative && !snap.isFlying && (
                <span className="text-[#F7DC88] font-medium whitespace-nowrap drop-shadow-sm">
                  · 2× Spacja = lot
                </span>
              )}
              {snap.hasParaglider && !snap.isGliding && !snap.isFlying && !snap.isSailing && (
                <span className="text-[#7FD0F5] font-medium whitespace-nowrap drop-shadow-sm">
                  · Spacja w locie = paralotnia
                </span>
              )}
              {snap.isBlocking && (
                <span className="text-[#F7DC88] font-medium whitespace-nowrap drop-shadow-sm">
                  · Blok aktywny
                </span>
              )}
              {snap.isSpyglassZoom && (
                <span className="text-[#CBE2EE] font-medium whitespace-nowrap drop-shadow-sm">
                  · Przybliżenie
                </span>
              )}
              {snap.isSprinting && !snap.isCrouching && (
                <span className="text-[#F7DC88] font-medium whitespace-nowrap drop-shadow-sm">
                  · Sprint
                </span>
              )}
              {snap.isCrouching && (
                <span className="text-[#CBE8C2] font-medium whitespace-nowrap drop-shadow-sm">
                  · Kucanie (celownik)
                </span>
              )}
            </div>

            <div className="bg-[rgba(24,21,18,0.84)] border border-[rgba(245,240,230,0.14)] rounded-lg px-2.5 py-1.5 flex flex-col gap-1">
              {/* HP Horizontal Bar */}
              <div className="flex items-center gap-2">
                <span className="text-[#F5F0E6] font-semibold w-7 shrink-0">HP</span>
                <div className="flex-1 h-2.5 bg-[rgba(14,12,10,0.9)] border border-[rgba(245,240,230,0.12)] rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-200"
                    style={{ width: `${hpBarPct}%`, backgroundColor: hpBarColor }}
                  />
                </div>
                <span className="tabular-nums text-[#F5F0E6] w-14 text-right font-semibold">
                  {Math.ceil(snap.hp)}/{maxHp}
                </span>
              </div>

              {/* Energia Horizontal Bar */}
              <div className="flex items-center gap-2">
                <span className="text-[#F7DC88] font-medium w-7 shrink-0 text-[11px]">En.</span>
                <div className="flex-1 h-1.5 bg-[rgba(14,12,10,0.9)] border border-[rgba(245,240,230,0.1)] rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-200"
                    style={{ width: `${staminaPct}%`, backgroundColor: staminaBarColor }}
                  />
                </div>
                <span className="tabular-nums text-[#B8AE9E] w-7 text-right text-[11px]">
                  {staminaPct}
                </span>
              </div>
            </div>
          </div>

          {/* Right cluster: 3 Vertical Icon Gauges (Woda, Głód, Ciepło Flame) */}
          <div className="flex items-end gap-2 shrink-0">
            {/* Woda Vertical Gauge */}
            <div
              className="relative w-12 h-13 rounded-lg bg-[rgba(24,21,18,0.86)] border border-[rgba(245,240,230,0.16)] overflow-hidden flex flex-col items-center justify-between py-1"
              title={`Woda: ${thirstPct}%`}
            >
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-200"
                style={{
                  height: `${Math.max(4, thirstPct)}%`,
                  backgroundColor: thirstBarColor,
                  opacity: 0.34,
                }}
              />
              <svg viewBox="0 0 24 24" className="relative z-10 w-5 h-5 mt-0.5" aria-hidden="true">
                <path
                  d="M12 2.5 C12 2.5 5.5 10.2 5.5 14.8 A6.5 6.5 0 0 0 18.5 14.8 C18.5 10.2 12 2.5 12 2.5 Z"
                  fill="rgba(16,24,30,0.75)"
                  stroke="#7FD0F5"
                  strokeWidth="1.6"
                />
                <clipPath id="brzeg-water-clip">
                  <path d="M12 3.4 C12 3.4 6.2 10.4 6.2 14.8 A5.8 5.8 0 0 0 17.8 14.8 C17.8 10.4 12 3.4 12 3.4 Z" />
                </clipPath>
                <rect
                  x="4"
                  y={21 - (thirstPct / 100) * 18}
                  width="16"
                  height="18"
                  fill={thirstBarColor}
                  clipPath="url(#brzeg-water-clip)"
                />
              </svg>
              <span className="relative z-10 text-[10px] font-semibold tabular-nums text-[#F5F0E6] leading-none">
                {thirstPct}%
              </span>
            </div>

            {/* Głód Vertical Gauge */}
            <div
              className="relative w-12 h-13 rounded-lg bg-[rgba(24,21,18,0.86)] border border-[rgba(245,240,230,0.16)] overflow-hidden flex flex-col items-center justify-between py-1"
              title={`Głód: ${hungerPct}%`}
            >
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-200"
                style={{
                  height: `${Math.max(4, hungerPct)}%`,
                  backgroundColor: hungerBarColor,
                  opacity: 0.34,
                }}
              />
              <svg viewBox="0 0 24 24" className="relative z-10 w-5 h-5 mt-0.5" aria-hidden="true">
                <path
                  d="M4 14.5 C4 9, 20 9, 20 14.5 C20 17.8, 17.5 18.8, 12 18.8 C6.5 18.8, 4 17.8, 4 14.5 Z"
                  fill="rgba(26,22,16,0.75)"
                  stroke="#CBE8C2"
                  strokeWidth="1.5"
                />
                <clipPath id="brzeg-hunger-clip">
                  <path d="M4.8 14.5 C4.8 9.8, 19.2 9.8, 19.2 14.5 C19.2 17.2, 17 18.1, 12 18.1 C7 18.1, 4.8 17.2, 4.8 14.5 Z" />
                </clipPath>
                <rect
                  x="3"
                  y={19 - (hungerPct / 100) * 10}
                  width="18"
                  height="11"
                  fill={hungerBarColor}
                  clipPath="url(#brzeg-hunger-clip)"
                />
              </svg>
              <span className="relative z-10 text-[10px] font-semibold tabular-nums text-[#F5F0E6] leading-none">
                {hungerPct}%
              </span>
            </div>

            {/* Ciepło Vertical Flame Gauge (SVG Flame filling bottom-to-top) */}
            <div
              className="relative w-12 h-13 rounded-lg bg-[rgba(24,21,18,0.86)] border border-[rgba(245,240,230,0.16)] overflow-hidden flex flex-col items-center justify-between py-1"
              title={`${snap.isNearWarmth ? 'Ogień' : snap.isSheltered ? 'Dach' : 'Ciepło'}: ${warmthPct}%`}
            >
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-200"
                style={{
                  height: `${Math.max(4, warmthPct)}%`,
                  backgroundColor: warmthBarColor,
                  opacity: 0.28,
                }}
              />
              <svg viewBox="0 0 24 24" className="relative z-10 w-5 h-5 mt-0.5" aria-hidden="true">
                <defs>
                  <clipPath id="brzeg-warmth-flame-clip">
                    <path d="M12.2 2.2 C15.2 6.4 18.4 9.5 18.4 13.9 A6.4 6.4 0 0 1 5.6 13.9 C5.6 10.6 7.3 8.1 8.8 6.4 C9.1 8.1 10.1 9.0 10.8 9.2 C10.4 6.7 11.2 4.3 12.2 2.2 Z" />
                  </clipPath>
                </defs>
                {/* Dark Flame Silhouette */}
                <path
                  d="M12.2 2.2 C15.2 6.4 18.4 9.5 18.4 13.9 A6.4 6.4 0 0 1 5.6 13.9 C5.6 10.6 7.3 8.1 8.8 6.4 C9.1 8.1 10.1 9.0 10.8 9.2 C10.4 6.7 11.2 4.3 12.2 2.2 Z"
                  fill="rgba(22,18,14,0.82)"
                  stroke={snap.isNearWarmth ? '#FFBC70' : snap.isCold ? '#8DD2FF' : '#E8B878'}
                  strokeWidth="1.4"
                />
                {/* Dynamic Bottom-to-Top Fill */}
                <rect
                  x="4"
                  y={20.5 - (warmthPct / 100) * 18.5}
                  width="16"
                  height="20"
                  fill={warmthBarColor}
                  clipPath="url(#brzeg-warmth-flame-clip)"
                />
                {/* Inner bright flame core when warm */}
                {warmthPct >= 38 && (
                  <path
                    d="M12 11.2 C13.5 13.2 14.4 14.8 14.4 16.5 A2.4 2.4 0 0 1 9.6 16.5 C9.6 14.6 10.7 12.9 12 11.2 Z"
                    fill="#FFE282"
                    opacity={Math.min(0.95, warmthPct / 100)}
                    clipPath="url(#brzeg-warmth-flame-clip)"
                  />
                )}
              </svg>
              <span
                className={`relative z-10 text-[10px] font-semibold tabular-nums leading-none ${
                  snap.isNearWarmth
                    ? 'text-[#FFBC70]'
                    : snap.isCold
                    ? 'text-[#8DD2FF]'
                    : 'text-[#F5F0E6]'
                }`}
              >
                {warmthPct}%
              </span>
            </div>
          </div>
        </div>

        {/* 8-Slot Hotbar */}
        <div className="pointer-events-auto bg-[rgba(24,21,18,0.88)] border border-[rgba(245,240,230,0.16)] rounded-xl p-1.5 flex items-center gap-1.5">
          {Array.from({ length: HOTBAR_SIZE }, (_, idx) => {
            const slot = snap.slots[idx];
            const isSelected = !snap.buildMode && snap.selectedHotbar === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectHotbar(idx)}
                className={`relative w-13 h-13 sm:w-14 sm:h-14 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[rgba(224,164,70,0.2)] border-[#E0A446]'
                    : 'bg-[rgba(40,35,30,0.85)] border-[rgba(245,240,230,0.1)] hover:bg-[rgba(58,50,42,0.92)]'
                }`}
              >
                <span className="absolute top-0.5 left-1.5 text-[10px] tabular-nums text-[#B8AE9E]">
                  {idx + 1}
                </span>
                {slot && (
                  <>
                    <ItemIcon
                      itemId={slot.itemId}
                      size={32}
                      lockId={slot.lockId}
                      keyColor={slot.keyColor}
                    />
                    {slot.itemId === 'key' && slot.lockId !== undefined ? (
                      <span className="absolute bottom-0.5 right-1 text-[10px] font-semibold tabular-nums text-[#F7DC88]">
                        #{slot.lockId}
                      </span>
                    ) : slot.itemId === 'water_flask' ? (
                      <span className="absolute bottom-0.5 right-1 text-[10px] font-semibold tabular-nums text-[#7FD0F5]">
                        {slot.charges ?? 3}/3
                      </span>
                    ) : (
                      slot.count > 1 && (
                        <span className="absolute bottom-0.5 right-1.5 text-[11px] font-semibold tabular-nums text-[#F5F0E6]">
                          {slot.count}
                        </span>
                      )
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

