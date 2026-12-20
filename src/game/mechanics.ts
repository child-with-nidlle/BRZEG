export type MechanicCategory =
  | 'walka'
  | 'przetrwanie'
  | 'zbiór'
  | 'żegluga'
  | 'eksploracja'
  | 'rzemiosło';

export interface MechanicDef {
  id: string;
  index: number;
  name: string;
  category: MechanicCategory;
  description: string;
  unlockHint: string;
  accentHex: string;
}

export const MECHANICS_50: MechanicDef[] = [
  // === WALKA (1-14) ===
  { id: 'second_wind', index: 1, name: 'Drugi oddech', category: 'walka', description: 'Gdy zdrowie spadnie poniżej 20%, automatycznie przywraca +28 HP i pełną energię (co 60 s).', unlockHint: 'Aktywne od początku', accentHex: '#78B367' },
  { id: 'battle_frenzy', index: 2, name: 'Szał bojowy', category: 'walka', description: 'Pokonanie wroga dodaje ładunek szału (maks. 5): +6% obrażeń i szybkości ataku przez 9 s.', unlockHint: 'Aktywne w walce', accentHex: '#D96452' },
  { id: 'parry_riposte', index: 3, name: 'Zimnokrwista kontra', category: 'walka', description: 'Blok mieczem wzmacnia następny cios wręcz o +60% obrażeń.', unlockHint: 'Zablokuj cios PPM', accentHex: '#F2B179' },
  { id: 'lifesteal', index: 4, name: 'Wampiryzm ostrza', category: 'walka', description: 'Trafienia krytyczne leczą o 3–8 HP w zależności od ulepszeń w drzewku.', unlockHint: 'Traf krytycznie', accentHex: '#D94A64' },
  { id: 'frost_strike', index: 5, name: 'Ostrze mrozu', category: 'walka', description: 'Szansa na spowolnienie i ogłuszenie wroga lodowym błyskiem.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#5AB7DC' },
  { id: 'ember_strike', index: 6, name: 'Płonące ostrze', category: 'walka', description: 'Szansa na podpalenie przeciwnika i zadanie dodatkowych obrażeń od ognia.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#F28C48' },
  { id: 'chain_lightning', index: 7, name: 'Gromowładny cios', category: 'walka', description: 'Krytyk potrafi wyzwolić iskry rażące sąsiedniego szkieleta w promieniu 6 m.', unlockHint: 'Skaluje się z krytykami', accentHex: '#8B7CE8' },
  { id: 'thorns', index: 8, name: 'Pancerz cierniowy', category: 'walka', description: 'Napastnicy atakujący wręcz otrzymują odbite obrażenia.', unlockHint: 'Zawsze aktywne', accentHex: '#A67B5B' },
  { id: 'sprint_evasion', index: 9, name: 'Unik w biegu', category: 'walka', description: 'Sprint zwiększa szansę na całkowite uniknięcie ciosu lub strzały.', unlockHint: 'Biegnij [Shift]', accentHex: '#7FD0F5' },
  { id: 'last_stand', index: 10, name: 'Ostatni bastion', category: 'walka', description: 'Poniżej 30% HP otrzymujesz o 18% mniejsze obrażenia.', unlockHint: 'Aktywne przy niskim HP', accentHex: '#E0A446' },
  { id: 'adrenaline', index: 11, name: 'Adrenalina', category: 'walka', description: 'Otrzymanie ciosu na 4 s przyspiesza ruch o +22%.', unlockHint: 'Aktywne po trafieniu', accentHex: '#F26444' },
  { id: 'executioner', index: 12, name: 'Egzekutor', category: 'walka', description: 'Wrogowie poniżej 25% HP otrzymują +35% większe obrażenia.', unlockHint: 'Zawsze aktywne', accentHex: '#B8423F' },
  { id: 'longshot', index: 13, name: 'Snajperski dystans', category: 'walka', description: 'Strzały z łuku i kule z pistoletu zadają +25% obrażeń z ponad 14 m.', unlockHint: 'Strzelaj z daleka', accentHex: '#E8A84B' },
  { id: 'blood_pact', index: 14, name: 'Krwawy pakt', category: 'walka', description: 'Rany zwiększają Twoją furię: powyżej 15% ran zadajesz +12% obrażeń.', unlockHint: 'Walcz z ranami', accentHex: '#B52B3B' },

  // === PRZETRWANIE (15-24) ===
  { id: 'morning_dew', index: 15, name: 'Poranna rosa', category: 'przetrwanie', description: 'O świcie na otwartym powietrzu samoczynnie odzyskujesz pragnienie.', unlockHint: 'O świcie na lądzie', accentHex: '#63D2FF' },
  { id: 'clotting', index: 16, name: 'Szybkie krzepnięcie', category: 'przetrwanie', description: 'Stanie w bezruchu spowalnia krwawienie o 45%.', unlockHint: 'Zatrzymaj się', accentHex: '#C94B5C' },
  { id: 'campfire_sanctuary', index: 17, name: 'Ogniskowa aura', category: 'przetrwanie', description: 'Blisko zapalonego ogniska szybciej regenerujesz HP, ciepło i goisz rany.', unlockHint: 'Podejdź do ogniska', accentHex: '#FF8A38' },
  { id: 'thermoregulation', index: 18, name: 'Termoregulacja', category: 'przetrwanie', description: 'Przy budowlach i osłonach szybciej odzyskujesz temperaturę ciała.', unlockHint: 'Schowaj się w bazie', accentHex: '#E0A446' },
  { id: 'heat_resistance', index: 19, name: 'Skóra pustyni', category: 'przetrwanie', description: 'Zmniejsza utratę pragnienia w pełnym słońcu i upałach.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#E8C15A' },
  { id: 'iron_stomach', index: 20, name: 'Żelazny żołądek', category: 'przetrwanie', description: 'Gotowane posiłki i jagody przywracają dodatkowe punkty HP.', unlockHint: 'Jedz posiłki', accentHex: '#84C466' },
  { id: 'frugal_chef', index: 21, name: 'Oszczędny kucharz', category: 'przetrwanie', description: 'Szansa na zachowanie dodatkowego zapasu energii po posiłku.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#B6D968' },
  { id: 'herbalism', index: 22, name: 'Zielarska wiedza', category: 'przetrwanie', description: 'Bandaże, zioła i mikstury leczą mocniej i szybciej zamykają rany.', unlockHint: 'Używaj bandaży/ziół', accentHex: '#5AC48B' },
  { id: 'stagger_resist', index: 23, name: 'Kamienna wola', category: 'przetrwanie', description: 'Osłabia odrzut po uderzeniach olbrzymów i ciężkich szkieletów.', unlockHint: 'Zawsze aktywne', accentHex: '#A1998E' },
  { id: 'wayfarer', index: 24, name: 'Wędrowiec', category: 'przetrwanie', description: 'Równy marsz przyspiesza regenerację staminy.', unlockHint: 'Maszeruj bez sprintu', accentHex: '#7CC7A4' },

  // === ZBIÓR I RZEMIOSŁO (25-33) ===
  { id: 'harvest_combo', index: 25, name: 'Seria zbiorów', category: 'zbiór', description: 'Kolejne uderzenia w drzewa/rudy w ciągu 3,5 s zwiększają plon aż do +50%.', unlockHint: 'Rąb lub kop w rytmie', accentHex: '#E0A446' },
  { id: 'tool_preservation', index: 26, name: 'Mistrz narzędzi', category: 'rzemiosło', description: 'Ciosy narzędziem odnawiają odrobinę energii przy każdym uderzeniu.', unlockHint: 'Pracuj narzędziami', accentHex: '#C4A57B' },
  { id: 'ore_prospector', index: 27, name: 'Srebrna żyła', category: 'zbiór', description: 'Każde wydobycie rudy ma szansę ujawnić złoto, bursztyn lub kryształ.', unlockHint: 'Kop złoża rud', accentHex: '#F5C74D' },
  { id: 'timber_chain', index: 28, name: 'Drwal tytanów', category: 'zbiór', description: 'Ścięcie drzewa zapewnia dodatkowy zastrzyk drewna i PD.', unlockHint: 'Ścinaj drzewa', accentHex: '#A4754B' },
  { id: 'architect', index: 29, name: 'Szybki budowniczy', category: 'rzemiosło', description: 'Postawienie elementu budowli odnawia +3 HP i daje dodatkowe PD.', unlockHint: 'Buduj [B]', accentHex: '#D1B38A' },
  { id: 'fortress', index: 30, name: 'Wzmocnione mury', category: 'rzemiosło', description: 'Mury i bramy zyskują premię do maksymalnego HP z drzewka.', unlockHint: 'Buduj fortyfikacje', accentHex: '#9C8E7A' },
  { id: 'harvest_festival', index: 31, name: 'Gospodarz', category: 'zbiór', description: 'Dodatkowa szansa na podwójne zbiory plonów i nasion z grządek.', unlockHint: 'Zbieraj uprawy', accentHex: '#9BD15E' },
  { id: 'shepherd_charm', index: 32, name: 'Urok pasterza', category: 'rzemiosło', description: 'Przebywanie obok zwierząt hodowlanych i koni lekko regeneruje HP.', unlockHint: 'Bądź przy stadzie', accentHex: '#B3D683' },
  { id: 'angler_luck', index: 33, name: 'Wędkarz mistrz', category: 'zbiór', description: 'Złowienie ryby daje szansę na starożytną monetę lub perłę.', unlockHint: 'Łów wędka', accentHex: '#5AB7DC' },

  // === ŻEGLUGA I BROŃ DYSTANSOWA (34-41) ===
  { id: 'quickdraw', index: 34, name: 'Szybkie przeładowanie', category: 'żegluga', description: 'Skraca czas przeładowania pistoletów pirackich.', unlockHint: 'Używaj pistoletu', accentHex: '#F28C48' },
  { id: 'double_shot', index: 35, name: 'Echo wystrzału', category: 'walka', description: 'Szansa na natychmiastowy dodatkowy odłamek przy strzale z łuku lub pistoletu.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#FFA94D' },
  { id: 'broadside_blast', index: 36, name: 'Rozprysk armatni', category: 'żegluga', description: 'Pociski z armat mają szerszy zasięg rażenia wrogiej załogi pirackiej.', unlockHint: 'Strzelaj z armat', accentHex: '#4C91C9' },
  { id: 'hull_regen', index: 37, name: 'Cieśla pokładowy', category: 'żegluga', description: 'Twój statek powoli sam się naprawia podczas spokojnej żeglugi.', unlockHint: 'Płyń statkiem', accentHex: '#5CA5D6' },
  { id: 'tailwind', index: 38, name: 'Wiatr w żaglach', category: 'żegluga', description: 'Dodatkowa prędkość statku podczas deszczu, wiatru i na głębokim oceanie.', unlockHint: 'Płyń na otwartym morzu', accentHex: '#63D2FF' },
  { id: 'sea_scout', index: 39, name: 'Zwiadowca morski', category: 'żegluga', description: 'Zatopienie statku pirackiego daje dodatkowe monety i PD.', unlockHint: 'Zatapaj galeony', accentHex: '#48A2D9' },
  { id: 'pearl_diver', index: 40, name: 'Nurkowa gracja', category: 'żegluga', description: 'Pływanie przy dnie morskim pozwala znaleźć perłę lub bursztyn.', unlockHint: 'Nurkuj w oceanie', accentHex: '#73E0F5' },
  { id: 'cavalry_charge', index: 41, name: 'Jeździec wiatru', category: 'eksploracja', description: 'Szybszy galop konny i wolniejsze zużycie energii wierzchowca.', unlockHint: 'Dosądź konia', accentHex: '#C99B63' },

  // === EKSPLORACJA I SKARBY (42-50) ===
  { id: 'glider_updraft', index: 42, name: 'Prądy termiczne', category: 'eksploracja', description: 'Paralotnia okresowo łapie prądy wznoszące przedłużające lot.', unlockHint: 'Leć paralotnią', accentHex: '#8ED8F8' },
  { id: 'midas_touch', index: 43, name: 'Złoty dotyk', category: 'eksploracja', description: 'Pokonani wrogowie częściej upuszczają starożytne monety i złoto.', unlockHint: 'Walcz z mobami', accentHex: '#F5C74D' },
  { id: 'bounty_tracker', index: 44, name: 'Łowca głów', category: 'eksploracja', description: 'Zabicie elitarnego szkieleta lub bossa daje zastrzyk złota i PD.', unlockHint: 'Pokonuj elity', accentHex: '#E8B848' },
  { id: 'map_mastery', index: 45, name: 'Kartograf', category: 'eksploracja', description: 'Wykopywanie skarbów z map daje dodatkowe klejnoty i PD.', unlockHint: 'Kop szpadlem w miejscu X', accentHex: '#D9A74A' },
  { id: 'lunar_grace', index: 46, name: 'Księżycowa łaska', category: 'eksploracja', description: 'W bezchmurną noc regenerujesz więcej staminy i zyskujesz +20% PD.', unlockHint: 'W nocy pod gołym niebem', accentHex: '#9BA8F5' },
  { id: 'night_vision', index: 47, name: 'Nocna sowa', category: 'eksploracja', description: 'Wraz z poziomem wzrasta subtelna widoczność otoczenia po zmroku.', unlockHint: 'Awansuj w poziomach', accentHex: '#7B8BE8' },
  { id: 'lore_seeker', index: 48, name: 'Odkrywca ruin', category: 'eksploracja', description: 'Odkrywanie nowych wysp nagradza pokaźną premią PD i monet.', unlockHint: 'Odwiedzaj wyspy', accentHex: '#B688E8' },
  { id: 'lucky_find', index: 49, name: 'Fart rozbitka', category: 'eksploracja', description: 'Co jakiś czas podczas marszu znajdujesz drobny skarb (jagodę, drewno lub monetę).', unlockHint: 'Wędruj po wyspach', accentHex: '#F0C75E' },
  { id: 'starlight_mastery', index: 50, name: 'Gwiezdna aura', category: 'eksploracja', description: 'Okresowa fala gwiezdnego światła w nocy odnawia energię i daje PD.', unlockHint: 'Przetrwaj noce', accentHex: '#C79BFF' },
];

