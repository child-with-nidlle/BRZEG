import type {
  BoatCannonSide,
  BoatTier,
  BuildMaterial,
  BuildPieceType,
  ChestTier,
  CraftingIngredient,
  CraftingRecipe,
  InventorySlot,
  ItemDefinition,
  ItemId,
  OreType,
  PlaceableBuildId,
  PvpTeam,
  StationType,
  WheatVariety,
} from './types';

export const MAX_STACK = 100;
export const HOTBAR_SIZE = 8;
export const BACKPACK_COLS = 6;
export const BACKPACK_ROWS = 4;
export const BACKPACK_SIZE = BACKPACK_COLS * BACKPACK_ROWS; // 24
export const TOTAL_SLOTS = HOTBAR_SIZE + BACKPACK_SIZE; // 32
export const CHEST_SIZE = 12; // default wooden chest (6x2)

export const STATION_LABELS: Record<StationType, string> = {
  workbench: 'Stół rzemieślniczy',
  furnace: 'Piec',
  anvil: 'Kowadło',
  tailor: 'Pracownia krawiecka',
  boatyard: 'Warsztat szkutniczy',
};

export const ORE_TO_RAW_ITEM: Record<OreType, ItemId> = {
  coal: 'coal',
  copper: 'ore_copper',
  iron: 'ore_iron',
  gold: 'ore_gold',
  sulfur: 'sulfur',
  obsidian: 'obsidian',
};

export const SEED_TO_CROP: Partial<Record<ItemId, WheatVariety>> = {
  seeds: 'wheat',
  seeds_gold: 'wheat_gold',
  seeds_rye: 'wheat_rye',
};

export const CROP_TO_SEED: Record<WheatVariety, ItemId> = {
  wheat: 'seeds',
  wheat_gold: 'seeds_gold',
  wheat_rye: 'seeds_rye',
};

export const CROP_LABELS: Record<WheatVariety, string> = {
  wheat: 'Pszenica',
  wheat_gold: 'Złota pszenica',
  wheat_rye: 'Pszenica mrozowa (żyto)',
};

export const CHEST_TIER_INFO: Record<
  ChestTier,
  { itemId: PlaceableBuildId; label: string; size: number; rows: number; gridLabel: string }
> = {
  wood: {
    itemId: 'chest',
    label: 'Skrzynia drewniana',
    size: 12,
    rows: 2,
    gridLabel: '6×2',
  },
  copper: {
    itemId: 'chest_copper',
    label: 'Skrzynia miedziana',
    size: 18,
    rows: 3,
    gridLabel: '6×3',
  },
  iron: {
    itemId: 'chest_iron',
    label: 'Skrzynia żelazna',
    size: 24,
    rows: 4,
    gridLabel: '6×4',
  },
};

export function getChestTierFromItemId(id: ItemId): ChestTier | null {
  if (id === 'chest') return 'wood';
  if (id === 'chest_copper') return 'copper';
  if (id === 'chest_iron') return 'iron';
  return null;
}

export function getStationTypeFromItemId(id: ItemId): StationType | null {
  if (id === 'workbench' || id === 'furnace' || id === 'anvil' || id === 'tailor' || id === 'boatyard') {
    return id;
  }
  return null;
}

export function getBoatTierFromItemId(id: ItemId): BoatTier | null {
  if (id === 'boat') return 1;
  if (id === 'boat_sloop') return 2;
  if (id === 'boat_galleon') return 3;
  return null;
}

export function getBoatMaxHp(tier: BoatTier): number {
  if (tier === 3) return 420;
  if (tier === 2) return 260;
  return 150;
}

export function getBoatTierLabel(tier: BoatTier): string {
  if (tier === 3) return 'Galeon wojenny (Poz. III)';
  if (tier === 2) return 'Slup żaglowy (Poz. II)';
  return 'Łódź wiosłowa (Poz. I)';
}

export function getBoatSpeedMult(tier: BoatTier): number {
  if (tier === 3) return 1.65;
  if (tier === 2) return 1.35;
  return 1.0;
}

export function getBoatMaxSeats(tier: BoatTier): number {
  if (tier === 3) return 4;
  if (tier === 2) return 3;
  return 2;
}

export function getBoatMaxCannons(tier: BoatTier): number {
  if (tier === 3) return 4;
  if (tier === 2) return 2;
  return 1;
}

export interface BoatSeatDef {
  lx: number;
  ly: number;
  lz: number;
  roleLabel: string;
}

export function getBoatSeatOffsets(tier: BoatTier): BoatSeatDef[] {
  if (tier === 3) {
    return [
      { lx: 0, ly: 3.0, lz: 7.8, roleLabel: 'Kapitan (Ster)' },
      { lx: -3.7, ly: 0.96, lz: -2.6, roleLabel: 'Kanonier (Lewa)' },
      { lx: 3.7, ly: 0.96, lz: -2.6, roleLabel: 'Kanonier (Prawa)' },
      { lx: 0, ly: 1.75, lz: -10.8, roleLabel: 'Zwiadowca (Dziób)' },
    ];
  }
  if (tier === 2) {
    return [
      { lx: 0, ly: 1.15, lz: 5.0, roleLabel: 'Sternik' },
      { lx: -2.45, ly: 0.85, lz: -2.0, roleLabel: 'Kanonier (Lewa)' },
      { lx: 2.45, ly: 0.85, lz: -2.0, roleLabel: 'Kanonier (Prawa)' },
    ];
  }
  return [
    { lx: 0, ly: 0.84, lz: 2.5, roleLabel: 'Sternik' },
    { lx: 0, ly: 0.84, lz: -2.1, roleLabel: 'Pasażer (Dziób)' },
  ];
}

export interface BoatCannonMountDef {
  mountIndex: number;
  side: BoatCannonSide;
  lx: number;
  ly: number;
  lz: number;
  rotY: number;
}

export function getBoatCannonMounts(tier: BoatTier): BoatCannonMountDef[] {
  if (tier === 3) {
    return [
      { mountIndex: 0, side: 'port', lx: -0.78, ly: 0.58, lz: -0.72, rotY: Math.PI / 2 },
      { mountIndex: 1, side: 'starboard', lx: 0.78, ly: 0.58, lz: -0.72, rotY: -Math.PI / 2 },
      { mountIndex: 2, side: 'port', lx: -0.78, ly: 0.58, lz: 0.34, rotY: Math.PI / 2 },
      { mountIndex: 3, side: 'starboard', lx: 0.78, ly: 0.58, lz: 0.34, rotY: -Math.PI / 2 },
    ];
  }
  if (tier === 2) {
    return [
      { mountIndex: 0, side: 'port', lx: -0.72, ly: 0.56, lz: -0.34, rotY: Math.PI / 2 },
      { mountIndex: 1, side: 'starboard', lx: 0.72, ly: 0.56, lz: -0.34, rotY: -Math.PI / 2 },
    ];
  }
  return [{ mountIndex: 0, side: 'bow', lx: 0, ly: 0.56, lz: -1.18, rotY: 0 }];
}

export function getPvpTeamLabel(team: PvpTeam): string {
  if (team === 'red') return 'Czerwoni';
  if (team === 'blue') return 'Niebiescy';
  return 'Wolny';
}

export function isPlaceableItemId(id: ItemId): id is PlaceableBuildId {
  return (
    id === 'workbench' ||
    id === 'furnace' ||
    id === 'anvil' ||
    id === 'tailor' ||
    id === 'boatyard' ||
    id === 'boat' ||
    id === 'boat_sloop' ||
    id === 'boat_galleon' ||
    id === 'chest' ||
    id === 'chest_copper' ||
    id === 'chest_iron' ||
    id === 'lantern' ||
    id === 'standing_torch' ||
    id === 'campfire' ||
    id === 'bed' ||
    id === 'rain_barrel' ||
    id === 'beehive' ||
    id === 'spike_trap' ||
    id === 'ward_brazier' ||
    id === 'fish_trap' ||
    id === 'drying_rack' ||
    id === 'bear_trap' ||
    id === 'smokehouse' ||
    id === 'hunter_totem' ||
    id === 'ship_cannon'
  );
}

export interface FishDropEntry {
  itemId: ItemId;
  weight: number;
  rarityLabel: string;
}

export const LAKE_FISH_TABLE: FishDropEntry[] = [
  { itemId: 'fish_perch', weight: 58, rarityLabel: 'pospolity' },
  { itemId: 'fish_carp', weight: 29, rarityLabel: 'rzadszy' },
  { itemId: 'fish_pike', weight: 13, rarityLabel: 'rzadki' },
];

export const OCEAN_FISH_TABLE: FishDropEntry[] = [
  { itemId: 'fish_herring', weight: 55, rarityLabel: 'pospolity' },
  { itemId: 'fish_cod', weight: 31, rarityLabel: 'rzadszy' },
  { itemId: 'fish_tuna', weight: 14, rarityLabel: 'rzadki' },
];

export function rollFishDrop(zone: 'lake' | 'ocean'): FishDropEntry {
  const table = zone === 'lake' ? LAKE_FISH_TABLE : OCEAN_FISH_TABLE;
  const total = table.reduce((sum, e) => sum + e.weight, 0);
  let r = Math.random() * total;
  for (const entry of table) {
    r -= entry.weight;
    if (r <= 0) return entry;
  }
  return table[0];
}

export const BUILD_COST = 10;
export function getBuildPieceCost(type: BuildPieceType): number {
  if (type === 'fence' || type === 'pillar' || type === 'ladder') return 4;
  if (type === 'half_wall') return 5;
  if (type === 'grate' || type === 'gable') return 6;
  if (type === 'balcony') return 7;
  if (type === 'arch' || type === 'dock' || type === 'trapdoor' || type === 'palisade') return 8;
  if (type === 'gate' || type === 'stairs' || type === 'ramp') return 10;
  return BUILD_COST;
}
export const LOCK_GOLD_COST = 5;
export const TREE_MAX_WOOD = 1000;
export const STUMP_MAX_WOOD = 200;
export const TREE_REGROW_SECONDS = 60;
export const ORE_MAX_AMOUNT = 25;
export const COAL_ORE_MAX_AMOUNT = 75;
export function getOreMaxAmount(type: OreType): number {
  if (type === 'coal') return COAL_ORE_MAX_AMOUNT;
  if (type === 'sulfur') return 30;
  if (type === 'obsidian') return 20;
  return ORE_MAX_AMOUNT;
}
export const LOCAL_PLAYER_ID = 'local_player';

export const MATERIAL_MAX_HP: Record<BuildMaterial, number> = {
  wood: 150,
  stone: 300,
  metal: 500,
};

export const MATERIAL_ITEM_MAP: Record<BuildMaterial, ItemId> = {
  wood: 'wood',
  stone: 'stone',
  metal: 'iron',
};

export const MATERIAL_LABELS: Record<BuildMaterial, string> = {
  wood: 'Drewno',
  stone: 'Kamień',
  metal: 'Metal',
};

export const KEY_COLORS: { hex: string; name: string }[] = [
  { hex: '#E65540', name: 'Koralowy' },
  { hex: '#3B9ED8', name: 'Błękitny' },
  { hex: '#58B970', name: 'Szmaragdowy' },
  { hex: '#E8A838', name: 'Bursztynowy' },
  { hex: '#A56DE2', name: 'Fioletowy' },
  { hex: '#E56B9F', name: 'Różowy' },
  { hex: '#2EBFA5', name: 'Turkusowy' },
  { hex: '#D97B29', name: 'Miedziany' },
  { hex: '#94C947', name: 'Limonkowy' },
  { hex: '#5C7CFA', name: 'Kobaltowy' },
  { hex: '#F2DC5D', name: 'Słoneczny' },
  { hex: '#F28482', name: 'Łososiowy' },
];

export function getKeyColorForId(lockId: number): { hex: string; name: string } {
  const idx = Math.abs(lockId - 1) % KEY_COLORS.length;
  return KEY_COLORS[idx];
}

