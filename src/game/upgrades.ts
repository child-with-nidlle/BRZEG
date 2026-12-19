import type { UpgradeBranchId, UpgradeId, UpgradeTreeState } from './types';

export interface UpgradeNodeDef {
  id: UpgradeId;
  branch: UpgradeBranchId;
  tier: 1 | 2 | 3;
  name: string;
  description: string;
  bonusSummary: string;
  cost: number;
  requires?: UpgradeId;
}

export interface UpgradeBranchInfo {
  id: UpgradeBranchId;
  name: string;
  subtitle: string;
  accentHex: string;
}

export const UPGRADE_BRANCHES: UpgradeBranchInfo[] = [
  {
    id: 'survival',
    name: 'Przetrwanie',
    subtitle: 'Zdrowie, odporność na mróz i gojenie ran',
    accentHex: '#78B367',
  },
  {
    id: 'gathering',
    name: 'Rzemiosło i Zbiór',
    subtitle: 'Szybsze wydobycie, oszczędny wytop i plony',
    accentHex: '#E0A446',
  },
  {
    id: 'combat',
    name: 'Walka i Łowiectwo',
    subtitle: 'Większe obrażenia, parada i ciosy krytyczne',
    accentHex: '#D96452',
  },
  {
    id: 'exploration',
    name: 'Żegluga i Eksploracja',
    subtitle: 'Szybkość łodzi, paralotni, konia i nurkowanie',
    accentHex: '#5AB7DC',
  },
];

export const UPGRADE_NODES: UpgradeNodeDef[] = [
  // Branch 1: Survival
  {
    id: 'vitality_1',
    branch: 'survival',
    tier: 1,
    name: 'Żelazne zdrowie',
    description: 'Wzmacnia organizm podczas długich wypraw na nieznane wyspy.',
    bonusSummary: '+25 maks. HP · +15% regeneracji zdrowia',
    cost: 1,
  },
  {
    id: 'insulation_2',
    branch: 'survival',
    tier: 2,
    name: 'Hart ducha',
    description: 'Ciało lepiej znosi zamiecie Mroźnych Gór i skwar Słonecznych Krain.',
    bonusSummary: '-35% utraty ciepła · -25% pragnienia',
    cost: 1,
    requires: 'vitality_1',
  },
  {
    id: 'medic_3',
    branch: 'survival',
    tier: 3,
    name: 'Mistrz przetrwania',
    description: 'Szczytowa odporność: głębokie rany szybko przestają krwawić.',
    bonusSummary: '+35 maks. HP (160) · -50% krwawienia · 2× gojenie',
    cost: 2,
    requires: 'insulation_2',
  },

  // Branch 2: Gathering & Crafting
  {
    id: 'harvester_1',
    branch: 'gathering',
    tier: 1,
    name: 'Pewna ręka',
    description: 'Precyzyjne uderzenia wydobywają więcej drewna, kamienia i rud.',
    bonusSummary: '+25% surowców z drzew i złóż · więcej nasion',
    cost: 1,
  },
  {
    id: 'smelter_2',
    branch: 'gathering',
    tier: 2,
    name: 'Oszczędny paleniskowiec',
    description: 'Lepsze prowadzenie żaru pozwala wytopić sztabki przy mniejszej ilości węgla.',
    bonusSummary: '-35% kosztu węgla w Piecu · +20% HP budowli',
    cost: 1,
    requires: 'harvester_1',
  },
  {
    id: 'master_crafter_3',
    branch: 'gathering',
    tier: 3,
    name: 'Złota żyła',
    description: 'Każde pole, ruda i krzew może obdarować Cię podwójnym zbiorem.',
    bonusSummary: '25% szansy na podwójny plon · +15% tempa pracy',
    cost: 2,
    requires: 'smelter_2',
  },

  // Branch 3: Combat
  {
    id: 'warrior_1',
    branch: 'combat',
    tier: 1,
    name: 'Silne ramię',
    description: 'Potężniejszy zamach mieczem oraz mocniejszy naciąg cięciwy łuku.',
    bonusSummary: '+20% obrażeń wręcz i z łuku · szybszy zamach',
    cost: 1,
  },
  {
    id: 'duelist_2',
    branch: 'combat',
    tier: 2,
    name: 'Refleks szermierza',
    description: 'Błyskawiczne uniki i pewne parowanie ciosów nocnych szkieletów.',
    bonusSummary: '-25% kosztu energii na sprint/unik · lepszy blok',
    cost: 1,
    requires: 'warrior_1',
  },
  {
    id: 'slayer_3',
    branch: 'combat',
    tier: 3,
    name: 'Zabójca z cienia',
    description: 'Bezlitosne ciosy trafiające w czułe punkty przeciwników i strażników.',
    bonusSummary: '+22% szansy na cios krytyczny (×1.6) · brak krwawienia przy bloku',
    cost: 2,
    requires: 'duelist_2',
  },

  // Branch 4: Exploration & Sailing
  {
    id: 'sailor_1',
    branch: 'exploration',
    tier: 1,
    name: 'Wilk morski',
    description: 'Pewniejszy chwyt steru i pojemniejsze płuca podczas nurkowania.',
    bonusSummary: '+25% prędkości łodzi · +35% powietrza pod wodą',
    cost: 1,
  },
  {
    id: 'windrider_2',
    branch: 'exploration',
    tier: 2,
    name: 'Skrzydła wiatru',
    description: 'Mistrzowskie wykorzystanie prądów powietrznych i szybszy galop wierzchowca.',
    bonusSummary: 'Paralotnia opada 40% wolniej · +20% prędkości konia',
    cost: 1,
    requires: 'sailor_1',
  },
  {
    id: 'navigator_3',
    branch: 'exploration',
    tier: 3,
    name: 'Kapitan archipelagu',
    description: 'Pełne opanowanie wiatrów oceanicznych oraz bezbłędne oko do ukrytych skarbów.',
    bonusSummary: '+35% dodatkowej prędkości żeglugi · +40% łupów ze skrzyń',
    cost: 2,
    requires: 'windrider_2',
  },
];