export const MECHANICS_NEW_50: MechanicDef[] = [
  // === SZKICE I BUDOWANIE (51-60) ===
  { id: 'blueprint_master', index: 51, name: 'Mistrz szkicu', category: 'rzemiosło', description: 'Przyspiesza budowanie szkiców przy przytrzymaniu [E] / [LPM].', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#46C8FF' },
  { id: 'frugal_carpenter', index: 52, name: 'Oszczędny cieśla', category: 'rzemiosło', description: 'Ukończenie szkicu ma szansę zwrócić 1 sztukę użytego materiału.', unlockHint: 'Buduj szkice', accentHex: '#78B367' },
  { id: 'armored_foundations', index: 53, name: 'Pancerne fundamenty', category: 'rzemiosło', description: 'Ukończone budowle otrzymują premię odporności na ataki mobów.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#9C8E7A' },
  { id: 'quick_demolish', index: 54, name: 'Szybki rozbiór', category: 'rzemiosło', description: 'Wyburzanie szkiców zwraca materiały i pozwala szybko poprawiać projekt.', unlockHint: 'Wyburzaj [B]', accentHex: '#E0A446' },
  { id: 'base_harmony', index: 55, name: 'Harmonia bazy', category: 'rzemiosło', description: 'Przebywanie w zasięgu ukończonych murów zwiększa regenerację HP.', unlockHint: 'Stój w swojej bazie', accentHex: '#CBE8C2' },
  { id: 'effortless_sketch', index: 56, name: 'Szkic bez wysiłku', category: 'rzemiosło', description: 'Budowanie szkicu nie zużywa energii (staminy) gracza.', unlockHint: 'Zawsze aktywne', accentHex: '#63D2FF' },
  { id: 'hammer_blessing', index: 57, name: 'Błogosławieństwo młota', category: 'rzemiosło', description: 'Każde ukończenie szkicu leczy +4 HP i przyznaje +15 PD.', unlockHint: 'Ukończ szkic [E]', accentHex: '#F7DC88' },
  { id: 'storm_shelter', index: 58, name: 'Ochrona przed burzą', category: 'przetrwanie', description: 'Dachy i ściany całkowicie chronią przed przemoknięciem podczas sztormu.', unlockHint: 'Stań pod dachem', accentHex: '#5AB7DC' },
  { id: 'base_lantern', index: 59, name: 'Latarnia bazy', category: 'rzemiosło', description: 'Ogniska i pochodnie wokół bazy odstraszają nocne szkielety.', unlockHint: 'Rozświetl obóz', accentHex: '#FF9F43' },
  { id: 'night_fortification', index: 60, name: 'Fortyfikacja nocy', category: 'rzemiosło', description: 'Budowle ukończone w nocy otrzymują premię +12% do HP.', unlockHint: 'Buduj po zmroku', accentHex: '#8B7CE8' },

  // === POGODA I BIOMY (61-70) ===
  { id: 'rain_gather', index: 61, name: 'Zbiór w deszczu', category: 'zbiór', description: 'Podczas deszczu i burzy wydobywasz więcej drewna oraz rud.', unlockHint: 'Zbieraj w deszczu', accentHex: '#5AB7DC' },
  { id: 'storm_surge', index: 62, name: 'Burzowy impuls', category: 'eksploracja', description: 'Sztorm przyspiesza prędkość biegu i odnowę energii o +12%.', unlockHint: 'Aktywne w burzy', accentHex: '#7FD0F5' },
  { id: 'fire_blood', index: 63, name: 'Ognista krew', category: 'przetrwanie', description: 'Zmniejsza obrażenia od ognia, ognisk i ognistych szkieletów.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#FF7033' },
  { id: 'frost_patience', index: 64, name: 'Lodowa cierpliwość', category: 'przetrwanie', description: 'Spowalnia narastanie wychłodzenia w biomach górskich.', unlockHint: 'W Górach Mrozu', accentHex: '#70F8FF' },
  { id: 'fog_tracker', index: 65, name: 'Mglisty trop', category: 'eksploracja', description: 'Wyraźniejsze podpowiedzi celowania i śledzenia zwierzyny.', unlockHint: 'Poluj w lesie', accentHex: '#B8AE9E' },
  { id: 'swamp_boot', index: 66, name: 'Błotna stopa', category: 'eksploracja', description: 'Szybsze poruszanie się w trudnym terenie i na mokradłach.', unlockHint: 'Na bagnach', accentHex: '#78A85A' },
  { id: 'desert_walker', index: 67, name: 'Pustynny wędrowiec', category: 'przetrwanie', description: 'Zmniejsza zużycie wody podczas wędrówek po pustyni.', unlockHint: 'Na pustyni', accentHex: '#E8C15A' },
  { id: 'peak_energy', index: 68, name: 'Szczytowa energia', category: 'przetrwanie', description: 'Na wysokich szczytach regenerujesz staminę szybciej.', unlockHint: 'Wejdź wysoko', accentHex: '#9FD8FF' },
  { id: 'season_balance', index: 69, name: 'Równowaga pór', category: 'przetrwanie', description: 'Łagodniejsze zmiany temperatury między dniem i nocą.', unlockHint: 'Zawsze aktywne', accentHex: '#9BD15E' },
  { id: 'sun_boost', index: 70, name: 'Słoneczny zastrzyk', category: 'przetrwanie', description: 'W pełnym słońcu szybciej goisz drobne rany i regenerujesz HP.', unlockHint: 'W słoneczny dzień', accentHex: '#FFD452' },

  // === WALKA I BOSSOWIE (71-80) ===
  { id: 'giant_slayer', index: 71, name: 'Pogromca olbrzymów', category: 'walka', description: 'Zadaje dodatkowe obrażenia Olbrzymim Królom Szkieletów i statkom piratów.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#C478FF' },
  { id: 'shield_breaker', index: 72, name: 'Przełamanie tarczy', category: 'walka', description: 'Ciosy w opancerzone szkielety przebijają pancerz skuteczniej.', unlockHint: 'Walcz wręcz', accentHex: '#D96452' },
  { id: 'wolf_counter', index: 73, name: 'Kontratak wilka', category: 'walka', description: 'Wyższe obrażenia przeciwko wilkom i skorpionom pustynnym.', unlockHint: 'Po 1. nocy', accentHex: '#E07A5F' },
  { id: 'blood_mill', index: 74, name: 'Krwawy młyn', category: 'walka', description: 'Seria trafień zwiększa tempo zamachów mieczem.', unlockHint: 'Trafiaj pod rząd', accentHex: '#D94A64' },
  { id: 'aftermath_calm', index: 75, name: 'Cisza po walce', category: 'walka', description: 'Pokonanie szkieleta odnawia +18 energii (staminy).', unlockHint: 'Pokonuj szkielety', accentHex: '#89D99D' },
  { id: 'last_bullet', index: 76, name: 'Ostatnia kula', category: 'walka', description: 'Ostatnia kula w ładownicy zadaje +40% obrażeń z pistoletu.', unlockHint: 'Strzelaj z pistoletu', accentHex: '#F28C48' },
  { id: 'head_hunter', index: 77, name: 'Głowa do góry', category: 'walka', description: 'Trafienia krytyczne z łuku i pistoletu dają premię PD.', unlockHint: 'Celuj precyzyjnie', accentHex: '#FFA94D' },
  { id: 'sea_ram', index: 78, name: 'Taran morski', category: 'żegluga', description: 'Zderzenie statku z galeonem piratów zadaje uszkodzenia kadłubowi wroga.', unlockHint: 'Wojna morska', accentHex: '#4C91C9' },
  { id: 'saber_flash', index: 79, name: 'Błysk szabli', category: 'walka', description: 'Większy zasięg i płynność szybkich ciosów mieczem.', unlockHint: 'Używaj miecza', accentHex: '#F2B179' },
  { id: 'victory_roar', index: 80, name: 'Ryk zwycięstwa', category: 'walka', description: 'Pokonanie Olbrzymiego Króla przywraca +35 HP i pełną staminę.', unlockHint: 'Pokonaj bossa', accentHex: '#FFD452' },

  // === EKONOMIA, KUŹNIA I UPRAWY (81-90) ===
  { id: 'golden_pick', index: 81, name: 'Złoty kilof', category: 'zbiór', description: 'Szansa na natychmiastowe wydobycie podwójnej rudy żelaza lub złota.', unlockHint: 'Kop kilofem', accentHex: '#F5C74D' },
  { id: 'swift_sow', index: 82, name: 'Siew w pośpiechu', category: 'zbiór', description: 'Szybsze zakładanie i zbieranie pól uprawnych.', unlockHint: 'Uprawiaj ziemię', accentHex: '#9BD15E' },
  { id: 'sweet_nectar', index: 83, name: 'Słodki nektar', category: 'przetrwanie', description: 'Owoce i napary mocniej gaszą pragnienie i głód.', unlockHint: 'Zbieraj jagody', accentHex: '#E0A446' },
  { id: 'master_fuel', index: 84, name: 'Paliwo mistrzów', category: 'rzemiosło', description: 'Piec i ogniska działają wydajniej przy mniejszym zużyciu węgla.', unlockHint: 'Przetapiaj rudy', accentHex: '#FF8A38' },
  { id: 'lucky_smelt', index: 85, name: 'Szczęśliwy wytop', category: 'rzemiosło', description: 'Szansa na uzyskanie dodatkowej sztabki podczas rzemiosła.', unlockHint: 'Wytwarzaj w piecu', accentHex: '#E8A84B' },
  { id: 'frugal_forge', index: 86, name: 'Oszczędna kuźnia', category: 'rzemiosło', description: 'Dodatkowe PD za każde wytworzenie broni i narzędzi na kowadle.', unlockHint: 'Kuj przedmioty', accentHex: '#C4A57B' },
  { id: 'fortune_smith', index: 87, name: 'Kowal fortuny', category: 'rzemiosło', description: 'Ulepszanie i budowanie daje wyższe premie doświadczenia.', unlockHint: 'Rozwijaj bazę', accentHex: '#F7DC88' },
  { id: 'harvest_wagon', index: 88, name: 'Wóz z plonami', category: 'zbiór', description: 'Większy plon zbóż z każdej dojrzałej grządki.', unlockHint: 'Zbieraj zboże', accentHex: '#A7D665' },
  { id: 'blessed_seed', index: 89, name: 'Błogosławione ziarno', category: 'zbiór', description: 'Zbiory zwracają dodatkowe nasiona do dalszego siewu.', unlockHint: 'Siej regularnie', accentHex: '#7BC96F' },
  { id: 'sea_trade', index: 90, name: 'Handel morski', category: 'żegluga', description: 'Większa ilość monet za zatopienie każdego okrętu piratów.', unlockHint: 'Poluj na statki', accentHex: '#F5C74D' },

  // === ŻEGLUGA, NURKOWANIE I NOC (91-100) ===
  { id: 'iron_keel', index: 91, name: 'Twardy kil', category: 'żegluga', description: 'Statek otrzymuje mniejsze obrażenia od kul armatnich piratów.', unlockHint: 'Płyń galeonem', accentHex: '#4C91C9' },
  { id: 'crows_nest', index: 92, name: 'Skok z masztu', category: 'eksploracja', description: 'Bezpieczniejsze lądowanie przy użyciu paralotni z dużej wysokości.', unlockHint: 'Używaj paralotni', accentHex: '#8ED8F8' },
  { id: 'corsair_banner', index: 93, name: 'Korsarska bandera', category: 'żegluga', description: 'Armaty na Twoim pokładzie ładują się sprawniej w ferworze bitwy.', unlockHint: 'Stawiaj armaty', accentHex: '#D96452' },
  { id: 'wave_whisper', index: 94, name: 'Szept fal', category: 'żegluga', description: 'Płynniejszy kurs i większa prędkość przy bocznym wietrze.', unlockHint: 'Żegluj między wyspami', accentHex: '#5AB7DC' },
  { id: 'deep_chest', index: 95, name: 'Skrzynia głębin', category: 'eksploracja', description: 'Zwiększa szansę na kryształ głębin podczas nurkowania.', unlockHint: 'Nurkuj głęboko', accentHex: '#73E0F5' },
  { id: 'weather_vane', index: 96, name: 'Wiatrowskaz', category: 'eksploracja', description: 'Dokładniejsza orientacja w pogodzie i nadciągających szkwałach.', unlockHint: 'Obserwuj wiatr', accentHex: '#B8AE9E' },
  { id: 'night_compass', index: 97, name: 'Nocny kompas', category: 'eksploracja', description: 'W nocy poruszasz się szybciej dzięki księżycowej ścieżce.', unlockHint: 'Skaluje się z drzewkiem', accentHex: '#9BA8F5' },
  { id: 'ruins_awakening', index: 98, name: 'Przebudzenie ruin', category: 'eksploracja', description: 'Walka w biomach ruin i kryształów przynosi dodatkowe PD.', unlockHint: 'Odwiedź ruiny', accentHex: '#B688E8' },
  { id: 'ocean_spirit', index: 99, name: 'Duch oceanu', category: 'żegluga', description: 'Pływanie wpław wolniej zużywa energię i tlen.', unlockHint: 'Pływaj w morzu', accentHex: '#5AC4D8' },
  { id: 'survival_master', index: 100, name: 'Mistrz przetrwania', category: 'przetrwanie', description: 'Harmonia wszystkich 100 mechanik zapewnia trwałą premię +10% do zdobywanego PD.', unlockHint: 'Odblokowane na start', accentHex: '#F7DC88' },
];

export const MECHANICS_ALL_100: MechanicDef[] = [...MECHANICS_50, ...MECHANICS_NEW_50];

export interface LiveMechanicsState {
  frenzyStacks: number;
  frenzyTimer: number;
  harvestCombo: number;
  harvestComboTimer: number;
  secondWindCooldown: number;
  parryRiposteReady: boolean;
  adrenalineTimer: number;
  luckyFindTimer: number;
  starlightTimer: number;
  updraftTimer: number;
  diveLootTimer: number;
  dewDoneDay: number;
  blueprintsBuilt: number;
  activeBlueprintProgress: number;
}

export function createInitialMechanicsState(): LiveMechanicsState {
  return {
    frenzyStacks: 0,
    frenzyTimer: 0,
    harvestCombo: 0,
    harvestComboTimer: 0,
    secondWindCooldown: 0,
    parryRiposteReady: false,
    adrenalineTimer: 0,
    luckyFindTimer: 48,
    starlightTimer: 55,
    updraftTimer: 7,
    diveLootTimer: 22,
    dewDoneDay: 0,
    blueprintsBuilt: 0,
    activeBlueprintProgress: 0,
  };
}
