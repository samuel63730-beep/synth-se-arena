/* ============================================================================
   1. PIXEL ART SPRITE MATRICES (10x10), EVOLUTION STAGES & PROCEDURAL SVG
   ============================================================================ */
const EVO_CONFIG = {
  0: {
    reqLv: 1, mult: 1.00, bonusPct: 0, label: "Base", sizeScale: 1.00,
    pcBonus: 0, mainStatBonus: 0, mainPoolBonus: 0,
    synthInheritBonusPerStage: 0.04, synthInheritBonusCap: 0.08,
    gaugeGainBonus: 0, healEffBonus: 0,
    perkShort: "Forme de base",
    perkDetail: "Évolution standard (Stade 0)"
  },
  1: {
    reqLv: 22, mult: 1.12, bonusPct: 12, label: "Évo I", sizeScale: 1.09,
    pcBonus: 4, mainStatBonus: 4, mainPoolBonus: 15,
    synthInheritBonusPerStage: 0.04, synthInheritBonusCap: 0.08,
    gaugeGainBonus: 2, healEffBonus: 0,
    perkShort: "+4 PC • +4 Stat princ. • +2% Jauge",
    perkDetail: "+4 PC immédiats, +4 sur la stat principale (+15 PV/PM si PV/PM) et +2% de gain de Jauge Collective en combat."
  },
  2: {
    reqLv: 35, mult: 1.25, bonusPct: 25, label: "Évo II", sizeScale: 1.18,
    pcBonus: 8, mainStatBonus: 9, mainPoolBonus: 35,
    synthInheritBonusPerStage: 0.04, synthInheritBonusCap: 0.08,
    gaugeGainBonus: 5, healEffBonus: 0.08,
    perkShort: "+8 PC • +9 Stat princ. • +5% Jauge & +8% Soin",
    perkDetail: "+8 PC immédiats, +9 sur la stat principale (+35 PV/PM si PV/PM), +5% de gain de Jauge Collective et +8% d'efficacité de soin/soutien."
  }
};

