/* ============================================================================
   DONNÉES STATIQUES & TEMPLATES DU VILLAGE CENTRAL 2D — Lot 8.0-4
   Module pur (aucun état mutable, aucun écouteur DOM, aucune boucle RAF).
   Exposé sur window.VillageData et chargé juste avant village.js.
   ============================================================================ */
window.VillageData = (() => {
  "use strict";

  const W = 32;
  const H = 26;
  const TILE = 32;

  const SPAWN = {
    player: { x: 15, y: 15, dir: "down" },
    companion: { x: 16, y: 15 }
  };

  const QUEST_BOARD = { x: 11, y: 12, name: "Panneau des Quêtes", icon: "📜" };
  const CAMPFIRE_TILE = { x: 15, y: 14 };

  // Sortie physique sud du village vers la Carte du Monde (Aventure)
  const EXIT_GATE = {
    id: "south_exit",
    name: "Carrefour des Horizons (Aventure)",
    shortName: "Carrefour des Horizons",
    icon: "🧭",
    passageTiles: [[15, 24], [16, 24]],
    triggerTiles: [[15, 25], [16, 25]],
    returnSpawn: { x: 15, y: 24, dir: "up" },
    returnCompanion: { x: 16, y: 24 },
    signposts: [[14, 24], [17, 24]]
  };

  // Fontaine centrale au cœur de la Croix Royale (2×2 centrée sur x=15..16, y=13..14)
  const FOUNTAIN_SPEC = {
    x: 15,
    y: 13,
    w: 2,
    h: 2,
    tiles: [[15, 13], [16, 13], [15, 14], [16, 14]],
    cx: 16 * TILE,
    cy: 14 * TILE
  };

  // Puits ancien du Square du Marché (quartier Sud-Est)
  const WELL_SPEC = { x: 26, y: 18 };

  // Nénuphars animés flottant sur la rivière Est
  const WATER_LILIES = [
    { x: 30, y: 7,  kind: "water_lily_a", ox: 5, oy: 6 },
    { x: 31, y: 9,  kind: "water_lily_b", ox: 4, oy: 5 },
    { x: 30, y: 11, kind: "water_lily_a", ox: 7, oy: 4 },
    { x: 30, y: 15, kind: "water_lily_b", ox: 6, oy: 5 },
    { x: 31, y: 17, kind: "water_lily_a", ox: 3, oy: 6 },
    { x: 30, y: 19, kind: "water_lily_b", ox: 8, oy: 4 },
    { x: 31, y: 21, kind: "water_lily_a", ox: 4, oy: 6 }
  ];

  // Passage Nord & Portique ancien centré dans l'axe de la Croix Royale (Sanctuaire du Dojo)
  const NORTH_GATE = {
    id: "north_sanctuary",
    name: "Grotte du Sanctuaire (Dojo)",
    shortName: "Grotte du Dojo",
    icon: "⛩️",
    targetZone: "dojo_sanctuary",
    enabled: true,
    avenueRect: { x0: 15, x1: 16, y0: 0, y1: 10 },
    passageTiles: [[15, 2], [16, 2]],
    triggerTiles: [[15, 1], [16, 1]],
    archTiles: [[15, 0], [16, 0]],
    steles: [[14, 2], [17, 2]],
    braziers: [[14, 4], [17, 4]],
    returnSpawn: { x: 15, y: 2, dir: "down" }
  };

  // Passage Ouest vers la 2e partie du village : Les Jardins du Bourg (intact)
  const WEST_GATE = {
    id: "west_gardens",
    name: "Les Jardins du Bourg",
    shortName: "Jardins",
    icon: "🌸",
    targetZone: "village_west",
    enabled: true,
    roadRect: { x0: 0, x1: 5, y0: 13, y1: 14 },
    passageTiles: [[1, 13], [1, 14], [2, 13], [2, 14], [3, 13], [3, 14], [4, 13], [4, 14]],
    triggerTiles: [[0, 13], [0, 14]],
    signTile: [2, 12],
    returnSpawn: { x: 2, y: 13, dir: "right" }
  };

  const MAP_LAYOUT = {
    borderThickness: 2,
    plaza: { xMin: 12, xMax: 19, yMin: 11, yMax: 16 },
    roads: [
      // Place Centrale dallée (8×6 autour de la Fontaine 15..16, 13..14)
      { x0: 12, x1: 19, y0: 11, y1: 16 },
      // Grand Axe Nord-Sud (Portique Dojo Nord -> Place -> Sortie Aventure Sud)
      { x0: 15, x1: 16, y0: 2,  y1: 10, unblock: true },
      { x0: 15, x1: 16, y0: 17, y1: 23, unblock: true },
      // Grand Axe Ouest-Est (Jardins du Bourg Ouest -> Place -> Pont de la Rivière Est)
      { x0: 0,  x1: 11, y0: 13, y1: 14, unblock: true },
      { x0: 20, x1: 29, y0: 13, y1: 14 },
      // Allée Nord-Ouest : Sanctuaire de Synthèse (5..6, 6) -> Grand Axe Nord
      { x0: 5,  x1: 14, y0: 6,  y1: 6 },
      // Parvis Mairie (7..8, 12) connecté à la Place et au Panneau des Quêtes
      { x0: 7,  x1: 10, y0: 12, y1: 12 },
      // Allée Nord-Est : Tour d'Éveil (22..23, 6) -> Grand Axe Nord
      { x0: 17, x1: 23, y0: 6,  y1: 6 },
      // Parvis Enclos (23, 12) connecté au Grand Axe Est
      { x0: 22, x1: 24, y0: 12, y1: 12 },
      // Raccourci piéton Sud-Ouest entre Infirmerie et Forge & Camp
      { x0: 8,  x1: 8,  y0: 15, y1: 22 },
      // Promenade Sud unifiée reliant Infirmerie (5,21), Forge (11,21), Axe Sud, Boutique (20..21,21) et Square (26)
      { x0: 5,  x1: 26, y0: 22, y1: 22 },
      { x0: 5,  x1: 5,  y0: 21, y1: 21 },
      { x0: 11, x1: 11, y0: 21, y1: 21 },
      { x0: 20, x1: 21, y0: 21, y1: 21 },
      // Square du Marché autour du Puits Ancien (26,18)
      { x0: 26, x1: 26, y0: 15, y1: 22 },
      { x0: 25, x1: 27, y0: 17, y1: 19 }
    ],
    river: { xCols: [30, 31], yMin: 6, yMax: 23 },
    bridge: { y: 13, xStart: 30, walkableX: [29, 30], blockedX: 31 },
    decorTrees: [
      // Quartier Nord-Ouest : cerisiers en fleurs côté Jardins & Synthèse
      { x: 2,  y: 9,  kind: "garden_tree_blossom" },
      { x: 3,  y: 11, kind: "garden_tree_blossom" },
      { x: 11, y: 3,  kind: "garden_tree_blossom" },
      { x: 13, y: 8,  kind: "tree_fdr_a" },
      // Quartier Nord-Est : arbres dorés près Tour d'Éveil & Enclos
      { x: 18, y: 3,  kind: "garden_tree_gold" },
      { x: 27, y: 4,  kind: "garden_tree_gold" },
      { x: 18, y: 8,  kind: "tree_fdr_b" },
      { x: 28, y: 7,  kind: "garden_tree_gold" },
      // Quartier Sud-Ouest : transition douce vers les Jardins
      { x: 2,  y: 15, kind: "garden_tree_blossom" },
      { x: 2,  y: 22, kind: "tree_fdr_a" },
      // Quartier Sud-Est : Square du Marché & rive arborée
      { x: 28, y: 15, kind: "garden_tree_gold" },
      { x: 28, y: 22, kind: "garden_tree_gold" }
    ]
  };

  // 7 bâtiments fonctionnels organisés en 4 quartiers autour de la Croix Royale (Maison du Bourg supprimée)
  const BUILDINGS = [
    { id: "synthesis", name: "Sanctuaire de Synthèse", shortName: "Synthèse",     icon: "🔮", x: 3,  y: 2,  w: 6, h: 4, color: "#734eb2", trim: "#d8b4fe" },
    { id: "tower",     name: "Tour d'Éveil",           shortName: "Tour d'Éveil", icon: "🗼", x: 20, y: 2,  w: 6, h: 4, solidInsetX: 1, visualExtraTop: 2, color: "#4e73a8", trim: "#93c5fd" },
    { id: "hq",        name: "Mairie (QG)",            shortName: "Mairie",       icon: "🏛️", x: 5,  y: 8,  w: 6, h: 4, color: "#b97f45", trim: "#f5d08a" },
    { id: "enclosure", name: "Enclos à Monstres",      shortName: "Enclos",       icon: "🐾", x: 21, y: 8,  w: 5, h: 4, color: "#2f855a", trim: "#86efac" },
    { id: "infirmary", name: "Infirmerie",             shortName: "Infirmerie",   icon: "🏥", x: 3,  y: 17, w: 5, h: 4, color: "#2d8a6e", trim: "#6ee7b7" },
    { id: "forge",     name: "Forge & Camp",           shortName: "Forge/Camp",   icon: "⚒️", x: 9,  y: 17, w: 5, h: 4, color: "#b8642d", trim: "#fdba74" },
    { id: "shop",      name: "Boutique",               shortName: "Boutique",     icon: "🛒", x: 18, y: 17, w: 6, h: 4, color: "#b9892d", trim: "#fde047" }
  ];

  const BUILDING_THEMES = {
    infirmary: { roof: "#dc2626", hi: "#f87171", dk: "#991b1b", wall: "#f8f4ec", plinth: "#cbd5e1", door: "#38bdf8" },
    shop:      { roof: "#2563eb", hi: "#60a5fa", dk: "#1e3a8a", wall: "#f8f5ec", plinth: "#94a3b8", door: "#60a5fa" },
    forge:     { roof: "#9a4a24", hi: "#c26d3a", dk: "#612c14", wall: "#e2d6c3", plinth: "#78716c", door: "#5c2e14" },
    synthesis: { roof: "#6d28d9", hi: "#a78bfa", dk: "#4c1d95", wall: "#ede8f7", plinth: "#94a3b8", door: "#7c3aed" },
    tower:     { roof: "#3b6ea5", hi: "#7dd3fc", dk: "#1e3a5f", wall: "#eef2f6", plinth: "#94a3b8", door: "#1d4ed8" },
    dojo:      { roof: "#b45309", hi: "#d97706", dk: "#78350f", wall: "#f5ecda", plinth: "#94a3b8", door: "#7c482a" },
    hq:        { roof: "#0f766e", hi: "#2dd4bf", dk: "#115e59", wall: "#f6f0e2", plinth: "#a8a29e", door: "#78350f" },
    enclosure: { roof: "#2f855a", hi: "#4ade80", dk: "#166534", wall: "#f5efe0", plinth: "#a88964", door: "#854d0e" }
  };

  const HQ_MODAL_KEYS = [
    { id: "training", icon: "⛺", color: "text-sky-300" },
    { id: "forge",    icon: "⚒️", color: "text-amber-300" },
    { id: "slimeHut", icon: "🛖", color: "text-emerald-300" },
    { id: "vault",    icon: "🏦", color: "text-yellow-300" }
  ];

  const NPCS = [
    {
      id: "blacksmith",
      name: "Odilon",
      role: "Charbonnier",
      icon: "🪵",
      homeX: 12, homeY: 21, x: 12, y: 21, fx: 12, fy: 21,
      dir: "left", wanderRadius: 0, nextMoveAt: 0,
      tunic: "#9a3412", trim: "#fdba74", hair: "#475569", skin: "#f1c27d", hat: "bandana"
    },
    {
      id: "nurse",
      name: "Maëlys",
      role: "Cueilleuse de simples",
      icon: "🌿",
      homeX: 6, homeY: 21, x: 6, y: 21, fx: 6, fy: 21,
      dir: "down", wanderRadius: 0, nextMoveAt: 0,
      tunic: "#0f766e", trim: "#99f6e4", hair: "#f472b6", skin: "#fde0c2", hat: "nurse"
    },
    {
      id: "merchant",
      name: "Gaspard",
      role: "Colporteur",
      icon: "🎒",
      homeX: 22, homeY: 21, x: 22, y: 21, fx: 22, fy: 21,
      dir: "down", wanderRadius: 1, nextMoveAt: 2200,
      tunic: "#a16207", trim: "#fde047", hair: "#78350f", skin: "#eab676", hat: "turban"
    },
    {
      id: "tower_guard",
      name: "Firmin",
      role: "Veilleur de nuit",
      icon: "🏮",
      homeX: 21, homeY: 6, x: 21, y: 6, fx: 21, fy: 6,
      dir: "down", wanderRadius: 0, nextMoveAt: 0,
      tunic: "#1d4ed8", trim: "#93c5fd", hair: "#cbd5e1", skin: "#f1c27d", hat: "helm"
    },
    {
      id: "scholar",
      name: "Eudoxie",
      role: "Conteuse du village",
      icon: "📖",
      homeX: 9, homeY: 6, x: 9, y: 6, fx: 9, fy: 6,
      dir: "down", wanderRadius: 1, nextMoveAt: 2700,
      tunic: "#5b21b6", trim: "#d8b4fe", hair: "#e2e8f0", skin: "#f5d0a9", hat: "hood"
    },
    {
      id: "veteran",
      name: "Anselme",
      role: "Ancien dresseur",
      icon: "🎖️",
      homeX: 17, homeY: 9, x: 17, y: 9, fx: 17, fy: 9,
      dir: "left", wanderRadius: 1, nextMoveAt: 1900,
      tunic: "#991b1b", trim: "#fca5a5", hair: "#1e293b", skin: "#e0ac69", hat: "headband"
    }
  ];

  const LANTERN_COORDS = [
    // 4 coins de la Place Centrale
    { x: 12, y: 11, px: 12 * TILE + 16, py: 11 * TILE + 22, side: "right" },
    { x: 19, y: 11, px: 19 * TILE + 16, py: 11 * TILE + 22, side: "left" },
    { x: 12, y: 16, px: 12 * TILE + 16, py: 16 * TILE + 22, side: "right" },
    { x: 19, y: 16, px: 19 * TILE + 16, py: 16 * TILE + 22, side: "left" },
    // Grand Axe Ouest (vers Les Jardins du Bourg)
    { x: 4,  y: 12, px: 4 * TILE + 16,  py: 12 * TILE + 22, side: "right" },
    { x: 4,  y: 15, px: 4 * TILE + 16,  py: 15 * TILE + 22, side: "right" },
    // Grand Axe Est (vers le Pont de la Rivière)
    { x: 28, y: 12, px: 28 * TILE + 16, py: 12 * TILE + 22, side: "left" },
    { x: 27, y: 15, px: 27 * TILE + 16, py: 15 * TILE + 22, side: "left" },
    // Grand Axe Nord (Allée du Sanctuaire)
    { x: 14, y: 7,  px: 14 * TILE + 16, py: 7 * TILE + 22,  side: "right" },
    { x: 17, y: 7,  px: 17 * TILE + 16, py: 7 * TILE + 22,  side: "left" },
    // Grand Axe Sud (Route de l'Aventure)
    { x: 14, y: 18, px: 14 * TILE + 16, py: 18 * TILE + 22, side: "right" },
    { x: 17, y: 18, px: 17 * TILE + 16, py: 18 * TILE + 22, side: "left" },
    { x: 14, y: 23, px: 14 * TILE + 16, py: 23 * TILE + 22, side: "right" },
    { x: 17, y: 23, px: 17 * TILE + 16, py: 23 * TILE + 22, side: "left" },
    // Square du Marché (Puits)
    { x: 25, y: 16, px: 25 * TILE + 16, py: 16 * TILE + 22, side: "right" },
    { x: 25, y: 20, px: 25 * TILE + 16, py: 20 * TILE + 22, side: "right" }
  ];

  // Bancs symétriques de la Place, des parcs Nord et des berges Est (collision 1 tuile, 0 couloir bloqué)
  const BENCH_SPECS = [
    { x: 13, y: 11, variant: "h1" },
    { x: 18, y: 11, variant: "h1" },
    { x: 13, y: 16, variant: "h2" },
    { x: 18, y: 16, variant: "h2" },
    { x: 12, y: 9,  variant: "h1" },
    { x: 19, y: 9,  variant: "h1" },
    { x: 28, y: 17, variant: "v_r" },
    { x: 28, y: 20, variant: "v_r" }
  ];

  // Haies & buissons fleuris FDR encadrant les 4 quartiers (hors axes de passage et PNJ)
  const HEDGE_SPECS = [
    { x: 2,  y: 5,  kind: "bush_pink" }, { x: 2,  y: 6,  kind: "bush" },
    { x: 10, y: 5,  kind: "bush_blue" }, { x: 12, y: 4,  kind: "bush_pink" },
    { x: 4,  y: 10, kind: "bush_pink" }, { x: 12, y: 7,  kind: "bush_blue" },
    { x: 19, y: 5,  kind: "bush_blue" }, { x: 26, y: 5,  kind: "bush_red" },
    { x: 27, y: 6,  kind: "bush" },      { x: 19, y: 7,  kind: "bush_pink" },
    { x: 20, y: 10, kind: "bush" },      { x: 29, y: 9,  kind: "bush_red" },
    { x: 29, y: 10, kind: "bush_pink" },
    { x: 3,  y: 16, kind: "bush_pink" }, { x: 6,  y: 16, kind: "bush" },
    { x: 10, y: 16, kind: "bush_blue" }, { x: 3,  y: 21, kind: "bush_pink" },
    { x: 20, y: 16, kind: "bush_red" },  { x: 23, y: 16, kind: "bush_pink" },
    { x: 24, y: 18, kind: "bush" },      { x: 24, y: 19, kind: "bush_blue" },
    { x: 29, y: 19, kind: "bush_pink" }, { x: 29, y: 21, kind: "bush_red" }
  ];

  // Massifs fleuris praticables (décor au sol sans collision)
  const FLOWERBED_SPECS = [
    // Nord-Ouest (Synthèse, Mairie & entrée Jardins)
    { x: 2,  y: 7,  kind: "flowerbed_p" }, { x: 3,  y: 7,  kind: "flowerbed_w" },
    { x: 4,  y: 7,  kind: "flowerbed_b" }, { x: 10, y: 4,  kind: "flowerbed_w" },
    { x: 12, y: 5,  kind: "flowerbed_p" }, { x: 13, y: 5,  kind: "flowerbed_b" },
    { x: 11, y: 7,  kind: "flowerbed_r" }, { x: 13, y: 7,  kind: "flowerbed_w" },
    { x: 13, y: 9,  kind: "flowerbed_p" }, { x: 13, y: 10, kind: "flowerbed_w" },
    { x: 2,  y: 11, kind: "flowerbed_p" }, { x: 3,  y: 12, kind: "flowerbed_w" },
    { x: 5,  y: 12, kind: "flowerbed_p" },
    // Nord-Est (Tour d'Éveil, Enclos & Pré clôturé)
    { x: 18, y: 5,  kind: "flowerbed_b" }, { x: 19, y: 4,  kind: "flowerbed_w" },
    { x: 26, y: 4,  kind: "flowerbed_r" }, { x: 28, y: 5,  kind: "flowerbed_w" },
    { x: 18, y: 7,  kind: "flowerbed_b" }, { x: 20, y: 7,  kind: "flowerbed_w" },
    { x: 21, y: 7,  kind: "flowerbed_p" }, { x: 26, y: 9,  kind: "flowerbed_w" },
    { x: 27, y: 9,  kind: "flowerbed_r" }, { x: 27, y: 10, kind: "flowerbed_w" },
    { x: 28, y: 10, kind: "flowerbed_p" }, { x: 20, y: 11, kind: "flowerbed_b" },
    { x: 25, y: 12, kind: "flowerbed_w" },
    // Sud-Ouest (Infirmerie & Forge)
    { x: 3,  y: 15, kind: "flowerbed_p" }, { x: 5,  y: 15, kind: "flowerbed_w" },
    { x: 6,  y: 15, kind: "flowerbed_b" }, { x: 9,  y: 15, kind: "flowerbed_w" },
    { x: 10, y: 15, kind: "flowerbed_r" }, { x: 11, y: 15, kind: "flowerbed_p" },
    { x: 3,  y: 22, kind: "flowerbed_w" }, { x: 4,  y: 22, kind: "flowerbed_p" },
    { x: 10, y: 23, kind: "flowerbed_b" }, { x: 12, y: 23, kind: "flowerbed_w" },
    // Sud-Est (Boutique, Square du Marché & berges)
    { x: 20, y: 15, kind: "flowerbed_r" }, { x: 21, y: 15, kind: "flowerbed_w" },
    { x: 22, y: 15, kind: "flowerbed_p" }, { x: 23, y: 15, kind: "flowerbed_b" },
    { x: 18, y: 21, kind: "flowerbed_w" }, { x: 19, y: 21, kind: "flowerbed_p" },
    { x: 19, y: 23, kind: "flowerbed_r" }, { x: 20, y: 23, kind: "flowerbed_w" },
    { x: 28, y: 16, kind: "flowerbed_w" }, { x: 29, y: 16, kind: "flowerbed_p" },
    { x: 29, y: 17, kind: "flowerbed_b" }, { x: 29, y: 18, kind: "flowerbed_w" },
    { x: 27, y: 20, kind: "flowerbed_r" }, { x: 27, y: 21, kind: "flowerbed_w" },
    { x: 28, y: 21, kind: "flowerbed_p" }
  ];

  const FENCE_SPECS = [
    // Clôtures du petit pré fleuri à l'est de l'Enclos
    { x1: 26 * TILE + 2, y1: 8 * TILE + 10,  x2: 28 * TILE + 26, tiles: [[26, 8], [27, 8], [28, 8]],   sortY: 8 * TILE + 24 },
    { x1: 26 * TILE + 2, y1: 11 * TILE + 12, x2: 27 * TILE + 26, tiles: [[26, 11], [27, 11]],          sortY: 11 * TILE + 26 },
    // Clôtures décoratives de la Promenade Sud
    { x1: 7 * TILE + 2,  y1: 23 * TILE + 10, x2: 9 * TILE + 26,  tiles: [[7, 23], [8, 23], [9, 23]],   sortY: 23 * TILE + 24 },
    { x1: 22 * TILE + 2, y1: 23 * TILE + 10, x2: 24 * TILE + 26, tiles: [[22, 23], [23, 23], [24, 23]], sortY: 23 * TILE + 24 }
  ];

  const COMPANION_ELEMENT_COLORS = {
    fire:    ["#f97316", "#fed7aa", "#c2410c"],
    ice:     ["#38bdf8", "#e0f2fe", "#0284c7"],
    water:   ["#0ea5e9", "#bae6fd", "#0369a1"],
    thunder: ["#eab308", "#fef08a", "#a16207"],
    wind:    ["#34d399", "#d1fae5", "#047857"],
    nature:  ["#22c55e", "#bbf7d0", "#15803d"],
    earth:   ["#d97706", "#fde68a", "#92400e"],
    light:   ["#facc15", "#fef9c3", "#ca8a04"],
    dark:    ["#a855f7", "#e9d5ff", "#6b21a8"],
    phys:    ["#94a3b8", "#e2e8f0", "#475569"]
  };
  const COMPANION_DEFAULT_COLORS = ["#38bdf8", "#bae6fd", "#0284c7"];

  const TILE_SPECS = {
    grassPatches: [
      [[2, 4, 6, 4], [18, 16, 8, 4], [8, 24, 6, 4]],
      [[14, 2, 8, 4], [4, 18, 6, 4], [22, 24, 6, 4]],
      [[6, 8, 8, 4], [20, 6, 6, 4], [12, 22, 8, 4]]
    ],
    grassTufts: [
      [[5, 11], [21, 7], [15, 25]],
      [[8, 6], [24, 17], [11, 23]],
      [[4, 22], [17, 13], [26, 6]]
    ],
    flowerStems: [[6, 8], [20, 12], [11, 22], [23, 24]],
    wildflowerSpots: [[6, 7], [20, 11], [11, 21], [23, 23]],
    wildflowerPalette: ["#fef08a", "#fb7185", "#f8fafc", "#60a5fa"],
    pathStones: [
      [[4, 5, 7, 5], [18, 4, 8, 5], [11, 15, 8, 5], [22, 22, 6, 5]],
      [[3, 12, 8, 5], [16, 6, 7, 5], [21, 17, 7, 5], [8, 24, 8, 4]]
    ],
    plazaQuads: [[1, 1], [17, 1], [1, 17], [17, 17]],
    bridgePosts: [[2, 1], [26, 1], [2, 24], [26, 24]],
    campfireStones: [
      [-10, 1], [-6, 5], [0, 6], [6, 5], [10, 1],
      [-9, -3], [9, -3], [-4, -5], [4, -5]
    ]
  };

  const KEY_DIRECTIONS = {
    ArrowUp: [0, -1], z: [0, -1], Z: [0, -1],
    ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
    ArrowLeft: [-1, 0], q: [-1, 0], Q: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
  };

  /* ==========================================================================
     DIALOGUES CONTEXTUELS DES 6 PNJ EXTÉRIEURS (Ambiance, conseils & quêtes)
     ========================================================================== */
  const NPC_DIALOGUES = {
    blacksmith: { actionLabel: null, actionBuildingId: null },
    nurse:      { actionLabel: null, actionBuildingId: null },
    merchant:   { actionLabel: null, actionBuildingId: null },
    tower_guard:{ actionLabel: null, actionBuildingId: null },
    scholar:    { actionLabel: null, actionBuildingId: null },
    veteran:    { actionLabel: null, actionBuildingId: null },
    fallbackText: "Bonjour, voyageur ! Le village t'accueille à bras ouverts."
  };

  function buildNpcDialogueData(npc, questCtx) {
    const hasState = typeof state !== "undefined" && !!state;
    const party = (hasState && Array.isArray(state.party)) ? state.party : [];
    const readyQuest = questCtx ? questCtx.readyQuest : null;
    const linkedQuest = questCtx ? questCtx.linkedQuest : null;
    const questMeta = {
      questClaimUid: readyQuest ? readyQuest.uid : null,
      questTitle: linkedQuest ? linkedQuest.title : null,
      questProgressText: linkedQuest ? `${linkedQuest.progress}/${linkedQuest.goal}` : null,
      questRewardLabel: readyQuest && readyQuest.reward ? readyQuest.reward.label : null
    };

    switch (npc.id) {
      case "blacksmith": {
        const fgLv = (hasState && state.hq && state.hq.forge) || 1;
        const shards = hasState ? ((state.relics && state.relics.forge_shard) || 0) : 0;
        const cores = hasState ? ((state.relics && state.relics.forge_core) || 0) : 0;
        const matLine = (shards > 0 || cores > 0)
          ? `Oh, tu transportes ${shards} Éclat(s) de Forge 🔩 et ${cores} Noyau(x) de Forge 💠 : à la Forge, ça allégera la note en Or !`
          : `Récupère des Éclats de Forge 🔩 en exploration ou dans la Tour d'Éveil pour payer moins d'Or à la Forge.`;
        return {
          text: `Je livre le charbon à la Forge, alors j'en sais des choses : elle est au Niveau ${fgLv}/10 (plafond d'équipement +${fgLv}). ${matLine}`,
          actionLabel: null,
          actionBuildingId: null,
          ...questMeta
        };
      }

      case "nurse": {
        const injuredCount = party.filter(m => (m.injuredBattles || 0) > 0).length;
        const needHealCount = party.filter(m => {
          if ((m.injuredBattles || 0) > 0) return true;
          if (typeof computeStats === "function") {
            const st = computeStats(m);
            return m.hp < st.maxHp || m.mp < st.maxMp;
          }
          return false;
        }).length;
        const debuff = (hasState && state.recoveryDebuffBattles) || 0;
        let text = "";
        if (injuredCount > 0) {
          text = `Attention ! ${injuredCount} monstre(s) de ton équipe souffre(nt) encore de blessures de combat. Mes herbes n'y suffiront pas : file à l'Infirmerie pour un soin complet au comptoir !`;
        } else if (needHealCount > 0) {
          text = `Ton équipe a laissé des forces en chemin (${needHealCount} compagnon(s) à restaurer). Va à l'Infirmerie : un passage au comptoir leur rendra 100 % de leurs PV et PM.`;
        } else if (debuff > 0) {
          text = `Tes monstres ont leurs PV au complet, mais ils sont encore en convalescence (${debuff} combat(s)). Entre à l'Infirmerie pour dissiper cet état au comptoir !`;
        } else {
          text = `Quelle belle vitalité ! Tes compagnons sont en pleine forme. Si la route devient rude pendant que je cueille mes herbes, l'Infirmerie t'accueillera.`;
        }
        return {
          text,
          actionLabel: null,
          actionBuildingId: null,
          ...questMeta
        };
      }

      case "merchant": {
        const gold = hasState ? (state.gold || 0) : 0;
        const awShards = hasState ? (Number(state.awakeningShards) || 0) : 0;
        const minRelicCost = (typeof AWAKENING_RELICS !== "undefined" && AWAKENING_RELICS)
          ? Math.min(...Object.values(AWAKENING_RELICS).map(r => Number(r?.shardCost) || Infinity))
          : 50;
        const relicNote = awShards >= minRelicCost
          ? `Oh ! Tu possèdes ${awShards} Éclats d'Éveil ✨ ! Va voir le rayon Reliques d'Éveil de la Boutique : des trésors rares sont à ta portée.`
          : `La Boutique a aussi un rayon Reliques d'Éveil : vas-y dès que tu auras réuni ${minRelicCost} Éclats d'Éveil ✨.`;
        const purseNote = gold >= 1000
          ? `Avec ${gold} Or en poche, va voir la Boutique : équipements et parchemins de choix t'attendent au comptoir !`
          : `Tu disposes de ${gold} Or : la Boutique a toujours des herbes de soin et des appâts à petit prix.`;
        return {
          text: `J'ai porté mon sac sur toutes les routes, crois-moi ! ${purseNote} ${relicNote}`,
          actionLabel: null,
          actionBuildingId: null,
          ...questMeta
        };
      }

      case "tower_guard": {
        const best = hasState ? (state.towerBestFloor || 0) : 0;
        const recordNote = best > 0
          ? `Ton record actuel culmine à l'étage ${best}.`
          : `Tu n'as pas encore gravé ton nom dans les archives de la Tour : relève le défi !`;
        return {
          text: `Mes rondes passent au pied de la Tour chaque nuit. Elle obéit à la loi du « Stop ou Encore ». ${recordNote} Chaque palier de 8 étages durcit l'épreuve, mais dès l'étage 25 tu peux décrocher des Joyaux Prisme-Arc ! Franchis le portail de la Tour quand ton équipe sera prête.`,
          actionLabel: null,
          actionBuildingId: null,
          ...questMeta
        };
      }

      case "scholar": {
        const freePcMon = party.find(m => m && ((m.unspentPC || m.freePC || 0) > 0));
        const evoReadyMon = party.find(m => {
          if (!m) return false;
          const stg = m.evoStage || 0;
          if (stg >= 2) return false;
          if (stg === 0) {
            const reqLv1 = typeof getEvo1RequiredLevel === "function" ? getEvo1RequiredLevel(m) : 20;
            return (m.level || 1) >= reqLv1;
          }
          if (typeof getEvo2Requirement === "function") {
            const req2 = getEvo2Requirement(m);
            const reqLv2 = (req2 && req2.reqLv) || 40;
            return (m.level || 1) >= reqLv2;
          }
          return (m.level || 1) >= 40;
        });
        let advice = `Les vieux contes disent vrai : en fusionnant deux monstres au Sanctuaire, le rejeton hérite de 50 % des arbres retenus de chaque parent et convertit le surplus en PC libres ! Va donc consulter l'Autel Runique.`;
        if (evoReadyMon) {
          const dName = typeof getMonsterDisplayName === "function"
            ? getMonsterDisplayName(evoReadyMon.speciesId, evoReadyMon.evoStage || 0, false)
            : evoReadyMon.speciesId;
          advice = `Comme dans mes récits ! ${dName} (Niv.${evoReadyMon.level}) dégage une aura prête pour l'Évolution (+4/+8 PC bonus à la clé) ! Cours au Sanctuaire accomplir le rituel.`;
        } else if (freePcMon) {
          const pcCount = freePcMon.unspentPC || freePcMon.freePC || 0;
          const dName = typeof getMonsterDisplayName === "function"
            ? getMonsterDisplayName(freePcMon.speciesId, freePcMon.evoStage || 0, false)
            : freePcMon.speciesId;
          advice = `Sais-tu que ${dName} dispose encore de ${pcCount} PC non attribués ? Pense à débloquer ses paliers 50 / 100 / 150 PC, ou entre au Sanctuaire pour préparer une nouvelle lignée !`;
        }
        return {
          text: advice,
          actionLabel: null,
          actionBuildingId: null,
          ...questMeta
        };
      }

      case "veteran": {
        let clearedCount = 0;
        if (hasState && state.dojoCleared != null) {
          if (Array.isArray(state.dojoCleared)) clearedCount = state.dojoCleared.length;
          else if (typeof state.dojoCleared === "object") clearedCount = Object.values(state.dojoCleared).filter(Boolean).length;
          else clearedCount = Number(state.dojoCleared) || 0;
        }
        const totalDojo = (typeof DOJO_TOURNAMENTS !== "undefined" && Array.isArray(DOJO_TOURNAMENTS)) ? DOJO_TOURNAMENTS.length : 9;
        const progressNote = clearedCount >= totalDojo
          ? `Tu as conquis les ${totalDojo} tournois du Dojo ! Même à mon époque, on n'avait jamais vu ça.`
          : `Tu as validé ${clearedCount}/${totalDojo} tournois au Dojo.`;
        return {
          text: `De mon temps, j'ai mordu le sable de l'Arène : le timing fait la différence ! ${progressNote} Concentre ta Tension avant une attaque décisive et vise les Sceaux Argent ou Or lors de tes synthèses. ${clearedCount >= totalDojo ? "" : "Le Dojo prend les inscriptions, ne traîne pas !"}`,
          actionLabel: null,
          actionBuildingId: null,
          ...questMeta
        };
      }

      default:
        return { text: NPC_DIALOGUES.fallbackText, actionLabel: null, actionBuildingId: null };
    }
  }

  /* ==========================================================================
     TEMPLATES HTML STATIQUES (Boîte dialogue, Modales, Shell Village 2D)
     ========================================================================== */
  const TEMPLATES = {
    dialogueBox(d, escHtml) {
      return `
      <div style="position:relative;padding-top:11px">
        <div style="position:relative;z-index:2;display:inline-flex;align-items:center;gap:6px;margin-left:10px;margin-bottom:-9px;background:linear-gradient(180deg,${escHtml(d.tunic)},#182030);border:2px solid #182030;box-shadow:inset 0 0 0 1.5px ${escHtml(d.trim)},0 2px 6px rgba(0,0,0,.45);border-radius:8px 8px 4px 4px;padding:3px 10px 3px 6px">
          <span style="width:22px;height:22px;border-radius:6px;background:rgba(15,23,42,.55);border:1px solid ${escHtml(d.trim)};display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0">${d.icon}</span>
          <span style="font-size:12px;font-weight:900;color:#fff;letter-spacing:.2px">${escHtml(d.name)}</span>
          <span style="font-size:9.5px;color:#fde68a;font-weight:800;opacity:.92">· ${escHtml(d.role)}</span>
        </div>
        <div style="position:relative;background:linear-gradient(180deg,#fdfcf7,#eef2f6);border:3px solid #182030;box-shadow:inset 0 0 0 2px #94a3b8,inset 0 0 0 4px #fff,0 8px 22px rgba(0,0,0,.62);border-radius:12px;padding:15px 13px 10px 13px;color:#0f172a">
          <button type="button" id="village2d-dialogue-close" style="position:absolute;top:7px;right:8px;background:#1e293b;border:2px solid #475569;color:#f8fafc;border-radius:7px;padding:3px 8px;font-size:10.5px;font-weight:900;cursor:pointer">Fermer ✖</button>
          <p style="font-size:12px;line-height:1.48;color:#0f172a;font-weight:700;margin:0 0 ${(d.actionLabel || d.questTitle) ? "8px" : "2px"} 0;padding-right:66px">${escHtml(d.text)}</p>
          ${d.questTitle ? `
            <div style="background:#1e293b;border:2px solid ${d.questClaimUid ? "#f59e0b" : "#475569"};border-radius:8px;padding:6px 9px;margin-bottom:${d.actionLabel ? "8px" : "2px"};display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div style="font-size:10.5px;color:#fde68a;font-weight:800">
                📜 Quête : <span style="color:#fff">${escHtml(d.questTitle)}</span> <span style="color:#cbd5e1">(${escHtml(d.questProgressText || "")})</span>
              </div>
              ${d.questClaimUid ? `<button type="button" id="village2d-dialogue-quest-claim" style="background:linear-gradient(180deg,#10b981,#047857);border:2px solid #182030;color:#fff;border-radius:7px;padding:4px 10px;font-size:10.5px;font-weight:900;cursor:pointer">🎁 Réclamer (${escHtml(d.questRewardLabel || "")})</button>` : ""}
            </div>
          ` : ""}
          <div style="display:flex;align-items:center;justify-content:${d.actionLabel ? "space-between" : "flex-end"};gap:8px">
            ${d.actionLabel ? `<button type="button" id="village2d-dialogue-action" style="background:linear-gradient(180deg,#d97706,#b45309);border:2px solid #182030;color:#fffbeb;border-radius:8px;padding:5px 12px;font-size:11px;font-weight:900;cursor:pointer">${escHtml(d.actionLabel)} →</button>` : ""}
            <span class="v2d-caret" style="font-size:13px;line-height:1;color:#dc2626;font-weight:900;user-select:none">▼</span>
          </div>
        </div>
      </div>
    `;
    },

    questBoardModal({ quests, completedTotal, readyCount, npcs }, escHtml) {
      const cardsHtml = quests.map(q => {
        const sponsor = npcs.find(n => n.id === q.npcId);
        const sponsorLabel = sponsor ? `${sponsor.icon} ${sponsor.name}` : "🏘️ Village";
        const pct = q.goal > 0 ? Math.max(0, Math.min(100, Math.round(((q.progress || 0) / q.goal) * 100))) : 0;
        const isDone = Boolean(q.completed && !q.claimed);

        return `
        <div class="bg-[#131924] border ${isDone ? "border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.25)]" : "border-slate-700"} rounded-xl p-2.5 mb-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm">${q.icon || "📜"}</span>
                <span class="text-xs font-black ${isDone ? "text-amber-300" : "text-white"}">${escHtml(q.title)}</span>
                <span class="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-bold">${escHtml(sponsorLabel)}</span>
              </div>
              <div class="text-[10.5px] text-slate-300 mt-1 leading-snug">${escHtml(q.desc)}</div>
            </div>
            ${isDone
              ? `<span class="text-[9.5px] px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black shrink-0">PRÊTE !</span>`
              : `<span class="text-[9.5px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold shrink-0">En cours</span>`
            }
          </div>

          <div class="mt-2">
            <div class="flex items-center justify-between text-[10px] font-stat mb-1">
              <span class="text-slate-400">Progression</span>
              <span class="${isDone ? "text-emerald-300 font-black" : "text-sky-300 font-bold"}">${q.progress}/${q.goal}</span>
            </div>
            <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div class="h-full ${isDone ? "bg-amber-400" : "bg-sky-400"} transition-all" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="mt-2.5 pt-2 border-t border-slate-800/90 flex items-center justify-between gap-2">
            <div class="text-[10.5px] font-black text-amber-200">
              Récompense : <span class="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/40">${escHtml((q.reward && q.reward.label) || "🪙 Or")}</span>
            </div>
            ${isDone
              ? `<button type="button" onclick="Village2D.claimQuest('${q.uid}','board')" class="rpg-btn rpg-btn-gold px-3 py-1.5 text-[11px] font-black shrink-0">🎁 Réclamer</button>`
              : `<span class="text-[10px] text-slate-500 font-bold">Objectif requis</span>`
            }
          </div>
        </div>
      `;
      }).join("");

      return `
      <div class="flex items-center justify-between gap-2 mb-2">
        <h3 class="text-sm font-black text-amber-300">📜 Panneau des Quêtes du Village</h3>
        <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-amber-500/40 text-amber-200 font-stat font-bold">Accomplies : ${completedTotal}</span>
      </div>
      <p class="text-[10.5px] text-slate-300 mb-2.5">
        Complétez des contrats pour les habitants du village et réclamez vos récompenses ici ou auprès du PNJ commanditaire${readyCount > 0 ? ` (<b class="text-amber-300">${readyCount} prête(s)</b>)` : ""}.
      </p>
      <div class="max-h-[56dvh] overflow-y-auto pr-0.5">${cardsHtml}</div>
      <button type="button" onclick="Village2D.closeBuildingModal()" class="rpg-btn w-full py-2 text-xs mt-2">Fermer</button>
    `;
    },

    hqModal({ items, gold, discPct }, escHtml) {
      const cardsHtml = items.map(item => `
        <div class="bg-[#131924] border border-slate-700 rounded-xl p-2.5 mb-2 flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-base">${item.icon}</span>
              <span class="text-xs font-black ${item.color}">${escHtml(item.name)}</span>
              <span class="font-stat text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-white font-bold">Niv.${item.lv}/10</span>
            </div>
            <div class="text-[10px] text-slate-300 mt-0.5">${item.summary}</div>
          </div>
          ${item.lv < 10 ? `
            <button onclick="Village2D.handleAction('upgradeHQ','${item.id}')" ${gold < item.cost ? "disabled" : ""} class="rpg-btn rpg-btn-gold px-2.5 py-1.5 text-[10px] shrink-0">
              ⬆️ Niv.${item.lv + 1}<br/><span class="font-stat">🪙 ${item.cost}</span>
            </button>
          ` : `<span class="text-[10px] font-black text-emerald-400 px-2 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 shrink-0">MAX</span>`}
        </div>
      `).join("");

      return `
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm font-black text-amber-300">🏛️ Mairie — Améliorations du QG</h3>
        <span class="text-[10px] font-stat text-amber-200 font-bold">🪙 ${gold} Or</span>
      </div>
      <p class="text-[10px] text-slate-300 mb-2.5">Développez les infrastructures du village (Réduction Talents : <b>-${discPct}%</b>).</p>
      <div class="max-h-[56dvh] overflow-y-auto">${cardsHtml}</div>
      <button onclick="Village2D.closeBuildingModal()" class="rpg-btn w-full py-2 text-xs mt-2">Fermer</button>
    `;
    },

    infirmaryModal({ gold, infCost, recoveryDebuffBattles, needsCare, partyCards }, escHtml) {
      const partyStatusHtml = partyCards.map(c => `
        <div class="bg-[#131924] border ${c.inj > 0 ? "border-rose-500/70" : c.hpPct < 100 || c.mpPct < 100 ? "border-amber-500/50" : "border-slate-700/80"} rounded-lg p-1.5 flex flex-col items-center text-center">
          ${c.svg}
          <div class="text-[9.5px] font-bold text-white truncate w-full mt-0.5">${escHtml(c.dispName)}</div>
          ${c.inj > 0 ? `<span class="text-[8.5px] px-1 rounded bg-rose-950 border border-rose-500 text-rose-200 font-bold mt-0.5">🤕 Blessé (${c.inj})</span>` : ""}
          <div class="w-full mt-1 space-y-0.5 font-stat text-[8.5px]">
            <div class="flex justify-between text-emerald-300"><span>PV</span><span>${c.hp}/${c.maxHp}</span></div>
            <div class="w-full h-1 bg-slate-900 rounded-full overflow-hidden"><div class="h-full bg-emerald-400" style="width:${c.hpPct}%"></div></div>
            <div class="flex justify-between text-sky-300"><span>PM</span><span>${c.mp}/${c.maxMp}</span></div>
            <div class="w-full h-1 bg-slate-900 rounded-full overflow-hidden"><div class="h-full bg-sky-400" style="width:${c.mpPct}%"></div></div>
          </div>
        </div>
      `).join("");

      return `
      <div class="flex items-center justify-between gap-2 mb-2">
        <h3 class="text-sm font-black text-emerald-300">🏥 Infirmerie du Village</h3>
        <span class="text-[10px] font-stat text-amber-200 font-bold">🪙 ${gold} Or</span>
      </div>
      ${recoveryDebuffBattles > 0 ? `<div class="mb-2 text-[10px] px-2 py-1 rounded bg-amber-950/80 border border-amber-400 text-amber-200 font-bold">🩹 Convalescence active : ${recoveryDebuffBattles} combat(s)</div>` : ""}
      <div class="grid grid-cols-3 gap-1.5 mb-2.5">${partyStatusHtml}</div>
      <p class="text-[10px] text-slate-300 mb-2.5">
        Soignez intégralement votre équipe (100% PV/PM + guérison des blessures) ou utilisez le Soin de Secours gratuit.
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="Village2D.handleAction('payInfirmary')" ${((!needsCare && recoveryDebuffBattles <= 0) || gold < infCost) ? "disabled" : ""} class="rpg-btn rpg-btn-emerald py-2 px-2 text-[10px] leading-tight">
          🏥 Soin Complet<br/><span class="font-black">🪙 ${infCost} Or</span>
        </button>
        <button onclick="Village2D.handleAction('emergencyRecovery')" ${!needsCare ? "disabled" : ""} class="rpg-btn rpg-btn-orange py-2 px-2 text-[10px] leading-tight">
          🩹 Secours Gratuit<br/><span class="font-normal">75% PV / 50% PM</span>
        </button>
      </div>
      <button onclick="Village2D.closeBuildingModal()" class="rpg-btn w-full py-2 text-xs mt-2">Fermer</button>
    `;
    },

    forgeCampModal({ subTab, fgLv, fgDisc, shardOwned, coreOwned, gold, trLv, trSlots, trXpPct, trainingUsedCount, trainingSlotCards, eqRows }, escHtml) {
      let bodyHtml = "";
      if (subTab === "training") {
        const slotCardsHtml = trainingSlotCards.map(slot => {
          if (slot.occupied) {
            return `
            <div class="bg-[#131924] border border-sky-400/70 rounded-lg p-2 flex flex-col items-center text-center relative">
              <button onclick="Village2D.handleAction('removeTraining','${slot.uid}')" class="absolute top-1 right-1 text-[10px] text-rose-400 font-black px-1">✖</button>
              ${slot.svg}
              <span class="text-[10px] font-bold truncate w-full mt-1">${escHtml(slot.dispName)}</span>
              <span class="text-[9px] text-amber-300">Niv.${slot.level} • ${trXpPct}% XP</span>
            </div>
          `;
          }
          return `
            <button onclick="Village2D.openTrainingAssignList()" class="bg-[#131924] border-2 border-dashed border-slate-600 rounded-lg p-2 flex flex-col items-center justify-center text-center min-h-[82px] hover:border-sky-400">
              <span class="text-base text-slate-400">➕</span>
              <span class="text-[10px] font-bold text-slate-400 mt-1">Assigner</span>
              <span class="text-[9px] text-sky-300">${trXpPct}% XP</span>
            </button>
          `;
        }).join("");
        bodyHtml = `
        <p class="text-[10px] text-slate-300 mb-2">
          Camp d'Entraînement <b>Niv.${trLv}</b> : <b>${trSlots} slot(s)</b> • <b>${trXpPct}%</b> de l'XP de combat gagnée en réserve.
        </p>
        <div class="grid grid-cols-2 gap-2">${slotCardsHtml}</div>
      `;
      } else {
        const eqListHtml = eqRows.map(r => {
          const reqsHtml = r.eqLv >= r.maxEqRank ? "" : `
            <div class="flex items-center flex-wrap gap-1.5 mt-1 text-[9.5px] font-stat">
              ${r.regionalKey ? `<span class="px-1.5 py-0.5 rounded bg-slate-900/90 border ${r.regionalHave >= r.regionalCost ? "border-emerald-500/40 text-emerald-300" : "border-rose-500/40 text-rose-300"}" title="${escHtml(r.regionalName)}">${r.regionalIcon} ${r.regionalHave}/${r.regionalCost}</span>` : ""}
              <span class="px-1.5 py-0.5 rounded bg-slate-900/90 border ${r.matHave >= r.matCost ? "border-emerald-500/40 text-emerald-300" : "border-rose-500/40 text-rose-300"}" title="${escHtml(r.matName)}">${r.matIcon} ${r.matHave}/${r.matCost}</span>
              <span class="px-1.5 py-0.5 rounded bg-slate-900/90 border ${r.goldHave >= r.fCost ? "border-amber-400/40 text-yellow-300" : "border-rose-500/40 text-rose-300"}">🪙 ${r.goldHave}/${r.fCost}</span>
            </div>`;
          return `
          <div class="bg-[#131924] border ${r.eqLv >= r.maxEqRank ? "border-amber-400/80" : "border-slate-700"} rounded-lg p-2 mb-1.5 flex items-center justify-between gap-2 ${r.unlocked ? "" : "opacity-65"}">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm">${r.icon}</span>
                <span class="text-xs font-black text-white">${escHtml(r.name)}</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700">${r.rankBadge} <span class="text-slate-400">/ +${fgLv}</span></span>
              </div>
              <div class="text-[10px] text-slate-300 mt-0.5">${r.summary}</div>
              ${reqsHtml}
            </div>
            ${r.eqLv >= r.maxEqRank ? `<span class="text-[10px] font-black text-amber-300 shrink-0">MAX</span>` :
              !r.unlocked ? `<span class="text-[10px] text-slate-400 shrink-0">Non possédé</span>` :
              r.eqLv >= fgLv ? `<span class="text-[10px] text-rose-300 shrink-0">Forge N.${r.eqLv + 1}</span>` :
              `<button onclick="Village2D.handleAction('upgradeEquip','${r.id}')" ${r.canForge ? "" : "disabled"} class="rpg-btn rpg-btn-gold px-2 py-1 text-[10px] shrink-0 leading-tight text-center">
                ⚒️ ${r.nextBadge}<br/>🪙 ${r.fCost}
              </button>`}
          </div>`;
        }).join("");

        bodyHtml = `
        <div class="flex items-center justify-between bg-[#0f1420] border border-slate-700/80 rounded-lg px-2.5 py-1.5 mb-2 text-[10px] font-bold">
          <span class="text-slate-300">Forge N.${fgLv} (-${fgDisc}%)</span>
          <div class="flex items-center gap-2 font-stat">
            <span class="text-amber-200">🔩 ${shardOwned}</span>
            <span class="text-cyan-300">💠 ${coreOwned}</span>
            <span class="text-yellow-300">🪙 ${gold}</span>
          </div>
        </div>
        <div class="max-h-[46dvh] overflow-y-auto">${eqListHtml}</div>
      `;
      }

      return `
      <h3 class="text-sm font-black text-amber-300 mb-2">⚒️ Forge & Camp d'Entraînement</h3>
      <div class="grid grid-cols-2 gap-1.5 mb-2.5">
        <button onclick="Village2D.openForgeCamp('forge')" class="py-1.5 px-2 rounded-lg text-xs font-black border ${subTab !== "training" ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-slate-900 border-slate-700 text-slate-400"}">⚒️ Forge (+${fgLv})</button>
        <button onclick="Village2D.openForgeCamp('training')" class="py-1.5 px-2 rounded-lg text-xs font-black border ${subTab === "training" ? "bg-sky-500/20 border-sky-400 text-sky-200" : "bg-slate-900 border-slate-700 text-slate-400"}">⛺ Entraîn. (${trainingUsedCount}/${trSlots})</button>
      </div>
      ${bodyHtml}
      <button onclick="Village2D.closeBuildingModal()" class="rpg-btn w-full py-2 text-xs mt-2">Fermer</button>
    `;
    },

    trainingAssignModal(rows, escHtml) {
      const listHtml = rows.map(r => `
        <button onclick="Village2D.handleAction('assignTraining','${r.uid}')" class="rpg-btn p-2 flex items-center gap-2 text-left w-full mb-1.5">
          ${r.svg}
          <div class="flex-1">
            <div class="text-xs font-black text-white">${escHtml(r.dispName)}</div>
            <div class="text-[10px] text-slate-400">Rang ${r.rank} • Niv.${r.level} (+${r.plus})</div>
          </div>
          <span class="text-[10px] text-sky-300 font-bold">Assigner</span>
        </button>
      `).join("");

      return `
      <h3 class="text-sm font-black text-sky-300 mb-2">⛺ Assigner au Camp d'Entraînement</h3>
      <div class="max-h-[52dvh] overflow-y-auto">${listHtml}</div>
      <button onclick="Village2D.openForgeCamp('training')" class="rpg-btn w-full py-2 text-xs mt-2">← Retour</button>
    `;
    },

    towerModal({ bestFloor, partyCount, leaderRows }, escHtml) {
      const leaderCards = leaderRows.map(r => `
        <button onclick="Village2D.selectTowerLeader(${r.idx})" class="p-2 rounded-xl border text-center flex flex-col items-center transition-all ${r.isSel ? "bg-sky-500/20 border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.28)]" : "bg-[#131924] border-slate-700 opacity-80"}">
          ${r.svg}
          <span class="text-[10px] font-black text-white truncate w-full mt-1">${escHtml(r.dispName)}</span>
          <span class="text-[9px] text-amber-300 font-stat">Niv.${r.level}</span>
          <span class="text-[8.5px] text-slate-300 font-stat">PV ${r.hp}/${r.maxHp}</span>
          ${r.isSel ? `<span class="mt-1 text-[8.5px] px-1.5 py-0.5 rounded bg-sky-500 text-slate-950 font-black">👑 CHEF</span>` : `<span class="mt-1 text-[8.5px] text-slate-400">Choisir</span>`}
        </button>
      `).join("");

      return `
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm font-black text-sky-300">🗼 Tour d'Éveil — Stop ou Encore</h3>
        <span class="text-[10px] px-2 py-0.5 rounded bg-amber-950 border border-amber-500/50 text-amber-200 font-stat font-bold">Record : Ét. ${bestFloor}</span>
      </div>
      <p class="text-[10px] text-slate-300 mb-2.5">
        Gravissez les étages et sécurisez vos Éclats & Joyaux d'Éveil (Joyaux Prisme-Arc dès l'étage 25). Choisissez votre Chef d'expédition :
      </p>
      <div class="grid grid-cols-3 gap-1.5 mb-3">${leaderCards}</div>
      <button onclick="Village2D.launchTowerFromVillage()" ${partyCount === 0 ? "disabled" : ""} class="rpg-btn rpg-btn-gold w-full py-2.5 text-xs font-black mb-1.5">
        🗼 Lancer la Tour d'Éveil
      </button>
      <button onclick="Village2D.closeBuildingModal()" class="rpg-btn w-full py-2 text-xs">Fermer</button>
    `;
    },

    mountShell(isFullscreen) {
      const isRpgFs = typeof document !== "undefined" && Boolean(document.getElementById("app-shell") && document.getElementById("app-shell").classList.contains("rpg-fullscreen-mode"));
      const wrapClass = isFullscreen
        ? "fixed inset-0 z-[10000] bg-[#101b22] text-white flex flex-col p-2 gap-1.5"
        : "flex-1 min-h-0 w-full flex flex-col gap-1.5";

      return `
      <div id="village2d-screen" class="${wrapClass}">
        ${isFullscreen ? `<div class="w-full flex justify-between items-center shrink-0"><b>🏘️ Village Central</b><button id="village2d-exit" style="background:#7f2935;padding:8px 12px;border-radius:10px;font-weight:bold">← Quitter</button></div>` : ""}
        <div id="village2d-viewport" class="sa-2d-viewport relative flex-1 min-h-0 w-full rounded-xl overflow-hidden border-2 border-[#3b4b66] bg-[#18281e]">
          <canvas id="village2d-canvas" width="448" height="352" class="sa-2d-canvas w-full h-full block pixel-art" style="touch-action:none;"></canvas>
          <div id="village2d-action-stack" class="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-1.5 pointer-events-none">
            <div id="village2d-dialogue-box" class="w-full max-w-[520px] pointer-events-auto" style="display:none"></div>
            <button id="village2d-quest-action" type="button" class="w-full max-w-[520px] pointer-events-auto" style="display:none;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(90deg,#065f46,#047857);color:#ecfdf5;border:2px solid #fbbf24;border-radius:11px;padding:9px 13px;font-size:12.5px;font-weight:800;box-shadow:0 4px 14px rgba(16,185,129,.35);cursor:pointer"></button>
            <button id="village2d-npc-action" type="button" class="w-full max-w-[520px] pointer-events-auto" style="display:none;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(90deg,#1d4ed8,#2563eb);color:#eff6ff;border:2px solid #93c5fd;border-radius:11px;padding:9px 13px;font-size:12.5px;font-weight:800;box-shadow:0 4px 14px rgba(37,99,235,.35);cursor:pointer"></button>
            <button id="village2d-door-action" type="button" class="w-full max-w-[520px] pointer-events-auto" style="display:none;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(90deg,#b45309,#d97706);color:#fffbeb;border:2px solid #fde047;border-radius:11px;padding:9px 13px;font-size:12.5px;font-weight:800;box-shadow:0 4px 14px rgba(245,158,11,.35);cursor:pointer"></button>
          </div>
          <div style="display:none">
            <button type="button" data-dir="0,-1" class="v2d-pad">▲</button>
            <button type="button" data-dir="-1,0" class="v2d-pad">◀</button>
            <button type="button" data-dir="0,1" class="v2d-pad">▼</button>
            <button type="button" data-dir="1,0" class="v2d-pad">▶</button>
          </div>
        </div>
        ${isRpgFs ? "" : `<div class="w-full flex items-center justify-between gap-2 shrink-0 px-1"><div class="text-[11px] text-slate-300 leading-snug">Touchez le sol, une porte ou un habitant pour explorer le village et la sortie sud.</div></div>`}
        <style>
          #village2d-screen .v2d-pad{color:#f8fafc;background:linear-gradient(180deg,#334155,#1e293b);border:2px solid #0f172a;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:9px;padding:8px 0;font-weight:900;font-size:13px;cursor:pointer}
          #village2d-screen .v2d-pad:active{background:#475569;transform:scale(.95)}
          @keyframes v2dCaretBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
          #village2d-screen .v2d-caret{display:inline-block;animation:v2dCaretBounce .75s infinite ease-in-out}
        </style>
      </div>
    `;
    },

    questActionButton(ready, countLabel) {
      return ready
        ? `<span>📜 <b>Panneau des Quêtes</b> <span style="background:#f59e0b;color:#0f172a;border-radius:999px;padding:1px 6px;font-size:10px;font-weight:900;margin-left:4px">! Récompense prête</span></span><span style="font-size:11px;opacity:.95">Ouvrir</span>`
        : `<span>📜 <b>Panneau des Quêtes</b> (${countLabel})</span><span style="font-size:11px;opacity:.9">Consulter</span>`;
    },

    npcActionButton(npcName, hasReadyQuest, escHtml) {
      return hasReadyQuest
        ? `<span>💬 Parler : <b>${escHtml(npcName)}</b> <span style="background:#f59e0b;color:#0f172a;border-radius:999px;padding:1px 6px;font-size:10px;font-weight:900;margin-left:4px">! Quête prête</span></span><span style="font-size:11px;opacity:.95">Discuter</span>`
        : `<span>💬 Parler : <b>${escHtml(npcName)}</b></span><span style="font-size:11px;opacity:.9">Discuter</span>`;
    },

    doorActionButton(buildingName, escHtml) {
      return `<span>🚪 Entrer : <b>${escHtml(buildingName)}</b></span><span style="font-size:11px;opacity:.9">Toucher</span>`;
    },

    exitGateActionButton(label, escHtml) {
      return `<span>🧭 <b>${escHtml(label || "Sortir vers l'Aventure")}</b></span><span style="font-size:11px;opacity:.9">Carte du Monde</span>`;
    },

    northGateActionButton(label, escHtml) {
      return `<span>⛩️ <b>${escHtml(label || "Sanctuaire du Dojo")}</b></span><span style="font-size:11px;opacity:.9">Entrer</span>`;
    },
    westGateActionButton(label, escHtml) {
      return `<span>🌸 Aller : <b>${escHtml(label || "Les Jardins du Bourg")}</b></span><span style="font-size:11px;opacity:.9">Quartier Ouest</span>`;
    }
  };

  return {
    W,
    H,
    TILE,
    SPAWN,
    QUEST_BOARD,
    CAMPFIRE_TILE,
    FOUNTAIN_SPEC,
    WELL_SPEC,
    WATER_LILIES,
    EXIT_GATE,
    NORTH_GATE,
    WEST_GATE,
    MAP_LAYOUT,
    BUILDINGS,
    BUILDING_THEMES,
    HQ_MODAL_KEYS,
    NPCS,
    LANTERN_COORDS,
    BENCH_SPECS,
    HEDGE_SPECS,
    FLOWERBED_SPECS,
    FENCE_SPECS,
    COMPANION_ELEMENT_COLORS,
    COMPANION_DEFAULT_COLORS,
    TILE_SPECS,
    KEY_DIRECTIONS,
    NPC_DIALOGUES,
    buildNpcDialogueData,
    TEMPLATES
  };
})();
