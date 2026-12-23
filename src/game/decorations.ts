import * as THREE from 'three';

export type DecorCategory =
  | 'furniture'
  | 'garden'
  | 'lighting'
  | 'cozy'
  | 'tavern'
  | 'nautical'
  | 'art'
  | 'oriental';

export type DecorTemplate =
  | 'chair'
  | 'table'
  | 'bookshelf'
  | 'cabinet'
  | 'sofa'
  | 'vase'
  | 'flowerpot'
  | 'topiary'
  | 'fountain'
  | 'gnome'
  | 'lamp_stand'
  | 'lantern_post'
  | 'candle_cluster'
  | 'fairy_string'
  | 'rug'
  | 'cushion'
  | 'banner'
  | 'fireplace_deco'
  | 'barrel'
  | 'platter'
  | 'tea_set'
  | 'crate'
  | 'anchor'
  | 'wheel'
  | 'buoy'
  | 'statue'
  | 'telescope'
  | 'clock'
  | 'painting'
  | 'globe'
  | 'torii_mini'
  | 'stone_lantern'
  | 'crystal'
  | 'mushroom_glow'
  | 'zen_tray'
  | 'lute_stand'
  | 'signpost'
  | 'birdcage'
  | 'well_mini'
  | 'firewood_rack'
  | 'hay_bale'
  | 'umbrella'
  | 'aquarium'
  | 'trophy'
  | 'hourglass'
  | 'mirror'
  | 'mannequin'
  | 'bell_stand'
  | 'wind_chime';

export interface DecorDef {
  id: string;
  index: number;
  name: string;
  category: DecorCategory;
  description: string;
  template: DecorTemplate;
  primaryColor: string;
  accentColor: string;
  scale: number;
  costMat: 'wood' | 'stone';
  costCount: number;
  glow?: boolean;
  flat?: boolean;
}