const EVO_NAMES = {
  // --- RANK F ---
  shroom_strider: ["Marcheur Fongique", "Rôdeur Fongique", "Arpenteur Mycélien"],
  blaze_kitten: ["Félin-Brasier", "Lynx-Brasier", "Tigre Incandescent"],
  bog_frog: ["Grenouille-Marais", "Crapaud des Tourbières", "Roi des Marécages"],
  cloud_bunny: ["Lapin-Nuage", "Lièvre-Cumulus", "Lapin Zéphyr"],
  fern_pup: ["Chiot-Fougère", "Loup-Fougère", "Gardien des Fougères"],
  moss_frog: ["Rainette Mousse", "Grenouille Moussue", "Batracien Émeraude"],
  puff_pig: ["Porcelet-Nuage", "Sanglier-Brume", "Verrat des Nuées"],
  spark_pup: ["Chiot-Étincelle", "Chien-Étincelle", "Molosse Foudroyant"],
  spot_frog: ["Rainette Tachetée", "Rainette Opale", "Souveraine Tachetée"],
  bat_imp: ["Chauve-Diablotin", "Démon-Chiroptère", "Vampire Diablotin"],
  halo_imp: ["Diablotin Auréolé", "Démon Auréolé", "Séraphin Farceur"],
  puddle_imp: ["Diablotin Flaque", "Lutin des Flots", "Farfadet Abyssal"],
  aqua_slime: ["Gluant Aquatique", "Gluant Saphir", "Grand Gluant Océanique"],
  blue_jelly: ["Méduse Azur", "Méduse Cobalt", "Léviathan Médusé"],
  boo_blob: ["Gluant-Bouh", "Gluant-Spectre", "Grand Gluant Fantôme"],
  fire_cap: ["Chapeau-Braise", "Mycète-Braise", "Seigneur Fongibrase"],
  gold_fish: ["Carpe Dorée", "Koï Doré", "Carpe Impériale d'Or"],
  puff_ball: ["Boule-Flamme", "Sphère-Flamme", "Météore Ardent"],
  spotcap: ["Champi-Tache", "Bolet-Tache", "Archibolet Forestier"],
  sprout_toad: ["Crapaud-Bourgeon", "Crapaud-Liane", "Colosse Bourgeonnant"],
  tar_slime: ["Gluant-Goudron", "Gluant-Bitume", "Grand Gluant d'Obsidienne"],
  bumble: ["Bourdon-Or", "Bourdon Royal", "Empereur Bourdon-Or"],
  buzz_bee: ["Abeille-Vif", "Guêpe-Éclair", "Reine Dard-Vif"],
  crystal_shell: ["Coquille Cristal", "Carapace de Quartz", "Bastion Cristallin"],
  dream_grub: ["Larve-Songe", "Chrysalide-Songe", "Chimère Onirique"],
  lantern_bug: ["Luciole-Lanterne", "Scarabée-Phare", "Astreluisant"],
  leaf_beetle: ["Scarabée-Feuille", "Scarabée-Canopée", "Dynaste Sylvestre"],
  stone_slug: ["Limace-Pierre", "Limace-Granit", "Gastéropode Basalte"],
  bush_kid: ["Ptit-Buisson", "Esprit-Buisson", "Seigneur des Haies"],
  coral_bloom: ["Corail-Fleur", "Corail-Corolle", "Récif Florissant"],
  ice_block: ["Glaçonnet", "Bloc Boréal", "Monolithe de Givre"],
  leaf_sprout: ["Pousse-Feuille", "Jeune Pousse Vive", "Sylvestre Florissant"],
  little_oak: ["Chêneau", "Chêne Vigoureux", "Gardien Chêne-Cœur"],
  pebble_golem: ["Cailloulin", "Golem de Galets", "Colosse de Pierres"],
  petal_bloom: ["Bourgeon-Pétale", "Corolle Radieuse", "Fleur Souveraine"],
  rock_pile: ["Tas-de-Roc", "Cairn Vivant", "Bastion Rocheux"],
  stone_kid: ["Ptit-Roc", "Garde-Roc", "Champion de Granit"],
  toaster_bot: ["Grille-Bot", "Fourno-Bot", "Automate Pyroforge"],
  blush_chick: ["Poussin Braise", "Faucon-Braise", "Rapace Écarlate"],
  sky_duck: ["Canard-Ciel", "Cygne-Azur", "Albatros Céleste"],
  // --- RANK E ---
  big_frog: ["Grosse Rainette", "Rainette Géante", "Titan Batracien"],
  bubble_seal: ["Phoque-Bulle", "Otarie-Écume", "Morse des Tempêtes"],
  citrus_bunny: ["Lapin-Agrume", "Lièvre-Mandarine", "Lapin Hespéridé"],
  comet_kit: ["Chaton-Comète", "Félin-Comète", "Panthère Météore"],
  coral_pup: ["Chiot-Corail", "Chien-Récif", "Molosse Corallien"],
  drill_mole: ["Taupe-Foreuse", "Taupe-Trépan", "Excavateur Sismique"],
  ember_hedgehog: ["Hérisson-Braise", "Porc-Épic Braise", "Hérisson Volcanique"],
  fang_bat: ["Chauve-Croc", "Vampire-Croc", "Chiroptère Sanguin"],
  ruby_fish: ["Poisson Rubis", "Espadon Rubis", "Squale Grenat"],
  lake_turtle: ["Tortue des Lacs", "Tortue-Lagune", "Chélonien des Lacs"],
  river_newt: ["Triton Rivière", "Salamandre Fluviale", "Vouivre des Rivières"],
  sea_pony: ["Hippocampe Royal", "Destrier des Mers", "Étalon Océanique"],
  candle_trio: ["Trio-Cierge", "Candélabre Maudit", "Brasero Spectral"],
  frost_imp: ["Diablotin Givré", "Démon du Givre", "Archidiablotin Polaire"],
  jester_imp: ["Bouffon d'Ombre", "Arlequin d'Ombre", "Fou des Ténèbres"],
  splash_imp: ["Lutin Éclabousse", "Démon des Embruns", "Sorcier des Vagues"],
  flame_blob: ["Gluant Ardent", "Gluant Magma", "Grand Gluant Solaire"],
  gloomcap: ["Champi-Sombre", "Mycète-Crépuscule", "Seigneur Sporesombre"],
  hail_sprite: ["Esprit Grêlon", "Esprit-Blizzard", "Archiesprit Grêle"],
  lily_frog: ["Grenouille-Lys", "Rainette-Nymphéa", "Reine des Nénuphars"],
  pixie_puff: ["Puff-Lutin", "Nuée-Féerique", "Archilutin Brumeux"],
  polka_cap: ["Champi-Pois", "Champi-Opale", "Bolet Fantasque"],
  toadstool: ["Crapaud-Champi", "Crapaud-Bolet", "Vénérable Mycétoad"],
  antenna_bug: ["Insecte-Antenne", "Mante-Antenne", "Empereur Sensoriel"],
  glow_bug: ["Scarabée-Lueur", "Scarabée-Aurore", "Dynaste Luminescent"],
  helm_crab: ["Crabe-Heaume", "Crabe-Cuirasse", "Chevalier Crustacé"],
  shell_beetle: ["Scarabée-Carapace", "Scarabée-Pavois", "Forteresse Coléoptère"],
  spike_slug: ["Limace-Épine", "Limace-Stalactite", "Gastéropode Acéré"],
  venom_slug: ["Limace Venin", "Limace-Miasme", "Seigneur Toxique"],
  box_bot: ["Cubo-Bot", "Mécacube Blindé", "Forteresse Cubique"],
  cactus_pal: ["Ptit-Cactus", "Cactus-Hallebarde", "Saguaro Guerrier"],
  clay_golem: ["Golem d'Argile", "Golem de Terre Cuite", "Colosse d'Ocre"],
  ice_lotus: ["Lotus Givré", "Lotus Boréal", "Fleur du Glacier"],
  pink_bloom: ["Fleur Rosée", "Rose Épanouie", "Impératrice Florale"],
  spell_book: ["Grimoire Vivant", "Codex Arcanique", "Archigrimoire Vivant"],
  leaf_parrot: ["Perruche-Feuille", "Ara-Feuillage", "Quetzal d'Émeraude"],
  petal_fairy: ["Fée Pétale", "Sylphide Pétale", "Reine des Pétales"],
  petal_sprite: ["Esprit Pétale", "Esprit-Corolle", "Nymphe Printanière"],
  wing_fairy: ["Fée Ailée", "Sylphe Ailé", "Archifée Zéphyr"],
  // --- RANK D ---
  blossom_deer: ["Biche-Floraison", "Cerf-Floraison", "Monarque Printanier"],
  burrow_bear: ["Ourson-Terrier", "Ours-Excavateur", "Grizzli des Failles"],
  ember_boar: ["Sanglier-Braise", "Verrat-Magma", "Béhémoth de Braise"],
  horned_fawn: ["Faon Cornu", "Brocard Cornu", "Cerf des Clairières"],
  reef_puffer: ["Poisson-Globe Récif", "Globe-Corail", "Léviathan Épineux"],
  sun_cub: ["Lionceau Solaire", "Lion Solaire", "Roi-Lion Hélios"],
  tiger_cub: ["Tigreau-Éclair", "Tigre-Éclair", "Smilodon Foudroyant"],
  coral_seahorse: ["Hippocampe Corail", "Dragon-Corail", "Hippocampe Impérial"],
  wave_lizard: ["Lézard-Vague", "Iguane-Houle", "Drake des Marées"],
  amethyst_imp: ["Diablotin Améthyste", "Démon Améthyste", "Duc Améthyste"],
  frost_wisp: ["Feu-Follet Glacé", "Flamme Boréale", "Feu-Follet Glacial"],
  leaf_witch: ["Sorcière-Feuille", "Enchanteresse-Feuille", "Archisorcière Sylvestre"],
  pale_ghoul: ["Goule Pâle", "Goule Blafarde", "Seigneur Charognard"],
  patch_bear: ["Ours-Poupée", "Ours-Effigie", "Poupée Maudite Géante"],
  pink_imp: ["Diablotin Rosé", "Démon Carmoisin", "Prince Diablotin Rosé"],
  pumpkin_imp: ["Lutin Citrouille", "Jack-Citrouille", "Roi des Citrouilles"],
  thorn_imp: ["Lutin Ronce", "Démon des Ronces", "Seigneur Épineux"],
  watcher_eye: ["Œil Guetteur", "Œil Omniscient", "Orbe Scrutateur"],
  cap_toad: ["Crapaud-Chapeau", "Crapaud-Chapelet", "Patriarche Fongique"],
  frost_axolotl: ["Axolotl Polaire", "Axolotl Boréal", "Dragonnet des Glaces"],
  jelly_squid: ["Calmar-Méduse", "Calmar-Opale", "Archicalmar Astral"],
  lilac_octo: ["Poulpe Lilas", "Poulpe Améthyste", "Souverain Lilas"],
  lily_toad: ["Crapaud-Nénuphar", "Crapaud-Lotus", "Sage des Marais"],
  pink_octo: ["Pieuvre Rosée", "Pieuvre Corail", "Matriarche Rosée"],
  rain_cloud: ["Nuage d'Orage", "Cumulus Orageux", "Tempête Vivante"],
  shell_toad: ["Crapaud-Coquille", "Crapaud-Bastion", "Chélonien Batracien"],
  spore_jelly: ["Méduse-Spore", "Méduse-Mycelium", "Hydre Sporifère"],
  bloom_beetle: ["Scarabée-Fleur", "Scarabée-Nectar", "Hercule Floraison"],
  dream_moth: ["Papillon-Rêve", "Phalène-Songe", "Souverain Onirique"],
  miner_crab: ["Crabe-Mineur", "Crabe-Piocheur", "Foreur Crustacé"],
  pirate_crab: ["Crabe Pirate", "Crabe Flibustier", "Capitaine Pince-Fer"],
  sand_worm: ["Ver des Sables", "Ver des Dunes", "Léviathan Sablonneux"],
  boulder_den: ["Antre-Rocher", "Caverne-Rocher", "Citadelle de Pierre"],
  gear_face: ["Rouage-Masque", "Masque-Engrenage", "Horloge Vivante"],
  ice_shard: ["Éclat de Glace", "Prisme de Glace", "Obélisque Polaire"],
  snowman: ["Bonhomme Polaire", "Colosse de Neige", "Empereur des Neiges"],
  dusk_crow: ["Corbeau Crépuscule", "Corbeau de Minuit", "Corneille Crépusculaire"],
  flamingo: ["Flamant Rose", "Flamant Écarlate", "Phénicoptère Royal"],
  hornbill: ["Calao Doré", "Calao Solaire", "Grand Calao d'Or"],
  rose_parrot: ["Perroquet Rubis", "Ara Rubis", "Grand Ara Cramoisi"],
  // --- RANK C ---
  star_sprite: ["Esprit Stellaire", "Esprit Astral", "Constellation Vivante"],
  antler_deer: ["Cerf des Neiges", "Grand Cerf Boréal", "Monarque des Neiges"],
  bubble_whale: ["Baleine-Bulle", "Cétacé-Écume", "Baleine des Nuages"],
  cactus_elk: ["Élan-Cactus", "Grand Élan-Cactus", "Souverain du Désert"],
  dusk_fox: ["Renard Crépuscule", "Renard de Minuit", "Kitsune Crépusculaire"],
  ember_bear: ["Ours de Braise", "Grizzli Magmatique", "Ursa Pyrique"],
  hex_cat: ["Chat Maléfique", "Félin Maléfique", "Matou Occulte"],
  horn_fox: ["Renard Cornu", "Renard des Cimes", "Goupil Couronné"],
  ninja_cat: ["Félin Ninja", "Félin Shinobi", "Maître Ombre-Griffe"],
  purple_bull: ["Taureau Pourpre", "Minotaure Pourpre", "Taureau d'Améthyste"],
  ribbon_fox: ["Renard-Ruban", "Renard-Soie", "Goupil Enchanté"],
  rock_rhino: ["Rhino-Granit", "Rhino-Basalte", "Mastodonte Rocheux"],
  sky_dolphin: ["Dauphin Céleste", "Dauphin des Nuées", "Orque Céleste"],
  spike_puffer: ["Poisson-Épine", "Sphère-Hérissée", "Mine Abyssale"],
  sun_cat: ["Chat Solaire", "Félin Hélios", "Panthère Solaire"],
  volt_fox: ["Renard-Volt", "Renard-Foudre", "Goupil Électrique"],
  yeti_cub: ["Yéti Boréal", "Yéti des Glaciers", "Seigneur Yéti Boréal"],
  dune_snake: ["Vipère des Dunes", "Cobra des Dunes", "Basilic du Désert"],
  grass_dino: ["Dino-Herbe", "Raptor-Canopée", "Tyrannosaure Sylvestre"],
  moss_croc: ["Croco-Mousse", "Caïman-Mousse", "Sobek des Marais"],
  moss_turtle: ["Tortue Moussu", "Tortue-Forêt", "Île-Tortue Vivante"],
  pink_drake: ["Draconet Rosé", "Vouivre Rosée", "Dragonnet Quartz"],
  shell_turtle: ["Tortue-Blindée", "Tortue-Forteresse", "Cuirassé Chélonien"],
  venom_coil: ["Serpent-Venin", "Mamba-Venin", "Hydre Venimeuse"],
  cyclops_octo: ["Poulpe Cyclope", "Poulpe Œil-Unique", "Titan Cyclopéen"],
  flame_spirit: ["Esprit de Flamme", "Génie des Flammes", "Archiesprit Igné"],
  grin_pumpkin: ["Citrouille Hilare", "Citrouille Sinistre", "Seigneur Samhain"],
  orb_bot: ["Orbe de Mercure", "Orbe d'Argent Vif", "Sphère d'Adamante"],
  thunder_puff: ["Nuage-Foudre", "Nuage-Tempête", "Cyclone Foudroyant"],
  witchcap: ["Champi-Sorcier", "Mycète-Sorcier", "Archimage Fongique"],
  abyss_crab: ["Crabe Abyssal", "Crabe des Fosses", "Seigneur des Abysses"],
  crystal_crab: ["Crabe de Cristal", "Crabe-Diamant", "Empereur de Cristal"],
  frost_spider: ["Araignée Boréale", "Mygale Boréale", "Veuve des Glaces"],
  clockwork: ["Automate Horloge", "Automate Chronos", "Mécanisme Impérial"],
  crystal_rock: ["Roche Cristalline", "Géode Vivante", "Titan de Quartz"],
  moss_golem: ["Golem Moussu", "Golem Sylvestre", "Gardien des Ruines"],
  root_treant: ["Tréant-Racine", "Tréant Séculaire", "Patriarche des Racines"],
  vine_brute: ["Brute-Liane", "Colosse-Liane", "Titan Végétal"],
  plum_owl: ["Hibou Prune", "Chouette Améthyste", "Grand-Duc Nocturne"],
  sun_bird: ["Oiseau Solaire", "Aigle Solaire", "Oiseau de l'Aube"],
  // --- RANK B ---
  aqua_triton: ["Triton des Mers", "Seigneur Triton", "Poséidon des Abysses"],
  sunburst: ["Éclat Solaire", "Nova Solaire", "Supernova Radieuse"],
  thunder_sprite: ["Esprit-Foudre", "Archiesprit Foudre", "Incarnation d'Éclair"],
  armor_shark: ["Requin Cuirassé", "Mégalodon Cuirassé", "Léviathan Blindé"],
  bone_wolf: ["Loup-Squelette", "Loup d'Ossements", "Cerbère Squelettique"],
  iron_cat: ["Félin de Fer", "Panthère d'Acier", "Smilodon de Fer"],
  reef_shark: ["Requin des Récifs", "Grand Requin Récifal", "Roi des Squales"],
  sand_tiger: ["Tigre des Sables", "Smilodon des Sables", "Empereur des Dunes"],
  frost_stego: ["Stégo-Glace", "Stégosaure Polaire", "Titan de Givre"],
  moss_drake: ["Draconet-Mousse", "Vouivre Moussue", "Dragon d'Émeraude"],
  pearl_serpent: ["Serpent de Perle", "Serpent Nacré", "Dragon de Perle"],
  plum_drake: ["Draconet Prune", "Vouivre Prune", "Dragon Améthyste"],
  tide_drake: ["Draconet-Marée", "Vouivre des Marées", "Dragon Océanique"],
  bat_witch: ["Sorcière-Chauve", "Enchanteresse Nocturne", "Reine des Vampires"],
  hex_witch: ["Sorcière Maléfice", "Archisorcière Occulte", "Souveraine des Maléfices"],
  phantom_flame: ["Flamme Fantôme", "Brasier Fantôme", "Seigneur des Feux-Follets"],
  rose_ogre: ["Ogre Carmin", "Ogre Sanglant", "Seigneur Ogre Carmin"],
  shade_bandit: ["Bandit d'Ombre", "Assassin d'Ombre", "Roi des Voleurs Nocturnes"],
  soul_flame: ["Flamme d'Âme", "Brasier d'Âmes", "Phénix Spectral"],
  gel_slime: ["Gluant de Platine", "Roi Gluant de Platine", "Empereur de Platine"],
  lava_puff: ["Nuage de Lave", "Nuée Magmatique", "Caldeira Vivante"],
  amethyst_golem: ["Golem Améthyste", "Colosse Améthyste", "Titan de Gemme"],
  elder_tree: ["Arbre Ancien", "Arbre Millénaire", "Arbre-Monde Ancien"],
  glacier_golem: ["Golem Glacier", "Colosse des Glaciers", "Titan Polaire"],
  grove_elder: ["Sage du Bosquet", "Druide du Bosquet", "Archisage Sylvestre"],
  old_oak: ["Vieux Chêne", "Chêne Patriarche", "Roi-Chêne Immortel"],
  shell_brute: ["Brute Carapace", "Colosse Carapace", "Mastodonte Blindé"],
  tank_bot: ["Tank-Automate", "Char-Automate", "Dreadnought Mécanique"],
  angel_owl: ["Hibou Angélique", "Hibou Séraphique", "Archihibou Céleste"],
  shield_owl: ["Chouette-Écu", "Chouette-Égide", "Grand-Duc Bastion"],
  storm_cloud: ["Nuage Boréal", "Tempête Boréale", "Ouragan Souverain"],
  thunderhead: ["Cumulus Tonnerre", "Supercellule Foudre", "Titan des Orages"],
  // --- RANK A ---
  leaf_kid: ["Esprit-Feuillage", "Esprit de la Forêt", "Avatar de la Canopée"],
  many_eyes: ["Œil Multiple", "Myriade Oculaire", "Abîme aux Cent Yeux"],
  sand_genie: ["Génie des Sables", "Djinn des Sables", "Sultan du Sirocco"],
  solar_eye: ["Œil Solaire", "Œil d'Hélios", "Astrolabe Solaire"],
  desert_camel: ["Dromadaire Royal", "Caravane Impériale", "Colosse du Sahara"],
  digger_mole: ["Taupe Colossale", "Taupe Tellurique", "Titan Souterrain"],
  dusk_whale: ["Baleine Crépuscule", "Baleine Astrale", "Léviathan du Crépuscule"],
  flower_mouse: ["Souris-Couronne", "Reine-Souris Florale", "Impératrice Couronne"],
  frost_cat: ["Lynx Polaire", "Tigre Polaire", "Souverain des Neiges"],
  grin_shark: ["Requin-Ricanant", "Mégalodon Abyssal", "Terreur des Océans"],
  halo_cat: ["Félin Auréolé", "Panthère Auréolée", "Félin Séraphique"],
  mane_hound: ["Molosse Crinière", "Cerbère Crinière", "Fenrir Souverain"],
  snow_hare: ["Lièvre Boréal", "Grand Lièvre Boréal", "Esprit du Blizzard"],
  woolly_ram: ["Bélier Titan", "Bélier des Cimes", "Aries Primordial"],
  sea_serpent: ["Serpent Céleste", "Grand Serpent Céleste", "Dragon des Nuées"],
  eye_wraith: ["Spectre Oculaire", "Spectre Omnivoyant", "Seigneur du Regard"],
  imp_lord: ["Seigneur Diablotin", "Duc des Diablotins", "Archidémon Impérial"],
  mage_ghost: ["Spectre-Mage", "Archimage Spectral", "Liche des Arcanes"],
  shadow_devil: ["Démon des Ombres", "Seigneur des Ombres", "Prince du Néant"],
  storm_wraith: ["Spectre-Tempête", "Spectre Ouragan", "Revenant des Tempêtes"],
  witch_ghost: ["Spectre-Sorcière", "Banshee Sorcière", "Reine Spectrale"],
  bloom_toad: ["Crapaud-Floraison", "Grand Crapaud Floral", "Empereur Floraison"],
  ember_puff: ["Sphère Incandescente", "Soleil Incandescent", "Cœur de Magma"],
  horn_beetle: ["Scarabée-Corne", "Scarabée-Titan", "Empereur Scarabée"],
  ancient_oak: ["Chêne Millénaire", "Chêne Primordial", "Yggdrasil Vivant"],
  magma_brute: ["Brute Magmatique", "Colosse Magmatique", "Seigneur du Volcan"],
  steel_brute: ["Brute d'Acier", "Colosse d'Acier", "Juggernaut de Fer"],
  dusk_bat: ["Vampire Crépuscule", "Seigneur Vampire", "Nosferatu Crépusculaire"],
  pirate_penguin: ["Manchot Corsaire", "Amiral Manchot", "Empereur Corsaire"],
  // --- RANK S ---
  kitsune: ["Kitsune Flamboyant", "Kitsune Neuf-Queues", "Divinité Kitsune Ignée"],
  pegacorn: ["Pégacorne Radieux", "Pégacorne Céleste", "Alicorne Astrale"],
  prism_beast: ["Bête Prismatique", "Chimère Prismatique", "Avatar du Prisme"],
  star_fairy: ["Fée Stellaire", "Archifée Stellaire", "Reine des Étoiles"],
  void_star: ["Étoile du Néant", "Singularité du Néant", "Astéroïde Abyssal"],
  bloom_stag: ["Cerf Floraison", "Grand Cerf Floraison", "Roi-Cerf Éternel"],
  flame_fawn: ["Faon de Braise", "Cerf de Braise", "Monarque Incandescent"],
  forest_stag: ["Cerf Sylvestre", "Gardien Sylvestre", "Esprit-Cerf Primordial"],
  glacier_beast: ["Bête Glaciaire", "Béhémoth Glaciaire", "Souverain du Pergélisol"],
  grove_bear: ["Ours-Bosquet", "Grand Ours-Bosquet", "Titan des Forêts"],
  shadow_wolf: ["Loup d'Ombre", "Fenrir d'Ombre", "Loup de l'Éclipse"],
  thunder_wolf: ["Loup-Tonnerre", "Raiju-Tonnerre", "Loup de la Foudre"],
  toxic_beast: ["Bête Venimeuse", "Chimère Venimeuse", "Béhémoth Pestilentiel"],
  reef_dragon: ["Dragon Récifal", "Grand Dragon Récifal", "Empereur des Coraux"],
  bone_knight: ["Chevalier d'Os", "Paladin d'Os", "Seigneur Squelette"],
  gloom_bun: ["Lapin-Cauchemar", "Bête-Cauchemar", "Terreur Onirique"],
  gloom_ghost: ["Spectre Funèbre", "Faucheur Funèbre", "Seigneur des Limbes"],
  spirit_candle: ["Cierge Maudit", "Flamme Maudite", "Archicierge d'Outre-Tombe"],
  bubble_slime: ["Roi Bulle-Gluant", "Empereur Bulle-Gluant", "Souverain d'Écume"],
  snow_puff: ["Flocon Royal", "Flocon Impérial", "Cœur de l'Hiver"],
  toad_king: ["Roi Crapaud", "Empereur Crapaud", "Monarque des Marais"],
  spider_mech: ["Arachno-Méca", "Tarentule Mécanique", "Arachno-Colosse"],
  swirl_snail: ["Colimaçon Titan", "Nautile Titan", "Spirale Primordiale"],
  giant_bloom: ["Fleur Titane", "Rafflesia Titane", "Impératrice Botanique"],
  mech_golem: ["Golem Mécanique", "Titan Mécanique", "Exosquelette Divin"],
  crest_penguin: ["Manchot Impérial", "Roi Manchot Impérial", "Empereur Antarctique"],
  // --- RANK SS ---
  amanita: ["Roi Amanite", "Empereur Amanite", "Divinité Mycélienne"],
  kraken: ["Kraken Abyssal", "Grand Kraken Abyssal", "Maître des Fosses"],
  moon_sprite: ["Souverain Lunaire", "Archonte Lunaire", "Divinité Sélène"],
  inferno_fox: ["Goupil-Brasier", "Kitsune Infernal", "Avatar du Brasier"],
  frost_wyvern: ["Wyverne Boréale", "Grand Wyverne Boréal", "Dragon-Roi des Glaces"],
  night_drake: ["Drac-Éclipse", "Dragon de l'Éclipse", "Bahamut Nocturne"],
  sea_dragon: ["Léviathan Azur", "Grand Léviathan Azur", "Souverain des Océans"],
  hooded_wraith: ["Faucheur Spectral", "Archifaucheur Spectral", "Avatar de la Mort"],
  granite_golem: ["Colosse Granitique", "Titan Granitique", "Atlas de Pierre"],
  iron_knight: ["Paladin d'Acier", "Archipaladin d'Acier", "Souverain d'Aégis"],
  griffin: ["Griffon Céleste", "Archigriffon Céleste", "Roi des Cieux"],
  phoenix: ["Phénix Solaire", "Phénix Immortel", "Avatar Solaire Suprême"]
};