export const ITEMS: Record<ItemId, ItemDefinition> = {
  grass: {
    id: 'grass',
    name: 'Trawa',
    description: 'Zebrana ręcznie z ziemi. Daje szansę na różne nasiona pszenicy.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  pebble: {
    id: 'pebble',
    name: 'Kamyczek',
    description: 'Pozwala wydobywać drewno z drzew (+1) i tworzyć pierwsze narzędzia.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
    woodPower: 1,
    rockPower: 1,
  },
  wood: {
    id: 'wood',
    name: 'Drewno',
    description: 'Podstawowy budulec i materiał do craftingu.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  stone: {
    id: 'stone',
    name: 'Kamień',
    description: 'Nieskończony surowiec wydobywany z dużych skał.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  coal: {
    id: 'coal',
    name: 'Węgiel',
    description: 'Wydobywany ze złóż węgla na skałach. Paliwo do Pieca — żelazo i złoto wymagają dużo węgla.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  ore_copper: {
    id: 'ore_copper',
    name: 'Ruda miedzi',
    description: 'Surowa ruda ze skał. Przetop ją w Piecu na sztabki miedzi.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  ore_iron: {
    id: 'ore_iron',
    name: 'Ruda żelaza',
    description: 'Surowa ruda ze skał. Przetop ją w Piecu na sztabki żelaza.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  ore_gold: {
    id: 'ore_gold',
    name: 'Ruda złota',
    description: 'Surowa ruda ze skał. Przetop ją w Piecu na sztabki złota.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  copper: {
    id: 'copper',
    name: 'Sztabka miedzi',
    description: 'Przetopiona w piecu miedź. W kowadle wykuwasz z niej miedziane narzędzia, miecz i skrzynie.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  iron: {
    id: 'iron',
    name: 'Sztabka żelaza',
    description: 'Przetopione w piecu żelazo do najlepszych narzędzi, mieczy, kowadła i metalowych budowli.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  gold: {
    id: 'gold',
    name: 'Sztabka złota',
    description: 'Cenne złoto: zamki do drzwi (5 szt.), Złoty miecz oraz Warsztat szkutniczy (30 szt.).',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  amber: {
    id: 'amber',
    name: 'Bursztyn',
    description: 'Rzadka złocista cenność ze skał i oceanu. Potrzebna do Warsztatu szkutniczego i złotego miecza.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  pearl: {
    id: 'pearl',
    name: 'Perła morska',
    description: 'Lśniąca cenność wyławiana z oceanu lub zdobywana nocą. Składnik Warsztatu szkutniczego i łodzi.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  ancient_coin: {
    id: 'ancient_coin',
    name: 'Starożytna moneta',
    description: 'Cenny relikt ze szkieletów i głębokich skał. Używana do Warsztatu szkutniczego.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  bone: {
    id: 'bone',
    name: 'Kość',
    description: 'Pozostałość po szkieletach i zwierzynie. Do strzał, rękojeści mieczy i pułapek.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  leather: {
    id: 'leather',
    name: 'Skóra',
    description: 'Gruba skóra z dzików i wilków. Służy do szycia zbroi, bukłaka i łuku.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  berries: {
    id: 'berries',
    name: 'Jagody',
    description: 'Świeże leśne owoce. Gaszą głód i lekko nawadniają (+14 głodu, +12 wody, +4 HP).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 14,
    thirstRestore: 12,
    healthRestore: 4,
  },
  herbs: {
    id: 'herbs',
    name: 'Zioła lecznicze',
    description: 'Aromatyczne zioła wyspy. Składnik bandaży i rozgrzewającej herbaty.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  mushroom: {
    id: 'mushroom',
    name: 'Grzyby',
    description: 'Leśne borowiki spod drzew. Najlepsze do pożywnej zupy grzybowej.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  honey: {
    id: 'honey',
    name: 'Miód',
    description: 'Złocisty miód z ula. Leczy rany i daje zastrzyk energii (+20 głodu, +18 HP, +25 energii).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 20,
    thirstRestore: 8,
    healthRestore: 18,
    staminaRestore: 25,
  },
  raw_meat: {
    id: 'raw_meat',
    name: 'Surowe mięso',
    description: 'Świeże mięso z polowania. Upiecz je w craftingu przy Piecu lub Ognisku!',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 12,
    healthRestore: 2,
  },
  cooked_meat: {
    id: 'cooked_meat',
    name: 'Pieczone mięso',
    description: 'Soczysta pieczeń z pieca (+52 głodu, +24 HP, +16 ciepła, +30 energii).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 52,
    healthRestore: 24,
    warmthRestore: 16,
    staminaRestore: 30,
  },
  cooked_fish: {
    id: 'cooked_fish',
    name: 'Pieczona ryba',
    description: 'Złocista ryba z pieca (+46 głodu, +22 HP, +14 ciepła, +26 energii).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 46,
    healthRestore: 22,
    warmthRestore: 14,
    staminaRestore: 26,
  },
  jerky: {
    id: 'jerky',
    name: 'Suszone mięso',
    description: 'Trwałe suszone paski z suszarki obozowej (+38 głodu, +12 HP, +22 energii).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 38,
    healthRestore: 12,
    staminaRestore: 22,
  },
  mushroom_stew: {
    id: 'mushroom_stew',
    name: 'Zupa grzybowa',
    description: 'Gorący wywar z grzybów i ziół (+45 głodu, +36 wody, +22 HP, +28 ciepła).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 45,
    thirstRestore: 36,
    healthRestore: 22,
    warmthRestore: 28,
    staminaRestore: 25,
  },
  herbal_tea: {
    id: 'herbal_tea',
    name: 'Herbata ziołowa',
    description: 'Rozgrzewający napar z ziół i miodu (+58 wody, +20 HP, +32 ciepła, +35 energii).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    thirstRestore: 58,
    healthRestore: 20,
    warmthRestore: 32,
    staminaRestore: 35,
  },
  bandage: {
    id: 'bandage',
    name: 'Bandaż ziołowy',
    description: 'Czysty opatrunek — tamuje krwawienie, stabilizuje rany do powolnego gojenia i przywraca +42 HP.',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    healthRestore: 42,
  },
  water_flask: {
    id: 'water_flask',
    name: 'Bukłak na wodę',
    description: 'Mieści 3 porcje słodkiej wody (+40 pragnienia). Napełnij [E] nad jeziorem lub przy beczce deszczowej.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    thirstRestore: 40,
    staminaRestore: 18,
  },
  spyglass: {
    id: 'spyglass',
    name: 'Luneta żeglarska',
    description: 'Mosiężna luneta nawigacyjna. Przytrzymaj PPM, aby przybliżyć widok wysp i morza.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
  },
  seeds: {
    id: 'seeds',
    name: 'Nasiona pszenicy',
    description: 'Wypadają z trawy i losowo (50/50) przy zbiorze. Zasadź na zaoranym polu.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  seeds_gold: {
    id: 'seeds_gold',
    name: 'Nasiona złotej pszenicy',
    description: 'Rzadsze ziarna z trawy. Dają Złotą pszenicę na pożywny Złoty chleb.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  seeds_rye: {
    id: 'seeds_rye',
    name: 'Nasiona pszenicy mrozowej',
    description: 'Odporne ciemne ziarna żyta. Wypiekany Chleb żytni mocno rozgrzewa w nocy.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  wheat: {
    id: 'wheat',
    name: 'Pszenica',
    description: 'Zebrana z pola. 3 sztuki wystarczą na bochenek chleba.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  wheat_gold: {
    id: 'wheat_gold',
    name: 'Złota pszenica',
    description: 'Lśniące kłosy najwyższej jakości. Upieczesz z nich Złoty chleb.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  wheat_rye: {
    id: 'wheat_rye',
    name: 'Pszenica mrozowa',
    description: 'Ciemne kłosy żyta o rozgrzewającym działaniu. Dają sycący Chleb żytni.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  bread: {
    id: 'bread',
    name: 'Chleb',
    description: 'Świeży bochenek. LPM zjada (+35 głodu, +10 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 35,
    healthRestore: 10,
  },
  bread_gold: {
    id: 'bread_gold',
    name: 'Złoty chleb',
    description: 'Wyborny bochenek ze złotej pszenicy i bursztynowego miodu. (+60 głodu, +30 zdrowia, +25 ciepła).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 60,
    healthRestore: 30,
    warmthRestore: 25,
  },
  bread_rye: {
    id: 'bread_rye',
    name: 'Chleb żytni',
    description: 'Ciepły bochenek na chłodne noce (+48 głodu, +18 zdrowia, +40 ciepła).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 48,
    healthRestore: 18,
    warmthRestore: 40,
  },
  fish: {
    id: 'fish',
    name: 'Ryba',
    description: 'Świeżo złowiona ryba (+25 głodu, +8 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 25,
    healthRestore: 8,
  },
  fish_perch: {
    id: 'fish_perch',
    name: 'Okoń',
    description: 'Słodkowodna ryba z jeziora (+20 głodu, +8 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 20,
    healthRestore: 8,
  },
  fish_carp: {
    id: 'fish_carp',
    name: 'Karp',
    description: 'Dorodna złocista ryba z jeziora (+32 głodu, +14 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 32,
    healthRestore: 14,
  },
  fish_pike: {
    id: 'fish_pike',
    name: 'Szczupak',
    description: 'Rzadki drapieżnik z jeziora (+45 głodu, +20 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 45,
    healthRestore: 20,
  },
  fish_herring: {
    id: 'fish_herring',
    name: 'Śledź',
    description: 'Srebrzysta ryba z oceanu (+22 głodu, +9 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 22,
    healthRestore: 9,
  },
  fish_cod: {
    id: 'fish_cod',
    name: 'Dorsz',
    description: 'Mięsista ryba oceaniczna (+35 głodu, +15 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 35,
    healthRestore: 15,
  },
  fish_tuna: {
    id: 'fish_tuna',
    name: 'Tuńczyk',
    description: 'Rzadka, bardzo sycąca ryba z oceanu (+55 głodu, +26 zdrowia).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 55,
    healthRestore: 26,
  },
  hatchet: {
    id: 'hatchet',
    name: 'Toporek',
    description: 'Prosty toporek z kamyczków. Przy użyciu na drzewie daje +2 drewna.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    woodPower: 2,
    swordDamage: 14,
  },
  axe_stone: {
    id: 'axe_stone',
    name: 'Siekiera',
    description: 'Solidna kamienna siekiera (Stół rzemieślniczy). Daje +5 drewna.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    woodPower: 5,
    swordDamage: 18,
  },
  axe_copper: {
    id: 'axe_copper',
    name: 'Siekiera miedziana',
    description: 'Wykuwana na Kowadle siekiera z miedzi. Daje +10 drewna za uderzenie.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    woodPower: 10,
    swordDamage: 22,
  },
  axe_iron: {
    id: 'axe_iron',
    name: 'Siekiera żelazna',
    description: 'Wykuwana na Kowadle żelazna siekiera. Daje +15 drewna za uderzenie.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    woodPower: 15,
    swordDamage: 26,
  },
  pick_starter: {
    id: 'pick_starter',
    name: 'Kilofek',
    description: 'Pierwszy kilof ze Stołu rzemieślniczego. Daje +2 kamienia lub rudy.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    rockPower: 2,
    swordDamage: 14,
  },
  pick_stone: {
    id: 'pick_stone',
    name: 'Kilof kamienny',
    description: 'Mocny kilof ze Stołu rzemieślniczego. Daje +5 kamienia lub rudy.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    rockPower: 5,
    swordDamage: 17,
  },
  pick_copper: {
    id: 'pick_copper',
    name: 'Kilof miedziany',
    description: 'Wykuwany na Kowadle kilof z miedzi. Daje +10 kamienia lub rudy.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    rockPower: 10,
    swordDamage: 21,
  },
  pick_iron: {
    id: 'pick_iron',
    name: 'Kilof żelazny',
    description: 'Wykuwany na Kowadle najlepszy kilof. Daje +15 kamienia lub rudy.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    rockPower: 15,
    swordDamage: 25,
  },
  sword_stone: {
    id: 'sword_stone',
    name: 'Kamienny miecz',
    description: 'Pierwsza broń do walki z nocnymi szkieletami (28 obr.).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 28,
  },
  sword_copper: {
    id: 'sword_copper',
    name: 'Miedziany miecz',
    description: 'Kuty na Kowadle miecz z miedzi (46 obr. + mocny odrzut).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 46,
  },
  sword_iron: {
    id: 'sword_iron',
    name: 'Żelazny miecz',
    description: 'Stalowe ostrze wykute na Kowadle (72 obr.).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 72,
  },
  sword_gold: {
    id: 'sword_gold',
    name: 'Złoty miecz bursztynowy',
    description: 'Mistrzowska klinga ze złota i bursztynu — powala szkielety jednym cięciem (95 obr.).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 95,
  },
  bow: {
    id: 'bow',
    name: 'Łuk myśliwski',
    description: 'Strzela strzałami (LPM) na daleki dystans — idealny do polowań i walki nocą (52 obr.).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    bowDamage: 52,
  },
  arrow: {
    id: 'arrow',
    name: 'Strzała',
    description: 'Amunicja do łuku myśliwskiego. Zużywana przy strzale.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  torch: {
    id: 'torch',
    name: 'Pochodnia',
    description: 'Trzymana w ręce rozświetla ciemność wokół gracza i chroni przed chłodem nocy.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    swordDamage: 12,
  },
  armor_leather: {
    id: 'armor_leather',
    name: 'Zbroja skórzana',
    description: 'Szyta u Krawca: -28% obrażeń i +25% ochrony przed mrozem.',
    category: 'armor',
    stackable: false,
    maxStack: 1,
    armorTier: 1,
  },
  armor_iron: {
    id: 'armor_iron',
    name: 'Zbroja żelazna',
    description: 'Kuta na Kowadle: -52% obrażeń i +45% odporności na zimno.',
    category: 'armor',
    stackable: false,
    maxStack: 1,
    armorTier: 2,
  },
  armor_fur: {
    id: 'armor_fur',
    name: 'Kożuch wilczy',
    description: 'Ciepły strój od Krawca na Mroźne Góry: -40% obrażeń i +88% ochrony przed mrozem.',
    category: 'armor',
    stackable: false,
    maxStack: 1,
    armorTier: 3,
  },
  desert_cloak: {
    id: 'desert_cloak',
    name: 'Płaszcz pustynny',
    description: 'Lekki strój od Krawca na Pustynię i Sawannę: -24% obrażeń i -45% zużycia wody w upale.',
    category: 'armor',
    stackable: false,
    maxStack: 1,
    armorTier: 4,
  },
  hoe: {
    id: 'hoe',
    name: 'Motyka',
    description: 'Kliknij LPM na trawiastą ziemię (na siatce), aby utworzyć pole uprawne.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
  },
  fishing_rod: {
    id: 'fishing_rod',
    name: 'Wędka',
    description: 'Zarzuć LPM w stronę jeziora lub oceanu, aby łowić ryby i perły.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
  },
  glass: {
    id: 'glass',
    name: 'Szkło',
    description: 'Wytapiane w Piecu. Trzymaj w ręce i kliknij F lub LPM na okno w ścianie.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  workbench: {
    id: 'workbench',
    name: 'Stół rzemieślniczy',
    description: 'Stacja robocza potrzebna do wytworzenia kilofa, motyki, wędki, miecza, pieca i kowadła.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  furnace: {
    id: 'furnace',
    name: 'Piec',
    description: 'Kamienny piec do przetapiania rud, szkła oraz pieczenia mięsa, ryb, chleba i zup.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  anvil: {
    id: 'anvil',
    name: 'Kowadło',
    description: 'Niezbędne do kucia mieczy, narzędzi, lampionów i skrzyń ze sztabek miedzi oraz żelaza.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  tailor: {
    id: 'tailor',
    name: 'Pracownia krawiecka',
    description: 'Warsztat krawca: szyje bukłak na wodę, skórzane zbroje, kożuch górski, płaszcz pustynny, łuk i bandaże.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  boatyard: {
    id: 'boatyard',
    name: 'Warsztat szkutniczy',
    description: 'Stacja portowa za 30 złota i cenności. Pozwala zbudować własną łódź do żeglugi!',
    category: 'placeable',
    stackable: true,
    maxStack: 5,
  },
  boat: {
    id: 'boat',
    name: 'Łódź',
    description: 'Postaw na wodzie (LPM). Naciśnij E, aby wsiąść i żeglować po jeziorze lub oceanie (WASD).',
    category: 'placeable',
    stackable: false,
    maxStack: 1,
  },
  chest: {
    id: 'chest',
    name: 'Skrzynia drewniana',
    description: 'Postaw LPM na siatce. Mieści 12 slotów (6×2). Obrót: R.',
    category: 'placeable',
    stackable: true,
    maxStack: 20,
  },
  chest_copper: {
    id: 'chest_copper',
    name: 'Skrzynia miedziana',
    description: 'Wzmocniona miedzią skrzynia (Kowadło). Mieści 18 slotów (6×3). Obrót: R.',
    category: 'placeable',
    stackable: true,
    maxStack: 20,
  },
  chest_iron: {
    id: 'chest_iron',
    name: 'Skrzynia żelazna',
    description: 'Największa stalowa skrzynia (Kowadło). Mieści 24 sloty (6×4). Obrót: R.',
    category: 'placeable',
    stackable: true,
    maxStack: 20,
  },
  lantern: {
    id: 'lantern',
    name: 'Lampion',
    description: 'Miedziano-złoty lampion (Kowadło). Postaw na ziemi/podłodze lub powieś na suficie! Przełącz: E.',
    category: 'placeable',
    stackable: true,
    maxStack: 20,
  },
  standing_torch: {
    id: 'standing_torch',
    name: 'Pochodnia stojąca',
    description: 'Prosta pochodnia na drewnianym palu — oświetla obóz i ogrzewa nocą. Przełącz: E.',
    category: 'placeable',
    stackable: true,
    maxStack: 20,
  },
  campfire: {
    id: 'campfire',
    name: 'Ognisko',
    description: 'Postaw na siatce (LPM). Chroni przed mrozem, suszy ubranie, odstrasza szkielety. Przełącz: E.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  bed: {
    id: 'bed',
    name: 'Łóżko obozowe',
    description: 'Pozwala przespać noc do świtu [E], regeneruje HP, energię i daje premię Wypoczęty.',
    category: 'placeable',
    stackable: true,
    maxStack: 5,
  },
  rain_barrel: {
    id: 'rain_barrel',
    name: 'Beczka deszczowa',
    description: 'Zbiera deszczówkę i rosę. Naciśnij [E], aby się napić lub napełnić bukłak.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  beehive: {
    id: 'beehive',
    name: 'Ul pszczeli',
    description: 'Wytwarza z czasem słodki miód leczniczy. Zbieraj [E].',
    category: 'placeable',
    stackable: true,
    maxStack: 8,
  },
  spike_trap: {
    id: 'spike_trap',
    name: 'Pułapka z kolcami',
    description: 'Ostre pale obronne — ranią nocne szkielety, wilki i dziki wchodzące na kolce.',
    category: 'placeable',
    stackable: true,
    maxStack: 15,
  },
  ward_brazier: {
    id: 'ward_brazier',
    name: 'Żarnowiec strażniczy',
    description: 'Kuty kocioł żaru (24m strefa bez spawnu mobów, odstrasza szkielety, grzeje). Przełącz: E.',
    category: 'placeable',
    stackable: true,
    maxStack: 5,
  },
  fish_trap: {
    id: 'fish_trap',
    name: 'Więcierz rybacki',
    description: 'Stawiaj w płytkiej wodzie. Sam łowi ryby z jeziora lub oceanu. Zbieraj [E].',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  drying_rack: {
    id: 'drying_rack',
    name: 'Suszarka obozowa',
    description: 'Zawieś [E] surowe mięso lub rybę, aby wysuszyć je na sycące Suszone mięso.',
    category: 'placeable',
    stackable: true,
    maxStack: 10,
  },
  key: {
    id: 'key',
    name: 'Klucz',
    description: 'Otwiera wyłącznie drzwi z pasującym numerem zamka. F wsadza klucz do zamka.',
    category: 'key',
    stackable: false,
    maxStack: 1,
  },
  paraglider: {
    id: 'paraglider',
    name: 'Paralotnia',
    description: 'Naciśnij [Spację] w powietrzu, aby szybować nad wyspami i łapać prądy cieplne nad ogniem.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
  },
  milk: {
    id: 'milk',
    name: 'Świeże mleko',
    description: 'Odżywcze mleko prosto od krowy (+34 wody, +14 głodu, +12 HP).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    thirstRestore: 34,
    hungerRestore: 14,
    healthRestore: 12,
  },
  wool: {
    id: 'wool',
    name: 'Wełna owcza',
    description: 'Miękkie runo do szycia paralotni i ciepłej odzieży.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  egg: {
    id: 'egg',
    name: 'Jajko kurze',
    description: 'Surowe jajko zniesione przez kurę. Usmaż w Piecu dla pełnej energii!',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 12,
    thirstRestore: 4,
    healthRestore: 2,
  },
  cooked_egg: {
    id: 'cooked_egg',
    name: 'Sadzone jajko',
    description: 'Ciepłe i pożywne śniadanie z Pieca (+30 głodu, +14 HP, +12 ciepła).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 30,
    healthRestore: 14,
    warmthRestore: 12,
    staminaRestore: 15,
  },
  crystal_shard: {
    id: 'crystal_shard',
    name: 'Kryształ głębin',
    description: 'Lśniący odłamek z Kryształowego Atolu i Starożytnych Strażników. Składnik galeonów, osełek i eliksirów.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  swamp_herb: {
    id: 'swamp_herb',
    name: 'Ziele bagienne',
    description: 'Silnie regenerująca roślina z Mrocznych Bagien. Niezbędna do warzenia Mikstury odnowy.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  healing_potion: {
    id: 'healing_potion',
    name: 'Mikstura odnowy',
    description: 'Skoncentrowany wywar z ziół i kryształu: natychmiast +75 HP, tamuje krwawienie, leczy rany i nawadnia.',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    healthRestore: 75,
    thirstRestore: 22,
    staminaRestore: 40,
  },
  whetstone: {
    id: 'whetstone',
    name: 'Osełka kamienna',
    description: 'LPM ostrzy miecze i narzędzia na 120s (+25% obrażeń i zbioru) lub [R] naprawia uszkodzoną łódź.',
    category: 'tool',
    stackable: true,
    maxStack: 10,
  },
  boat_sloop: {
    id: 'boat_sloop',
    name: 'Slup żaglowy (Poz. II)',
    description: 'Szybki żaglowiec z masztem i wzmocnionym kadłubem (+35% prędkości, 260 HP). Postaw na wodzie (LPM).',
    category: 'placeable',
    stackable: false,
    maxStack: 1,
  },
  boat_galleon: {
    id: 'boat_galleon',
    name: 'Galeon wojenny (Poz. III)',
    description: 'Potężny okręt z żelaznym taranem, dwoma żaglami i latarnią (+65% prędkości, 420 HP, taranuje rekiny).',
    category: 'placeable',
    stackable: false,
    maxStack: 1,
  },
  boat_upgrade_2: {
    id: 'boat_upgrade_2',
    name: 'Rozbudowa łodzi: Slup',
    description: 'Podejdź do Łodzi (Poz. I) i naciśnij [G], aby zamienić ją w szybki Slup żaglowy.',
    category: 'resource',
    stackable: true,
    maxStack: 5,
  },
  boat_upgrade_3: {
    id: 'boat_upgrade_3',
    name: 'Rozbudowa łodzi: Galeon',
    description: 'Podejdź do Slupa (Poz. II) i naciśnij [G], aby ulepszyć go w potężny Galeon wojenny.',
    category: 'resource',
    stackable: true,
    maxStack: 5,
  },
  flint: {
    id: 'flint',
    name: 'Krzemień',
    description: 'Ostre łupki krzemienne ze skał i kamyczków. Niezbędne do włóczni, sideł i grotów.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  resin: {
    id: 'resin',
    name: 'Żywica',
    description: 'Lepka żywica ze ścinanych sosen i drzew. Paliwo do pochodni żywicznych, strzał ognistych, maści i wędzarni.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  sulfur: {
    id: 'sulfur',
    name: 'Siarka',
    description: 'Żółte kryształy ze złóż na Wulkanicznej Grani, Bagnach i w Górach. Składnik ognistej broni i pochodni.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsydian',
    description: 'Niezwykle twarde wulkaniczne szkliwo z Wulkanicznej Grani i Pradawnych Ruin. Tworzy mistrzowską broń i narzędzia.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  wolf_fang: {
    id: 'wolf_fang',
    name: 'Kieł wilka',
    description: 'Ostry kieł zdobyty na wilkach i wilkach alfa. Wzmacnia włócznie, sidła, zbroję oraz totemy łowcy.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  chitin: {
    id: 'chitin',
    name: 'Chityna skorpiona',
    description: 'Twardy pancerz pustynnych skorpionów i krabów. Pozwala wykuć elitarny Pancerz chitynowo-obsydianowy.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  flint_spear: {
    id: 'flint_spear',
    name: 'Włócznia krzemienna',
    description: 'Długa włócznia myśliwska z zasięgiem 4,4 m — idealna do powstrzymywania szarżujących wilków (44 obr.).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 44,
    weaponReach: 4.4,
  },
  sword_obsidian: {
    id: 'sword_obsidian',
    name: 'Miecz obsydianowy',
    description: 'Mistrzowskie wulkaniczne ostrze z obsydianu, siarki i kłów wilka — zadaje potężne obrażenia (118 obr.).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 118,
    weaponReach: 3.7,
  },
  axe_obsidian: {
    id: 'axe_obsidian',
    name: 'Siekiera obsydianowa',
    description: 'Niezwykle ostra siekiera z obsydianu wykuta na Kowadle (+22 drewna za uderzenie).',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    woodPower: 22,
    swordDamage: 34,
  },
  pick_obsidian: {
    id: 'pick_obsidian',
    name: 'Kilof obsydianowy',
    description: 'Najwyższej klasy kilof wulkaniczny z Kowadła (+22 kamienia lub rudy za uderzenie).',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    rockPower: 22,
    swordDamage: 32,
  },
  resin_torch: {
    id: 'resin_torch',
    name: 'Pochodnia żywiczna',
    description: 'Jaśniejsza, długopaląca pochodnia z żywicy i siarki — silnie grzeje i zadaje 22 obr. ogniem.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    swordDamage: 22,
  },
  arrow_fire: {
    id: 'arrow_fire',
    name: 'Strzała ognista',
    description: 'Zapalająca strzała z żywicą i siarką — automatycznie używana przez łuk (76 obr.).',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  arrow_obsidian: {
    id: 'arrow_obsidian',
    name: 'Strzała obsydianowa',
    description: 'Przebijająca strzała z obsydianu i kła wilka — najmocniejsza amunicja do łuku (96 obr.).',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  armor_chitin: {
    id: 'armor_chitin',
    name: 'Pancerz chitynowo-obsydianowy',
    description: 'Najlepsza zbroja: -62% obrażeń, -45% krwawienia i +55% odporności na mróz.',
    category: 'armor',
    stackable: false,
    maxStack: 1,
    armorTier: 5,
  },
  smoked_meat: {
    id: 'smoked_meat',
    name: 'Wędzone mięso',
    description: 'Aromatyczna wędzonka z Wędzarni (+64 głodu, +30 HP, +24 ciepła, +40 energii).',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    hungerRestore: 64,
    healthRestore: 30,
    warmthRestore: 24,
    staminaRestore: 40,
  },
  antidote_salve: {
    id: 'antidote_salve',
    name: 'Maść żywiczna',
    description: 'Gęsta maść z żywicy, ziół i miodu — natychmiast tamuje krwotok, leczy głębokie rany i +52 HP.',
    category: 'food',
    stackable: true,
    maxStack: MAX_STACK,
    healthRestore: 52,
  },
  bear_trap: {
    id: 'bear_trap',
    name: 'Sidła żelazne',
    description: 'Zatrzaskowe sidła na wilki, dziki i szkielety: 62 obr. + unieruchomienie na 2,6s. Uzbrój ponownie [E].',
    category: 'placeable',
    stackable: true,
    maxStack: 15,
  },
  smokehouse: {
    id: 'smokehouse',
    name: 'Wędzarnia',
    description: 'Kamienno-drewniana wędzarnia. Włóż [E] surowe mięso lub rybę, aby uwędzić sycące Wędzone mięso.',
    category: 'placeable',
    stackable: true,
    maxStack: 6,
  },
  hunter_totem: {
    id: 'hunter_totem',
    name: 'Totem łowcy',
    description: 'Bojowy totem z kłów wilka i chityny: daje +20% obrażeń oraz szybszą regenerację energii w promieniu 18m.',
    category: 'placeable',
    stackable: true,
    maxStack: 5,
  },
  ship_cannon: {
    id: 'ship_cannon',
    name: 'Armata pokładowa',
    description: 'Ciężka armata okrętowa. Wyceluj w łódź lub galeon i kliknij [LPM], aby zamontować na pokładzie (Łódź 1, Slup 2, Galeon 4). Strzał [Spacja].',
    category: 'placeable',
    stackable: true,
    maxStack: 8,
  },
  cannonball: {
    id: 'cannonball',
    name: 'Kula armatnia',
    description: 'Żelazna kula z ładunkiem prochowym do armat pokładowych. Niszczy wrogie statki pirackie, fortyfikacje i potwory morskie.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  pirate_pistol: {
    id: 'pirate_pistol',
    name: 'Pistolet piracki',
    description: 'Skałkowy pistolet korsarski z mosiężnym zamkiem. Strzela [LPM] kulami ołowianymi (72 obr.). Skuteczny przeciw piratom i ich statkom.',
    category: 'tool',
    stackable: false,
    maxStack: 1,
  },
  pistol_ammo: {
    id: 'pistol_ammo',
    name: 'Kule do pistoletu',
    description: 'Ołowiane kule z prochem do pistoletu pirackiego. Wytwarzane na kowadle lub zdobywane na statkach pirackich.',
    category: 'resource',
    stackable: true,
    maxStack: MAX_STACK,
  },
  treasure_map: {
    id: 'treasure_map',
    name: 'Mapa skarbów',
    description: 'Stary pergamin ze złotym krzyżykiem. Kliknij [LPM], aby wskazać zakopany skarb na archipelagu.',
    category: 'tool',
    stackable: true,
    maxStack: 10,
  },
  shovel_wood: {
    id: 'shovel_wood',
    name: 'Szpadel drewniany',
    description: 'Prosty szpadel do kopania w ziemi i piasku [LPM] oraz odkopywania skarbów z mapy (+bonus łupu!).',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    swordDamage: 12,
  },
  shovel_iron: {
    id: 'shovel_iron',
    name: 'Szpadel żelazny',
    description: 'Solidny szpadel korsarski do szybkiego kopania piasku i ziemi [LPM] oraz wydobywania zakopanych skarbów (podwójny bonus!).',
    category: 'tool',
    stackable: false,
    maxStack: 1,
    swordDamage: 22,
  },
  heart_kraken: {
    id: 'heart_kraken',
    name: 'Serce Krakena',
    description: 'Pulsujące turkusowe serce Władcy Otchłani. Złóż je razem z pozostałymi dwoma w Ołtarzu Wróżki na latającej wyspie!',
    category: 'resource',
    stackable: false,
    maxStack: 1,
  },
  heart_monstrum: {
    id: 'heart_monstrum',
    name: 'Serce Monstrum',
    description: 'Ciężkie szkarłatne serce stalowego Behemota. Złóż je razem z pozostałymi dwoma w Ołtarzu Wróżki na latającej wyspie!',
    category: 'resource',
    stackable: false,
    maxStack: 1,
  },
  heart_dragon: {
    id: 'heart_dragon',
    name: 'Serce Smoka',
    description: 'Płonące złociste serce Ryūjina. Złóż wszystkie 3 serca w Ołtarzu Wróżki na latającej wyspie, aby ukończyć grę!',
    category: 'resource',
    stackable: false,
    maxStack: 1,
  },
  // --- 5 TARcz (SHIELDS) ---
  shield_wood: {
    id: 'shield_wood',
    name: 'Tarcza dębowa',
    description: 'Blokuje [PPM] 65% obrażeń. Lekka i niezawodna przeciw wilkom i szkieletom.',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 14,
    blockMult: 0.35,
    weaponKind: 'shield',
  },
  shield_iron: {
    id: 'shield_iron',
    name: 'Tarcza stalowa',
    description: 'Blokuje [PPM] 78% obrażeń. Solidna kuta płyta rycerska.',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 20,
    blockMult: 0.22,
    weaponKind: 'shield',
  },
  shield_spiked: {
    id: 'shield_spiked',
    name: 'Tarcza kolczasta',
    description: 'Blokuje [PPM] 72% obrażeń i odbija 14 obr. w napastnika!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 28,
    blockMult: 0.28,
    thornsDamage: 14,
    weaponKind: 'shield',
  },
  shield_aegis: {
    id: 'shield_aegis',
    name: 'Egida kryształowa',
    description: 'Blokuje [PPM] 85% obrażeń. Perfekcyjna parada leczy +6 HP!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 26,
    blockMult: 0.15,
    weaponKind: 'shield',
  },
  shield_dragon: {
    id: 'shield_dragon',
    name: 'Tarcza smoczej łuski',
    description: 'Legendarna tarcza blokująca 88% obr. oraz zmniejszająca obrażenia od ognia o połowę!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 34,
    blockMult: 0.12,
    weaponKind: 'shield',
  },
  // --- 5 ŁUKÓW & KUSZ (BOWS & CROSSBOWS) ---
  bow_recurve: {
    id: 'bow_recurve',
    name: 'Łuk refleksyjny',
    description: 'Strzela szybciej i mocniej (+35% obrażeń strzał).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    bowDamage: 1.35,
    bowSpeedMult: 1.2,
    weaponKind: 'bow',
  },
  bow_long: {
    id: 'bow_long',
    name: 'Długi łuk cisowy',
    description: 'Daleki zasięg i potężny naciąg (+60% obrażeń strzał).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    bowDamage: 1.6,
    bowSpeedMult: 1.0,
    weaponKind: 'bow',
  },
  bow_obsidian: {
    id: 'bow_obsidian',
    name: 'Łuk obsydianowy',
    description: 'Mroczny łuk przeszywający pancerze (+95% obrażeń strzał).',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    bowDamage: 1.95,
    bowSpeedMult: 1.3,
    weaponKind: 'bow',
  },
  crossbow_heavy: {
    id: 'crossbow_heavy',
    name: 'Ciężka kusza',
    description: 'Wystrzeliwuje ciężki bełt z 115 obr. [LPM] na duży dystans!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    bowDamage: 115,
    weaponKind: 'crossbow',
  },
  crossbow_repeat: {
    id: 'crossbow_repeat',
    name: 'Kusza powtarzalna',
    description: 'Szybka seria bełtów po 58 obr. z minimalnym czasem przeładowania!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    bowDamage: 58,
    weaponKind: 'crossbow',
  },
  // --- 5 PISTOLETÓW & BRONI PALNEJ ---
  pistol_dual: {
    id: 'pistol_dual',
    name: 'Podwójne pistolety',
    description: 'Dwa korsarskie pistolety — strzelają dwiema kulami naraz (2×58 obr.)!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 58,
    weaponKind: 'pistol',
  },
  pistol_blunderbuss: {
    id: 'pistol_blunderbuss',
    name: 'Garłacz morski',
    description: 'Wystrzeliwuje chmurę 5 śrutów (5×34 obr.) siekającą wrogów z bliska!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 34,
    weaponKind: 'pistol',
  },
  pistol_musket: {
    id: 'pistol_musket',
    name: 'Muszkiet snajperski',
    description: 'Długa lufa — potężny precyzyjny strzał (165 obr.) o ogromnej prędkości!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 165,
    weaponKind: 'pistol',
  },
  pistol_flare: {
    id: 'pistol_flare',
    name: 'Pistolet sygnałowy',
    description: 'Wystrzeliwuje płonący pocisk (65 obr.), który zostawia ogień na celu!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 65,
    weaponKind: 'pistol',
  },
  pistol_hand_cannon: {
    id: 'pistol_hand_cannon',
    name: 'Ręczna armatka',
    description: 'Wystrzeliwuje prawdziwą kulę armatnią (190 obr.) z eksplozją!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 190,
    weaponKind: 'pistol',
  },
  // --- 5 MASZYN BOJOWYCH (WAR MACHINES) ---
  wm_ballista: {
    id: 'wm_ballista',
    name: 'Przenośna balista',
    description: 'Oblężnicza maszyna miotająca stalowe bełty (210 obr.) idealna na tytanów!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 210,
    weaponKind: 'war_machine',
  },
  wm_catapult: {
    id: 'wm_catapult',
    name: 'Miotacz głazów (Katapulta)',
    description: 'Wyrzuca głaz (185 obr.), który wybucha falą uderzeniową przy uderzeniu!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 185,
    weaponKind: 'war_machine',
  },
  wm_flamethrower: {
    id: 'wm_flamethrower',
    name: 'Smoczy miotacz ognia',
    description: 'Wystrzeliwuje serię 3 ognistych pocisków palących wszystko przed tobą!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 48,
    weaponKind: 'war_machine',
  },
  wm_mortar: {
    id: 'wm_mortar',
    name: 'Moździerz oblężniczy',
    description: 'Ciężki wybuchowy granat (230 obr.) — niszczy całe grupy szkieletów!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 230,
    weaponKind: 'war_machine',
  },
  wm_tesla: {
    id: 'wm_tesla',
    name: 'Działo burzowe (Tesla)',
    description: 'Błyskawica natychmiast poraża cel i tytana w polu widzenia (155 obr.)!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    pistolDamage: 155,
    weaponKind: 'war_machine',
  },
  // --- 5 BRONI BIAŁYCH (MELEE & SPECIAL) ---
  weapon_halberd: {
    id: 'weapon_halberd',
    name: 'Halabarda strażnika',
    description: 'Długa drzewcowa broń (78 obr.) o powiększonym zasięgu cięcia!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 78,
    weaponReach: 5.4,
    weaponKind: 'melee',
  },
  weapon_warhammer: {
    id: 'weapon_warhammer',
    name: 'Młot wojenny',
    description: 'Miażdżący stalowy młot (92 obr.) — druzgoczący przeciw pancerzom i bossom!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 92,
    weaponReach: 4.5,
    weaponKind: 'melee',
  },
  weapon_katana: {
    id: 'weapon_katana',
    name: 'Katana ronina',
    description: 'Niezwykle ostre ostrze ze wschodu (84 obr.) — błyskawiczne cięcia!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 84,
    weaponReach: 4.8,
    weaponKind: 'melee',
  },
  weapon_scythe: {
    id: 'weapon_scythe',
    name: 'Kosa żniwiarza',
    description: 'Mroczna kosa (74 obr.), która leczy +5 HP za każde trafienie!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 74,
    lifestealHit: 5,
    weaponReach: 5.2,
    weaponKind: 'melee',
  },
  weapon_trident: {
    id: 'weapon_trident',
    name: 'Trójząb Krakena',
    description: 'Legendarna broń głębin (105 obr.) o ogromnym zasięgu i sile!',
    category: 'weapon',
    stackable: false,
    maxStack: 1,
    swordDamage: 105,
    weaponReach: 5.8,
    weaponKind: 'melee',
  },
};

export const CREATIVE_CATALOG_ITEMS: ItemId[] = (Object.keys(ITEMS) as ItemId[]).filter(
  (id) => id !== 'key'
);

export const RECIPES: CraftingRecipe[] = [
  // Crafting stations progression
  {
    id: 'craft_workbench',
    outputId: 'workbench',
    outputCount: 1,
    group: 'stations',
    statNote: 'Odblokowuje kilofy i narzędzia',
    ingredients: [
      { itemId: 'wood', count: 6 },
      { itemId: 'grass', count: 4 },
      { itemId: 'pebble', count: 4 },
    ],
  },
  {
    id: 'craft_furnace',
    outputId: 'furnace',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'workbench',
    statNote: 'Przetapia rudy w sztabki',
    ingredients: [
      { itemId: 'stone', count: 10 },
      { itemId: 'wood', count: 4 },
    ],
  },
  {
    id: 'craft_anvil',
    outputId: 'anvil',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'workbench',
    statNote: 'Wykuwanie z miedzi i żelaza',
    ingredients: [
      { itemId: 'copper', count: 4 },
      { itemId: 'stone', count: 6 },
    ],
  },
  {
    id: 'craft_tailor',
    outputId: 'tailor',
    outputCount: 1,
    group: 'stations',
    statNote: 'Szycie ze skóry: bukłak, zbroje, łuk',
    ingredients: [
      { itemId: 'wood', count: 8 },
      { itemId: 'grass', count: 6 },
      { itemId: 'leather', count: 2 },
    ],
  },
  {
    id: 'craft_boatyard',
    outputId: 'boatyard',
    outputCount: 1,
    group: 'stations',
    statNote: 'Budowa dużych statków (koszt ×3)',
    ingredients: [
      { itemId: 'gold', count: 90 },
      { itemId: 'amber', count: 9 },
      { itemId: 'pearl', count: 6 },
      { itemId: 'ancient_coin', count: 6 },
      { itemId: 'iron', count: 36 },
      { itemId: 'wood', count: 60 },
    ],
  },
  {
    id: 'craft_boat',
    outputId: 'boat',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'boatyard',
    statNote: 'Poz. I · Duża łódź z pokładem do zabudowy',
    ingredients: [
      { itemId: 'wood', count: 72 },
      { itemId: 'iron', count: 24 },
      { itemId: 'copper', count: 12 },
      { itemId: 'gold', count: 6 },
      { itemId: 'pearl', count: 3 },
    ],
  },
  {
    id: 'craft_boat_sloop',
    outputId: 'boat_sloop',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'boatyard',
    statNote: 'Poz. II · Duży slup żaglowy (+35% prędkości, 260 HP)',
    ingredients: [
      { itemId: 'wood', count: 108 },
      { itemId: 'iron', count: 42 },
      { itemId: 'copper', count: 24 },
      { itemId: 'wool', count: 18 },
      { itemId: 'amber', count: 6 },
    ],
  },
  {
    id: 'craft_boat_galleon',
    outputId: 'boat_galleon',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'boatyard',
    statNote: 'Poz. III · Ogromny galeon (+65% prędkości, 420 HP)',
    ingredients: [
      { itemId: 'wood', count: 165 },
      { itemId: 'iron', count: 72 },
      { itemId: 'gold', count: 30 },
      { itemId: 'wool', count: 30 },
      { itemId: 'crystal_shard', count: 9 },
      { itemId: 'pearl', count: 6 },
    ],
  },
  {
    id: 'craft_boat_upgrade_2',
    outputId: 'boat_upgrade_2',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'boatyard',
    statNote: 'Ulepsza Łódź [G] -> Slup żaglowy',
    ingredients: [
      { itemId: 'wood', count: 48 },
      { itemId: 'iron', count: 18 },
      { itemId: 'wool', count: 15 },
      { itemId: 'amber', count: 3 },
    ],
  },
  {
    id: 'craft_boat_upgrade_3',
    outputId: 'boat_upgrade_3',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'boatyard',
    statNote: 'Ulepsza Slup [G] -> Galeon wojenny',
    ingredients: [
      { itemId: 'wood', count: 72 },
      { itemId: 'iron', count: 42 },
      { itemId: 'gold', count: 24 },
      { itemId: 'crystal_shard', count: 9 },
      { itemId: 'wool', count: 18 },
    ],
  },
  {
    id: 'craft_ship_cannon',
    outputId: 'ship_cannon',
    outputCount: 1,
    group: 'stations',
    requiredStation: 'anvil',
    statNote: 'Montaż na statku [LPM] · Ogień [Spacja]',
    ingredients: [
      { itemId: 'iron', count: 36 },
      { itemId: 'wood', count: 18 },
      { itemId: 'sulfur', count: 6 },
      { itemId: 'coal', count: 6 },
    ],
  },
  {
    id: 'craft_cannonball',
    outputId: 'cannonball',
    outputCount: 4,
    group: 'stations',
    requiredStation: 'anvil',
    statNote: 'Amunicja armatnia (65–85 obr.)',
    ingredients: [
      { itemId: 'iron', count: 6 },
      { itemId: 'sulfur', count: 3 },
      { itemId: 'coal', count: 3 },
    ],
  },
  {
    id: 'craft_pirate_pistol',
    outputId: 'pirate_pistol',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: '72 obr. · Daleki zasięg [LPM]',
    ingredients: [
      { itemId: 'iron', count: 10 },
      { itemId: 'wood', count: 6 },
      { itemId: 'gold', count: 4 },
      { itemId: 'sulfur', count: 4 },
    ],
  },
  {
    id: 'craft_pistol_ammo',
    outputId: 'pistol_ammo',
    outputCount: 6,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: 'Amunicja do pistoletu pirackiego',
    ingredients: [
      { itemId: 'iron', count: 2 },
      { itemId: 'sulfur', count: 2 },
      { itemId: 'coal', count: 2 },
    ],
  },
  {
    id: 'craft_shovel_wood',
    outputId: 'shovel_wood',
    outputCount: 1,
    group: 'wood_tools',
    statNote: 'Kopanie [LPM] · Bonus do skarbów',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'grass', count: 3 },
    ],
  },
  {
    id: 'craft_shovel_iron',
    outputId: 'shovel_iron',
    outputCount: 1,
    group: 'wood_tools',
    requiredStation: 'anvil',
    statNote: 'Szybkie kopanie · 2× bonus do skarbów',
    ingredients: [
      { itemId: 'iron', count: 5 },
      { itemId: 'wood', count: 4 },
    ],
  },
  // === 25 NOWYCH BRONI (TARCZE, ŁUKI, PISTOLETY, MASZYNY BOJOWE, BROŃ BIAŁA) ===
  { id: 'craft_shield_wood', outputId: 'shield_wood', outputCount: 1, group: 'weapons', requiredStation: 'workbench', statNote: 'Blok 65%', ingredients: [{ itemId: 'wood', count: 8 }, { itemId: 'leather', count: 2 }] },
  { id: 'craft_shield_iron', outputId: 'shield_iron', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: 'Blok 78%', ingredients: [{ itemId: 'iron', count: 8 }, { itemId: 'wood', count: 4 }] },
  { id: 'craft_shield_spiked', outputId: 'shield_spiked', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: 'Blok 72% · Odbicie 14 obr.', ingredients: [{ itemId: 'iron', count: 10 }, { itemId: 'bone', count: 4 }] },
  { id: 'craft_shield_aegis', outputId: 'shield_aegis', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: 'Blok 85% · Parada +6 HP', ingredients: [{ itemId: 'crystal_shard', count: 5 }, { itemId: 'iron', count: 6 }] },
  { id: 'craft_shield_dragon', outputId: 'shield_dragon', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: 'Blok 88% · -50% ogień', ingredients: [{ itemId: 'obsidian', count: 8 }, { itemId: 'gold', count: 6 }] },

  { id: 'craft_bow_recurve', outputId: 'bow_recurve', outputCount: 1, group: 'weapons', requiredStation: 'workbench', statNote: '+35% obr. strzał', ingredients: [{ itemId: 'wood', count: 8 }, { itemId: 'leather', count: 3 }, { itemId: 'bone', count: 2 }] },
  { id: 'craft_bow_long', outputId: 'bow_long', outputCount: 1, group: 'weapons', requiredStation: 'workbench', statNote: '+60% obr. strzał', ingredients: [{ itemId: 'wood', count: 12 }, { itemId: 'copper', count: 4 }, { itemId: 'grass', count: 6 }] },
  { id: 'craft_bow_obsidian', outputId: 'bow_obsidian', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '+95% obr. strzał', ingredients: [{ itemId: 'obsidian', count: 6 }, { itemId: 'iron', count: 4 }, { itemId: 'crystal_shard', count: 2 }] },
  { id: 'craft_crossbow_heavy', outputId: 'crossbow_heavy', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '115 obr. bełtu', ingredients: [{ itemId: 'iron', count: 9 }, { itemId: 'wood', count: 8 }] },
  { id: 'craft_crossbow_repeat', outputId: 'crossbow_repeat', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: 'Szybkie bełty 58 obr.', ingredients: [{ itemId: 'iron', count: 10 }, { itemId: 'copper', count: 6 }, { itemId: 'wood', count: 6 }] },

  { id: 'craft_pistol_dual', outputId: 'pistol_dual', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '2×58 obr.', ingredients: [{ itemId: 'iron', count: 10 }, { itemId: 'gold', count: 4 }, { itemId: 'wood', count: 5 }] },
  { id: 'craft_pistol_blunderbuss', outputId: 'pistol_blunderbuss', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '5×34 obr. rozrzut', ingredients: [{ itemId: 'iron', count: 9 }, { itemId: 'copper', count: 5 }, { itemId: 'wood', count: 6 }] },
  { id: 'craft_pistol_musket', outputId: 'pistol_musket', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '165 obr. snajper', ingredients: [{ itemId: 'iron', count: 12 }, { itemId: 'wood', count: 8 }, { itemId: 'sulfur', count: 4 }] },
  { id: 'craft_pistol_flare', outputId: 'pistol_flare', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '65 obr. + podpalenie', ingredients: [{ itemId: 'copper', count: 7 }, { itemId: 'sulfur', count: 6 }, { itemId: 'coal', count: 4 }] },
  { id: 'craft_pistol_hand_cannon', outputId: 'pistol_hand_cannon', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '190 obr. wybuch', ingredients: [{ itemId: 'iron', count: 14 }, { itemId: 'sulfur', count: 8 }, { itemId: 'wood', count: 6 }] },

  { id: 'craft_wm_ballista', outputId: 'wm_ballista', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '210 obr. oblężenie', ingredients: [{ itemId: 'iron', count: 16 }, { itemId: 'wood', count: 16 }, { itemId: 'copper', count: 6 }] },
  { id: 'craft_wm_catapult', outputId: 'wm_catapult', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '185 obr. + fala AoE', ingredients: [{ itemId: 'stone', count: 24 }, { itemId: 'wood', count: 18 }, { itemId: 'iron', count: 10 }] },
  { id: 'craft_wm_flamethrower', outputId: 'wm_flamethrower', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '3×48 obr. + ogień', ingredients: [{ itemId: 'iron', count: 14 }, { itemId: 'sulfur', count: 10 }, { itemId: 'coal', count: 10 }] },
  { id: 'craft_wm_mortar', outputId: 'wm_mortar', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '230 obr. granat AoE', ingredients: [{ itemId: 'iron', count: 18 }, { itemId: 'sulfur', count: 12 }, { itemId: 'obsidian', count: 4 }] },
  { id: 'craft_wm_tesla', outputId: 'wm_tesla', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '155 obr. błyskawica', ingredients: [{ itemId: 'crystal_shard', count: 8 }, { itemId: 'copper', count: 12 }, { itemId: 'iron', count: 10 }] },

  { id: 'craft_weapon_halberd', outputId: 'weapon_halberd', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '78 obr. · daleki zasięg', ingredients: [{ itemId: 'iron', count: 9 }, { itemId: 'wood', count: 8 }] },
  { id: 'craft_weapon_warhammer', outputId: 'weapon_warhammer', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '92 obr. ciężki cios', ingredients: [{ itemId: 'iron', count: 12 }, { itemId: 'stone', count: 6 }, { itemId: 'wood', count: 5 }] },
  { id: 'craft_weapon_katana', outputId: 'weapon_katana', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '84 obr. ultraszybka', ingredients: [{ itemId: 'iron', count: 10 }, { itemId: 'gold', count: 4 }, { itemId: 'leather', count: 2 }] },
  { id: 'craft_weapon_scythe', outputId: 'weapon_scythe', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '74 obr. · +5 HP/cios', ingredients: [{ itemId: 'obsidian', count: 6 }, { itemId: 'bone', count: 8 }, { itemId: 'iron', count: 6 }] },
  { id: 'craft_weapon_trident', outputId: 'weapon_trident', outputCount: 1, group: 'weapons', requiredStation: 'anvil', statNote: '105 obr. · legenda głębin', ingredients: [{ itemId: 'crystal_shard', count: 6 }, { itemId: 'pearl', count: 4 }, { itemId: 'iron', count: 10 }] },

  // Smelting (Furnace)
  {
    id: 'smelt_copper',
    outputId: 'copper',
    outputCount: 1,
    group: 'smelt',
    requiredStation: 'furnace',
    statNote: 'Normalny wytop (2 węgla)',
    ingredients: [
      { itemId: 'ore_copper', count: 1 },
      { itemId: 'coal', count: 2 },
    ],
  },
  {
    id: 'smelt_iron',
    outputId: 'iron',
    outputCount: 1,
    group: 'smelt',
    requiredStation: 'furnace',
    statNote: 'Wymaga dużo węgla (12)',
    ingredients: [
      { itemId: 'ore_iron', count: 1 },
      { itemId: 'coal', count: 12 },
    ],
  },
  {
    id: 'smelt_gold',
    outputId: 'gold',
    outputCount: 1,
    group: 'smelt',
    requiredStation: 'furnace',
    statNote: 'Ogromny wytop (16 węgla)',
    ingredients: [
      { itemId: 'ore_gold', count: 1 },
      { itemId: 'coal', count: 16 },
    ],
  },
  {
    id: 'craft_glass',
    outputId: 'glass',
    outputCount: 2,
    group: 'smelt',
    requiredStation: 'furnace',
    statNote: 'Wypełnia okna (2 szt.)',
    ingredients: [
      { itemId: 'stone', count: 2 },
      { itemId: 'pebble', count: 2 },
      { itemId: 'coal', count: 2 },
    ],
  },

  // Wood tools (exact user formulas, no golden axe)
  {
    id: 'craft_hatchet',
    outputId: 'hatchet',
    outputCount: 1,
    group: 'wood_tools',
    statNote: '+2 drewna / uderzenie',
    ingredients: [
      { itemId: 'grass', count: 2 },
      { itemId: 'pebble', count: 3 },
      { itemId: 'wood', count: 2 },
    ],
  },
  {
    id: 'craft_axe_stone',
    outputId: 'axe_stone',
    outputCount: 1,
    group: 'wood_tools',
    requiredStation: 'workbench',
    statNote: '+5 drewna / uderzenie',
    ingredients: [
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 5 },
      { itemId: 'wood', count: 5 },
    ],
  },
  {
    id: 'craft_axe_copper',
    outputId: 'axe_copper',
    outputCount: 1,
    group: 'wood_tools',
    requiredStation: 'anvil',
    statNote: '+10 drewna / uderzenie',
    ingredients: [
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 5 },
      { itemId: 'wood', count: 5 },
      { itemId: 'copper', count: 8 },
    ],
  },
  {
    id: 'craft_axe_iron',
    outputId: 'axe_iron',
    outputCount: 1,
    group: 'wood_tools',
    requiredStation: 'anvil',
    statNote: '+15 drewna / uderzenie',
    ingredients: [
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 5 },
      { itemId: 'wood', count: 5 },
      { itemId: 'iron', count: 8 },
    ],
  },
  {
    id: 'craft_axe_obsidian',
    outputId: 'axe_obsidian',
    outputCount: 1,
    group: 'wood_tools',
    requiredStation: 'anvil',
    statNote: '+22 drewna / uderzenie',
    ingredients: [
      { itemId: 'obsidian', count: 5 },
      { itemId: 'iron', count: 4 },
      { itemId: 'wood', count: 4 },
      { itemId: 'resin', count: 2 },
    ],
  },

  // Pickaxes (require Workbench for basic, Anvil for metal)
  {
    id: 'craft_pick_starter',
    outputId: 'pick_starter',
    outputCount: 1,
    group: 'pickaxes',
    requiredStation: 'workbench',
    statNote: '+2 kamienia/rudy',
    ingredients: [
      { itemId: 'grass', count: 2 },
      { itemId: 'pebble', count: 3 },
      { itemId: 'wood', count: 2 },
    ],
  },
  {
    id: 'craft_pick_stone',
    outputId: 'pick_stone',
    outputCount: 1,
    group: 'pickaxes',
    requiredStation: 'workbench',
    statNote: '+5 kamienia/rudy',
    ingredients: [
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 5 },
      { itemId: 'wood', count: 5 },
    ],
  },
  {
    id: 'craft_pick_copper',
    outputId: 'pick_copper',
    outputCount: 1,
    group: 'pickaxes',
    requiredStation: 'anvil',
    statNote: '+10 kamienia/rudy',
    ingredients: [
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 5 },
      { itemId: 'wood', count: 5 },
      { itemId: 'copper', count: 8 },
    ],
  },
  {
    id: 'craft_pick_iron',
    outputId: 'pick_iron',
    outputCount: 1,
    group: 'pickaxes',
    requiredStation: 'anvil',
    statNote: '+15 kamienia/rudy',
    ingredients: [
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 5 },
      { itemId: 'wood', count: 5 },
      { itemId: 'iron', count: 8 },
    ],
  },
  {
    id: 'craft_pick_obsidian',
    outputId: 'pick_obsidian',
    outputCount: 1,
    group: 'pickaxes',
    requiredStation: 'anvil',
    statNote: '+22 kamienia/rudy',
    ingredients: [
      { itemId: 'obsidian', count: 5 },
      { itemId: 'iron', count: 4 },
      { itemId: 'wood', count: 4 },
      { itemId: 'flint', count: 3 },
    ],
  },

  // Swords (Combat against night skeletons)
  {
    id: 'craft_sword_stone',
    outputId: 'sword_stone',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'workbench',
    statNote: '28 obr. · walka ze szkieletami',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'stone', count: 6 },
      { itemId: 'grass', count: 4 },
    ],
  },
  {
    id: 'craft_sword_copper',
    outputId: 'sword_copper',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: '46 obr. · solidne ostrze',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'copper', count: 8 },
      { itemId: 'stone', count: 4 },
    ],
  },
  {
    id: 'craft_sword_iron',
    outputId: 'sword_iron',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: '72 obr. · stalowe ostrze',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'iron', count: 8 },
      { itemId: 'bone', count: 2 },
    ],
  },
  {
    id: 'craft_sword_gold',
    outputId: 'sword_gold',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: '95 obr. · złoto i bursztyn',
    ingredients: [
      { itemId: 'gold', count: 6 },
      { itemId: 'iron', count: 4 },
      { itemId: 'amber', count: 2 },
    ],
  },
  {
    id: 'craft_flint_spear',
    outputId: 'flint_spear',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'workbench',
    statNote: '44 obr. · długi zasięg 4,4 m',
    ingredients: [
      { itemId: 'wood', count: 5 },
      { itemId: 'flint', count: 3 },
      { itemId: 'wolf_fang', count: 1 },
      { itemId: 'resin', count: 1 },
    ],
  },
  {
    id: 'craft_sword_obsidian',
    outputId: 'sword_obsidian',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: '118 obr. · wulkaniczne ostrze',
    ingredients: [
      { itemId: 'obsidian', count: 6 },
      { itemId: 'iron', count: 4 },
      { itemId: 'wolf_fang', count: 2 },
      { itemId: 'sulfur', count: 2 },
    ],
  },
  {
    id: 'craft_bow',
    outputId: 'bow',
    outputCount: 1,
    group: 'weapons',
    requiredStation: 'tailor',
    statNote: '52 obr. · strzały z dystansu',
    ingredients: [
      { itemId: 'wood', count: 8 },
      { itemId: 'grass', count: 6 },
      { itemId: 'leather', count: 3 },
    ],
  },
  {
    id: 'craft_arrows',
    outputId: 'arrow',
    outputCount: 8,
    group: 'weapons',
    requiredStation: 'workbench',
    statNote: '8 strzał do łuku',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'pebble', count: 4 },
      { itemId: 'grass', count: 2 },
    ],
  },
  {
    id: 'craft_arrows_flint',
    outputId: 'arrow',
    outputCount: 12,
    group: 'weapons',
    statNote: '12 ostrych strzał z krzemienia',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'flint', count: 2 },
      { itemId: 'grass', count: 2 },
    ],
  },
  {
    id: 'craft_arrows_bone',
    outputId: 'arrow',
    outputCount: 12,
    group: 'weapons',
    requiredStation: 'workbench',
    statNote: '12 kościanych strzał',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'bone', count: 2 },
    ],
  },
  {
    id: 'craft_arrows_fire',
    outputId: 'arrow_fire',
    outputCount: 8,
    group: 'weapons',
    requiredStation: 'workbench',
    statNote: '8 strzał ognistych (76 obr.)',
    ingredients: [
      { itemId: 'arrow', count: 8 },
      { itemId: 'sulfur', count: 2 },
      { itemId: 'resin', count: 2 },
    ],
  },
  {
    id: 'craft_arrows_obsidian',
    outputId: 'arrow_obsidian',
    outputCount: 8,
    group: 'weapons',
    requiredStation: 'anvil',
    statNote: '8 strzał obsydianowych (96 obr.)',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'obsidian', count: 2 },
      { itemId: 'wolf_fang', count: 1 },
    ],
  },

  // Armor & Personal Light
  {
    id: 'craft_armor_leather',
    outputId: 'armor_leather',
    outputCount: 1,
    group: 'armor',
    requiredStation: 'tailor',
    statNote: '-28% obr. · ochrona przed zimnem',
    ingredients: [
      { itemId: 'leather', count: 6 },
      { itemId: 'grass', count: 4 },
    ],
  },
  {
    id: 'craft_armor_fur',
    outputId: 'armor_fur',
    outputCount: 1,
    group: 'armor',
    requiredStation: 'tailor',
    statNote: '-40% obr. · +88% mróz (Mroźne Góry)',
    ingredients: [
      { itemId: 'leather', count: 10 },
      { itemId: 'bone', count: 4 },
      { itemId: 'herbs', count: 4 },
    ],
  },
  {
    id: 'craft_desert_cloak',
    outputId: 'desert_cloak',
    outputCount: 1,
    group: 'armor',
    requiredStation: 'tailor',
    statNote: '-24% obr. · -45% pragnienia w upale',
    ingredients: [
      { itemId: 'leather', count: 5 },
      { itemId: 'grass', count: 8 },
      { itemId: 'herbs', count: 2 },
    ],
  },
  {
    id: 'craft_armor_iron',
    outputId: 'armor_iron',
    outputCount: 1,
    group: 'armor',
    requiredStation: 'anvil',
    statNote: '-52% obr. · ciężki pancerz',
    ingredients: [
      { itemId: 'iron', count: 10 },
      { itemId: 'leather', count: 4 },
    ],
  },
  {
    id: 'craft_armor_chitin',
    outputId: 'armor_chitin',
    outputCount: 1,
    group: 'armor',
    requiredStation: 'anvil',
    statNote: '-62% obr. · -45% krwawienia · +55% mróz',
    ingredients: [
      { itemId: 'chitin', count: 5 },
      { itemId: 'obsidian', count: 4 },
      { itemId: 'leather', count: 4 },
      { itemId: 'wolf_fang', count: 3 },
    ],
  },
  {
    id: 'craft_torch_hand',
    outputId: 'torch',
    outputCount: 1,
    group: 'armor',
    statNote: 'Przenośne światło i ciepło',
    ingredients: [
      { itemId: 'wood', count: 3 },
      { itemId: 'grass', count: 3 },
      { itemId: 'coal', count: 1 },
    ],
  },
  {
    id: 'craft_resin_torch',
    outputId: 'resin_torch',
    outputCount: 1,
    group: 'armor',
    statNote: 'Silne światło · +22 obr. ogniem',
    ingredients: [
      { itemId: 'wood', count: 2 },
      { itemId: 'resin', count: 2 },
      { itemId: 'sulfur', count: 1 },
    ],
  },

  // Building & base furnishings
  {
    id: 'craft_chest',
    outputId: 'chest',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: '12 slotów (6×2)',
    ingredients: [
      { itemId: 'wood', count: 12 },
      { itemId: 'stone', count: 4 },
    ],
  },
  {
    id: 'craft_chest_copper',
    outputId: 'chest_copper',
    outputCount: 1,
    group: 'building',
    requiredStation: 'anvil',
    statNote: '18 slotów (6×3)',
    ingredients: [
      { itemId: 'wood', count: 12 },
      { itemId: 'copper', count: 8 },
    ],
  },
  {
    id: 'craft_chest_iron',
    outputId: 'chest_iron',
    outputCount: 1,
    group: 'building',
    requiredStation: 'anvil',
    statNote: '24 sloty (6×4)',
    ingredients: [
      { itemId: 'wood', count: 12 },
      { itemId: 'iron', count: 8 },
      { itemId: 'stone', count: 4 },
    ],
  },
  {
    id: 'craft_lantern',
    outputId: 'lantern',
    outputCount: 1,
    group: 'building',
    requiredStation: 'anvil',
    statNote: 'Światło (podłoga lub sufit)',
    ingredients: [
      { itemId: 'copper', count: 4 },
      { itemId: 'gold', count: 2 },
    ],
  },
  {
    id: 'craft_standing_torch',
    outputId: 'standing_torch',
    outputCount: 1,
    group: 'building',
    statNote: 'Tania pochodnia obozowa',
    ingredients: [
      { itemId: 'wood', count: 4 },
      { itemId: 'grass', count: 3 },
      { itemId: 'coal', count: 1 },
    ],
  },
  {
    id: 'craft_campfire',
    outputId: 'campfire',
    outputCount: 1,
    group: 'building',
    statNote: 'Ciepło i światło w nocy',
    ingredients: [
      { itemId: 'wood', count: 6 },
      { itemId: 'pebble', count: 4 },
      { itemId: 'grass', count: 3 },
    ],
  },
  {
    id: 'craft_bed',
    outputId: 'bed',
    outputCount: 1,
    group: 'building',
    requiredStation: 'tailor',
    statNote: 'Sen do świtu · premia Wypoczęty',
    ingredients: [
      { itemId: 'wood', count: 10 },
      { itemId: 'grass', count: 8 },
      { itemId: 'leather', count: 3 },
    ],
  },
  {
    id: 'craft_rain_barrel',
    outputId: 'rain_barrel',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: 'Zbiera deszczówkę do picia',
    ingredients: [
      { itemId: 'wood', count: 10 },
      { itemId: 'iron', count: 2 },
    ],
  },
  {
    id: 'craft_beehive',
    outputId: 'beehive',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: 'Produkuje miód leczniczy',
    ingredients: [
      { itemId: 'wood', count: 10 },
      { itemId: 'grass', count: 6 },
      { itemId: 'berries', count: 2 },
    ],
  },
  {
    id: 'craft_spike_trap',
    outputId: 'spike_trap',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: '34 obr. dla szkieletów i bestii',
    ingredients: [
      { itemId: 'wood', count: 6 },
      { itemId: 'stone', count: 4 },
      { itemId: 'bone', count: 2 },
    ],
  },
  {
    id: 'craft_ward_brazier',
    outputId: 'ward_brazier',
    outputCount: 1,
    group: 'building',
    requiredStation: 'anvil',
    statNote: 'Chroni przed spawnem (24m) i ogrzewa',
    ingredients: [
      { itemId: 'copper', count: 6 },
      { itemId: 'coal', count: 4 },
      { itemId: 'stone', count: 6 },
    ],
  },
  {
    id: 'craft_fish_trap',
    outputId: 'fish_trap',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: 'Automatycznie łowi ryby w płytkiej wodzie',
    ingredients: [
      { itemId: 'wood', count: 6 },
      { itemId: 'grass', count: 8 },
      { itemId: 'stone', count: 2 },
    ],
  },
  {
    id: 'craft_drying_rack',
    outputId: 'drying_rack',
    outputCount: 1,
    group: 'building',
    statNote: 'Suszy mięso i ryby na Suszone mięso',
    ingredients: [
      { itemId: 'wood', count: 8 },
      { itemId: 'grass', count: 4 },
    ],
  },
  {
    id: 'craft_bear_trap',
    outputId: 'bear_trap',
    outputCount: 1,
    group: 'building',
    requiredStation: 'anvil',
    statNote: '62 obr. + ogłuszenie bestii na 2,6s',
    ingredients: [
      { itemId: 'iron', count: 4 },
      { itemId: 'flint', count: 2 },
      { itemId: 'wolf_fang', count: 2 },
    ],
  },
  {
    id: 'craft_smokehouse',
    outputId: 'smokehouse',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: 'Wędzi mięso i ryby z żywicą (+64 głodu)',
    ingredients: [
      { itemId: 'stone', count: 10 },
      { itemId: 'wood', count: 8 },
      { itemId: 'resin', count: 2 },
    ],
  },
  {
    id: 'craft_hunter_totem',
    outputId: 'hunter_totem',
    outputCount: 1,
    group: 'building',
    requiredStation: 'workbench',
    statNote: '+20% ataku i energii w promieniu 18m',
    ingredients: [
      { itemId: 'wood', count: 8 },
      { itemId: 'wolf_fang', count: 3 },
      { itemId: 'chitin', count: 2 },
      { itemId: 'resin', count: 2 },
    ],
  },

  // Cooking & Medicine (Furnace + Tailor)
  {
    id: 'craft_cooked_meat',
    outputId: 'cooked_meat',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+52 głodu · +24 HP · +16 ciepła',
    ingredients: [
      { itemId: 'raw_meat', count: 1 },
      { itemId: 'wood', count: 1 },
    ],
  },
  {
    id: 'craft_cooked_fish',
    outputId: 'cooked_fish',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: 'Dowolna ryba · +46 głodu · +22 HP',
    ingredients: [
      { itemId: 'fish', count: 1 },
      { itemId: 'wood', count: 1 },
    ],
  },
  {
    id: 'craft_mushroom_stew',
    outputId: 'mushroom_stew',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+45 głodu · +36 wody · +22 HP',
    ingredients: [
      { itemId: 'mushroom', count: 2 },
      { itemId: 'herbs', count: 1 },
      { itemId: 'berries', count: 1 },
    ],
  },
  {
    id: 'craft_herbal_tea',
    outputId: 'herbal_tea',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+58 wody · +20 HP · +32 ciepła',
    ingredients: [
      { itemId: 'herbs', count: 2 },
      { itemId: 'berries', count: 1 },
    ],
  },
  {
    id: 'craft_bandage',
    outputId: 'bandage',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'tailor',
    statNote: 'Tamuje krew · +42 HP',
    ingredients: [
      { itemId: 'grass', count: 3 },
      { itemId: 'herbs', count: 2 },
    ],
  },
  {
    id: 'craft_water_flask',
    outputId: 'water_flask',
    outputCount: 1,
    group: 'survival',
    requiredStation: 'tailor',
    statNote: 'Bukłak ze skóry (3 porcje wody)',
    ingredients: [
      { itemId: 'leather', count: 3 },
      { itemId: 'wood', count: 2 },
    ],
  },

  // Farming, fishing & food
  {
    id: 'craft_hoe',
    outputId: 'hoe',
    outputCount: 1,
    group: 'survival',
    requiredStation: 'workbench',
    statNote: 'Tworzy pole uprawne',
    ingredients: [
      { itemId: 'grass', count: 4 },
      { itemId: 'stone', count: 3 },
      { itemId: 'wood', count: 4 },
    ],
  },
  {
    id: 'craft_fishing_rod',
    outputId: 'fishing_rod',
    outputCount: 1,
    group: 'survival',
    requiredStation: 'workbench',
    statNote: 'Łowienie ryb w wodzie',
    ingredients: [
      { itemId: 'grass', count: 6 },
      { itemId: 'wood', count: 5 },
      { itemId: 'pebble', count: 2 },
    ],
  },
  {
    id: 'craft_spyglass',
    outputId: 'spyglass',
    outputCount: 1,
    group: 'survival',
    requiredStation: 'workbench',
    statNote: 'Przybliżenie widoku (PPM) na morzu i lądzie',
    ingredients: [
      { itemId: 'copper', count: 2 },
      { itemId: 'glass', count: 2 },
      { itemId: 'leather', count: 1 },
    ],
  },
  {
    id: 'craft_bread',
    outputId: 'bread',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+35 głodu · +10 HP',
    ingredients: [{ itemId: 'wheat', count: 3 }],
  },
  {
    id: 'craft_bread_gold',
    outputId: 'bread_gold',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+60 głodu · +30 HP · +25 ciepła',
    ingredients: [{ itemId: 'wheat_gold', count: 3 }],
  },
  {
    id: 'craft_bread_rye',
    outputId: 'bread_rye',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+48 głodu · +18 HP · +40 ciepła',
    ingredients: [{ itemId: 'wheat_rye', count: 3 }],
  },
  {
    id: 'craft_cooked_egg',
    outputId: 'cooked_egg',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+30 głodu · +14 HP · +12 ciepła',
    ingredients: [
      { itemId: 'egg', count: 1 },
      { itemId: 'wood', count: 1 },
    ],
  },
  {
    id: 'craft_paraglider',
    outputId: 'paraglider',
    outputCount: 1,
    group: 'survival',
    requiredStation: 'tailor',
    statNote: 'Szybowanie [Spacja] w locie',
    ingredients: [
      { itemId: 'wool', count: 4 },
      { itemId: 'leather', count: 4 },
      { itemId: 'wood', count: 6 },
      { itemId: 'grass', count: 4 },
    ],
  },
  {
    id: 'craft_healing_potion',
    outputId: 'healing_potion',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'tailor',
    statNote: '+75 HP · leczy rany i tamuje krwawienie',
    ingredients: [
      { itemId: 'swamp_herb', count: 2 },
      { itemId: 'herbs', count: 2 },
      { itemId: 'honey', count: 1 },
      { itemId: 'crystal_shard', count: 1 },
    ],
  },
  {
    id: 'craft_whetstone',
    outputId: 'whetstone',
    outputCount: 1,
    group: 'survival',
    requiredStation: 'workbench',
    statNote: '+25% obr./zbioru (120s) · naprawa łodzi',
    ingredients: [
      { itemId: 'stone', count: 4 },
      { itemId: 'pebble', count: 4 },
      { itemId: 'crystal_shard', count: 1 },
    ],
  },
  {
    id: 'craft_smoked_meat',
    outputId: 'smoked_meat',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'furnace',
    statNote: '+64 głodu · +30 HP · +24 ciepła',
    ingredients: [
      { itemId: 'raw_meat', count: 1 },
      { itemId: 'resin', count: 1 },
      { itemId: 'wood', count: 1 },
    ],
  },
  {
    id: 'craft_antidote_salve',
    outputId: 'antidote_salve',
    outputCount: 1,
    group: 'cooking',
    requiredStation: 'tailor',
    statNote: '+52 HP · leczy głębokie rany i krwotok',
    ingredients: [
      { itemId: 'resin', count: 2 },
      { itemId: 'herbs', count: 2 },
      { itemId: 'honey', count: 1 },
    ],
  },
];

