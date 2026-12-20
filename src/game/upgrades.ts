import type { UpgradeBranchId, UpgradeId, UpgradeTreeState } from './types';

export type UpgradeNodeTier = 1 | 2 | 3 | 4;

export type UpgradeStatKey =
  | 'maxHp'
  | 'hpRegenMult'
  | 'coldLossMult'
  | 'thirstDrainMult'
  | 'bleedMult'
  | 'woundHealMult'
  | 'gatherMult'
  | 'coalCostMult'
  | 'buildMaxHpMult'
  | 'doubleDropChance'
  | 'taskSpeedBonus'
  | 'damageMult'
  | 'swingSpeedMult'
  | 'staminaCostMult'
  | 'critChanceBonus'
  | 'critMult'
  | 'noBleedOnBlock'
  | 'boatSpeedMult'
  | 'oxygenDrainMult'
  | 'glideSinkMult'
  | 'horseSpeedMult'
  | 'treasureBonusMult'
  | 'pistolDmgMult'
  | 'cannonDmgMult'
  | 'bowDmgMult'
  | 'xpGainMult'
  | 'lifesteal'
  | 'thorns'
  | 'evasion'
  | 'executeBonus'
  | 'quickdraw'
  | 'hullRegen'
  | 'tailwind'
  | 'blueprintSpeedMult'
  | 'blueprintRefund'
  | 'bossDmgMult'
  | 'fireResistMult'
  | 'nightSpeedMult'
  | 'rainGatherMult';

export interface UpgradeNodeDef {
  id: UpgradeId;
  branch: UpgradeBranchId;
  branchIndex: number;
  subBranchIndex: number;
  ring: number;
  tier: UpgradeNodeTier;
  tierLabel: 'Zwykły' | 'Ważny' | 'Kluczowy' | 'Mistrzowski';
  name: string;
  description: string;
  bonusSummary: string;
  cost: number;
  requires?: UpgradeId;
  parents: UpgradeId[];
  x: number;
  y: number;
  statKey: UpgradeStatKey;
  statValue: number;
}

export interface UpgradeEdgeDef {
  from: UpgradeId;
  to: UpgradeId;
  branch: UpgradeBranchId;
  isCrossLink?: boolean;
}

export interface UpgradeBranchInfo {
  id: UpgradeBranchId;
  index: number;
  name: string;
  subtitle: string;
  accentHex: string;
  angle: number;
  subNames: [string, string, string, string, string];
  nodePrefixes: string[];
  statPool: UpgradeStatKey[];
}

export const TOTAL_UPGRADE_NODE_TARGET = 2000;
const NODES_PER_BRANCH = 200;
const SUB_BRANCHES_PER_BRANCH = 5;
const NODES_PER_SUB_BRANCH = NODES_PER_BRANCH / SUB_BRANCHES_PER_BRANCH; // 40