function getEvo1RequiredLevel(monOrSpecies) {
  const spId = typeof monOrSpecies === "string"
    ? monOrSpecies
    : (monOrSpecies && monOrSpecies.speciesId) || null;
  const sp = (spId && typeof MONSTER_DB !== "undefined") ? MONSTER_DB[spId] : (monOrSpecies && monOrSpecies.rank ? monOrSpecies : null);
  const rank = (sp && sp.rank) || "F";
  const rankBase = { F: 23, E: 24, D: 25, C: 25, B: 26, A: 26, S: 27, SS: 28 };
  let req = rankBase[rank] !== undefined ? rankBase[rank] : 25;

  if (sp && sp.base) {
    const b = sp.base;
    const sum = (b.hp || 0) / 4 + (b.mp || 0) * 0.6 + (b.atk || 0) + (b.def || 0) + (b.agi || 0);
    if (sum >= 160) req += 1;
    else if (sum < 75) req -= 1;
  }
  if (sp && sp.untameable) req += 1;
  return Math.max(22, Math.min(28, req));
}

const EVOLUTION_JEWELS = {
  evo_jewel_blue: {
    id: "evo_jewel_blue",
    name: "Joyau Bleu",
    icon: "🔵",
    ranks: ["F", "E", "D"],
    desc: "Joyau d'évolution Évo II pour les monstres de rangs F, E et D (trouvé dans la Tour d'Éveil dès l'étage 1)."
  },
  evo_jewel_red: {
    id: "evo_jewel_red",
    name: "Joyau Rouge",
    icon: "🔴",
    ranks: ["C", "B", "A"],
    desc: "Joyau d'évolution Évo II pour les monstres de rangs C, B et A (trouvé dans la Tour d'Éveil dès l'étage 10)."
  },
  evo_jewel_gold: {
    id: "evo_jewel_gold",
    name: "Joyau Doré",
    icon: "🟡",
    ranks: ["S"],
    desc: "Joyau d'évolution Évo II pour les monstres de rang S (trouvé dans la Tour d'Éveil dès l'étage 20)."
  },
  evo_jewel_prism: {
    id: "evo_jewel_prism",
    name: "Joyau Prisme-Arc",
    icon: "🌈",
    ranks: ["SS"],
    desc: "Joyau multicolore brillant pour l'Évo II des rangs SS / paliers ultimes (trouvé dans la Tour d'Éveil dès l'étage 25)."
  }
};

function getEvo2Requirement(mon) {
  const spId = typeof mon === "string" ? mon : (mon && mon.speciesId);
  const sp = (spId && typeof MONSTER_DB !== "undefined") ? MONSTER_DB[spId] : null;
  const rank = (sp && sp.rank) || "F";
  const b = (sp && sp.base) || {};
  const powerScore = (b.hp || 0) / 4 + (b.mp || 0) * 0.5 + (b.atk || 0) + (b.def || 0) + (b.agi || 0);

  let reqLv = 36;
  if (rank === "F") reqLv = 35;
  else if (rank === "E") reqLv = 36;
  else if (rank === "D") reqLv = 37;
  else if (rank === "C") reqLv = 38;
  else if (rank === "B") reqLv = 39;
  else if (rank === "A") reqLv = 41;
  else if (rank === "S") reqLv = 43;
  else if (rank === "SS") reqLv = 45;

  if (powerScore >= 180 && reqLv < 45) reqLv += 1;
  if (sp && sp.untameable && (rank === "C" || rank === "B" || rank === "A")) reqLv = Math.min(45, reqLv + 1);

  let jewelId = "evo_jewel_blue";
  let qty = 12;
  if (rank === "F") {
    jewelId = "evo_jewel_blue";
    qty = powerScore >= 85 ? 14 : 12;
  } else if (rank === "E") {
    jewelId = "evo_jewel_blue";
    qty = powerScore >= 115 ? 18 : 15;
  } else if (rank === "D") {
    jewelId = "evo_jewel_blue";
    qty = powerScore >= 145 ? 24 : 20;
  } else if (rank === "C") {
    jewelId = "evo_jewel_red";
    qty = powerScore >= 165 ? 18 : 15;
  } else if (rank === "B") {
    jewelId = "evo_jewel_red";
    qty = powerScore >= 195 ? 22 : 18;
  } else if (rank === "A") {
    jewelId = "evo_jewel_red";
    qty = sp && sp.untameable ? 26 : 22;
  } else if (rank === "S") {
    jewelId = "evo_jewel_gold";
    qty = powerScore >= 240 ? 16 : 14;
  } else if (rank === "SS") {
    jewelId = "evo_jewel_prism";
    qty = (sp && (sp.size || 1) >= 2) ? 12 : 9;
  }

  const jDef = EVOLUTION_JEWELS[jewelId] || EVOLUTION_JEWELS.evo_jewel_blue;
  return {
    reqLv,
    jewelId,
    jewelName: jDef.name,
    jewelIcon: jDef.icon,
    jewelQty: qty,
    isPrism: jewelId === "evo_jewel_prism"
  };
}