export function createEmptySlots(): (InventorySlot | null)[] {
  return Array.from({ length: TOTAL_SLOTS }, () => null);
}

export function countItem(slots: (InventorySlot | null)[], itemId: ItemId): number {
  let total = 0;
  for (const s of slots) {
    if (s && s.itemId === itemId) total += s.count;
  }
  return total;
}

export function canAddItem(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  amount: number
): boolean {
  const def = ITEMS[itemId];
  let rem = amount;
  if (def.stackable) {
    for (const s of slots) {
      if (s && s.itemId === itemId && s.count < def.maxStack) {
        rem -= def.maxStack - s.count;
        if (rem <= 0) return true;
      }
    }
  }
  for (const s of slots) {
    if (!s) {
      rem -= def.maxStack;
      if (rem <= 0) return true;
    }
  }
  return rem <= 0;
}

/**
 * Adds up to `amount` items respecting MAX_STACK = 100.
 * Returns the number of items actually added.
 */
export function addItemToSlots(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  amount: number,
  meta?: { lockId?: number; keyColor?: string; keyColorName?: string }
): number {
  const def = ITEMS[itemId];
  let rem = amount;

  if (def.stackable && !meta?.lockId) {
    for (let i = 0; i < slots.length && rem > 0; i++) {
      const s = slots[i];
      if (s && s.itemId === itemId && s.count < def.maxStack) {
        const space = def.maxStack - s.count;
        const add = Math.min(space, rem);
        s.count += add;
        rem -= add;
      }
    }
  }

  for (let i = 0; i < slots.length && rem > 0; i++) {
    if (!slots[i]) {
      const add = Math.min(def.maxStack, rem);
      slots[i] = {
        itemId,
        count: add,
        ...(meta?.lockId !== undefined
          ? {
              lockId: meta.lockId,
              keyColor: meta.keyColor,
              keyColorName: meta.keyColorName,
            }
          : {}),
      };
      rem -= add;
    }
  }

  return amount - rem;
}

