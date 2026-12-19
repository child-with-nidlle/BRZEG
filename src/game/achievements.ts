import type { AchievementId, AchievementState } from './types';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  statKey: keyof AchievementState['stats'];
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_harvest',
    title: 'Pierwsze kroki',
    description: 'Zbierz pierwszą trawę lub kamyczki z wyspy.',
    target: 1,
    statKey: 'foraged',
  },
  {
    id: 'lumberjack',
    title: 'Drwal wyspy',
    description: 'Wydobądź łącznie 100 sztuk drewna.',
    target: 100,
    statKey: 'woodChopped',
  },
  {
    id: 'miner',
    title: 'Górnik ze skał',
    description: 'Wydobądź 50 porcji rudy lub węgla ze złóż.',
    target: 50,
    statKey: 'oresMined',
  },
  {
    id: 'builder',
    title: 'Architekt',
    description: 'Postaw 15 elementów budowli (ściany, płoty, kraty, dachy).',
    target: 15,
    statKey: 'buildsPlaced',
  },
  {
    id: 'locksmith',
    title: 'Złoty klucz',
    description: 'Załóż złoty zamek na drzwi.',
    target: 1,
    statKey: 'locksInstalled',
  },
  {
    id: 'farmer',
    title: 'Żniwa na wyspie',
    description: 'Zbierz pszenicę lub żyto 5 razy z pól uprawnych.',
    target: 5,
    statKey: 'cropsHarvested',
  },
  {
    id: 'angler',
    title: 'Wędkarz z wybrzeża',
    description: 'Złów 5 ryb z jeziora lub oceanu.',
    target: 5,
    statKey: 'fishCaught',
  },
  {
    id: 'craftsman',
    title: 'Mistrz rzemiosła',
    description: 'Wytwórz 10 przedmiotów lub stacji.',
    target: 10,
    statKey: 'itemsCrafted',
  },
  {
    id: 'blacksmith',
    title: 'Płatnerz',
    description: 'Wytwórz miecz lub narzędzie z miedzi, żelaza lub złota.',
    target: 1,
    statKey: 'metalGearCrafted',
  },
  {
    id: 'skeleton_slayer',
    title: 'Pogromca nocy',
    description: 'Pokonaj 5 nocnych szkieletów.',
    target: 5,
    statKey: 'skeletonsSlain',
  },
  {
    id: 'treasure_hunter',
    title: 'Poszukiwacz skarbów',
    description: 'Zdobądź 5 cenności (bursztyn, perła lub moneta).',
    target: 5,
    statKey: 'valuablesFound',
  },
  {
    id: 'shipwright',
    title: 'Szkutnik i żeglarz',
    description: 'Postaw Warsztat szkutniczy i wypłyń własną łodzią.',
    target: 1,
    statKey: 'boatsSailed',
  },
  {
    id: 'hunter',
    title: 'Łowca z wyspy',
    description: 'Upoluj 5 dzikich zwierząt (dziki, wilki lub kraby).',
    target: 5,
    statKey: 'animalsHunted',
  },
  {
    id: 'archer',
    title: 'Sokole oko',
    description: 'Traf łukiem 5 razy w dzikie zwierzęta lub szkielety.',
    target: 5,
    statKey: 'bowHits',
  },
  {
    id: 'botanist',
    title: 'Zielarz i zbieracz',
    description: 'Zbierz 10 jagód, ziół leczniczych, grzybów lub miodu.',
    target: 10,
    statKey: 'floraPicked',
  },
  {
    id: 'camp_chef',
    title: 'Kucharz polowy',
    description: 'Przygotuj 5 ciepłych dań, naparów lub bandaży.',
    target: 5,
    statKey: 'mealsCooked',
  },
  {
    id: 'rested_soul',
    title: 'Spokojny sen',
    description: 'Prześpij noc lub odpocznij na własnym łóżku.',
    target: 1,
    statKey: 'nightsSlept',
  },
  {
    id: 'storm_survivor',
    title: 'Weteran wybrzeża',
    description: 'Przetrwaj na wyspie do 3. dnia.',
    target: 3,
    statKey: 'daysSurvived',
  },
  {
    id: 'parry_master',
    title: 'Mistrz parady',
    description: 'Zablokuj lub sparuj mieczem 5 ataków wrogów.',
    target: 5,
    statKey: 'attacksBlocked',
  },
  {
    id: 'treasure_seeker',
    title: 'Odkrywca archipelagu',
    description: 'Otwórz 3 ukryte skrzynie skarbów na wyspach.',
    target: 3,
    statKey: 'treasuresOpened',
  },
  {
    id: 'protector',
    title: 'Strażnik ognia',
    description: 'Postaw Żarnowiec strażniczy chroniący obóz.',
    target: 1,
    statKey: 'wardsBuilt',
  },
  {
    id: 'horse_rider',
    title: 'Jeździec wyspy',
    description: 'Oswoj i dosiądź dzikiego konia.',
    target: 1,
    statKey: 'horsesRidden',
  },
  {
    id: 'explorer',
    title: 'Żeglarz archipelagu',
    description: 'Odkryj 4 różne wyspy archipelagu.',
    target: 4,
    statKey: 'islandsDiscovered',
  },
  {
    id: 'master_sailor',
    title: 'Admirał wód',
    description: 'Zbuduj lub ulepsz łódź do Slupa lub Galeonu.',
    target: 1,
    statKey: 'boatsUpgraded',
  },
  {
    id: 'skill_seeker',
    title: 'Ścieżka mistrza',
    description: 'Odblokuj 5 ulepszeń w Drzewku Ulepszeń.',
    target: 5,
    statKey: 'upgradesUnlocked',
  },
  {
    id: 'ruins_conqueror',
    title: 'Pogromca strażników',
    description: 'Pokonaj 2 Starożytnych Strażników na wyspach.',
    target: 2,
    statKey: 'guardiansSlain',
  },
  {
    id: 'grand_archipelago',
    title: 'Władca wszystkich wysp',
    description: 'Odkryj wszystkie 8 wysp archipelagu.',
    target: 8,
    statKey: 'islandsDiscovered',
  },
];

export function createInitialAchievementState(): AchievementState {
  return {
    unlocked: [],
    stats: {
      foraged: 0,
      woodChopped: 0,
      oresMined: 0,
      buildsPlaced: 0,
      locksInstalled: 0,
      cropsHarvested: 0,
      fishCaught: 0,
      itemsCrafted: 0,
      metalGearCrafted: 0,
      skeletonsSlain: 0,
      valuablesFound: 0,
      boatsSailed: 0,
      animalsHunted: 0,
      bowHits: 0,
      floraPicked: 0,
      mealsCooked: 0,
      nightsSlept: 0,
      daysSurvived: 1,
      attacksBlocked: 0,
      treasuresOpened: 0,
      wardsBuilt: 0,
      horsesRidden: 0,
      islandsDiscovered: 1,
      boatsUpgraded: 0,
      upgradesUnlocked: 0,
      guardiansSlain: 0,
    },
  };
}

export function normalizeAchievementState(
  raw?: Partial<AchievementState> | null
): AchievementState {
  const base = createInitialAchievementState();
  if (!raw) return base;
  return {
    unlocked: Array.isArray(raw.unlocked) ? [...raw.unlocked] : [],
    stats: {
      ...base.stats,
      ...(raw.stats ?? {}),
    },
  };
}