function getMonsterDisplayName(speciesId, evoStage = 0, isShiny = false) {
  const stg = Math.max(0, Math.min(2, evoStage || 0));
  const names = EVO_NAMES[speciesId];
  const baseName = names ? names[stg] : (MONSTER_DB[speciesId]?.name || speciesId);
  return baseName + (isShiny ? " ✨" : "");
}

const SPRITE_SHAPES = {
  slime: [
    "....11....",
    "...1111...",
    "..112211..",
    ".11111111.",
    ".13111131.",
    "1111111111",
    "1114444111",
    "1111111111",
    ".11111111.",
    "..111111.."
  ],
  king_slime: [
    "..4.44.4..",
    "..444444..",
    "...1111...",
    ".11122111.",
    "1131111311",
    "1111111111",
    "1114444111",
    "1111111111",
    ".11111111.",
    "..111111.."
  ],
  armor_slime: [
    "....44....",
    "...4444...",
    "..411114..",
    ".41311314.",
    "4411111144",
    "4111441114",
    "1111111111",
    "1122222211",
    ".11111111.",
    "..111111.."
  ],
  wolf: [
    ".1......1.",
    ".11....11.",
    ".11111111.",
    ".13111131.",
    ".11122111.",
    "..114411..",
    ".11111111.",
    ".11.11.11.",
    ".1..11..1.",
    "....22...."
  ],
  boar: [
    "..........",
    "..111111..",
    ".11111111.",
    "4131111314",
    "4412222144",
    ".11244211.",
    ".11111111.",
    ".11....11.",
    ".22....22.",
    ".........."
  ],
  drake: [
    "....111...",
    "...11311..",
    ".2.111114.",
    "22111221..",
    ".2111111..",
    "..111211..",
    "..111111..",
    "..11..11..",
    ".44....44.",
    ".........."
  ],
  imp: [
    ".4......4.",
    "..111111..",
    ".11311311.",
    ".11111111.",
    "2.114411.2",
    "2211111122",
    "..112211..",
    "..11..11..",
    ".11....11.",
    ".........."
  ],
  skeleton: [
    "...1111...",
    "..111111..",
    "..131131..",
    "...1441...",
    "..2.11.2..",
    ".22111122.",
    "..2.11.2..",
    "...1..1...",
    "..11..11..",
    "..2....2.."
  ],
  golem: [
    "..111111..",
    ".11111111.",
    ".13111131.",
    "1111221111",
    "1111111111",
    "1121111211",
    "11.1111.11",
    "...1111...",
    "..11..11..",
    "..22..22.."
  ],
  knight: [
    "...4444...",
    "..111111..",
    "..133331..",
    "..111111..",
    "4.211112.2",
    "4221441222",
    "4..1111...",
    "...1111...",
    "..11..11..",
    "..22..22.."
  ],
  griffin: [
    ".2..44..2.",
    "2211111122",
    "2113443112",
    ".11144111.",
    "..111111..",
    ".11222211.",
    ".11111111.",
    "..11..11..",
    "..44..44..",
    ".........."
  ],
  dragon: [
    "2..1111..2",
    "22.1313.22",
    "2211111122",
    "2111441112",
    ".11222211.",
    "..112211..",
    ".11111111.",
    ".11.11.11.",
    ".44.11.44.",
    "....11...."
  ],
  gargoyle: [
    "22......22",
    "211.44.112",
    "2113113112",
    ".11111111.",
    "..112211..",
    "..111111..",
    ".111..111.",
    ".11....11.",
    ".4......4.",
    ".........."
  ],
  behemoth: [
    "4..1111..4",
    "4411111144",
    ".11311311.",
    "1111221111",
    "1111441111",
    "1111111111",
    "11.1111.11",
    "11.1111.11",
    "...2222...",
    "..22..22.."
  ],
  archdemon: [
    "4.4....4.4",
    ".41111114.",
    "2113113112",
    "2111441112",
    "2212222122",
    ".21111112.",
    "..114411..",
    ".111..111.",
    ".11....11.",
    ".44....44."
  ],
  voidlord: [
    "4.444444.4",
    ".41111114.",
    "2133113312",
    "2111441112",
    "2211221122",
    "4214444124",
    ".21111112.",
    "..112211..",
    ".111..111.",
    "44......44"
  ],
  bird: [
    "....11....",
    "...1131...",
    "2..11114..",
    "22111111..",
    "22211221..",
    ".221111...",
    "...1111...",
    "....11....",
    "...4..4...",
    ".........."
  ],
  insect: [
    ".4......4.",
    "..4.11.4..",
    ".22111122.",
    "22.1313.22",
    "...1111...",
    "..112211..",
    ".4.1111.4.",
    "4..1221..4",
    "..4....4..",
    ".........."
  ],
  bat: [
    "..1....1..",
    "..11..11..",
    "2.111111.2",
    "2213113122",
    "2211441122",
    "2.111111.2",
    "...1221...",
    "....11....",
    "...4..4...",
    ".........."
  ],
  plant: [
    "...4224...",
    "..424424..",
    "...4224...",
    "....11....",
    ".22.11.22.",
    "2221111222",
    "...1313...",
    "...1111...",
    "..111111..",
    ".11111111."
  ],
  spirit: [
    "....22....",
    "...2112...",
    "..111111..",
    ".11311311.",
    ".11144111.",
    "..111111..",
    "...1111...",
    "....111...",
    ".....11...",
    "......1..."
  ],
  spider: [
    "..........",
    ".4..11..4.",
    "4.111111.4",
    ".11333311.",
    "4111221114",
    ".11122111.",
    "4.111111.4",
    ".4..44..4.",
    "4........4",
    ".........."
  ],
  serpent: [
    "...111....",
    "..11314...",
    "..111144..",
    "...111....",
    "....111...",
    "...11211..",
    "..112211..",
    "...1111...",
    "....1111..",
    ".....111.."
  ],
  crab: [
    ".44....44.",
    "424....424",
    ".4..11..4.",
    "..111111..",
    ".11311311.",
    "1111221111",
    "4.111111.4",
    "4..1111..4",
    "4........4",
    ".........."
  ]
};

function renderMonsterSVG(speciesId, size = 56, silhouette = false, isShiny = false, evoStage = 0) {
  if (!speciesId) return "";
  const stg = Math.max(0, Math.min(2, evoStage || 0));
  const ms = (typeof window !== "undefined" && window.MonsterSprites) ? window.MonsterSprites : null;
  if (ms && typeof ms.renderDomMarkup === "function") {
    const domMarkup = ms.renderDomMarkup(speciesId, {
      size,
      silhouette: Boolean(silhouette),
      isShiny: Boolean(isShiny),
      evoStage: stg
    });
    if (domMarkup) return domMarkup;
  }
  const sp = MONSTER_DB[speciesId];
  if (!sp) return "";
  const spriteKey = SPRITE_SHAPES[sp.sprite] ? sp.sprite : "slime";
  const shape = SPRITE_SHAPES[spriteKey];
  const pal = sp.palette;
  const scaledSize = Math.round(size * (EVO_CONFIG[stg]?.sizeScale || 1));
  const occupied = (x, y) => y >= 0 && y < shape.length && x >= 0 && x < shape[y].length && shape[y][x] !== ".";
  const shadeColor = (hex, amount) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v =>
      Math.max(0, Math.min(255, Math.round(v + (amount >= 0 ? (255 - v) * amount : v * amount))))
    );
    return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  };
  const isFacialAccent4 = (x, y) => {
    if (spriteKey === "slime" || spriteKey === "wolf" || spriteKey === "skeleton" || spriteKey === "spirit" || spriteKey === "bat") {
      return true;
    }
    if (spriteKey === "king_slime" && y >= 5) return true;
    if ((spriteKey === "imp" || spriteKey === "boar" || spriteKey === "dragon" || spriteKey === "archdemon" || spriteKey === "behemoth" || spriteKey === "voidlord") && y >= 3 && y <= 5 && x >= 3 && x <= 6) {
      return true;
    }
    return false;
  };
  const isContiguousEye = (x, y) =>
    (x > 0 && shape[y][x - 1] === "3") || (x + 1 < shape[y].length && shape[y][x + 1] === "3");

  let hasTopRow0 = false;
  let hasTopRow1 = false;
  for (let x = 2; x <= 7; x++) {
    if (occupied(x, 0)) hasTopRow0 = true;
    if (occupied(x, 1)) hasTopRow1 = true;
  }

  let rects = "";
  let contour = "";
  let eyes = "";
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      const ch = shape[y][x];
      if (ch === ".") continue;
      let fill = silhouette ? "#1e293b" : (pal[ch] || "#ffffff");
      if (!silhouette) {
        if (y >= 6) fill = shadeColor(fill, -0.28);
        else if (y <= 2) fill = shadeColor(fill, 0.16);
        if (stg === 1 && ch === "2") fill = "#7dd3fc";
        if (stg === 2 && ch === "4" && !isFacialAccent4(x, y)) fill = "#fde047";
      }
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
      if (!occupied(x, y - 1)) contour += `M${x},${y}h1`;
      if (!occupied(x + 1, y)) contour += `M${x + 1},${y}v1`;
      if (!occupied(x, y + 1)) contour += `M${x + 1},${y + 1}h-1`;
      if (!occupied(x - 1, y)) contour += `M${x},${y + 1}v-1`;
      if (!silhouette && ch === "3") {
        if (!isContiguousEye(x, y)) {
          eyes += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.34" fill="#f8fafc"/>` +
            `<circle cx="${x + 0.53}" cy="${y + 0.51}" r="0.21" fill="${isShiny ? "#0891b2" : "#1d4ed8"}"/>` +
            `<circle cx="${x + 0.58}" cy="${y + 0.44}" r="0.09" fill="#ffffff"/>`;
        } else if (x === 0 || shape[y][x - 1] !== "3") {
          let runLen = 1;
          while (x + runLen < shape[y].length && shape[y][x + runLen] === "3") runLen++;
          const visorGlow = isShiny ? "#22d3ee" : (pal[3] || "#38bdf8");
          const visorCore = shadeColor(visorGlow, 0.55);
          eyes += `<rect x="${(x + 0.08).toFixed(2)}" y="${(y + 0.22).toFixed(2)}" width="${(runLen - 0.16).toFixed(2)}" height="0.56" rx="0.18" fill="#0f172a"/>` +
            `<rect x="${(x + 0.18).toFixed(2)}" y="${(y + 0.34).toFixed(2)}" width="${(runLen - 0.36).toFixed(2)}" height="0.32" rx="0.12" fill="${visorGlow}"/>` +
            `<rect x="${(x + 0.28).toFixed(2)}" y="${(y + 0.39).toFixed(2)}" width="${Math.max(0.25, runLen - 0.56).toFixed(2)}" height="0.14" rx="0.06" fill="${visorCore}"/>`;
        }
      }
    }
  }

  let evolution = "";
  const useTopHeadroom = !silhouette && stg === 2 && (hasTopRow0 || hasTopRow1);
  if (!silhouette && stg === 1) {
    evolution = `<path d="M2.1 2.2L2.7 0.7L3.5 2.1M6.5 2.1L7.3 0.7L7.9 2.2" fill="none" stroke="#182030" stroke-width=".34" stroke-linejoin="miter"/><path d="M2.7 1.4L3.1 2.1M7.3 1.4L6.9 2.1" stroke="#7dd3fc" stroke-width=".3"/>`;
  } else if (!silhouette && stg === 2) {
    if (spriteKey === "king_slime") {
      evolution = `<path d="M2.2 -0.35L3.1 -1.15L4.1 -0.6L5 -1.55L5.9 -0.6L6.9 -1.15L7.8 -0.35Z" fill="#fbbf24" stroke="#182030" stroke-width=".18" stroke-linejoin="miter"/><path d="M4.45 -0.85L5 -1.42L5.55 -0.85L5 -0.35Z" fill="#fef3c7" stroke="#182030" stroke-width=".10"/><path d="M.6 6.8Q.1 4.8 1.2 3.7M9.4 6.8Q9.9 4.8 8.8 3.7" fill="none" stroke="#fbbf24" stroke-width=".24" stroke-linecap="square"/>`;
    } else {
      const crownShiftY = hasTopRow0 ? -1.85 : (hasTopRow1 ? -0.95 : 0);
      evolution = `<g transform="translate(0,${crownShiftY})"><path d="M1.6 1.95L2.2 0.75L3.1 1.35L4.15 0.25L5 1.15L5.85 0.25L6.9 1.35L7.8 0.75L8.4 1.95Z" fill="#fbbf24" stroke="#182030" stroke-width=".20" stroke-linejoin="miter"/><path d="M4.35 0.95L5 0.32L5.65 0.95L5 1.62Z" fill="#fef3c7" stroke="#182030" stroke-width=".11"/></g><path d="M.6 6.8Q.1 4.8 1.2 3.7M9.4 6.8Q9.9 4.8 8.8 3.7" fill="none" stroke="#fbbf24" stroke-width=".24" stroke-linecap="square"/>`;
    }
  }

  let shinyStars = "";
  if (!silhouette && isShiny) {
    const starColor = "#facc15";
    shinyStars = `<path d="M1.1 4.1v.8M.7 4.5h.8M8.8 5.2v.9M8.35 5.65h.9M7.9 1.2v.65M7.58 1.52h.65" stroke="${starColor}" stroke-width=".28" stroke-linecap="square"/><rect x="1.25" y="7.5" width=".35" height=".35" fill="#67e8f9"/>`;
  }

  const classes = ["pixel-art"];
  if (!silhouette && isShiny) classes.push("shiny-sprite");
  if (!silhouette && stg === 1) classes.push("evo-stage-1");
  if (!silhouette && stg === 2) classes.push("evo-stage-2");
  const aura = !silhouette && stg === 2
    ? `<path d="M5 .55L9.1 5L5 9.35L.9 5Z" fill="none" stroke="#fbbf24" stroke-width=".16" opacity=".55"/>`
    : "";
  const viewBox = useTopHeadroom ? "-0.9 -1.75 11.8 11.8" : "0 0 10 10";
  const svgMarkup = `<svg class="${classes.join(" ")}" width="${scaledSize}" height="${scaledSize}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${aura}${rects}<path d="${contour}" fill="none" stroke="#182030" stroke-width=".16" stroke-linecap="square" stroke-linejoin="miter"/>${eyes}${evolution}${shinyStars}</svg>`;
  if (ms && typeof ms.renderReactiveSlot === "function") {
    const reactiveMarkup = ms.renderReactiveSlot(speciesId, {
      size,
      silhouette: Boolean(silhouette),
      isShiny: Boolean(isShiny),
      evoStage: stg,
      fallbackHtml: svgMarkup
    });
    if (reactiveMarkup) return reactiveMarkup;
  }
  return svgMarkup;
}
/* ============================================================================
   2. ELEMENTS, FAMILY TRAITS, ITEMS, AWAKENING RELICS & EQUIPMENT FORGE
   ============================================================================ */