export function removeItemFromSlots(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  amount: number
): boolean {
  if (countItem(slots, itemId) < amount) return false;
  let rem = amount;
  for (let i = slots.length - 1; i >= 0 && rem > 0; i--) {
    const s = slots[i];
    if (s && s.itemId === itemId) {
      const take = Math.min(s.count, rem);
      s.count -= take;
      rem -= take;
      if (s.count <= 0) slots[i] = null;
    }
  }
  return true;
}

export function findKeySlotIndex(
  slots: (InventorySlot | null)[],
  lockId: number
): number {
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s && s.itemId === 'key' && s.lockId === lockId) {
      return i;
    }
  }
  return -1;
}

export const RAW_FISH_ITEM_IDS: ItemId[] = [
  'fish',
  'fish_perch',
  'fish_carp',
  'fish_pike',
  'fish_herring',
  'fish_cod',
  'fish_tuna',
];

export function countRecipeIngredient(
  slots: (InventorySlot | null)[],
  itemId: ItemId
): number {
  if (itemId === 'fish') {
    let total = 0;
    for (const s of slots) {
      if (s && RAW_FISH_ITEM_IDS.includes(s.itemId)) total += s.count;
    }
    return total;
  }
  return countItem(slots, itemId);
}

export function consumeRecipeIngredient(
  slots: (InventorySlot | null)[],
  itemId: ItemId,
  amount: number
): boolean {
  if (itemId === 'fish') {
    if (countRecipeIngredient(slots, 'fish') < amount) return false;
    let rem = amount;
    for (let i = slots.length - 1; i >= 0 && rem > 0; i--) {
      const s = slots[i];
      if (s && RAW_FISH_ITEM_IDS.includes(s.itemId)) {
        const take = Math.min(s.count, rem);
        s.count -= take;
        rem -= take;
        if (s.count <= 0) slots[i] = null;
      }
    }
    return true;
  }
  return removeItemFromSlots(slots, itemId, amount);
}