export const UPGRADE_BRANCHES: UpgradeBranchInfo[] = [
  {
    id: 'survival',
    index: 0,
    name: 'Przetrwanie',
    subtitle: 'Żywotność, regeneracja, wampiryzm, gojenie ran i wytrzymałość',
    accentHex: '#78B367',
    angle: 0,
    subNames: ['Witalność', 'Regeneracja', 'Twarda Skóra', 'Chirurgia', 'Niezłomność'],
    nodePrefixes: ['Serce', 'Puls', 'Tętno', 'Hart', 'Wigor', 'Odporność', 'Wola', 'Krew', 'Kościec', 'Oddech'],
    statPool: ['maxHp', 'hpRegenMult', 'woundHealMult', 'bleedMult', 'staminaCostMult', 'lifesteal'],
  },
  {
    id: 'gathering',
    index: 1,
    name: 'Zbiór i Rzemiosło',
    subtitle: 'Wydobycie rud, wyrąb lasów, oszczędny wytop i podwójne łupy',
    accentHex: '#E0A446',
    angle: (Math.PI * 2 * 1) / 10,
    subNames: ['Górnictwo', 'Drwalnictwo', 'Hutnictwo', 'Mistrzowski Cios', 'Efektywność'],
    nodePrefixes: ['Żyła', 'Kilof', 'Siekiera', 'Piec', 'Kowadło', 'Złoty Ruch', 'Dłuto', 'Rytm', 'Kuźnia', 'Kruszec'],
    statPool: ['gatherMult', 'coalCostMult', 'doubleDropChance', 'taskSpeedBonus', 'rainGatherMult', 'xpGainMult'],
  },
  {
    id: 'combat',
    index: 2,
    name: 'Walka Wręcz',
    subtitle: 'Obrażenia mieczy, krytyki, egzekucja, ciernie i parowanie',
    accentHex: '#D96452',
    angle: (Math.PI * 2 * 2) / 10,
    subNames: ['Siła Ciosu', 'Krytyki', 'Szermierka', 'Parada', 'Berserk'],
    nodePrefixes: ['Ostrze', 'Zamach', 'Furia', 'Sztych', 'Kontra', 'Szał', 'Wyrok', 'Klątwa', 'Cierń', 'Blask Stali'],
    statPool: ['damageMult', 'swingSpeedMult', 'critChanceBonus', 'critMult', 'executeBonus', 'bossDmgMult', 'thorns', 'noBleedOnBlock'],
  },
  {
    id: 'exploration',
    index: 3,
    name: 'Żegluga i Podróże',
    subtitle: 'Szybkość statków, unik, paralotnie, konie oraz pojemność płuc',
    accentHex: '#5AB7DC',
    angle: (Math.PI * 2 * 3) / 10,
    subNames: ['Żagle', 'Nurkowanie', 'Jeździectwo', 'Paralotnia', 'Odkrywca'],
    nodePrefixes: ['Wiatr', 'Kurs', 'Fala', 'Galop', 'Płuca', 'Lot', 'Horyzont', 'Kompas', 'Bryza', 'Prąd'],
    statPool: ['boatSpeedMult', 'oxygenDrainMult', 'glideSinkMult', 'horseSpeedMult', 'tailwind', 'nightSpeedMult', 'evasion'],
  },
  {
    id: 'ranged',
    index: 4,
    name: 'Strzelectwo i Pistolety',
    subtitle: 'Celność, szybkie przeładowanie i moc łuków oraz pistoletów',
    accentHex: '#F28C48',
    angle: (Math.PI * 2 * 4) / 10,
    subNames: ['Skałkowce', 'Łucznictwo', 'Przebicie', 'Proch', 'Sokole Oko'],
    nodePrefixes: ['Lufa', 'Cięciwa', 'Proch', 'Strzała', 'Kula', 'Oko', 'Salwa', 'Spust', 'Grot', 'Celownik'],
    statPool: ['pistolDmgMult', 'bowDmgMult', 'quickdraw', 'critChanceBonus', 'critMult', 'swingSpeedMult'],
  },
  {
    id: 'naval',
    index: 5,
    name: 'Wojna Morska i Armaty',
    subtitle: 'Salwy burtowe, cieśla pokładowy, pancerz okrętów i manewry',
    accentHex: '#4C91C9',
    angle: (Math.PI * 2 * 5) / 10,
    subNames: ['Artyleria', 'Kadłub', 'Załoga', 'Burta', 'Flota'],
    nodePrefixes: ['Armata', 'Burta', 'Kartacz', 'Kotwica', 'Maszt', 'Galeon', 'Bateria', 'Admirał', 'Kil', 'Rufa'],
    statPool: ['cannonDmgMult', 'hullRegen', 'boatSpeedMult', 'tailwind', 'buildMaxHpMult', 'damageMult'],
  },
  {
    id: 'farming',
    index: 6,
    name: 'Rolnictwo i Hodowla',
    subtitle: 'Plony, nawodnienie, zapasy energii i szybsze prace gospodarskie',
    accentHex: '#9BD15E',
    angle: (Math.PI * 2 * 6) / 10,
    subNames: ['Zboża', 'Zielarstwo', 'Pasieka', 'Nawodnienie', 'Stado'],
    nodePrefixes: ['Kłos', 'Ziarno', 'Miód', 'Woda', 'Zioło', 'Żniwa', 'Gleba', 'Zbiory', 'Siew', 'Pastwisko'],
    statPool: ['doubleDropChance', 'thirstDrainMult', 'taskSpeedBonus', 'hpRegenMult', 'gatherMult'],
  },
  {
    id: 'building',
    index: 7,
    name: 'Architektura i Twierdze',
    subtitle: 'Wytrzymałe mury, szybsza budowa i mniejsze zużycie paliwa',
    accentHex: '#C4A57B',
    angle: (Math.PI * 2 * 7) / 10,
    subNames: ['Mury', 'Fundamenty', 'Kuźnia', 'Port', 'Cytadela'],
    nodePrefixes: ['Bastion', 'Mur', 'Belka', 'Filar', 'Dach', 'Brama', 'Palisada', 'Twierdza', 'Wieża', 'Wał'],
    statPool: ['buildMaxHpMult', 'blueprintSpeedMult', 'blueprintRefund', 'coalCostMult', 'taskSpeedBonus', 'maxHp', 'thorns'],
  },
  {
    id: 'frostfire',
    index: 8,
    name: 'Żywioły i Odporność',
    subtitle: 'Odporność na zamiecie, ogień wulkanów, skwar i trucizny',
    accentHex: '#8B7CE8',
    angle: (Math.PI * 2 * 8) / 10,
    subNames: ['Mróz', 'Ogień', 'Pustynia', 'Błyskawica', 'Równowaga'],
    nodePrefixes: ['Szron', 'Żar', 'Oaza', 'Grom', 'Tarcza', 'Alchemia', 'Runa', 'Aura', 'Popiół', 'Kryształ'],
    statPool: ['coldLossMult', 'fireResistMult', 'thirstDrainMult', 'bleedMult', 'woundHealMult', 'evasion', 'xpGainMult'],
  },
  {
    id: 'fortune',
    index: 9,
    name: 'Skarby i Łup',
    subtitle: 'Więcej złota, monet, pereł i doświadczenia ze skrzyń oraz piratów',
    accentHex: '#F5C74D',
    angle: (Math.PI * 2 * 9) / 10,
    subNames: ['Mapy Skarbów', 'Korsarstwo', 'Mądrość', 'Szczęście', 'Złoty Wiek'],
    nodePrefixes: ['Skarb', 'Moneta', 'Perła', 'Bursztyn', 'Korona', 'Fart', 'Zdobycz', 'Legenda', 'Talizman', 'Skarbiec'],
    statPool: ['treasureBonusMult', 'xpGainMult', 'doubleDropChance', 'lifesteal', 'executeBonus', 'pistolDmgMult'],
  },
];