const ELEMENTS = {
  phys: { id: "phys", name: "Physique", icon: "⚔️", color: "text-slate-200" },
  fire: { id: "fire", name: "Feu", icon: "🔥", color: "text-orange-400" },
  ice: { id: "ice", name: "Glace", icon: "❄️", color: "text-cyan-300" },
  thunder: { id: "thunder", name: "Foudre", icon: "⚡", color: "text-yellow-300" },
  light: { id: "light", name: "Lumière", icon: "☀️", color: "text-amber-200" },
  dark: { id: "dark", name: "Ténèbres", icon: "🌑", color: "text-purple-400" }
};

const FAMILY_TRAITS = {
  "Gluant": { id: "fam_slime", name: "Élasticité", desc: "Esquive +10% et +15% soins reçus." },
  "Bête": { id: "fam_beast", name: "Instinct Sauvage", desc: "+15% taux de Critique." },
  "Dragon": { id: "fam_dragon", name: "Sang Draconique", desc: "+12% dégâts de Souffle & Élémentaires." },
  "Démon": { id: "fam_demon", name: "Malice", desc: "+15% dégâts sur les Faiblesses." },
  "Matière": { id: "fam_matter", name: "Carapace", desc: "-12% dégâts physiques subis." },
  "Oiseau": { id: "fam_bird", name: "Plumes Vives", desc: "+12% AGI et +10% Esquive." },
  "Insecte": { id: "fam_bug", name: "Essaim", desc: "+15% dégâts physiques et +10% Critique." },
  "???": { id: "fam_void", name: "Transcendance", desc: "+8% toutes stats en combat." }
};

const LEADER_ARCHETYPES = {
  striker: { id: "striker", name: "Assaut", icon: "⚔️", desc: "Aura Chef : +15% ATK à toute l'équipe." },
  guardian: { id: "guardian", name: "Bastion", icon: "🛡️", desc: "Aura Chef : +15% DEF & Soins à toute l'équipe." },
  swift: { id: "swift", name: "Célérité", icon: "💨", desc: "Aura Chef : +15% AGI à toute l'équipe." }
};


const FORGE_MATERIALS = {
  forge_shard: {
    id: "forge_shard",
    name: "Éclat de Forge",
    icon: "🔩",
    rarity: "common",
    desc: "Matériau de forge régulier trouvé dans les coffres pour renforcer les équipements (+1 à +6)."
  },
  forge_core: {
    id: "forge_core",
    name: "Noyau de Forge",
    icon: "💠",
    rarity: "rare",
    desc: "Matériau de forge rare (coffres de gardien & boss déjà vaincus) requis pour les hauts rangs (+7 à +10)."
  },
  mat_griffon_plume: {
    id: "mat_griffon_plume",
    name: "Plume du Griffon",
    icon: "🪶",
    rarity: "regional",
    regionId: "prairie",
    equipmentId: "eq_griffon_plume",
    desc: "Matériau exclusif des Prairies d'Émeraude. Requis à la Forge pour l'Ensemble du Griffon."
  },
  mat_sylvestre_bark: {
    id: "mat_sylvestre_bark",
    name: "Écorce Sylvestre",
    icon: "🌿",
    rarity: "regional",
    regionId: "foret",
    equipmentId: "eq_sylvestre_bark",
    desc: "Matériau exclusif de la Forêt des Brumes. Requis à la Forge pour l'Ensemble Sylvestre."
  },
  mat_cinder_core: {
    id: "mat_cinder_core",
    name: "Cœur de Braise",
    icon: "🔥",
    rarity: "regional",
    regionId: "volcan",
    equipmentId: "eq_cinder_core",
    desc: "Matériau exclusif des Terres Volcaniques. Requis à la Forge pour l'Ensemble de Braise."
  },
  mat_glacier_shard: {
    id: "mat_glacier_shard",
    name: "Éclat de Givre",
    icon: "❄️",
    rarity: "regional",
    regionId: "glacier",
    equipmentId: "eq_glacier_shard",
    desc: "Matériau exclusif des Pics Glacés. Requis à la Forge pour l'Ensemble de Givre."
  },
  mat_ruins_sigil: {
    id: "mat_ruins_sigil",
    name: "Sigille des Ruines",
    icon: "🪨",
    rarity: "regional",
    regionId: "ruines",
    equipmentId: "eq_ruins_sigil",
    desc: "Matériau exclusif des Ruines Antiques. Requis à la Forge pour l'Ensemble des Ruines."
  },
  mat_astral_halo: {
    id: "mat_astral_halo",
    name: "Halo Astral",
    icon: "✨",
    rarity: "regional",
    regionId: "sanctuaire",
    equipmentId: "eq_astral_halo",
    desc: "Matériau exclusif du Sanctuaire Astral. Requis à la Forge pour l'Ensemble Astral."
  },
  mat_abyss_fang: {
    id: "mat_abyss_fang",
    name: "Croc de l'Abîme",
    icon: "🦴",
    rarity: "regional",
    regionId: "marais",
    equipmentId: "eq_abyss_fang",
    desc: "Matériau exclusif de la Faille de l'Abîme. Requis à la Forge pour l'Ensemble de l'Abîme."
  }
};

const REGION_FORGE_MATERIAL = {
  prairie: "mat_griffon_plume",
  foret: "mat_sylvestre_bark",
  volcan: "mat_cinder_core",
  glacier: "mat_glacier_shard",
  ruines: "mat_ruins_sigil",
  sanctuaire: "mat_astral_halo",
  marais: "mat_abyss_fang",
  desert: "mat_cinder_core",
  abime: "mat_abyss_fang"
};

const EQUIPMENT_FORGE_MATERIAL = {
  eq_griffon_plume: "mat_griffon_plume",
  eq_sylvestre_bark: "mat_sylvestre_bark",
  eq_cinder_core: "mat_cinder_core",
  eq_glacier_shard: "mat_glacier_shard",
  eq_ruins_sigil: "mat_ruins_sigil",
  eq_astral_halo: "mat_astral_halo",
  eq_abyss_fang: "mat_abyss_fang"
};

// Courbe d'amélioration exigeante de la Forge (+1 à +10) : indexée par rang cible (1..10)
const FORGE_UPGRADE_CURVE = [
  null,
  { rank: 1, gold: 260, regionalQty: 1, extraKey: "forge_shard", extraQty: 1 },
  { rank: 2, gold: 440, regionalQty: 2, extraKey: "forge_shard", extraQty: 1 },
  { rank: 3, gold: 680, regionalQty: 2, extraKey: "forge_shard", extraQty: 2 },
  { rank: 4, gold: 980, regionalQty: 3, extraKey: "forge_shard", extraQty: 2 },
  { rank: 5, gold: 1350, regionalQty: 4, extraKey: "forge_shard", extraQty: 3 },
  { rank: 6, gold: 1800, regionalQty: 5, extraKey: "forge_shard", extraQty: 4 },
  { rank: 7, gold: 2350, regionalQty: 6, extraKey: "forge_core", extraQty: 1 },
  { rank: 8, gold: 3000, regionalQty: 7, extraKey: "forge_core", extraQty: 1 },
  { rank: 9, gold: 3800, regionalQty: 8, extraKey: "forge_core", extraQty: 2 },
  { rank: 10, gold: 4800, regionalQty: 10, extraKey: "forge_core", extraQty: 3 }
];