export function getRecipeIngredientRequiredCount(
  recipe: CraftingRecipe,
  ing: CraftingIngredient,
  coalCostMult = 1
): number {
  if (recipe.group === 'smelt' && ing.itemId === 'coal' && coalCostMult < 0.999) {
    return Math.max(1, Math.ceil(ing.count * coalCostMult));
  }
  return ing.count;
}

export function canCraftRecipe(
  slots: (InventorySlot | null)[],
  recipe: CraftingRecipe,
  availableStations?: StationType[],
  isCreative = false,
  coalCostMult = 1
): boolean {
  if (isCreative) {
    return canAddItem(slots, recipe.outputId, recipe.outputCount);
  }
  if (
    recipe.requiredStation &&
    availableStations &&
    !availableStations.includes(recipe.requiredStation)
  ) {
    return false;
  }
  for (const ing of recipe.ingredients) {
    const reqCount = getRecipeIngredientRequiredCount(recipe, ing, coalCostMult);
    if (countRecipeIngredient(slots, ing.itemId) < reqCount) return false;
  }
  const temp = slots.map((s) => (s ? { ...s } : null));
  for (const ing of recipe.ingredients) {
    const reqCount = getRecipeIngredientRequiredCount(recipe, ing, coalCostMult);
    consumeRecipeIngredient(temp, ing.itemId, reqCount);
  }
  return canAddItem(temp, recipe.outputId, recipe.outputCount);
}