export interface PlacedDecorData {
  id: string;
  decorId: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export const DECOR_CATEGORY_LABELS: Record<DecorCategory, string> = {
  furniture: 'Meble',
  garden: 'Ogród',
  lighting: 'Światło',
  cozy: 'Przytulne',
  tavern: 'Karczma',
  nautical: 'Morskie',
  art: 'Sztuka',
  oriental: 'Orient & Magia',
};

type RawDecor = [
  id: string,
  name: string,
  category: DecorCategory,
  template: DecorTemplate,
  primaryColor: string,
  accentColor: string,
  scale: number,
  costMat: 'wood' | 'stone',
  costCount: number,
  description: string,
  glow?: boolean,
  flat?: boolean,
];

const RAW_DECOR_150: RawDecor[] = [
  // ==================== 1. MEBLE (22) ====================
  ['dec_chair_oak', 'Krzesło dębowe', 'furniture', 'chair', '#7a5230', '#4f331c', 1.0, 'wood', 1, 'Klasyczne krzesło do jadalni.'],
  ['dec_chair_birch', 'Krzesło brzozowe', 'furniture', 'chair', '#d8c39a', '#8c6d46', 0.96, 'wood', 1, 'Jasne, lekkie krzesło do kuchni.'],
  ['dec_chair_royal', 'Tron mahoniowy', 'furniture', 'chair', '#5c2320', '#e0a446', 1.25, 'wood', 2, 'Majestatyczne krzesło ze złotym obszyciem.'],
  ['dec_stool_round', 'Taboret wiejski', 'furniture', 'chair', '#8a623b', '#5b3c22', 0.72, 'wood', 1, 'Niski stołek przy kominku.'],
  ['dec_armchair_green', 'Fotel mchowy', 'furniture', 'sofa', '#355c42', '#6b4729', 0.78, 'wood', 2, 'Miękki fotel do czytania.'],
  ['dec_sofa_burgundy', 'Kanapa bordowa', 'furniture', 'sofa', '#6e2631', '#cfa04c', 1.05, 'wood', 2, 'Wygodna kanapa z poduchami.'],
  ['dec_sofa_blue', 'Sofa morska', 'furniture', 'sofa', '#2c546e', '#d6c8ad', 1.08, 'wood', 2, 'Szeroka sofa w barwie oceanu.'],
  ['dec_bench_park', 'Ławka parkowa', 'furniture', 'sofa', '#6b4a2c', '#2e3338', 0.95, 'wood', 1, 'Ławka do ogrodu lub na taras.'],
  ['dec_table_round', 'Stolik kawowy', 'furniture', 'table', '#875b35', '#52341c', 0.78, 'wood', 1, 'Niski stolik na herbatę i ciasto.'],
  ['dec_table_dining', 'Stół biesiadny', 'furniture', 'table', '#6d4727', '#3f2814', 1.25, 'wood', 2, 'Solidny stół dla całej drużyny.'],
  ['dec_table_marble', 'Stół marmurowy', 'furniture', 'table', '#e6e2da', '#c8a656', 1.08, 'stone', 2, 'Chłodny blat ze złotą nogą.'],
  ['dec_table_study', 'Biurko skryby', 'furniture', 'table', '#5b3b22', '#c89b3c', 1.02, 'wood', 2, 'Biurko do pisania map i listów.'],
  ['dec_bookshelf_oak', 'Regał na księgi', 'furniture', 'bookshelf', '#6a4526', '#9e3b33', 1.0, 'wood', 2, 'Wysoka biblioteczka pełna tomów.'],
  ['dec_bookshelf_sage', 'Regał alchemika', 'furniture', 'bookshelf', '#3d4f3f', '#72c9a6', 0.98, 'wood', 2, 'Półki na zwoje i notatki.'],
  ['dec_bookshelf_mini', 'Półka kieszonkowa', 'furniture', 'bookshelf', '#8c6239', '#3f688a', 0.72, 'wood', 1, 'Mały regał obok łóżka.'],
  ['dec_cabinet_linen', 'Komoda lniana', 'furniture', 'cabinet', '#8f6b47', '#d8b464', 0.95, 'wood', 2, 'Komoda na pościel i ubrania.'],
  ['dec_cabinet_dark', 'Szafa hebanowa', 'furniture', 'cabinet', '#332924', '#c99738', 1.2, 'wood', 2, 'Ciemna szafa z mosiężnymi uchwytami.'],
  ['dec_cabinet_kitchen', 'Kredens kuchenny', 'furniture', 'cabinet', '#b89468', '#e6dfc8', 1.05, 'wood', 2, 'Kredens na talerze i słoiki.'],
  ['dec_mirror_gold', 'Lustro złocone', 'furniture', 'mirror', '#e2b548', '#b8e0f0', 1.0, 'wood', 1, 'Eleganckie lustro w złotej ramie.'],
  ['dec_mirror_rustic', 'Lustro drewniane', 'furniture', 'mirror', '#6e4c2e', '#a9ccd8', 0.92, 'wood', 1, 'Proste lustro do chaty rybaka.'],
  ['dec_mannequin_tailor', 'Manekin krawca', 'furniture', 'mannequin', '#d9c5a0', '#703a3a', 1.0, 'wood', 1, 'Stojak na kapelusze i płaszcze.'],
  ['dec_fireplace_cosy', 'Kominek ozdobny', 'furniture', 'fireplace_deco', '#78726c', '#ff9233', 1.05, 'stone', 2, 'Dekoracyjny kominek z ciepłym żarem.', true],

  // ==================== 2. OGRÓD (22) ====================
  ['dec_pot_daisy', 'Donica ze stokrotkami', 'garden', 'flowerpot', '#b85c38', '#f5f2e6', 0.9, 'stone', 1, 'Radosna terakotowa doniczka.'],
  ['dec_pot_rose', 'Donica z różami', 'garden', 'flowerpot', '#9c4c34', '#d9384e', 0.95, 'stone', 1, 'Czerwone róże na parapet lub ganek.'],
  ['dec_pot_tulip', 'Donica z tulipanami', 'garden', 'flowerpot', '#a36842', '#f2a43b', 0.92, 'stone', 1, 'Wiosenne tulipany w donicy.'],
  ['dec_pot_lavender', 'Donica lawendowa', 'garden', 'flowerpot', '#8a7a6a', '#8c69d6', 0.92, 'stone', 1, 'Pachnąca lawenda przed wejściem.'],
  ['dec_pot_sunflower', 'Słonecznik w wazonie', 'garden', 'flowerpot', '#6b4729', '#f5c731', 1.18, 'wood', 1, 'Wysoki słonecznik na szczęście.'],
  ['dec_pot_bluebell', 'Dzwonki leśne', 'garden', 'flowerpot', '#7a6857', '#4a98e0', 0.88, 'stone', 1, 'Delikatne niebieskie kwiatki.'],
  ['dec_topiary_round', 'Krzew kulisty', 'garden', 'topiary', '#3a7a3f', '#6d4b32', 1.0, 'wood', 1, 'Przycięty krzak w drewnianej skrzyni.'],
  ['dec_topiary_spiral', 'Krzew ozdobny wysoki', 'garden', 'topiary', '#2e6935', '#877867', 1.25, 'stone', 1, 'Elegancki krzew przed willą.'],
  ['dec_topiary_berry', 'Krzew z jagodami', 'garden', 'topiary', '#366e38', '#c93855', 1.05, 'wood', 1, 'Dekoracyjny krzak z czerwonymi kulkami.'],
  ['dec_topiary_gold', 'Złoty cis ogrodowy', 'garden', 'topiary', '#8a822b', '#6b4729', 1.08, 'wood', 1, 'Słoneczne liście na taras.'],
  ['dec_fountain_stone', 'Fontanna kamienna', 'garden', 'fountain', '#8f8b84', '#58b8e6', 1.0, 'stone', 2, 'Szumiąca fontanna pośrodku podwórka.'],
  ['dec_fountain_marble', 'Fontanna marmurowa', 'garden', 'fountain', '#e6e3dc', '#74d6ff', 1.18, 'stone', 2, 'Luksusowa fontanna jak z ogrodu.'],
  ['dec_fountain_birdbath', 'Poidełko dla ptaków', 'garden', 'fountain', '#9e978e', '#78c9e0', 0.72, 'stone', 1, 'Małe poidełko przy ścieżce.'],
  ['dec_gnome_red', 'Krasnal ogrodowy (czerw.)', 'garden', 'gnome', '#c93636', '#f2e8d8', 0.9, 'stone', 1, 'Uroczy krasnal pilnujący marchewek.'],
  ['dec_gnome_blue', 'Krasnal ogrodowy (nieb.)', 'garden', 'gnome', '#3666c9', '#f2e8d8', 0.9, 'stone', 1, 'Rybak z brodą wśród kwiatów.'],
  ['dec_gnome_green', 'Krasnal leśny', 'garden', 'gnome', '#3a8c4e', '#e0a446', 0.9, 'stone', 1, 'Cichy opiekun paproci i mchu.'],
  ['dec_well_mini', 'Studnia życzeń', 'garden', 'well_mini', '#7e7870', '#875b35', 1.05, 'stone', 2, 'Ozdobna studzienka z daszkiem.'],
  ['dec_hay_bale', 'Snopek siana', 'garden', 'hay_bale', '#d4ad55', '#8a5d2e', 1.0, 'wood', 1, 'Rustykalny snopek do stodoły.'],
  ['dec_firewood_rack', 'Stojak na polana', 'garden', 'firewood_rack', '#6e4726', '#4a433d', 1.0, 'wood', 1, 'Ułożone drewno opałowe pod ścianę.'],
  ['dec_umbrella_red', 'Parasol ogrodowy', 'garden', 'umbrella', '#d14338', '#f5ede0', 1.05, 'wood', 2, 'Parasol dający cień na tarasie.'],
  ['dec_umbrella_sky', 'Parasol plażowy', 'garden', 'umbrella', '#3b9cd9', '#f7f3e6', 1.02, 'wood', 2, 'Wakacyjny akcent przy pomoście.'],
  ['dec_birdcage_brass', 'Klatka dla ptaszków', 'garden', 'birdcage', '#cfa144', '#58b8c9', 0.95, 'wood', 1, 'Ażurowa klatka na ganku.'],

  // ==================== 3. ŚWIATŁO (18) ====================
  ['dec_lamp_parlor', 'Lampa salonowa', 'lighting', 'lamp_stand', '#e8cfa0', '#5b3c22', 1.0, 'wood', 1, 'Ciepła stojąca lampa z abażurem.', true],
  ['dec_lamp_emerald', 'Lampa szmaragdowa', 'lighting', 'lamp_stand', '#42c982', '#cfa048', 0.96, 'wood', 1, 'Zielone światło gabinetu.', true],
  ['dec_lamp_ruby', 'Lampa rubinowa', 'lighting', 'lamp_stand', '#e05262', '#3d2a21', 0.96, 'wood', 1, 'Nastrojowa czerwona poświata.', true],
  ['dec_lamp_sky', 'Lampa błękitna', 'lighting', 'lamp_stand', '#66c7ff', '#7d7a74', 0.98, 'stone', 1, 'Chłodna elegancka lampa do willi.', true],
  ['dec_post_iron', 'Latarnia uliczna', 'lighting', 'lantern_post', '#303438', '#ffcf6e', 1.08, 'stone', 2, 'Wysoka latarnia przy ścieżce.', true],
  ['dec_post_gold', 'Latarnia dworska', 'lighting', 'lantern_post', '#bfa04b', '#ffe094', 1.15, 'stone', 2, 'Złocona latarnia przed bramą.', true],
  ['dec_post_frost', 'Latarnia lodowa', 'lighting', 'lantern_post', '#55758a', '#9eeaff', 1.08, 'stone', 2, 'Białobłękitny płomień nocy.', true],
  ['dec_post_amber', 'Latarnia portowa', 'lighting', 'lantern_post', '#5e432c', '#ff9b42', 0.96, 'wood', 1, 'Ciepły blask przy kei i pomoście.', true],
  ['dec_candles_3', 'Zestaw 3 świec', 'lighting', 'candle_cluster', '#f5eedc', '#ffab3d', 0.95, 'wood', 1, 'Klasyczne świece na stół.', true],
  ['dec_candles_red', 'Świece karmazynowe', 'lighting', 'candle_cluster', '#b8323e', '#ffba52', 1.0, 'wood', 1, 'Wieczorne świece do kolacji.', true],
  ['dec_candles_blue', 'Świece księżycowe', 'lighting', 'candle_cluster', '#7cb8e8', '#a8ebff', 0.96, 'wood', 1, 'Tajemnicze chłodne płomyki.', true],
  ['dec_candles_tall', 'Kandelabr dworski', 'lighting', 'candle_cluster', '#d4a644', '#ffd36b', 1.25, 'stone', 1, 'Bogaty świecznik do zamku.', true],
  ['dec_fairy_warm', 'Girlanda ciepłych lampek', 'lighting', 'fairy_string', '#ffe082', '#3a2d20', 1.0, 'wood', 1, 'Sznur złotych lampek na taras.', true],
  ['dec_fairy_pink', 'Girlanda różowa', 'lighting', 'fairy_string', '#ff9bc7', '#4a353c', 1.0, 'wood', 1, 'Bajkowe różowe światełka.', true],
  ['dec_fairy_cyan', 'Girlanda lagunowa', 'lighting', 'fairy_string', '#6ef0ff', '#283c42', 1.0, 'wood', 1, 'Światełka jak świetliki nad wodą.', true],
  ['dec_fairy_multi', 'Girlanda festynowa', 'lighting', 'fairy_string', '#ffbe4a', '#e0587a', 1.08, 'wood', 1, 'Wesołe kolorowe żarówki na imprezę.', true],
  ['dec_vase_glow', 'Wazon z lampkami', 'lighting', 'vase', '#b8e0d8', '#ffd966', 0.95, 'stone', 1, 'Szklany dzban ze świetlikami.', true],
  ['dec_globe_lamp', 'Lampa globusowa', 'lighting', 'globe', '#d4a848', '#5ec8f0', 0.95, 'wood', 1, 'Świecący model archipelagu.', true],

  // ==================== 4. PRZYTULNE & TKANINY (18) ====================
  ['dec_rug_red', 'Dywan perski', 'cozy', 'rug', '#8f2930', '#d9b45b', 1.0, 'wood', 1, 'Ciepły dywan pod stół w salonie.', false, true],
  ['dec_rug_blue', 'Dywan morski', 'cozy', 'rug', '#2b5878', '#d4cbb8', 1.0, 'wood', 1, 'Niebieski chodnik w pasy.', false, true],
  ['dec_rug_forest', 'Dywan leśny', 'cozy', 'rug', '#365e40', '#b59457', 0.96, 'wood', 1, 'Miękki dywan w barwie mchu.', false, true],
  ['dec_rug_cream', 'Dywan wełniany', 'cozy', 'rug', '#e8dfd1', '#9c8366', 0.95, 'wood', 1, 'Jasny puszysty dywan przy łóżku.', false, true],
  ['dec_rug_royal', 'Dywan królewski', 'cozy', 'rug', '#4d2b66', '#e6b84c', 1.15, 'wood', 1, 'Fioletowy kobierzec ze złotą ramką.', false, true],
  ['dec_rug_runner', 'Chodnik korytarzowy', 'cozy', 'rug', '#7a3b2e', '#e0a446', 0.8, 'wood', 1, 'Wąski chodnik przy drzwiach.', false, true],
  ['dec_cushion_coral', 'Poducha koralowa', 'cozy', 'cushion', '#d96452', '#f7e1c1', 0.95, 'wood', 1, 'Miękka pufa do siedzenia na ziemi.'],
  ['dec_cushion_mint', 'Pufa miętowa', 'cozy', 'cushion', '#5db89a', '#f0f5ee', 0.95, 'wood', 1, 'Świeża poduszka do altany.'],
  ['dec_cushion_gold', 'Poducha słoneczna', 'cozy', 'cushion', '#e0a446', '#6b4729', 0.98, 'wood', 1, 'Złocista poduszka z guzikiem.'],
  ['dec_cushion_plum', 'Pufa śliwkowa', 'cozy', 'cushion', '#6b3a66', '#d8c28a', 0.98, 'wood', 1, 'Aksamitna pufa do czytania.'],
  ['dec_banner_crimson', 'Sztandar karmazynowy', 'cozy', 'banner', '#a32934', '#e6c15a', 1.0, 'wood', 1, 'Herbowa flaga na ścianę lub plac.'],
  ['dec_banner_azure', 'Sztandar błękitny', 'cozy', 'banner', '#2a5f94', '#e6e8ed', 1.0, 'wood', 1, 'Sztandar żeglarzy archipelagu.'],
  ['dec_banner_emerald', 'Sztandar szmaragdowy', 'cozy', 'banner', '#2e754a', '#e6c15a', 1.0, 'wood', 1, 'Chorągiew strażników lasu.'],
  ['dec_banner_sun', 'Sztandar słońca', 'cozy', 'banner', '#d9952b', '#4d3216', 1.05, 'wood', 1, 'Złoty proporzec zwycięstwa.'],
  ['dec_banner_dark', 'Sztandar kruka', 'cozy', 'banner', '#2d2b30', '#a3a6b0', 1.05, 'wood', 1, 'Mroczna chorągiew na wieżę.'],
  ['dec_wind_chime_wood', 'Dzwonki wietrzne', 'cozy', 'wind_chime', '#b8864c', '#e6d5b8', 0.95, 'wood', 1, 'Bambusowe dzwonki pod daszek.'],
  ['dec_wind_chime_glass', 'Dzwonki szklane', 'cozy', 'wind_chime', '#7cd6f0', '#e8f5ff', 0.95, 'wood', 1, 'Cicho dzwonią przy bryzie morskiej.'],
  ['dec_bell_bronze', 'Dzwon powitalny', 'cozy', 'bell_stand', '#a87d3d', '#5c3c20', 0.95, 'wood', 1, 'Ozdobny dzwonek na werandę.'],

  // ==================== 5. KUCHNIA & KARCZMA (20) ====================
  ['dec_barrel_oak', 'Beczka dębowa', 'tavern', 'barrel', '#7a5230', '#3d3f42', 1.0, 'wood', 1, 'Beczka na cydr lub miód pitny.'],
  ['dec_barrel_wine', 'Beczka z winem', 'tavern', 'barrel', '#5e2f2b', '#877867', 1.02, 'wood', 1, 'Stara beczka z piwniczki.'],
  ['dec_barrel_water', 'Beczka ozdobna', 'tavern', 'barrel', '#6b533b', '#4a85a3', 0.95, 'wood', 1, 'Otwarta beczka na taras.'],
  ['dec_crate_apples', 'Skrzynka na jabłka', 'tavern', 'crate', '#946a40', '#d14338', 0.95, 'wood', 1, 'Drewniana skrzynka ze zbiorami.'],
  ['dec_crate_fish', 'Skrzynka rybaka', 'tavern', 'crate', '#7a6955', '#5898b5', 0.95, 'wood', 1, 'Pachnąca solą skrzynka portowa.'],
  ['dec_crate_tools', 'Skrzynka narzędzi', 'tavern', 'crate', '#6e4e2e', '#6d757d', 0.92, 'wood', 1, 'Ozdobna skrzynia do warsztatu.'],
  ['dec_platter_fruit', 'Misa owoców', 'tavern', 'platter', '#c9a66b', '#d94848', 1.0, 'wood', 1, 'Jabłka, gruszki i winogrona.'],
  ['dec_platter_bread', 'Kosz świeżego chleba', 'tavern', 'platter', '#a37542', '#d99e4e', 0.95, 'wood', 1, 'Ciepłe bochenki prosto z pieca.'],
  ['dec_platter_cheese', 'Deska serów', 'tavern', 'platter', '#8a6239', '#f2cf5b', 0.95, 'wood', 1, 'Złociste sery na biesiadę.'],
  ['dec_platter_cake', 'Tort urodzinowy', 'tavern', 'platter', '#f2e8dc', '#e8688c', 1.02, 'wood', 1, 'Słodki tort na każdą okazję.'],
  ['dec_platter_fish', 'Półmisek rybny', 'tavern', 'platter', '#cbd4d9', '#6e9ab5', 1.0, 'stone', 1, 'Pieczone ryby z ziołami.'],
  ['dec_tea_porcelain', 'Serwis porcelanowy', 'tavern', 'tea_set', '#f2efe9', '#4a7cb5', 1.0, 'stone', 1, 'Biało-niebieski dzbanek z filiżankami.'],
  ['dec_tea_gold', 'Zestaw królewski', 'tavern', 'tea_set', '#e6bd55', '#5c2e2e', 1.02, 'stone', 1, 'Złocony imbryk na specjalnych gości.'],
  ['dec_tea_jade', 'Ceramika herbaciana', 'tavern', 'tea_set', '#6aa382', '#3d3024', 0.96, 'stone', 1, 'Spokojny zestaw do parzenia zielonej herbaty.'],
  ['dec_tea_clay', 'Dzbanek gliniany', 'tavern', 'tea_set', '#a86442', '#e8d8c0', 0.96, 'stone', 1, 'Wiejski dzban na maślankę lub zioła.'],
  ['dec_vase_clay', 'Amfora gliniana', 'tavern', 'vase', '#a86640', '#5e3824', 1.0, 'stone', 1, 'Klasyczna amfora na przyprawy.'],
  ['dec_vase_blue', 'Waza królewska', 'tavern', 'vase', '#e6e8ed', '#2a58a3', 1.12, 'stone', 1, 'Malowana waza do holu.'],
  ['dec_vase_emerald', 'Wazon jadeitowy', 'tavern', 'vase', '#3d8f6d', '#cfa048', 1.05, 'stone', 1, 'Połyskujący wazon na stół.'],
  ['dec_sign_inn', 'Drogowskaz „Karczma”', 'tavern', 'signpost', '#6b4729', '#e0a446', 1.0, 'wood', 1, 'Drewniany znak przed drzwiami.'],
  ['dec_sign_home', 'Tabliczka „Mój Dom”', 'tavern', 'signpost', '#875b35', '#78b367', 0.94, 'wood', 1, 'Przyjazny znak przy ścieżce.'],

  // ==================== 6. MARYNISTYCZNE (16) ====================
  ['dec_anchor_iron', 'Kotwica żelazna', 'nautical', 'anchor', '#3a4047', '#7a6345', 1.0, 'stone', 2, 'Ciężka kotwica przed domem rybaka.'],
  ['dec_anchor_gold', 'Kotwica kapitańska', 'nautical', 'anchor', '#d4a644', '#5c3c20', 1.08, 'stone', 2, 'Pamiątkowa kotwica z galeonu.'],
  ['dec_anchor_rust', 'Stara kotwica', 'nautical', 'anchor', '#6e4e3d', '#3e4245', 0.92, 'stone', 1, 'Wydobyta z dna morskiego.'],
  ['dec_wheel_oak', 'Ster okrętowy', 'nautical', 'wheel', '#7a4e2a', '#d4a644', 1.0, 'wood', 1, 'Ozdobne koło sterowe na taras.'],
  ['dec_wheel_dark', 'Ster piracki', 'nautical', 'wheel', '#382a20', '#9ea3ab', 1.08, 'wood', 1, 'Ciemny ster z żelaznym okuciem.'],
  ['dec_wheel_white', 'Ster jachtowy', 'nautical', 'wheel', '#e8e4da', '#3675a8', 0.95, 'wood', 1, 'Świeży marynarski styl.'],
  ['dec_buoy_red', 'Koło ratunkowe', 'nautical', 'buoy', '#d94538', '#f5f2eb', 0.98, 'wood', 1, 'Biało-czerwone koło na pomost.'],
  ['dec_buoy_blue', 'Koło portowe', 'nautical', 'buoy', '#2e72ad', '#f5f2eb', 0.98, 'wood', 1, 'Niebiesko-białe koło ozdobne.'],
  ['dec_telescope_brass', 'Luneta mosiężna', 'nautical', 'telescope', '#cf9f3e', '#593b22', 1.0, 'wood', 2, 'Luneta na trójnogu do podziwiania fal.'],
  ['dec_telescope_silver', 'Luneta astronoma', 'nautical', 'telescope', '#b5bec9', '#2b323b', 1.12, 'stone', 2, 'Do wypatrywania gwiazd i smoków.'],
  ['dec_aquarium_reef', 'Akwarium rafowe', 'nautical', 'aquarium', '#48b8d6', '#e87d4a', 1.02, 'stone', 2, 'Szklane akwarium z rybkami.', true],
  ['dec_aquarium_deep', 'Akwarium głębinowe', 'nautical', 'aquarium', '#1f648f', '#6ef5ff', 1.05, 'stone', 2, 'Tajemnicze świecące meduzy.', true],
  ['dec_globe_pirate', 'Globus odkrywcy', 'nautical', 'globe', '#7a5230', '#4898b5', 1.0, 'wood', 1, 'Stary globus z wyspami świata.'],
  ['dec_hourglass_sea', 'Klepsydra żeglarza', 'nautical', 'hourglass', '#8a6239', '#e6c88a', 0.96, 'wood', 1, 'Odmierza minuty wachty na morzu.'],
  ['dec_sign_port', 'Drogowskaz „Port”', 'nautical', 'signpost', '#5c4b3c', '#58a8d6', 0.96, 'wood', 1, 'Wskazuje drogę do przystani.'],
  ['dec_bell_ship', 'Dzwon pokładowy', 'nautical', 'bell_stand', '#d9b24c', '#3d3024', 0.92, 'wood', 1, 'Mosiężny dzwon okrętowy.'],

  // ==================== 7. SZTUKA & PAMIĄTKI (18) ====================
  ['dec_statue_knight', 'Posąg rycerza', 'art', 'statue', '#8d9299', '#cfa144', 1.12, 'stone', 2, 'Kamienny strażnik przy wejściu.'],
  ['dec_statue_angel', 'Rzeźba skrzydlata', 'art', 'statue', '#e6e3dc', '#c9a656', 1.18, 'stone', 2, 'Jasny posąg do ogrodu.'],
  ['dec_statue_golem', 'Totem kamienny', 'art', 'statue', '#615d57', '#66d1b0', 1.05, 'stone', 2, 'Pradawna rzeźba z runą.'],
  ['dec_statue_bronze', 'Popiersie z brązu', 'art', 'statue', '#9c6e3d', '#4f3a26', 0.92, 'stone', 1, 'Ozdoba na komodę lub półkę.'],
  ['dec_painting_sea', 'Obraz „Ocean”', 'art', 'painting', '#2d7aa8', '#6b4729', 1.0, 'wood', 1, 'Sztaluga z pejzażem morskim.'],
  ['dec_painting_sunset', 'Obraz „Zachód”', 'art', 'painting', '#e8784a', '#cfa048', 1.0, 'wood', 1, 'Ciepły pejzaż wysp o zmierzchu.'],
  ['dec_painting_forest', 'Obraz „Bór”', 'art', 'painting', '#366e3d', '#5c3c20', 0.98, 'wood', 1, 'Spokojny malunek zielonego lasu.'],
  ['dec_painting_night', 'Obraz „Księżyc”', 'art', 'painting', '#28365e', '#d9d3be', 1.0, 'wood', 1, 'Rozgwieżdżone niebo nad klifem.'],
  ['dec_clock_grand', 'Zegar stojący', 'art', 'clock', '#5e3c20', '#e6c15a', 1.18, 'wood', 2, 'Wysoki zegar z wahadłem.'],
  ['dec_clock_modern', 'Zegar błękitny', 'art', 'clock', '#34495e', '#f2e8d5', 1.0, 'wood', 1, 'Nowoczesny zegar do sypialni.'],
  ['dec_trophy_gold', 'Puchar mistrza', 'art', 'trophy', '#e8bf4c', '#5e3c20', 0.98, 'stone', 1, 'Złote trofeum na honorowe miejsce.'],
  ['dec_trophy_silver', 'Puchar srebrny', 'art', 'trophy', '#c4ccd6', '#3d4045', 0.95, 'stone', 1, 'Pamiątka wielkich wypraw.'],
  ['dec_trophy_kraken', 'Trofeum głębin', 'art', 'trophy', '#3ec9b8', '#2a4d5c', 1.05, 'stone', 1, 'Błyszcząca rzeźba morskiej chwały.', true],
  ['dec_lute_oak', 'Lutnia barda', 'art', 'lute_stand', '#b07b42', '#4a3019', 1.0, 'wood', 1, 'Stojak z instrumentem do gawęd.'],
  ['dec_lute_royal', 'Lutnia złota', 'art', 'lute_stand', '#d9a841', '#6e262e', 1.02, 'wood', 1, 'Dworski instrument strunowy.'],
  ['dec_hourglass_gold', 'Klepsydra czasu', 'art', 'hourglass', '#d4a644', '#8ce0ff', 1.04, 'stone', 1, 'Kryształowy piasek połyskuje lekko.', true],
  ['dec_vase_obsidian', 'Waza obsydianowa', 'art', 'vase', '#26242b', '#b56eff', 1.08, 'stone', 1, 'Czarna waza z fioletowym blaskiem.', true],
  ['dec_globe_gold', 'Sfera armilarna', 'art', 'globe', '#e0b34c', '#2e2b33', 1.06, 'stone', 1, 'Złote pierścienie astronomiczne.'],

  // ==================== 8. ORIENT & MAGIA (16) ====================
  ['dec_torii_red', 'Mini brama Torii', 'oriental', 'torii_mini', '#c43129', '#242120', 1.05, 'wood', 2, 'Czerwona japońska bramka ozdobna.'],
  ['dec_torii_gold', 'Złota Torii', 'oriental', 'torii_mini', '#d49d38', '#4d2b24', 1.08, 'wood', 2, 'Świątynna dekoracja do ogrodu.'],
  ['dec_toro_moss', 'Lampion kamienny Toro', 'oriental', 'stone_lantern', '#7d7a74', '#ffcf6e', 1.0, 'stone', 1, 'Klasyczna japońska latarnia ogrodowa.', true],
  ['dec_toro_jade', 'Lampion jadeitowy', 'oriental', 'stone_lantern', '#4a8569', '#8cffcb', 1.02, 'stone', 1, 'Mistyczna zielonkawa poświata.', true],
  ['dec_zen_sand', 'Ogródek zen', 'oriental', 'zen_tray', '#e3d9c6', '#696660', 1.0, 'stone', 1, 'Taca z piaskiem i gładkimi kamieniami.'],
  ['dec_zen_black', 'Taca medytacyjna', 'oriental', 'zen_tray', '#c9c4b8', '#2a282c', 0.96, 'stone', 1, 'Czarny bazalt na jasnym żwirku.'],
  ['dec_crystal_cyan', 'Kryształ błękitny', 'oriental', 'crystal', '#4ad4ff', '#1e5875', 1.05, 'stone', 1, 'Świecący kryształ z jaskini.', true],
  ['dec_crystal_amethyst', 'Kryształ ametystowy', 'oriental', 'crystal', '#b26bff', '#4a2075', 1.1, 'stone', 1, 'Fioletowa energia dla czarodzieja.', true],
  ['dec_crystal_rose', 'Kryształ różany', 'oriental', 'crystal', '#ff78a8', '#7d2649', 0.98, 'stone', 1, 'Delikatny różowy blask w sypialni.', true],
  ['dec_crystal_amber', 'Kryształ bursztynowy', 'oriental', 'crystal', '#ffad3b', '#75410e', 1.02, 'stone', 1, 'Złocisty kryształ ciepła.', true],
  ['dec_shroom_cyan', 'Grzybek świecący (nieb.)', 'oriental', 'mushroom_glow', '#5ce6ff', '#e8e0cf', 0.95, 'wood', 1, 'Bajkowy grzybek nocny.', true],
  ['dec_shroom_pink', 'Grzybek świecący (róż.)', 'oriental', 'mushroom_glow', '#ff80b5', '#f2e8dc', 0.95, 'wood', 1, 'Uroczy świetlisty grzybek do ogrodu.', true],
  ['dec_shroom_lime', 'Grzybek świecący (ziel.)', 'oriental', 'mushroom_glow', '#85ff70', '#dce6d5', 0.98, 'wood', 1, 'Leśny blask po zmroku.', true],
  ['dec_shroom_gold', 'Grzybek złoty', 'oriental', 'mushroom_glow', '#ffd84d', '#f5ebd6', 1.02, 'wood', 1, 'Rzadka świecąca ozdoba tarasu.', true],
  ['dec_chime_spirit', 'Dzwonki duchów', 'oriental', 'wind_chime', '#9ae8ff', '#cf4848', 1.0, 'wood', 1, 'Wietrzna ozdoba z czerwoną wstęgą.', true],
  ['dec_bell_temple', 'Dzwon świątynny', 'oriental', 'bell_stand', '#5c524a', '#d9a646', 1.12, 'stone', 2, 'Spokojny dzwon na wzgórze lub ogród.'],
];

export const DECOR_CATALOG_150: DecorDef[] = RAW_DECOR_150.map((r, i) => ({
  id: r[0],
  index: i + 1,
  name: r[1],
  category: r[2],
  template: r[3],
  primaryColor: r[4],
  accentColor: r[5],
  scale: r[6],
  costMat: r[7],
  costCount: r[8],
  description: r[9],
  glow: r[10],
  flat: r[11],
}));

const DECOR_MAP = new Map<string, DecorDef>(DECOR_CATALOG_150.map((d) => [d.id, d]));

export function getDecorDef(id: string): DecorDef | undefined {
  return DECOR_MAP.get(id);
}

export function createDecorMesh(def: DecorDef, ghost = false, ghostValid = true): THREE.Group {
  const root = new THREE.Group();
  const makeMat = (hex: string, roughness = 0.72, metalness = 0.08, emissive = false) => {
    if (ghost) {
      return new THREE.MeshStandardMaterial({
        color: ghostValid ? '#4ea8de' : '#e05a47',
        emissive: ghostValid ? '#1e6091' : '#8f2419',
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
    }
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness,
      emissive: emissive ? hex : '#000000',
      emissiveIntensity: emissive ? 0.95 : 0,
    });
  };

  const pMat = makeMat(def.primaryColor, 0.72, 0.08);
  const aMat = makeMat(def.accentColor, 0.55, 0.22, Boolean(def.glow));
  const darkMat = makeMat('#3b322a', 0.8, 0.1);
  const stoneMat = makeMat('#8b867e', 0.88, 0.04);

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    if (!ghost) {
      m.castShadow = !def.flat;
      m.receiveShadow = true;
    }
    root.add(m);
    return m;
  };