function getRegionalMaterialForRegion(regionId) {
  const matId = regionId ? REGION_FORGE_MATERIAL[regionId] : null;
  return (matId && FORGE_MATERIALS[matId]) ? FORGE_MATERIALS[matId] : null;
}

function getRegionalMaterialForEquipment(eqId) {
  const matId = eqId ? EQUIPMENT_FORGE_MATERIAL[eqId] : null;
  if (matId && FORGE_MATERIALS[matId]) return FORGE_MATERIALS[matId];
  const eq = (typeof SHOP_ITEMS !== "undefined" && eqId) ? SHOP_ITEMS[eqId] : null;
  return (eq && eq.regionId) ? getRegionalMaterialForRegion(eq.regionId) : null;
}

// Calcule la restitution (~35% du matériau régional investi + appoint d'Éclats de Forge) au démantèlement
function getEquipmentDismantleYield(eqId, currentEqLv = 0) {
  const lv = Math.max(0, Math.min(10, Math.floor(currentEqLv || 0)));
  const regMat = getRegionalMaterialForEquipment(eqId);
  let investedRegional = 3; // Valeur régionale de base de la pièce (+0)
  for (let r = 1; r <= lv; r++) {
    const step = FORGE_UPGRADE_CURVE[r];
    if (step) investedRegional += step.regionalQty;
  }
  const regionalQty = regMat ? Math.max(1, Math.round(investedRegional * 0.35)) : 0;
  const shardQty = Math.max(1, Math.floor((lv + 1) * 0.5));
  return {
    regionalKey: regMat ? regMat.id : null,
    regionalName: regMat ? regMat.name : null,
    regionalIcon: regMat ? regMat.icon : "",
    regionalQty,
    shardQty
  };
}

const AWAKENING_RELICS = {
  evo_stone: {
    id: "evo_stone",
    name: "Pierre d'Évolution",
    icon: "💎",
    shardCost: 50,
    desc: "Déclenche instantanément l'Évolution I (Stade 0→1) sans attendre le niveau requis ! (Ne remplace pas les Joyaux requis pour l'Évolution II.)"
  },
  prism_essence: {
    id: "prism_essence",
    name: "Essence Prismatique",
    icon: "🌟",
    shardCost: 70,
    desc: "Utilisable uniquement en Synthèse lorsqu'au moins un parent est Shiny ✨ : garantit à 100 % la transmission de la forme Shiny au descendant !"
  }
};

const SHOP_ITEMS = {
  herb: {
    id: "herb", category: "consumable", name: "Herbe Médicinale", icon: "🌿", price: 25,
    desc: "Rend 20% des PV max à un allié vivant (hors Arène)."
  },
  smoke_bomb: {
    id: "smoke_bomb", category: "consumable", name: "Bombe Fumigène", icon: "💨", price: 50,
    desc: "En combat sauvage : fuite garantie à 100% (hors Boss, Gardien & Arène)."
  },
  mana_dew: {
    id: "mana_dew", category: "consumable", name: "Rosée de Mana", icon: "🫐", price: 55,
    desc: "Rend 20% des PM max à un allié vivant (hors Arène)."
  },
  camp_bandage: {
    id: "camp_bandage", category: "consumable", name: "Bandage de Camp", icon: "🩹", price: 70,
    desc: "Hors combat : guérit la blessure d'un monstre vivant (sans rendre de PV/PM)."
  },
  scale_brew: {
    id: "scale_brew", category: "consumable", name: "Infusion d'Écaille", icon: "🍵", price: 85,
    desc: "En combat : +35% DEF à un allié vivant pendant 2 tours (hors Arène)."
  },
  potion: {
    id: "potion", category: "consumable", name: "Potion PV", icon: "🧪", price: 95,
    desc: "Rend 60% des PV max à un allié vivant (hors Arène)."
  },
  fury_berry: {
    id: "fury_berry", category: "consumable", name: "Baie de Fougue", icon: "🌶️", price: 120,
    desc: "En combat (1×/combat) : +1 palier de Tension immédiat à un allié (hors Arène)."
  },
  meat: {
    id: "meat", category: "consumable", name: "Viande Tendre", icon: "🍖", price: 140,
    desc: "En combat : double (x2) et ajoute +12% aux chances de dressage sur la cible !"
  },
  ether: {
    id: "ether", category: "consumable", name: "Éther PM", icon: "💧", price: 180,
    desc: "Rend 60% des PM max à un allié vivant (rare • hors Arène)."
  },
  heal_elixir: {
    id: "heal_elixir", category: "consumable", name: "Élixir de Soin", icon: "💉", price: 380,
    desc: "Très rare : rend 100% PV/PM et guérit la blessure d'un allié vivant (hors Arène)."
  },
  yggdrasil_leaf: {
    id: "yggdrasil_leaf", category: "consumable", name: "Feuille d'Yggdrasil", icon: "🍃", price: 500,
    desc: "Très rare : réanime un allié K.O. avec 50% de ses PV max (hors Arène)."
  },
  eq_griffon_plume: {
    id: "eq_griffon_plume", category: "equipment", regionId: "prairie", name: "Ensemble du Griffon", icon: "🧣", price: 850, shardPrice: 5,
    statBonus: { agi: 5, atk: 5 }, perPlus: { agi: 3, atk: 3 },
    passiveBase: 6, passivePerPlus: 1.6, passiveCap: 22, passiveLabel: "Célérité / Frappe",
    desc: "AGI +5, ATK +5 & +6% dégâts/précision aérienne (+1.6%/rang, max 22%)."
  },
  eq_sylvestre_bark: {
    id: "eq_sylvestre_bark", category: "equipment", regionId: "foret", name: "Ensemble Sylvestre", icon: "🛡️", price: 1450, shardPrice: 10,
    statBonus: { hp: 14, def: 6 }, perPlus: { hp: 8, def: 3 },
    passiveBase: 7, passivePerPlus: 1.6, passiveCap: 23, passiveLabel: "Régén. / Résilience",
    desc: "PV +14, DEF +6 & +7% soin/récupération (+1.6%/rang, max 23%)."
  },
  eq_cinder_core: {
    id: "eq_cinder_core", category: "equipment", regionId: "volcan", name: "Ensemble de Braise", icon: "🪓", price: 2300, shardPrice: 15,
    statBonus: { atk: 8, hp: 18 }, perPlus: { atk: 4, hp: 8 },
    passiveBase: 7, passivePerPlus: 1.7, passiveCap: 24, passiveLabel: "Puissance Ignée",
    desc: "ATK +8, PV +18 & +7% dégâts offensifs (+1.7%/rang, max 24%)."
  },
  eq_glacier_shard: {
    id: "eq_glacier_shard", category: "equipment", regionId: "glacier", name: "Ensemble de Givre", icon: "📿", price: 3400, shardPrice: 22,
    statBonus: { def: 8, mp: 12 }, perPlus: { def: 4, mp: 5 },
    passiveBase: 7, passivePerPlus: 1.8, passiveCap: 25, passiveLabel: "Aura Glaciale",
    desc: "DEF +8, PM +12 & +7% résistance / maîtrise (+1.8%/rang, max 25%)."
  },
  eq_ruins_sigil: {
    id: "eq_ruins_sigil", category: "equipment", regionId: "ruines", name: "Ensemble des Ruines", icon: "🧿", price: 4800, shardPrice: 28,
    statBonus: { atk: 7, def: 7, mp: 8 }, perPlus: { atk: 3, def: 3, mp: 4 },
    passiveBase: 8, passivePerPlus: 1.8, passiveCap: 26, passiveLabel: "Maîtrise Runique",
    desc: "ATK +7, DEF +7, PM +8 & +8% dégâts/critiques runiques (+1.8%/rang, max 26%)."
  },
  eq_astral_halo: {
    id: "eq_astral_halo", category: "equipment", regionId: "sanctuaire", name: "Ensemble Astral", icon: "👑", price: 6500, shardPrice: 36,
    statBonus: { mp: 18, agi: 8, atk: 5 }, perPlus: { mp: 6, agi: 3, atk: 3 },
    passiveBase: 8, passivePerPlus: 2, passiveCap: 28, passiveLabel: "Éclat Céleste",
    desc: "PM +18, AGI +8, ATK +5 & +8% efficacité arcanique/soin (+2%/rang, max 28%)."
  },
  eq_abyss_fang: {
    id: "eq_abyss_fang", category: "equipment", regionId: "marais", name: "Ensemble de l'Abîme", icon: "⚔️", price: 8500, shardPrice: 45,
    statBonus: { atk: 10, hp: 26, mp: 8 }, perPlus: { atk: 5, hp: 10, mp: 3 },
    passiveBase: 10, passivePerPlus: 2, passiveCap: 30, passiveLabel: "Emprise Abyssale",
    desc: "ATK +10, PV +26, PM +8 & +10% drain/dégâts sombres (+2%/rang, max 30%)."
  }
};

const LEGACY_EQUIPMENT_MIGRATION = {
  eq_vampire: "eq_abyss_fang",
  eq_swift: "eq_griffon_plume",
  eq_fury: "eq_ruins_sigil",
  eq_guardian: "eq_sylvestre_bark",
  eq_astral: "eq_astral_halo"
};

const REGION_ICONIC_EQUIPMENT = {
  prairie: "eq_griffon_plume",
  foret: "eq_sylvestre_bark",
  volcan: "eq_cinder_core",
  glacier: "eq_glacier_shard",
  ruines: "eq_ruins_sigil",
  sanctuaire: "eq_astral_halo",
  marais: "eq_abyss_fang",
  desert: "eq_cinder_core",
  abime: "eq_abyss_fang"
};

function getEquipmentBonuses(eqId, forgeLv = 0) {
  const def = SHOP_ITEMS[eqId];
  if (!def) return { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, passiveVal: 0, scalePct: 0 };
  const lv = Math.max(0, Math.min(10, forgeLv || 0));
  const sb = def.statBonus || {};
  const pp = def.perPlus || {};
  const rawPassive = (def.passiveBase || 0) + (def.passivePerPlus || 0) * lv;
  const cappedPassive = typeof def.passiveCap === "number" ? Math.min(def.passiveCap, rawPassive) : rawPassive;
  return {
    hp: Math.round((sb.hp || 0) + (pp.hp || 0) * lv),
    mp: Math.round((sb.mp || 0) + (pp.mp || 0) * lv),
    atk: Math.round((sb.atk || 0) + (pp.atk || 0) * lv),
    def: Math.round((sb.def || 0) + (pp.def || 0) * lv),
    agi: Math.round((sb.agi || 0) + (pp.agi || 0) * lv),
    passiveVal: Math.round(cappedPassive * 10) / 10,
    scalePct: lv
  };
}

function formatEquipmentSummary(eqId, forgeLv = 0) {
  const def = SHOP_ITEMS[eqId];
  if (!def) return "";
  const b = getEquipmentBonuses(eqId, forgeLv);
  const parts = [];
  if (b.hp) parts.push(`PV +${b.hp}`);
  if (b.mp) parts.push(`PM +${b.mp}`);
  if (b.atk) parts.push(`ATK +${b.atk}`);
  if (b.def) parts.push(`DEF +${b.def}`);
  if (b.agi) parts.push(`AGI +${b.agi}`);
  if (b.scalePct > 0) parts.push(`+${b.scalePct}% stats portées`);
  if (def.passiveLabel) parts.push(`${def.passiveLabel} ${b.passiveVal}%`);
  return parts.join(" • ");
}