export function swapOrMergeSlots(
  slots: (InventorySlot | null)[],
  fromIdx: number,
  toIdx: number
): void {
  if (fromIdx === toIdx) return;
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= slots.length || toIdx >= slots.length) return;
  const a = slots[fromIdx];
  const b = slots[toIdx];
  if (!a) return;

  if (b && a.itemId === b.itemId && ITEMS[a.itemId].stackable && b.count < ITEMS[b.itemId].maxStack) {
    const space = ITEMS[b.itemId].maxStack - b.count;
    const move = Math.min(space, a.count);
    b.count += move;
    a.count -= move;
    if (a.count <= 0) slots[fromIdx] = null;
    return;
  }

  slots[toIdx] = a;
  slots[fromIdx] = b;
}

export const PLACEABLE_BUILD_COSTS: Record<PlaceableBuildId, CraftingIngredient[]> = {
  workbench: [
    { itemId: 'wood', count: 6 },
    { itemId: 'grass', count: 4 },
    { itemId: 'pebble', count: 4 },
  ],
  furnace: [
    { itemId: 'stone', count: 10 },
    { itemId: 'wood', count: 4 },
  ],
  anvil: [
    { itemId: 'copper', count: 4 },
    { itemId: 'stone', count: 6 },
  ],
  tailor: [
    { itemId: 'wood', count: 8 },
    { itemId: 'grass', count: 6 },
    { itemId: 'leather', count: 2 },
  ],
  boatyard: [
    { itemId: 'gold', count: 90 },
    { itemId: 'amber', count: 9 },
    { itemId: 'pearl', count: 6 },
    { itemId: 'ancient_coin', count: 6 },
    { itemId: 'iron', count: 36 },
    { itemId: 'wood', count: 60 },
  ],
  boat: [
    { itemId: 'wood', count: 72 },
    { itemId: 'iron', count: 24 },
    { itemId: 'copper', count: 12 },
    { itemId: 'gold', count: 6 },
    { itemId: 'pearl', count: 3 },
  ],
  boat_sloop: [
    { itemId: 'wood', count: 108 },
    { itemId: 'iron', count: 42 },
    { itemId: 'copper', count: 24 },
    { itemId: 'wool', count: 18 },
    { itemId: 'amber', count: 6 },
  ],
  boat_galleon: [
    { itemId: 'wood', count: 165 },
    { itemId: 'iron', count: 72 },
    { itemId: 'gold', count: 30 },
    { itemId: 'wool', count: 30 },
    { itemId: 'crystal_shard', count: 9 },
    { itemId: 'pearl', count: 6 },
  ],
  chest: [
    { itemId: 'wood', count: 12 },
    { itemId: 'stone', count: 4 },
  ],
  chest_copper: [
    { itemId: 'wood', count: 12 },
    { itemId: 'copper', count: 8 },
  ],
  chest_iron: [
    { itemId: 'wood', count: 12 },
    { itemId: 'iron', count: 8 },
    { itemId: 'stone', count: 4 },
  ],
  lantern: [
    { itemId: 'copper', count: 4 },
    { itemId: 'gold', count: 2 },
  ],
  standing_torch: [
    { itemId: 'wood', count: 4 },
    { itemId: 'grass', count: 3 },
    { itemId: 'coal', count: 1 },
  ],
  campfire: [
    { itemId: 'wood', count: 6 },
    { itemId: 'pebble', count: 4 },
    { itemId: 'grass', count: 3 },
  ],
  bed: [
    { itemId: 'wood', count: 10 },
    { itemId: 'grass', count: 8 },
    { itemId: 'leather', count: 3 },
  ],
  rain_barrel: [
    { itemId: 'wood', count: 10 },
    { itemId: 'iron', count: 2 },
  ],
  beehive: [
    { itemId: 'wood', count: 10 },
    { itemId: 'grass', count: 6 },
    { itemId: 'berries', count: 2 },
  ],
  spike_trap: [
    { itemId: 'wood', count: 6 },
    { itemId: 'stone', count: 4 },
    { itemId: 'bone', count: 2 },
  ],
  ward_brazier: [
    { itemId: 'copper', count: 6 },
    { itemId: 'coal', count: 4 },
    { itemId: 'stone', count: 6 },
  ],
  fish_trap: [
    { itemId: 'wood', count: 6 },
    { itemId: 'grass', count: 8 },
    { itemId: 'stone', count: 2 },
  ],
  drying_rack: [
    { itemId: 'wood', count: 8 },
    { itemId: 'grass', count: 4 },
  ],
  bear_trap: [
    { itemId: 'iron', count: 4 },
    { itemId: 'flint', count: 2 },
    { itemId: 'wolf_fang', count: 2 },
  ],
  smokehouse: [
    { itemId: 'stone', count: 10 },
    { itemId: 'wood', count: 8 },
    { itemId: 'resin', count: 2 },
  ],
  hunter_totem: [
    { itemId: 'wood', count: 8 },
    { itemId: 'wolf_fang', count: 3 },
    { itemId: 'chitin', count: 2 },
    { itemId: 'resin', count: 2 },
  ],
  ship_cannon: [
    { itemId: 'iron', count: 36 },
    { itemId: 'wood', count: 18 },
    { itemId: 'sulfur', count: 6 },
    { itemId: 'coal', count: 6 },
  ],
};