export const UPGRADE_NODE_MAP: Record<UpgradeId, UpgradeNodeDef> = Object.fromEntries(
  UPGRADE_NODES.map((n) => [n.id, n])
) as Record<UpgradeId, UpgradeNodeDef>;

export function getXpRequiredForLevel(level: number): number {
  return Math.round(90 + (Math.max(1, level) - 1) * 55 + Math.pow(Math.max(0, level - 1), 1.35) * 18);
}

export function createInitialUpgradeTreeState(): UpgradeTreeState {
  return {
    xp: 0,
    level: 1,
    skillPoints: 0,
    unlocked: [],
  };
}

export function normalizeUpgradeTreeState(raw?: Partial<UpgradeTreeState> | null): UpgradeTreeState {
  const base = createInitialUpgradeTreeState();
  if (!raw) return base;
  const validIds = new Set(UPGRADE_NODES.map((n) => n.id));
  const unlocked: UpgradeId[] = Array.isArray(raw.unlocked)
    ? raw.unlocked.filter((id): id is UpgradeId => validIds.has(id))
    : [];
  return {
    xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? Math.max(0, Math.floor(raw.xp)) : 0,
    level:
      typeof raw.level === 'number' && Number.isFinite(raw.level) ? Math.max(1, Math.floor(raw.level)) : 1,
    skillPoints:
      typeof raw.skillPoints === 'number' && Number.isFinite(raw.skillPoints)
        ? Math.max(0, Math.floor(raw.skillPoints))
        : 0,
    unlocked: Array.from(new Set(unlocked)),
  };
}

export function canUnlockUpgrade(
  state: UpgradeTreeState,
  id: UpgradeId,
  isCreative = false
): { ok: boolean; reason?: string } {
  const node = UPGRADE_NODE_MAP[id];
  if (!node) return { ok: false, reason: 'Nieznane ulepszenie' };
  if (state.unlocked.includes(id)) return { ok: false, reason: 'Już odblokowane' };
  if (node.requires && !state.unlocked.includes(node.requires)) {
    const req = UPGRADE_NODE_MAP[node.requires];
    return { ok: false, reason: `Wymaga: ${req.name}` };
  }
  if (!isCreative && state.skillPoints < node.cost) {
    return { ok: false, reason: `Brak punktów (${state.skillPoints}/${node.cost})` };
  }
  return { ok: true };
}

export interface UpgradeBonuses {
  maxHp: number;
  hpRegenMult: number;
  coldLossMult: number;
  thirstDrainMult: number;
  bleedMult: number;
  woundHealMult: number;
  gatherMult: number;
  coalCostMult: number;
  buildMaxHpMult: number;
  doubleDropChance: number;
  taskSpeedBonus: number;
  damageMult: number;
  swingSpeedMult: number;
  staminaCostMult: number;
  critChanceBonus: number;
  critMult: number;
  noBleedOnBlock: boolean;
  boatSpeedMult: number;
  oxygenDrainMult: number;
  glideSinkMult: number;
  horseSpeedMult: number;
  treasureBonusMult: number;
}

export function computeUpgradeBonuses(unlocked: UpgradeId[]): UpgradeBonuses {
  const has = (id: UpgradeId) => unlocked.includes(id);
  let maxHp = 100;
  if (has('vitality_1')) maxHp += 25;
  if (has('medic_3')) maxHp += 35;

  let boatSpeedMult = 1;
  if (has('sailor_1')) boatSpeedMult += 0.25;
  if (has('navigator_3')) boatSpeedMult += 0.35;

  return {
    maxHp,
    hpRegenMult: has('vitality_1') ? 1.15 : 1,
    coldLossMult: has('insulation_2') ? 0.65 : 1,
    thirstDrainMult: has('insulation_2') ? 0.75 : 1,
    bleedMult: has('medic_3') ? 0.5 : 1,
    woundHealMult: has('medic_3') ? 2.0 : 1,
    gatherMult: has('harvester_1') ? 1.25 : 1,
    coalCostMult: has('smelter_2') ? 0.65 : 1,
    buildMaxHpMult: has('smelter_2') ? 1.2 : 1,
    doubleDropChance: has('master_crafter_3') ? 0.25 : 0,
    taskSpeedBonus: has('master_crafter_3') ? 0.15 : 0,
    damageMult: has('warrior_1') ? 1.2 : 1,
    swingSpeedMult: has('warrior_1') ? 1.14 : 1,
    staminaCostMult: has('duelist_2') ? 0.75 : 1,
    critChanceBonus: has('slayer_3') ? 0.22 : 0,
    critMult: has('slayer_3') ? 1.6 : 1.5,
    noBleedOnBlock: has('slayer_3'),
    boatSpeedMult,
    oxygenDrainMult: has('sailor_1') ? 0.65 : 1,
    glideSinkMult: has('windrider_2') ? 0.6 : 1,
    horseSpeedMult: has('windrider_2') ? 1.2 : 1,
    treasureBonusMult: has('navigator_3') ? 1.4 : 1,
  };
}