// Large rich Polish adjective pool so names feel authored & never duplicate across 2,000 nodes
const ADJECTIVES_POOL = [
  'Młode', 'Proste', 'Zwinne', 'Czujne', 'Wytrwałe', 'Pewne', 'Ostre', 'Ciche',
  'Hartowane', 'Wzmocnione', 'Szkolone', 'Precyzyjne', 'Srebrne', 'Głębokie', 'Żelazne',
  'Starożytne', 'Królewskie', 'Runiczne', 'Tytaniczne', 'Morskie', 'Złote', 'Krwiste',
  'Burzowe', 'Świetliste', 'Górskie', 'Cierniste', 'Bursztynowe', 'Głębinowe', 'Korsarskie',
  'Wietrzne', 'Księżycowe', 'Słoneczne', 'Magiczne', 'Płomienne', 'Mroźne', 'Wulkaniczne',
  'Szafirowe', 'Szmaragdowe', 'Obsydianowe', 'Spiżowe', 'Stalowe', 'Koralowe', 'Północne',
  'Południowe', 'Wschodnie', 'Zachodnie', 'Żelaziste', 'Szybkie', 'Gwałtowne', 'Niezłomne',
  'Legendarne', 'Boskie', 'Mistrzowskie', 'Nieśmiertelne', 'Absolutne', 'Pradawne', 'Wieczne',
];

const SUFFIXES_POOL = [
  'Świtu', 'Zmierzchu', 'Oceanu', 'Wichru', 'Burzy', 'Szczytów', 'Wulkanu', 'Pustyni',
  'Głębin', 'Fortecy', 'Korsarzy', 'Władców', 'Tytanów', 'Przodków', 'Gwiezdnych Dróg',
  'Północy', 'Południa', 'Horyzontu', 'Krawędzi', 'Ognia', 'Szronu', 'Piorunów',
  'Żelaza', 'Złota', 'Bursztynu', 'Perły', 'Korony', 'Skał', 'Koralu', 'Fali',
];