export const PLACEABLE_STATION_REQUIREMENTS: Partial<Record<PlaceableBuildId, StationType>> = {
  furnace: 'workbench',
  anvil: 'workbench',
  boat: 'boatyard',
  boat_sloop: 'boatyard',
  boat_galleon: 'boatyard',
  chest: 'workbench',
  chest_copper: 'anvil',
  chest_iron: 'anvil',
  lantern: 'anvil',
  bed: 'tailor',
  rain_barrel: 'workbench',
  beehive: 'workbench',
  spike_trap: 'workbench',
  ward_brazier: 'anvil',
  fish_trap: 'workbench',
  bear_trap: 'anvil',
  smokehouse: 'workbench',
  hunter_totem: 'workbench',
  ship_cannon: 'anvil',
};

export function hasIngredients(
  slots: (InventorySlot | null)[],
  ingredients: CraftingIngredient[]
): boolean {
  for (const ing of ingredients) {
    if (countItem(slots, ing.itemId) < ing.count) return false;
  }
  return true;
}

export function canPlaceOtherItem(
  slots: (InventorySlot | null)[],
  itemId: PlaceableBuildId,
  availableStations?: StationType[]
): { ok: boolean; fromInventory: boolean; missingStation: StationType | null } {
  if (countItem(slots, itemId) > 0) {
    return { ok: true, fromInventory: true, missingStation: null };
  }
  const req = PLACEABLE_STATION_REQUIREMENTS[itemId] ?? null;
  if (req && availableStations && !availableStations.includes(req)) {
    return { ok: false, fromInventory: false, missingStation: req };
  }
  return {
    ok: hasIngredients(slots, PLACEABLE_BUILD_COSTS[itemId]),
    fromInventory: false,
    missingStation: null,
  };
}
