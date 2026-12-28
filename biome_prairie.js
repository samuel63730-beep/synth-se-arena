/* ============================================================================
   BIOME 1 — PRAIRIE DES DÉBUTS (7 ZONES CONNECTÉES SANS ÉTAGES)
   v44 : Z0 Prairie (44×44, escalier falaise Nord + passage Ouest),
         Z1 Grotte des Sources (28×28, rails & torches calibrées),
         Z2 Clairière du Gardien (28×28, passage Est propre),
         Z3 Plateau des Brises (44×44, ravin Nord + rivière en contrebas + pont suspendu),
         Z4 Vallon Sauvage (34×34, 2 ruines praticables + Vieille Demeure visitable),
         Z5 Sanctuaire de la Forêt (24×24, clairière forestière + rivière Sud + pont suspendu),
         Z6 Vieille Demeure (24×24, intérieur ancien multi-pièces accessible depuis Z4).
   ============================================================================ */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const OVERWORLD_SIZE = 44;
  const CAVE_SIZE = 28;
  const GROVE_SIZE = 28;
  const PLATEAU_SIZE = 44;
  const WILDS_SIZE = 34;
  const ISLE_SIZE = 24;
  const MANOR_SIZE = 24;

  const CAVE_ENTRY = { x: 36, y: 13 };
  const GROVE_ENTRY = { x: 1, y: 20 };
  const STAIR_NORTH_ENTRY = { x: 22, y: 1 };
  const PLATEAU_SOUTH_EXIT = { x: 22, y: 42 };
  const PLATEAU_WILDS_ENTRY = { x: 42, y: 22 };
  const PLATEAU_PIER_ENTRY = { x: 22, y: 2 };
  const WILDS_EXIT = { x: 1, y: 17 };
  const WILDS_MANOR_DOOR = { x: 23, y: 13 }; // Double porte (23,13) & (24,13)
  const MANOR_EXIT = { x: 11, y: 20 };       // Double sortie (11,20) & (12,20)
  const ISLE_PIER_EXIT = { x: 12, y: 22 };

  // Ligne de rails miniers 100 % continue sur le sol de la Grotte des Sources
  const CAVE_RAILS = [[5, 16]];
  for (let x = 5; x <= 24; x++) CAVE_RAILS.push([x, 15]);
  const CAVE_MINECART = { x: 5, y: 16 };

  // Source unique de vérité pour les massifs rocheux (falaises Set B >= 3 cases de haut)
  const AREA_ROCKY_RECTS = {
    prairie_overworld: [
      [11, 0, 21, 2],   // Rempart rocheux Nord-Ouest (joue gauche escalier en x=21)
      [23, 0, 43, 2],   // Rempart rocheux Nord-Est (joue droite escalier en x=23)
      [13, 3, 16, 7],   // Flanc Ouest des Hauteurs du Pré
      [27, 3, 30, 7],   // Flanc Est des Hauteurs du Pré
      [14, 12, 19, 15], // Contrefort médian Ouest
      [25, 12, 30, 15], // Contrefort médian Est
      [33, 3, 43, 13],  // Massif Nord-Est de la Grotte des Sources (bouche en 36,13)
      [39, 14, 43, 17], // Paroi Est haute
      [40, 18, 43, 30], // Paroi Est basse
      [30, 18, 32, 21]  // Promontoire rocheux central-Est
    ],
    prairie_plateau: [
      [0, 0, 20, 2],    // Paroi Nord-Ouest du ravin plongeant dans la rivière
      [23, 0, 43, 2],   // Paroi Nord-Est du ravin plongeant dans la rivière
      [0, 10, 7, 14],   // Promontoire rocheux Sud-Ouest bordant le ravin
      [36, 10, 43, 14], // Promontoire rocheux Sud-Est bordant le ravin
      [8, 13, 20, 14],  // Petite falaise Nord-Ouest face au ravin (joue escalier x=20)
      [23, 13, 35, 14], // Petite falaise Nord-Est face au ravin (joue escalier x=23)
      [14, 24, 17, 27], // Éperon rocheux central-Ouest
      [28, 28, 31, 31], // Éperon rocheux Sud-Est
      [12, 41, 20, 43], // Corniche rocheuse Sud-Ouest (retour Prairie)
      [24, 41, 32, 43]  // Corniche rocheuse Sud-Est (retour Prairie)
    ],
    prairie_wilds: [
      [16, 0, 33, 3],   // Falaise Nord-Est du Vallon Sauvage (34×34)
      [30, 4, 33, 7]    // Contrefort Est
    ],
    prairie_isle: [
      [0, 17, 10, 18],  // Falaise Sud-Ouest du Sanctuaire plongeant dans la rivière
      [13, 17, 23, 18]  // Falaise Sud-Est du Sanctuaire plongeant dans la rivière
    ]
  };

  // Escaliers taillés dans la falaise (coordonnées exactes pour le rendu Set B natif)
  const AREA_CLIFF_STAIRS = {
    prairie_overworld: [{ cx: 22, topY: 1, botY: 2 }],
    prairie_plateau: [{ cx: 21, cx1: 22, topY: 13, botY: 14 }]
  };

  function isAreaRockyWall(themeHint, r, c) {
    const rects = AREA_ROCKY_RECTS[themeHint || "prairie_overworld"];
    if (!rects) return false;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3]) return true;
    }
    return false;
  }

  function isRockyWall(r, c) {
    return isAreaRockyWall("prairie_overworld", r, c);
  }

  function isCaveMouthTile(r, c) {
    return r === CAVE_ENTRY.y && c === CAVE_ENTRY.x;
  }

  const PRAIRIE_AREAS = [
    {
      id: "prairie_overworld",
      name: "Prairie des Débuts",
      role: "overworld",
      kind: "lisiere",
      icon: "🌿",
      hasBoss: false,
      isAnnex: false,
      mapSize: OVERWORLD_SIZE,
      themeHint: "prairie_overworld",
      sub: "Grande prairie verdoyante (44×44)",
      hint: "🪜 Escalier Nord • 🕳️ Grotte Est • 🌳 Clairière Ouest"
    },
    {
      id: "prairie_cave",
      name: "Grotte des Sources",
      role: "annex",
      kind: "galerie",
      icon: "🕳️",
      hasBoss: false,
      isAnnex: true,
      mapSize: CAVE_SIZE,
      themeHint: "prairie_cave",
      sub: "Galerie souterraine (rails & source)",
      hint: "⬅️ Sortie Sud vers la Prairie • ⚔️ Gardien à l'Est"
    },
    {
      id: "prairie_grove",
      name: "Clairière du Gardien",
      role: "annex",
      kind: "bosquet",
      icon: "🌳",
      hasBoss: false,
      isAnnex: true,
      mapSize: GROVE_SIZE,
      themeHint: "prairie_grove",
      sub: "Sous-bois profond du Bosquet",
      hint: "➡️ Retour Prairie à l'Est • ⚔️ Gardien à l'Ouest"
    },
    {
      id: "prairie_plateau",
      name: "Plateau des Brises",
      role: "overworld",
      kind: "plateau",
      icon: "⛰️",
      hasBoss: false,
      isAnnex: false,
      mapSize: PLATEAU_SIZE,
      themeHint: "prairie_plateau",
      sub: "Hauts plateaux derrière la falaise (44×44)",
      hint: "🌉 Pont Suspendu Nord → Boss • 🌾 Vallon Est • ⬇️ Escalier Sud"
    },
    {
      id: "prairie_wilds",
      name: "Vallon Sauvage",
      role: "annex",
      kind: "vallon",
      icon: "🏚️",
      hasBoss: false,
      isAnnex: true,
      mapSize: WILDS_SIZE,
      themeHint: "prairie_wilds",
      sub: "Vallon des ruines & Vieille Demeure (34×34)",
      hint: "🏚️ Vieille Demeure à l'Est • 🪨 2 Ruines • ⬅️ Retour Plateau"
    },
    {
      id: "prairie_isle",
      name: "Sanctuaire de la Forêt",
      role: "boss",
      kind: "sanctuaire",
      icon: "🌲",
      hasBoss: true,
      isAnnex: false,
      mapSize: ISLE_SIZE,
      themeHint: "prairie_isle",
      sub: "Sanctuaire forestier du Boss (24×24)",
      hint: "👑 Boss de la Prairie au Nord • 🌉 Pont Suspendu Sud"
    },
    {
      id: "prairie_manor",
      name: "Vieille Demeure",
      role: "annex",
      kind: "manor",
      icon: "🏚️",
      hasBoss: false,
      isAnnex: true,
      mapSize: MANOR_SIZE,
      themeHint: "prairie_manor",
      sub: "Intérieur de la vieille bâtisse (24×24)",
      hint: "🚪 Sortie Sud vers le Vallon • 📚 Bibliothèque • 🪵 Cellier"
    }
  ];

  const OVERWORLD_SUBZONES = [
    { id: "oree_sud", name: "Lisière d'Arrivée",     icon: "🌲", lvOffset: 0, bounds: { x0: 10, y0: 33, x1: 33, y1: 43 } },
    { id: "hauteurs", name: "Escalier des Hauteurs", icon: "🪜", lvOffset: 1, bounds: { x0: 12, y0: 0,  x1: 31, y1: 13 } },
    { id: "bosquet",  name: "Bosquet & Clairière",   icon: "🌳", lvOffset: 1, bounds: { x0: 0,  y0: 10, x1: 14, y1: 33 } },
    { id: "colline",  name: "Passage Rocheux",       icon: "🪨", lvOffset: 1, bounds: { x0: 29, y0: 10, x1: 41, y1: 33 } },
    { id: "plaines",  name: "Plaines Ouvertes",      icon: "🌾", lvOffset: 0, bounds: { x0: 12, y0: 13, x1: 31, y1: 33 } }
  ];

  const CAVE_SUBZONES = [
    { id: "vestibule", name: "Vestibule des Sources", icon: "🕳️", lvOffset: 0, bounds: { x0: 10, y0: 19, x1: 18, y1: 25 } },
    { id: "alcove",    name: "Alcôve Cristalline",    icon: "💧", lvOffset: 1, bounds: { x0: 3,  y0: 12, x1: 9,  y1: 19 } },
    { id: "chambre",   name: "Chambre du Gardien",    icon: "⚔️", lvOffset: 2, bounds: { x0: 20, y0: 10, x1: 25, y1: 17 } },
    { id: "galerie",   name: "Galerie Souterraine",   icon: "🪨", lvOffset: 1, bounds: { x0: 9,  y0: 4,  x1: 19, y1: 19 } }
  ];

  const GROVE_SUBZONES = [
    { id: "entree_bosquet", name: "Lisière du Bosquet",   icon: "🌿", lvOffset: 1, bounds: { x0: 16, y0: 8, x1: 27, y1: 20 } },
    { id: "clairiere",      name: "Clairière du Gardien", icon: "🌳", lvOffset: 2, bounds: { x0: 3,  y0: 6, x1: 15, y1: 22 } }
  ];

  const PLATEAU_SUBZONES = [
    { id: "embarcadere", name: "Ravin & Pont Suspendu", icon: "🌉", lvOffset: 2, bounds: { x0: 0,  y0: 0,  x1: 43, y1: 12 } },
    { id: "belvedere",   name: "Corniche du Belvédère", icon: "⛰️", lvOffset: 1, bounds: { x0: 12, y0: 34, x1: 32, y1: 43 } },
    { id: "bois_ouest",  name: "Bois du Plateau",       icon: "🌲", lvOffset: 2, bounds: { x0: 2,  y0: 15, x1: 16, y1: 34 } },
    { id: "passe_est",   name: "Passe du Vallon",       icon: "🌾", lvOffset: 2, bounds: { x0: 30, y0: 15, x1: 43, y1: 30 } },
    { id: "landes",      name: "Plateau des Brises",    icon: "🍃", lvOffset: 1, bounds: { x0: 12, y0: 13, x1: 33, y1: 35 } }
  ];

  const WILDS_SUBZONES = [
    { id: "vallon_entree", name: "Entrée du Vallon",             icon: "🌿", lvOffset: 2, bounds: { x0: 0,  y0: 13, x1: 8,  y1: 22 } },
    { id: "ruine_bastion", name: "Ruines de l'Ancien Bastion",   icon: "🪨", lvOffset: 2, bounds: { x0: 4,  y0: 4,  x1: 12, y1: 11 } },
    { id: "ruine_remise",  name: "Vieille Remise Effondrée",     icon: "🪵", lvOffset: 2, bounds: { x0: 15, y0: 21, x1: 23, y1: 29 } },
    { id: "parvis_manoir", name: "Parvis de la Vieille Demeure", icon: "🏚️", lvOffset: 3, bounds: { x0: 18, y0: 6,  x1: 30, y1: 17 } },
    { id: "vallon_coeur",  name: "Vallon Sauvage",               icon: "🌾", lvOffset: 2, bounds: { x0: 3,  y0: 3,  x1: 31, y1: 31 } }
  ];

  const ISLE_SUBZONES = [
    { id: "ponton_ilot", name: "Pont Suspendu Sud",   icon: "🌉", lvOffset: 2, bounds: { x0: 8, y0: 16, x1: 16, y1: 23 } },
    { id: "sanctuaire",  name: "Autel du Sanctuaire", icon: "👑", lvOffset: 3, bounds: { x0: 3, y0: 4,  x1: 20, y1: 16 } }
  ];

  const MANOR_SUBZONES = [
    { id: "manor_vestibule", name: "Vestibule d'Entrée", icon: "🚪", lvOffset: 2, bounds: { x0: 8,  y0: 16, x1: 15, y1: 21 } },
    { id: "manor_library",   name: "Aile Bibliothèque",  icon: "📚", lvOffset: 3, bounds: { x0: 2,  y0: 3,  x1: 7,  y1: 16 } },
    { id: "manor_cellar",    name: "Cellier & Réserve",  icon: "🪵", lvOffset: 3, bounds: { x0: 16, y0: 3,  x1: 21, y1: 16 } },
    { id: "manor_salon",     name: "Alcôves Anciennes",  icon: "🕯️", lvOffset: 3, bounds: { x0: 2,  y0: 16, x1: 21, y1: 20 } },
    { id: "manor_hall",      name: "Grand Hall Ancien",  icon: "🏚️", lvOffset: 3, bounds: { x0: 7,  y0: 3,  x1: 16, y1: 16 } }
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

  function paintRoadSafe(grid, points, width = 2, tile = T_PATH, maxY = 37, minY = 1) {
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

  function sealOuterBorder(grid, southWater = false) {
    const n = grid.length;
    for (let i = 0; i < n; i++) {
      grid[0][i] = T_WALL;
      grid[i][0] = T_WALL;
      grid[i][n - 1] = T_WALL;
      if (!southWater) grid[n - 1][i] = T_WALL;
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
     AREA 0 (OVERWORLD PRINCIPAL) : PRAIRIE DES DÉBUTS (44×44)
     -------------------------------------------------------------------------- */
  function buildPrairieOverworld(zone, rng) {
    const N = OVERWORLD_SIZE;
    const grid = createGrid(N, T_FLOOR);

    fillRect(grid, 0, 0, 10, 2, T_WALL);
    fillRect(grid, 0, 0, 1, 36, T_WALL);
    fillRect(grid, 42, 31, 43, 36, T_WALL);

    fillRect(grid, 2, 3, 10, 8, T_WALL);
    fillRect(grid, 2, 9, 6, 11, T_WALL);
    fillRect(grid, 2, 12, 4, 18, T_WALL);
    fillRect(grid, 2, 22, 4, 32, T_WALL);
    fillRect(grid, 8, 9, 10, 11, T_WALL);
    fillRect(grid, 10, 15, 12, 18, T_WALL);
    fillRect(grid, 10, 24, 12, 26, T_WALL);
    fillRect(grid, 2, 33, 9, 36, T_WALL);
    fillRect(grid, 10, 34, 11, 36, T_WALL);
    fillRect(grid, 34, 33, 41, 36, T_WALL);
    fillRect(grid, 32, 34, 33, 36, T_WALL);

    const rocky = AREA_ROCKY_RECTS.prairie_overworld;
    for (let i = 0; i < rocky.length; i++) {
      const b = rocky[i];
      fillRect(grid, b[0], b[1], b[2], b[3], T_WALL);
    }

    // Lisière forestière Sud (arrivée terrestre par sentier boisé, sans mer ni ponton)
    fillRect(grid, 0, 37, 15, 43, T_WALL);
    fillRect(grid, 28, 37, N - 1, 43, T_WALL);
    fillRect(grid, 16, 38, 17, 43, T_WALL);
    fillRect(grid, 26, 38, 27, 43, T_WALL);
    fillRect(grid, 18, 39, 19, 43, T_WALL);
    fillRect(grid, 24, 39, 25, 43, T_WALL);
    fillRect(grid, 20, 40, 20, 43, T_WALL);
    fillRect(grid, 23, 40, 23, 43, T_WALL);

    fillRect(grid, 5, 25, 7, 29, T_HAZARD);
    grid[25][5] = T_FLOOR;

    // Rivière large et régulière (3 cases de large, recouvrement >=2 cases aux méandres)
    for (let x = 7; x <= 39; x++) {
      let ry = 29;
      if (x <= 9) ry = 27;
      else if (x <= 14) ry = 28;
      else if (x <= 25) ry = 29;
      else ry = 28;
      grid[ry][x] = T_HAZARD;
      grid[ry + 1][x] = T_HAZARD;
      grid[ry + 2][x] = T_HAZARD;
    }
    fillRect(grid, 37, 27, 39, 30, T_HAZARD);
    grid[27][37] = T_FLOOR;
    fillRect(grid, 15, 18, 17, 19, T_HAZARD);

    paintRoadSafe(grid, [[21, 37], [21, 32]], 2, T_PATH, 37);
    paintRoadSafe(grid, [[21, 28], [21, 4]], 2, T_PATH, 37);

    paintRoadSafe(grid, [[21, 23], [14, 23], [9, 22], [8, 14], [11, 10], [18, 9], [21, 9]], 2, T_PATH, 37);
    paintRoadSafe(grid, [[10, 22], [10, 25], [16, 26], [21, 26]], 2, T_PATH, 37);

    paintRoadSafe(grid, [[23, 35], [30, 35], [30, 31]], 2, T_PATH, 37);
    paintRoadSafe(grid, [[30, 27], [30, 24], [34, 23], [35, 16], [35, 14]], 2, T_PATH, 37);
    paintRoadSafe(grid, [[23, 23], [29, 23], [38, 23]], 2, T_PATH, 37);
    paintRoadSafe(grid, [[34, 16], [32, 16], [32, 10], [25, 9], [22, 9]], 2, T_PATH, 37);
    fillRect(grid, 35, 14, 37, 15, T_PATH);

    fillRect(grid, 21, 37, 22, 43, T_PATH);
    fillRect(grid, 21, 29, 22, 31, T_BRIDGE);
    grid[28][21] = T_PATH; grid[28][22] = T_PATH;
    grid[32][21] = T_PATH; grid[32][22] = T_PATH;
    fillRect(grid, 30, 28, 31, 30, T_BRIDGE);
    grid[27][30] = T_PATH; grid[27][31] = T_PATH;
    grid[31][30] = T_PATH; grid[31][31] = T_PATH;

    scatterGrassPatches(grid, [
      [16, 33, 3.0, 2.0, 0.72],
      [26, 32, 2.8, 1.8, 0.70],
      [18, 25, 2.6, 1.8, 0.74],
      [26, 20, 3.0, 2.0, 0.76],
      [7,  19, 2.2, 2.0, 0.74],
      [7,  14, 2.0, 1.6, 0.68],
      [35, 19, 2.0, 1.6, 0.72],
      [19, 10, 2.2, 1.4, 0.65],
      [25, 10, 2.2, 1.4, 0.65]
    ], rng);

    const startX = 22;
    const startY = 36;
    const caveEntryX = CAVE_ENTRY.x;
    const caveEntryY = CAVE_ENTRY.y;

    // Trouée forestière Ouest propre vers Z2 (corridor dégagé + perspective ouverte en x=0)
    fillRect(grid, 2, 19, 6, 21, T_FLOOR);
    fillRect(grid, 0, 20, 9, 20, T_PATH);
    grid[19][0] = T_WALL; grid[19][1] = T_WALL;
    grid[21][0] = T_WALL; grid[21][1] = T_WALL;

    // Escalier propre taillé dans la falaise Nord (x=22, y=1..2), joues en x=21 et x=23
    grid[3][21] = T_PATH;
    grid[3][22] = T_PATH;
    grid[3][23] = T_PATH;
    grid[2][22] = T_PATH;    // Marches basses
    grid[1][22] = T_PASSAGE; // Marches hautes -> Z3 Plateau des Brises
    grid[0][22] = T_PATH;    // Crête ouverte vers le Nord

    grid[startY][startX] = T_CAMP;
    grid[caveEntryY][caveEntryX] = T_PASSAGE;
    grid[GROVE_ENTRY.y][GROVE_ENTRY.x] = T_PASSAGE;

    ensureReachable(grid, startX, startY, STAIR_NORTH_ENTRY.x, STAIR_NORTH_ENTRY.y);
    ensureReachable(grid, startX, startY, caveEntryX, caveEntryY);
    ensureReachable(grid, startX, startY, 8, 19);
    ensureReachable(grid, startX, startY, 36, 23);
    ensureReachable(grid, startX, startY, GROVE_ENTRY.x, GROVE_ENTRY.y);
    grid[startY][startX] = T_CAMP;
    grid[caveEntryY][caveEntryX] = T_PASSAGE;
    grid[GROVE_ENTRY.y][GROVE_ENTRY.x] = T_PASSAGE;
    grid[STAIR_NORTH_ENTRY.y][STAIR_NORTH_ENTRY.x] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [
      { x: 38, y: 23 }, { x: 6, y: 19 }, { x: 15, y: 34 }, { x: 28, y: 18 },
      { x: 18, y: 5 }, { x: 26, y: 5 }, { x: 9, y: 14 }, { x: 25, y: 25 }, { x: 18, y: 10 }
    ]);

    const passages = [
      {
        id: "passage_prairie_to_cave",
        x: caveEntryX,
        y: caveEntryY,
        targetSectorIndex: 1,
        direction: "next",
        kind: "galerie",
        label: "🕳️ Grotte des Sources",
        destX: 14,
        destY: 22,
        destDir: "up"
      },
      {
        id: "passage_prairie_to_grove",
        x: GROVE_ENTRY.x,
        y: GROVE_ENTRY.y,
        targetSectorIndex: 2,
        direction: "next",
        kind: "bosquet",
        label: "🌳 Clairière du Gardien",
        destX: 24,
        destY: 14,
        destDir: "left"
      },
      {
        id: "passage_prairie_to_plateau",
        x: STAIR_NORTH_ENTRY.x,
        y: STAIR_NORTH_ENTRY.y,
        targetSectorIndex: 3,
        direction: "next",
        kind: "escalier",
        label: "🪜 Plateau des Brises",
        destX: 22,
        destY: 40,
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
        sectorIndex: 0,
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_overworld",
        name: "Prairie des Débuts",
        role: "overworld",
        kind: "lisiere",
        icon: "🌿",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "prairie_overworld",
      themeHint: "prairie_overworld",
      subzones: OVERWORLD_SUBZONES,
      patrolCount: 8,
      chestCount: 4,
      levelShift: 0,
      sectorProgress: 0.35,
      allowForgeShard: false,
      minibossName: "Gardien du Passage",
      minibossSpot: { x: 36, y: 23 },
      guardianChestSpot: { x: 38, y: 23 },
      chestSpots: [
        { x: 6,  y: 19 },
        { x: 15, y: 34 },
        { x: 28, y: 18 },
        { x: 18, y: 5  },
        { x: 26, y: 5  }
      ],
      poiSpots: [
        { x: 9,  y: 14 },
        { x: 25, y: 25 },
        { x: 18, y: 10 }
      ],
      landmarks: {
        oreeSud: { x: 22, y: 40 },
        camp: { x: startX, y: startY },
        bosquet: { x: 8, y: 19 },
        groveGate: { x: GROVE_ENTRY.x, y: GROVE_ENTRY.y },
        passageRocheux: { x: 34, y: 20 },
        caveMouth: { x: caveEntryX, y: caveEntryY },
        northStairs: { x: STAIR_NORTH_ENTRY.x, y: STAIR_NORTH_ENTRY.y }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 1 (LIEU ANNEXE) : GROTTE DES SOURCES (28×28)
     -------------------------------------------------------------------------- */
  function buildPrairieCave(zone, rng) {
    const N = CAVE_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 11, 20, 17, 23, T_FLOOR);
    fillRect(grid, 13, 24, 15, 24, T_FLOOR);
    fillRect(grid, 10, 13, 18, 19, T_FLOOR);
    fillRect(grid, 3, 12, 7, 18, T_FLOOR);
    fillRect(grid, 8, 14, 9, 15, T_FLOOR);
    fillRect(grid, 9, 4, 18, 9, T_FLOOR);
    fillRect(grid, 13, 10, 15, 12, T_FLOOR);
    fillRect(grid, 21, 10, 25, 16, T_FLOOR);
    fillRect(grid, 19, 13, 20, 15, T_FLOOR);

    fillRect(grid, 10, 16, 18, 17, T_HAZARD);
    fillRect(grid, 13, 16, 15, 17, T_BRIDGE);
    fillRect(grid, 17, 4, 18, 5, T_HAZARD);
    fillRect(grid, 3, 17, 4, 18, T_HAZARD);

    scatterGrassPatches(grid, [
      [5,  14, 1.8, 1.4, 0.72],
      [11, 6,  2.0, 1.6, 0.70],
      [15, 7,  1.8, 1.4, 0.66],
      [23, 12, 1.6, 1.4, 0.60],
      [11, 18, 1.5, 1.0, 0.58]
    ], rng);

    const exitX = 14;
    const exitY = 24;
    const startX = 14;
    const startY = 22;

    for (let i = 0; i < CAVE_RAILS.length; i++) {
      const [rx, ry] = CAVE_RAILS[i];
      if (grid[ry] && grid[ry][rx] !== T_WALL && grid[ry][rx] !== T_HAZARD) {
        grid[ry][rx] = T_FLOOR;
      }
    }

    sealOuterBorder(grid, false);
    grid[exitY][exitX] = T_PASSAGE;
    grid[23][14] = T_FLOOR;
    grid[22][14] = T_FLOOR;

    ensureReachable(grid, startX, startY, exitX, exitY, T_FLOOR);
    ensureReachable(grid, startX, startY, 5, 14, T_FLOOR);
    ensureReachable(grid, startX, startY, 14, 7, T_FLOOR);
    ensureReachable(grid, startX, startY, 23, 13, T_FLOOR);
    grid[exitY][exitX] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [
      { x: 24, y: 13 }, { x: 5, y: 13 }, { x: 10, y: 5 }, { x: 17, y: 19 },
      { x: 14, y: 5 }, { x: 6, y: 16 }
    ]);

    const passages = [
      {
        id: "passage_cave_to_prairie",
        x: exitX,
        y: exitY,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "galerie",
        label: "🌿 Retour Prairie",
        destX: CAVE_ENTRY.x,
        destY: CAVE_ENTRY.y + 2,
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
        sectorIndex: 1,
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_cave",
        name: "Grotte des Sources",
        role: "annex",
        kind: "galerie",
        icon: "🕳️",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "prairie_cave",
      themeHint: "prairie_cave",
      subzones: CAVE_SUBZONES,
      patrolCount: 4,
      chestCount: 2,
      levelShift: 1,
      sectorProgress: 0.55,
      allowForgeShard: true,
      minibossName: "Gardien des Sources",
      minibossSpot: { x: 22, y: 13 },
      guardianChestSpot: { x: 24, y: 13 },
      chestSpots: [
        { x: 5,  y: 13 },
        { x: 10, y: 5  },
        { x: 17, y: 19 }
      ],
      poiSpots: [
        { x: 14, y: 5  },
        { x: 6,  y: 16 }
      ],
      landmarks: {
        exitGate: { x: exitX, y: exitY },
        springBridge: { x: 14, y: 16 },
        guardianChamber: { x: 23, y: 13 }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 2 (LIEU ANNEXE) : CLAIRIÈRE DU GARDIEN (28×28)
     -------------------------------------------------------------------------- */
  function buildPrairieGrove(zone, rng) {
    const N = GROVE_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 5, 7, 17, 20, T_FLOOR);
    fillRect(grid, 18, 12, 25, 16, T_FLOOR);
    fillRect(grid, 4, 11, 5, 17, T_FLOOR);

    fillRect(grid, 13, 8, 16, 10, T_HAZARD);

    paintRoadSafe(grid, [[25, 14], [18, 14], [12, 14], [8, 14]], 2, T_PATH, 25);

    scatterGrassPatches(grid, [
      [8,  10, 2.2, 1.6, 0.72],
      [10, 18, 2.4, 1.6, 0.74],
      [15, 16, 2.0, 1.8, 0.68],
      [20, 12, 1.5, 1.0, 0.55]
    ], rng);

    const startX = 24;
    const startY = 14;
    const exitX = 26;
    const exitY = 14;

    sealOuterBorder(grid, false);
    // Trouée forestière Est propre + perspective ouverte sur x=27
    fillRect(grid, 22, 13, 25, 15, T_FLOOR);
    fillRect(grid, 22, 14, 27, 14, T_PATH);
    grid[13][26] = T_WALL; grid[13][27] = T_WALL;
    grid[15][26] = T_WALL; grid[15][27] = T_WALL;
    grid[14][26] = T_PASSAGE;

    ensureReachable(grid, startX, startY, exitX, exitY, T_PATH);
    ensureReachable(grid, startX, startY, 8, 14, T_PATH);
    ensureReachable(grid, startX, startY, 6, 14, T_PATH);
    grid[exitY][exitX] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [
      { x: 6, y: 14 }, { x: 9, y: 9 }, { x: 14, y: 18 }, { x: 20, y: 16 },
      { x: 11, y: 11 }, { x: 16, y: 14 }
    ]);

    const passages = [
      {
        id: "passage_grove_to_prairie",
        x: exitX,
        y: exitY,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "bosquet",
        label: "🌿 Retour Prairie",
        destX: GROVE_ENTRY.x + 2,
        destY: GROVE_ENTRY.y,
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
        sectorIndex: 2,
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_grove",
        name: "Clairière du Gardien",
        role: "annex",
        kind: "bosquet",
        icon: "🌳",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "prairie_grove",
      themeHint: "prairie_grove",
      subzones: GROVE_SUBZONES,
      patrolCount: 4,
      chestCount: 2,
      levelShift: 1,
      sectorProgress: 0.65,
      allowForgeShard: true,
      minibossName: "Gardien du Bosquet",
      minibossSpot: { x: 8, y: 14 },
      guardianChestSpot: { x: 6, y: 14 },
      chestSpots: [
        { x: 9,  y: 9  },
        { x: 14, y: 18 },
        { x: 20, y: 16 }
      ],
      poiSpots: [
        { x: 11, y: 11 },
        { x: 16, y: 14 }
      ],
      landmarks: {
        exitGate: { x: exitX, y: exitY },
        guardianAltar: { x: 8, y: 14 }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 3 (GRANDE CARTE 44×44) : PLATEAU DES BRISES
     -------------------------------------------------------------------------- */
  function buildPrairiePlateau(zone, rng) {
    const N = PLATEAU_SIZE;
    const grid = createGrid(N, T_FLOOR);

    fillRect(grid, 0, 15, 2, 43, T_WALL);
    fillRect(grid, 41, 15, 43, 43, T_WALL);
    fillRect(grid, 0, 41, 11, 43, T_WALL);
    fillRect(grid, 33, 41, 43, 43, T_WALL);

    fillRect(grid, 3, 16, 7, 20, T_WALL);
    fillRect(grid, 3, 30, 8, 36, T_WALL);
    fillRect(grid, 35, 16, 40, 19, T_WALL);
    fillRect(grid, 35, 25, 40, 32, T_WALL);
    fillRect(grid, 34, 34, 40, 39, T_WALL);
    fillRect(grid, 11, 33, 14, 36, T_WALL);
    fillRect(grid, 29, 17, 32, 20, T_WALL);

    const rocky = AREA_ROCKY_RECTS.prairie_plateau;
    for (let i = 0; i < rocky.length; i++) {
      const b = rocky[i];
      fillRect(grid, b[0], b[1], b[2], b[3], T_WALL);
    }

    // Rivière encaissée du Ravin Nord (y=3..9 sur toute la largeur) + petit étang Ouest
    fillRect(grid, 0, 3, 43, 9, T_HAZARD);
    fillRect(grid, 8, 25, 10, 27, T_HAZARD);

    // Double escalier dans la petite falaise Nord (x=21..22, y=13..14) + palier haut y=10..12 centré face au pont suspendu
    fillRect(grid, 20, 15, 23, 15, T_PATH);
    fillRect(grid, 8, 10, 35, 12, T_FLOOR);
    fillRect(grid, 21, 10, 22, 14, T_PATH);

    // Pont suspendu 2 cases traversant le ravin vers Z5 (Sanctuaire du Boss) + trouée rive Nord
    fillRect(grid, 21, 0, 22, 1, T_PATH);
    fillRect(grid, 21, 2, 22, 9, T_BRIDGE);
    grid[2][21] = T_PASSAGE;
    grid[2][22] = T_PASSAGE;

    paintRoadSafe(grid, [[21, 41], [21, 34], [21, 23], [21, 15]], 2, T_PATH, 41, 15);
    paintRoadSafe(grid, [[22, 23], [14, 21], [10, 21]], 2, T_PATH, 40, 16);
    paintRoadSafe(grid, [[22, 23], [31, 22], [40, 22]], 2, T_PATH, 40, 16);
    paintRoadSafe(grid, [[22, 33], [16, 31], [12, 29]], 2, T_PATH, 40, 16);
    paintRoadSafe(grid, [[23, 35], [30, 35], [33, 30], [33, 23]], 2, T_PATH, 40, 16);

    scatterGrassPatches(grid, [
      [16, 37, 2.6, 1.8, 0.72],
      [27, 36, 2.6, 1.8, 0.70],
      [18, 19, 2.5, 1.8, 0.74],
      [26, 19, 2.4, 1.8, 0.72],
      [9,  20, 2.2, 1.8, 0.70],
      [34, 21, 2.2, 1.6, 0.72],
      [19, 29, 2.4, 1.6, 0.68],
      [26, 26, 2.2, 1.6, 0.70]
    ], rng);

    // Escalier descendant Sud retour Z0
    fillRect(grid, 21, 39, 23, 41, T_PATH);
    grid[42][21] = T_WALL; grid[42][23] = T_WALL;
    grid[43][21] = T_WALL; grid[43][23] = T_WALL;
    grid[42][22] = T_PASSAGE;
    grid[43][22] = T_PATH;

    // Trouée Est propre vers Z4 Vallon Sauvage
    fillRect(grid, 38, 21, 41, 23, T_FLOOR);
    fillRect(grid, 36, 22, 43, 22, T_PATH);
    grid[21][42] = T_WALL; grid[21][43] = T_WALL;
    grid[23][42] = T_WALL; grid[23][43] = T_WALL;
    grid[22][42] = T_PASSAGE;
    grid[22][43] = T_PATH;

    const startX = 22;
    const startY = 40;

    ensureReachable(grid, startX, startY, PLATEAU_SOUTH_EXIT.x, PLATEAU_SOUTH_EXIT.y, T_PATH);
    ensureReachable(grid, startX, startY, PLATEAU_WILDS_ENTRY.x, PLATEAU_WILDS_ENTRY.y, T_PATH);
    ensureReachable(grid, startX, startY, PLATEAU_PIER_ENTRY.x, PLATEAU_PIER_ENTRY.y, T_BRIDGE);
    ensureReachable(grid, startX, startY, 10, 22, T_PATH);
    grid[PLATEAU_SOUTH_EXIT.y][PLATEAU_SOUTH_EXIT.x] = T_PASSAGE;
    grid[PLATEAU_WILDS_ENTRY.y][PLATEAU_WILDS_ENTRY.x] = T_PASSAGE;
    grid[PLATEAU_PIER_ENTRY.y][PLATEAU_PIER_ENTRY.x - 1] = T_PASSAGE;
    grid[PLATEAU_PIER_ENTRY.y][PLATEAU_PIER_ENTRY.x] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [
      { x: 8, y: 22 }, { x: 14, y: 17 }, { x: 32, y: 36 }, { x: 15, y: 38 },
      { x: 34, y: 20 }, { x: 26, y: 11 }, { x: 26, y: 24 }, { x: 16, y: 31 }, { x: 18, y: 11 }
    ]);

    const passages = [
      {
        id: "passage_plateau_to_prairie",
        x: PLATEAU_SOUTH_EXIT.x,
        y: PLATEAU_SOUTH_EXIT.y,
        targetSectorIndex: 0,
        direction: "prev",
        kind: "escalier_sud",
        label: "🌿 Retour Prairie",
        destX: 22,
        destY: 3,
        destDir: "down"
      },
      {
        id: "passage_plateau_to_wilds",
        x: PLATEAU_WILDS_ENTRY.x,
        y: PLATEAU_WILDS_ENTRY.y,
        targetSectorIndex: 4,
        direction: "next",
        kind: "vallon",
        label: "🏚️ Vallon Sauvage",
        destX: 3,
        destY: 17,
        destDir: "right"
      },
      {
        id: "passage_plateau_to_isle_l",
        x: PLATEAU_PIER_ENTRY.x - 1,
        y: PLATEAU_PIER_ENTRY.y,
        targetSectorIndex: 5,
        direction: "next",
        kind: "ponton_nord",
        label: "🌉 Traverser vers le Sanctuaire",
        destX: 11,
        destY: 20,
        destDir: "up"
      },
      {
        id: "passage_plateau_to_isle",
        x: PLATEAU_PIER_ENTRY.x,
        y: PLATEAU_PIER_ENTRY.y,
        targetSectorIndex: 5,
        direction: "next",
        kind: "ponton_nord",
        label: "🌉 Traverser vers le Sanctuaire",
        destX: 12,
        destY: 20,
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
        sectorIndex: 3,
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_plateau",
        name: "Plateau des Brises",
        role: "overworld",
        kind: "plateau",
        icon: "⛰️",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "prairie_plateau",
      themeHint: "prairie_plateau",
      subzones: PLATEAU_SUBZONES,
      patrolCount: 7,
      chestCount: 4,
      levelShift: 1,
      sectorProgress: 0.72,
      allowForgeShard: true,
      minibossName: "Gardien du Plateau",
      minibossSpot: { x: 10, y: 22 },
      guardianChestSpot: { x: 8, y: 22 },
      chestSpots: [
        { x: 14, y: 17 },
        { x: 32, y: 36 },
        { x: 15, y: 38 },
        { x: 34, y: 20 },
        { x: 26, y: 11 }
      ],
      poiSpots: [
        { x: 26, y: 24 },
        { x: 16, y: 31 },
        { x: 18, y: 11 }
      ],
      landmarks: {
        southStairs: { x: PLATEAU_SOUTH_EXIT.x, y: PLATEAU_SOUTH_EXIT.y },
        northCliffStairs: { x: 22, y: 13 },
        northPier: { x: PLATEAU_PIER_ENTRY.x, y: PLATEAU_PIER_ENTRY.y },
        wildsGate: { x: PLATEAU_WILDS_ENTRY.x, y: PLATEAU_WILDS_ENTRY.y }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 4 (VALLON DES RUINES & VIEILLE DEMEURE 34×34) : VALLON SAUVAGE
     -------------------------------------------------------------------------- */
  function buildPrairieWilds(zone, rng) {
    const N = WILDS_SIZE;
    const grid = createGrid(N, T_FLOOR);

    sealOuterBorder(grid, false);
    // Lisières boisées périphériques
    fillRect(grid, 0, 0, 15, 2, T_WALL);
    fillRect(grid, 0, 0, 2, 14, T_WALL);
    fillRect(grid, 0, 20, 2, 33, T_WALL);
    fillRect(grid, 31, 8, 33, 33, T_WALL);
    fillRect(grid, 0, 31, 33, 33, T_WALL);

    // Falaise Nord-Est & Contrefort Est
    const rocky = AREA_ROCKY_RECTS.prairie_wilds;
    for (let i = 0; i < rocky.length; i++) {
      const b = rocky[i];
      fillRect(grid, b[0], b[1], b[2], b[3], T_WALL);
    }

    // Ruisseau central-Ouest (3 cases de large) + pont bois vers le Manoir + petit étang Sud-Ouest
    fillRect(grid, 13, 5, 15, 15, T_HAZARD);
    fillRect(grid, 13, 12, 15, 13, T_BRIDGE);
    fillRect(grid, 6, 25, 9, 27, T_HAZARD);
    grid[25][6] = T_FLOOR; grid[27][9] = T_FLOOR;

    // Petits bosquets d'ambiance hors zones bâties
    fillRect(grid, 3, 27, 4, 29, T_WALL);
    fillRect(grid, 27, 25, 29, 28, T_WALL);

    // ------------------------------------------------------------------------
    // CONSTRUCTION 1 : RUINES DE L'ANCIEN BASTION (Nord-Ouest, x=5..11, y=5..10)
    // ------------------------------------------------------------------------
    const ruin1 = {
      id: "ruin_bastion",
      x0: 5, y0: 5, x1: 11, y1: 10,
      archX0: 7, archX1: 9, archY: 5
    };
    fillRect(grid, ruin1.x0, ruin1.y0, ruin1.x1, ruin1.y1, T_WALL);
    fillRect(grid, ruin1.x0 + 1, ruin1.y0 + 1, ruin1.x1 - 1, ruin1.y1 - 1, T_FLOOR);
    grid[10][7] = T_FLOOR; grid[10][8] = T_FLOOR; // Brèche Sud
    grid[7][11] = T_FLOOR; grid[8][11] = T_FLOOR; // Brèche Est

    // ------------------------------------------------------------------------
    // CONSTRUCTION 2 : VIEILLE REMISE EFFONDRÉE (Sud-Est, x=16..22, y=23..28)
    // ------------------------------------------------------------------------
    const ruin2 = {
      id: "ruin_shed",
      x0: 16, y0: 23, x1: 22, y1: 28,
      roofRemnantX0: 20, roofRemnantX1: 22, roofRemnantY: 23
    };
    fillRect(grid, ruin2.x0, ruin2.y0, ruin2.x1, ruin2.y1, T_WALL);
    fillRect(grid, ruin2.x0 + 1, ruin2.y0 + 1, ruin2.x1 - 1, ruin2.y1 - 1, T_FLOOR);
    grid[23][18] = T_FLOOR; grid[23][19] = T_FLOOR; // Brèche Nord
    grid[25][16] = T_FLOOR; grid[26][16] = T_FLOOR; // Brèche Ouest

    // ------------------------------------------------------------------------
    // CONSTRUCTION 3 : VIEILLE DEMEURE VISITABLE (Est/Nord-Est, x=19..28, y=8..13)
    // Grand bâtiment ancien 10×6 + pignon surplombant y=7 + perron dallé y=14..15
    // ------------------------------------------------------------------------
    const manor = {
      id: "old_manor",
      x0: 19, y0: 8, x1: 28, y1: 13,
      doorX0: WILDS_MANOR_DOOR.x,
      doorX1: WILDS_MANOR_DOOR.x + 1,
      doorY: WILDS_MANOR_DOOR.y,
      porch: { x0: 22, y0: 14, x1: 25, y1: 15 }
    };
    fillRect(grid, manor.x0, manor.y0, manor.x1, manor.y1, T_WALL);
    fillRect(grid, 18, 5, 29, 7, T_FLOOR);
    fillRect(grid, 29, 8, 30, 15, T_FLOOR);
    fillRect(grid, 18, 14, 29, 17, T_FLOOR);
    grid[manor.doorY][manor.doorX0] = T_PASSAGE;
    grid[manor.doorY][manor.doorX1] = T_PASSAGE;

    // Chemins de terre reliant l'entrée Ouest, Ruine 1, le pont, le Manoir et Ruine 2
    paintRoadSafe(grid, [[2, 17], [8, 17], [10, 13], [12, 12]], 2, T_PATH, 29, 5);
    paintRoadSafe(grid, [[8, 16], [8, 11]], 2, T_PATH, 29, 5);
    paintRoadSafe(grid, [[16, 13], [19, 16], [23, 16], [24, 15]], 2, T_PATH, 29, 5);
    paintRoadSafe(grid, [[10, 17], [15, 19], [18, 22]], 2, T_PATH, 29, 5);
    fillRect(grid, manor.porch.x0, manor.porch.y0, manor.porch.x1, manor.porch.y1, T_PATH);

    // Hautes herbes naturelles dans les zones ouvertes
    scatterGrassPatches(grid, [
      [6,  14, 2.2, 1.8, 0.78],
      [7,  21, 2.8, 2.2, 0.80],
      [12, 24, 2.4, 2.2, 0.78],
      [27, 19, 2.6, 2.2, 0.80],
      [25, 25, 2.2, 2.0, 0.76],
      [17, 7,  1.6, 1.4, 0.72],
      [23, 5,  2.2, 1.2, 0.68]
    ], rng);

    // Nettoyer toute herbe haute à l'intérieur des ruines & du parvis du manoir
    for (let y = ruin1.y0; y <= ruin1.y1; y++) {
      for (let x = ruin1.x0; x <= ruin1.x1; x++) {
        if (grid[y][x] === T_GRASS) grid[y][x] = T_FLOOR;
      }
    }
    for (let y = ruin2.y0; y <= ruin2.y1; y++) {
      for (let x = ruin2.x0; x <= ruin2.x1; x++) {
        if (grid[y][x] === T_GRASS) grid[y][x] = T_FLOOR;
      }
    }
    for (let y = manor.porch.y0; y <= manor.porch.y1 + 1; y++) {
      for (let x = manor.x0; x <= manor.x1; x++) {
        if (grid[y][x] === T_GRASS) grid[y][x] = T_FLOOR;
      }
    }

    // Trouée Ouest propre vers Z3 Plateau des Brises (lisière continue sans encoche)
    fillRect(grid, 0, 15, 1, 16, T_WALL);
    fillRect(grid, 0, 18, 1, 19, T_WALL);
    fillRect(grid, 2, 16, 5, 18, T_FLOOR);
    fillRect(grid, 0, 17, 6, 17, T_PATH);
    grid[17][1] = T_PASSAGE;

    const startX = 3;
    const startY = 17;

    ensureReachable(grid, startX, startY, WILDS_EXIT.x, WILDS_EXIT.y, T_PATH);
    ensureReachable(grid, startX, startY, 8, 7, T_FLOOR);
    ensureReachable(grid, startX, startY, 20, 26, T_FLOOR);
    ensureReachable(grid, startX, startY, manor.doorX0, manor.doorY + 1, T_PATH);
    ensureReachable(grid, startX, startY, 26, 6, T_FLOOR);
    grid[WILDS_EXIT.y][WILDS_EXIT.x] = T_PASSAGE;
    grid[manor.doorY][manor.doorX0] = T_PASSAGE;
    grid[manor.doorY][manor.doorX1] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [
      { x: 8, y: 7 }, { x: 20, y: 26 }, { x: 28, y: 20 }, { x: 26, y: 6 },
      { x: 18, y: 26 }, { x: 16, y: 15 }
    ]);

    const passages = [
      {
        id: "passage_wilds_to_plateau",
        x: WILDS_EXIT.x,
        y: WILDS_EXIT.y,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "vallon",
        label: "⛰️ Retour Plateau",
        destX: PLATEAU_WILDS_ENTRY.x - 2,
        destY: PLATEAU_WILDS_ENTRY.y,
        destDir: "left"
      },
      {
        id: "passage_wilds_to_manor_l",
        x: manor.doorX0,
        y: manor.doorY,
        targetSectorIndex: 6,
        direction: "next",
        kind: "manor_door",
        label: "🏚️ Entrer dans la Vieille Demeure",
        destX: MANOR_EXIT.x,
        destY: MANOR_EXIT.y - 2,
        destDir: "up"
      },
      {
        id: "passage_wilds_to_manor_r",
        x: manor.doorX1,
        y: manor.doorY,
        targetSectorIndex: 6,
        direction: "next",
        kind: "manor_door",
        label: "🏚️ Entrer dans la Vieille Demeure",
        destX: MANOR_EXIT.x + 1,
        destY: MANOR_EXIT.y - 2,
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
      hasMiniboss: false,
      passages,
      sectorMeta: {
        sectorIndex: 4,
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_wilds",
        name: "Vallon Sauvage",
        role: "annex",
        kind: "vallon",
        icon: "🏚️",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "prairie_wilds",
      themeHint: "prairie_wilds",
      subzones: WILDS_SUBZONES,
      patrolCount: 7,
      chestCount: 3,
      levelShift: 2,
      sectorProgress: 0.80,
      allowForgeShard: false,
      chestSpots: [
        { x: 8,  y: 7  },
        { x: 20, y: 26 },
        { x: 28, y: 20 },
        { x: 26, y: 6  }
      ],
      poiSpots: [
        { x: 18, y: 26 },
        { x: 16, y: 15 }
      ],
      landmarks: {
        exitGate: { x: WILDS_EXIT.x, y: WILDS_EXIT.y },
        ruins: [ruin1, ruin2],
        manor
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 5 (CLAIRIÈRE FORESTIÈRE DU BOSS 24×24) : SANCTUAIRE DE LA FORÊT
     -------------------------------------------------------------------------- */
  function buildPrairieIsle(zone, rng) {
    const N = ISLE_SIZE;
    // Forêt dense par défaut autour du sanctuaire (clairière sacrée)
    const grid = createGrid(N, T_WALL);

    // Clairière forestière organique au centre-Nord (légèrement plus généreuse pour les ruines & la fontaine)
    fillRect(grid, 4, 5, 19, 16, T_FLOOR);
    fillRect(grid, 7, 4, 16, 5, T_FLOOR);
    // Découpes boisées naturelles sur les lisières Est/Ouest/Nord
    grid[5][4] = T_WALL;  grid[5][19] = T_WALL;
    grid[6][4] = T_WALL;  grid[6][19] = T_WALL;
    grid[15][4] = T_WALL; grid[15][19] = T_WALL;
    grid[16][4] = T_WALL; grid[16][5] = T_WALL;
    grid[16][18] = T_WALL; grid[16][19] = T_WALL;

    // Rivière encaissée uniquement au Sud (y=19..23 sur toute la largeur, raccord avec Z3)
    fillRect(grid, 0, 19, N - 1, N - 1, T_HAZARD);

    // Falaises Sud bord-à-bord surplombant la rivière (y=17..18, coupées au centre pour le pont)
    const rocky = AREA_ROCKY_RECTS.prairie_isle;
    for (let i = 0; i < rocky.length; i++) {
      const b = rocky[i];
      fillRect(grid, b[0], b[1], b[2], b[3], T_WALL);
    }

    // Pont suspendu Sud 2 cases enjambant la rivière vers Z3 (prolongé visuellement jusqu'à y=23)
    fillRect(grid, 11, 17, 12, 23, T_BRIDGE);
    grid[22][11] = T_PASSAGE;
    grid[22][12] = T_PASSAGE;

    // Allée dallée centrale depuis le portique jusqu'à l'esplanade du Boss
    fillRect(grid, 11, 11, 12, 16, T_PATH);
    fillRect(grid, 10, 7, 14, 11, T_PATH);

    // ------------------------------------------------------------------------
    // ARCHITECTURE DU SANCTUAIRE (v46) : PORTIQUE, VIEILLE FONTAINE & RUINES
    // ------------------------------------------------------------------------
    // 1. Grand Portique d'Entrée au débouché du pont suspendu (y=15, passage libre x=11..12)
    //    + 2 braseros anciens encadrant le seuil (x=10,16 et x=13,16)
    const portico = {
      leftPillar:  { x: 10, y: 15 },
      rightPillar: { x: 13, y: 15 },
      archY: 15, archX0: 10, archX1: 13,
      braziers: [{ x: 10, y: 16 }, { x: 13, y: 16 }]
    };
    grid[15][10] = T_WALL;
    grid[15][13] = T_WALL;
    grid[16][10] = T_WALL;
    grid[16][13] = T_WALL;

    // 2. Vieille Fontaine Ancienne sur terrasse dallée Ouest (socle solide x=6..7, y=12)
    const fountain = {
      x0: 6, x1: 7, y: 12,
      plaza: { x0: 5, y0: 10, x1: 8, y1: 13 }
    };
    grid[12][6] = T_WALL;
    grid[12][7] = T_WALL;

    // 3. Ruine Est (pan de mur ancien en L + colonne brisée + dalles usées)
    const eastRuin = {
      x0: 16, y0: 11, x1: 18, y1: 13,
      walls: [
        { x: 17, y: 11 }, { x: 18, y: 11 },
        { x: 18, y: 12 }, { x: 18, y: 13 }
      ],
      brokenPillar: { x: 16, y: 13 }
    };
    for (let i = 0; i < eastRuin.walls.length; i++) {
      grid[eastRuin.walls[i].y][eastRuin.walls[i].x] = T_WALL;
    }
    grid[eastRuin.brokenPillar.y][eastRuin.brokenPillar.x] = T_WALL;

    // 4. Abside ruinée & arche moussue derrière l'Autel du Boss (y=5, x=10..14)
    const backApse = {
      y: 5, x0: 10, x1: 14,
      archX0: 11, archX1: 13
    };
    for (let x = backApse.x0; x <= backApse.x1; x++) {
      grid[backApse.y][x] = T_WALL;
    }

    // 5. Quatre colonnes sacrées encadrant l'esplanade dallée du Boss
    const pillars = [
      { x: 9,  y: 7,  broken: false },
      { x: 15, y: 7,  broken: false },
      { x: 9,  y: 11, broken: true  },
      { x: 15, y: 11, broken: true  }
    ];
    for (let i = 0; i < pillars.length; i++) {
      grid[pillars[i].y][pillars[i].x] = T_WALL;
    }

    const sanctuaryPlaza = { x0: 9, y0: 6, x1: 15, y1: 12 };
    const sanctuaryAvenue = { x0: 10, y0: 13, x1: 13, y1: 16 };

    // Hautes herbes uniquement sur les bordures naturelles hors dallages & ruines
    scatterGrassPatches(grid, [
      [8,  15, 1.3, 1.0, 0.65],
      [15, 14, 1.2, 1.0, 0.60],
      [6,  8,  1.4, 1.2, 0.65],
      [17, 8,  1.4, 1.2, 0.65]
    ], rng);

    // Nettoyer toute herbe haute sur les terrasses dallées, la fontaine, le portique et l'esplanade
    const cleanZones = [sanctuaryPlaza, sanctuaryAvenue, fountain.plaza, { x0: eastRuin.x0, y0: eastRuin.y0, x1: eastRuin.x1, y1: eastRuin.y1 }];
    for (let zIdx = 0; zIdx < cleanZones.length; zIdx++) {
      const cz = cleanZones[zIdx];
      for (let y = cz.y0; y <= cz.y1; y++) {
        for (let x = cz.x0; x <= cz.x1; x++) {
          if (grid[y] && grid[y][x] === T_GRASS) grid[y][x] = T_FLOOR;
        }
      }
    }

    const startX = 12;
    const startY = 20;
    const bossX = 12;
    const bossY = 9;

    grid[bossY][bossX] = T_ALTAR;
    grid[ISLE_PIER_EXIT.y][ISLE_PIER_EXIT.x - 1] = T_PASSAGE;
    grid[ISLE_PIER_EXIT.y][ISLE_PIER_EXIT.x] = T_PASSAGE;

    ensureReachable(grid, startX, startY, bossX, bossY, T_PATH);
    ensureReachable(grid, startX, startY, ISLE_PIER_EXIT.x, ISLE_PIER_EXIT.y, T_BRIDGE);
    ensureReachable(grid, startX, startY, 7, 7, T_FLOOR);
    ensureReachable(grid, startX, startY, 16, 7, T_FLOOR);
    ensureReachable(grid, startX, startY, 6, 15, T_FLOOR);
    ensureReachable(grid, startX, startY, 17, 12, T_FLOOR);
    grid[bossY][bossX] = T_ALTAR;
    grid[ISLE_PIER_EXIT.y][ISLE_PIER_EXIT.x - 1] = T_PASSAGE;
    grid[ISLE_PIER_EXIT.y][ISLE_PIER_EXIT.x] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);
    clearGrassAtSpots(grid, [
      { x: 7, y: 7 }, { x: 16, y: 7 }, { x: 6, y: 15 }, { x: 15, y: 15 }, { x: 17, y: 12 }
    ]);

    const passages = [
      {
        id: "passage_isle_to_plateau_l",
        x: ISLE_PIER_EXIT.x - 1,
        y: ISLE_PIER_EXIT.y,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "ponton_sud",
        label: "⛰️ Retour Plateau",
        destX: 21,
        destY: 4,
        destDir: "down"
      },
      {
        id: "passage_isle_to_plateau",
        x: ISLE_PIER_EXIT.x,
        y: ISLE_PIER_EXIT.y,
        targetSectorIndex: 3,
        direction: "prev",
        kind: "ponton_sud",
        label: "⛰️ Retour Plateau",
        destX: 22,
        destY: 4,
        destDir: "down"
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
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_isle",
        name: "Sanctuaire de la Forêt",
        role: "boss",
        kind: "sanctuaire",
        icon: "🌲",
        hasBoss: true,
        isConnectedBiome: true,
        isAnnex: false
      },
      isConnectedBiome: true,
      isAnnex: false,
      areaId: "prairie_isle",
      themeHint: "prairie_isle",
      subzones: ISLE_SUBZONES,
      patrolCount: 3,
      chestCount: 2,
      levelShift: 2,
      sectorProgress: 1.0,
      allowForgeShard: true,
      chestSpots: [
        { x: 7,  y: 7  },
        { x: 16, y: 7  },
        { x: 6,  y: 15 }
      ],
      poiSpots: [
        { x: 17, y: 12 }
      ],
      landmarks: {
        southPier: { x: ISLE_PIER_EXIT.x, y: ISLE_PIER_EXIT.y },
        bossAltar: { x: bossX, y: bossY },
        sanctuary: {
          portico,
          fountain,
          eastRuin,
          backApse,
          pillars,
          plaza: sanctuaryPlaza,
          avenue: sanctuaryAvenue
        }
      }
    };
  }

  /* --------------------------------------------------------------------------
     AREA 6 (INTÉRIEUR ANCIEN 24×24) : VIEILLE DEMEURE DU VALLON
     -------------------------------------------------------------------------- */
  function buildPrairieManor(zone, rng) {
    const N = MANOR_SIZE;
    const grid = createGrid(N, T_WALL);

    // Grand Hall Central (x=8..15, y=4..15) — espace dégagé, lumineux et lisible
    fillRect(grid, 8, 4, 15, 15, T_FLOOR);

    // Aile Bibliothèque Ouest (x=3..6, y=4..15) + large arche vers le Hall
    fillRect(grid, 3, 4, 6, 15, T_FLOOR);
    fillRect(grid, 7, 9, 7, 11, T_FLOOR);
    grid[10][4] = T_WALL; grid[10][5] = T_WALL; // Grande table d'étude 2 cases

    // Cellier / Réserve Est (x=17..20, y=4..15) + large arche vers le Hall
    fillRect(grid, 17, 4, 20, 15, T_FLOOR);
    fillRect(grid, 16, 9, 16, 11, T_FLOOR);
    grid[10][19] = T_WALL; // Empilement de tonneaux/caisses
    grid[11][19] = T_WALL;

    // Vestibule d'Entrée Sud (x=9..14, y=16..20) + 2 alcôves latérales
    fillRect(grid, 9, 16, 14, 20, T_FLOOR);
    fillRect(grid, 3, 17, 8, 19, T_FLOOR);
    fillRect(grid, 15, 17, 20, 19, T_FLOOR);
    fillRect(grid, 11, 16, 12, 19, T_PATH);

    // Double porte de sortie Sud vers le perron de Z4
    grid[MANOR_EXIT.y][MANOR_EXIT.x] = T_PASSAGE;
    grid[MANOR_EXIT.y][MANOR_EXIT.x + 1] = T_PASSAGE;

    const startX = MANOR_EXIT.x;
    const startY = MANOR_EXIT.y - 2;

    ensureReachable(grid, startX, startY, MANOR_EXIT.x, MANOR_EXIT.y, T_PATH);
    ensureReachable(grid, startX, startY, 4, 5, T_FLOOR);
    ensureReachable(grid, startX, startY, 19, 5, T_FLOOR);
    ensureReachable(grid, startX, startY, 4, 18, T_FLOOR);
    ensureReachable(grid, startX, startY, 19, 18, T_FLOOR);
    grid[MANOR_EXIT.y][MANOR_EXIT.x] = T_PASSAGE;
    grid[MANOR_EXIT.y][MANOR_EXIT.x + 1] = T_PASSAGE;
    pruneIsolatedWalkablePockets(grid, startX, startY);

    const passages = [
      {
        id: "passage_manor_to_wilds_l",
        x: MANOR_EXIT.x,
        y: MANOR_EXIT.y,
        targetSectorIndex: 4,
        direction: "prev",
        kind: "manor_exit",
        label: "🌾 Sortir dans le Vallon",
        destX: WILDS_MANOR_DOOR.x,
        destY: WILDS_MANOR_DOOR.y + 2,
        destDir: "down"
      },
      {
        id: "passage_manor_to_wilds_r",
        x: MANOR_EXIT.x + 1,
        y: MANOR_EXIT.y,
        targetSectorIndex: 4,
        direction: "prev",
        kind: "manor_exit",
        label: "🌾 Sortir dans le Vallon",
        destX: WILDS_MANOR_DOOR.x + 1,
        destY: WILDS_MANOR_DOOR.y + 2,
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
        sectorCount: PRAIRIE_AREAS.length,
        id: "prairie_manor",
        name: "Vieille Demeure",
        role: "annex",
        kind: "manor",
        icon: "🏚️",
        hasBoss: false,
        isConnectedBiome: true,
        isAnnex: true
      },
      isConnectedBiome: true,
      isAnnex: true,
      areaId: "prairie_manor",
      themeHint: "prairie_manor",
      subzones: MANOR_SUBZONES,
      patrolCount: 4,
      chestCount: 3,
      levelShift: 3,
      sectorProgress: 0.85,
      allowForgeShard: false,
      chestSpots: [
        { x: 4,  y: 5  },
        { x: 19, y: 5  },
        { x: 4,  y: 18 },
        { x: 12, y: 5  }
      ],
      poiSpots: [
        { x: 5,  y: 14 },
        { x: 19, y: 18 }
      ],
      landmarks: {
        exitDoor: { x0: MANOR_EXIT.x, x1: MANOR_EXIT.x + 1, y: MANOR_EXIT.y },
        fireplace: { x0: 11, x1: 12, y: 3 },
        pillars: [],
        studyTable: { x0: 4, x1: 5, y: 10 },
        cellarCrates: [{ x: 19, y: 10 }, { x: 19, y: 11 }]
      }
    };
  }

  function findSubzoneAt(areaIndex, x, y) {
    const idx = areaIndex | 0;
    const map = [
      OVERWORLD_SUBZONES,
      CAVE_SUBZONES,
      GROVE_SUBZONES,
      PLATEAU_SUBZONES,
      WILDS_SUBZONES,
      ISLE_SUBZONES,
      MANOR_SUBZONES
    ];
    const list = map[idx] || OVERWORLD_SUBZONES;
    for (const sz of list) {
      const b = sz.bounds;
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return sz;
    }
    return list[list.length - 1] || null;
  }

  function buildArea(areaIndex, zone, rng) {
    const idx = areaIndex | 0;
    if (idx === 1) return buildPrairieCave(zone, rng);
    if (idx === 2) return buildPrairieGrove(zone, rng);
    if (idx === 3) return buildPrairiePlateau(zone, rng);
    if (idx === 4) return buildPrairieWilds(zone, rng);
    if (idx === 5) return buildPrairieIsle(zone, rng);
    if (idx === 6) return buildPrairieManor(zone, rng);
    return buildPrairieOverworld(zone, rng);
  }

  window._WE.CONNECTED_BIOMES.prairie = {
    zoneId: "prairie",
    areas: PRAIRIE_AREAS,
    buildArea,
    findSubzoneAt,
    isRockyWall,
    isAreaRockyWall,
    isCaveMouthTile,
    AREA_ROCKY_RECTS,
    AREA_CLIFF_STAIRS,
    CAVE_ENTRY,
    GROVE_ENTRY,
    STAIR_NORTH_ENTRY,
    PLATEAU_SOUTH_EXIT,
    PLATEAU_WILDS_ENTRY,
    PLATEAU_PIER_ENTRY,
    WILDS_EXIT,
    WILDS_MANOR_DOOR,
    MANOR_EXIT,
    ISLE_PIER_EXIT,
    CAVE_RAILS,
    CAVE_MINECART
  };
})();