function formatStatBonus(key: UpgradeStatKey, val: number): { short: string; desc: string } {
  switch (key) {
    case 'maxHp':
      return { short: `+${val} maks. HP`, desc: `Trwale zwiększa maksymalne zdrowie o ${val} pkt.` };
    case 'hpRegenMult':
      return { short: `+${(val * 100).toFixed(1)}% regen. HP`, desc: `Przyspiesza naturalne odzyskiwanie zdrowia.` };
    case 'coldLossMult':
      return { short: `-${(val * 100).toFixed(1)}% utraty ciepła`, desc: `Zmniejsza wychłodzenie podczas mrozów i zamieci.` };
    case 'thirstDrainMult':
      return { short: `-${(val * 100).toFixed(1)}% pragnienia`, desc: `Spowalnia utratę nawodnienia w upale i walce.` };
    case 'bleedMult':
      return { short: `-${(val * 100).toFixed(1)}% krwawienia`, desc: `Osłabia krwotoki po ugryzieniach i ciosach.` };
    case 'woundHealMult':
      return { short: `+${(val * 100).toFixed(1)}% gojenia ran`, desc: `Przyspiesza leczenie ran oraz opatrunków.` };
    case 'gatherMult':
      return { short: `+${(val * 100).toFixed(1)}% zbioru`, desc: `Zwiększa ilość surowców z drzew, złóż i krzewów.` };
    case 'coalCostMult':
      return { short: `-${(val * 100).toFixed(1)}% węgla w piecu`, desc: `Obniża zużycie paliwa podczas wytopu.` };
    case 'buildMaxHpMult':
      return { short: `+${(val * 100).toFixed(1)}% HP budowli`, desc: `Wzmacnia mury, bramy oraz konstrukcje obronne.` };
    case 'doubleDropChance':
      return { short: `+${(val * 100).toFixed(1)}% podwójny łup`, desc: `Zwiększa szansę na podwójne plony i rudy.` };
    case 'taskSpeedBonus':
      return { short: `+${(val * 100).toFixed(1)}% tempa pracy`, desc: `Przyspiesza ścinanie, kopanie i wykonywanie zadań.` };
    case 'damageMult':
      return { short: `+${(val * 100).toFixed(1)}% obrażeń wręcz`, desc: `Wzmacnia wszystkie ciosy mieczem, toporem i szpadlem.` };
    case 'swingSpeedMult':
      return { short: `+${(val * 100).toFixed(1)}% szybk. ataku`, desc: `Skraca przerwy między kolejnymi uderzeniami.` };
    case 'staminaCostMult':
      return { short: `-${(val * 100).toFixed(1)}% kosztu energii`, desc: `Zmniejsza zużycie staminy przy sprincie i uniku.` };
    case 'critChanceBonus':
      return { short: `+${(val * 100).toFixed(1)}% szansy krytyka`, desc: `Częściej wyprowadza potężne trafienia krytyczne.` };
    case 'critMult':
      return { short: `+${(val * 100).toFixed(1)}% mocy krytyka`, desc: `Zwiększa mnożnik obrażeń trafień krytycznych.` };
    case 'noBleedOnBlock':
      return { short: 'Ochrona bloku przed raną', desc: `Skuteczny blok mieczem powstrzymuje krwotok.` };
    case 'boatSpeedMult':
      return { short: `+${(val * 100).toFixed(1)}% prędkości statku`, desc: `Zwiększa szybkość żeglugi łodzi, slupów i galeonów.` };
    case 'oxygenDrainMult':
      return { short: `-${(val * 100).toFixed(1)}% utraty tlenu`, desc: `Pozwala dłużej nurkować pod wodą.` };
    case 'glideSinkMult':
      return { short: `-${(val * 100).toFixed(1)}% opadania`, desc: `Wydłuża lot paralotnią nad oceanem i wyspami.` };
    case 'horseSpeedMult':
      return { short: `+${(val * 100).toFixed(1)}% szybkości konia`, desc: `Przyspiesza galop podczas jazdy konnej.` };
    case 'treasureBonusMult':
      return { short: `+${(val * 100).toFixed(1)}% skarbów`, desc: `Zwiększa łup ze skrzyń, map skarbów i piratów.` };
    case 'pistolDmgMult':
      return { short: `+${(val * 100).toFixed(1)}% obr. pistoletu`, desc: `Wzmacnia strzały z pistoletów pirackich.` };
    case 'cannonDmgMult':
      return { short: `+${(val * 100).toFixed(1)}% obr. armat`, desc: `Wzmacnia salwy burtowe w wojnach morskich.` };
    case 'bowDmgMult':
      return { short: `+${(val * 100).toFixed(1)}% obr. łuku`, desc: `Wzmacnia strzały wystrzeliwane z łuku.` };
    case 'xpGainMult':
      return { short: `+${(val * 100).toFixed(1)}% zdobywanego PD`, desc: `Przyspiesza zdobywanie poziomów i punktów ulepszeń.` };
    case 'lifesteal':
      return { short: `+${val.toFixed(1)} HP za krytyk`, desc: `Trafienia krytyczne wysysają życie z przeciwników.` };
    case 'thorns':
      return { short: `+${val.toFixed(1)} obr. cierni`, desc: `Odbija część siły wrogom atakującym Cię wręcz.` };
    case 'evasion':
      return { short: `+${(val * 100).toFixed(1)}% uniku`, desc: `Zwiększa szansę na uniknięcie ciosu podczas biegu.` };
    case 'executeBonus':
      return { short: `+${(val * 100).toFixed(1)}% egzekucji`, desc: `Zadaje wyższe obrażenia osłabionym wrogom (<25% HP).` };
    case 'quickdraw':
      return { short: `-${(val * 100).toFixed(1)}% przeładowania`, desc: `Przyspiesza oddawanie kolejnych strzałów pistoletem.` };
    case 'hullRegen':
      return { short: `+${val.toFixed(2)} HP/s kadłuba`, desc: `Cieśla pokładowy naprawia uszkodzony statek w rejsie.` };
    case 'tailwind':
      return { short: `+${(val * 100).toFixed(1)}% wiatru w żagle`, desc: `Dodatkowa prędkość statku na otwartym morzu i w deszczu.` };
    case 'blueprintSpeedMult':
      return { short: `+${(val * 100).toFixed(1)}% tempa szkicu`, desc: `Przyspiesza budowanie szkiców przy przytrzymaniu [E].` };
    case 'blueprintRefund':
      return { short: `+${(val * 100).toFixed(1)}% zwrotu materiału`, desc: `Szansa na oszczędzenie surowca po ukończeniu szkicu.` };
    case 'bossDmgMult':
      return { short: `+${(val * 100).toFixed(1)}% obr. na bossów`, desc: `Wzmacnia ciosy w Olbrzymie Szkielety i okręty piratów.` };
    case 'fireResistMult':
      return { short: `-${(val * 100).toFixed(1)}% obr. od ognia`, desc: `Zmniejsza oparzenia od ognisk i ognistych szkieletów.` };
    case 'nightSpeedMult':
      return { short: `+${(val * 100).toFixed(1)}% ruchu w nocy`, desc: `Przyspiesza poruszanie się po zmroku.` };
    case 'rainGatherMult':
      return { short: `+${(val * 100).toFixed(1)}% zbioru w deszczu`, desc: `Zwiększa plony drewna i rud podczas opadów.` };
  }
}

