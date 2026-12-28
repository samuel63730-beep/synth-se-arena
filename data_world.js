/* ============================================================================
   6. SYNTHESIS RECIPES & LINEAGE SEALS
   ============================================================================ */
const SYNTHESIS_RECIPES = [
  { p1: "spotcap", p2: "little_oak", result: "shroom_strider", hint: "Un champignon tacheté animé par les racines d'un jeune chêne." },
  { p1: "fire_cap", p2: "bush_kid", result: "shroom_strider", hint: "Un chapeau ardent fusionné à un esprit des buissons." },
  { p1: "bat_imp", p2: "lantern_bug", result: "halo_imp", hint: "Un diablotin ailé couronné par la lueur d'une luciole." },
  { p1: "puddle_imp", p2: "cloud_bunny", result: "halo_imp", hint: "Un lutin d'eau purifié par la douceur d'un nuage." },
  { p1: "aqua_slime", p2: "bumble", result: "gold_fish", hint: "Un gluant d'eau paré des reflets d'or d'un bourdon." },
  { p1: "blue_jelly", p2: "sky_duck", result: "gold_fish", hint: "Une méduse azur guidée par un oiseau des rivières." },
  { p1: "stone_slug", p2: "ice_block", result: "crystal_shell", hint: "Une carapace minérale polie jusqu'au cristal par le givre." },
  { p1: "leaf_beetle", p2: "coral_bloom", result: "crystal_shell", hint: "Un scarabée recouvert d'une coquille de corail durci." },
  { p1: "pebble_golem", p2: "puff_ball", result: "toaster_bot", hint: "Un petit golem de pierre chauffé à blanc par une flamme." },
  { p1: "stone_kid", p2: "blaze_kitten", result: "toaster_bot", hint: "Un roc vivant forgé par la chaleur d'un félin de braise." },
  { p1: "sky_duck", p2: "blaze_kitten", result: "blush_chick", hint: "Un oiseau juvénile embrasé par l'ardeur d'un félin-brasier." },
  { p1: "sky_duck", p2: "fire_cap", result: "blush_chick", hint: "Des plumes célestes teintées par une braise fongique." },
  { p1: "gold_fish", p2: "river_newt", result: "sea_pony", hint: "La Carpe Dorée élevée au sang draconique d'un triton." },
  { p1: "aqua_slime", p2: "lake_turtle", result: "sea_pony", hint: "Un gluant aquatique allié à la noblesse d'une tortue des lacs." },
  { p1: "halo_imp", p2: "flame_blob", result: "candle_trio", hint: "Un diablotin auréolé multiplié par une flamme vivante." },
  { p1: "boo_blob", p2: "puff_ball", result: "candle_trio", hint: "Un esprit farceur allumé comme un trio de cierges." },
  { p1: "bat_imp", p2: "gloomcap", result: "jester_imp", hint: "Un diablotin espiègle enivré par les spores d'ombre." },
  { p1: "halo_imp", p2: "fang_bat", result: "jester_imp", hint: "Une auréole inversée en masque de bouffon nocturne." },
  { p1: "toaster_bot", p2: "clay_golem", result: "box_bot", hint: "Un Grille-Bot renforcé d'un châssis d'argile robuste." },
  { p1: "rock_pile", p2: "helm_crab", result: "box_bot", hint: "Un bloc minéral blindé comme une boîte mécanique." },
  { p1: "ice_block", p2: "pink_bloom", result: "ice_lotus", hint: "Une fleur rosée figée dans un écrin de glace éternelle." },
  { p1: "frost_imp", p2: "petal_bloom", result: "ice_lotus", hint: "Le souffle du givre fait éclore un lotus cristallin." },
  { p1: "shroom_strider", p2: "pixie_puff", result: "spell_book", hint: "Le savoir sylvestre du Marcheur relié par magie féerique." },
  { p1: "candle_trio", p2: "leaf_sprout", result: "spell_book", hint: "Des feuilles végétales enluminées à la lueur des cierges." },
  { p1: "wing_fairy", p2: "pink_bloom", result: "petal_fairy", hint: "Une fée ailée vêtue des plus doux pétales de la forêt." },
  { p1: "blush_chick", p2: "petal_sprite", result: "petal_fairy", hint: "L'élan d'un Poussin Braise uni à un esprit floral." },
  { p1: "crystal_shell", p2: "frost_imp", result: "amethyst_imp", hint: "Un diablotin de givre serti d'éclats d'améthyste." },
  { p1: "jester_imp", p2: "ice_shard", result: "amethyst_imp", hint: "Le Bouffon d'Ombre transmuté par un cristal tranchant." },
  { p1: "spell_book", p2: "thorn_imp", result: "leaf_witch", hint: "Un Grimoire Vivant ouvert par un lutin des ronces." },
  { p1: "petal_fairy", p2: "pumpkin_imp", result: "leaf_witch", hint: "La grâce d'une Fée Pétale mêlée à la sorcellerie d'automne." },
  { p1: "burrow_bear", p2: "boo_blob", result: "patch_bear", hint: "Un ourson possédé par un spectre facétieux." },
  { p1: "jester_imp", p2: "ember_hedgehog", result: "patch_bear", hint: "Une poupée maudite cousue d'épines et d'ombre." },
  { p1: "halo_imp", p2: "pixie_puff", result: "pink_imp", hint: "Le Diablotin Auréolé teinté d'une espièglerie rosée." },
  { p1: "petal_fairy", p2: "splash_imp", result: "pink_imp", hint: "Un lutin malicieux parfumé aux pétales féeriques." },
  { p1: "helm_crab", p2: "miner_crab", result: "pirate_crab", hint: "Deux crabes aguerris s'associent pour écumer les mers." },
  { p1: "crystal_shell", p2: "reef_puffer", result: "pirate_crab", hint: "Une cuirasse de cristal prête à l'abordage des récifs." },
  { p1: "blush_chick", p2: "rose_parrot", result: "hornbill", hint: "Un Poussin Braise couronné du plumage d'un perroquet rubis." },
  { p1: "leaf_parrot", p2: "sun_cub", result: "hornbill", hint: "Un oiseau tropical doré par la crinière du soleil." },
  { p1: "box_bot", p2: "aqua_slime", result: "orb_bot", hint: "Un châssis Cubo-Bot liquéfié en mercure vivant (Corps Métal)." },
  { p1: "toaster_bot", p2: "crystal_shell", result: "orb_bot", hint: "Alliage pur d'automate et de coquille cristalline (Corps Métal)." },
  { p1: "comet_kit", p2: "spell_book", result: "star_sprite", hint: "Un chaton-comète guidé par les incantations d'un Grimoire Vivant." },
  { p1: "halo_imp", p2: "dream_moth", result: "star_sprite", hint: "Une auréole portée jusque dans les étoiles par un papillon-rêve." },
  { p1: "blaze_kitten", p2: "dusk_crow", result: "ninja_cat", hint: "Un félin vif initié aux arts furtifs du corbeau crépusculaire." },
  { p1: "comet_kit", p2: "pale_ghoul", result: "ninja_cat", hint: "Vitesse fulgurante et discrétion spectrale réunies." },
  { p1: "petal_fairy", p2: "dusk_fox", result: "ribbon_fox", hint: "Un renard crépusculaire paré des rubans d'une Fée Pétale." },
  { p1: "pink_imp", p2: "horned_fawn", result: "ribbon_fox", hint: "La malice rosée et la grâce sylvestre tissent un renard enchanté." },
  { p1: "sea_pony", p2: "rain_cloud", result: "sky_dolphin", hint: "Un Hippocampe Royal qui fend désormais les nuages d'orage." },
  { p1: "bubble_seal", p2: "flamingo", result: "sky_dolphin", hint: "Un nageur agile élevé dans les cieux par un échassier." },
  { p1: "pink_imp", p2: "wave_lizard", result: "pink_drake", hint: "Un reptile des vagues imprégné d'énergie féerique rosée." },
  { p1: "coral_seahorse", p2: "flamingo", result: "pink_drake", hint: "Le corail draconique allié aux ailes d'un flamant rose." },
  { p1: "boulder_den", p2: "ice_shard", result: "crystal_rock", hint: "Un bloc massif transpercé de veines de cristal pur." },
  { p1: "crystal_shell", p2: "clay_golem", result: "crystal_rock", hint: "Un golem d'argile cristallisé de l'intérieur." },
  { p1: "leaf_witch", p2: "boulder_den", result: "vine_brute", hint: "La magie végétale d'une Sorcière-Feuille anime un colosse de pierre." },
  { p1: "cactus_pal", p2: "moss_golem", result: "vine_brute", hint: "Des épines et des lianes enserrent un golem de mousse." },
  { p1: "orb_bot", p2: "orb_bot", result: "gel_slime", hint: "Fusionner deux Orbes de Mercure forge un platine vivant (Corps Métal)." },
  { p1: "orb_bot", p2: "crystal_rock", result: "gel_slime", hint: "Le mercure purifié par le cristal engendre le Gluant de Platine (Corps Métal)." },
  { p1: "star_sprite", p2: "flame_spirit", result: "sunburst", hint: "Un Esprit Stellaire embrasé en véritable Éclat Solaire." },
  { p1: "sun_bird", p2: "sun_cat", result: "sunburst", hint: "Deux créatures solaires fusionnent en astre rayonnant." },
  { p1: "ninja_cat", p2: "clockwork", result: "iron_cat", hint: "Un Félin Ninja doté d'engrenages et de griffes d'acier." },
  { p1: "hex_cat", p2: "orb_bot", result: "iron_cat", hint: "Un chat mystique revêtu d'un alliage de mercure." },
  { p1: "pink_drake", p2: "plum_owl", result: "plum_drake", hint: "Un Draconet Rosé mûri sous l'influence nocturne d'un hibou prune." },
  { p1: "venom_coil", p2: "amethyst_imp", result: "plum_drake", hint: "Un serpent venimeux draconisé par un diablotin d'améthyste." },
  { p1: "sea_pony", p2: "moss_croc", result: "tide_drake", hint: "L'Hippocampe Royal hérite de la mâchoire d'un crocodile des marais." },
  { p1: "sky_dolphin", p2: "shell_turtle", result: "tide_drake", hint: "Un dauphin céleste blindé pour dominer les marées." },
  { p1: "leaf_witch", p2: "fang_bat", result: "bat_witch", hint: "Une Sorcière-Feuille pactise avec les créatures de la nuit." },
  { p1: "witchcap", p2: "dusk_crow", result: "bat_witch", hint: "Alchimie fongique et plumage crépusculaire enfantent une sorcière." },
  { p1: "leaf_witch", p2: "hex_cat", result: "hex_witch", hint: "Une sorcière accompagnée de son familier maléfique." },
  { p1: "spell_book", p2: "grin_pumpkin", result: "hex_witch", hint: "Un grimoire interdit éveille une maîtresse des maléfices." },
  { p1: "patch_bear", p2: "purple_bull", result: "rose_ogre", hint: "L'Ours-Poupée déchaîne la fureur d'un taureau pourpre." },
  { p1: "ember_bear", p2: "pumpkin_imp", result: "rose_ogre", hint: "La force d'un ours ardent possédée par un lutin démoniaque." },
  { p1: "amethyst_imp", p2: "crystal_rock", result: "amethyst_golem", hint: "Un diablotin d'améthyste sculpte sa propre forteresse cristalline." },
  { p1: "moss_golem", p2: "crystal_crab", result: "amethyst_golem", hint: "Un golem moussu transmuté en géode géante." },
  { p1: "root_treant", p2: "old_oak", result: "elder_tree", hint: "Deux géants de bois mêlent leurs racines millénaires." },
  { p1: "vine_brute", p2: "little_oak", result: "elder_tree", hint: "La Brute-Liane fait grandir un chêneau en arbre vénérable." },
  { p1: "shroom_strider", p2: "root_treant", result: "grove_elder", hint: "Le Marcheur Fongique devient le gardien sage de toute la forêt." },
  { p1: "elder_tree", p2: "witchcap", result: "grove_elder", hint: "Un Arbre Ancien imprégné de magie fongique ancestrale." },
  { p1: "rain_cloud", p2: "thunder_puff", result: "storm_cloud", hint: "Deux nuées orageuses s'élèvent en tempête boréale." },
  { p1: "hornbill", p2: "thunder_sprite", result: "storm_cloud", hint: "Le Calao Doré chevauche un esprit de foudre." },
  { p1: "grove_elder", p2: "petal_fairy", result: "leaf_kid", hint: "La sagesse du Bosquet réincarnée en esprit vif du feuillage." },
  { p1: "elder_tree", p2: "leaf_sprout", result: "leaf_kid", hint: "L'essence d'un Arbre Ancien concentrée dans une jeune pousse." },
  { p1: "dune_snake", p2: "sunburst", result: "sand_genie", hint: "Un Éclat Solaire réveille un génie millénaire enfoui sous les dunes." },
  { p1: "sand_tiger", p2: "soul_flame", result: "sand_genie", hint: "La fureur du désert liée à une flamme d'âme." },
  { p1: "drill_mole", p2: "tank_bot", result: "digger_mole", hint: "Une taupe-foreuse équipée du blindage d'un Tank-Automate." },
  { p1: "rock_rhino", p2: "burrow_bear", result: "digger_mole", hint: "La puissance sismique d'un rhino alliée à un fouisseur." },
  { p1: "ribbon_fox", p2: "pink_bloom", result: "flower_mouse", hint: "L'élégance d'un Renard-Ruban couronnée de fleurs royales." },
  { p1: "citrus_bunny", p2: "grove_elder", result: "flower_mouse", hint: "Une vive créature bénie par le Sage du Bosquet." },
  { p1: "iron_cat", p2: "glacier_golem", result: "frost_cat", hint: "Un Félin de Fer trempé dans les glaces éternelles." },
  { p1: "yeti_cub", p2: "frost_axolotl", result: "frost_cat", hint: "L'instinct polaire affûté en prédateur félin des neiges." },
  { p1: "sun_cat", p2: "angel_owl", result: "halo_cat", hint: "Un Chat Solaire béni par les ailes d'un hibou angélique." },
  { p1: "halo_imp", p2: "iron_cat", result: "halo_cat", hint: "L'auréole d'un diablotin transcende le Félin de Fer." },
  { p1: "bone_wolf", p2: "ember_bear", result: "mane_hound", hint: "Un loup d'os ressuscité par la flamme d'un ours de braise." },
  { p1: "sun_cub", p2: "sand_tiger", result: "mane_hound", hint: "Deux fauves indomptables forgent un molosse à crinière." },
  { p1: "amethyst_imp", p2: "phantom_flame", result: "imp_lord", hint: "Un Diablotin Améthyste couronné par les flammes fantômes." },
  { p1: "jester_imp", p2: "shade_bandit", result: "imp_lord", hint: "La ruse du bouffon et l'ombre du bandit engendrent un seigneur." },
  { p1: "hex_witch", p2: "shade_bandit", result: "shadow_devil", hint: "Les maléfices d'une sorcière invoquent un démon des ombres." },
  { p1: "rose_ogre", p2: "soul_flame", result: "shadow_devil", hint: "Un Ogre Carmin consumé par les flammes abyssales." },
  { p1: "lily_toad", p2: "elder_tree", result: "bloom_toad", hint: "Un crapaud des étangs couronné par un Arbre Ancien." },
  { p1: "cap_toad", p2: "vine_brute", result: "bloom_toad", hint: "Un batracien massif recouvert d'une floraison luxuriante." },
  { p1: "lava_puff", p2: "sunburst", result: "ember_puff", hint: "Un Nuage de Lave porté à incandescence par un Éclat Solaire." },
  { p1: "flame_blob", p2: "flame_spirit", result: "ember_puff", hint: "Une sphère de feu pur née de deux essences ardentes." },
  { p1: "pirate_crab", p2: "armor_shark", result: "pirate_penguin", hint: "Le Crabe Pirate lègue son pavillon à un corsaire des banquises." },
  { p1: "shield_owl", p2: "aqua_triton", result: "pirate_penguin", hint: "Un stratège ailé allié à un guerrier des mers." },
  { p1: "ribbon_fox", p2: "ember_puff", result: "kitsune", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Le Renard-Ruban illuminé par la Sphère Incandescente (Évo I, N.30+, Sceau d'Or)." },
  { p1: "dusk_fox", p2: "solar_eye", result: "kitsune", reqEvoStage: 1, reqMinLevel: 30, hint: "Un renard mystique éveillé par l'Œil Solaire (Évo I, N.30+)." },
  { p1: "halo_cat", p2: "angel_owl", result: "pegacorn", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Deux êtres auréolés enfantent le Pégacorne Radieux (Évo I, N.30+, Sceau d'Or)." },
  { p1: "blossom_deer", p2: "sunburst", result: "pegacorn", reqEvoStage: 1, reqMinLevel: 30, hint: "La grâce sylvestre élevée par un Éclat Solaire (Évo I, N.30+)." },
  { p1: "amethyst_golem", p2: "star_sprite", result: "prism_beast", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Le cristal d'améthyste réfracte la lumière stellaire (Évo I, N.30+, Sceau d'Or)." },
  { p1: "crystal_rock", p2: "solar_eye", result: "prism_beast", reqEvoStage: 1, reqMinLevel: 30, hint: "Une roche cristalline animée par un astre vivant (Évo I, N.30+)." },
  { p1: "petal_fairy", p2: "star_sprite", result: "star_fairy", reqEvoStage: 1, reqMinLevel: 25, hint: "Une Fée Pétale couronnée de poussière d'étoiles (Évo I, N.25+)." },
  { p1: "leaf_kid", p2: "solar_eye", result: "star_fairy", reqEvoStage: 1, reqMinLevel: 30, hint: "L'Esprit-Feuillage transcendé par le regard du soleil (Évo I, N.30+)." },
  { p1: "many_eyes", p2: "star_sprite", result: "void_star", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Un astre englouti par l'Œil Multiple des abîmes (Évo I, N.30+, Sceau d'Or)." },
  { p1: "shadow_devil", p2: "eye_wraith", result: "void_star", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Ténèbres démoniaques et regard spectral fusionnent en singularité (Évo I, N.30+, Sceau d'Or)." },
  { p1: "blossom_deer", p2: "elder_tree", result: "bloom_stag", reqEvoStage: 1, reqMinLevel: 25, hint: "Une biche florale couronnée des ramures d'un Arbre Ancien (Évo I, N.25+)." },
  { p1: "horned_fawn", p2: "magma_brute", result: "flame_fawn", reqEvoStage: 1, reqMinLevel: 25, hint: "Un faon agile embrasé par la force magmatique (Évo I, N.25+)." },
  { p1: "antler_deer", p2: "ancient_oak", result: "forest_stag", reqEvoStage: 1, reqMinLevel: 25, hint: "Le Cerf des Neiges uni au Chêne Millénaire (Évo I, N.25+)." },
  { p1: "frost_cat", p2: "snow_hare", result: "glacier_beast", reqEvoStage: 1, reqMinLevel: 25, hint: "Deux prédateurs des neiges forgent la Bête Glaciaire (Évo I, N.25+)." },
  { p1: "yeti_cub", p2: "glacier_golem", result: "glacier_beast", reqEvoStage: 1, reqMinLevel: 25, hint: "Un yéti cuirassé par un golem des glaces (Évo I, N.25+)." },
  { p1: "ember_bear", p2: "grove_elder", result: "grove_bear", reqEvoStage: 1, reqMinLevel: 25, hint: "Un ours puissant devenu le protecteur du bosquet (Évo I, N.25+)." },
  { p1: "bone_wolf", p2: "shadow_devil", result: "shadow_wolf", reqEvoStage: 1, reqMinLevel: 30, hint: "Un loup squelette revêtu du manteau d'un démon d'ombre (Évo I, N.30+)." },
  { p1: "mane_hound", p2: "thunder_sprite", result: "thunder_wolf", reqEvoStage: 1, reqMinLevel: 25, hint: "Le Molosse Crinière chargé par la foudre vive (Évo I, N.25+)." },
  { p1: "volt_fox", p2: "storm_wraith", result: "thunder_wolf", reqEvoStage: 1, reqMinLevel: 25, hint: "Un renard électrique déchaîné par un spectre-tempête (Évo I, N.25+)." },
  { p1: "digger_mole", p2: "venom_coil", result: "toxic_beast", reqEvoStage: 1, reqMinLevel: 25, hint: "Une Taupe Colossale imprégnée de venin abyssal (Évo I, N.25+)." },
  { p1: "tide_drake", p2: "sea_serpent", result: "reef_dragon", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Le Draconet-Marée uni au Serpent Céleste engendre le roi des récifs (Évo I, N.30+, Sceau d'Or)." },
  { p1: "plum_drake", p2: "pearl_serpent", result: "reef_dragon", reqEvoStage: 1, reqMinLevel: 30, hint: "Deux lignées draconiques s'unissent en Dragon Récifal (Évo I, N.30+)." },
  { p1: "bone_wolf", p2: "steel_brute", result: "bone_knight", reqEvoStage: 1, reqMinLevel: 25, hint: "Des ossements maudits forgés dans l'acier pur (Évo I, N.25+)." },
  { p1: "pale_ghoul", p2: "tank_bot", result: "bone_knight", reqEvoStage: 1, reqMinLevel: 30, hint: "Un mort-vivant revêtu d'une armure de guerre (Évo I, N.30+)." },
  { p1: "flower_mouse", p2: "witch_ghost", result: "gloom_bun", reqEvoStage: 1, reqMinLevel: 25, hint: "Une innocente créature corrompue par un spectre-sorcière (Évo I, N.25+)." },
  { p1: "mage_ghost", p2: "bat_witch", result: "gloom_ghost", reqEvoStage: 1, reqMinLevel: 25, hint: "Sorcellerie nocturne et arcanes funèbres s'assemblent (Évo I, N.25+)." },
  { p1: "candle_trio", p2: "eye_wraith", result: "spirit_candle", reqEvoStage: 1, reqMinLevel: 25, hint: "Le Trio-Cierge possédé par un spectre oculaire (Évo I, N.25+)." },
  { p1: "imp_lord", p2: "soul_flame", result: "spirit_candle", reqEvoStage: 1, reqMinLevel: 30, hint: "Un Seigneur Diablotin scellé dans une flamme maudite (Évo I, N.30+)." },
  { p1: "gel_slime", p2: "bubble_whale", result: "bubble_slime", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Le Gluant de Platine couronné par le géant des mers (Évo I, N.30+, Sceau d'Or)." },
  { p1: "aqua_slime", p2: "dusk_whale", result: "bubble_slime", reqEvoStage: 1, reqMinLevel: 25, hint: "Un gluant originel élevé au rang royal par la baleine crépusculaire (Évo I, N.25+)." },
  { p1: "ember_puff", p2: "glacier_golem", result: "snow_puff", reqEvoStage: 1, reqMinLevel: 25, hint: "L'équilibre du feu et du glacier cristallise un Flocon Royal (Évo I, N.25+)." },
  { p1: "gel_slime", p2: "snow_hare", result: "snow_puff", reqEvoStage: 1, reqMinLevel: 30, hint: "L'éclat du platine givré en couronne hivernale (Évo I, N.30+)." },
  { p1: "bloom_toad", p2: "shell_brute", result: "toad_king", reqEvoStage: 1, reqMinLevel: 25, hint: "Le Crapaud-Floraison revêtu d'une carapace royale (Évo I, N.25+)." },
  { p1: "frost_spider", p2: "tank_bot", result: "spider_mech", reqEvoStage: 1, reqMinLevel: 25, hint: "Une araignée boréale mécanisée par un automate lourd (Évo I, N.25+)." },
  { p1: "horn_beetle", p2: "clockwork", result: "spider_mech", reqEvoStage: 1, reqMinLevel: 25, hint: "Un coléoptère blindé animé d'engrenages de précision (Évo I, N.25+)." },
  { p1: "crystal_shell", p2: "horn_beetle", result: "swirl_snail", reqEvoStage: 1, reqMinLevel: 25, hint: "Une coquille de cristal grandie en forteresse spirale (Évo I, N.25+)." },
  { p1: "leaf_kid", p2: "ancient_oak", result: "giant_bloom", reqEvoStage: 1, reqMinLevel: 30, hint: "L'Esprit-Feuillage fait éclore un colosse floral sur le Chêne Millénaire (Évo I, N.30+)." },
  { p1: "steel_brute", p2: "tank_bot", result: "mech_golem", reqEvoStage: 1, reqMinLevel: 30, reqSeal: "gold", hint: "Acier massif et artillerie automate forgent le Golem Mécanique (Évo I, N.30+, Sceau d'Or)." },
  { p1: "gel_slime", p2: "clockwork", result: "mech_golem", reqEvoStage: 1, reqMinLevel: 30, hint: "Un cœur de platine alimente un géant mécanique (Évo I, N.30+)." },
  { p1: "pirate_penguin", p2: "storm_cloud", result: "crest_penguin", reqEvoStage: 1, reqMinLevel: 25, hint: "Le Manchot Corsaire couronné empereur par les cieux boréaux (Évo I, N.25+)." },
  { p1: "pirate_penguin", p2: "dusk_bat", result: "crest_penguin", reqEvoStage: 1, reqMinLevel: 30, hint: "Un corsaire des glaces allié au seigneur de la nuit (Évo I, N.30+)." },
  { p1: "giant_bloom", p2: "toad_king", result: "amanita", reqEvoStage: 2, reqMinLevel: 35, reqSeal: "gold", hint: "La Fleur Titane et le Roi Crapaud engendrent le Roi Amanite (Évo II, N.35+, Sceau d'Or)." },
  { p1: "bubble_slime", p2: "void_star", result: "kraken", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "Le roi des océans fusionné à l'Étoile du Néant réveille le Kraken Abyssal (Évo II, N.40+, Sceau d'Or)." },
  { p1: "star_fairy", p2: "pegacorn", result: "moon_sprite", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "La Fée Stellaire et le Pégacorne invoquent le Souverain Lunaire (Évo II, N.40+, Sceau d'Or)." },
  { p1: "kitsune", p2: "flame_fawn", result: "inferno_fox", reqEvoStage: 2, reqMinLevel: 35, reqSeal: "gold", hint: "Deux flammes sauvages fusionnent en Goupil-Brasier suprême (Évo II, N.35+, Sceau d'Or)." },
  { p1: "reef_dragon", p2: "glacier_beast", result: "frost_wyvern", reqEvoStage: 2, reqMinLevel: 35, hint: "Le Dragon Récifal trempé dans le blizzard engendre la Wyverne Boréale (Évo II, N.35+)." },
  { p1: "reef_dragon", p2: "shadow_wolf", result: "night_drake", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "Le sang draconique et la nuit absolue forgent Drac-Éclipse (Évo II, N.40+, Sceau d'Or)." },
  { p1: "reef_dragon", p2: "bubble_slime", result: "sea_dragon", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "Le Dragon Récifal couronné par le Roi Bulle-Gluant devient Léviathan Azur (Évo II, N.40+, Sceau d'Or)." },
  { p1: "gloom_ghost", p2: "spirit_candle", result: "hooded_wraith", reqEvoStage: 2, reqMinLevel: 35, reqSeal: "gold", hint: "Spectre Funèbre et Cierge Maudit s'unissent en Faucheur Spectral (Évo II, N.35+, Sceau d'Or)." },
  { p1: "prism_beast", p2: "swirl_snail", result: "granite_golem", reqEvoStage: 2, reqMinLevel: 35, hint: "Une forteresse spirale et un prisme vivant bâtissent le Colosse Granitique (Évo II, N.35+)." },
  { p1: "mech_golem", p2: "bone_knight", result: "iron_knight", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "L'armure mécanique et l'âme du chevalier forgent le Paladin d'Acier (Évo II, N.40+, Sceau d'Or)." },
  { p1: "crest_penguin", p2: "thunder_wolf", result: "griffin", reqEvoStage: 2, reqMinLevel: 35, hint: "L'empereur ailé allié au Loup-Tonnerre s'élève en Griffon Céleste (Évo II, N.35+)." },
  { p1: "kitsune", p2: "pegacorn", result: "phoenix", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "Le feu sacré du Kitsune et la lumière du Pégacorne font renaître le Phénix Solaire (Évo II, N.40+, Sceau d'Or)." },
  { p1: "forest_stag", p2: "bloom_stag", result: "amanita", reqEvoStage: 2, reqMinLevel: 35, hint: "Les deux cerfs primordiaux éveillent le souverain fongique (Évo II, N.35+)." },
  { p1: "grove_bear", p2: "toxic_beast", result: "granite_golem", reqEvoStage: 2, reqMinLevel: 35, hint: "Deux titans terrestres cristallisent en Colosse Granitique (Évo II, N.35+)." },
  { p1: "spider_mech", p2: "mech_golem", result: "iron_knight", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "Deux chefs-d'œuvre d'acier s'assemblent en Paladin d'Acier (Évo II, N.40+, Sceau d'Or)." },
  { p1: "snow_puff", p2: "glacier_beast", result: "frost_wyvern", reqEvoStage: 2, reqMinLevel: 35, hint: "L'hiver absolu donne des ailes à la Bête Glaciaire (Évo II, N.35+)." },
  { p1: "gloom_bun", p2: "shadow_wolf", result: "hooded_wraith", reqEvoStage: 2, reqMinLevel: 40, reqSeal: "gold", hint: "Cauchemar et ombre dévorent la lumière en Faucheur Spectral (Évo II, N.40+, Sceau d'Or)." },
  { p1: "spark_pup", p2: "puff_ball", result: "blaze_kitten", hint: "Une étincelle féline attisée par une boule de flamme." },
  { p1: "fern_pup", p2: "bush_kid", result: "leaf_sprout", hint: "Un chiot de fougère lié à un petit buisson." },
  { p1: "bog_frog", p2: "blue_jelly", result: "aqua_slime", hint: "Un batracien des marais purifié par une méduse azur." },
  { p1: "pebble_golem", p2: "rock_pile", result: "clay_golem", hint: "Deux amas minéraux se modèlent en Golem d'Argile." },
  { p1: "aqua_slime", p2: "fire_cap", result: "flame_blob", hint: "Un gluant d'eau embrasé en Gluant Ardent." },
  { p1: "moss_frog", p2: "spot_frog", result: "big_frog", hint: "Deux rainettes fusionnent en Grosse Rainette." },
  { p1: "fern_pup", p2: "lantern_bug", result: "comet_kit", hint: "Un jeune fauve illuminé comme une comète." },
  { p1: "buzz_bee", p2: "dream_grub", result: "wing_fairy", hint: "Des ailes vives et une larve de songe éveillent une fée." },
  { p1: "ember_hedgehog", p2: "puff_pig", result: "ember_boar", hint: "Un hérisson ardent grandi en Sanglier-Braise." },
  { p1: "spark_pup", p2: "comet_kit", result: "tiger_cub", hint: "Foudre et comète s'unissent dans un Tigreau-Éclair." },
  { p1: "flame_blob", p2: "blaze_kitten", result: "sun_cub", hint: "La flamme pure couronne un Lionceau Solaire." },
  { p1: "river_newt", p2: "splash_imp", result: "wave_lizard", hint: "Un triton qui chevauche les vagues rapides." },
  { p1: "dream_grub", p2: "glow_bug", result: "dream_moth", hint: "La larve de songe déploie ses ailes lumineuses." },
  { p1: "ice_block", p2: "hail_sprite", result: "snowman", hint: "La glace et la grêle sculptent un Bonhomme Polaire." },
  { p1: "clay_golem", p2: "stone_kid", result: "boulder_den", hint: "Un golem d'argile consolidé en antre de roche." },
  { p1: "tiger_cub", p2: "spark_pup", result: "volt_fox", hint: "La vitesse électrique affinée en Renard-Volt." },
  { p1: "burrow_bear", p2: "ember_boar", result: "ember_bear", hint: "Un ourson forgé par la braise d'un sanglier ardent." },
  { p1: "snowman", p2: "burrow_bear", result: "yeti_cub", hint: "Un ours des cavernes adapté au froid polaire." },
  { p1: "boulder_den", p2: "ember_boar", result: "rock_rhino", hint: "La charge d'un sanglier sous une armure de granit." },
  { p1: "lake_turtle", p2: "bush_kid", result: "moss_turtle", hint: "Une tortue des lacs tapissée de mousse ancienne." },
  { p1: "wave_lizard", p2: "leaf_sprout", result: "moss_croc", hint: "Un reptile aquatique camouflé dans les marais verts." },
  { p1: "box_bot", p2: "gear_face", result: "clockwork", hint: "Un châssis Cubo-Bot animé d'un mécanisme d'horlogerie." },
  { p1: "clay_golem", p2: "little_oak", result: "moss_golem", hint: "Un golem d'argile reconquis par la mousse forestière." },
  { p1: "little_oak", p2: "thorn_imp", result: "root_treant", hint: "Un chêneau réveillé par les ronces en Tréant-Racine." },
  { p1: "miner_crab", p2: "ice_shard", result: "crystal_crab", hint: "Un crabe mineur recouvert d'éclats de cristal." },
  { p1: "spike_slug", p2: "frost_wisp", result: "frost_spider", hint: "Un invertébré des glaces tissé de feux-follets polaires." },
  { p1: "sun_cub", p2: "comet_kit", result: "sun_cat", hint: "La noblesse solaire incarnée dans un félin radieux." },
  { p1: "hornbill", p2: "sun_cub", result: "sun_bird", hint: "Le Calao Doré embrasé par l'éclat du soleil." },
  { p1: "flame_blob", p2: "watcher_eye", result: "flame_spirit", hint: "Un feu vivant doté d'une conscience ardente." },
  { p1: "moss_croc", p2: "grass_dino", result: "moss_drake", hint: "Deux sauriens sylvestres évoluent en Draconet-Mousse." },
  { p1: "coral_seahorse", p2: "shell_turtle", result: "pearl_serpent", hint: "La grâce marine protégée par la nacre des profondeurs." },
  { p1: "frost_axolotl", p2: "shell_turtle", result: "frost_stego", hint: "Une cuirasse polaire hérissée de plaques de glace." },
  { p1: "clockwork", p2: "boulder_den", result: "tank_bot", hint: "Un automate d'horlogerie blindé en char d'assaut." },
  { p1: "ice_shard", p2: "moss_golem", result: "glacier_golem", hint: "Un golem massif pétrifié par le froid éternel." },
  { p1: "dusk_fox", p2: "pale_ghoul", result: "bone_wolf", hint: "Un canidé crépusculaire lié aux ossements des ruines." },
  { p1: "tiger_cub", p2: "sand_worm", result: "sand_tiger", hint: "Un fauve rapide devenu maître des dunes." },
  { p1: "reef_puffer", p2: "pirate_crab", result: "armor_shark", hint: "La férocité marine blindée comme un requin cuirassé." },
  { p1: "plum_owl", p2: "halo_imp", result: "angel_owl", hint: "Un hibou purifié par une auréole lumineuse." },
  { p1: "thunder_puff", p2: "star_sprite", result: "thunder_sprite", hint: "Un nuage électrique concentré en pur Esprit-Foudre." },
  { p1: "sea_pony", p2: "cyclops_octo", result: "aqua_triton", hint: "La royauté marine armée du pouvoir des abysses." },
  { p1: "flame_spirit", p2: "boulder_den", result: "lava_puff", hint: "La roche en fusion s'élève en Nuage de Lave." },
  { p1: "pearl_serpent", p2: "aqua_triton", result: "sea_serpent", hint: "Le Serpent de Perle guidé par le Triton atteint les cieux." },
  { p1: "sunburst", p2: "watcher_eye", result: "solar_eye", hint: "Un regard ancien embrasé par un Éclat Solaire." },
  { p1: "cyclops_octo", p2: "watcher_eye", result: "many_eyes", hint: "Des regards abyssaux se multiplient en entité cosmique." },
  { p1: "elder_tree", p2: "root_treant", result: "ancient_oak", hint: "L'Arbre Ancien atteint la stature du Chêne Millénaire." },
  { p1: "lava_puff", p2: "shell_brute", result: "magma_brute", hint: "Une brute cuirassée remplie de magma bouillonnant." },
  { p1: "tank_bot", p2: "rock_rhino", result: "steel_brute", hint: "La force d'un rhino forgée dans un blindage d'acier." },
  { p1: "bloom_beetle", p2: "abyss_crab", result: "horn_beetle", hint: "Deux colosses à carapace forgent le Scarabée-Corne." },
  { p1: "bubble_whale", p2: "shade_bandit", result: "dusk_whale", hint: "La Baleine-Bulle plonge dans les eaux du crépuscule." },
  { p1: "yeti_cub", p2: "cloud_bunny", result: "snow_hare", hint: "Un lapin agile trempé par la vigueur du yéti." },
  { p1: "hex_witch", p2: "phantom_flame", result: "witch_ghost", hint: "Une sorcière transcendée en Spectre-Sorcière." },
  { p1: "bat_witch", p2: "soul_flame", result: "mage_ghost", hint: "Les arcanes nocturnes s'élèvent en Spectre-Mage." },
  { p1: "storm_cloud", p2: "phantom_flame", result: "storm_wraith", hint: "Une tempête boréale hantée par une flamme spectrale." },
  { p1: "watcher_eye", p2: "soul_flame", result: "eye_wraith", hint: "Un œil guetteur consumé en Spectre Oculaire." },
  { p1: "bat_witch", p2: "dusk_crow", result: "dusk_bat", hint: "Les ailes de la nuit couronnées en Vampire Crépuscule." }
];

const SYNTHESIS_EXCLUSIVE_IDS = new Set([
  "amanita", "amethyst_golem", "amethyst_imp", "bat_witch", "bloom_stag", "bloom_toad", "blush_chick", "bone_knight",
  "box_bot", "bubble_slime", "candle_trio", "crest_penguin", "crystal_rock", "crystal_shell", "digger_mole", "elder_tree",
  "ember_puff", "flame_fawn", "flower_mouse", "forest_stag", "frost_cat", "frost_wyvern", "giant_bloom", "glacier_beast",
  "gloom_bun", "gloom_ghost", "gold_fish", "granite_golem", "griffin", "grove_bear", "grove_elder", "halo_cat",
  "halo_imp", "hex_witch", "hooded_wraith", "hornbill", "ice_lotus", "imp_lord", "inferno_fox", "iron_cat",
  "iron_knight", "jester_imp", "kitsune", "kraken", "leaf_kid", "leaf_witch", "mane_hound", "mech_golem",
  "moon_sprite", "night_drake", "ninja_cat", "patch_bear", "pegacorn", "petal_fairy", "phoenix", "pink_drake",
  "pink_imp", "pirate_crab", "pirate_penguin", "plum_drake", "prism_beast", "reef_dragon", "ribbon_fox", "rose_ogre",
  "sand_genie", "sea_dragon", "sea_pony", "shadow_devil", "shadow_wolf", "shroom_strider", "sky_dolphin", "snow_puff",
  "spell_book", "spider_mech", "spirit_candle", "star_fairy", "star_sprite", "storm_cloud", "sunburst", "swirl_snail",
  "thunder_wolf", "tide_drake", "toad_king", "toaster_bot", "toxic_beast", "vine_brute", "void_star"
]);

const ELITE_PASSIVES = [
  { id: "elite_master", name: "Passif Élite : Maîtrise", desc: "+12% dégâts globaux & +10% Esquive." },
  { id: "elite_vigor", name: "Passif Élite : Vigueur", desc: "+8% régénération PV & PM par tour." },
  { id: "elite_apex", name: "Passif Élite : Apex", desc: "+20% dégâts Critiques & +15% Chances de Dressage." }
];

function computeLineageSeal(pA, pB) {
  const monA = (pA && typeof pA === "object") ? pA : {};
  const monB = (pB && typeof pB === "object") ? pB : {};
  const evoA = Number(monA.evoStage) || 0;
  const evoB = Number(monB.evoStage) || 0;
  const bothStage2 = evoA >= 2 && evoB >= 2;
  const bothStage1 = evoA >= 1 && evoB >= 1;

  if (bothStage2) {
    return {
      tier: "gold",
      label: "Lignée Dorée",
      mention: "(+12% Stats, +2 Gén. + Passif Élite)",
      statMult: 1.12,
      genBonus: 2
    };
  }
  if (bothStage1) {
    return {
      tier: "silver",
      label: "Lignée Argentée",
      mention: "(+6% Stats, +1 Gén.)",
      statMult: 1.06,
      genBonus: 1
    };
  }
  return {
    tier: "standard",
    label: "Sceau Standard",
    mention: "",
    statMult: 1.0,
    genBonus: 0
  };
}

const GENERIC_SYNTH_MAX_RANK = "A";

function getSynthesisResults(parentA, parentB) {
  if (!parentA || !parentB) return [];
  const isObjA = typeof parentA === "object";
  const isObjB = typeof parentB === "object";
  const spA = isObjA ? parentA.speciesId : parentA;
  const spB = isObjB ? parentB.speciesId : parentB;
  if (!spA || !spB || typeof MONSTER_DB === "undefined" || !MONSTER_DB[spA] || !MONSTER_DB[spB]) return [];
  const pA = isObjA ? parentA : { speciesId: spA, level: 99, evoStage: 2, seal: "gold", plus: 0 };
  const pB = isObjB ? parentB : { speciesId: spB, level: 99, evoStage: 2, seal: "gold", plus: 0 };

  const results = [];
  const sealRank = { standard: 0, silver: 1, gold: 2 };
  const lineageSeal = computeLineageSeal(pA, pB);
  const lineageSealRank = sealRank[lineageSeal?.tier || "standard"] || 0;

  for (const r of SYNTHESIS_RECIPES) {
    const matchDirect = (r.p1 === spA && r.p2 === spB);
    const matchReverse = (r.p1 === spB && r.p2 === spA);
    if (!matchDirect && !matchReverse) continue;

    if (r.reqEvoStage !== undefined) {
      if ((pA.evoStage || 0) < r.reqEvoStage || (pB.evoStage || 0) < r.reqEvoStage) continue;
    }
    if (r.reqMinLevel !== undefined) {
      if ((pA.level || 1) < r.reqMinLevel || (pB.level || 1) < r.reqMinLevel) continue;
    }
    if (r.reqSeal !== undefined) {
      const reqS = sealRank[r.reqSeal] || 0;
      const sA = sealRank[pA.seal || "standard"] || 0;
      const sB = sealRank[pB.seal || "standard"] || 0;
      const parentsHaveSeal = (sA >= reqS && sB >= reqS);
      const lineageHasSeal = (lineageSealRank >= reqS);
      if (!parentsHaveSeal && !lineageHasSeal) continue;
    }

    if (!results.includes(r.result)) results.push(r.result);
  }

  const mA = MONSTER_DB[spA];
  const mB = MONSTER_DB[spB];
  const maxRankIdx = Math.max(RANK_ORDER.indexOf(mA.rank), RANK_ORDER.indexOf(mB.rank));
  const maxGenericIdx = RANK_ORDER.indexOf(GENERIC_SYNTH_MAX_RANK);
  const targetRankIdx = Math.min(maxGenericIdx, Math.max(0, maxRankIdx));
  const targetRank = RANK_ORDER[targetRankIdx];

  const isGenericEligible = (m) => (
    (m.family === mA.family || m.family === mB.family) &&
    m.id !== spA && m.id !== spB &&
    (m.size || 1) === 1 &&
    RANK_ORDER.indexOf(m.rank) <= maxGenericIdx &&
    !m.untameable &&
    !SYNTHESIS_EXCLUSIVE_IDS.has(m.id) &&
    m.trait?.id !== "metal_body"
  );

  let candidates = Object.values(MONSTER_DB).filter(m =>
    isGenericEligible(m) && m.rank === targetRank
  );
  if (candidates.length === 0 && targetRankIdx > 0) {
    const fallbackRank = RANK_ORDER[targetRankIdx - 1];
    candidates = Object.values(MONSTER_DB).filter(m =>
      isGenericEligible(m) && m.rank === fallbackRank
    );
  }
  for (const c of candidates) {
    if (!results.includes(c.id)) results.push(c.id);
    if (results.length >= 3) break;
  }
  if (!results.includes(spA)) results.push(spA);
  if (!results.includes(spB)) results.push(spB);
  return results.slice(0, 4);
}

/* ============================================================================
   7. ADVENTURE ZONES, DOJO TOURNAMENTS & AWAKENING TOWER CONFIG
   ============================================================================ */
const ADVENTURE_ZONES = [
  {
    id: "prairie", shortName: "Prairie", name: "Prairie des Débuts", reqDojo: -1, lvRange: [3, 5],
    mapX: 56, mapY: 138, color: "#4ade80",
    desc: "Plaine paisible idéale pour dresser vos premiers monstres.",
    pool: [
      "bog_frog", "blaze_kitten", "bumble", "buzz_bee", "cloud_bunny", "puddle_imp",
      "blue_jelly", "moss_frog", "spark_pup", "aqua_slime", "bat_imp", "fern_pup",
      "rock_pile", "sky_duck", "stone_slug", "bush_kid", "coral_bloom", "dream_grub",
      "fire_cap", "leaf_beetle", "little_oak", "puff_ball", "stone_kid", "tar_slime",
      "boo_blob", "lantern_bug", "pebble_golem", "puff_pig", "sprout_toad", "ice_block",
      "petal_bloom", "spot_frog", "leaf_sprout", "spotcap", "glow_bug", "pixie_puff"
    ],
    boss: "pixie_puff", bossLv: 8, bossPlus: 0, goldReward: 75
  },
  {
    id: "foret", shortName: "Forêt", name: "Forêt Mystique", reqDojo: 0, lvRange: [7, 11],
    mapX: 106, mapY: 86, color: "#10b981",
    desc: "Sous-bois ancien baigné de spores lumineuses et de bêtes sauvages.",
    pool: [
      "river_newt", "wing_fairy", "antenna_bug", "leaf_parrot", "ruby_fish", "citrus_bunny",
      "comet_kit", "drill_mole", "lily_frog", "fang_bat", "clay_golem", "gloomcap",
      "petal_sprite", "polka_cap", "bubble_seal", "coral_pup", "pink_bloom", "venom_slug",
      "cactus_pal", "lake_turtle", "toadstool", "shell_beetle", "big_frog", "helm_crab",
      "dream_moth", "thorn_imp", "bloom_beetle", "horned_fawn", "blossom_deer", "cap_toad",
      "shell_toad", "lily_toad", "moss_turtle", "grass_dino", "moss_croc", "root_treant"
    ],
    boss: "moss_drake", bossLv: 14, bossPlus: 1, goldReward: 115
  },
  {
    id: "marais", shortName: "Marais", name: "Marais Brumeux", reqDojo: 0, lvRange: [12, 16],
    mapX: 148, mapY: 142, color: "#65a30d",
    desc: "Tourbières brumeuses et eaux stagnantes où rôdent reptiles venimeux et esprits des vases.",
    pool: [
      "bog_frog", "tar_slime", "gloomcap", "venom_slug", "spore_jelly", "lily_toad",
      "cap_toad", "big_frog", "lily_frog", "river_newt", "moss_turtle", "moss_croc",
      "venom_coil", "abyss_crab", "witchcap", "vine_brute", "hex_cat", "dusk_crow",
      "pumpkin_imp", "shell_toad", "toadstool", "fang_bat"
    ],
    boss: "venom_coil", bossLv: 19, bossPlus: 2, goldReward: 155
  },
  {
    id: "desert", shortName: "Désert", name: "Désert des Mirages", reqDojo: 1, lvRange: [17, 21],
    mapX: 194, mapY: 118, color: "#f59e0b",
    desc: "Dunes dorées, oasis cachées et temples ensablés où règnent reptiles et fauves solaires.",
    pool: [
      "cactus_pal", "clay_golem", "drill_mole", "shell_beetle", "sand_worm", "sun_cub",
      "miner_crab", "boulder_den", "hornbill", "watcher_eye", "dusk_crow", "thorn_imp",
      "cactus_elk", "dune_snake", "dusk_fox", "rock_rhino", "sun_cat", "crystal_rock",
      "clockwork", "bone_wolf"
    ],
    boss: "sand_tiger", bossLv: 24, bossPlus: 3, goldReward: 185
  },
  {
    id: "volcan", shortName: "Volcan", name: "Volcan Cendré", reqDojo: 1, lvRange: [21, 25],
    mapX: 206, mapY: 50, color: "#fb923c",
    desc: "Terres brûlantes abritant parfois un rare Orbe de Mercure (Corps Métal).",
    pool: [
      "ember_hedgehog", "flame_blob", "rose_parrot", "dusk_crow", "pumpkin_imp", "spore_jelly",
      "coral_seahorse", "miner_crab", "sun_cub", "sand_worm", "tiger_cub", "boulder_den",
      "burrow_bear", "ember_boar", "grin_pumpkin", "flame_spirit", "cactus_elk", "ember_bear",
      "soul_flame", "phantom_flame", "lava_puff"
    ],
    rare: "orb_bot", rareChance: 0.07,
    boss: "magma_brute", bossLv: 28, bossPlus: 4, goldReward: 220
  },
  {
    id: "glacier", shortName: "Glacier", name: "Archipel Glacé", reqDojo: 1, lvRange: [26, 31],
    mapX: 266, mapY: 140, color: "#38bdf8",
    desc: "Banquise balayée par le blizzard où rôdent les créatures polaires et abyssales.",
    pool: [
      "frost_imp", "hail_sprite", "splash_imp", "spike_slug", "rain_cloud", "flamingo",
      "ice_shard", "wave_lizard", "jelly_squid", "lilac_octo", "frost_wisp", "snowman",
      "frost_axolotl", "pink_octo", "reef_puffer", "horn_fox", "frost_spider", "cyclops_octo",
      "thunder_puff", "yeti_cub", "crystal_crab", "antler_deer", "shell_turtle", "bubble_whale",
      "spike_puffer", "armor_shark", "aqua_triton", "frost_stego", "reef_shark", "glacier_golem",
      "grin_shark", "dusk_whale"
    ],
    boss: "snow_hare", bossLv: 34, bossPlus: 6, goldReward: 275
  },
  {
    id: "ruines", shortName: "Ruines", name: "Ruines Oubliées", reqDojo: 2, lvRange: [32, 39],
    mapX: 320, mapY: 92, color: "#c084fc",
    desc: "Vestiges hantés par des automates anciens, ombres et créatures mystiques.",
    pool: [
      "watcher_eye", "pale_ghoul", "gear_face", "clockwork", "volt_fox", "dusk_fox",
      "dune_snake", "hex_cat", "plum_owl", "witchcap", "purple_bull", "rock_rhino",
      "moss_golem", "sand_tiger", "bone_wolf", "tank_bot", "old_oak", "shield_owl",
      "shell_brute", "moss_drake", "shade_bandit", "witch_ghost", "dusk_bat"
    ],
    boss: "steel_brute", bossLv: 43, bossPlus: 10, goldReward: 395
  },
  {
    id: "sanctuaire", shortName: "Sanctuaire", name: "Sanctuaire Astral", reqDojo: 4, lvRange: [41, 56],
    mapX: 384, mapY: 54, color: "#facc15",
    desc: "Domaine céleste où rôdent parfois de rares Gluants de Platine (Corps Métal).",
    pool: [
      "sun_bird", "sun_cat", "thunder_sprite", "thunderhead", "pearl_serpent", "angel_owl",
      "horn_beetle", "solar_eye", "ancient_oak", "sea_serpent", "snow_hare", "steel_brute",
      "woolly_ram", "desert_camel", "many_eyes", "eye_wraith", "mage_ghost", "storm_wraith"
    ],
    rare: "gel_slime", rareChance: 0.07,
    boss: "solar_eye", bossLv: 60, bossPlus: 18, goldReward: 780
  }
];

const DOJO_TOURNAMENTS = [
  {
    idx: 0, rank: "F", name: "Coupe Novice", lvLabel: "Niv. 8-10", enemyPlus: 0, enemySeal: "standard",
    ruleText: "Aucune restriction de rang",
    maxRank: null, reqFamily: null, reqClear: -1,
    gold: 220, pmaFirst: 5, pmaRepeat: 0,
    unlockText: "Débloque : Forêt Mystique & Marais Brumeux + 5 PMa",
    rounds: [
      [{ id: "aqua_slime", lv: 8 }, { id: "blaze_kitten", lv: 8 }],
      [{ id: "leaf_sprout", lv: 9 }, { id: "bat_imp", lv: 9 }],
      [{ id: "flame_blob", lv: 10 }, { id: "big_frog", lv: 10 }]
    ]
  },
  {
    idx: 1, rank: "E", name: "Coupe Bronze", lvLabel: "Niv. 16-19", enemyPlus: 1, enemySeal: "standard",
    ruleText: "Aucune restriction de rang",
    maxRank: null, reqFamily: null, reqClear: 0,
    gold: 450, pmaFirst: 6, pmaRepeat: 0,
    unlockText: "Débloque : Désert, Volcan & Archipel Glacé + 6 PMa",
    rounds: [
      [{ id: "ember_boar", lv: 16 }, { id: "pale_ghoul", lv: 16 }],
      [{ id: "boulder_den", lv: 17 }, { id: "cap_toad", lv: 17 }, { id: "watcher_eye", lv: 17 }],
      [{ id: "tiger_cub", lv: 19 }, { id: "blossom_deer", lv: 18 }]
    ]
  },
  {
    idx: 2, rank: "D", name: "Épreuve des Gluants", lvLabel: "Niv. 20-25", enemyPlus: 3, enemySeal: "standard",
    ruleText: "Restriction : Famille Gluant uniquement",
    maxRank: null, reqFamily: "Gluant", reqClear: 1,
    gold: 620, pmaFirst: 8, pmaRepeat: 0,
    unlockText: "Récompense : Ensemble de Braise 🪓 + 8 PMa",
    rewardItem: "eq_cinder_core",
    rounds: [
      [{ id: "aqua_slime", lv: 20 }, { id: "flame_blob", lv: 20 }],
      [{ id: "cap_toad", lv: 22 }, { id: "orb_bot", lv: 20 }],
      [{ id: "gel_slime", lv: 25 }, { id: "lava_puff", lv: 23 }]
    ]
  },
  {
    idx: 3, rank: "C", name: "Coupe Argent", lvLabel: "Niv. 26-30", enemyPlus: 5, enemySeal: "standard",
    ruleText: "Aucune restriction de rang",
    maxRank: null, reqFamily: null, reqClear: 1,
    gold: 850, pmaFirst: 9, pmaRepeat: 0,
    unlockText: "Récompense : Ours de Braise Niv. 15 (+2) + 9 PMa",
    bonusMonster: { id: "ember_bear", lv: 15, plus: 2 },
    rounds: [
      [{ id: "clockwork", lv: 26 }, { id: "ember_bear", lv: 26 }],
      [{ id: "hex_cat", lv: 28 }, { id: "moss_golem", lv: 27 }],
      [{ id: "thunder_puff", lv: 30 }, { id: "crystal_crab", lv: 29 }]
    ]
  },
  {
    idx: 4, rank: "B", name: "Coupe Or", lvLabel: "Niv. 34-40", enemyPlus: 10, enemySeal: "silver",
    ruleText: "Aucune restriction de rang",
    maxRank: null, reqFamily: null, reqClear: 3,
    gold: 1400, pmaFirst: 11, pmaRepeat: 0,
    unlockText: "Débloque : Sanctuaire Astral + Ensemble Astral 👑 + 11 PMa",
    rewardItem: "eq_astral_halo",
    rounds: [
      [{ id: "glacier_golem", lv: 34 }, { id: "sand_tiger", lv: 34 }],
      [{ id: "tank_bot", lv: 36 }, { id: "bone_wolf", lv: 36 }, { id: "angel_owl", lv: 35 }],
      [{ id: "magma_brute", lv: 40 }, { id: "steel_brute", lv: 38 }]
    ]
  },
  {
    idx: 5, rank: "A", name: "Défi Draconique", lvLabel: "Niv. 44-50", enemyPlus: 15, enemySeal: "silver",
    ruleText: "Restriction : Famille Dragon uniquement",
    maxRank: null, reqFamily: "Dragon", reqClear: 4,
    gold: 2300, pmaFirst: 13, pmaRepeat: 0,
    unlockText: "Débloque : Abîme Éternel + Ensemble de l'Abîme ⚔️ + 13 PMa",
    rewardItem: "eq_abyss_fang",
    rounds: [
      [{ id: "shell_turtle", lv: 44 }, { id: "dune_snake", lv: 44 }],
      [{ id: "frost_stego", lv: 47 }, { id: "pearl_serpent", lv: 46 }],
      [{ id: "sea_serpent", lv: 50 }, { id: "reef_dragon", lv: 48 }]
    ]
  },
  {
    idx: 6, rank: "S", name: "Tournoi Suprême (Ouvert)", lvLabel: "Niv. 55-65", enemyPlus: 22, enemySeal: "silver",
    ruleText: "Aucune restriction — Élite absolue",
    maxRank: null, reqFamily: null, reqClear: 4,
    gold: 5200, pmaFirst: 15, pmaRepeat: 0,
    unlockText: "Récompense : Serpent Céleste Niv. 20 (+5) + 15 PMa",
    bonusMonster: { id: "sea_serpent", lv: 20, plus: 5 },
    rounds: [
      [{ id: "shadow_devil", lv: 55 }, { id: "solar_eye", lv: 55 }],
      [{ id: "bubble_slime", lv: 58 }, { id: "crest_penguin", lv: 58 }],
      [{ id: "void_star", lv: 65 }, { id: "star_fairy", lv: 60 }, { id: "prism_beast", lv: 60 }]
    ]
  },
  {
    idx: 7, rank: "S", name: "Panthéon des Seigneurs", lvLabel: "Niv. 70-82", enemyPlus: 30, enemySeal: "gold",
    ruleText: "Aucune restriction de rang — Élite S",
    maxRank: null, reqFamily: null, reqClear: 6,
    gold: 9800, pmaFirst: 17, pmaRepeat: 0,
    unlockText: "Débloque le Défi Divin SS + 17 PMa",
    rounds: [
      [{ id: "flame_fawn", lv: 70 }, { id: "gloom_ghost", lv: 70 }, { id: "snow_puff", lv: 70 }],
      [{ id: "kitsune", lv: 75 }, { id: "spirit_candle", lv: 75 }],
      [{ id: "pegacorn", lv: 82 }, { id: "bloom_stag", lv: 80 }]
    ]
  },
  {
    idx: 8, rank: "SS", name: "Apothéose des Divinités", lvLabel: "Niv. 88-99", enemyPlus: 40, enemySeal: "gold",
    ruleText: "Aucune restriction — Affrontez les Titans & Divinités SS",
    maxRank: null, reqFamily: null, reqClear: 7,
    gold: 21000, pmaFirst: 18, pmaRepeat: 0,
    unlockText: "Titre : Maître Absolu du Panthéon + 18 PMa",
    rounds: [
      [{ id: "griffin", lv: 88 }, { id: "void_star", lv: 88 }],
      [{ id: "kraken", lv: 95 }],
      [{ id: "phoenix", lv: 99 }]
    ]
  }
];

function generateTowerFloorEnemies(floor) {
  const f = Math.max(1, Math.floor(Number(floor) || 1));
  if (typeof MONSTER_DB === "undefined" || typeof createMonsterInstance !== "function") return [];
  const shinyRate = typeof getShinyChance === "function" ? getShinyChance() : 0.0065;

  const lv = Math.min(99, Math.round(10 + (f - 1) * 1.8));
  const plus = Math.floor((f - 1) / 3);

  let allowedRanks = ["F", "E"];
  if (f >= 33) allowedRanks = ["S", "SS"];
  else if (f >= 26) allowedRanks = ["A", "S"];
  else if (f >= 19) allowedRanks = ["B", "A"];
  else if (f >= 13) allowedRanks = ["C", "B"];
  else if (f >= 8) allowedRanks = ["D", "C"];
  else if (f >= 4) allowedRanks = ["E", "D"];

  const allSpecies = Object.values(MONSTER_DB);
  const standardPool = allSpecies.filter(sp => allowedRanks.includes(sp.rank) && (sp.size || 1) === 1);
  const colossusPool = allSpecies.filter(sp => sp.rank === "SS" && ((sp.size || 1) >= 2 || (sp.actionsPerTurn || 1) >= 2));

  const isBossFloor = f % 5 === 0;
  const enemies = [];
  let usedSlots = 0;

  const computeTowerEnemyStage = (spId, monLv) => {
    const evo1Lv = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(spId) : 25;
    const evo2Req = typeof getEvo2Requirement === "function" ? getEvo2Requirement(spId) : { reqLv: 38 };
    if (monLv >= (evo2Req?.reqLv || 38)) return 2;
    if (monLv >= evo1Lv) return 1;
    return 0;
  };

  if (f >= 33 && isBossFloor && colossusPool.length > 0) {
    const bossSp = colossusPool[Math.floor(Math.random() * colossusPool.length)];
    const bossSize = bossSp.size || 1;
    enemies.push(createMonsterInstance(bossSp.id, lv + 2, plus + 2, {
      shiny: Math.random() < shinyRate,
      evoStage: computeTowerEnemyStage(bossSp.id, lv + 2)
    }));
    usedSlots += bossSize;

    while (usedSlots < 3 && standardPool.length > 0) {
      const sp = standardPool[Math.floor(Math.random() * standardPool.length)];
      enemies.push(createMonsterInstance(sp.id, lv, plus, {
        shiny: Math.random() < shinyRate,
        evoStage: computeTowerEnemyStage(sp.id, lv)
      }));
      usedSlots += (sp.size || 1);
    }
    return enemies;
  }

  const targetCount = isBossFloor ? 3 : (f >= 4 && Math.random() < 0.6 ? 3 : 2);
  const pool = standardPool.length > 0 ? standardPool : allSpecies.filter(sp => (sp.size || 1) === 1);
  if (pool.length === 0) return [];

  for (let i = 0; i < targetCount; i++) {
    const sp = pool[Math.floor(Math.random() * pool.length)];
    const monLv = isBossFloor && i === 0 ? lv + 2 : lv;
    const monPlus = isBossFloor && i === 0 ? plus + 2 : plus;
    const isShiny = Math.random() < shinyRate;
    enemies.push(createMonsterInstance(sp.id, monLv, monPlus, {
      shiny: isShiny,
      evoStage: computeTowerEnemyStage(sp.id, monLv)
    }));
  }
  return enemies;
}

function getTowerFloorJewels(floor) {
  const f = Math.max(1, Math.floor(Number(floor) || 1));
  const isBoss = f % 5 === 0;
  const jewels = {};

  // Bleu dès l'étage 1+ (rythme farm : 1 à 2, +1 sur boss)
  const baseBlue = f >= 16 ? 2 : 1;
  jewels.evo_jewel_blue = isBoss ? baseBlue + 1 : baseBlue;

  // Rouge dès l'étage 10+ (1 sur étages pairs/boss, 1 dès 24+, 2 sur boss 25+)
  if (f >= 10) {
    if (isBoss) {
      jewels.evo_jewel_red = f >= 25 ? 2 : 1;
    } else if (f % 2 === 0 || f >= 24) {
      jewels.evo_jewel_red = 1;
    }
  }

  // Doré dès l'étage 20+ (rare : boss garanti, 1 sur étages pairs)
  if (f >= 20) {
    if (isBoss) {
      jewels.evo_jewel_gold = f >= 35 ? 2 : 1;
    } else if (f % 2 === 0) {
      jewels.evo_jewel_gold = 1;
    }
  }

  // Prisme-Arc dès l'étage 25+ (très rare : boss garanti, quelques extras dès 29+)
  if (f >= 25) {
    if (isBoss) {
      jewels.evo_jewel_prism = f >= 35 ? 2 : 1;
    } else if (f >= 29 && f % 3 === 2) {
      jewels.evo_jewel_prism = 1;
    }
  }

  return jewels;
}

function getTowerFloorReward(floor) {
  const f = Math.max(1, Math.floor(Number(floor) || 1));
  const mult = 1 + (f - 1) * 0.10;
  const jewelBonusPct = typeof getTalentValue === "function" ? getTalentValue("tower_jewels") : 0;
  const jewelMult = 1 + jewelBonusPct / 100;
  const gold = Math.round((40 + f * 14) * mult * 0.68);
  const isBoss = f % 5 === 0;
  const baseShards = isBoss ? (f >= 25 ? 4 : 3) : (f >= 16 ? 2 : 1);
  const shards = Math.max(1, Math.round(baseShards * jewelMult));
  const rawJewels = getTowerFloorJewels(f);
  const jewels = {};
  for (const [k, v] of Object.entries(rawJewels)) {
    jewels[k] = jewelBonusPct > 0 ? Math.max(1, Math.round(v * jewelMult)) : v;
  }
  return { gold, shards, jewels };
}


/* ============================================================================
   6B. PARCHEMINS DE RECETTES MYSTÈRES PAR RANG & STÈLES D'EXPLORATION ZONÉES (2B-4)
   ============================================================================ */
const MYSTERY_RECIPE_SCROLLS = [
  {
    id: "scroll_recipe_f",
    name: "Parchemin Mystère · Rang F",
    rankLabel: "Rang F",
    ranks: ["F"],
    price: 230,
    shardPrice: 0,
    icon: "📜",
    accent: "#94a3b8",
    desc: "Déchiffre une recette de synthèse inédite menant à un monstre de Rang F."
  },
  {
    id: "scroll_recipe_e",
    name: "Parchemin Mystère · Rang E",
    rankLabel: "Rang E",
    ranks: ["E"],
    price: 520,
    shardPrice: 0,
    icon: "📜",
    accent: "#4ade80",
    desc: "Déchiffre une recette de synthèse inédite menant à un monstre de Rang E."
  },
  {
    id: "scroll_recipe_d",
    name: "Parchemin Mystère · Rang D",
    rankLabel: "Rang D",
    ranks: ["D"],
    price: 1000,
    shardPrice: 0,
    icon: "📜",
    accent: "#38bdf8",
    desc: "Déchiffre une recette de synthèse inédite menant à un monstre de Rang D."
  },
  {
    id: "scroll_recipe_c",
    name: "Parchemin Mystère · Rang C",
    rankLabel: "Rang C",
    ranks: ["C"],
    price: 1850,
    shardPrice: 0,
    icon: "📜",
    accent: "#818cf8",
    desc: "Déchiffre une recette de synthèse inédite menant à un monstre de Rang C."
  },
  {
    id: "scroll_recipe_b",
    name: "Parchemin Mystère · Rang B",
    rankLabel: "Rang B",
    ranks: ["B"],
    price: 3200,
    shardPrice: 0,
    icon: "📜",
    accent: "#c084fc",
    desc: "Déchiffre une recette de synthèse inédite menant à un monstre de Rang B."
  },
  {
    id: "scroll_recipe_a",
    name: "Parchemin Mystère · Rang A",
    rankLabel: "Rang A",
    ranks: ["A"],
    price: 5500,
    shardPrice: 1,
    icon: "📜",
    accent: "#f59e0b",
    desc: "Déchiffre une recette avancée inédite menant à un monstre de Rang A."
  },
  {
    id: "scroll_recipe_s",
    name: "Parchemin Mystère · Rang S/SS",
    rankLabel: "Rang S / SS",
    ranks: ["S", "SS"],
    price: 9200,
    shardPrice: 4,
    icon: "🌟",
    accent: "#f43f5e",
    desc: "Déchiffre une recette mythique inédite menant à un colosse de Rang S ou SS."
  }
];

const ZONED_EXPLORATION_STELES = [
  {
    id: "stele_prairie_roots",
    zoneId: "prairie",
    name: "Stèle des Racines Anciennes",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#4ade80",
    preferredRanks: ["F"],
    bonusRank: "E",
    lore: "Gravée dans un menhir couvert de mousse, cette stèle révèle comment les créatures paisibles de la Prairie unissent leurs essences.",
    uniqueReward: { gold: 95, shards: 0, itemId: "potion", itemQty: 2, storage: "inventory", label: "+95 Or & 2 Potions PV" },
    echoGold: 45
  },
  {
    id: "stele_foret_canopy",
    zoneId: "foret",
    name: "Stèle des Spores Astrales",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#10b981",
    preferredRanks: ["E"],
    bonusRank: "D",
    lore: "Des glyphes bioluminescents palpitent sur l'écorce pétrifiée, dévoilant une fusion sylvestre oubliée.",
    uniqueReward: { gold: 145, shards: 1, itemId: "meat", itemQty: 2, storage: "inventory", label: "+145 Or, +1 Éclat 💠 & 2 Viandes Tendres" },
    echoGold: 65
  },
  {
    id: "stele_volcan_forge",
    zoneId: "volcan",
    name: "Stèle de la Forge Cendrée",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#fb923c",
    preferredRanks: ["D"],
    bonusRank: "C",
    lore: "Taillée dans l'obsidienne encore tiède, la pierre conserve les plans d'une synthèse forgée au cœur de la lave.",
    uniqueReward: { gold: 210, shards: 1, itemId: "forge_shard", itemQty: 1, storage: "relics", label: "+210 Or, +1 Éclat 💠 & 1 Éclat de Forge" },
    echoGold: 85
  },
  {
    id: "stele_glacier_aurora",
    zoneId: "glacier",
    name: "Stèle du Givre Éternel",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#38bdf8",
    preferredRanks: ["C"],
    bonusRank: "B",
    lore: "Emprisonnée dans un cristal d'azur pur, cette stèle reflète la formule d'une lignée polaire supérieure.",
    uniqueReward: { gold: 290, shards: 1, itemId: "heal_elixir", itemQty: 2, storage: "inventory", label: "+290 Or, +1 Éclat 💠 & 2 Élixirs de Soin" },
    echoGold: 110
  },
  {
    id: "stele_ruines_automata",
    zoneId: "ruines",
    name: "Stèle des Rouages Oubliés",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#c084fc",
    preferredRanks: ["B"],
    bonusRank: "A",
    lore: "Les anciens architectes ont gravé sur ce monolithe runique le secret d'assemblage de leurs gardiens.",
    uniqueReward: { gold: 390, shards: 1, itemId: "forge_core", itemQty: 1, storage: "relics", label: "+390 Or, +1 Éclat 💠 & 1 Noyau de Forge" },
    echoGold: 140
  },
  {
    id: "stele_sanctuaire_astral",
    zoneId: "sanctuaire",
    name: "Stèle de l'Oracle Céleste",
    label: "🗿 Stèle",
    rarity: "mythic",
    accentColor: "#facc15",
    preferredRanks: ["A"],
    bonusRank: "S",
    lore: "Baignée d'une lumière d'or, cette stèle astrale consigne les rituels réservés aux lignées divines.",
    uniqueReward: { gold: 570, shards: 2, itemId: "evo_stone", itemQty: 1, storage: "relics", label: "+570 Or, +2 Éclats 💠 & 1 Pierre d'Évolution" },
    echoGold: 185
  },
  {
    id: "stele_marais_vases",
    zoneId: "marais",
    name: "Stèle des Vases Anciennes",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#84cc16",
    preferredRanks: ["D"],
    bonusRank: "C",
    lore: "Moussue et gravée d'anciens glyphes des tourbières, cette stèle révèle une synthèse des marais.",
    uniqueReward: { gold: 180, shards: 1, itemId: "heal_elixir", itemQty: 2, storage: "inventory", label: "+180 Or, +1 Éclat 💠 & 2 Élixirs de Soin" },
    echoGold: 75
  },
  {
    id: "stele_desert_mirages",
    zoneId: "desert",
    name: "Stèle des Sables Solaires",
    label: "🗿 Stèle",
    rarity: "rare",
    accentColor: "#f59e0b",
    preferredRanks: ["D"],
    bonusRank: "C",
    lore: "Burinée par les vents brûlants au pied d'un obélisque d'or, cette stèle dévoile une synthèse oubliée des dynasties du désert.",
    uniqueReward: { gold: 185, shards: 1, itemId: "forge_shard", itemQty: 1, storage: "relics", label: "+185 Or, +1 Éclat 💠 & 1 Éclat de Forge" },
    echoGold: 75
  }
];

function getSynthesisRecipeKey(r) {
  if (!r || !r.p1 || !r.p2 || !r.result) return "";
  return [r.p1, r.p2].sort().join("+") + "->" + r.result;
}

function getKnownRecipeKeySet() {
  const known = new Set();
  if (typeof state !== "undefined" && state) {
    if (Array.isArray(state.discoveredRecipes)) {
      for (const k of state.discoveredRecipes) {
        if (typeof k === "string" && k) known.add(k);
      }
    }
    if (Array.isArray(state.recipeHints)) {
      for (const h of state.recipeHints) {
        if (typeof h === "string" && h) known.add(h.trim());
      }
    }
  }
  return known;
}

function getRecipePoolByRanks(ranks) {
  const rankSet = new Set(Array.isArray(ranks) ? ranks : [ranks]);
  const all = (typeof SYNTHESIS_RECIPES !== "undefined" && Array.isArray(SYNTHESIS_RECIPES)) ? SYNTHESIS_RECIPES : [];
  if (typeof MONSTER_DB === "undefined" || !MONSTER_DB) return [];
  return all.filter(r => {
    const resMon = MONSTER_DB[r.result];
    return Boolean(resMon && rankSet.has(resMon.rank));
  });
}

function getUnrevealedRecipesByRanks(ranks, zoneId = null) {
  const known = getKnownRecipeKeySet();
  const rankPool = getRecipePoolByRanks(ranks).filter(r => !known.has(getSynthesisRecipeKey(r)));
  if (!zoneId || rankPool.length === 0) return rankPool;

  const zone = (typeof ADVENTURE_ZONES !== "undefined" && Array.isArray(ADVENTURE_ZONES))
    ? ADVENTURE_ZONES.find(z => z.id === zoneId)
    : null;
  if (!zone) return rankPool;

  const zoneSpecies = new Set([...(zone.pool || [])]);
  if (zone.boss) zoneSpecies.add(zone.boss);
  if (zone.rare) zoneSpecies.add(zone.rare);

  const zoneMatched = rankPool.filter(r =>
    r.zoneId === zoneId || zoneSpecies.has(r.result) || zoneSpecies.has(r.p1) || zoneSpecies.has(r.p2)
  );
  return zoneMatched.length > 0 ? zoneMatched : rankPool;
}

function unlockMysteryRecipeHint(opts = {}) {
  const ranks = opts.ranks || ["F", "E", "D", "C", "B", "A", "S", "SS"];
  const zoneId = opts.zoneId || null;
  let candidates = getUnrevealedRecipesByRanks(ranks, zoneId);
  if (candidates.length === 0 && opts.fallbackAllRanks) {
    candidates = getUnrevealedRecipesByRanks(["F", "E", "D", "C", "B", "A", "S", "SS"], zoneId);
  }
  if (candidates.length === 0) {
    return { recipe: null, key: "", isNew: false, allKnown: true, remainingAfter: 0 };
  }
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  const key = getSynthesisRecipeKey(pick);
  if (typeof state !== "undefined" && state) {
    if (!Array.isArray(state.recipeHints)) state.recipeHints = [];
    if (!state.recipeHints.includes(key)) {
      state.recipeHints.push(key);
    }
  }
  const remainingAfter = Math.max(0, getUnrevealedRecipesByRanks(ranks, null).length);
  return { recipe: pick, key, isNew: true, allKnown: false, remainingAfter };
}

const RARE_STELE_SPAWN_CHANCE = 0.05;

function getZonedSteleDef(zoneId) {
  if (!zoneId) return ZONED_EXPLORATION_STELES[0];
  return ZONED_EXPLORATION_STELES.find(s => s.zoneId === zoneId) || ZONED_EXPLORATION_STELES[0];
}

function getZonedSteleStatus(zoneId) {
  const steleDef = getZonedSteleDef(zoneId);
  const primaryRanks = (steleDef && Array.isArray(steleDef.preferredRanks) && steleDef.preferredRanks.length > 0)
    ? steleDef.preferredRanks
    : ["F"];
  const bonusRank = (steleDef && steleDef.bonusRank) ? steleDef.bonusRank : null;
  const primaryRemaining = getUnrevealedRecipesByRanks(primaryRanks, null).length;
  const bonusRemaining = bonusRank ? getUnrevealedRecipesByRanks([bonusRank], null).length : 0;
  const firstDiscoveryClaimed = Boolean(
    typeof state !== "undefined" && state && state.discoveredSteles && steleDef && state.discoveredSteles[steleDef.id]
  );
  return { steleDef, primaryRanks, bonusRank, primaryRemaining, bonusRemaining, firstDiscoveryClaimed };
}

function rollZonedSteleSpawn(zoneId, rngFn = Math.random) {
  const status = getZonedSteleStatus(zoneId);
  const { steleDef, primaryRanks, bonusRank, primaryRemaining, bonusRemaining, firstDiscoveryClaimed } = status;
  if (!steleDef) return { shouldSpawn: false, steleTier: "none", steleDef: null };
  if (primaryRemaining > 0 || !firstDiscoveryClaimed) {
    return {
      shouldSpawn: true,
      steleTier: "standard",
      ranks: primaryRanks,
      label: steleDef.label || "🗿 Stèle",
      name: steleDef.name || "Stèle du Grimoire",
      accentColor: steleDef.accentColor || "#e879f9",
      steleDef
    };
  }
  if (bonusRank && bonusRemaining > 0) {
    const roll = typeof rngFn === "function" ? rngFn() : Math.random();
    if (roll < RARE_STELE_SPAWN_CHANCE) {
      return {
        shouldSpawn: true,
        steleTier: "rare",
        ranks: [bonusRank],
        bonusRank,
        label: "🔥 Stèle Rare",
        name: `${steleDef.name} (Rang ${bonusRank})`,
        accentColor: "#fb923c",
        steleDef
      };
    }
  }
  return { shouldSpawn: false, steleTier: "none", steleDef };
}