  switch (def.template) {
    case 'chair': {
      add(new THREE.BoxGeometry(0.56, 0.08, 0.54), pMat, 0, 0.48, 0);
      add(new THREE.BoxGeometry(0.56, 0.58, 0.07), pMat, 0, 0.8, -0.24);
      add(new THREE.BoxGeometry(0.46, 0.04, 0.44), aMat, 0, 0.53, 0);
      for (const sx of [-0.22, 0.22]) {
        for (const sz of [-0.22, 0.22]) {
          add(new THREE.BoxGeometry(0.07, 0.46, 0.07), aMat, sx, 0.23, sz);
        }
      }
      break;
    }
    case 'sofa': {
      add(new THREE.BoxGeometry(1.5, 0.24, 0.68), pMat, 0, 0.34, 0);
      add(new THREE.BoxGeometry(1.5, 0.48, 0.14), pMat, 0, 0.68, -0.27);
      add(new THREE.BoxGeometry(0.14, 0.34, 0.68), pMat, -0.68, 0.52, 0);
      add(new THREE.BoxGeometry(0.14, 0.34, 0.68), pMat, 0.68, 0.52, 0);
      add(new THREE.BoxGeometry(0.58, 0.14, 0.52), aMat, -0.32, 0.48, 0.04);
      add(new THREE.BoxGeometry(0.58, 0.14, 0.52), aMat, 0.32, 0.48, 0.04);
      for (const sx of [-0.62, 0.62]) {
        for (const sz of [-0.24, 0.24]) {
          add(new THREE.BoxGeometry(0.08, 0.22, 0.08), darkMat, sx, 0.11, sz);
        }
      }
      break;
    }
    case 'table': {
      add(new THREE.BoxGeometry(1.35, 0.1, 0.85), pMat, 0, 0.78, 0);
      for (const sx of [-0.56, 0.56]) {
        for (const sz of [-0.32, 0.32]) {
          add(new THREE.BoxGeometry(0.09, 0.76, 0.09), aMat, sx, 0.38, sz);
        }
      }
      add(new THREE.BoxGeometry(0.92, 0.05, 0.05), aMat, 0, 0.22, 0);
      break;
    }
    case 'bookshelf': {
      add(new THREE.BoxGeometry(1.1, 1.85, 0.38), pMat, 0, 0.925, 0);
      add(new THREE.BoxGeometry(1.18, 0.08, 0.44), darkMat, 0, 1.87, 0);
      const cols = ['#a83c3c', '#3c6e8f', '#4e8a4a', '#d9a441', '#7d4a8a'];
      for (let row = 0; row < 4; row++) {
        const y = 0.28 + row * 0.4;
        add(new THREE.BoxGeometry(0.98, 0.04, 0.32), darkMat, 0, y - 0.14, 0.05);
        for (let b = 0; b < 5; b++) {
          const bm = ghost ? aMat : makeMat(cols[(b + row * 2) % cols.length], 0.7, 0.05);
          add(new THREE.BoxGeometry(0.14, 0.24 + ((b + row) % 2) * 0.05, 0.22), bm, -0.34 + b * 0.17, y, 0.1);
        }
      }
      break;
    }
    case 'cabinet': {
      add(new THREE.BoxGeometry(1.05, 1.15, 0.48), pMat, 0, 0.59, 0);
      add(new THREE.BoxGeometry(1.12, 0.07, 0.54), darkMat, 0, 1.19, 0);
      for (let i = 0; i < 3; i++) {
        add(new THREE.BoxGeometry(0.9, 0.26, 0.04), darkMat, 0, 0.25 + i * 0.34, 0.24);
        add(new THREE.SphereGeometry(0.035, 6, 6), aMat, -0.18, 0.25 + i * 0.34, 0.27);
        add(new THREE.SphereGeometry(0.035, 6, 6), aMat, 0.18, 0.25 + i * 0.34, 0.27);
      }
      break;
    }
    case 'mirror': {
      add(new THREE.BoxGeometry(0.76, 1.38, 0.08), pMat, 0, 0.92, 0);
      add(new THREE.BoxGeometry(0.58, 1.18, 0.04), makeMat(def.accentColor, 0.12, 0.85), 0, 0.92, 0.04);
      add(new THREE.BoxGeometry(0.5, 0.08, 0.45), darkMat, 0, 0.04, 0);
      add(new THREE.BoxGeometry(0.07, 0.26, 0.07), darkMat, -0.22, 0.17, 0);
      add(new THREE.BoxGeometry(0.07, 0.26, 0.07), darkMat, 0.22, 0.17, 0);
      break;
    }
    case 'mannequin': {
      add(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 10), darkMat, 0, 0.04, 0);
      add(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), darkMat, 0, 0.54, 0);
      add(new THREE.CylinderGeometry(0.18, 0.24, 0.58, 10), pMat, 0, 1.12, 0);
      add(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 10), aMat, 0, 0.85, 0);
      add(new THREE.SphereGeometry(0.13, 10, 10), pMat, 0, 1.56, 0);
      break;
    }
    case 'fireplace_deco': {
      add(new THREE.BoxGeometry(1.45, 1.18, 0.62), pMat, 0, 0.59, 0);
      add(new THREE.BoxGeometry(1.58, 0.12, 0.72), darkMat, 0, 1.24, 0.02);
      add(new THREE.BoxGeometry(0.84, 0.68, 0.28), darkMat, 0, 0.36, 0.2);
      add(new THREE.ConeGeometry(0.22, 0.42, 6), aMat, 0, 0.3, 0.22);
      add(new THREE.ConeGeometry(0.14, 0.3, 5), aMat, -0.14, 0.24, 0.24);
      add(new THREE.ConeGeometry(0.14, 0.28, 5), aMat, 0.14, 0.24, 0.24);
      break;
    }
    case 'flowerpot': {
      add(new THREE.CylinderGeometry(0.26, 0.18, 0.36, 10), pMat, 0, 0.18, 0);
      add(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 10), darkMat, 0, 0.36, 0);
      const leafMat = makeMat('#3f8243', 0.8, 0.02);
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + 0.4;
        add(new THREE.CylinderGeometry(0.02, 0.025, 0.34, 5), leafMat, Math.cos(ang) * 0.09, 0.52, Math.sin(ang) * 0.09, Math.sin(ang) * 0.22, 0, -Math.cos(ang) * 0.22);
        add(new THREE.DodecahedronGeometry(0.1, 0), aMat, Math.cos(ang) * 0.13, 0.71, Math.sin(ang) * 0.13);
      }
      add(new THREE.DodecahedronGeometry(0.11, 0), aMat, 0, 0.76, 0);
      break;
    }
    case 'topiary': {
      add(new THREE.BoxGeometry(0.56, 0.44, 0.56), aMat, 0, 0.22, 0);
      add(new THREE.CylinderGeometry(0.07, 0.09, 0.52, 8), darkMat, 0, 0.62, 0);
      add(new THREE.DodecahedronGeometry(0.42, 1), pMat, 0, 1.05, 0);
      add(new THREE.DodecahedronGeometry(0.28, 1), pMat, 0, 1.44, 0);
      break;
    }
    case 'fountain': {
      add(new THREE.CylinderGeometry(0.86, 0.96, 0.26, 12), pMat, 0, 0.13, 0);
      add(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 12), makeMat(def.accentColor, 0.15, 0.25), 0, 0.24, 0);
      add(new THREE.CylinderGeometry(0.16, 0.24, 0.62, 10), pMat, 0, 0.54, 0);
      add(new THREE.CylinderGeometry(0.44, 0.18, 0.16, 10), pMat, 0, 0.86, 0);
      add(new THREE.SphereGeometry(0.12, 8, 8), makeMat(def.accentColor, 0.1, 0.1, true), 0, 1.04, 0);
      break;
    }
    case 'gnome': {
      add(new THREE.CylinderGeometry(0.2, 0.22, 0.44, 10), makeMat('#3a548c', 0.8), 0, 0.22, 0);
      add(new THREE.SphereGeometry(0.18, 10, 10), aMat, 0, 0.56, 0);
      add(new THREE.ConeGeometry(0.22, 0.46, 10), pMat, 0, 0.86, 0);
      add(new THREE.ConeGeometry(0.14, 0.22, 8), aMat, 0, 0.42, 0.14, Math.PI, 0, 0);
      break;
    }
    case 'well_mini': {
      add(new THREE.CylinderGeometry(0.62, 0.66, 0.58, 10), pMat, 0, 0.29, 0);
      add(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 10), makeMat('#2c78a8', 0.15, 0.2), 0, 0.56, 0);
      add(new THREE.BoxGeometry(0.1, 1.05, 0.1), aMat, -0.52, 1.05, 0);
      add(new THREE.BoxGeometry(0.1, 1.05, 0.1), aMat, 0.52, 1.05, 0);
      add(new THREE.ConeGeometry(0.95, 0.62, 4), aMat, 0, 1.72, 0, 0, Math.PI / 4, 0);
      break;
    }
    case 'hay_bale': {
      add(new THREE.CylinderGeometry(0.42, 0.42, 0.96, 12), pMat, 0, 0.42, 0, 0, 0, Math.PI / 2);
      add(new THREE.TorusGeometry(0.425, 0.025, 6, 16), aMat, -0.26, 0.42, 0, 0, Math.PI / 2, 0);
      add(new THREE.TorusGeometry(0.425, 0.025, 6, 16), aMat, 0.26, 0.42, 0, 0, Math.PI / 2, 0);
      break;
    }
    case 'firewood_rack': {
      add(new THREE.BoxGeometry(1.15, 0.06, 0.46), aMat, 0, 0.06, 0);
      add(new THREE.BoxGeometry(0.06, 0.88, 0.44), aMat, -0.56, 0.46, 0);
      add(new THREE.BoxGeometry(0.06, 0.88, 0.44), aMat, 0.56, 0.46, 0);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          add(new THREE.CylinderGeometry(0.095, 0.095, 0.44, 7), pMat, -0.34 + c * 0.225, 0.18 + r * 0.185, 0, Math.PI / 2, 0, 0);
        }
      }
      break;
    }
    case 'umbrella': {
      add(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 10), stoneMat, 0, 0.06, 0);
      add(new THREE.CylinderGeometry(0.045, 0.055, 2.15, 8), darkMat, 0, 1.08, 0);
      add(new THREE.ConeGeometry(1.25, 0.42, 8), pMat, 0, 2.02, 0);
      add(new THREE.ConeGeometry(0.62, 0.24, 8), aMat, 0, 2.14, 0);
      break;
    }
    case 'birdcage': {
      add(new THREE.CylinderGeometry(0.05, 0.24, 0.9, 8), darkMat, 0, 0.45, 0);
      add(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12), pMat, 0, 0.92, 0);
      add(new THREE.CylinderGeometry(0.28, 0.3, 0.58, 8, 1, true), pMat, 0, 1.24, 0);
      add(new THREE.SphereGeometry(0.28, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), pMat, 0, 1.52, 0);
      add(new THREE.SphereGeometry(0.09, 8, 8), aMat, 0, 1.18, 0);
      break;
    }
    case 'lamp_stand': {
      add(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 10), aMat, 0, 0.04, 0);
      add(new THREE.CylinderGeometry(0.045, 0.055, 1.38, 8), aMat, 0, 0.72, 0);
      add(new THREE.CylinderGeometry(0.22, 0.38, 0.36, 10), makeMat(def.primaryColor, 0.4, 0.05, true), 0, 1.48, 0);
      break;
    }
    case 'lantern_post': {
      add(new THREE.CylinderGeometry(0.22, 0.3, 0.22, 8), pMat, 0, 0.11, 0);
      add(new THREE.CylinderGeometry(0.065, 0.085, 2.1, 8), pMat, 0, 1.18, 0);
      add(new THREE.BoxGeometry(0.45, 0.07, 0.08), pMat, 0.22, 2.16, 0);
      add(new THREE.BoxGeometry(0.28, 0.36, 0.28), makeMat(def.accentColor, 0.3, 0.05, true), 0.36, 1.92, 0);
      add(new THREE.ConeGeometry(0.24, 0.16, 4), pMat, 0.36, 2.16, 0, 0, Math.PI / 4, 0);
      break;
    }
    case 'candle_cluster': {
      add(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 10), darkMat, 0, 0.03, 0);
      const specs = [
        [0, 0.26, 0, 0.06],
        [-0.1, 0.18, 0.08, 0.05],
        [0.11, 0.2, -0.06, 0.05],
      ];
      for (const [cx, ch, cz, cr] of specs) {
        add(new THREE.CylinderGeometry(cr, cr, ch, 8), pMat, cx, 0.06 + ch / 2, cz);
        add(new THREE.ConeGeometry(0.04, 0.12, 6), aMat, cx, 0.06 + ch + 0.07, cz);
      }
      break;
    }
    case 'fairy_string': {
      add(new THREE.CylinderGeometry(0.05, 0.06, 1.65, 8), darkMat, -0.9, 0.825, 0);
      add(new THREE.CylinderGeometry(0.05, 0.06, 1.65, 8), darkMat, 0.9, 0.825, 0);
      for (let i = 0; i < 7; i++) {
        const t = (i / 6) * 2 - 1;
        const x = t * 0.86;
        const y = 1.56 - (1 - t * t) * 0.28;
        const bulbMat = makeMat(i % 2 === 0 ? def.primaryColor : def.accentColor, 0.2, 0.05, true);
        add(new THREE.SphereGeometry(0.075, 8, 8), bulbMat, x, y, 0);
      }
      break;
    }
    case 'rug': {
      add(new THREE.BoxGeometry(2.15, 0.035, 1.45), pMat, 0, 0.018, 0);
      add(new THREE.BoxGeometry(1.78, 0.042, 1.08), aMat, 0, 0.022, 0);
      add(new THREE.BoxGeometry(1.42, 0.048, 0.72), pMat, 0, 0.025, 0);
      break;
    }
    case 'cushion': {
      add(new THREE.CylinderGeometry(0.38, 0.4, 0.22, 12), pMat, 0, 0.11, 0);
      add(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 12), aMat, 0, 0.22, 0);
      add(new THREE.SphereGeometry(0.06, 8, 8), aMat, 0, 0.26, 0);
      break;
    }
    case 'banner': {
      add(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8), darkMat, 0, 1.1, 0);
      add(new THREE.BoxGeometry(0.76, 0.06, 0.06), aMat, 0, 2.1, 0.05);
      add(new THREE.BoxGeometry(0.68, 1.25, 0.04), pMat, 0, 1.44, 0.08);
      add(new THREE.BoxGeometry(0.16, 0.92, 0.06), aMat, 0, 1.46, 0.09);
      add(new THREE.BoxGeometry(0.46, 0.16, 0.06), aMat, 0, 1.56, 0.09);
      break;
    }
    case 'barrel': {
      add(new THREE.CylinderGeometry(0.34, 0.34, 0.88, 12), pMat, 0, 0.44, 0);
      add(new THREE.CylinderGeometry(0.365, 0.365, 0.06, 12), aMat, 0, 0.18, 0);
      add(new THREE.CylinderGeometry(0.365, 0.365, 0.06, 12), aMat, 0, 0.7, 0);
      break;
    }
    case 'crate': {
      add(new THREE.BoxGeometry(0.76, 0.56, 0.76), pMat, 0, 0.28, 0);
      for (const ox of [-0.22, 0, 0.22]) {
        for (const oz of [-0.2, 0.2]) {
          add(new THREE.SphereGeometry(0.12, 7, 7), aMat, ox, 0.58, oz);
        }
      }
      break;
    }
    case 'platter': {
      add(new THREE.CylinderGeometry(0.42, 0.32, 0.08, 12), pMat, 0, 0.04, 0);
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        add(new THREE.SphereGeometry(0.11, 8, 8), aMat, Math.cos(ang) * 0.17, 0.14, Math.sin(ang) * 0.17);
      }
      add(new THREE.SphereGeometry(0.13, 8, 8), aMat, 0, 0.21, 0);
      break;
    }
    case 'tea_set': {
      add(new THREE.CylinderGeometry(0.36, 0.38, 0.04, 12), darkMat, 0, 0.02, 0);
      add(new THREE.SphereGeometry(0.16, 10, 10), pMat, -0.06, 0.18, 0);
      add(new THREE.CylinderGeometry(0.05, 0.07, 0.12, 8), aMat, -0.06, 0.34, 0);
      add(new THREE.CylinderGeometry(0.065, 0.05, 0.1, 8), aMat, 0.18, 0.09, 0.1);
      add(new THREE.CylinderGeometry(0.065, 0.05, 0.1, 8), aMat, 0.16, 0.09, -0.14);
      break;
    }
    case 'vase': {
      add(new THREE.CylinderGeometry(0.18, 0.2, 0.16, 10), pMat, 0, 0.08, 0);
      add(new THREE.SphereGeometry(0.28, 12, 10), pMat, 0, 0.36, 0);
      add(new THREE.CylinderGeometry(0.11, 0.16, 0.26, 10), pMat, 0, 0.64, 0);
      add(new THREE.TorusGeometry(0.12, 0.025, 6, 12), aMat, 0, 0.76, 0, Math.PI / 2, 0, 0);
      add(new THREE.SphereGeometry(0.14, 8, 8), aMat, 0, 0.52, 0);
      break;
    }
    case 'signpost': {
      add(new THREE.CylinderGeometry(0.06, 0.075, 1.55, 8), pMat, 0, 0.775, 0);
      add(new THREE.BoxGeometry(0.82, 0.28, 0.07), aMat, 0.26, 1.28, 0);
      add(new THREE.ConeGeometry(0.18, 0.24, 3), aMat, 0.76, 1.28, 0, 0, 0, -Math.PI / 2);
      break;
    }
    case 'anchor': {
      add(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 8), pMat, 0, 0.64, 0);
      add(new THREE.BoxGeometry(0.68, 0.1, 0.1), aMat, 0, 0.98, 0);
      add(new THREE.TorusGeometry(0.14, 0.04, 6, 12), pMat, 0, 1.32, 0);
      add(new THREE.TorusGeometry(0.36, 0.06, 8, 14, Math.PI), pMat, 0, 0.36, 0, 0, 0, Math.PI);
      break;
    }
    case 'wheel': {
      add(new THREE.BoxGeometry(0.55, 0.1, 0.45), darkMat, 0, 0.05, 0);
      add(new THREE.CylinderGeometry(0.08, 0.1, 0.88, 8), darkMat, 0, 0.46, -0.06);
      add(new THREE.TorusGeometry(0.46, 0.055, 8, 16), pMat, 0, 0.92, 0.05);
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        add(new THREE.CylinderGeometry(0.025, 0.025, 1.26, 6), aMat, 0, 0.92, 0.05, 0, 0, ang);
      }
      break;
    }
    case 'buoy': {
      add(new THREE.BoxGeometry(0.12, 0.95, 0.12), darkMat, 0, 0.48, -0.08);
      add(new THREE.TorusGeometry(0.36, 0.11, 10, 16), pMat, 0, 0.72, 0.06);
      add(new THREE.TorusGeometry(0.36, 0.114, 8, 10, 0.7), aMat, 0, 0.72, 0.06, 0, 0, 0);
      add(new THREE.TorusGeometry(0.36, 0.114, 8, 10, 0.7), aMat, 0, 0.72, 0.06, 0, 0, Math.PI);
      break;
    }
    case 'telescope': {
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI * 2) / 3;
        add(new THREE.CylinderGeometry(0.03, 0.04, 1.15, 6), aMat, Math.cos(ang) * 0.24, 0.54, Math.sin(ang) * 0.24, Math.sin(ang) * 0.36, 0, -Math.cos(ang) * 0.36);
      }
      add(new THREE.CylinderGeometry(0.07, 0.13, 0.92, 10), pMat, 0, 1.14, 0.12, Math.PI / 2 - 0.32, 0, 0);
      break;
    }
    case 'aquarium': {
      add(new THREE.BoxGeometry(1.12, 0.58, 0.52), darkMat, 0, 0.29, 0);
      add(new THREE.BoxGeometry(1.06, 0.62, 0.46), makeMat(def.primaryColor, 0.12, 0.15, true), 0, 0.88, 0);
      add(new THREE.SphereGeometry(0.07, 6, 6), aMat, -0.22, 0.92, 0);
      add(new THREE.SphereGeometry(0.06, 6, 6), aMat, 0.24, 0.78, 0.08);
      break;
    }
    case 'globe': {
      add(new THREE.CylinderGeometry(0.24, 0.3, 0.1, 10), pMat, 0, 0.05, 0);
      add(new THREE.CylinderGeometry(0.05, 0.06, 0.68, 8), pMat, 0, 0.4, 0);
      add(new THREE.SphereGeometry(0.32, 12, 12), makeMat(def.accentColor, 0.4, 0.15, Boolean(def.glow)), 0, 0.96, 0);
      add(new THREE.TorusGeometry(0.37, 0.025, 6, 18), pMat, 0, 0.96, 0, 0.4, 0, 0.2);
      break;
    }
    case 'hourglass': {
      add(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), pMat, 0, 0.04, 0);
      add(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), pMat, 0, 0.78, 0);
      add(new THREE.ConeGeometry(0.18, 0.34, 10), aMat, 0, 0.24, 0);
      add(new THREE.ConeGeometry(0.18, 0.34, 10), aMat, 0, 0.58, 0, Math.PI, 0, 0);
      for (const ang of [0, 2.1, 4.2]) {
        add(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), pMat, Math.cos(ang) * 0.19, 0.41, Math.sin(ang) * 0.19);
      }
      break;
    }
    case 'statue': {
      add(new THREE.BoxGeometry(0.68, 0.46, 0.68), stoneMat, 0, 0.23, 0);
      add(new THREE.CylinderGeometry(0.22, 0.28, 0.88, 10), pMat, 0, 0.88, 0);
      add(new THREE.SphereGeometry(0.19, 10, 10), pMat, 0, 1.5, 0);
      add(new THREE.BoxGeometry(0.66, 0.16, 0.18), aMat, 0, 1.18, 0);
      break;
    }
    case 'painting': {
      add(new THREE.BoxGeometry(0.06, 1.48, 0.06), aMat, -0.34, 0.72, -0.1, 0, 0, -0.18);
      add(new THREE.BoxGeometry(0.06, 1.48, 0.06), aMat, 0.34, 0.72, -0.1, 0, 0, 0.18);
      add(new THREE.BoxGeometry(0.98, 0.72, 0.08), aMat, 0, 1.16, 0.02);
      add(new THREE.BoxGeometry(0.82, 0.56, 0.05), pMat, 0, 1.16, 0.05);
      break;
    }
    case 'clock': {
      add(new THREE.BoxGeometry(0.66, 1.88, 0.42), pMat, 0, 0.94, 0);
      add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), aMat, 0, 1.46, 0.21, Math.PI / 2, 0, 0);
      add(new THREE.BoxGeometry(0.04, 0.62, 0.04), aMat, 0, 0.74, 0.22);
      add(new THREE.SphereGeometry(0.1, 8, 8), aMat, 0, 0.44, 0.22);
      break;
    }
    case 'trophy': {
      add(new THREE.BoxGeometry(0.42, 0.24, 0.42), aMat, 0, 0.12, 0);
      add(new THREE.CylinderGeometry(0.08, 0.14, 0.28, 10), pMat, 0, 0.38, 0);
      add(new THREE.CylinderGeometry(0.26, 0.1, 0.36, 12), pMat, 0, 0.68, 0);
      add(new THREE.TorusGeometry(0.16, 0.025, 6, 12), pMat, -0.24, 0.7, 0);
      add(new THREE.TorusGeometry(0.16, 0.025, 6, 12), pMat, 0.24, 0.7, 0);
      break;
    }
    case 'lute_stand': {
      add(new THREE.BoxGeometry(0.38, 0.08, 0.32), darkMat, 0, 0.04, 0);
      add(new THREE.SphereGeometry(0.28, 10, 10), pMat, 0, 0.42, 0);
      add(new THREE.BoxGeometry(0.12, 0.68, 0.08), aMat, 0, 0.88, 0);
      break;
    }
    case 'torii_mini': {
      add(new THREE.CylinderGeometry(0.09, 0.11, 1.85, 8), pMat, -0.78, 0.925, 0);
      add(new THREE.CylinderGeometry(0.09, 0.11, 1.85, 8), pMat, 0.78, 0.925, 0);
      add(new THREE.BoxGeometry(2.25, 0.16, 0.22), pMat, 0, 1.86, 0);
      add(new THREE.BoxGeometry(2.42, 0.09, 0.26), aMat, 0, 1.98, 0);
      add(new THREE.BoxGeometry(1.72, 0.11, 0.12), pMat, 0, 1.46, 0);
      break;
    }
    case 'stone_lantern': {
      add(new THREE.CylinderGeometry(0.36, 0.42, 0.18, 6), pMat, 0, 0.09, 0);
      add(new THREE.CylinderGeometry(0.14, 0.18, 0.68, 6), pMat, 0, 0.52, 0);
      add(new THREE.BoxGeometry(0.38, 0.32, 0.38), makeMat(def.accentColor, 0.25, 0.05, true), 0, 0.98, 0);
      add(new THREE.ConeGeometry(0.56, 0.28, 6), pMat, 0, 1.28, 0);
      break;
    }
    case 'zen_tray': {
      add(new THREE.BoxGeometry(1.18, 0.12, 0.86), darkMat, 0, 0.06, 0);
      add(new THREE.BoxGeometry(1.04, 0.08, 0.72), pMat, 0, 0.1, 0);
      add(new THREE.DodecahedronGeometry(0.14, 0), aMat, -0.22, 0.19, -0.06);
      add(new THREE.DodecahedronGeometry(0.1, 0), aMat, 0.24, 0.17, 0.12);
      add(new THREE.DodecahedronGeometry(0.08, 0), aMat, 0.08, 0.15, -0.18);
      break;
    }
    case 'crystal': {
      add(new THREE.CylinderGeometry(0.32, 0.38, 0.18, 7), stoneMat, 0, 0.09, 0);
      add(new THREE.ConeGeometry(0.18, 0.96, 6), makeMat(def.primaryColor, 0.15, 0.3, true), 0, 0.62, 0, 0.06, 0.3, -0.05);
      add(new THREE.ConeGeometry(0.13, 0.68, 6), makeMat(def.primaryColor, 0.15, 0.3, true), -0.2, 0.44, 0.1, 0.2, 0.5, 0.34);
      add(new THREE.ConeGeometry(0.12, 0.56, 6), makeMat(def.accentColor, 0.2, 0.25, true), 0.2, 0.38, -0.08, -0.18, 0.2, -0.32);
      break;
    }
    case 'mushroom_glow': {
      add(new THREE.CylinderGeometry(0.09, 0.13, 0.46, 8), aMat, 0, 0.23, 0);
      add(new THREE.SphereGeometry(0.34, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), makeMat(def.primaryColor, 0.25, 0.05, true), 0, 0.42, 0);
      add(new THREE.CylinderGeometry(0.05, 0.08, 0.28, 7), aMat, 0.28, 0.14, 0.12);
      add(new THREE.SphereGeometry(0.18, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), makeMat(def.primaryColor, 0.25, 0.05, true), 0.28, 0.25, 0.12);
      break;
    }
    case 'wind_chime': {
      add(new THREE.BoxGeometry(0.06, 1.38, 0.06), darkMat, 0, 0.69, 0);
      add(new THREE.BoxGeometry(0.55, 0.06, 0.06), darkMat, 0.22, 1.34, 0);
      for (let i = 0; i < 4; i++) {
        add(new THREE.CylinderGeometry(0.025, 0.025, 0.28 + i * 0.05, 6), pMat, 0.12 + i * 0.11, 1.06 - i * 0.025, 0);
      }
      add(new THREE.BoxGeometry(0.09, 0.22, 0.02), aMat, 0.28, 0.72, 0);
      break;
    }
    case 'bell_stand': {
      add(new THREE.BoxGeometry(0.86, 0.1, 0.36), darkMat, 0, 0.05, 0);
      add(new THREE.BoxGeometry(0.09, 1.28, 0.09), aMat, -0.34, 0.68, 0);
      add(new THREE.BoxGeometry(0.09, 1.28, 0.09), aMat, 0.34, 0.68, 0);
      add(new THREE.BoxGeometry(0.86, 0.1, 0.12), aMat, 0, 1.3, 0);
      add(new THREE.CylinderGeometry(0.12, 0.24, 0.36, 12), pMat, 0, 0.96, 0);
      break;
    }
  }

  root.scale.setScalar(def.scale);
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.userData.kind = 'decor';
    }
  });
  return root;
}