function getStatValueForNode(key: UpgradeStatKey, tier: UpgradeNodeTier, ring: number, sIdx: number): number {
  const tierMult = tier === 4 ? 4.4 : tier === 3 ? 2.55 : tier === 2 ? 1.6 : 1;
  // Tiny deterministic ring+branch progression so every single node feels uniquely tuned!
  const prog = 1 + (ring / 40) * 0.42 + sIdx * 0.025;
  const m = tierMult * prog;
  switch (key) {
    case 'maxHp': return Math.max(2, Math.round((tier === 4 ? 18 : tier === 3 ? 11 : tier === 2 ? 6 : 3) * (1 + ring * 0.008)));
    case 'hpRegenMult': return Number((0.015 * m).toFixed(3));
    case 'coldLossMult': return Number((0.011 * m).toFixed(3));
    case 'thirstDrainMult': return Number((0.01 * m).toFixed(3));
    case 'bleedMult': return Number((0.011 * m).toFixed(3));
    case 'woundHealMult': return Number((0.016 * m).toFixed(3));
    case 'gatherMult': return Number((0.014 * m).toFixed(3));
    case 'coalCostMult': return Number((0.01 * m).toFixed(3));
    case 'buildMaxHpMult': return Number((0.018 * m).toFixed(3));
    case 'doubleDropChance': return Number((0.008 * m).toFixed(3));
    case 'taskSpeedBonus': return Number((0.01 * m).toFixed(3));
    case 'damageMult': return Number((0.014 * m).toFixed(3));
    case 'swingSpeedMult': return Number((0.009 * m).toFixed(3));
    case 'staminaCostMult': return Number((0.01 * m).toFixed(3));
    case 'critChanceBonus': return Number((0.007 * m).toFixed(3));
    case 'critMult': return Number((0.022 * m).toFixed(3));
    case 'noBleedOnBlock': return 1;
    case 'boatSpeedMult': return Number((0.013 * m).toFixed(3));
    case 'oxygenDrainMult': return Number((0.012 * m).toFixed(3));
    case 'glideSinkMult': return Number((0.011 * m).toFixed(3));
    case 'horseSpeedMult': return Number((0.013 * m).toFixed(3));
    case 'treasureBonusMult': return Number((0.018 * m).toFixed(3));
    case 'pistolDmgMult': return Number((0.018 * m).toFixed(3));
    case 'cannonDmgMult': return Number((0.02 * m).toFixed(3));
    case 'bowDmgMult': return Number((0.016 * m).toFixed(3));
    case 'xpGainMult': return Number((0.013 * m).toFixed(3));
    case 'lifesteal': return Number((0.45 * m).toFixed(1));
    case 'thorns': return Number((0.8 * m).toFixed(1));
    case 'evasion': return Number((0.006 * m).toFixed(3));
    case 'executeBonus': return Number((0.015 * m).toFixed(3));
    case 'quickdraw': return Number((0.008 * m).toFixed(3));
    case 'hullRegen': return Number((0.18 * m).toFixed(2));
    case 'tailwind': return Number((0.012 * m).toFixed(3));
    case 'blueprintSpeedMult': return Number((0.04 * m).toFixed(3));
    case 'blueprintRefund': return Number((0.012 * m).toFixed(3));
    case 'bossDmgMult': return Number((0.018 * m).toFixed(3));
    case 'fireResistMult': return Number((0.014 * m).toFixed(3));
    case 'nightSpeedMult': return Number((0.012 * m).toFixed(3));
    case 'rainGatherMult': return Number((0.018 * m).toFixed(3));
  }
}

