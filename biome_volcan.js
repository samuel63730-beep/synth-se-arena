/* BIOME 5 — VOLCAN CENDRÉ (9 ZONES Z0..Z8 CONNECTÉES — v73 Étape A 3/3 Complète)
   Z0 Pied des Cendres (44×44) | Z1 Avant-Poste Basaltique (36×36) | Z2 Boyau Magmatique (28×28)
   Z3 Champs de Scories (44×44) | Z4 Gorges d'Obsidienne (34×34) | Z5 Caldeira Bouillonnante (38×38)
   Z6 Remparts de Basalte (36×36) | Z7 Cœur du Cratère (28×28, Boss magma_brute) | Z8 Forge des Cendres (22×22) */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const Z0_SIZE = 44;
  const Z1_SIZE = 36;
  const Z2_SIZE = 28;
  const Z3_SIZE = 44;
  const Z4_SIZE = 34;
  const Z5_SIZE = 38;
  const Z6_SIZE = 36;
  const Z7_SIZE = 28;
  const Z8_SIZE = 22;

  const Z0_NORTH_TO_Z1 = { x: 20, y: 1 };
  const Z0_SOUTH_TO_Z2 = { x: 14, y: 35 };
  const Z0_EAST_TO_Z3  = { x: 42, y: 24 };

  const Z1_SOUTH_TO_Z0 = { x: 17, y: 34 };
  const Z1_EAST_TO_Z3  = { x: 34, y: 20 };
  const Z1_NORTH_TO_Z4 = { x: 15, y: 1 };
  const Z1_FORGE_DOOR  = { x: 24, y: 10 };

  const Z2_SOUTH_TO_Z0 = { x: 14, y: 25 };

  const Z3_WS_TO_Z0    = { x: 1,  y: 28 };
  const Z3_WN_TO_Z1    = { x: 1,  y: 10 };
  const Z3_NORTH_TO_Z4 = { x: 22, y: 1 };
  const Z3_EAST_TO_Z5  = { x: 42, y: 22 };

  const Z4_SW_TO_Z1    = { x: 7,  y: 32 };
  const Z4_SOUTH_TO_Z3 = { x: 22, y: 32 };
  const Z4_EAST_TO_Z5  = { x: 32, y: 20 };

  const Z5_WS_TO_Z3    = { x: 1,  y: 26 };
  const Z5_WN_TO_Z4    = { x: 1,  y: 10 };
  const Z5_EAST_TO_Z6  = { x: 36, y: 18 };

  const Z6_WEST_TO_Z5  = { x: 1,  y: 18 };
  const Z6_EAST_TO_Z7  = { x: 34, y: 18 };

  const Z7_WEST_TO_Z6  = { x: 1,  y: 13 };

  const Z8_EXIT        = { x: 10, y: 19 };

  const AREA_ROCKY_RECTS = {
    volcan_pied: [
      [11, 31, 17, 35],
      [34, 3,  40, 7]
    ],
    volcan_gorges: [
      [0,  3,  6,  11],
      [27, 3,  33, 11]
    ],
    volcan_remparts: [
      [3,  3,  9,  7],
      [26, 28, 32, 32]
    ]
  };

  function isAreaRockyWall(themeHint, r, c) {
    const rects = AREA_ROCKY_RECTS[themeHint || "volcan_pied"];
    if (!rects) return false;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3]) return true;
    }
    return false;
  }

  function isLavaTubeEntranceTile(r, c) {
    return r >= 34 && r <= 35 && c >= 13 && c <= 16;
  }

  const VOLCAN_AREAS = [
    {
      id: "volcan_pied",
      name: "Pied des Cendres",
      role: "overworld",
      kind: "piste",
      icon: "🌋",
      hasBoss: false,
      isAnnex: false,
      sub: "Bivouac d'entrée SO, coulées refroidies, failles de magma, accès Avant-Poste (N), Boyau (S) et Scories (E)",
      hint: "Grimpez vers l'Avant-Poste (N), explorez le Boyau Magmatique (S) ou rejoignez les Champs de Scories (E)."
    },
    {
      id: "volcan_avant_poste",
      name: "Avant-Poste Basaltique",
      role: "overworld",
      kind: "esplanade",
      icon: "⚒️",
      hasBoss: false,
      isAnnex: false,
      sub: "Esplanade de basalte, rivière de lave, pontons de pierre et Forge des Prospecteurs",
      hint: "Entrez dans la Forge des Cendres (NE), gagnez les Gorges (N), les Scories (E) ou le Pied des Cendres (S)."
    },
    {
      id: "volcan_boyau",
      name: "Boyau Magmatique",
      role: "annex",
      kind: "galerie",
      icon: "🕳️",
      hasBoss: false,
      isAnnex: true,
      sub: "Tunnel de lave organique, bassins incandescents et piliers d'obsidienne sous la falaise",
      hint: "Traversez les chambres de magma jusqu'à la relique puis ressortez par le porche Sud."
    },
    {
      id: "volcan_scories",
      name: "Champs de Scories",
      role: "overworld",
      kind: "plateau",
      icon: "🔥",
      hasBoss: false,
      isAnnex: false,
      sub: "Vaste plateau central de cendres fumantes, dôme fissuré et ponts de basalte",
      hint: "Franchissez les failles vers les Gorges d'Obsidienne (N) ou les sentiers Ouest."
    },
    {
      id: "volcan_gorges",
      name: "Gorges d'Obsidienne",
      role: "overworld",
      kind: "ravine",
      icon: "🪨",
      hasBoss: false,
      isAnnex: false,
      sub: "Canyon volcanique encaissé, cascades de magma et passerelles basaltiques",
      hint: "Traversez la rivière de lave pour gagner la Caldeira Bouillonnante (E) ou redescendre au Sud."
    },
    {
      id: "volcan_caldeira",
      name: "Caldeira Bouillonnante",
      role: "overworld",
      kind: "caldeira",
      icon: "🌋",
      hasBoss: false,
      isAnnex: false,
      sub: "Archipel d'îlots de basalte sur lac de lave, chaussées de pierre, fumerolles et ruines calcinées",
      hint: "Franchissez les ponts de pierre vers les Remparts de Basalte (E) ou regagnez l'Ouest (Z3/Z4)."
    },
    {
      id: "volcan_remparts",
      name: "Remparts de Basalte",
      role: "overworld",
      kind: "remparts",
      icon: "🛡️",
      hasBoss: false,
      isAnnex: false,
      sub: "Citadelle pré-Boss aux bastions tabulaires, bivouac avancé, allée de brasiers et bassin sacré",
      hint: "Reposez-vous au bivouac des Remparts avant le Cœur du Cratère (E) ou revenez vers la Caldeira (O)."
    },
    {
      id: "volcan_cratere",
      name: "Cœur du Cratère",
      role: "boss",
      kind: "sanctuaire",
      icon: "👑",
      hasBoss: true,
      isAnnex: false,
      sub: "Sanctuaire basaltique entouré d'une douve de magma, chaussée cérémonielle et autel de Magma_Brute",
      hint: "Franchissez la chaussée cérémonielle au-dessus du magma et défiez le Seigneur du Cratère."
    },
    {
      id: "volcan_forge",
      name: "Forge des Cendres",
      role: "annex",
      kind: "interieur",
      icon: "🔥",
      hasBoss: false,
      isAnnex: true,
      sub: "Refuge fortifié et forge incandescente des prospecteurs : fourneau, enclumes, établis et couchettes",
      hint: "Consultez les notes des prospecteurs, inspectez l'atelier puis ressortez sur le parvis Sud."
    }
  ];

  const Z0_SUBZONES = [
    { id: "bivouac_cendres", name: "Bivouac des Cendres",  icon: "⛺", lvOffset: 0, bounds: { x0: 1,  y0: 17, x1: 12, y1: 31 } },
    { id: "failles_basalte", name: "Failles de Basalte",   icon: "🔥", lvOffset: 0, bounds: { x0: 13, y0: 13, x1: 31, y1: 29 } },
    { id: "rampe_nord",      name: "Rampe de l'Avant-Poste", icon: "⚒️", lvOffset: 1, bounds: { x0: 12, y0: 1,  x1: 32, y1: 12 } },
    { id: "falaise_boyau",   name: "Falaise du Boyau",     icon: "🕳️", lvOffset: 1, bounds: { x0: 5,  y0: 30, x1: 26, y1: 42 } },
    { id: "coulees_est",     name: "Coulées Refroidies",   icon: "🌋", lvOffset: 1, bounds: { x0: 32, y0: 1,  x1: 42, y1: 42 } }
  ];
  const Z1_SUBZONES = [
    { id: "parvis_forge",    name: "Parvis de la Forge",   icon: "⚒️", lvOffset: 1, bounds: { x0: 19, y0: 2,  x1: 34, y1: 15 } },
    { id: "terrasse_no",     name: "Bastion des Veilleurs", icon: "🪨", lvOffset: 1, bounds: { x0: 2,  y0: 2,  x1: 18, y1: 16 } },
    { id: "riviere_lave",    name: "Rivière Incandescente", icon: "🔥", lvOffset: 1, bounds: { x0: 2,  y0: 17, x1: 34, y1: 34 } }
  ];
  const Z2_SUBZONES = [
    { id: "seuil_lave",      name: "Seuil Basaltique",     icon: "🕳️", lvOffset: 1, bounds: { x0: 7,  y0: 19, x1: 20, y1: 26 } },
    { id: "fosse_magma",     name: "Bassin en Fusion",     icon: "🔥", lvOffset: 2, bounds: { x0: 3,  y0: 3,  x1: 13, y1: 18 } },
    { id: "chambre_obsid",   name: "Voûte d'Obsidienne",   icon: "💎", lvOffset: 2, bounds: { x0: 14, y0: 3,  x1: 24, y1: 18 } }
  ];
  const Z3_SUBZONES = [
    { id: "dome_central",    name: "Dôme des Braises",     icon: "🌋", lvOffset: 2, bounds: { x0: 14, y0: 13, x1: 30, y1: 29 } },
    { id: "scories_nord",    name: "Plaine Fumante Nord",  icon: "💨", lvOffset: 2, bounds: { x0: 2,  y0: 1,  x1: 42, y1: 12 } },
    { id: "scories_sud",     name: "Champ de Laitier",     icon: "🔥", lvOffset: 2, bounds: { x0: 2,  y0: 30, x1: 42, y1: 42 } },
    { id: "passe_caldeira",  name: "Seuil de la Caldeira", icon: "🪨", lvOffset: 2, bounds: { x0: 31, y0: 13, x1: 42, y1: 29 } },
    { id: "talus_ouest",     name: "Talus Cendré",         icon: "🌋", lvOffset: 1, bounds: { x0: 1,  y0: 13, x1: 13, y1: 29 } }
  ];
  const Z4_SUBZONES = [
    { id: "corniche_haute",  name: "Corniche des Cascades", icon: "🔥", lvOffset: 2, bounds: { x0: 2,  y0: 2,  x1: 31, y1: 12 } },
    { id: "torrent_magma",   name: "Torrent de Magma",     icon: "🌋", lvOffset: 2, bounds: { x0: 2,  y0: 13, x1: 31, y1: 18 } },
    { id: "gorge_obsid",     name: "Défilé d'Obsidienne",  icon: "🪨", lvOffset: 2, bounds: { x0: 2,  y0: 19, x1: 31, y1: 32 } }
  ];
  const Z5_SUBZONES = [
    { id: "archipel_lave",     name: "Archipel de Basalte",   icon: "🌋", lvOffset: 3, bounds: { x0: 10, y0: 13, x1: 29, y1: 25 } },
    { id: "autel_fumerolles",  name: "Îlot des Fumerolles",   icon: "💨", lvOffset: 3, bounds: { x0: 10, y0: 2,  x1: 30, y1: 12 } },
    { id: "ruines_calcinees",  name: "Ruines Calcinées",      icon: "🔥", lvOffset: 3, bounds: { x0: 9,  y0: 26, x1: 31, y1: 36 } },
    { id: "berges_caldeira",   name: "Berges Cratériques",    icon: "🪨", lvOffset: 2, bounds: { x0: 1,  y0: 1,  x1: 36, y1: 36 } }
  ];
  const Z6_SUBZONES = [
    { id: "bivouac_remparts",  name: "Bivouac des Veilleurs", icon: "⛺", lvOffset: 3, bounds: { x0: 2,  y0: 8,  x1: 12, y1: 15 } },
    { id: "bassin_sacre",      name: "Bassin de Magma Sacré", icon: "🔥", lvOffset: 4, bounds: { x0: 12, y0: 11, x1: 24, y1: 25 } },
    { id: "terrasse_gardien",  name: "Esplanade du Gardien",  icon: "🛡️", lvOffset: 4, bounds: { x0: 10, y0: 2,  x1: 32, y1: 10 } },
    { id: "allee_brasiers",    name: "Allée des Brasiers",    icon: "🌋", lvOffset: 4, bounds: { x0: 2,  y0: 16, x1: 33, y1: 33 } }
  ];
  const Z7_SUBZONES = [
    { id: "chaussee_cratere",  name: "Chaussée Cérémonielle", icon: "🔥", lvOffset: 4, bounds: { x0: 1,  y0: 10, x1: 7,  y1: 17 } },
    { id: "autel_magma",       name: "Autel de Magma_Brute",  icon: "👑", lvOffset: 4, bounds: { x0: 14, y0: 9,  x1: 22, y1: 18 } },
    { id: "nef_cratere",       name: "Sanctuaire du Cratère", icon: "🌋", lvOffset: 4, bounds: { x0: 7,  y0: 4,  x1: 23, y1: 23 } }
  ];
  const Z8_SUBZONES = [
    { id: "fourneau_cendres",  name: "Grand Fourneau",        icon: "🔥", lvOffset: 1, bounds: { x0: 2,  y0: 3,  x1: 13, y1: 10 } },
    { id: "quartiers_refuge",  name: "Refuge des Prospecteurs", icon: "🛏️", lvOffset: 1, bounds: { x0: 14, y0: 3,  x1: 19, y1: 18 } },
    { id: "atelier_enclumes",  name: "Atelier des Enclumes",  icon: "⚒️", lvOffset: 1, bounds: { x0: 2,  y0: 11, x1: 13, y1: 19 } }
  ];

  /* --- UTILITAIRES GRILLE, PASSAGES 2-CASES & GARANTIE BFS --- */
  function createGrid(size, fillTile) {
    return Array.from({ length: size }, () => new Array(size).fill(fillTile));
  }
  function inBounds(grid, x, y, margin = 1) {
    const n = grid.length;
    return x >= margin && y >= margin && x < n - margin && y < n - margin;
  }
  function fillRect(grid, x0, y0, x1, y1, tile) {
    const n = grid.length;
    const xa = Math.max(0, Math.min(n - 1, Math.min(x0, x1)));
    const xb = Math.max(0, Math.min(n - 1, Math.max(x0, x1)));
    const ya = Math.max(0, Math.min(n - 1, Math.min(y0, y1)));
    const yb = Math.max(0, Math.min(n - 1, Math.max(y0, y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) grid[y][x] = tile;
    }
  }
  function fillEllipse(grid, cx, cy, rx, ry, tile, onlyOver = null) {
    const n = grid.length;
    const x0 = Math.max(1, Math.floor(cx - rx - 1));
    const x1 = Math.min(n - 2, Math.ceil(cx + rx + 1));
    const y0 = Math.max(1, Math.floor(cy - ry - 1));
    const y1 = Math.min(n - 2, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / Math.max(0.5, rx);
        const dy = (y - cy) / Math.max(0.5, ry);
        if (dx * dx + dy * dy <= 1.0) {
          if (onlyOver === null || grid[y][x] === onlyOver) grid[y][x] = tile;
        }
      }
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
  function carvePathLine(grid, x0, y0, x1, y1, halfW = 1) {
    let cx = x0 | 0, cy = y0 | 0;
    const tx = x1 | 0, ty = y1 | 0;
    const paint = (px, py) => {
      for (let dy = -halfW; dy <= halfW; dy++) {
        for (let dx = -halfW; dx <= halfW; dx++) {
          const nx = px + dx, ny = py + dy;
          if (!inBounds(grid, nx, ny, 1)) continue;
          const cur = grid[ny][nx];
          if (cur === T_HAZARD) grid[ny][nx] = T_BRIDGE;
          else if (cur !== T_CAMP && cur !== T_ALTAR && cur !== T_PASSAGE && cur !== T_BRIDGE) {
            grid[ny][nx] = T_PATH;
          }
        }
      }
    };
    paint(cx, cy);
    while (cx !== tx || cy !== ty) {
      if (Math.abs(tx - cx) >= Math.abs(ty - cy)) cx += Math.sign(tx - cx);
      else cy += Math.sign(ty - cy);
      paint(cx, cy);
    }
  }
  function placeHBridge(grid, x0, x1, y, halfH = 1) {
    for (let dy = -halfH; dy <= halfH; dy++) {
      const ny = y + dy;
      if (!inBounds(grid, 2, ny, 1)) continue;
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
        if (!inBounds(grid, x, ny, 1)) continue;
        grid[ny][x] = T_BRIDGE;
      }
    }
  }
  function placeVBridge(grid, x, y0, y1, halfW = 1) {
    for (let dx = -halfW; dx <= halfW; dx++) {
      const nx = x + dx;
      if (!inBounds(grid, nx, 2, 1)) continue;
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) {
        if (!inBounds(grid, nx, y, 1)) continue;
        grid[y][nx] = T_BRIDGE;
      }
    }
  }
  function placeSolidProps(grid, propLists) {
    for (const list of propLists) {
      if (!Array.isArray(list)) continue;
      for (const p of list) {
        if (!p || !inBounds(grid, p.x, p.y, 1)) continue;
        const cur = grid[p.y][p.x];
        if (cur !== T_PASSAGE && cur !== T_CAMP && cur !== T_ALTAR && cur !== T_BRIDGE) {
          grid[p.y][p.x] = T_WALL;
        }
      }
    }
  }
  function clearSpots(grid, spots, fallbackTile = T_FLOOR) {
    for (const s of spots) {
      if (!s || !inBounds(grid, s.x, s.y, 1)) continue;
      const cur = grid[s.y][s.x];
      if (cur === T_WALL || cur === T_HAZARD || cur === T_GRASS) grid[s.y][s.x] = fallbackTile;
    }
  }
  function ensureReachable(grid, sx, sy, tx, ty) {
    if (!inBounds(grid, tx, ty, 1)) return;
    const p = findPath(grid, sx, sy, tx, ty);
    if (Array.isArray(p) && p.length > 0) return;
    let cx = sx | 0, cy = sy | 0;
    while (cx !== (tx | 0) || cy !== (ty | 0)) {
      if (Math.abs(tx - cx) >= Math.abs(ty - cy)) cx += Math.sign(tx - cx);
      else cy += Math.sign(ty - cy);
      if (!inBounds(grid, cx, cy, 1)) break;
      if (grid[cy][cx] === T_WALL) grid[cy][cx] = T_FLOOR;
      else if (grid[cy][cx] === T_HAZARD) grid[cy][cx] = T_BRIDGE;
    }
  }
  function pushDualPassage(grid, passages, cfg) {
    const isH = cfg.axis === "x"; // "x" = 2 cases côte à côte (x, x+1), "y" = 2 cases verticales (y, y+1)
    for (let d = 0; d < 2; d++) {
      const px = isH ? cfg.x + d : cfg.x;
      const py = isH ? cfg.y : cfg.y + d;
      const dx = isH ? cfg.destX + d : cfg.destX;
      const dy = isH ? cfg.destY : cfg.destY + d;
      grid[py][px] = T_PASSAGE;
      const ax = px + (cfg.approachDx || 0);
      const ay = py + (cfg.approachDy || 0);
      if (inBounds(grid, ax, ay, 1) && (grid[ay][ax] === T_WALL || grid[ay][ax] === T_HAZARD)) {
        grid[ay][ax] = T_PATH;
      }
      passages.push({
        id: `${cfg.id}_${d}`,
        x: px,
        y: py,
        targetSectorIndex: cfg.targetSectorIndex,
        direction: cfg.direction,
        kind: cfg.kind || "passage",
        label: cfg.label,
        destX: dx,
        destY: dy,
        destDir: cfg.destDir
      });
    }
  }

  /* --- Z0 : PIED DES CENDRES (44×44 — BIVOUAC SO, FAILLES MAGMA, PORCHE FALAISE→Z2) --- */
  function buildVolcanPied(zone, rng) {
    const N = Z0_SIZE;
    const grid = createGrid(N, T_WALL);

    fillEllipse(grid, 22, 21, 19.6, 18.6, T_FLOOR);
    fillRect(grid, 2,  20, 12, 29, T_FLOOR);
    fillRect(grid, 17, 1,  24, 9,  T_FLOOR);
    fillRect(grid, 33, 21, 42, 28, T_FLOOR);
    fillRect(grid, 10, 30, 20, 40, T_FLOOR);

    fillEllipse(grid, 24, 21, 7.2, 5.4, T_HAZARD);
    fillRect(grid, 22, 11, 25, 16, T_HAZARD);
    fillEllipse(grid, 24, 21, 2.8, 2.2, T_FLOOR);
    placeHBridge(grid, 16, 21, 21, 1);
    placeHBridge(grid, 27, 32, 21, 1);
    placeHBridge(grid, 21, 26, 13, 0);

    fillEllipse(grid, 12, 11, 4.2, 3.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 33, 13, 4.0, 3.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 32, 33, 4.8, 3.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 7,  34, 3.2, 2.5, T_GRASS, T_FLOOR);

    fillRect(grid, 11, 31, 17, 35, T_WALL);
    fillRect(grid, 34, 3,  40, 7,  T_WALL);

    carvePathLine(grid, 5,  24, 16, 21, 1);
    carvePathLine(grid, 15, 21, 15, 9,  1);
    carvePathLine(grid, 15, 9,  20, 2,  1);
    carvePathLine(grid, 32, 21, 41, 24, 1);
    carvePathLine(grid, 19, 22, 19, 38, 1);
    carvePathLine(grid, 19, 38, 14, 38, 1);

    fillRect(grid, 11, 31, 17, 35, T_WALL);
    fillRect(grid, 13, 36, 16, 39, T_PATH);

    const startX = 5, startY = 24;
    const campSpot = { x: 7, y: 21 };
    grid[campSpot.y][campSpot.x] = T_CAMP;

    const volcanProps = [
      { x: 10, y: 19, kind: "basalt_rock" }, { x: 18, y: 15, kind: "fumerolle" },
      { x: 29, y: 16, kind: "fumerolle" },   { x: 27, y: 27, kind: "obsidian_spike" },
      { x: 10, y: 28, kind: "basalt_rock" }, { x: 36, y: 19, kind: "basalt_rock" },
      { x: 18, y: 31, kind: "brazier" },     { x: 10, y: 31, kind: "brazier" }
    ];
    placeSolidProps(grid, [volcanProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z0_to_z1", axis: "x",
      x: Z0_NORTH_TO_Z1.x, y: Z0_NORTH_TO_Z1.y, approachDy: 1,
      targetSectorIndex: 1, direction: "next", kind: "piste",
      label: "⚒️ Avant-Poste Basaltique",
      destX: Z1_SOUTH_TO_Z0.x, destY: Z1_SOUTH_TO_Z0.y - 2, destDir: "up"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z0_to_z2", axis: "x",
      x: Z0_SOUTH_TO_Z2.x, y: Z0_SOUTH_TO_Z2.y, approachDy: 1,
      targetSectorIndex: 2, direction: "branch", kind: "lava_tube_mouth",
      label: "🕳️ Boyau Magmatique",
      destX: Z2_SOUTH_TO_Z0.x, destY: Z2_SOUTH_TO_Z0.y - 2, destDir: "up"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z0_to_z3", axis: "y",
      x: Z0_EAST_TO_Z3.x, y: Z0_EAST_TO_Z3.y, approachDx: -1,
      targetSectorIndex: 3, direction: "next", kind: "piste",
      label: "🔥 Champs de Scories",
      destX: Z3_WS_TO_Z0.x + 2, destY: Z3_WS_TO_Z0.y, destDir: "right"
    });

    const minibossSpot = { x: 35, y: 35 };
    const guardianChestSpot = { x: 37, y: 36 };
    const chestSpots = [
      { x: 9,  y: 8 },
      { x: 37, y: 10 },
      { x: 24, y: 38 }
    ];
    const poiSpots = [
      { x: 24, y: 21, type: "stele" },
      { x: 20, y: 26, type: "shrine" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY },
      { x: Z0_NORTH_TO_Z1.x, y: Z0_NORTH_TO_Z1.y + 2 }, { x: Z0_NORTH_TO_Z1.x + 1, y: Z0_NORTH_TO_Z1.y + 2 },
      { x: Z0_SOUTH_TO_Z2.x, y: Z0_SOUTH_TO_Z2.y + 2 }, { x: Z0_SOUTH_TO_Z2.x + 1, y: Z0_SOUTH_TO_Z2.y + 2 },
      { x: Z0_EAST_TO_Z3.x - 2, y: Z0_EAST_TO_Z3.y },  { x: Z0_EAST_TO_Z3.x - 2, y: Z0_EAST_TO_Z3.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      campSpot,
      Z0_NORTH_TO_Z1, { x: Z0_NORTH_TO_Z1.x + 1, y: Z0_NORTH_TO_Z1.y },
      { x: Z0_SOUTH_TO_Z2.x, y: Z0_SOUTH_TO_Z2.y + 1 }, { x: Z0_SOUTH_TO_Z2.x + 1, y: Z0_SOUTH_TO_Z2.y + 1 },
      Z0_EAST_TO_Z3,  { x: Z0_EAST_TO_Z3.x, y: Z0_EAST_TO_Z3.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Briseur des Scories",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 0, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_pied", name: "Pied des Cendres",
        role: "overworld", kind: "piste", icon: "🌋",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_pied", themeHint: "volcan_pied",
      subzones: Z0_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 0, sectorProgress: 0.11,
      allowForgeShard: false,
      landmarks: {
        campSpot,
        lavaTubeMouth: { x0: 14, x1: 15, y: 35 },
        cliffRect: { x0: 11, y0: 31, x1: 17, y1: 35 },
        volcanProps
      }
    };
  }

  /* --- Z1 : AVANT-POSTE BASALTIQUE (36×36 — RIVIÈRE DE LAVE & FORGE NE [21..28×5..10]) --- */
  function buildVolcanAvantPoste(zone, rng) {
    const N = Z1_SIZE;
    const grid = createGrid(N, T_WALL);

    fillEllipse(grid, 18, 18, 15.8, 15.4, T_HAZARD);
    fillRect(grid, 14, 27, 22, 34, T_FLOOR);
    fillRect(grid, 20, 3,  32, 15, T_FLOOR);
    fillEllipse(grid, 9,  10, 5.4, 4.6, T_FLOOR);
    fillRect(grid, 13, 1,  18, 7,  T_FLOOR);
    fillRect(grid, 27, 18, 34, 24, T_FLOOR);
    fillEllipse(grid, 18, 19, 3.8, 3.2, T_FLOOR);

    placeVBridge(grid, 17, 22, 27, 1);
    placeVBridge(grid, 16, 7,  16, 1);
    placeHBridge(grid, 21, 27, 20, 1);
    placeHBridge(grid, 14, 20, 11, 1);

    fillEllipse(grid, 8,  27, 3.0, 2.2, T_GRASS, T_FLOOR);
    fillEllipse(grid, 30, 22, 2.6, 2.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 9,  11, 3.2, 2.4, T_GRASS, T_FLOOR);

    fillRect(grid, 21, 5,  28, 10, T_WALL);
    fillRect(grid, 21, 11, 28, 13, T_PATH);

    carvePathLine(grid, 17, 33, 17, 28, 1);
    carvePathLine(grid, 24, 12, 29, 20, 1);

    const outpostProps = [
      { x: 20, y: 6,  kind: "brazier" },      { x: 29, y: 6,  kind: "brazier" },
      { x: 30, y: 9,  kind: "anvil_ext" },    { x: 31, y: 9,  kind: "ore_crate" },
      { x: 16, y: 18, kind: "obsidian_spike" }, { x: 20, y: 18, kind: "obsidian_spike" },
      { x: 6,  y: 7,  kind: "basalt_rock" },  { x: 12, y: 7,  kind: "basalt_rock" },
      { x: 14, y: 30, kind: "brazier" },      { x: 21, y: 30, kind: "brazier" }
    ];
    placeSolidProps(grid, [outpostProps]);
    fillRect(grid, 21, 11, 28, 13, T_PATH);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z1_to_z0", axis: "x",
      x: Z1_SOUTH_TO_Z0.x, y: Z1_SOUTH_TO_Z0.y, approachDy: -1,
      targetSectorIndex: 0, direction: "prev", kind: "piste",
      label: "🌋 Pied des Cendres",
      destX: Z0_NORTH_TO_Z1.x, destY: Z0_NORTH_TO_Z1.y + 2, destDir: "down"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z1_to_z3", axis: "y",
      x: Z1_EAST_TO_Z3.x, y: Z1_EAST_TO_Z3.y, approachDx: -1,
      targetSectorIndex: 3, direction: "next", kind: "piste",
      label: "🔥 Champs de Scories",
      destX: Z3_WN_TO_Z1.x + 2, destY: Z3_WN_TO_Z1.y, destDir: "right"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z1_to_z4", axis: "x",
      x: Z1_NORTH_TO_Z4.x, y: Z1_NORTH_TO_Z4.y, approachDy: 1,
      targetSectorIndex: 4, direction: "next", kind: "ravine",
      label: "🪨 Gorges d'Obsidienne",
      destX: Z4_SW_TO_Z1.x, destY: Z4_SW_TO_Z1.y - 2, destDir: "up"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z1_to_z8", axis: "x",
      x: Z1_FORGE_DOOR.x, y: Z1_FORGE_DOOR.y, approachDy: 1,
      targetSectorIndex: 8, direction: "branch", kind: "door",
      label: "🔥 Forge des Cendres",
      destX: Z8_EXIT.x, destY: Z8_EXIT.y - 2, destDir: "up"
    });

    const startX = 17, startY = 32;
    const minibossSpot = { x: 9, y: 9 };
    const guardianChestSpot = { x: 7, y: 8 };
    const chestSpots = [
      { x: 31, y: 4 },
      { x: 18, y: 19 },
      { x: 31, y: 23 }
    ];
    const poiSpots = [
      { x: 19, y: 20, type: "shrine" },
      { x: 22, y: 14, type: "stele" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY },
      { x: Z1_SOUTH_TO_Z0.x, y: Z1_SOUTH_TO_Z0.y - 2 }, { x: Z1_SOUTH_TO_Z0.x + 1, y: Z1_SOUTH_TO_Z0.y - 2 },
      { x: Z1_EAST_TO_Z3.x - 2, y: Z1_EAST_TO_Z3.y },   { x: Z1_EAST_TO_Z3.x - 2, y: Z1_EAST_TO_Z3.y + 1 },
      { x: Z1_NORTH_TO_Z4.x, y: Z1_NORTH_TO_Z4.y + 2 }, { x: Z1_NORTH_TO_Z4.x + 1, y: Z1_NORTH_TO_Z4.y + 2 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z1_SOUTH_TO_Z0, { x: Z1_SOUTH_TO_Z0.x + 1, y: Z1_SOUTH_TO_Z0.y },
      Z1_EAST_TO_Z3,  { x: Z1_EAST_TO_Z3.x, y: Z1_EAST_TO_Z3.y + 1 },
      Z1_NORTH_TO_Z4, { x: Z1_NORTH_TO_Z4.x + 1, y: Z1_NORTH_TO_Z4.y },
      Z1_FORGE_DOOR, { x: Z1_FORGE_DOOR.x + 1, y: Z1_FORGE_DOOR.y },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Marteleur de Basalte",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 1, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_avant_poste", name: "Avant-Poste Basaltique",
        role: "overworld", kind: "esplanade", icon: "⚒️",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_avant_poste", themeHint: "volcan_avant_poste",
      subzones: Z1_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 1, sectorProgress: 0.24,
      allowForgeShard: false,
      landmarks: {
        forgeBuilding: { x0: 21, y0: 5, x1: 28, y1: 10, doorX0: 24, doorX1: 25, doorY: 10, parvisY0: 11, parvisY1: 13 },
        outpostProps
      }
    };
  }

  /* --- Z2 : BOYAU MAGMATIQUE (28×28 — TUNNEL DE LAVE ORGANIQUE SOUS LA FALAISE Z0) --- */
  function buildVolcanBoyau(zone, rng) {
    const N = Z2_SIZE;
    const grid = createGrid(N, T_WALL);

    fillEllipse(grid, 14, 21, 5.6, 4.3, T_FLOOR);
    fillEllipse(grid, 8,  11, 5.3, 5.8, T_FLOOR);
    fillEllipse(grid, 20, 10, 5.5, 5.8, T_FLOOR);
    fillEllipse(grid, 11, 16, 3.4, 2.9, T_FLOOR);
    fillEllipse(grid, 17, 16, 3.2, 2.7, T_FLOOR);
    fillEllipse(grid, 14, 10, 4.0, 2.8, T_FLOOR);

    fillEllipse(grid, 8,  12, 3.3, 2.5, T_HAZARD);
    placeVBridge(grid, 8, 9, 15, 0);
    fillEllipse(grid, 19, 14, 2.2, 1.6, T_HAZARD);
    placeHBridge(grid, 17, 21, 14, 0);

    fillEllipse(grid, 14, 15, 1.8, 1.5, T_WALL);
    fillEllipse(grid, 8,  7,  2.2, 1.6, T_GRASS, T_FLOOR);
    fillEllipse(grid, 21, 12, 2.0, 1.6, T_GRASS, T_FLOOR);

    carvePathLine(grid, 14, 24, 10, 16, 0);
    carvePathLine(grid, 9,  8,  19, 9,  0);

    const lavaTubeProps = [
      { x: 11, y: 22, kind: "brazier" },        { x: 17, y: 22, kind: "brazier" },
      { x: 18, y: 6,  kind: "brazier" },        { x: 22, y: 6,  kind: "brazier" },
      { x: 5,  y: 8,  kind: "obsidian_pillar" }, { x: 23, y: 12, kind: "obsidian_pillar" },
      { x: 12, y: 9,  kind: "stalagmite" },     { x: 16, y: 7,  kind: "stalagmite" }
    ];
    placeSolidProps(grid, [lavaTubeProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z2_to_z0", axis: "x",
      x: Z2_SOUTH_TO_Z0.x, y: Z2_SOUTH_TO_Z0.y, approachDy: -1,
      targetSectorIndex: 0, direction: "prev", kind: "lava_tube_exit",
      label: "🌋 Remonter au Pied des Cendres",
      destX: Z0_SOUTH_TO_Z2.x, destY: Z0_SOUTH_TO_Z2.y + 2, destDir: "down"
    });

    const startX = 14, startY = 23;
    const minibossSpot = { x: 20, y: 9 };
    const guardianChestSpot = { x: 22, y: 8 };
    const chestSpots = [
      { x: 7,  y: 6 },
      { x: 21, y: 16 },
      { x: 10, y: 20 }
    ];
    const poiSpots = [
      { x: 20, y: 11, type: "stele" },
      { x: 5,  y: 12, type: "shrine" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX + 1, y: startY },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z2_SOUTH_TO_Z0, { x: Z2_SOUTH_TO_Z0.x + 1, y: Z2_SOUTH_TO_Z0.y },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Carapace d'Obsidienne",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 2, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_boyau", name: "Boyau Magmatique",
        role: "annex", kind: "galerie", icon: "🕳️",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "volcan_boyau", themeHint: "volcan_boyau",
      subzones: Z2_SUBZONES,
      patrolCount: 4, chestCount: 3, levelShift: 1, sectorProgress: 0.36,
      allowForgeShard: true,
      landmarks: { lavaTubeProps }
    };
  }

  /* --- Z3 : CHAMPS DE SCORIES (44×44 — PLATEAU CENTRAL À 4 CONNEXIONS) --- */
  function buildVolcanScories(zone, rng) {
    const N = Z3_SIZE;
    const grid = createGrid(N, T_WALL);

    fillEllipse(grid, 22, 22, 19.8, 19.2, T_FLOOR);
    fillRect(grid, 1,  8,  10, 14, T_FLOOR);
    fillRect(grid, 1,  26, 10, 32, T_FLOOR);
    fillRect(grid, 19, 1,  26, 8,  T_FLOOR);
    fillRect(grid, 34, 19, 42, 26, T_FLOOR);

    fillEllipse(grid, 22, 21, 9.0, 7.4, T_HAZARD);
    fillEllipse(grid, 22, 21, 5.6, 4.4, T_FLOOR);
    placeHBridge(grid, 12, 17, 21, 1);
    placeHBridge(grid, 27, 32, 21, 1);
    placeVBridge(grid, 22, 12, 17, 1);

    fillEllipse(grid, 8,  19, 3.8, 2.6, T_WALL);
    fillEllipse(grid, 33, 11, 3.2, 2.2, T_WALL);
    fillEllipse(grid, 14, 35, 3.6, 2.2, T_WALL);

    fillEllipse(grid, 13, 9,  4.4, 3.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 32, 33, 5.2, 3.6, T_GRASS, T_FLOOR);
    fillEllipse(grid, 9,  34, 3.6, 2.6, T_GRASS, T_FLOOR);
    fillEllipse(grid, 35, 16, 3.4, 2.4, T_GRASS, T_FLOOR);
    fillEllipse(grid, 23, 33, 3.8, 2.4, T_GRASS, T_FLOOR);

    carvePathLine(grid, 2,  28, 12, 21, 1);
    carvePathLine(grid, 2,  10, 22, 12, 1);
    carvePathLine(grid, 22, 2,  22, 12, 1);
    carvePathLine(grid, 32, 21, 40, 22, 1);

    const scoriaProps = [
      { x: 19, y: 19, kind: "obsidian_pillar" }, { x: 25, y: 19, kind: "obsidian_pillar" },
      { x: 19, y: 23, kind: "obsidian_pillar" }, { x: 25, y: 23, kind: "obsidian_pillar" },
      { x: 15, y: 11, kind: "fumerolle" },       { x: 29, y: 29, kind: "fumerolle" },
      { x: 37, y: 19, kind: "brazier" },         { x: 37, y: 25, kind: "brazier" }
    ];
    placeSolidProps(grid, [scoriaProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z3_to_z0", axis: "y",
      x: Z3_WS_TO_Z0.x, y: Z3_WS_TO_Z0.y, approachDx: 1,
      targetSectorIndex: 0, direction: "prev", kind: "piste",
      label: "🌋 Pied des Cendres",
      destX: Z0_EAST_TO_Z3.x - 2, destY: Z0_EAST_TO_Z3.y, destDir: "left"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z3_to_z1", axis: "y",
      x: Z3_WN_TO_Z1.x, y: Z3_WN_TO_Z1.y, approachDx: 1,
      targetSectorIndex: 1, direction: "prev", kind: "piste",
      label: "⚒️ Avant-Poste Basaltique",
      destX: Z1_EAST_TO_Z3.x - 2, destY: Z1_EAST_TO_Z3.y, destDir: "left"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z3_to_z4", axis: "x",
      x: Z3_NORTH_TO_Z4.x, y: Z3_NORTH_TO_Z4.y, approachDy: 1,
      targetSectorIndex: 4, direction: "next", kind: "ravine",
      label: "🪨 Gorges d'Obsidienne",
      destX: Z4_SOUTH_TO_Z3.x, destY: Z4_SOUTH_TO_Z3.y - 2, destDir: "up"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z3_to_z5", axis: "y",
      x: Z3_EAST_TO_Z5.x, y: Z3_EAST_TO_Z5.y, approachDx: -1,
      targetSectorIndex: 5, direction: "next", kind: "caldeira",
      label: "🌋 Caldeira Bouillonnante",
      destX: Z5_WS_TO_Z3.x + 2, destY: Z5_WS_TO_Z3.y, destDir: "right"
    });

    const startX = 3, startY = 28;
    const minibossSpot = { x: 22, y: 22 };
    const guardianChestSpot = { x: 22, y: 24 };
    const chestSpots = [
      { x: 37, y: 8 },
      { x: 7,  y: 38 },
      { x: 36, y: 36 }
    ];
    const poiSpots = [
      { x: 22, y: 20, type: "stele" },
      { x: 28, y: 11, type: "shrine" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY },
      { x: Z3_WS_TO_Z0.x + 2, y: Z3_WS_TO_Z0.y },       { x: Z3_WS_TO_Z0.x + 2, y: Z3_WS_TO_Z0.y + 1 },
      { x: Z3_WN_TO_Z1.x + 2, y: Z3_WN_TO_Z1.y },       { x: Z3_WN_TO_Z1.x + 2, y: Z3_WN_TO_Z1.y + 1 },
      { x: Z3_NORTH_TO_Z4.x,  y: Z3_NORTH_TO_Z4.y + 2 }, { x: Z3_NORTH_TO_Z4.x + 1, y: Z3_NORTH_TO_Z4.y + 2 },
      { x: Z3_EAST_TO_Z5.x - 2, y: Z3_EAST_TO_Z5.y },   { x: Z3_EAST_TO_Z5.x - 2, y: Z3_EAST_TO_Z5.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z3_WS_TO_Z0,    { x: Z3_WS_TO_Z0.x, y: Z3_WS_TO_Z0.y + 1 },
      Z3_WN_TO_Z1,    { x: Z3_WN_TO_Z1.x, y: Z3_WN_TO_Z1.y + 1 },
      Z3_NORTH_TO_Z4, { x: Z3_NORTH_TO_Z4.x + 1, y: Z3_NORTH_TO_Z4.y },
      Z3_EAST_TO_Z5,  { x: Z3_EAST_TO_Z5.x, y: Z3_EAST_TO_Z5.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Colosse des Braises",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 3, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_scories", name: "Champs de Scories",
        role: "overworld", kind: "plateau", icon: "🔥",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_scories", themeHint: "volcan_scories",
      subzones: Z3_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 2, sectorProgress: 0.48,
      allowForgeShard: true,
      landmarks: { scoriaProps }
    };
  }

  /* --- Z4 : GORGES D'OBSIDIENNE (34×34 — FALAISES NO/NE, CASCADES & RIVIÈRE DE LAVE) --- */
  function buildVolcanGorges(zone, rng) {
    const N = Z4_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 2, 3, 31, 31, T_FLOOR);
    fillRect(grid, 0,  3, 6,  11, T_WALL);
    fillRect(grid, 27, 3, 33, 11, T_WALL);

    for (let c = 11; c <= 22; c++) {
      const depth = (c <= 12 || c >= 21) ? 4 : ((c <= 14 || c >= 19) ? 3 : 2);
      fillRect(grid, c, 1, c, depth, T_WALL);
    }

    fillRect(grid, 13, 27, 17, 32, T_WALL);

    fillRect(grid, 1, 13, 32, 17, T_HAZARD);
    placeVBridge(grid, 10, 12, 18, 1);
    placeVBridge(grid, 23, 12, 18, 1);

    fillEllipse(grid, 6,  23, 3.2, 2.2, T_GRASS, T_FLOOR);
    fillEllipse(grid, 26, 26, 3.4, 2.4, T_GRASS, T_FLOOR);

    carvePathLine(grid, 7,  31, 10, 20, 1);
    carvePathLine(grid, 22, 31, 23, 20, 1);
    carvePathLine(grid, 10, 20, 30, 20, 1);
    carvePathLine(grid, 10, 19, 10, 9,  1);
    carvePathLine(grid, 23, 19, 23, 9,  1);
    carvePathLine(grid, 10, 9,  23, 9,  1);

    const gorgeProps = [
      { x: 8,  y: 5,  kind: "obsidian_spike" }, { x: 25, y: 5,  kind: "obsidian_spike" },
      { x: 14, y: 8,  kind: "brazier" },        { x: 19, y: 8,  kind: "brazier" },
      { x: 5,  y: 19, kind: "basalt_rock" },    { x: 27, y: 18, kind: "basalt_rock" }
    ];
    placeSolidProps(grid, [gorgeProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z4_to_z1", axis: "x",
      x: Z4_SW_TO_Z1.x, y: Z4_SW_TO_Z1.y, approachDy: -1,
      targetSectorIndex: 1, direction: "prev", kind: "piste",
      label: "⚒️ Avant-Poste Basaltique",
      destX: Z1_NORTH_TO_Z4.x, destY: Z1_NORTH_TO_Z4.y + 2, destDir: "down"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z4_to_z3", axis: "x",
      x: Z4_SOUTH_TO_Z3.x, y: Z4_SOUTH_TO_Z3.y, approachDy: -1,
      targetSectorIndex: 3, direction: "prev", kind: "piste",
      label: "🔥 Champs de Scories",
      destX: Z3_NORTH_TO_Z4.x, destY: Z3_NORTH_TO_Z4.y + 2, destDir: "down"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z4_to_z5", axis: "y",
      x: Z4_EAST_TO_Z5.x, y: Z4_EAST_TO_Z5.y, approachDx: -1,
      targetSectorIndex: 5, direction: "next", kind: "caldeira",
      label: "🌋 Caldeira Bouillonnante",
      destX: Z5_WN_TO_Z4.x + 2, destY: Z5_WN_TO_Z4.y, destDir: "right"
    });

    const startX = 22, startY = 30;
    const minibossSpot = { x: 17, y: 6 };
    const guardianChestSpot = { x: 17, y: 4 };
    const chestSpots = [
      { x: 8,  y: 8 },
      { x: 25, y: 8 },
      { x: 29, y: 29 }
    ];
    const poiSpots = [
      { x: 16, y: 21, type: "shrine" },
      { x: 4,  y: 29, type: "stele" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX + 1, y: startY },
      { x: Z4_SW_TO_Z1.x, y: Z4_SW_TO_Z1.y - 2 },    { x: Z4_SW_TO_Z1.x + 1, y: Z4_SW_TO_Z1.y - 2 },
      { x: Z4_EAST_TO_Z5.x - 2, y: Z4_EAST_TO_Z5.y }, { x: Z4_EAST_TO_Z5.x - 2, y: Z4_EAST_TO_Z5.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z4_SW_TO_Z1,    { x: Z4_SW_TO_Z1.x + 1, y: Z4_SW_TO_Z1.y },
      Z4_SOUTH_TO_Z3, { x: Z4_SOUTH_TO_Z3.x + 1, y: Z4_SOUTH_TO_Z3.y },
      Z4_EAST_TO_Z5,  { x: Z4_EAST_TO_Z5.x, y: Z4_EAST_TO_Z5.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Sentinelle d'Obsidienne",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 4, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_gorges", name: "Gorges d'Obsidienne",
        role: "overworld", kind: "ravine", icon: "🪨",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_gorges", themeHint: "volcan_gorges",
      subzones: Z4_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 2, sectorProgress: 0.60,
      allowForgeShard: true,
      landmarks: {
        lavafalls: [{ x0: 2, x1: 4, yTop: 6, yBot: 11 }, { x0: 29, x1: 31, yTop: 6, yBot: 11 }],
        gorgeProps
      }
    };
  }

  /* --- Z5 : CALDEIRA BOUILLONNANTE (38×38 — ARCHIPEL DE BASALTE SUR LAC DE LAVE) --- */
  function buildVolcanCaldeira(zone, rng) {
    const N = Z5_SIZE;
    const grid = createGrid(N, T_WALL);

    fillEllipse(grid, 19, 19, 16.5, 16.2, T_HAZARD);
    fillRect(grid, 1,  8,  8,  13, T_FLOOR);
    fillRect(grid, 1,  24, 8,  29, T_FLOOR);
    fillRect(grid, 30, 16, 36, 21, T_FLOOR);

    fillEllipse(grid, 19, 19, 5.2, 4.6, T_FLOOR);
    fillEllipse(grid, 19, 7,  5.2, 3.4, T_FLOOR);
    fillEllipse(grid, 13, 12, 3.8, 3.0, T_FLOOR);
    fillEllipse(grid, 13, 26, 3.8, 3.0, T_FLOOR);
    fillEllipse(grid, 28, 10, 3.8, 2.8, T_FLOOR);
    fillEllipse(grid, 26, 29, 4.6, 3.4, T_FLOOR);

    placeHBridge(grid, 8,  11, 11, 1);
    placeHBridge(grid, 8,  11, 26, 1);
    placeVBridge(grid, 15, 13, 18, 1);
    placeVBridge(grid, 15, 20, 25, 1);
    placeVBridge(grid, 19, 10, 15, 1);
    placeHBridge(grid, 23, 30, 19, 1);
    placeVBridge(grid, 30, 11, 16, 1);
    placeVBridge(grid, 23, 21, 27, 1);

    fillEllipse(grid, 19, 20, 3.0, 2.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 13, 26, 2.4, 1.8, T_GRASS, T_FLOOR);
    fillEllipse(grid, 26, 29, 3.0, 2.0, T_GRASS, T_FLOOR);
    fillEllipse(grid, 13, 12, 2.2, 1.6, T_GRASS, T_FLOOR);

    carvePathLine(grid, 2,  26, 7,  26, 1);
    carvePathLine(grid, 2,  10, 7,  10, 1);
    carvePathLine(grid, 31, 18, 35, 18, 1);

    const caldeiraProps = [
      { x: 17, y: 17, kind: "ruin_pillar" }, { x: 21, y: 17, kind: "ruin_pillar" },
      { x: 17, y: 21, kind: "ruin_pillar" }, { x: 21, y: 21, kind: "ruin_pillar" },
      { x: 11, y: 10, kind: "fumerolle" },   { x: 11, y: 28, kind: "fumerolle" },
      { x: 24, y: 31, kind: "fumerolle" },   { x: 26, y: 9,  kind: "obsidian_spike" },
      { x: 16, y: 6,  kind: "brazier" },     { x: 22, y: 6,  kind: "brazier" },
      { x: 33, y: 16, kind: "brazier" },     { x: 33, y: 21, kind: "brazier" }
    ];
    placeSolidProps(grid, [caldeiraProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z5_to_z3", axis: "y",
      x: Z5_WS_TO_Z3.x, y: Z5_WS_TO_Z3.y, approachDx: 1,
      targetSectorIndex: 3, direction: "prev", kind: "plateau",
      label: "🔥 Champs de Scories",
      destX: Z3_EAST_TO_Z5.x - 2, destY: Z3_EAST_TO_Z5.y, destDir: "left"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z5_to_z4", axis: "y",
      x: Z5_WN_TO_Z4.x, y: Z5_WN_TO_Z4.y, approachDx: 1,
      targetSectorIndex: 4, direction: "prev", kind: "ravine",
      label: "🪨 Gorges d'Obsidienne",
      destX: Z4_EAST_TO_Z5.x - 2, destY: Z4_EAST_TO_Z5.y, destDir: "left"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z5_to_z6", axis: "y",
      x: Z5_EAST_TO_Z6.x, y: Z5_EAST_TO_Z6.y, approachDx: -1,
      targetSectorIndex: 6, direction: "next", kind: "remparts",
      label: "🛡️ Remparts de Basalte",
      destX: Z6_WEST_TO_Z5.x + 2, destY: Z6_WEST_TO_Z5.y, destDir: "right"
    });

    const startX = 3, startY = 26;
    const minibossSpot = { x: 19, y: 7 };
    const guardianChestSpot = { x: 19, y: 5 };
    const chestSpots = [
      { x: 28, y: 10 },
      { x: 27, y: 29 },
      { x: 5,  y: 12 }
    ];
    const poiSpots = [
      { x: 19, y: 19, type: "stele" },
      { x: 25, y: 28, type: "shrine" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX, y: startY + 1 },
      { x: Z5_WN_TO_Z4.x + 2, y: Z5_WN_TO_Z4.y },     { x: Z5_WN_TO_Z4.x + 2, y: Z5_WN_TO_Z4.y + 1 },
      { x: Z5_EAST_TO_Z6.x - 2, y: Z5_EAST_TO_Z6.y }, { x: Z5_EAST_TO_Z6.x - 2, y: Z5_EAST_TO_Z6.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z5_WS_TO_Z3,   { x: Z5_WS_TO_Z3.x, y: Z5_WS_TO_Z3.y + 1 },
      Z5_WN_TO_Z4,   { x: Z5_WN_TO_Z4.x, y: Z5_WN_TO_Z4.y + 1 },
      Z5_EAST_TO_Z6, { x: Z5_EAST_TO_Z6.x, y: Z5_EAST_TO_Z6.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Archonte des Fumerolles",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 5, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_caldeira", name: "Caldeira Bouillonnante",
        role: "overworld", kind: "caldeira", icon: "🌋",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_caldeira", themeHint: "volcan_caldeira",
      subzones: Z5_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 3, sectorProgress: 0.72,
      allowForgeShard: true,
      landmarks: { caldeiraProps }
    };
  }

  /* --- Z6 : REMPARTS DE BASALTE (36×36 — CITADELLE PRÉ-BOSS & BIVOUAC AVANCÉ) --- */
  function buildVolcanRemparts(zone, rng) {
    const N = Z6_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 2,  2,  33, 33, T_FLOOR);
    fillRect(grid, 1,  16, 6,  21, T_FLOOR);
    fillRect(grid, 30, 16, 34, 21, T_FLOOR);

    fillRect(grid, 13, 12, 23, 24, T_HAZARD);
    fillRect(grid, 16, 16, 20, 20, T_FLOOR);
    placeHBridge(grid, 12, 16, 18, 1);
    placeHBridge(grid, 20, 24, 18, 1);
    placeVBridge(grid, 18, 11, 16, 1);
    placeVBridge(grid, 18, 20, 25, 1);

    fillEllipse(grid, 8,  28, 3.8, 2.8, T_GRASS, T_FLOOR);
    fillEllipse(grid, 26, 7,  3.8, 2.6, T_GRASS, T_FLOOR);
    fillEllipse(grid, 18, 30, 3.4, 2.2, T_GRASS, T_FLOOR);

    carvePathLine(grid, 2,  18, 12, 18, 1);
    carvePathLine(grid, 24, 18, 33, 18, 1);
    carvePathLine(grid, 7,  17, 7,  11, 1);
    carvePathLine(grid, 18, 6,  18, 11, 1);
    carvePathLine(grid, 18, 25, 18, 30, 1);

    fillRect(grid, 3,  3,  9,  7,  T_WALL);
    fillRect(grid, 26, 28, 32, 32, T_WALL);

    const campSpot = { x: 7, y: 11 };
    grid[campSpot.y][campSpot.x] = T_CAMP;

    const rampartProps = [
      { x: 9,  y: 15, kind: "obsidian_pillar" }, { x: 9,  y: 21, kind: "obsidian_pillar" },
      { x: 11, y: 15, kind: "brazier" },         { x: 11, y: 21, kind: "brazier" },
      { x: 25, y: 15, kind: "brazier" },         { x: 25, y: 21, kind: "brazier" },
      { x: 28, y: 15, kind: "obsidian_pillar" }, { x: 28, y: 21, kind: "obsidian_pillar" },
      { x: 31, y: 15, kind: "brazier" },         { x: 31, y: 21, kind: "brazier" },
      { x: 15, y: 5,  kind: "brazier" },         { x: 21, y: 5,  kind: "brazier" }
    ];
    placeSolidProps(grid, [rampartProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z6_to_z5", axis: "y",
      x: Z6_WEST_TO_Z5.x, y: Z6_WEST_TO_Z5.y, approachDx: 1,
      targetSectorIndex: 5, direction: "prev", kind: "caldeira",
      label: "🌋 Caldeira Bouillonnante",
      destX: Z5_EAST_TO_Z6.x - 2, destY: Z5_EAST_TO_Z6.y, destDir: "left"
    });
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z6_to_z7", axis: "y",
      x: Z6_EAST_TO_Z7.x, y: Z6_EAST_TO_Z7.y, approachDx: -1,
      targetSectorIndex: 7, direction: "next", kind: "sanctuaire",
      label: "👑 Cœur du Cratère",
      destX: Z7_WEST_TO_Z6.x + 2, destY: Z7_WEST_TO_Z6.y, destDir: "right"
    });

    const startX = 3, startY = 18;
    const minibossSpot = { x: 18, y: 6 };
    const guardianChestSpot = { x: 18, y: 4 };
    const chestSpots = [
      { x: 30, y: 5 },
      { x: 6,  y: 31 },
      { x: 22, y: 31 }
    ];
    const poiSpots = [
      { x: 18, y: 18, type: "stele" },
      { x: 10, y: 10, type: "shrine" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX, y: startY + 1 },
      { x: Z6_EAST_TO_Z7.x - 2, y: Z6_EAST_TO_Z7.y }, { x: Z6_EAST_TO_Z7.x - 2, y: Z6_EAST_TO_Z7.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      campSpot,
      Z6_WEST_TO_Z5, { x: Z6_WEST_TO_Z5.x, y: Z6_WEST_TO_Z5.y + 1 },
      Z6_EAST_TO_Z7, { x: Z6_EAST_TO_Z7.x, y: Z6_EAST_TO_Z7.y + 1 },
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: true, minibossName: "Gardien des Remparts",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      passages,
      sectorMeta: {
        sectorIndex: 6, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_remparts", name: "Remparts de Basalte",
        role: "overworld", kind: "remparts", icon: "🛡️",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_remparts", themeHint: "volcan_remparts",
      subzones: Z6_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 4, sectorProgress: 0.85,
      allowForgeShard: true,
      landmarks: {
        campSpot,
        bastions: AREA_ROCKY_RECTS.volcan_remparts,
        rampartProps
      }
    };
  }

  /* --- Z7 : CŒUR DU CRATÈRE (28×28 — DOUVE MAGMA, ENCEINTE BASALTE & BOSS MAGMA_BRUTE) --- */
  function buildVolcanCratere(zone, rng) {
    const N = Z7_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 2, 2, 25, 25, T_HAZARD);
    fillRect(grid, 1, 11, 3, 16, T_FLOOR);
    fillRect(grid, 2, 13, 3, 14, T_PATH);

    fillRect(grid, 7, 4, 23, 23, T_WALL);
    fillRect(grid, 8, 5, 22, 22, T_FLOOR);
    fillRect(grid, 4, 13, 7, 14, T_BRIDGE);

    fillRect(grid, 8,  13, 15, 14, T_PATH);
    fillRect(grid, 15, 11, 20, 16, T_PATH);
    fillRect(grid, 11, 7,  12, 20, T_PATH);
    fillRect(grid, 14, 6,  17, 7,  T_GRASS);
    fillRect(grid, 14, 20, 17, 21, T_GRASS);

    const bossX = 18, bossY = 13;
    grid[bossY][bossX] = T_ALTAR;

    const craterProps = [
      { x: 2,  y: 11, kind: "brazier" },         { x: 2,  y: 16, kind: "brazier" },
      { x: 10, y: 11, kind: "brazier" },         { x: 10, y: 16, kind: "brazier" },
      { x: 13, y: 11, kind: "obsidian_pillar" }, { x: 13, y: 16, kind: "obsidian_pillar" },
      { x: 16, y: 9,  kind: "obsidian_pillar" }, { x: 16, y: 18, kind: "obsidian_pillar" },
      { x: 20, y: 9,  kind: "brazier" },         { x: 20, y: 18, kind: "brazier" },
      { x: 21, y: 12, kind: "brazier" },         { x: 21, y: 15, kind: "brazier" }
    ];
    placeSolidProps(grid, [craterProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z7_to_z6", axis: "y",
      x: Z7_WEST_TO_Z6.x, y: Z7_WEST_TO_Z6.y, approachDx: 1,
      targetSectorIndex: 6, direction: "prev", kind: "remparts",
      label: "🛡️ Remparts de Basalte",
      destX: Z6_EAST_TO_Z7.x - 2, destY: Z6_EAST_TO_Z7.y, destDir: "left"
    });

    const startX = 3, startY = 13;
    const chestSpots = [
      { x: 9,  y: 6 },
      { x: 9,  y: 21 },
      { x: 21, y: 6 }
    ];
    const poiSpots = [
      { x: 12, y: 7,  type: "stele" },
      { x: 21, y: 21, type: "shrine" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX, y: startY + 1 },
      ...chestSpots, ...poiSpots
    ], T_FLOOR);
    grid[bossY][bossX] = T_ALTAR;

    const targets = [
      Z7_WEST_TO_Z6, { x: Z7_WEST_TO_Z6.x, y: Z7_WEST_TO_Z6.y + 1 },
      { x: bossX, y: bossY },
      ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX, bossY, hasBoss: true, bossId: "magma_brute",
      hasMiniboss: false, minibossSpot: null, guardianChestSpot: null,
      chestSpots, poiSpots, passages,
      sectorMeta: {
        sectorIndex: 7, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_cratere", name: "Cœur du Cratère",
        role: "boss", kind: "sanctuaire", icon: "👑",
        hasBoss: true, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "volcan_cratere", themeHint: "volcan_cratere",
      subzones: Z7_SUBZONES,
      patrolCount: 3, chestCount: 3, levelShift: 4, sectorProgress: 1.0,
      allowForgeShard: true,
      landmarks: {
        moatRect: { x0: 2, y0: 2, x1: 25, y1: 25 },
        sanctuaryEnclosure: { x0: 7, y0: 4, x1: 23, y1: 23, gateX: 7, gateY0: 13, gateY1: 14 },
        altarSpot: { x: bossX, y: bossY, bossId: "magma_brute" },
        craterProps
      }
    };
  }

  /* --- Z8 : FORGE DES CENDRES (22×22 — ANNEXE INTÉRIEURE DU REFUGE DES PROSPECTEURS) --- */
  function buildVolcanForge(zone, rng) {
    const N = Z8_SIZE;
    const grid = createGrid(N, T_WALL);

    fillRect(grid, 2, 3, 19, 18, T_FLOOR);
    fillRect(grid, 9, 8, 12, 18, T_PATH);
    fillRect(grid, 4, 11, 17, 12, T_PATH);

    fillRect(grid, 9,  3, 12, 4, T_WALL);
    fillRect(grid, 14, 3, 14, 6, T_WALL);

    const forgeProps = [
      { x: 8,  y: 3,  kind: "bellows" },      { x: 13, y: 3,  kind: "quench_trough" },
      { x: 3,  y: 3,  kind: "weapon_rack" },  { x: 4,  y: 3,  kind: "weapon_rack" },
      { x: 5,  y: 3,  kind: "tool_rack" },    { x: 2,  y: 13, kind: "tool_rack" },
      { x: 2,  y: 6,  kind: "workbench" },    { x: 2,  y: 7,  kind: "workbench" },
      { x: 2,  y: 8,  kind: "workbench" },    { x: 4,  y: 14, kind: "workbench" },
      { x: 5,  y: 14, kind: "workbench" },
      { x: 5,  y: 7,  kind: "anvil" },        { x: 7,  y: 7,  kind: "anvil" },
      { x: 2,  y: 17, kind: "ore_crate" },    { x: 2,  y: 18, kind: "ore_crate" },
      { x: 3,  y: 18, kind: "ore_crate" },
      { x: 18, y: 3,  kind: "bunk" },         { x: 19, y: 3,  kind: "bunk" },
      { x: 18, y: 5,  kind: "bunk" },         { x: 19, y: 5,  kind: "bunk" },
      { x: 18, y: 7,  kind: "bunk" },         { x: 19, y: 7,  kind: "bunk" },
      { x: 16, y: 14, kind: "map_table" },    { x: 17, y: 14, kind: "map_table" },
      { x: 19, y: 13, kind: "supply_rack" },  { x: 19, y: 17, kind: "supply_rack" },
      { x: 19, y: 18, kind: "supply_rack" },
      { x: 7,  y: 18, kind: "brazier" },      { x: 14, y: 18, kind: "brazier" }
    ];
    placeSolidProps(grid, [forgeProps]);
    sealOuterBorder(grid);

    const passages = [];
    pushDualPassage(grid, passages, {
      id: "passage_volcan_z8_to_z1", axis: "x",
      x: Z8_EXIT.x, y: Z8_EXIT.y, approachDy: -1,
      targetSectorIndex: 1, direction: "prev", kind: "door_exit",
      label: "⚒️ Avant-Poste Basaltique",
      destX: Z1_FORGE_DOOR.x, destY: Z1_FORGE_DOOR.y + 2, destDir: "down"
    });

    const startX = 10, startY = 17;
    const chestSpots = [
      { x: 6,  y: 4 },
      { x: 16, y: 4 },
      { x: 3,  y: 15 }
    ];
    const poiSpots = [
      { x: 10, y: 6,  type: "shrine" },
      { x: 16, y: 15, type: "stele" }
    ];
    clearSpots(grid, [
      { x: startX, y: startY }, { x: startX + 1, y: startY },
      { x: Z8_EXIT.x, y: Z8_EXIT.y - 1 }, { x: Z8_EXIT.x + 1, y: Z8_EXIT.y - 1 },
      ...chestSpots, ...poiSpots
    ], T_FLOOR);

    const targets = [
      Z8_EXIT, { x: Z8_EXIT.x + 1, y: Z8_EXIT.y },
      ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    pruneIsolatedWalkablePockets(grid, startX, startY);

    return {
      mapSize: N, grid, startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      hasMiniboss: false, minibossSpot: null, guardianChestSpot: null,
      chestSpots, poiSpots, passages,
      sectorMeta: {
        sectorIndex: 8, sectorCount: VOLCAN_AREAS.length,
        id: "volcan_forge", name: "Forge des Cendres",
        role: "annex", kind: "interieur", icon: "🔥",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "volcan_forge", themeHint: "volcan_forge",
      subzones: Z8_SUBZONES,
      patrolCount: 0, chestCount: 3, levelShift: 1, sectorProgress: 0.28,
      allowForgeShard: true,
      landmarks: {
        furnaceRect: { x0: 9, y0: 3, x1: 12, y1: 4 },
        partitionWall: { x0: 14, y0: 3, x1: 14, y1: 6 },
        npcSpots: [
          { id: "forgeron_volcan", name: "Maître-Forgeron Brann", role: "smith", x: 6, y: 9, dir: "down" },
          { id: "prospectrice_volcan", name: "Cheffe Prospectrice Ysolde", role: "prospector", x: 15, y: 14, dir: "left" }
        ],
        prospectorNotes: [
          { x: 16, y: 15, title: "Relevés des Prospecteurs — Caldeira & Cratère" },
          { x: 10, y: 6,  title: "Registre du Grand Fourneau d'Obsidienne" }
        ],
        forgeProps
      }
    };
  }

  function findSubzoneAt(areaIndex, x, y) {
    const map = [
      Z0_SUBZONES, Z1_SUBZONES, Z2_SUBZONES, Z3_SUBZONES, Z4_SUBZONES,
      Z5_SUBZONES, Z6_SUBZONES, Z7_SUBZONES, Z8_SUBZONES
    ];
    const list = map[areaIndex | 0] || Z0_SUBZONES;
    for (const sz of list) {
      const b = sz.bounds;
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return sz;
    }
    return list[list.length - 1] || null;
  }

  function buildArea(areaIndex, zone, rng) {
    const idx = areaIndex | 0;
    if (idx === 1) return buildVolcanAvantPoste(zone, rng);
    if (idx === 2) return buildVolcanBoyau(zone, rng);
    if (idx === 3) return buildVolcanScories(zone, rng);
    if (idx === 4) return buildVolcanGorges(zone, rng);
    if (idx === 5) return buildVolcanCaldeira(zone, rng);
    if (idx === 6) return buildVolcanRemparts(zone, rng);
    if (idx === 7) return buildVolcanCratere(zone, rng);
    if (idx === 8) return buildVolcanForge(zone, rng);
    return buildVolcanPied(zone, rng);
  }

  window._WE.CONNECTED_BIOMES.volcan = {
    zoneId: "volcan",
    areas: VOLCAN_AREAS,
    buildArea,
    findSubzoneAt,
    isAreaRockyWall,
    isLavaTubeEntranceTile,
    AREA_ROCKY_RECTS,
    Z0_NORTH_TO_Z1, Z0_SOUTH_TO_Z2, Z0_EAST_TO_Z3,
    Z1_SOUTH_TO_Z0, Z1_EAST_TO_Z3, Z1_NORTH_TO_Z4, Z1_FORGE_DOOR,
    Z2_SOUTH_TO_Z0,
    Z3_WS_TO_Z0, Z3_WN_TO_Z1, Z3_NORTH_TO_Z4, Z3_EAST_TO_Z5,
    Z4_SW_TO_Z1, Z4_SOUTH_TO_Z3, Z4_EAST_TO_Z5,
    Z5_WS_TO_Z3, Z5_WN_TO_Z4, Z5_EAST_TO_Z6,
    Z6_WEST_TO_Z5, Z6_EAST_TO_Z7,
    Z7_WEST_TO_Z6,
    Z8_EXIT
  };
})();
