/* ============================================================================
   BIOME 2 — FORÊT MYSTIQUE (7 ZONES CONNECTÉES SANS ÉTAGES)
   v49 (Étape A) :
     Z0 Lisière des Anciens    (44×44, entrée Ouest, Arbre-Mère, Ruisseau d'Émeraude, 3 sorties),
     Z1 Bois des Champignons   (32×32, Cercle des Spores, façade Cabane NE, raccourci Est→Z3),
     Z2 Terrier des Racines    (28×28, annexe souterraine 3 salles organiques, bassins lumineux),
     Z3 Clairière des Brumes   (44×44, étang central aux nénuphars + îlot, 2 ruines sylvestres),
     Z4 Ravine des Chutes      (32×32, annexe gorge boisée, double cascade, Autel des Druides),
     Z5 Cœur de l'Arbre-Monde  (26×26, sanctuaire Boss orienté Ouest→Est, douve circulaire & pont de racines),
     Z6 Cabane de l'Herboriste (22×22, intérieur rustique d'alchimie accessible depuis Z1).
   ============================================================================ */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const LISIERE_SIZE = 44;
  const CANOPEE_SIZE = 32;
  const TERRIER_SIZE = 28;
  const BRUMES_SIZE = 44;
  const GORGES_SIZE = 32;
  const SANCTUAIRE_SIZE = 26;
  const CABANE_SIZE = 22;

  // Coordonnées pivots des passages bidirectionnels (cohérents boussole)
  const LISIERE_NORTH_TO_Z1 = { x: 20, y: 1 };
  const LISIERE_SOUTH_TO_Z2 = { x: 14, y: 38 };
  const LISIERE_EAST_TO_Z3  = { x: 42, y: 22 };

  const CANOPEE_SOUTH_TO_Z0 = { x: 16, y: 30 };
  const CANOPEE_EAST_TO_Z3  = { x: 30, y: 20 };
  const CANOPEE_CABIN_DOOR  = { x: 21, y: 10 }; // Double porte (21,10) & (22,10)

  const TERRIER_SOUTH_TO_Z0 = { x: 14, y: 25 };
  const TERRIER_NORTH_TO_Z0 = TERRIER_SOUTH_TO_Z0; // Alias rétrocompatibilité

  const BRUMES_WS_TO_Z0     = { x: 1,  y: 26 };
  const BRUMES_WN_TO_Z1     = { x: 1,  y: 8  };
  const BRUMES_SOUTH_TO_Z4  = { x: 22, y: 42 };
  const BRUMES_EAST_TO_Z5   = { x: 42, y: 22 };

  const GORGES_NORTH_TO_Z3  = { x: 16, y: 1 };

  const SANCTUAIRE_WEST_TO_Z3 = { x: 1, y: 13 };

  const CABANE_EXIT         = { x: 10, y: 19 }; // Double sortie (10,19) & (11,19)

  // Source unique de vérité pour les reliefs rocheux / tertres de racines (Étape B)
  const AREA_ROCKY_RECTS = {
    foret_lisieres: [
      [12, 33, 14, 38], // Sommet Ouest du tertre-bosquet irrégulier (Terrier 14,38)
      [11, 34, 16, 38], // Terrasse boisée centrale du tertre-bosquet
      [11, 35, 17, 38], // Épaulement rocheux Est + façade Sud 2 cases (Terrier 14,38)
      [35, 3,  41, 6]   // Rocher moussu Nord-Est surplombant le ruisseau
    ],
    foret_gorges: [
      [0,  5,  4,  11], // Promontoire bosquet Nord-Ouest derrière la cascade Ouest
      [0,  6,  6,  11], // Terrasse boisée centrale Ouest (cours d'eau amont)
      [0,  8,  7,  11], // Épaulement rocheux Est du massif Ouest
      [26, 5,  31, 11], // Promontoire bosquet Nord-Est derrière la cascade Est
      [25, 7,  31, 11], // Terrasse boisée centrale Est (cours d'eau amont)
      [24, 8,  31, 11]  // Épaulement rocheux Ouest du massif Est
    ],
    foret_sanctuaire: [
      [22, 7,  25, 19]  // Souche géante et racines de l'Arbre-Monde à l'Est
    ]
  };

  function isAreaRockyWall(themeHint, r, c) {
    const rects = AREA_ROCKY_RECTS[themeHint || "foret_lisieres"];
    if (!rects) return false;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3]) return true;
    }
    return false;
  }

  function isRootHollowTile(r, c) {
    return r === LISIERE_SOUTH_TO_Z2.y && c === LISIERE_SOUTH_TO_Z2.x;
  }

  const FORET_AREAS = [
    {
      id: "foret_lisieres",
      name: "Lisière des Anciens",
      role: "overworld",
      kind: "sentier",
      icon: "🌲",
      hasBoss: false,
      isAnnex: false,
      mapSize: LISIERE_SIZE,
      themeHint: "foret_lisieres",
      sub: "Carrefour de l'Arbre-Mère & Ruisseau d'Émeraude (44×44)",
      hint: "🍄 Nord : Bois • 🕳️ Sud : Terrier • 🌫️ Est : Clairière"
    },
    {
      id: "foret_canopee",
      name: "Bois des Champignons",
      role: "overworld",
      kind: "bosquet",
      icon: "🍄",
      hasBoss: false,
      isAnnex: false,
      mapSize: CANOPEE_SIZE,
      themeHint: "foret_canopee",
      sub: "Clairières fongiques & Cabane de l'Herboriste (32×32)",
      hint: "🏡 Cabane au NE • ⚔️ Cercle des Spores • ➡️ Raccourci Est"
    },
    {
      id: "foret_terrier",
      name: "Terrier des Racines",
      role: "annex",
      kind: "terrier",
      icon: "🕳️",
      hasBoss: false,
      isAnnex: true,
      mapSize: TERRIER_SIZE,
      themeHint: "foret_terrier",
      sub: "Salles organiques sous les racines & spores bleues (28×28)",
      hint: "⬆️ Retour Lisière au Nord • ⚔️ Antre Mycélien au Sud-Est"
    },
    {
      id: "foret_marais_clair",
      name: "Clairière des Brumes",
      role: "overworld",
      kind: "clairiere",
      icon: "🌫️",
      hasBoss: false,
      isAnnex: false,
      mapSize: BRUMES_SIZE,
      themeHint: "foret_marais_clair",
      sub: "Étang aux nénuphars, îlot & ruines sylvestres (44×44)",
      hint: "👑 Est : Sanctuaire • 💦 Sud : Ravine • ⬅️ Ouest : Lisière/Bois"
    },
    {
      id: "foret_gorges",
      name: "Ravine des Chutes",
      role: "annex",
      kind: "gorge",
      icon: "💦",
      hasBoss: false,
      isAnnex: true,
      mapSize: GORGES_SIZE,
      themeHint: "foret_gorges",
      sub: "Double cascade forestière & Autel des Druides (32×32)",
      hint: "⬆️ Retour Clairière au Nord • ⚔️ Autel des Druides au Sud"
    },
    {
      id: "foret_sanctuaire",
      name: "Cœur de l'Arbre-Monde",
      role: "boss",
      kind: "sanctuaire",
      icon: "🌳",
      hasBoss: true,
      isAnnex: false,
      mapSize: SANCTUAIRE_SIZE,
      themeHint: "foret_sanctuaire",
      sub: "Sanctuaire insulaire du Gardien sylvestre (26×26)",
      hint: "👑 Boss de la Forêt à l'Est • ⬅️ Pont de Racines à l'Ouest"
    },
    {
      id: "foret_cabane",
      name: "Cabane de l'Herboriste",
      role: "annex",
      kind: "cabane",
      icon: "🏡",
      hasBoss: false,
      isAnnex: true,
      mapSize: CABANE_SIZE,
      themeHint: "foret_cabane",
      sub: "Atelier d'alchimie & réserve botanique (22×22)",
      hint: "🚪 Sortie Sud vers le Bois • 🧪 Alchimie • 🍄 Réserve"
    }
  ];

  const LISIERE_SUBZONES = [
    { id: "camp_ouest",    name: "Camp de la Lisière",     icon: "⛺", lvOffset: 0, bounds: { x0: 0,  y0: 14, x1: 12, y1: 30 } },
    { id: "arbre_mere",    name: "Rond-Point Arbre-Mère",  icon: "🌳", lvOffset: 0, bounds: { x0: 13, y0: 14, x1: 26, y1: 30 } },
    { id: "nord_lisieres", name: "Sentier des Champis",    icon: "🍄", lvOffset: 1, bounds: { x0: 12, y0: 0,  x1: 28, y1: 13 } },
    { id: "tertre_sud",    name: "Tertre des Racines",     icon: "🕳️", lvOffset: 1, bounds: { x0: 6,  y0: 31, x1: 24, y1: 43 } },
    { id: "rive_emeraude", name: "Rive d'Émeraude",        icon: "💧", lvOffset: 1, bounds: { x0: 27, y0: 0,  x1: 43, y1: 43 } }
  ];

  const CANOPEE_SUBZONES = [
    { id: "cercle_spores",   name: "Cercle des Spores",      icon: "🍄", lvOffset: 2, bounds: { x0: 2,  y0: 3,  x1: 15, y1: 16 } },
    { id: "parvis_cabane",   name: "Parvis de l'Herboriste", icon: "🏡", lvOffset: 1, bounds: { x0: 16, y0: 3,  x1: 29, y1: 15 } },
    { id: "passe_raccourci", name: "Sentier des Lichens",    icon: "🌿", lvOffset: 1, bounds: { x0: 20, y0: 16, x1: 31, y1: 26 } },
    { id: "bois_sud",        name: "Bois des Champignons",   icon: "🌲", lvOffset: 1, bounds: { x0: 2,  y0: 16, x1: 30, y1: 31 } }
  ];

  const TERRIER_SUBZONES = [
    { id: "vestibule_racines", name: "Vestibule des Racines", icon: "🕳️", lvOffset: 1, bounds: { x0: 7,  y0: 16, x1: 21, y1: 26 } },
    { id: "bassin_lueurs",     name: "Bassin des Lueurs",     icon: "✨", lvOffset: 2, bounds: { x0: 2,  y0: 2,  x1: 14, y1: 15 } },
    { id: "antre_mycelien",    name: "Antre Mycélien",        icon: "⚔️", lvOffset: 2, bounds: { x0: 15, y0: 2,  x1: 26, y1: 15 } }
  ];

  const BRUMES_SUBZONES = [
    { id: "ilot_nenuphars",  name: "Îlot des Nénuphars",   icon: "🪷", lvOffset: 2, bounds: { x0: 15, y0: 15, x1: 29, y1: 29 } },
    { id: "ruine_cadran",    name: "Ruine du Cadran",      icon: "🪨", lvOffset: 2, bounds: { x0: 28, y0: 3,  x1: 41, y1: 15 } },
    { id: "tour_effondree",  name: "Tour Effondrée",       icon: "🏛️", lvOffset: 2, bounds: { x0: 3,  y0: 29, x1: 16, y1: 41 } },
    { id: "passe_sanctu",    name: "Allée de l'Arbre",     icon: "🌳", lvOffset: 2, bounds: { x0: 30, y0: 16, x1: 43, y1: 29 } },
    { id: "clairiere_coeur", name: "Clairière des Brumes", icon: "🌫️", lvOffset: 1, bounds: { x0: 0,  y0: 0,  x1: 43, y1: 43 } }
  ];

  const GORGES_SUBZONES = [
    { id: "terrasse_haute", name: "Terrasse des Brumes", icon: "🌲", lvOffset: 2, bounds: { x0: 2,  y0: 1,  x1: 29, y1: 11 } },
    { id: "passerelle_eau", name: "Pont des Cascades",   icon: "💦", lvOffset: 2, bounds: { x0: 2,  y0: 12, x1: 29, y1: 17 } },
    { id: "autel_druides",  name: "Autel des Druides",   icon: "⚔️", lvOffset: 3, bounds: { x0: 2,  y0: 18, x1: 29, y1: 30 } }
  ];

  const SANCTUAIRE_SUBZONES = [
    { id: "pont_racines", name: "Pont des Racines",       icon: "🌿", lvOffset: 2, bounds: { x0: 0,  y0: 8,  x1: 8,  y1: 18 } },
    { id: "coeur_arbre",  name: "Autel de l'Arbre-Monde", icon: "👑", lvOffset: 3, bounds: { x0: 9,  y0: 3,  x1: 24, y1: 23 } }
  ];

  const CABANE_SUBZONES = [
    { id: "cabane_entree",   name: "Seuil de la Cabane",    icon: "🚪", lvOffset: 1, bounds: { x0: 7,  y0: 15, x1: 14, y1: 20 } },
    { id: "cabane_alchimie", name: "Coin Alchimie",         icon: "🧪", lvOffset: 2, bounds: { x0: 3,  y0: 4,  x1: 8,  y1: 15 } },
    { id: "cabane_reserve",  name: "Réserve Botanique",     icon: "🍄", lvOffset: 2, bounds: { x0: 13, y0: 4,  x1: 18, y1: 15 } },
    { id: "cabane_foyer",    name: "Foyer de l'Herboriste", icon: "🔥", lvOffset: 2, bounds: { x0: 8,  y0: 4,  x1: 13, y1: 15 } }
  ];

  function createGrid(size, fillTile) {
    return Array.from({ length: size }, () => Array(size).fill(fillTile));
  }

  function inBounds(grid, x, y, margin = 1) {
    const n = grid.length;
    return x >= margin && y >= margin && x < n - margin && y < n - margin;
  }

  function fillRect(grid, x0, y0, x1, y1, tile) {
    const n = grid.length;
    const minX = Math.max(0, Math.min(x0, x1));
    const maxX = Math.min(n - 1, Math.max(x0, x1));
    const minY = Math.max(0, Math.min(y0, y1));
    const maxY = Math.min(n - 1, Math.max(y0, y1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        grid[y][x] = tile;
      }
    }
  }

  function fillEllipse(grid, cx, cy, rx, ry, tile, onlyOver = null) {
    const n = grid.length;
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(n - 1, Math.ceil(cy + ry));
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(n - 1, Math.ceil(cx + rx));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1.0) {
          if (onlyOver === null || grid[y][x] === onlyOver) {
            grid[y][x] = tile;
          }
        }
      }
    }
  }

  function paintRoadSafe(grid, points, width = 2, tile = T_PATH, maxY = 42, minY = 1) {
    const halfLow = Math.floor((width - 1) / 2);
    const halfHigh = Math.ceil((width - 1) / 2);
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const cx = Math.round(x0 + (x1 - x0) * t);
        const cy = Math.round(y0 + (y1 - y0) * t);
        for (let dy = -halfLow; dy <= halfHigh; dy++) {
          for (let dx = -halfLow; dx <= halfHigh; dx++) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (!inBounds(grid, nx, ny, 1) || ny > maxY || ny < minY) continue;
            const cur = grid[ny][nx];
            if (cur === T_WALL || cur === T_HAZARD || cur === T_BRIDGE) continue;
            grid[ny][nx] = tile;
          }
        }
      }
    }
  }

  function scatterGrassPatches(grid, patches, rng) {
    for (const p of patches) {
      const [cx, cy, rx, ry, density = 0.78] = p;
      const n = grid.length;
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(n - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(n - 3, Math.ceil(cx + rx)); x++) {
          if (grid[y][x] !== T_FLOOR) continue;
          const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
          if (d <= 1.0 && rng() < density) {
            grid[y][x] = T_GRASS;
          }
        }
      }
    }
  }

  function clearGrassAtSpots(grid, spots) {
    if (!Array.isArray(spots)) return;
    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i];
      if (!sp) continue;
      if (grid[sp.y] && grid[sp.y][sp.x] === T_GRASS) grid[sp.y][sp.x] = T_FLOOR;
    }
  }

  function sealOuterBorder(grid) {
    const n = grid.length;
    for (let i = 0; i < n; i++) {
      grid[0][i] = T_WALL;
      grid[n - 1][i] = T_WALL;
      grid[i][0] = T_WALL;
      grid[i][n - 1] = T_WALL;
    }
  }

  function ensureReachable(grid, sx, sy, gx, gy, fallbackTile = T_PATH) {
    if (findPath(grid, sx, sy, gx, gy).length > 0) return;
    let cx = sx, cy = sy;
    while (cx !== gx) {
      cx += Math.sign(gx - cx);
      if (grid[cy][cx] === T_WALL) grid[cy][cx] = fallbackTile;
      else if (grid[cy][cx] === T_HAZARD) grid[cy][cx] = T_BRIDGE;
    }
    while (cy !== gy) {
      cy += Math.sign(gy - cy);
      if (grid[cy][cx] === T_WALL) grid[cy][cx] = fallbackTile;
      else if (grid[cy][cx] === T_HAZARD) grid[cy][cx] = T_BRIDGE;
    }
  }

  /* --------------------------------------------------------------------------
     AREA 0 (OVERWORLD PRINCIPAL) : LISIÈRE DES ANCIENS (44×44)
     Entrée Ouest, carrefour circulaire autour de l'Arbre-Mère,
     Ruisseau d'Émeraude sinueux (Est) + 2 passerelles en troncs moussus,
     sorties Nord→Z1, Sud (tertre racinaire)→Z2, Est→Z3.
     -------------------------------------------------------------------------- */
  function buildForetLisieres(zone, rng) {
    const N = LISIERE_SIZE;
    const grid = createGrid(N, T_FLOOR);

    fillRect(grid, 0, 0, N - 1, 2, T_WALL);
    fillRect(grid, 0, N - 3, N - 1, N - 1, T_WALL);
    fillRect(grid, 0, 0, 2, N - 1, T_WALL);
    fillRect(grid, N - 3, 0, N - 1, N - 1, T_WALL);

    fillRect(grid, 3, 3, 12, 9, T_WALL);
    fillRect(grid, 3, 10, 7, 14, T_WALL);
    fillRect(grid, 3, 30, 8, 40, T_WALL);
    fillRect(grid, 9, 36, 9, 40, T_WALL);
    fillRect(grid, 11, 12, 13, 15, T_WALL);
    fillRect(grid, 11, 29, 13, 30, T_WALL);
    fillRect(grid, 24, 3, 27, 7, T_WALL);
    fillRect(grid, 35, 3, 41, 6, T_WALL);
    fillRect(grid, 38, 34, 41, 40, T_WALL);
    fillRect(grid, 33, 38, 37, 40, T_WALL);

    // Monument central : l'Arbre-Mère (tronc géant 4×4 en (18..21, 20..23))
    const motherTree = { x0: 18, y0: 20, x1: 21, y1: 23, cx: 19.5, cy: 21.5 };
    fillRect(grid, motherTree.x0, motherTree.y0, motherTree.x1, motherTree.y1, T_WALL);

    // Ruisseau d'Émeraude sinueux du Nord-Est au Sud-Est
    for (let y = 0; y < N; y++) {
      let cx;
      if (y < 14) cx = 31;
      else if (y < 24) cx = 30 - Math.floor((y - 14) / 4);
      else if (y < 34) cx = 28;
      else cx = 27 - Math.floor((y - 34) / 5);
      for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx;
        if (x >= 2 && x <= N - 3) grid[y][x] = T_HAZARD;
      }
    }

    // 2 passerelles naturelles en troncs moussus sur le Ruisseau d'Émeraude
    const streamCrossings = [
      { id: "log_north", x0: 29, x1: 32, y0: 14, y1: 15 },
      { id: "log_south", x0: 27, x1: 29, y0: 29, y1: 30 }
    ];
    for (const br of streamCrossings) {
      fillRect(grid, br.x0, br.y0, br.x1, br.y1, T_BRIDGE);
      fillRect(grid, br.x0 - 1, br.y0, br.x0 - 1, br.y1, T_PATH);
      fillRect(grid, br.x1 + 1, br.y0, br.x1 + 1, br.y1, T_PATH);
    }

    // Massif rocheux & bosquet irrégulier Sud (profondeur 6 cases, façade Sud 2 cases) abritant le Terrier (14,38)
    fillRect(grid, 12, 33, 14, 38, T_WALL);
    fillRect(grid, 11, 34, 16, 38, T_WALL);
    fillRect(grid, 11, 35, 17, 38, T_WALL);
    fillRect(grid, 11, 39, 19, 40, T_FLOOR);
    fillRect(grid, 18, 34, 19, 40, T_FLOOR);
    fillRect(grid, 13, 39, 15, 40, T_PATH);
    grid[LISIERE_SOUTH_TO_Z2.y][LISIERE_SOUTH_TO_Z2.x] = T_PASSAGE;

    // Trouée Nord propre (chemin double 20..21) vers Z1 Bois des Champignons
    fillRect(grid, 18, 0, 18, 2, T_WALL);
    fillRect(grid, 23, 0, 23, 2, T_WALL);
    fillRect(grid, 19, 1, 22, 5, T_FLOOR);
    fillRect(grid, 20, 1, 21, 6, T_PATH);
    grid[LISIERE_NORTH_TO_Z1.y][LISIERE_NORTH_TO_Z1.x] = T_PASSAGE;
    grid[LISIERE_NORTH_TO_Z1.y][LISIERE_NORTH_TO_Z1.x + 1] = T_PASSAGE;

    // Trouée Est propre (chemin double 22..23) vers Z3 Clairière des Brumes
    fillRect(grid, 41, 20, 43, 20, T_WALL);
    fillRect(grid, 41, 25, 43, 25, T_WALL);
    fillRect(grid, 38, 21, 42, 24, T_FLOOR);
    fillRect(grid, 37, 22, 42, 23, T_PATH);
    grid[LISIERE_EAST_TO_Z3.y][LISIERE_EAST_TO_Z3.x] = T_PASSAGE;
    grid[LISIERE_EAST_TO_Z3.y + 1][LISIERE_EAST_TO_Z3.x] = T_PASSAGE;

    // Campement d'arrivée à l'Ouest (5,22)
    const standingStones = [{ x: 16, y: 17 }, { x: 23, y: 17 }, { x: 16, y: 26 }, { x: 23, y: 26 }];
    for (const st of standingStones) grid[st.y][st.x] = T_WALL;

    const startX = 5;
    const startY = 22;
    fillRect(grid, 4, 20, 8, 24, T_FLOOR);
    fillRect(grid, 5, 21, 7, 23, T_PATH);

    // Anneau autour de l'Arbre-Mère + sentiers vers les 3 sorties & rives
    paintRoadSafe(grid, [[6, 22], [15, 22], [16, 18], [20, 17], [24, 18], [24, 25], [20, 26], [16, 25], [15, 22]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[20, 17], [20, 2]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[16, 26], [19, 33], [19, 40], [14, 40], [14, 39]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[24, 18], [28, 14]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[33, 14], [36, 14], [36, 22], [41, 22]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[24, 26], [26, 29]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[30, 29], [36, 29], [36, 22]], 2, T_PATH, 40, 2);
    paintRoadSafe(grid, [[36, 14], [36, 10]], 2, T_PATH, 40, 2);

    scatterGrassPatches(grid, [
      [10, 18, 2.5, 2.2, 0.78],
      [9,  26, 2.6, 2.4, 0.80],
      [15, 7,  2.8, 2.6, 0.78],
      [25, 11, 2.4, 2.2, 0.76],
      [21, 33, 3.0, 2.6, 0.80],
      [35, 18, 2.2, 2.0, 0.76],
      [34, 33, 2.8, 2.5, 0.78],
      [39, 12, 2.0, 2.4, 0.74]
    ], rng);

    grid[startY][startX] = T_CAMP;
    const minibossSpot = { x: 36, y: 10 };
    const guardianChestSpot = { x: 38, y: 10 };
    const chestSpots = [
      { x: 14, y: 5  },
      { x: 7,  y: 28 },
      { x: 22, y: 37 },
      { x: 33, y: 35 },
      { x: 39, y: 16 }
    ];
    const poiSpots = [
      { x: 16, y: 12 },
      { x: 23, y: 29 },
      { x: 39, y: 27 }
    ];

    ensureReachable(grid, startX, startY, LISIERE_NORTH_TO_Z1.x, LISIERE_NORTH_TO_Z1.y, T_PATH);
    ensureReachable(grid, startX, startY, LISIERE_SOUTH_TO_Z2.x, LISIERE_SOUTH_TO_Z2.y, T_PATH);
    ensureReachable(grid, startX, startY, LISIERE_EAST_TO_Z3.x, LISIERE_EAST_TO_Z3.y, T_PATH);
    ensureReachable(grid, startX, startY, minibossSpot.x, minibossSpot.y, T_FLOOR);
    ensureReachable(grid, startX, startY, guardianChestSpot.x, guardianChestSpot.y, T_FLOOR);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[startY][startX] = T_CAMP;
    grid[LISIERE_NORTH_TO_Z1.y][LISIERE_NORTH_TO_Z1.x] = T_PASSAGE;
    grid[LISIERE_NORTH_TO_Z1.y][LISIERE_NORTH_TO_Z1.x + 1] = T_PASSAGE;
    grid[LISIERE_SOUTH_TO_Z2.y][LISIERE_SOUTH_TO_Z2.x] = T_PASSAGE;
    grid[LISIERE_EAST_TO_Z3.y][LISIERE_EAST_TO_Z3.x] = T_PASSAGE;
    grid[LISIERE_EAST_TO_Z3.y + 1][LISIERE_EAST_TO_Z3.x] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [minibossSpot, guardianChestSpot].concat(chestSpots, poiSpots));

    const passages = [
      {
        id: "passage_foret_z0_to_z1",
        x: LISIERE_NORTH_TO_Z1.x,
        y: LISIERE_NORTH_TO_Z1.y,
        targetSectorIndex: 1,
        direction: "next",
        kind: "bosquet",
        label: "🍄 Bois des Champignons",
        destX: CANOPEE_SOUTH_TO_Z0.x,
        destY: CANOPEE_SOUTH_TO_Z0.y - 2,
        destDir: "up"
      },
      {
        id: "passage_foret_z0_to_z1_b",
        x: LISIERE_NORTH_TO_Z1.x + 1,
        y: LISIERE_NORTH_TO_Z1.y,
        targetSectorIndex: 1,
        direction: "next",
        kind: "bosquet",
        label: "🍄 Bois des Champignons",
        destX: CANOPEE_SOUTH_TO_Z0.x + 1,
        destY: CANOPEE_SOUTH_TO_Z0.y - 2,
        destDir: "up"
      },
      {
        id: "passage_foret_z0_to_z2",
        x: LISIERE_SOUTH_TO_Z2.x,
        y: LISIERE_SOUTH_TO_Z2.y,
        targetSectorIndex: 2,
        direction: "next",
        kind: "galerie",
        label: "🕳️ Terrier des Racines",
        destX: TERRIER_SOUTH_TO_Z0.x,
        destY: TERRIER_SOUTH_TO_Z0.y - 2,
        destDir: "up"
      },
      {
        id: "passage_foret_z0_to_z3",
        x: LISIERE_EAST_TO_Z3.x,
        y: LISIERE_EAST_TO_Z3.y,
        targetSectorIndex: 3,
        direction: "next",
        kind: "sentier",
        label: "🌫️ Clairière des Brumes",
        destX: BRUMES_WS_TO_Z0.x + 2,
        destY: BRUMES_WS_TO_Z0.y,
        destDir: "right"
      },
      {
        id: "passage_foret_z0_to_z3_b",
        x: LISIERE_EAST_TO_Z3.x,
        y: LISIERE_EAST_TO_Z3.y + 1,
        targetSectorIndex: 3,
        direction: "next",
        kind: "sentier",
        label: "🌫️ Clairière des Brumes",
        destX: BRUMES_WS_TO_Z0.x + 2,
        destY: BRUMES_WS_TO_Z0.y + 1,
        destDir: "right"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX: -1,
      bossY: -1,
      hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 0,
        sectorCount: FORET_AREAS.length,
        id: "foret_lisieres",
        name: "Lisière des Anciens",
        role: "overworld",
        kind: "sentier",
        icon: "🌲",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "foret_lisieres",
      themeHint: "foret_lisieres",
      subzones: LISIERE_SUBZONES,
      patrolCount: 8,
      chestCount: 4,
      levelShift: 0,
      sectorProgress: 0.30,
      allowForgeShard: false,
      minibossName: "Gardien de l'Écorce",
      minibossSpot,
      guardianChestSpot,
      chestSpots,
      poiSpots,
      landmarks: {
        camp: { x: startX, y: startY },
        motherTree,
        streamCrossings,
        rootHollow: { x: LISIERE_SOUTH_TO_Z2.x, y: LISIERE_SOUTH_TO_Z2.y },
        northTrail: { x: LISIERE_NORTH_TO_Z1.x, y: LISIERE_NORTH_TO_Z1.y, dir: "north" },
        eastTrail: { x: LISIERE_EAST_TO_Z3.x, y: LISIERE_EAST_TO_Z3.y, dir: "east" },
        standingStones,
        mushroomClusters: [{ x: 9, y: 16 }, { x: 18, y: 8 }, { x: 25, y: 34 }, { x: 34, y: 11 }]
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 1 : BOIS DES CHAMPIGNONS (32×32)
     Clairières fongiques en croissant, Cercle des Spores (NO, Miniboss),
     façade Cabane de l'Herboriste (NE, double porte→Z6),
     sortie Sud→Z0 et raccourci Est→Z3.
     -------------------------------------------------------------------------- */
  function buildForetCanopee(zone, rng) {
    const N = CANOPEE_SIZE;
    const grid = createGrid(N, T_FLOOR);

    fillRect(grid, 0, 0, N - 1, 2, T_WALL);
    fillRect(grid, 0, N - 2, N - 1, N - 1, T_WALL);
    fillRect(grid, 0, 0, 2, N - 1, T_WALL);
    fillRect(grid, N - 2, 0, N - 1, N - 1, T_WALL);

    fillRect(grid, 14, 3, 16, 11, T_WALL);
    fillRect(grid, 13, 17, 17, 21, T_WALL);
    fillRect(grid, 3, 21, 8, 29, T_WALL);
    fillRect(grid, 23, 25, 29, 29, T_WALL);
    fillRect(grid, 28, 3, 29, 15, T_WALL);

    fillEllipse(grid, 22, 18, 2.2, 1.8, T_HAZARD, T_FLOOR);

    // Cabane de l'Herboriste (NE, x=18..25, y=5..10, double porte en 21..22,10)
    const herbalistCabin = {
      id: "herbalist_cabin",
      x0: 18, y0: 5, x1: 25, y1: 10,
      doorX0: CANOPEE_CABIN_DOOR.x,
      doorX1: CANOPEE_CABIN_DOOR.x + 1,
      doorY: CANOPEE_CABIN_DOOR.y,
      porch: { x0: 20, y0: 11, x1: 23, y1: 12 }
    };
    fillRect(grid, herbalistCabin.x0, herbalistCabin.y0, herbalistCabin.x1, herbalistCabin.y1, T_WALL);
    fillRect(grid, 17, 11, 26, 14, T_FLOOR);
    fillRect(grid, herbalistCabin.porch.x0, herbalistCabin.porch.y0, herbalistCabin.porch.x1, herbalistCabin.porch.y1, T_PATH);
    grid[herbalistCabin.doorY][herbalistCabin.doorX0] = T_PASSAGE;
    grid[herbalistCabin.doorY][herbalistCabin.doorX1] = T_PASSAGE;

    // Trouée Sud propre (chemin double 16..17) vers Z0 Lisière des Anciens
    fillRect(grid, 14, 29, 14, 31, T_WALL);
    fillRect(grid, 19, 29, 19, 31, T_WALL);
    fillRect(grid, 15, 27, 18, 30, T_FLOOR);
    fillRect(grid, 16, 26, 17, 30, T_PATH);
    grid[CANOPEE_SOUTH_TO_Z0.y][CANOPEE_SOUTH_TO_Z0.x] = T_PASSAGE;
    grid[CANOPEE_SOUTH_TO_Z0.y][CANOPEE_SOUTH_TO_Z0.x + 1] = T_PASSAGE;

    // Trouée Est (chemin double 20..21) vers Z3 Clairière des Brumes
    fillRect(grid, 29, 18, 31, 18, T_WALL);
    fillRect(grid, 29, 23, 31, 23, T_WALL);
    fillRect(grid, 27, 19, 30, 22, T_FLOOR);
    fillRect(grid, 26, 20, 30, 21, T_PATH);
    grid[CANOPEE_EAST_TO_Z3.y][CANOPEE_EAST_TO_Z3.x] = T_PASSAGE;
    grid[CANOPEE_EAST_TO_Z3.y + 1][CANOPEE_EAST_TO_Z3.x] = T_PASSAGE;

    paintRoadSafe(grid, [[16, 29], [16, 24], [11, 24], [10, 16], [10, 11]], 2, T_PATH, 29, 4);
    paintRoadSafe(grid, [[11, 14], [18, 14], [21, 13]], 2, T_PATH, 29, 4);
    paintRoadSafe(grid, [[21, 13], [26, 14], [26, 20], [29, 20]], 2, T_PATH, 29, 4);
    paintRoadSafe(grid, [[16, 24], [22, 23], [26, 20]], 2, T_PATH, 29, 4);

    scatterGrassPatches(grid, [
      [6,  14, 2.4, 2.2, 0.78],
      [10, 5,  2.4, 1.8, 0.74],
      [19, 26, 2.2, 1.8, 0.76],
      [25, 16, 1.6, 1.6, 0.72],
      [6,  7,  2.0, 2.0, 0.74]
    ], rng);

    fillRect(grid, 7, 7, 12, 12, T_FLOOR);
    for (let y = herbalistCabin.porch.y0; y <= herbalistCabin.porch.y1 + 1; y++) {
      for (let x = herbalistCabin.x0; x <= herbalistCabin.x1; x++) {
        if (grid[y][x] === T_GRASS) grid[y][x] = T_FLOOR;
      }
    }

    const giantMushrooms = [{ x: 6, y: 6 }, { x: 12, y: 6 }, { x: 6, y: 12 }, { x: 19, y: 24 }];
    for (const gm of giantMushrooms) grid[gm.y][gm.x] = T_WALL;

    const startX = CANOPEE_SOUTH_TO_Z0.x;
    const startY = CANOPEE_SOUTH_TO_Z0.y - 2;
    const minibossSpot = { x: 9, y: 10 };
    const guardianChestSpot = { x: 7, y: 9 };
    const chestSpots = [
      { x: 5,  y: 18 },
      { x: 26, y: 11 },
      { x: 11, y: 28 },
      { x: 24, y: 23 }
    ];
    const poiSpots = [
      { x: 12, y: 14 },
      { x: 20, y: 22 }
    ];

    ensureReachable(grid, startX, startY, CANOPEE_SOUTH_TO_Z0.x, CANOPEE_SOUTH_TO_Z0.y, T_PATH);
    ensureReachable(grid, startX, startY, CANOPEE_EAST_TO_Z3.x, CANOPEE_EAST_TO_Z3.y, T_PATH);
    ensureReachable(grid, startX, startY, herbalistCabin.doorX0, herbalistCabin.doorY + 1, T_PATH);
    ensureReachable(grid, startX, startY, minibossSpot.x, minibossSpot.y, T_FLOOR);
    ensureReachable(grid, startX, startY, guardianChestSpot.x, guardianChestSpot.y, T_FLOOR);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[CANOPEE_SOUTH_TO_Z0.y][CANOPEE_SOUTH_TO_Z0.x] = T_PASSAGE;
    grid[CANOPEE_SOUTH_TO_Z0.y][CANOPEE_SOUTH_TO_Z0.x + 1] = T_PASSAGE;
    grid[CANOPEE_EAST_TO_Z3.y][CANOPEE_EAST_TO_Z3.x] = T_PASSAGE;
    grid[CANOPEE_EAST_TO_Z3.y + 1][CANOPEE_EAST_TO_Z3.x] = T_PASSAGE;
    grid[herbalistCabin.doorY][herbalistCabin.doorX0] = T_PASSAGE;
    grid[herbalistCabin.doorY][herbalistCabin.doorX1] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [minibossSpot, guardianChestSpot].concat(chestSpots, poiSpots));

    const passages = [
      {
        id: "passage_foret_z1_to_z0",
        x: CANOPEE_SOUTH_TO_Z0.x,
        y: CANOPEE_SOUTH_TO_Z0.y,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "bosquet",
        label: "🌲 Retour Lisière",
        destX: LISIERE_NORTH_TO_Z1.x,
        destY: LISIERE_NORTH_TO_Z1.y + 2,
        destDir: "down"
      },
      {
        id: "passage_foret_z1_to_z0_b",
        x: CANOPEE_SOUTH_TO_Z0.x + 1,
        y: CANOPEE_SOUTH_TO_Z0.y,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "bosquet",
        label: "🌲 Retour Lisière",
        destX: LISIERE_NORTH_TO_Z1.x + 1,
        destY: LISIERE_NORTH_TO_Z1.y + 2,
        destDir: "down"
      },
      {
        id: "passage_foret_z1_to_z3",
        x: CANOPEE_EAST_TO_Z3.x,
        y: CANOPEE_EAST_TO_Z3.y,
        targetSectorIndex: 3,
        direction: "next",
        kind: "sentier",
        label: "🌫️ Clairière des Brumes",
        destX: BRUMES_WN_TO_Z1.x + 2,
        destY: BRUMES_WN_TO_Z1.y,
        destDir: "right"
      },
      {
        id: "passage_foret_z1_to_z3_b",
        x: CANOPEE_EAST_TO_Z3.x,
        y: CANOPEE_EAST_TO_Z3.y + 1,
        targetSectorIndex: 3,
        direction: "next",
        kind: "sentier",
        label: "🌫️ Clairière des Brumes",
        destX: BRUMES_WN_TO_Z1.x + 2,
        destY: BRUMES_WN_TO_Z1.y + 1,
        destDir: "right"
      },
      {
        id: "passage_foret_z1_to_z6_l",
        x: herbalistCabin.doorX0,
        y: herbalistCabin.doorY,
        targetSectorIndex: 6,
        direction: "next",
        kind: "cabane_door",
        label: "🏡 Entrer chez l'Herboriste",
        destX: CABANE_EXIT.x,
        destY: CABANE_EXIT.y - 2,
        destDir: "up"
      },
      {
        id: "passage_foret_z1_to_z6_r",
        x: herbalistCabin.doorX1,
        y: herbalistCabin.doorY,
        targetSectorIndex: 6,
        direction: "next",
        kind: "cabane_door",
        label: "🏡 Entrer chez l'Herboriste",
        destX: CABANE_EXIT.x + 1,
        destY: CABANE_EXIT.y - 2,
        destDir: "up"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX: -1,
      bossY: -1,
      hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 1,
        sectorCount: FORET_AREAS.length,
        id: "foret_canopee",
        name: "Bois des Champignons",
        role: "overworld",
        kind: "bosquet",
        icon: "🍄",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "foret_canopee",
      themeHint: "foret_canopee",
      subzones: CANOPEE_SUBZONES,
      patrolCount: 6,
      chestCount: 3,
      levelShift: 1,
      sectorProgress: 0.50,
      allowForgeShard: false,
      minibossName: "Seigneur des Spores",
      minibossSpot,
      guardianChestSpot,
      chestSpots,
      poiSpots,
      landmarks: {
        herbalistCabin,
        sporeCircle: { cx: 9, cy: 10, r: 3.5 },
        dewPond: { cx: 22, cy: 18, rx: 2.2, ry: 1.8 },
        giantMushrooms,
        southTrail: { x: CANOPEE_SOUTH_TO_Z0.x, y: CANOPEE_SOUTH_TO_Z0.y, dir: "south" },
        eastTrail: { x: CANOPEE_EAST_TO_Z3.x, y: CANOPEE_EAST_TO_Z3.y, dir: "east" }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 2 (ANNEXE SOUTERRAINE) : TERRIER DES RACINES (28×28)
     3 salles organiques creusées sous l'Arbre-Mère, bassins bioluminescents,
     zéro rail minier, sortie Nord→Z0.
     -------------------------------------------------------------------------- */
  function buildForetTerrier(zone, rng) {
    const N = TERRIER_SIZE;
    const grid = createGrid(N, T_WALL);

    // Salle 1 (Sud) : Vestibule des Racines (entrée par le bas cohérente avec Z0)
    fillEllipse(grid, 14, 21, 5.8, 3.6, T_FLOOR);
    fillRect(grid, 12, 18, 16, 25, T_FLOOR);

    // Salle 2 (Nord-Ouest) : Bassin des Lueurs (bassin arrondi + ponton calé aux berges)
    fillEllipse(grid, 8, 9, 5.4, 5.2, T_FLOOR);
    fillEllipse(grid, 8, 9, 2.5, 2.2, T_HAZARD, T_FLOOR);
    fillRect(grid, 6, 8, 10, 9, T_BRIDGE);

    // Salle 3 (Nord-Est) : Antre Mycélien (Miniboss)
    fillEllipse(grid, 20, 9, 5.4, 5.2, T_FLOOR);
    grid[12][18] = T_WALL;

    // Creuser 3 galeries larges encadrant un pilier rocheux central épais (x=13..15, zéro fente 1 case)
    fillRect(grid, 8, 13, 12, 18, T_FLOOR);
    fillRect(grid, 16, 13, 20, 18, T_FLOOR);
    fillRect(grid, 12, 7, 16, 10, T_FLOOR);
    paintRoadSafe(grid, [[14, 24], [14, 19], [10, 17], [10, 13]], 2, T_PATH, 25, 3);
    paintRoadSafe(grid, [[14, 19], [18, 17], [18, 13]], 2, T_PATH, 25, 3);
    paintRoadSafe(grid, [[11, 8], [17, 8]], 2, T_PATH, 25, 3);

    sealOuterBorder(grid);

    grid[TERRIER_SOUTH_TO_Z0.y][TERRIER_SOUTH_TO_Z0.x] = T_PASSAGE;
    grid[TERRIER_SOUTH_TO_Z0.y - 1][TERRIER_SOUTH_TO_Z0.x] = T_PATH;

    scatterGrassPatches(grid, [
      [10, 21, 1.6, 1.4, 0.72],
      [18, 21, 1.6, 1.4, 0.72],
      [6,  5,  1.8, 1.4, 0.74],
      [19, 5,  1.8, 1.4, 0.74]
    ], rng);

    const luminousMushrooms = [
      { x: 9, y: 20 }, { x: 19, y: 20 },
      { x: 4, y: 9 },  { x: 12, y: 6 },
      { x: 23, y: 12 }, { x: 21, y: 5 }
    ];
    for (const lmsh of luminousMushrooms) grid[lmsh.y][lmsh.x] = T_WALL;

    const startX = TERRIER_SOUTH_TO_Z0.x;
    const startY = TERRIER_SOUTH_TO_Z0.y - 2;
    const minibossSpot = { x: 21, y: 9 };
    const guardianChestSpot = { x: 23, y: 8 };
    const chestSpots = [
      { x: 5,  y: 12 },
      { x: 9,  y: 5  },
      { x: 18, y: 21 }
    ];
    const poiSpots = [
      { x: 14, y: 9  },
      { x: 10, y: 22 }
    ];

    ensureReachable(grid, startX, startY, TERRIER_SOUTH_TO_Z0.x, TERRIER_SOUTH_TO_Z0.y, T_PATH);
    ensureReachable(grid, startX, startY, minibossSpot.x, minibossSpot.y, T_FLOOR);
    ensureReachable(grid, startX, startY, guardianChestSpot.x, guardianChestSpot.y, T_FLOOR);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[TERRIER_SOUTH_TO_Z0.y][TERRIER_SOUTH_TO_Z0.x] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [minibossSpot, guardianChestSpot].concat(chestSpots, poiSpots));

    const passages = [
      {
        id: "passage_foret_z2_to_z0",
        x: TERRIER_SOUTH_TO_Z0.x,
        y: TERRIER_SOUTH_TO_Z0.y,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "galerie",
        label: "🌲 Sortir à la Lisière",
        destX: LISIERE_SOUTH_TO_Z2.x,
        destY: LISIERE_SOUTH_TO_Z2.y + 2,
        destDir: "down"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX: -1,
      bossY: -1,
      hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 2,
        sectorCount: FORET_AREAS.length,
        id: "foret_terrier",
        name: "Terrier des Racines",
        role: "annex",
        kind: "terrier",
        icon: "🕳️",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "foret_terrier",
      themeHint: "foret_terrier",
      subzones: TERRIER_SUBZONES,
      patrolCount: 4,
      chestCount: 2,
      levelShift: 1,
      sectorProgress: 0.60,
      allowForgeShard: true,
      minibossName: "Gardien Mycorhize",
      minibossSpot,
      guardianChestSpot,
      chestSpots,
      poiSpots,
      landmarks: {
        entryArch: { x: TERRIER_SOUTH_TO_Z0.x, y: TERRIER_SOUTH_TO_Z0.y },
        glowPools: [{ cx: 8, cy: 9, rx: 2.5, ry: 2.2 }],
        rootBridge: { x0: 6, x1: 10, y: 8, y0: 8, y1: 9 },
        rootPillars: [{ x: 18, y: 12 }],
        luminousMushrooms
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 3 : CLAIRIÈRE DES BRUMES (44×44)
     Grand cœur forestier brumeux : étang central aux nénuphars + îlot (Miniboss),
     2 ruines sylvestres praticables (Ruine du Cadran NE & Tour Effondrée SO),
     4 sorties : Ouest-Sud→Z0, Ouest-Nord→Z1, Sud→Z4, Est→Z5.
     -------------------------------------------------------------------------- */
  function buildForetMaraisClair(zone, rng) {
    const N = BRUMES_SIZE;
    const grid = createGrid(N, T_FLOOR);

    fillRect(grid, 0, 0, N - 1, 2, T_WALL);
    fillRect(grid, 0, N - 3, N - 1, N - 1, T_WALL);
    fillRect(grid, 0, 0, 2, N - 1, T_WALL);
    fillRect(grid, N - 3, 0, N - 1, N - 1, T_WALL);

    fillRect(grid, 3, 13, 8, 21, T_WALL);
    fillRect(grid, 14, 3, 25, 6, T_WALL);
    fillRect(grid, 36, 31, 41, 40, T_WALL);
    fillRect(grid, 31, 37, 35, 40, T_WALL);

    const centralPond = { cx: 22, cy: 22, rx: 7.4, ry: 6.4 };
    fillEllipse(grid, centralPond.cx, centralPond.cy, centralPond.rx, centralPond.ry, T_HAZARD);
    const pondIslet = { x0: 19, y0: 19, x1: 25, y1: 25 };
    fillEllipse(grid, 22, 22, 3.6, 3.3, T_FLOOR);

    const isletBridges = [
      { id: "islet_west", x0: 14, x1: 19, y0: 22, y1: 23 },
      { id: "islet_east", x0: 25, x1: 30, y0: 22, y1: 23 }
    ];
    for (const br of isletBridges) {
      fillRect(grid, br.x0, br.y0, br.x1, br.y1, T_BRIDGE);
    }

    // Ruine sylvestre 1 (NE) : Ruine du Cadran
    const ruinDial = { id: "ruin_dial", x0: 30, y0: 6, x1: 37, y1: 12 };
    fillRect(grid, ruinDial.x0, ruinDial.y0, ruinDial.x1, ruinDial.y1, T_WALL);
    fillRect(grid, ruinDial.x0 + 1, ruinDial.y0 + 1, ruinDial.x1 - 1, ruinDial.y1 - 1, T_FLOOR);
    grid[12][33] = T_FLOOR; grid[12][34] = T_FLOOR;
    grid[9][30]  = T_FLOOR; grid[10][30] = T_FLOOR;

    // Ruine sylvestre 2 (SO) : Tour Effondrée
    const ruinTower = { id: "ruin_tower", x0: 6, y0: 31, x1: 13, y1: 37 };
    fillRect(grid, ruinTower.x0, ruinTower.y0, ruinTower.x1, ruinTower.y1, T_WALL);
    fillRect(grid, ruinTower.x0 + 1, ruinTower.y0 + 1, ruinTower.x1 - 1, ruinTower.y1 - 1, T_FLOOR);
    grid[31][9]  = T_FLOOR; grid[31][10] = T_FLOOR;
    grid[34][13] = T_FLOOR; grid[35][13] = T_FLOOR;

    // 4 Trouées propres (chemins doubles 2 cases) vers Z0, Z1, Z4 et Z5
    fillRect(grid, 0, 24, 2, 24, T_WALL);
    fillRect(grid, 0, 29, 2, 29, T_WALL);
    fillRect(grid, 1, 25, 5, 28, T_FLOOR);
    fillRect(grid, 1, 26, 6, 27, T_PATH);
    grid[BRUMES_WS_TO_Z0.y][BRUMES_WS_TO_Z0.x] = T_PASSAGE;
    grid[BRUMES_WS_TO_Z0.y + 1][BRUMES_WS_TO_Z0.x] = T_PASSAGE;

    fillRect(grid, 0, 6,  2, 6,  T_WALL);
    fillRect(grid, 0, 11, 2, 11, T_WALL);
    fillRect(grid, 1, 7,  5, 10, T_FLOOR);
    fillRect(grid, 1, 8,  6, 9,  T_PATH);
    grid[BRUMES_WN_TO_Z1.y][BRUMES_WN_TO_Z1.x] = T_PASSAGE;
    grid[BRUMES_WN_TO_Z1.y + 1][BRUMES_WN_TO_Z1.x] = T_PASSAGE;

    fillRect(grid, 20, 41, 20, 43, T_WALL);
    fillRect(grid, 25, 41, 25, 43, T_WALL);
    fillRect(grid, 21, 38, 24, 42, T_FLOOR);
    fillRect(grid, 22, 37, 23, 42, T_PATH);
    grid[BRUMES_SOUTH_TO_Z4.y][BRUMES_SOUTH_TO_Z4.x] = T_PASSAGE;
    grid[BRUMES_SOUTH_TO_Z4.y][BRUMES_SOUTH_TO_Z4.x + 1] = T_PASSAGE;

    fillRect(grid, 41, 20, 43, 20, T_WALL);
    fillRect(grid, 41, 25, 43, 25, T_WALL);
    fillRect(grid, 38, 21, 42, 24, T_FLOOR);
    fillRect(grid, 37, 22, 42, 23, T_PATH);
    grid[BRUMES_EAST_TO_Z5.y][BRUMES_EAST_TO_Z5.x] = T_PASSAGE;
    grid[BRUMES_EAST_TO_Z5.y + 1][BRUMES_EAST_TO_Z5.x] = T_PASSAGE;

    paintRoadSafe(grid, [[2, 26], [11, 26], [12, 22], [14, 22]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[2, 8], [11, 8], [12, 13], [12, 22]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[12, 13], [22, 12], [33, 13]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[33, 13], [33, 22], [41, 22]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[30, 22], [33, 22]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[12, 26], [16, 33], [22, 33], [22, 41]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[22, 33], [31, 31], [33, 22]], 2, T_PATH, 41, 3);
    paintRoadSafe(grid, [[10, 27], [10, 31]], 2, T_PATH, 41, 3);

    scatterGrassPatches(grid, [
      [16, 9,  2.6, 1.8, 0.76],
      [26, 9,  2.2, 2.0, 0.76],
      [38, 16, 2.4, 2.4, 0.78],
      [36, 27, 2.4, 2.0, 0.78],
      [27, 36, 2.6, 2.2, 0.78],
      [16, 38, 2.2, 2.0, 0.76],
      [6,  28, 2.0, 1.8, 0.74]
    ], rng);

    for (const box of [ruinDial, ruinTower, pondIslet]) {
      for (let y = box.y0; y <= box.y1; y++) {
        for (let x = box.x0; x <= box.x1; x++) {
          if (grid[y][x] === T_GRASS) grid[y][x] = T_FLOOR;
        }
      }
    }

    const mistLanterns = [{ x: 13, y: 20 }, { x: 31, y: 20 }, { x: 20, y: 36 }, { x: 38, y: 20 }];
    for (const ml of mistLanterns) grid[ml.y][ml.x] = T_WALL;

    const startX = BRUMES_WS_TO_Z0.x + 2;
    const startY = BRUMES_WS_TO_Z0.y;
    const minibossSpot = { x: 22, y: 21 };
    const guardianChestSpot = { x: 23, y: 23 };
    const chestSpots = [
      { x: 34, y: 9  },
      { x: 9,  y: 34 },
      { x: 10, y: 4  },
      { x: 39, y: 12 },
      { x: 28, y: 39 }
    ];
    const poiSpots = [
      { x: 32, y: 8  },
      { x: 11, y: 35 },
      { x: 22, y: 12 }
    ];

    ensureReachable(grid, startX, startY, BRUMES_WS_TO_Z0.x, BRUMES_WS_TO_Z0.y, T_PATH);
    ensureReachable(grid, startX, startY, BRUMES_WN_TO_Z1.x, BRUMES_WN_TO_Z1.y, T_PATH);
    ensureReachable(grid, startX, startY, BRUMES_SOUTH_TO_Z4.x, BRUMES_SOUTH_TO_Z4.y, T_PATH);
    ensureReachable(grid, startX, startY, BRUMES_EAST_TO_Z5.x, BRUMES_EAST_TO_Z5.y, T_PATH);
    ensureReachable(grid, startX, startY, minibossSpot.x, minibossSpot.y, T_FLOOR);
    ensureReachable(grid, startX, startY, guardianChestSpot.x, guardianChestSpot.y, T_FLOOR);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[BRUMES_WS_TO_Z0.y][BRUMES_WS_TO_Z0.x] = T_PASSAGE;
    grid[BRUMES_WS_TO_Z0.y + 1][BRUMES_WS_TO_Z0.x] = T_PASSAGE;
    grid[BRUMES_WN_TO_Z1.y][BRUMES_WN_TO_Z1.x] = T_PASSAGE;
    grid[BRUMES_WN_TO_Z1.y + 1][BRUMES_WN_TO_Z1.x] = T_PASSAGE;
    grid[BRUMES_SOUTH_TO_Z4.y][BRUMES_SOUTH_TO_Z4.x] = T_PASSAGE;
    grid[BRUMES_SOUTH_TO_Z4.y][BRUMES_SOUTH_TO_Z4.x + 1] = T_PASSAGE;
    grid[BRUMES_EAST_TO_Z5.y][BRUMES_EAST_TO_Z5.x] = T_PASSAGE;
    grid[BRUMES_EAST_TO_Z5.y + 1][BRUMES_EAST_TO_Z5.x] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [minibossSpot, guardianChestSpot].concat(chestSpots, poiSpots));

    const passages = [
      {
        id: "passage_foret_z3_to_z0",
        x: BRUMES_WS_TO_Z0.x,
        y: BRUMES_WS_TO_Z0.y,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "sentier",
        label: "🌲 Lisière des Anciens",
        destX: LISIERE_EAST_TO_Z3.x - 2,
        destY: LISIERE_EAST_TO_Z3.y,
        destDir: "left"
      },
      {
        id: "passage_foret_z3_to_z0_b",
        x: BRUMES_WS_TO_Z0.x,
        y: BRUMES_WS_TO_Z0.y + 1,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "sentier",
        label: "🌲 Lisière des Anciens",
        destX: LISIERE_EAST_TO_Z3.x - 2,
        destY: LISIERE_EAST_TO_Z3.y + 1,
        destDir: "left"
      },
      {
        id: "passage_foret_z3_to_z1",
        x: BRUMES_WN_TO_Z1.x,
        y: BRUMES_WN_TO_Z1.y,
        targetSectorIndex: 1,
        direction: "prev",
        kind: "bosquet",
        label: "🍄 Bois des Champignons",
        destX: CANOPEE_EAST_TO_Z3.x - 2,
        destY: CANOPEE_EAST_TO_Z3.y,
        destDir: "left"
      },
      {
        id: "passage_foret_z3_to_z1_b",
        x: BRUMES_WN_TO_Z1.x,
        y: BRUMES_WN_TO_Z1.y + 1,
        targetSectorIndex: 1,
        direction: "prev",
        kind: "bosquet",
        label: "🍄 Bois des Champignons",
        destX: CANOPEE_EAST_TO_Z3.x - 2,
        destY: CANOPEE_EAST_TO_Z3.y + 1,
        destDir: "left"
      },
      {
        id: "passage_foret_z3_to_z4",
        x: BRUMES_SOUTH_TO_Z4.x,
        y: BRUMES_SOUTH_TO_Z4.y,
        targetSectorIndex: 4,
        direction: "next",
        kind: "gorge",
        label: "💦 Ravine des Chutes",
        destX: GORGES_NORTH_TO_Z3.x,
        destY: GORGES_NORTH_TO_Z3.y + 2,
        destDir: "down"
      },
      {
        id: "passage_foret_z3_to_z4_b",
        x: BRUMES_SOUTH_TO_Z4.x + 1,
        y: BRUMES_SOUTH_TO_Z4.y,
        targetSectorIndex: 4,
        direction: "next",
        kind: "gorge",
        label: "💦 Ravine des Chutes",
        destX: GORGES_NORTH_TO_Z3.x + 1,
        destY: GORGES_NORTH_TO_Z3.y + 2,
        destDir: "down"
      },
      {
        id: "passage_foret_z3_to_z5",
        x: BRUMES_EAST_TO_Z5.x,
        y: BRUMES_EAST_TO_Z5.y,
        targetSectorIndex: 5,
        direction: "next",
        kind: "sanctuaire",
        label: "🌳 Cœur de l'Arbre-Monde",
        destX: SANCTUAIRE_WEST_TO_Z3.x + 2,
        destY: SANCTUAIRE_WEST_TO_Z3.y,
        destDir: "right"
      },
      {
        id: "passage_foret_z3_to_z5_b",
        x: BRUMES_EAST_TO_Z5.x,
        y: BRUMES_EAST_TO_Z5.y + 1,
        targetSectorIndex: 5,
        direction: "next",
        kind: "sanctuaire",
        label: "🌳 Cœur de l'Arbre-Monde",
        destX: SANCTUAIRE_WEST_TO_Z3.x + 2,
        destY: SANCTUAIRE_WEST_TO_Z3.y + 1,
        destDir: "right"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX: -1,
      bossY: -1,
      hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 3,
        sectorCount: FORET_AREAS.length,
        id: "foret_marais_clair",
        name: "Clairière des Brumes",
        role: "overworld",
        kind: "clairiere",
        icon: "🌫️",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "foret_marais_clair",
      themeHint: "foret_marais_clair",
      subzones: BRUMES_SUBZONES,
      patrolCount: 8,
      chestCount: 4,
      levelShift: 1,
      sectorProgress: 0.70,
      allowForgeShard: true,
      minibossName: "Esprit des Brumes",
      minibossSpot,
      guardianChestSpot,
      chestSpots,
      poiSpots,
      landmarks: {
        centralPond,
        pondIslet,
        isletBridges,
        ruins: [ruinDial, ruinTower],
        westSouthTrail: { x: BRUMES_WS_TO_Z0.x, y: BRUMES_WS_TO_Z0.y, dir: "west" },
        westNorthTrail: { x: BRUMES_WN_TO_Z1.x, y: BRUMES_WN_TO_Z1.y, dir: "west" },
        southTrail: { x: BRUMES_SOUTH_TO_Z4.x, y: BRUMES_SOUTH_TO_Z4.y, dir: "south" },
        eastTrail: { x: BRUMES_EAST_TO_Z5.x, y: BRUMES_EAST_TO_Z5.y, dir: "east" },
        mistLanterns
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 4 (ANNEXE) : RAVINE DES CHUTES (32×32)
     Gorge boisée fendue par une rivière à double cascade (Ouest & Est),
     passerelle en rondins moussus, Autel des Druides au Sud (Miniboss),
     sortie Nord→Z3.
     -------------------------------------------------------------------------- */
  function buildForetGorges(zone, rng) {
    const N = GORGES_SIZE;
    const grid = createGrid(N, T_FLOOR);

    fillRect(grid, 0, 0, N - 1, 1, T_WALL);
    fillRect(grid, 0, N - 3, N - 1, N - 1, T_WALL);
    fillRect(grid, 0, 0, 2, N - 1, T_WALL);
    fillRect(grid, N - 3, 0, N - 1, N - 1, T_WALL);

    // Massifs rocheux & bosquets irréguliers derrière les 2 cascades (hors-carte → chutes)
    fillRect(grid, 0, 5, 4, 11, T_WALL);
    fillRect(grid, 0, 6, 6, 11, T_WALL);
    fillRect(grid, 0, 8, 7, 11, T_WALL);
    fillRect(grid, 26, 5, 31, 11, T_WALL);
    fillRect(grid, 25, 7, 31, 11, T_WALL);
    fillRect(grid, 24, 8, 31, 11, T_WALL);
    fillRect(grid, 0, 16, 3, 28, T_WALL);
    fillRect(grid, 28, 16, 31, 28, T_WALL);
    fillRect(grid, 3, 2, 7, 5, T_WALL);
    fillRect(grid, 24, 2, 28, 5, T_WALL);

    // Cours d'eau amont venant hors-carte de chaque côté et alimentant les 2 cascades
    fillRect(grid, 0, 7, 5, 8, T_HAZARD);
    fillRect(grid, 4, 9, 5, 9, T_HAZARD);
    fillRect(grid, 26, 7, 31, 8, T_HAZARD);
    fillRect(grid, 26, 9, 27, 9, T_HAZARD);

    // Rivière principale filant hors-carte à l'Ouest et à l'Est
    fillRect(grid, 0, 12, N - 1, 15, T_HAZARD);

    const logBridge = { x0: 15, x1: 18, y0: 12, y1: 15 };
    fillRect(grid, logBridge.x0, logBridge.y0, logBridge.x1, logBridge.y1, T_BRIDGE);

    fillRect(grid, 14, 0, 14, 2, T_WALL);
    fillRect(grid, 19, 0, 19, 2, T_WALL);
    fillRect(grid, 15, 1, 18, 4, T_FLOOR);
    fillRect(grid, 16, 1, 17, 5, T_PATH);
    grid[GORGES_NORTH_TO_Z3.y][GORGES_NORTH_TO_Z3.x] = T_PASSAGE;
    grid[GORGES_NORTH_TO_Z3.y][GORGES_NORTH_TO_Z3.x + 1] = T_PASSAGE;

    const druidMenhirs = [
      { x: 11, y: 20 }, { x: 20, y: 20 },
      { x: 11, y: 26 }, { x: 20, y: 26 }
    ];
    for (const m of druidMenhirs) grid[m.y][m.x] = T_WALL;

    paintRoadSafe(grid, [[16, 2], [16, 11]], 2, T_PATH, 28, 2);
    paintRoadSafe(grid, [[16, 16], [16, 22]], 2, T_PATH, 28, 2);
    paintRoadSafe(grid, [[16, 7], [9, 7], [9, 10]], 2, T_PATH, 28, 2);
    paintRoadSafe(grid, [[16, 7], [22, 7], [22, 10]], 2, T_PATH, 28, 2);
    paintRoadSafe(grid, [[16, 19], [8, 19], [8, 25]], 2, T_PATH, 28, 2);
    paintRoadSafe(grid, [[16, 19], [23, 19], [23, 25]], 2, T_PATH, 28, 2);

    scatterGrassPatches(grid, [
      [10, 4,  2.0, 1.8, 0.76],
      [21, 4,  2.0, 1.8, 0.76],
      [7,  22, 1.8, 2.2, 0.76],
      [24, 22, 1.8, 2.2, 0.76]
    ], rng);

    fillRect(grid, 12, 21, 19, 25, T_FLOOR);

    const startX = GORGES_NORTH_TO_Z3.x;
    const startY = GORGES_NORTH_TO_Z3.y + 2;
    const minibossSpot = { x: 16, y: 23 };
    const guardianChestSpot = { x: 16, y: 26 };
    const chestSpots = [
      { x: 9,  y: 10 },
      { x: 22, y: 10 },
      { x: 7,  y: 26 },
      { x: 24, y: 26 }
    ];
    const poiSpots = [
      { x: 12, y: 9  },
      { x: 19, y: 18 }
    ];

    ensureReachable(grid, startX, startY, GORGES_NORTH_TO_Z3.x, GORGES_NORTH_TO_Z3.y, T_PATH);
    ensureReachable(grid, startX, startY, minibossSpot.x, minibossSpot.y, T_FLOOR);
    ensureReachable(grid, startX, startY, guardianChestSpot.x, guardianChestSpot.y, T_FLOOR);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[GORGES_NORTH_TO_Z3.y][GORGES_NORTH_TO_Z3.x] = T_PASSAGE;
    grid[GORGES_NORTH_TO_Z3.y][GORGES_NORTH_TO_Z3.x + 1] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [minibossSpot, guardianChestSpot].concat(chestSpots, poiSpots));

    const passages = [
      {
        id: "passage_foret_z4_to_z3",
        x: GORGES_NORTH_TO_Z3.x,
        y: GORGES_NORTH_TO_Z3.y,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "gorge",
        label: "🌫️ Retour Clairière",
        destX: BRUMES_SOUTH_TO_Z4.x,
        destY: BRUMES_SOUTH_TO_Z4.y - 2,
        destDir: "up"
      },
      {
        id: "passage_foret_z4_to_z3_b",
        x: GORGES_NORTH_TO_Z3.x + 1,
        y: GORGES_NORTH_TO_Z3.y,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "gorge",
        label: "🌫️ Retour Clairière",
        destX: BRUMES_SOUTH_TO_Z4.x + 1,
        destY: BRUMES_SOUTH_TO_Z4.y - 2,
        destDir: "up"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX: -1,
      bossY: -1,
      hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 4,
        sectorCount: FORET_AREAS.length,
        id: "foret_gorges",
        name: "Ravine des Chutes",
        role: "annex",
        kind: "gorge",
        icon: "💦",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "foret_gorges",
      themeHint: "foret_gorges",
      subzones: GORGES_SUBZONES,
      patrolCount: 5,
      chestCount: 3,
      levelShift: 2,
      sectorProgress: 0.82,
      allowForgeShard: true,
      minibossName: "Colosse des Chutes",
      minibossSpot,
      guardianChestSpot,
      chestSpots,
      poiSpots,
      landmarks: {
        waterfalls: [
          { id: "wf_west", x0: 4, x1: 5, y0: 10, y1: 11 },
          { id: "wf_east", x0: 26, x1: 27, y0: 10, y1: 11 }
        ],
        logBridge,
        druidAltar: { cx: 16, cy: 23, r: 3.5, menhirs: druidMenhirs },
        northTrail: { x: GORGES_NORTH_TO_Z3.x, y: GORGES_NORTH_TO_Z3.y, dir: "north" }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 5 (BOSS) : CŒUR DE L'ARBRE-MONDE (26×26)
     Orientation Ouest → Est : entrée Ouest, douve circulaire d'eau de source,
     Pont des Racines, clairière sacrée à 4 piliers, Autel du Boss à l'Est.
     -------------------------------------------------------------------------- */
  function buildForetSanctuaire(zone, rng) {
    const N = SANCTUAIRE_SIZE;
    const grid = createGrid(N, T_WALL);

    const moatCenter = { cx: 14, cy: 13 };
    fillEllipse(grid, moatCenter.cx, moatCenter.cy, 9.6, 9.6, T_HAZARD);
    fillEllipse(grid, moatCenter.cx, moatCenter.cy, 6.8, 6.8, T_FLOOR);

    fillRect(grid, 22, 7, 25, 19, T_WALL);

    fillRect(grid, 1, 11, 5, 15, T_FLOOR);
    fillRect(grid, 1, 12, 5, 14, T_PATH);
    const rootBridge = { x0: 5, x1: 8, y0: 12, y1: 14 };
    fillRect(grid, rootBridge.x0, rootBridge.y0, rootBridge.x1, rootBridge.y1, T_BRIDGE);

    const pillars = [
      { x: 11, y: 9  }, { x: 17, y: 9  },
      { x: 11, y: 17 }, { x: 17, y: 17 }
    ];
    for (const p of pillars) grid[p.y][p.x] = T_WALL;
    const braziers = [{ x: 17, y: 11 }, { x: 17, y: 15 }];
    for (const br of braziers) grid[br.y][br.x] = T_WALL;

    // Îlot sacré : sol herbeux (T_FLOOR) sous l'allée dallée (x=9..15, y=12..14)
    // et l'esplanade octogonale du Boss (x=16..20, y=10..16) — zéro terre (T_PATH) sous les dalles.
    fillRect(grid, 9, 12, 16, 14, T_FLOOR);
    fillRect(grid, 16, 11, 20, 15, T_FLOOR);

    sealOuterBorder(grid);
    fillRect(grid, 0, 11, 1, 11, T_WALL);
    fillRect(grid, 0, 15, 1, 15, T_WALL);
    grid[SANCTUAIRE_WEST_TO_Z3.y - 1][SANCTUAIRE_WEST_TO_Z3.x] = T_PASSAGE;
    grid[SANCTUAIRE_WEST_TO_Z3.y][SANCTUAIRE_WEST_TO_Z3.x] = T_PASSAGE;
    grid[SANCTUAIRE_WEST_TO_Z3.y + 1][SANCTUAIRE_WEST_TO_Z3.x] = T_PASSAGE;

    const startX = SANCTUAIRE_WEST_TO_Z3.x + 2;
    const startY = SANCTUAIRE_WEST_TO_Z3.y;
    const bossX = 19;
    const bossY = 13;
    grid[bossY][bossX] = T_ALTAR;

    const chestSpots = [
      { x: 14, y: 8  },
      { x: 14, y: 18 },
      { x: 18, y: 8  }
    ];
    const poiSpots = [
      { x: 10, y: 11 },
      { x: 10, y: 15 }
    ];

    ensureReachable(grid, startX, startY, SANCTUAIRE_WEST_TO_Z3.x, SANCTUAIRE_WEST_TO_Z3.y, T_PATH);
    ensureReachable(grid, startX, startY, bossX, bossY, T_FLOOR);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[SANCTUAIRE_WEST_TO_Z3.y - 1][SANCTUAIRE_WEST_TO_Z3.x] = T_PASSAGE;
    grid[SANCTUAIRE_WEST_TO_Z3.y][SANCTUAIRE_WEST_TO_Z3.x] = T_PASSAGE;
    grid[SANCTUAIRE_WEST_TO_Z3.y + 1][SANCTUAIRE_WEST_TO_Z3.x] = T_PASSAGE;
    grid[bossY][bossX] = T_ALTAR;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, chestSpots.concat(poiSpots));

    const passages = [
      {
        id: "passage_foret_z5_to_z3_t",
        x: SANCTUAIRE_WEST_TO_Z3.x,
        y: SANCTUAIRE_WEST_TO_Z3.y - 1,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "sanctuaire",
        label: "🌫️ Retour Clairière",
        destX: BRUMES_EAST_TO_Z5.x - 2,
        destY: BRUMES_EAST_TO_Z5.y,
        destDir: "left"
      },
      {
        id: "passage_foret_z5_to_z3",
        x: SANCTUAIRE_WEST_TO_Z3.x,
        y: SANCTUAIRE_WEST_TO_Z3.y,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "sanctuaire",
        label: "🌫️ Retour Clairière",
        destX: BRUMES_EAST_TO_Z5.x - 2,
        destY: BRUMES_EAST_TO_Z5.y,
        destDir: "left"
      },
      {
        id: "passage_foret_z5_to_z3_b",
        x: SANCTUAIRE_WEST_TO_Z3.x,
        y: SANCTUAIRE_WEST_TO_Z3.y + 1,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "sanctuaire",
        label: "🌫️ Retour Clairière",
        destX: BRUMES_EAST_TO_Z5.x - 2,
        destY: BRUMES_EAST_TO_Z5.y + 1,
        destDir: "left"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX,
      bossY,
      hasBoss: true,
      hasMiniboss: false,
      passages,
      sectorMeta: {
        sectorIndex: 5,
        sectorCount: FORET_AREAS.length,
        id: "foret_sanctuaire",
        name: "Cœur de l'Arbre-Monde",
        role: "boss",
        kind: "sanctuaire",
        icon: "🌳",
        hasBoss: true,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "foret_sanctuaire",
      themeHint: "foret_sanctuaire",
      subzones: SANCTUAIRE_SUBZONES,
      patrolCount: 3,
      chestCount: 2,
      levelShift: 2,
      sectorProgress: 1.0,
      allowForgeShard: true,
      chestSpots,
      poiSpots,
      landmarks: {
        westTrail: { x: SANCTUAIRE_WEST_TO_Z3.x, y: SANCTUAIRE_WEST_TO_Z3.y, dir: "west" },
        moatCenter,
        rootBridge,
        pillars,
        sacredRing: { cx: 14, cy: 13, r: 5.5 },
        worldTreeRoots: { x0: 22, y0: 7, x1: 25, y1: 19 },
        bossAltar: { x: bossX, y: bossY },
        braziers
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 6 (ANNEXE INTÉRIEURE) : CABANE DE L'HERBORISTE (22×22)
     Atelier ouvert rustique : foyer central + chaudron au Nord, coin alchimie
     à l'Ouest, réserve d'herbes/champignons à l'Est, double sortie Sud→Z1.
     -------------------------------------------------------------------------- */
  function buildForetCabane(zone, rng) {
    const N = CABANE_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 3, 4, 18, 18, T_FLOOR);
    fillRect(grid, 8, 4, 8, 7, T_WALL);
    fillRect(grid, 13, 4, 13, 7, T_WALL);

    const alchemyTable = { x0: 4, x1: 5, y: 10 };
    const botanicalDesk = { x0: 16, x1: 17, y: 10 };
    const cauldron = { x: 10, x1: 11, y: 8 };
    grid[alchemyTable.y][alchemyTable.x0] = T_WALL;
    grid[alchemyTable.y][alchemyTable.x1] = T_WALL;
    grid[botanicalDesk.y][botanicalDesk.x0] = T_WALL;
    grid[botanicalDesk.y][botanicalDesk.x1] = T_WALL;
    grid[cauldron.y][cauldron.x] = T_WALL;
    grid[cauldron.y][cauldron.x1] = T_WALL;
    grid[15][17] = T_WALL;
    grid[16][17] = T_WALL;

    fillRect(grid, 9, 10, 12, 16, T_PATH);
    fillRect(grid, 10, 17, 11, 18, T_PATH);

    grid[CABANE_EXIT.y][CABANE_EXIT.x] = T_PASSAGE;
    grid[CABANE_EXIT.y][CABANE_EXIT.x + 1] = T_PASSAGE;

    const startX = CABANE_EXIT.x;
    const startY = CABANE_EXIT.y - 2;

    const chestSpots = [
      { x: 4,  y: 6  },
      { x: 17, y: 6  },
      { x: 4,  y: 16 },
      { x: 11, y: 5  }
    ];
    const poiSpots = [
      { x: 6,  y: 13 },
      { x: 15, y: 13 }
    ];

    ensureReachable(grid, startX, startY, CABANE_EXIT.x, CABANE_EXIT.y, T_PATH);
    ensureReachable(grid, startX, startY, CABANE_EXIT.x + 1, CABANE_EXIT.y, T_PATH);
    for (const sp of chestSpots.concat(poiSpots)) {
      ensureReachable(grid, startX, startY, sp.x, sp.y, T_FLOOR);
    }

    grid[CABANE_EXIT.y][CABANE_EXIT.x] = T_PASSAGE;
    grid[CABANE_EXIT.y][CABANE_EXIT.x + 1] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, chestSpots.concat(poiSpots));

    const passages = [
      {
        id: "passage_foret_z6_to_z1_l",
        x: CABANE_EXIT.x,
        y: CABANE_EXIT.y,
        targetSectorIndex: 1,
        direction: "prev",
        kind: "cabane_exit",
        label: "🍄 Sortir vers le Bois",
        destX: CANOPEE_CABIN_DOOR.x,
        destY: CANOPEE_CABIN_DOOR.y + 2,
        destDir: "down"
      },
      {
        id: "passage_foret_z6_to_z1_r",
        x: CABANE_EXIT.x + 1,
        y: CABANE_EXIT.y,
        targetSectorIndex: 1,
        direction: "prev",
        kind: "cabane_exit",
        label: "🍄 Sortir vers le Bois",
        destX: CANOPEE_CABIN_DOOR.x + 1,
        destY: CANOPEE_CABIN_DOOR.y + 2,
        destDir: "down"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX,
      startY,
      bossX: -1,
      bossY: -1,
      hasBoss: false,
      hasMiniboss: false,
      passages,
      sectorMeta: {
        sectorIndex: 6,
        sectorCount: FORET_AREAS.length,
        id: "foret_cabane",
        name: "Cabane de l'Herboriste",
        role: "annex",
        kind: "cabane",
        icon: "🏡",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "foret_cabane",
      themeHint: "foret_cabane",
      subzones: CABANE_SUBZONES,
      patrolCount: 3,
      chestCount: 3,
      levelShift: 2,
      sectorProgress: 0.78,
      allowForgeShard: false,
      chestSpots,
      poiSpots,
      landmarks: {
        exitDoor: { x0: CABANE_EXIT.x, x1: CABANE_EXIT.x + 1, y: CABANE_EXIT.y },
        hearth: { x0: 10, x1: 11, y: 3 },
        cauldron,
        alchemyTable,
        botanicalDesk,
        herbShelves: [{ x: 4, y: 3 }, { x: 6, y: 3 }, { x: 15, y: 3 }, { x: 17, y: 3 }],
        mushroomCrates: [{ x: 17, y: 15 }, { x: 17, y: 16 }],
        rugs: [{ x0: 9, y0: 10, x1: 12, y1: 16 }]
      }
    };
  }

  function findSubzoneAt(areaIndex, x, y) {
    const idx = areaIndex | 0;
    const map = [
      LISIERE_SUBZONES,
      CANOPEE_SUBZONES,
      TERRIER_SUBZONES,
      BRUMES_SUBZONES,
      GORGES_SUBZONES,
      SANCTUAIRE_SUBZONES,
      CABANE_SUBZONES
    ];
    const list = map[idx] || LISIERE_SUBZONES;
    for (const sz of list) {
      const b = sz.bounds;
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return sz;
    }
    return list[list.length - 1] || null;
  }

  function buildArea(areaIndex, zone, rng) {
    const idx = areaIndex | 0;
    if (idx === 1) return buildForetCanopee(zone, rng);
    if (idx === 2) return buildForetTerrier(zone, rng);
    if (idx === 3) return buildForetMaraisClair(zone, rng);
    if (idx === 4) return buildForetGorges(zone, rng);
    if (idx === 5) return buildForetSanctuaire(zone, rng);
    if (idx === 6) return buildForetCabane(zone, rng);
    return buildForetLisieres(zone, rng);
  }

  window._WE.CONNECTED_BIOMES.foret = {
    zoneId: "foret",
    areas: FORET_AREAS,
    buildArea,
    findSubzoneAt,
    isAreaRockyWall,
    isRootHollowTile,
    AREA_ROCKY_RECTS,
    LISIERE_NORTH_TO_Z1,
    LISIERE_SOUTH_TO_Z2,
    LISIERE_EAST_TO_Z3,
    CANOPEE_SOUTH_TO_Z0,
    CANOPEE_EAST_TO_Z3,
    CANOPEE_CABIN_DOOR,
    TERRIER_SOUTH_TO_Z0,
    TERRIER_NORTH_TO_Z0,
    BRUMES_WS_TO_Z0,
    BRUMES_WN_TO_Z1,
    BRUMES_SOUTH_TO_Z4,
    BRUMES_EAST_TO_Z5,
    GORGES_NORTH_TO_Z3,
    SANCTUAIRE_WEST_TO_Z3,
    CABANE_EXIT
  };
})();