function hashSeed(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function buildConstellationTree(): {
  nodes: UpgradeNodeDef[];
  edges: UpgradeEdgeDef[];
  nodeMap: Record<UpgradeId, UpgradeNodeDef>;
} {
  const nodes: UpgradeNodeDef[] = [];
  const edges: UpgradeEdgeDef[] = [];
  const nodeMap: Record<UpgradeId, UpgradeNodeDef> = {};
  const usedNames = new Set<string>();

  const sectorSpan = (Math.PI * 2) / UPGRADE_BRANCHES.length; // 36° per constellation

  for (const branch of UPGRADE_BRANCHES) {
    const bIdx = branch.index;
    const subGrid: string[][] = Array.from({ length: SUB_BRANCHES_PER_BRANCH }, () => []);

    for (let sIdx = 0; sIdx < SUB_BRANCHES_PER_BRANCH; sIdx++) {
      const subFrac = (sIdx - (SUB_BRANCHES_PER_BRANCH - 1) / 2) / SUB_BRANCHES_PER_BRANCH;
      const baseAngle = branch.angle + subFrac * sectorSpan * 0.88;
      const subName = branch.subNames[sIdx];

      for (let step = 0; step < NODES_PER_SUB_BRANCH; step++) {
        const localIdx = sIdx * NODES_PER_SUB_BRANCH + step;
        const id = `u_${bIdx}_${localIdx}`;
        subGrid[sIdx].push(id);

        let tier: UpgradeNodeTier = 1;
        if (step === NODES_PER_SUB_BRANCH - 1) tier = 4; // 50 Mistrzowski Apex nodes
        else if (step === 12 || step === 24 || step === 33) tier = 3; // Keystones
        else if (step % 5 === 4) tier = 2; // Notables

        const cost = tier === 4 ? 5 : tier === 3 ? 3 : tier === 2 ? 2 : 1;
        const tierLabel: UpgradeNodeDef['tierLabel'] =
          tier === 4 ? 'Mistrzowski' : tier === 3 ? 'Kluczowy' : tier === 2 ? 'Ważny' : 'Zwykły';

        const statKey = branch.statPool[(step * 3 + sIdx * 2 + bIdx) % branch.statPool.length];
        const statValue = getStatValueForNode(statKey, tier, step + 1, sIdx);
        const formatted = formatStatBonus(statKey, statValue);

        // Guaranteed 100% unique Polish name — zero duplicates across all 2,000 upgrades!
        const adjIdx = (bIdx * 11 + sIdx * 19 + step * 7) % ADJECTIVES_POOL.length;
        const prefIdx = (step * 5 + bIdx * 3 + sIdx * 2) % branch.nodePrefixes.length;
        const sufIdx = (bIdx * 7 + sIdx * 13 + step * 3) % SUFFIXES_POOL.length;
        let name = `${ADJECTIVES_POOL[adjIdx]} ${branch.nodePrefixes[prefIdx]} ${SUFFIXES_POOL[sufIdx]}`;
        if (usedNames.has(name)) {
          name = `${ADJECTIVES_POOL[(adjIdx + 1) % ADJECTIVES_POOL.length]} ${branch.nodePrefixes[prefIdx]} ${SUFFIXES_POOL[(sufIdx + step + 1) % SUFFIXES_POOL.length]} (${step + 1})`;
        }
        if (tier === 4) {
          name = `★ ${name}`;
        }
        let guard = 2;
        while (usedNames.has(name)) {
          name = `${name} ${guard++}`;
        }
        usedNames.add(name);

        // Generous radial spacing so enlarged icon nodes NEVER overlap!
        const t = step / (NODES_PER_SUB_BRANCH - 1);
        const radius = 210 + t * 2040 + Math.sin(step * 1.15 + sIdx * 0.9) * 20;
        const twist = Math.sin(t * Math.PI * 2.8 + sIdx * 1.1 + bIdx * 0.4) * 0.022;
        const forkJitter = (hashSeed(bIdx * 1000 + sIdx * 100 + step) - 0.5) * 0.016;
        const ang = baseAngle + twist + forkJitter;

        const x = Math.round(Math.cos(ang) * radius * 10) / 10;
        const y = Math.round(Math.sin(ang) * radius * 10) / 10;

        const parents: UpgradeId[] = [];
        if (step > 0) {
          parents.push(subGrid[sIdx][step - 1]);
          if (step % 7 === 3 && step >= 2) {
            const altParent = subGrid[sIdx][step - 2];
            if (!parents.includes(altParent)) {
              parents.push(altParent);
              edges.push({ from: altParent, to: id, branch: branch.id });
            }
          }
          edges.push({ from: subGrid[sIdx][step - 1], to: id, branch: branch.id });
        }

        const node: UpgradeNodeDef = {
          id,
          branch: branch.id,
          branchIndex: bIdx,
          subBranchIndex: sIdx,
          ring: step + 1,
          tier,
          tierLabel,
          name,
          description: `${branch.name} · ${subName} (krąg ${step + 1}/40). ${formatted.desc}`,
          bonusSummary: formatted.short,
          cost,
          requires: parents[0],
          parents,
          x,
          y,
          statKey,
          statValue,
        };
        nodes.push(node);
        nodeMap[id] = node;
      }
    }

    // Intra-constellation bridges
    const bridgeSteps = [6, 13, 20, 27, 34];
    for (let sIdx = 0; sIdx < SUB_BRANCHES_PER_BRANCH - 1; sIdx++) {
      for (const st of bridgeSteps) {
        const fromId = subGrid[sIdx][st];
        const toId = subGrid[sIdx + 1][st];
        const toNode = nodeMap[toId];
        if (toNode && !toNode.parents.includes(fromId)) {
          toNode.parents.push(fromId);
          edges.push({ from: fromId, to: toId, branch: branch.id, isCrossLink: true });
        }
      }
    }

    // Inter-constellation ring bridges
    if (bIdx > 0) {
      const prevOuterId = `u_${bIdx - 1}_${(SUB_BRANCHES_PER_BRANCH - 1) * NODES_PER_SUB_BRANCH + 19}`;
      const currOuterId = `u_${bIdx}_19`;
      const targetNode = nodeMap[currOuterId];
      if (targetNode && nodeMap[prevOuterId] && !targetNode.parents.includes(prevOuterId)) {
        targetNode.parents.push(prevOuterId);
        edges.push({ from: prevOuterId, to: currOuterId, branch: branch.id, isCrossLink: true });
      }
    }
  }

  // Close outer ring
  const lastRingId = `u_9_${(SUB_BRANCHES_PER_BRANCH - 1) * NODES_PER_SUB_BRANCH + 19}`;
  const firstRingId = `u_0_19`;
  if (nodeMap[lastRingId] && nodeMap[firstRingId] && !nodeMap[firstRingId].parents.includes(lastRingId)) {
    nodeMap[firstRingId].parents.push(lastRingId);
    edges.push({ from: lastRingId, to: firstRingId, branch: 'survival', isCrossLink: true });
  }

  return { nodes, edges, nodeMap };
}

const BUILT = buildConstellationTree();
export const UPGRADE_NODES: UpgradeNodeDef[] = BUILT.nodes;
export const UPGRADE_EDGES: UpgradeEdgeDef[] = BUILT.edges;
export const UPGRADE_NODE_MAP: Record<UpgradeId, UpgradeNodeDef> = BUILT.nodeMap;

export function getXpRequiredForLevel(level: number): number {
  return Math.round(70 + (Math.max(1, level) - 1) * 32 + Math.pow(Math.max(0, level - 1), 1.15) * 8);
}

export function createInitialUpgradeTreeState(): UpgradeTreeState {
  return {
    xp: 0,
    level: 1,
    skillPoints: 3,
    unlocked: [],
  };
}

const LEGACY_MAP: Record<string, UpgradeId> = {
  vitality_1: 'u_0_0',
  insulation_2: 'u_0_1',
  medic_3: 'u_0_2',
  harvester_1: 'u_1_0',
  smelter_2: 'u_1_1',
  master_crafter_3: 'u_1_2',
  warrior_1: 'u_2_0',
  duelist_2: 'u_2_1',
  slayer_3: 'u_2_2',
  sailor_1: 'u_3_0',
  windrider_2: 'u_3_1',
  navigator_3: 'u_3_2',
};

export function normalizeUpgradeTreeState(raw?: Partial<UpgradeTreeState> | null): UpgradeTreeState {
  const base = createInitialUpgradeTreeState();
  if (!raw) return base;
  const unlockedSet = new Set<UpgradeId>();
  if (Array.isArray(raw.unlocked)) {
    for (const id of raw.unlocked) {
      if (UPGRADE_NODE_MAP[id]) unlockedSet.add(id);
      else if (LEGACY_MAP[id] && UPGRADE_NODE_MAP[LEGACY_MAP[id]]) unlockedSet.add(LEGACY_MAP[id]);
    }
  }
  return {
    xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? Math.max(0, Math.floor(raw.xp)) : 0,
    level:
      typeof raw.level === 'number' && Number.isFinite(raw.level) ? Math.max(1, Math.floor(raw.level)) : 1,
    skillPoints:
      typeof raw.skillPoints === 'number' && Number.isFinite(raw.skillPoints)
        ? Math.max(0, Math.floor(raw.skillPoints))
        : 3,
    unlocked: Array.from(unlockedSet),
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
  if (node.parents.length > 0) {
    const unlockedSet = new Set(state.unlocked);
    const hasUnlockedParent = node.parents.some((pid) => unlockedSet.has(pid));
    if (!hasUnlockedParent) {
      const req = UPGRADE_NODE_MAP[node.parents[0]];
      return { ok: false, reason: `Wymaga: ${req?.name ?? 'poprzedniego węzła'}` };
    }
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
  pistolDmgMult: number;
  cannonDmgMult: number;
  bowDmgMult: number;
  xpGainMult: number;
  lifesteal: number;
  thorns: number;
  evasion: number;
  executeBonus: number;
  quickdraw: number;
  hullRegen: number;
  tailwind: number;
  blueprintSpeedMult: number;
  blueprintRefund: number;
  bossDmgMult: number;
  fireResistMult: number;
  nightSpeedMult: number;
  rainGatherMult: number;
}

export function computeUpgradeBonuses(unlocked: UpgradeId[]): UpgradeBonuses {
  let maxHp = 100;
  let hpRegenAdd = 0;
  let coldReduce = 0;
  let thirstReduce = 0;
  let bleedReduce = 0;
  let woundHealAdd = 0;
  let gatherAdd = 0;
  let coalReduce = 0;
  let buildMaxHpAdd = 0;
  let doubleDropChance = 0;
  let taskSpeedBonus = 0;
  let damageAdd = 0;
  let swingSpeedAdd = 0;
  let staminaReduce = 0;
  let critChanceBonus = 0;
  let critMult = 1.45;
  let noBleedOnBlock = false;
  let boatSpeedAdd = 0;
  let oxygenReduce = 0;
  let glideReduce = 0;
  let horseSpeedAdd = 0;
  let treasureAdd = 0;
  let pistolAdd = 0;
  let cannonAdd = 0;
  let bowAdd = 0;
  let xpAdd = 0;
  let lifesteal = 3; // base 3 HP on crit
  let thorns = 2; // base 2 reflected dmg
  let evasion = 0.04; // base 4% sprint dodge
  let executeBonus = 0.35; // base +35% below 25% HP
  let quickdraw = 0;
  let hullRegen = 0.6; // base 0.6 HP/s gentle repair
  let tailwind = 0.08; // base +8% tailwind
  let blueprintSpeedAdd = 0;
  let blueprintRefund = 0.05;
  let bossDmgAdd = 0;
  let fireResistReduce = 0;
  let nightSpeedAdd = 0;
  let rainGatherAdd = 0;

  for (const id of unlocked) {
    const node = UPGRADE_NODE_MAP[id];
    if (!node) continue;
    const v = node.statValue;
    switch (node.statKey) {
      case 'maxHp': maxHp += v; break;
      case 'hpRegenMult': hpRegenAdd += v; break;
      case 'coldLossMult': coldReduce += v; break;
      case 'thirstDrainMult': thirstReduce += v; break;
      case 'bleedMult': bleedReduce += v; break;
      case 'woundHealMult': woundHealAdd += v; break;
      case 'gatherMult': gatherAdd += v; break;
      case 'coalCostMult': coalReduce += v; break;
      case 'buildMaxHpMult': buildMaxHpAdd += v; break;
      case 'doubleDropChance': doubleDropChance += v; break;
      case 'taskSpeedBonus': taskSpeedBonus += v; break;
      case 'damageMult': damageAdd += v; break;
      case 'swingSpeedMult': swingSpeedAdd += v; break;
      case 'staminaCostMult': staminaReduce += v; break;
      case 'critChanceBonus': critChanceBonus += v; break;
      case 'critMult': critMult += v; break;
      case 'noBleedOnBlock': noBleedOnBlock = true; break;
      case 'boatSpeedMult': boatSpeedAdd += v; break;
      case 'oxygenDrainMult': oxygenReduce += v; break;
      case 'glideSinkMult': glideReduce += v; break;
      case 'horseSpeedMult': horseSpeedAdd += v; break;
      case 'treasureBonusMult': treasureAdd += v; break;
      case 'pistolDmgMult': pistolAdd += v; break;
      case 'cannonDmgMult': cannonAdd += v; break;
      case 'bowDmgMult': bowAdd += v; break;
      case 'xpGainMult': xpAdd += v; break;
      case 'lifesteal': lifesteal += v; break;
      case 'thorns': thorns += v; break;
      case 'evasion': evasion += v; break;
      case 'executeBonus': executeBonus += v; break;
      case 'quickdraw': quickdraw += v; break;
      case 'hullRegen': hullRegen += v; break;
      case 'tailwind': tailwind += v; break;
      case 'blueprintSpeedMult': blueprintSpeedAdd += v; break;
      case 'blueprintRefund': blueprintRefund += v; break;
      case 'bossDmgMult': bossDmgAdd += v; break;
      case 'fireResistMult': fireResistReduce += v; break;
      case 'nightSpeedMult': nightSpeedAdd += v; break;
      case 'rainGatherMult': rainGatherAdd += v; break;
    }
  }

  return {
    maxHp: Math.round(maxHp),
    hpRegenMult: 1 + hpRegenAdd,
    coldLossMult: Math.max(0.2, 1 - coldReduce),
    thirstDrainMult: Math.max(0.25, 1 - thirstReduce),
    bleedMult: Math.max(0.15, 1 - bleedReduce),
    woundHealMult: 1 + woundHealAdd,
    gatherMult: 1 + gatherAdd,
    coalCostMult: Math.max(0.2, 1 - coalReduce),
    buildMaxHpMult: 1 + buildMaxHpAdd,
    doubleDropChance: Math.min(0.95, doubleDropChance),
    taskSpeedBonus,
    damageMult: 1 + damageAdd,
    swingSpeedMult: 1 + swingSpeedAdd,
    staminaCostMult: Math.max(0.25, 1 - staminaReduce),
    critChanceBonus: Math.min(0.75, critChanceBonus),
    critMult,
    noBleedOnBlock,
    boatSpeedMult: 1 + boatSpeedAdd,
    oxygenDrainMult: Math.max(0.2, 1 - oxygenReduce),
    glideSinkMult: Math.max(0.25, 1 - glideReduce),
    horseSpeedMult: 1 + horseSpeedAdd,
    treasureBonusMult: 1 + treasureAdd,
    pistolDmgMult: 1 + pistolAdd,
    cannonDmgMult: 1 + cannonAdd,
    bowDmgMult: 1 + bowAdd,
    xpGainMult: 1 + xpAdd,
    lifesteal,
    thorns,
    evasion: Math.min(0.45, evasion),
    executeBonus,
    quickdraw: Math.min(0.55, quickdraw),
    hullRegen,
    tailwind,
    blueprintSpeedMult: 1 + blueprintSpeedAdd,
    blueprintRefund: Math.min(0.65, blueprintRefund),
    bossDmgMult: 1 + bossDmgAdd,
    fireResistMult: Math.max(0.2, 1 - fireResistReduce),
    nightSpeedMult: 1 + nightSpeedAdd,
    rainGatherMult: 1 + rainGatherAdd,
  };
}