const RANK_GOLD_MULT = { F: 1.0, E: 1.08, D: 1.16, C: 1.24, B: 1.32, A: 1.40, S: 1.48, SS: 1.56 };

function computeEnemyGoldReward(enemy, species = null) {
  if (!enemy) return 0;
  const sp = species || ((typeof MONSTER_DB !== "undefined" && enemy.speciesId) ? MONSTER_DB[enemy.speciesId] : null);
  const lv = Math.max(1, Math.floor(Number(enemy.level) || 1));
  const linearPart = 4.5 + lv * 1.95;
  const midHighBonus = lv > 10 ? Math.pow(lv - 10, 1.14) * 0.55 : 0;
  const rankKey = (sp && sp.rank && RANK_GOLD_MULT[sp.rank] !== undefined) ? sp.rank : "F";
  const rankMult = RANK_GOLD_MULT[rankKey] || 1.0;
  const evoMult = 1 + Math.max(0, Math.min(2, Number(enemy.evoStage) || 0)) * 0.08;
  const bossMult = (enemy.isZoneBoss || enemy.isWorldBoss) ? 1.35 : (enemy.isMiniboss ? 1.20 : 1.0);
  return Math.max(1, Math.round((linearPart + midHighBonus) * rankMult * evoMult * bossMult));
}

/* ============================================================================
   3. HQ BUILDINGS & TRAINER TALENT TREE DEFINITIONS
   ============================================================================ */
const HQ_BUILDINGS = {
  training: {
    id: "training",
    name: "Camp d'Entraînement",
    icon: "⛺",
    maxLevel: 10,
    desc: "Assigne des monstres de la réserve pour recevoir jusqu'à 100% de l'XP de combat.",
    slotsByLevel: [0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4],
    xpPctByLevel: [0, 30, 38, 45, 55, 62, 70, 78, 86, 94, 100],
    baseCosts: [0, 1020, 2040, 3750, 6300, 9900, 11760, 16800, 23520, 32400]
  },
  forge: {
    id: "forge",
    name: "Camp des Forgerons",
    icon: "⚒️",
    maxLevel: 10,
    desc: "Débloque le renforcement d'équipements (+1 à +10) et réduit le coût de forge.",
    discountByLevel: [0, 0, 2, 5, 8, 10, 13, 16, 19, 22, 25],
    baseCosts: [0, 1140, 2280, 4140, 6900, 10800, 12720, 18240, 25440, 34800]
  },
  slimeHut: {
    id: "slimeHut",
    name: "Cabane à Gluants",
    icon: "🛖",
    maxLevel: 10,
    desc: "Octroie jusqu'à +25% Or (Niv.10) et offre un cadeau aux victoires (bourse d'Or ou consommable).",
    goldPctByLevel: [0, 2, 5, 7, 10, 12, 15, 17, 20, 22, 25],
    winsPerDropByLevel: [0, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2],
    baseCosts: [0, 930, 1860, 3420, 5700, 9000, 10680, 15360, 21360, 29280]
  },
  vault: {
    id: "vault",
    name: "Chambre Forte",
    icon: "🏦",
    maxLevel: 10,
    desc: "Sécurise un pourcentage de votre Or total contre les défaites en Aventure (10% au Niv.1 jusqu'à 82% au Niv.10).",
    protectedPctByLevel: [0, 10, 18, 26, 34, 42, 50, 58, 66, 74, 82],
    baseCosts: [0, 1080, 2160, 3960, 6600, 10350, 12240, 17520, 24480, 33600]
  }
};

const TRAINER_TALENTS = {
  reserve_xp: {
    id: "reserve_xp", branch: "breeding", name: "Mentorat de Réserve", icon: "📚", maxRank: 3,
    costs: [1, 2, 3],
    values: [10, 15, 20, 25],
    desc: "XP passive de la réserve : 15% / 20% / 25% (base 10%)."
  },
  hq_discount: {
    id: "hq_discount", branch: "breeding", name: "Architecte du QG", icon: "🏗️", maxRank: 3,
    costs: [1, 2, 3],
    values: [0, 10, 15, 20],
    desc: "Réduit le coût d'amélioration des bâtiments du QG (-10% / -15% / -20%)."
  },
  synth_transfer: {
    id: "synth_transfer", branch: "breeding", name: "Hérédité Supérieure", icon: "🧬", maxRank: 3,
    costs: [2, 3, 4],
    values: [25, 30, 33, 35],
    desc: "Transfert de stats en synthèse : 30% / 33% / 35% (base 25%)."
  },
  map_teleport: {
    id: "map_teleport", branch: "exploration", name: "Téléportation de Carte", icon: "🌀", maxRank: 5,
    costs: [1, 2, 3, 4, 5],
    values: [0, 1, 2, 3, 4, 5],
    desc: "R1 : Campement/Sortie • R2 : Tous secteurs d'Aventure (si boss régional vaincu) • R3/R4/R5 : Tour d'Éveil étage calibré à ~20% / ~40% / ~60% des stats de l'équipe."
  },
  scout_bonus: {
    id: "scout_bonus", branch: "exploration", name: "Charisme de Dompteur", icon: "🎯", maxRank: 3,
    costs: [1, 2, 4],
    values: [0, 5, 10, 15],
    desc: "Augmente les chances de dressage de base (+5% / +10% / +15%)."
  },
  evo_tamer: {
    id: "evo_tamer", branch: "exploration", name: "Dompteur d'Évolués", icon: "👑", maxRank: 1,
    costs: [7],
    values: [0, 1],
    desc: "Permet de dresser les monstres sauvages déjà évolués en Évo I (hors boss, miniboss, Évo II et espèces indressables)."
  },
  gold_bonus: {
    id: "gold_bonus", branch: "exploration", name: "Chercheur de Trésors", icon: "💰", maxRank: 3,
    costs: [1, 2, 3],
    values: [0, 10, 15, 20],
    desc: "Augmente l'Or gagné en Aventure (+10% / +15% / +20%)."
  },
  shiny_hunter: {
    id: "shiny_hunter", branch: "exploration", name: "Chasseur Chromatique", icon: "✨", maxRank: 3,
    costs: [2, 3, 4],
    values: [1, 1.8, 2.6, 3.5],
    desc: "Multiplie la probabilité de rencontrer des monstres Shiny (x1.8 / x2.6 / x3.5)."
  },
  tower_jewels: {
    id: "tower_jewels", branch: "command", name: "Alchimie d'Éveil", icon: "💎", maxRank: 3,
    costs: [2, 3, 4],
    values: [0, 15, 30, 50],
    desc: "Augmente les Joyaux et Éclats d'Éveil obtenus dans la Tour d'Éveil (+15% / +30% / +50%)."
  },
  combat_stats: {
    id: "combat_stats", branch: "command", name: "Stratège de Terrain", icon: "⚔️", maxRank: 3,
    costs: [1, 2, 4],
    values: [0, 5, 10, 15],
    desc: "Augmente toutes les stats de l'équipe en combat (+5% / +10% / +15%)."
  },
  dojo_recovery: {
    id: "dojo_recovery", branch: "command", name: "Logistique de Tournoi", icon: "🩹", maxRank: 3,
    costs: [1, 2, 3],
    values: [0, 10, 15, 20],
    desc: "Restaure 10% / 15% / 20% des PV et PM entre les manches du Dojo."
  },
  special_order: {
    id: "special_order", branch: "command", name: "Ordre Tactique Spécial", icon: "📯", maxRank: 3,
    costs: [2, 3, 4],
    values: [0, 1, 2, 3],
    desc: "Débloque l'Ordre Spécial (1x/combat) : Ralliement (R1), Impulsion Tension (R2), Effets +40% (R3)."
  },
  tactical_escape: {
    id: "tactical_escape", branch: "command", name: "Repli Stratégique", icon: "💨", maxRank: 3,
    costs: [1, 2, 3],
    values: [0, 12, 24, 36],
    desc: "Augmente les chances de fuite en combat (+12% / +24% / +36%)."
  }
};

function getTotalTrainerTalentCost() {
  return Object.values(TRAINER_TALENTS).reduce(
    (sum, def) => sum + (Array.isArray(def.costs) ? def.costs.reduce((a, b) => a + b, 0) : 0),
    0
  );
}

function getTalentRank(id) {
  return (typeof state !== "undefined" && state && state.trainerTalents && state.trainerTalents[id]) || 0;
}

function getTalentValue(id) {
  const def = TRAINER_TALENTS[id];
  if (!def) return 0;
  const r = getTalentRank(id);
  return def.values[Math.min(r, def.values.length - 1)];
}

function formatTalentRankEffect(id, rank) {
  const def = TRAINER_TALENTS[id];
  if (!def) return "";
  const val = def.values[Math.min(Math.max(0, rank), def.values.length - 1)];
  switch (id) {
    case "reserve_xp": return `${val}% XP réserve`;
    case "hq_discount": return `-${val}% coûts QG`;
    case "synth_transfer": return `${val}% stats héritées`;
    case "evo_tamer": return rank >= 1 ? "Dressage Évo I actif" : "Évo I verrouillée";
    case "scout_bonus": return `+${val}% dressage`;
    case "gold_bonus": return `+${val}% Or aventure`;
    case "shiny_hunter": return `x${val} taux Shiny`;
    case "tower_jewels": return `+${val}% Joyaux & Éclats`;
    case "combat_stats": return `+${val}% stats combat`;
    case "dojo_recovery": return `+${val}% PV/PM manches`;
    case "tactical_escape": return `+${val}% fuite`;
    case "map_teleport":
      if (rank <= 0) return "Non débloqué";
      if (rank === 1) return "Campement / Sortie";
      if (rank === 2) return "Aventure : Tous secteurs (boss vaincu)";
      if (rank === 3) return "Tour : Étage ~20% stats équipe";
      if (rank === 4) return "Tour : Étage ~40% stats équipe";
      return "Tour : Étage ~60% stats équipe";
    case "special_order":
      if (rank <= 0) return "Verrouillé";
      if (rank === 1) return "Ralliement (soin équipe)";
      if (rank === 2) return "+ Impulsion Tension";
      return "Ralliement & Impulsion +40%";
    default: return `Rang ${rank}`;
  }
}

/* ============================================================================
   4. SKILL TREES (13 TREES WITH ELEMENTS)
   ============================================================================ */
const SKILL_TREES = {
  guerrier: {
    id: "guerrier", name: "Guerrier", icon: "⚔️", tier: 1, maxPts: 50,
    nodes: [
      { cost: 6, type: "skill", name: "Frappe Forte", mp: 4, power: 1.45, target: "enemy", kind: "phys", elem: "phys", desc: "Attaque physique puissante (1.45x)." },
      { cost: 14, type: "passive", stat: "atk", val: 8, name: "ATK +8", desc: "Augmente l'ATK de +8." },
      { cost: 24, type: "skill", name: "Brise-Garde", mp: 8, power: 1.35, target: "enemy", kind: "phys", elem: "phys", debuff: "def", desc: "Frappe Physique et réduit la DEF." },
      { cost: 36, type: "skill", name: "Lame Cyclone", mp: 13, power: 1.15, target: "all_enemies", kind: "phys", elem: "phys", desc: "Tranche tous les ennemis." },
      { cost: 50, type: "skill", name: "Lame Sacrée", mp: 18, power: 2.05, target: "enemy", kind: "phys", elem: "light", desc: "Frappe de Lumière dévastatrice." }
    ]
  },
  flamme: {
    id: "flamme", name: "Flamme", icon: "🔥", tier: 2, maxPts: 100,
    nodes: [
      { cost: 10, type: "skill", name: "Flammèche", mp: 4, power: 24, target: "enemy", kind: "magic", elem: "fire", desc: "Boule de Feu magique." },
      { cost: 24, type: "skill", name: "Souffle de Feu", mp: 9, power: 30, target: "all_enemies", kind: "breath", elem: "fire", desc: "Souffle de Feu sur tous." },
      { cost: 42, type: "passive", stat: "mp", val: 15, name: "PM +15", desc: "Augmente les PM max de +15." },
      { cost: 68, type: "skill", name: "Mégafougue", mp: 16, power: 72, target: "enemy", kind: "magic", elem: "fire", desc: "Explosion de Feu intense." },
      { cost: 100, type: "skill", name: "Brasier", mp: 24, power: 86, target: "all_enemies", kind: "magic", elem: "fire", desc: "Torrent de Feu sur tous." }
    ]
  },
  glace_foudre: {
    id: "glace_foudre", name: "Glace & Foudre", icon: "⚡", tier: 2, maxPts: 100,
    nodes: [
      { cost: 10, type: "skill", name: "Glaçon", mp: 4, power: 26, target: "enemy", kind: "magic", elem: "ice", desc: "Éclat de Glace magique." },
      { cost: 24, type: "skill", name: "Éclair", mp: 10, power: 36, target: "all_enemies", kind: "magic", elem: "thunder", desc: "Foudroie tous les ennemis." },
      { cost: 42, type: "passive", stat: "agi", val: 10, name: "AGI +10", desc: "Augmente l'AGI de +10." },
      { cost: 68, type: "skill", name: "Blizzard", mp: 16, power: 62, target: "all_enemies", kind: "breath", elem: "ice", desc: "Tempête de Glace sur tous." },
      { cost: 100, type: "skill", name: "Foudre Divine", mp: 25, power: 96, target: "all_enemies", kind: "magic", elem: "thunder", desc: "Châtiment Foudre massif." }
    ]
  },
  soigneur: {
    id: "soigneur", name: "Soigneur", icon: "💚", tier: 1, maxPts: 50,
    nodes: [
      { cost: 6, type: "skill", name: "Soin", mp: 4, power: 48, target: "ally", kind: "heal", elem: "light", desc: "Rend ~48 PV à un allié." },
      { cost: 15, type: "passive", stat: "mp", val: 15, name: "PM +15", desc: "Augmente les PM max de +15." },
      { cost: 25, type: "skill", name: "Super Soin", mp: 10, power: 115, target: "ally", kind: "heal", elem: "light", desc: "Rend ~115 PV à un allié." },
      { cost: 37, type: "skill", name: "Soin de Groupe", mp: 16, power: 90, target: "all_allies", kind: "heal", elem: "light", desc: "Soigne toute l'équipe." },
      { cost: 50, type: "skill", name: "Rayon Pur", mp: 22, power: 95, target: "all_enemies", kind: "magic", elem: "light", desc: "Vague de Lumière purificatrice." }
    ]
  },
  soutien: {
    id: "soutien", name: "Soutien", icon: "🛡️", tier: 1, maxPts: 50,
    nodes: [
      { cost: 8, type: "skill", name: "Décuplo", mp: 5, buff: "atk", target: "ally", kind: "buff", elem: "light", desc: "Augmente l'ATK d'un allié (+35%)." },
      { cost: 20, type: "skill", name: "Protection", mp: 8, buff: "def", target: "all_allies", kind: "buff", elem: "light", desc: "Augmente la DEF de l'équipe." },
      { cost: 34, type: "skill", name: "Accélération", mp: 8, buff: "agi", target: "all_allies", kind: "buff", elem: "thunder", desc: "Augmente l'AGI de l'équipe." },
      { cost: 50, type: "skill", name: "Cri de Tension", mp: 14, buff: "tension", target: "all_allies", kind: "buff", elem: "fire", desc: "Monte la Tension de toute l'équipe !" }
    ]
  },
  tueur_metal: {
    id: "tueur_metal", name: "Tueur de Métal", icon: "💎", tier: 2, maxPts: 100,
    nodes: [
      { cost: 12, type: "skill", name: "Lame Précise", mp: 4, power: 1.25, metalDmg: 2, target: "enemy", kind: "metal", elem: "phys", desc: "Inflige 2 dégâts garantis au Métal." },
      { cost: 32, type: "passive", stat: "agi", val: 12, name: "AGI +12", desc: "Frappe avant les Gluants de Métal." },
      { cost: 62, type: "skill", name: "Coup de Métal", mp: 10, power: 1.5, metalDmg: 4, target: "enemy", kind: "metal", elem: "phys", desc: "Inflige 3-4 dégâts garantis au Métal !" },
      { cost: 100, type: "skill", name: "Coup du Bourreau", mp: 16, power: 2.3, metalDmg: 8, target: "enemy", kind: "metal", elem: "phys", desc: "Frappe fatale anti-métal (8 dmg)." }
    ]
  },
  dragon: {
    id: "dragon", name: "Dragon", icon: "🐉", tier: 2, maxPts: 100,
    nodes: [
      { cost: 12, type: "skill", name: "Souffle Brûlant", mp: 6, power: 38, target: "all_enemies", kind: "breath", elem: "fire", desc: "Souffle de Feu sur tous." },
      { cost: 32, type: "skill", name: "Écailles d'Acier", mp: 8, buff: "def", target: "all_allies", kind: "buff", elem: "phys", desc: "Renforce la défense du groupe." },
      { cost: 62, type: "skill", name: "Souffle Glacé", mp: 15, power: 68, target: "all_enemies", kind: "breath", elem: "ice", desc: "Souffle de Glace sur tous." },
      { cost: 100, type: "skill", name: "Souffle Astral", mp: 26, power: 120, target: "all_enemies", kind: "breath", elem: "light", desc: "Souffle de Lumière ultime." }
    ]
  },
  tenebres: {
    id: "tenebres", name: "Ténèbres", icon: "🌑", tier: 2, maxPts: 100,
    nodes: [
      { cost: 12, type: "skill", name: "Drain de Vie", mp: 5, power: 1.25, drain: 0.5, target: "enemy", kind: "phys", elem: "dark", desc: "Frappe Ténèbres et absorbe 50% en PV." },
      { cost: 32, type: "skill", name: "Coupe Sombre", mp: 10, power: 1.7, target: "enemy", kind: "phys", elem: "dark", desc: "Lame Ténèbres sur une cible." },
      { cost: 62, type: "skill", name: "Malédiction", mp: 14, power: 38, debuff: "def", target: "all_enemies", kind: "magic", elem: "dark", desc: "Blesse (Ténèbres) et brise la DEF." },
      { cost: 100, type: "skill", name: "Jugement Noir", mp: 25, power: 115, target: "all_enemies", kind: "magic", elem: "dark", desc: "Foudroie tous d'énergie Ténèbres." }
    ]
  },
  boost_atk: {
    id: "boost_atk", name: "Boost ATK", icon: "💪", tier: 1, maxPts: 50,
    nodes: [
      { cost: 8, type: "passive", stat: "atk", val: 8, name: "ATK +8", desc: "Force physique +8." },
      { cost: 20, type: "skill", name: "Charge", mp: 4, power: 1.5, target: "enemy", kind: "phys", elem: "phys", desc: "Charge Physique brutale." },
      { cost: 34, type: "passive", stat: "atk", val: 16, name: "ATK +16", desc: "Force physique +16." },
      { cost: 50, type: "passive", stat: "atk", val: 28, name: "ATK +28", desc: "Force physique +28." }
    ]
  },
  boost_def: {
    id: "boost_def", name: "Boost DEF & PV", icon: "🧱", tier: 1, maxPts: 50,
    nodes: [
      { cost: 8, type: "passive", stat: "hp", val: 25, name: "PV +25", desc: "PV maximum +25." },
      { cost: 20, type: "passive", stat: "def", val: 10, name: "DEF +10", desc: "Défense +10." },
      { cost: 34, type: "skill", name: "Garde Fer", mp: 8, buff: "def", target: "all_allies", kind: "buff", elem: "phys", desc: "Protège tout le groupe." },
      { cost: 50, type: "passive", stat: "hp", val: 55, name: "PV +55", desc: "PV maximum +55." }
    ]
  },
  apocalypse: {
    id: "apocalypse", name: "Apocalypse", icon: "☄️", tier: 3, maxPts: 150,
    nodes: [
      { cost: 15, type: "skill", name: "Météore", mp: 12, power: 68, target: "enemy", kind: "magic", elem: "fire", desc: "Impact igné massif sur une cible." },
      { cost: 35, type: "passive", stat: "atk", val: 22, name: "ATK +22", desc: "Puissance offensive +22." },
      { cost: 65, type: "skill", name: "Tempête Absolue", mp: 20, power: 82, target: "all_enemies", kind: "breath", elem: "ice", desc: "Souffle glacial sur tous les ennemis." },
      { cost: 105, type: "passive", stat: "mp", val: 40, name: "PM +40", desc: "Réserve magique +40." },
      { cost: 150, type: "skill", name: "Cataclysme", mp: 34, power: 135, target: "all_enemies", kind: "magic", elem: "fire", desc: "Déluge apocalyptique sur tout le plateau." }
    ]
  },
  aura_imperiale: {
    id: "aura_imperiale", name: "Aura Impériale", icon: "👑", tier: 3, maxPts: 150,
    nodes: [
      { cost: 15, type: "passive", stat: "hp", val: 45, name: "PV +45", desc: "Vitalité impériale +45." },
      { cost: 35, type: "skill", name: "Égide Royale", mp: 10, buff: "def", target: "all_allies", kind: "buff", elem: "light", desc: "Renforce la DEF de toute l'équipe." },
      { cost: 65, type: "skill", name: "Bénédiction Divine", mp: 22, power: 130, target: "all_allies", kind: "heal", elem: "light", desc: "Soin majeur de toute l'équipe." },
      { cost: 105, type: "passive", stat: "def", val: 25, name: "DEF +25", desc: "Armure impériale +25." },
      { cost: 150, type: "skill", name: "Fureur Souveraine", mp: 26, power: 2.35, target: "enemy", kind: "phys", elem: "light", desc: "Frappe sacrée colossale (2.35x)." }
    ]
  },
  jugement_astral: {
    id: "jugement_astral", name: "Jugement Astral", icon: "🌌", tier: 3, maxPts: 150,
    nodes: [
      { cost: 15, type: "skill", name: "Lance Astrale", mp: 11, power: 1.85, target: "enemy", kind: "phys", elem: "light", desc: "Estoc céleste perforant (1.85x)." },
      { cost: 35, type: "passive", stat: "agi", val: 20, name: "AGI +20", desc: "Vitesse astrale +20." },
      { cost: 65, type: "skill", name: "Éclipse Totale", mp: 20, power: 78, debuff: "def", target: "all_enemies", kind: "magic", elem: "dark", desc: "Onde sombre sur tous et brise la DEF." },
      { cost: 105, type: "skill", name: "Supernova", mp: 28, power: 125, target: "all_enemies", kind: "magic", elem: "light", desc: "Explosion stellaire sur tous." },
      { cost: 150, type: "skill", name: "Singularité", mp: 36, power: 145, target: "all_enemies", kind: "magic", elem: "dark", desc: "Effondrement cosmique ultime." }
    ]
  }
};

