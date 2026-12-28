/* ============================================================================
   BIOME 3 — MARAIS BRUMEUX (7 ZONES CONNECTÉES EN BOUCLE — v61)
     Z0 Lisière des Brumes       (44×44, entrée Ouest, lagune centrale, 3 sorties),
     Z1 Tourbière aux Roseaux    (34×34, archipel d'îlots & passerelles, Cabane NE → Z6),
     Z2 Crypte des Vases         (28×28, annexe souterraine inondée 3 salles, ponts),
     Z3 Marécage des Cyprès      (44×44, grand marais boisé, ruines noyées, 4 sorties),
     Z4 Ravine des Sources Noires(32×32, falaises de tourbe, rivière sombre & autel),
     Z5 Sanctuaire des Marais    (26×26, îlot rituel Boss Venom_Coil, douve & pont),
     Z6 Cabane du Batelier       (22×22, intérieur rustique sur pilotis relié à Z1).
   ============================================================================ */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const Z0_SIZE = 44;
  const Z1_SIZE = 34;
  const Z2_SIZE = 28;
  const Z3_SIZE = 44;
  const Z4_SIZE = 32;
  const Z5_SIZE = 26;
  const Z6_SIZE = 22;

  // Pivots bidirectionnels (cohérents boussole)
  const Z0_NORTH_TO_Z1 = { x: 20, y: 1 };
  const Z0_SOUTH_TO_Z2 = { x: 14, y: 35 };
  const Z0_EAST_TO_Z3  = { x: 42, y: 22 };

  const Z1_SOUTH_TO_Z0 = { x: 16, y: 32 };
  const Z1_EAST_TO_Z3  = { x: 32, y: 20 };
  const Z1_NORTH_TO_Z4 = { x: 16, y: 1 };
  const Z1_CABIN_DOOR  = { x: 23, y: 10 }; // Double porte (23,10) & (24,10)

  const Z2_SOUTH_TO_Z0 = { x: 14, y: 25 };

  const Z3_WS_TO_Z0    = { x: 1,  y: 26 };
  const Z3_WN_TO_Z1    = { x: 1,  y: 8 };
  const Z3_NORTH_TO_Z4 = { x: 22, y: 1 };
  const Z3_EAST_TO_Z5  = { x: 42, y: 22 };

  const Z4_SOUTH_TO_Z3 = { x: 16, y: 30 };
  const Z4_WEST_TO_Z1  = { x: 1,  y: 22 };

  const Z5_WEST_TO_Z3  = { x: 1,  y: 13 };

  const Z6_EXIT        = { x: 10, y: 19 }; // Double sortie (10,19) & (11,19)

  // Reliefs rocheux / falaises de tourbe (source de vérité pour le rendu)
  const AREA_ROCKY_RECTS = {
    marais_lisiere: [
      // Promontoire rocheux irrégulier et asymétrique mais propre (bouche 14,35 ; chaque palier >= 2 cases de large)
      [10, 30, 11, 33], // Épaulement Ouest en retrait Nord (y=30..31 plateau, y=32..33 paroi)
      [12, 28, 13, 35], // Crête Nord-Ouest dominante (y=28..33 plateau, y=34..35 paroi)
      [14, 29, 16, 35], // Massif central face grotte décalé (y=29..33 plateau, y=34..35 paroi)
      [17, 31, 19, 34], // Queue rocheuse Est abaissée & allongée (y=31..32 plateau, y=33..34 paroi)
      [35, 3,  41, 6]   // Éperon rocheux Nord-Est (plateau + falaise 2-cases)
    ],
    marais_ravine: [
      // Grande Falaise Nord continue en cirque (massifs cascades NW/NE + épaulements + falaise centrale derrière le Miniboss)
      [0,  0,  6,  11], // Massif Cascade Ouest (sommet y=0..5, haute chute y=6..7, bassin y=8..9, grande chute y=10..11)
      [7,  0,  8,   4], // Épaulement rocheux Nord-Ouest (y=0..2 plateau, y=3..4 paroi 2-cases)
      [9,  0, 22,   3], // Grande Falaise Centrale derrière le Miniboss (y=0..1 plateau, y=2..3 paroi 2-cases)
      [23, 0, 24,   4], // Épaulement rocheux Nord-Est (y=0..2 plateau, y=3..4 paroi 2-cases)
      [25, 0, 31,  11]  // Massif Cascade Est (sommet y=0..5, haute chute y=6..7, bassin y=8..9, grande chute y=10..11)
    ]
  };

  function isAreaRockyWall(themeHint, r, c) {
    const rects = AREA_ROCKY_RECTS[themeHint || "marais_lisiere"];
    if (!rects) return false;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3]) return true;
    }
    return false;
  }

  function isCryptEntranceTile(r, c) {
    return r >= 34 && r <= 35 && c >= 13 && c <= 15;
  }

  const MARAIS_AREAS = [
    {
      id: "marais_lisiere",
      name: "Lisière des Brumes",
      role: "overworld",
      kind: "sentier",
      icon: "🌫️",
      hasBoss: false,
      isAnnex: false,
      sub: "Entrée Ouest, lagune centrale, accès Tourbière (N), Crypte (S) et Cyprès (E)",
      hint: "Suivez les passerelles vers la Tourbière (N), la Crypte (S) ou le Marécage (E)."
    },
    {
      id: "marais_tourbiere",
      name: "Tourbière aux Roseaux",
      role: "overworld",
      kind: "passerelle",
      icon: "🌾",
      hasBoss: false,
      isAnnex: false,
      sub: "Archipel d'îlots boueux, pontons de bois et Maison de la Sorcière",
      hint: "Explorez la Maison de la Sorcière (NE), rejoignez la Ravine (N) ou le Marécage (E)."
    },
    {
      id: "marais_crypte",
      name: "Crypte des Vases",
      role: "annex",
      kind: "galerie",
      icon: "🕳️",
      hasBoss: false,
      isAnnex: true,
      sub: "Caverne inondée et tombeaux engloutis sous la Lisière",
      hint: "Traversez les bassins souterrains pour dénicher le coffre du Gardien."
    },
    {
      id: "marais_cypres",
      name: "Marécage des Cyprès",
      role: "overworld",
      kind: "passerelle",
      icon: "🪵",
      hasBoss: false,
      isAnnex: false,
      sub: "Grand marais boisé, ruines englouties et croisement vers le Sanctuaire",
      hint: "Empruntez les pontons vers le Sanctuaire (E) ou la Ravine des Sources (N)."
    },
    {
      id: "marais_ravine",
      name: "Ravine des Sources Noires",
      role: "overworld",
      kind: "ravine",
      icon: "💧",
      hasBoss: false,
      isAnnex: false,
      sub: "Gorge de tourbe, sources bouillonnantes et stèle ancienne",
      hint: "Franchissez la rivière sombre pour atteindre le plateau des Sources."
    },
    {
      id: "marais_sanctuaire",
      name: "Sanctuaire des Marais",
      role: "boss",
      kind: "sanctuaire",
      icon: "🐍",
      hasBoss: true,
      isAnnex: false,
      sub: "Crypte engloutie ceinte d'eaux sombres où veille le Serpent-Venin",
      hint: "Franchissez le pont et pénétrez dans la crypte pour défier le Boss."
    },
    {
      id: "marais_cabane",
      name: "Maison de la Sorcière",
      role: "annex",
      kind: "cabane",
      icon: "🏚️",
      hasBoss: false,
      isAnnex: true,
      sub: "Antre lugubre d'alchimie noire, chaudron fumant et trésors occultes",
      hint: "Fouillez l'antre de la sorcière puis empruntez la double porte Sud pour sortir."
    }
  ];

  // Sous-zones (bannière HUD & variation de niveau)
  const Z0_SUBZONES = [
    { id: "camp_brumes",   name: "Camp de la Lisière",  icon: "⛺", lvOffset: 0, bounds: { x0: 1,  y0: 16, x1: 12, y1: 28 } },
    { id: "lagune_cent",   name: "Lagune Murmurante",   icon: "💧", lvOffset: 0, bounds: { x0: 13, y0: 13, x1: 31, y1: 31 } },
    { id: "passe_nord",    name: "Passe aux Roseaux",   icon: "🌾", lvOffset: 1, bounds: { x0: 12, y0: 1,  x1: 32, y1: 12 } },
    { id: "bouche_crypte", name: "Bouche de la Crypte", icon: "🕳️", lvOffset: 1, bounds: { x0: 6,  y0: 32, x1: 24, y1: 42 } },
    { id: "est_brumes",    name: "Berges Orientales",   icon: "🌫️", lvOffset: 1, bounds: { x0: 32, y0: 1,  x1: 42, y1: 42 } }
  ];
  const Z1_SUBZONES = [
    { id: "ilot_cabane",   name: "Clairière de la Sorcière", icon: "🏚️", lvOffset: 1, bounds: { x0: 18, y0: 2,  x1: 32, y1: 15 } },
    { id: "ilot_roseaux",  name: "Îlot des Roseaux",    icon: "🌾", lvOffset: 1, bounds: { x0: 2,  y0: 2,  x1: 17, y1: 16 } },
    { id: "pontons_sud",   name: "Pontons de Tourbe",   icon: "🪵", lvOffset: 1, bounds: { x0: 2,  y0: 17, x1: 32, y1: 32 } }
  ];
  const Z2_SUBZONES = [
    { id: "vestibule",     name: "Seuil de la Crypte",  icon: "🕳️", lvOffset: 1, bounds: { x0: 7,  y0: 19, x1: 20, y1: 26 } },
    { id: "salle_vases",   name: "Bassin des Vases",    icon: "💧", lvOffset: 2, bounds: { x0: 3,  y0: 3,  x1: 13, y1: 18 } },
    { id: "caveau_sud",    name: "Caveau du Gardien",   icon: "🔥", lvOffset: 2, bounds: { x0: 14, y0: 3,  x1: 24, y1: 18 } }
  ];
  const Z3_SUBZONES = [
    { id: "ruines_noyees", name: "Cimetière Englouti",  icon: "🪦", lvOffset: 2, bounds: { x0: 14, y0: 12, x1: 31, y1: 30 } },
    { id: "cypres_nord",   name: "Bosquet des Cyprès",  icon: "🪵", lvOffset: 2, bounds: { x0: 2,  y0: 1,  x1: 42, y1: 11 } },
    { id: "cypres_sud",    name: "Fondrière Sud",       icon: "🌫️", lvOffset: 2, bounds: { x0: 2,  y0: 31, x1: 42, y1: 42 } },
    { id: "marais_est",    name: "Chaussée du Sanctuaire", icon: "🐍", lvOffset: 2, bounds: { x0: 32, y0: 12, x1: 42, y1: 30 } },
    { id: "marais_ouest",  name: "Passerelle Ouest",    icon: "🌾", lvOffset: 1, bounds: { x0: 1,  y0: 12, x1: 13, y1: 30 } }
  ];
  const Z4_SUBZONES = [
    { id: "sources_nord",  name: "Plateau des Sources", icon: "💧", lvOffset: 2, bounds: { x0: 2,  y0: 2,  x1: 29, y1: 11 } },
    { id: "riviere_noire", name: "Rivière Sombre",      icon: "🌊", lvOffset: 2, bounds: { x0: 2,  y0: 12, x1: 29, y1: 18 } },
    { id: "gorge_sud",     name: "Versant des Brumes",  icon: "🌫️", lvOffset: 2, bounds: { x0: 2,  y0: 19, x1: 29, y1: 30 } }
  ];
  const Z5_SUBZONES = [
    { id: "parvis_pont",   name: "Pont Cérémoniel",     icon: "🪵", lvOffset: 2, bounds: { x0: 1,  y0: 8,  x1: 10, y1: 18 } },
    { id: "autel_marais",  name: "Crypte du Serpent-Venin", icon: "👑", lvOffset: 3, bounds: { x0: 11, y0: 4,  x1: 23, y1: 21 } }
  ];
  const Z6_SUBZONES = [
    { id: "cabane_salle",  name: "Antre de la Sorcière", icon: "🏚️", lvOffset: 2, bounds: { x0: 1,  y0: 1,  x1: 20, y1: 20 } }
  ];

  // Utilitaires grille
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
  function paintRoad(grid, points, width = 2, tile = T_PATH, bridgeOverWater = true) {
    const n = grid.length;
    const half = Math.floor((width - 1) / 2);
    for (let i = 0; i < points.length - 1; i++) {
      let x = points[i][0], y = points[i][1];
      const tx = points[i + 1][0], ty = points[i + 1][1];
      const steps = Math.max(Math.abs(tx - x), Math.abs(ty - y)) * 2 + 1;
      for (let s = 0; s <= steps; s++) {
        const t = steps > 0 ? s / steps : 1;
        const cx = Math.round(x + (tx - x) * t);
        const cy = Math.round(y + (ty - y) * t);
        for (let dy = -half; dy <= width - 1 - half; dy++) {
          for (let dx = -half; dx <= width - 1 - half; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 1 || ny < 1 || nx >= n - 1 || ny >= n - 1) continue;
            const cur = grid[ny][nx];
            if (cur === T_HAZARD) {
              if (bridgeOverWater) grid[ny][nx] = T_BRIDGE;
            } else if (cur !== T_BRIDGE && cur !== T_PASSAGE && cur !== T_CAMP && cur !== T_ALTAR) {
              grid[ny][nx] = tile;
            }
          }
        }
      }
    }
  }
  function scatterGrassPatches(grid, patches, rng) {
    const n = grid.length;
    for (const p of patches) {
      const { cx, cy, rx, ry, density = 0.78 } = p;
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(n - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(n - 3, Math.ceil(cx + rx)); x++) {
          const dx = (x - cx) / Math.max(0.5, rx);
          const dy = (y - cy) / Math.max(0.5, ry);
          if (dx * dx + dy * dy <= 1.0 && grid[y][x] === T_FLOOR && rng() < density) {
            grid[y][x] = T_GRASS;
          }
        }
      }
    }
  }
  function clearSpots(grid, spots, tile = T_FLOOR) {
    for (const s of spots) {
      if (!s) continue;
      if (inBounds(grid, s.x, s.y, 1) && (grid[s.y][s.x] === T_GRASS || grid[s.y][s.x] === T_WALL)) {
        grid[s.y][s.x] = tile;
      }
    }
  }
  function placeSolidProps(grid, lists) {
    for (let i = 0; i < lists.length; i++) {
      const list = lists[i];
      if (!list) continue;
      for (let j = 0; j < list.length; j++) {
        const pt = list[j];
        if (inBounds(grid, pt.x, pt.y, 1) && grid[pt.y][pt.x] !== T_CAMP && grid[pt.y][pt.x] !== T_PASSAGE && grid[pt.y][pt.x] !== T_ALTAR) {
          grid[pt.y][pt.x] = T_WALL;
        }
      }
    }
  }
  function makeGatePosts(grid, defs) {
    const out = [];
    for (let i = 0; i < defs.length; i++) {
      const d = defs[i];
      if (d.dir === "north" || d.dir === "south") {
        out.push({ x: d.x - 1, y: d.y, dir: d.dir });
        out.push({ x: d.x + 2, y: d.y, dir: d.dir });
      } else {
        out.push({ x: d.x, y: d.y - 1, dir: d.dir });
        out.push({ x: d.x, y: d.y + 2, dir: d.dir });
      }
    }
    placeSolidProps(grid, [out]);
    return out;
  }
  function pushDualPassage(passages, base, dx2, dy2, ddx2, ddy2) {
    passages.push(base);
    passages.push({
      id: base.id + "_b",
      x: base.x + dx2, y: base.y + dy2,
      targetSectorIndex: base.targetSectorIndex, direction: base.direction, kind: base.kind,
      label: base.label,
      destX: base.destX + (ddx2 || 0), destY: base.destY + (ddy2 || 0), destDir: base.destDir
    });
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
    const path = findPath(grid, sx, sy, gx, gy);
    if (path && path.length > 0) return true;
    let x = sx, y = sy;
    while (x !== gx || y !== gy) {
      if (Math.abs(gx - x) >= Math.abs(gy - y)) x += Math.sign(gx - x);
      else y += Math.sign(gy - y);
      if (inBounds(grid, x, y, 1)) {
        const cur = grid[y][x];
        if (cur === T_WALL) grid[y][x] = fallbackTile;
        else if (cur === T_HAZARD) grid[y][x] = T_BRIDGE;
      }
    }
    return true;
  }

  /* ==========================================================================
     Z0 : LISIÈRE DES BRUMES (44×44)
     ========================================================================== */
  function buildMaraisLisiere(zone, rng) {
    const N = Z0_SIZE;
    const grid = createGrid(N, T_WALL);

    // Clairières organiques de tourbe reliées
    fillEllipse(grid, 9, 22, 7.5, 9.5, T_FLOOR);    // Camp Ouest
    fillEllipse(grid, 22, 10, 10.5, 7.5, T_FLOOR);  // Plateau Nord (vers Z1)
    fillEllipse(grid, 22, 22, 13.5, 11.5, T_FLOOR); // Grand bassin central
    fillEllipse(grid, 35, 22, 7.5, 10.5, T_FLOOR);  // Berges Est (vers Z3)
    fillEllipse(grid, 14, 36, 9.2, 5.2, T_FLOOR);   // Esplanade Sud face à la bouche de la Crypte
    fillEllipse(grid, 33, 35, 7.0, 5.5, T_FLOOR);   // Îlot Miniboss SE
    fillEllipse(grid, 10, 9,  5.5, 5.0, T_FLOOR);   // Clairière NO

    // Grande lagune centrale & bras marécageux
    fillEllipse(grid, 22, 22, 7.5, 5.5, T_HAZARD);
    fillEllipse(grid, 29, 27, 4.0, 3.5, T_HAZARD);
    fillEllipse(grid, 15, 15, 3.5, 2.5, T_HAZARD);
    fillEllipse(grid, 31, 13, 3.5, 2.8, T_HAZARD);
    // Îlot central dans la lagune (coffre + stèle)
    fillEllipse(grid, 22, 22, 3.2, 2.4, T_FLOOR);

    // Bosquets de cyprès morts intérieurs (îlots T_WALL pour relief)
    fillEllipse(grid, 30, 8,  2.2, 1.8, T_WALL);
    fillEllipse(grid, 36, 14, 1.8, 1.8, T_WALL);
    fillEllipse(grid, 8,  14, 1.8, 1.6, T_WALL);

    // Promontoire rocheux propre de la Crypte (sans arbres collés aux parois ni au chemin Ouest c=8..9) + éperon NE
    for (let rr = 28; rr <= 35; rr++) {
      for (let cc = 10; cc <= 19; cc++) {
        if (isAreaRockyWall("marais_lisiere", rr, cc)) grid[rr][cc] = T_WALL;
      }
    }
    fillRect(grid, 35, 3,  41, 6,  T_WALL);
    // Ouverture propre 2-cases vers le passage Nord (20..21,1) et Est (42,21..22)
    fillRect(grid, 19, 1, 22, 5, T_FLOOR);
    fillRect(grid, 39, 20, 42, 23, T_FLOOR);

    // Sentiers de boue sur terre uniquement (pontons posés en rectangles stricts 2-cases)
    paintRoad(grid, [[4, 21], [14, 21]], 2, T_PATH, false);
    paintRoad(grid, [[20, 21], [24, 21]], 2, T_PATH, false);
    paintRoad(grid, [[30, 21], [42, 21]], 2, T_PATH, false);
    paintRoad(grid, [[20, 1], [20, 10], [21, 15]], 2, T_PATH, false);
    // Contournement Ouest puis approche face Nord devant la gueule de la Crypte (14,35)
    paintRoad(grid, [[8, 22], [8, 29], [8, 38], [14, 38], [14, 36]], 2, T_PATH, false);
    paintRoad(grid, [[14, 38], [22, 38], [27, 35], [33, 35]], 2, T_PATH, false);
    paintRoad(grid, [[22, 28], [24, 34], [33, 35]], 2, T_PATH, false);
    paintRoad(grid, [[20, 9], [10, 9]], 1, T_PATH, false);
    // Accès sec vers l'anse Nord-Est (coffre 35,10)
    fillEllipse(grid, 35, 10, 3.2, 2.2, T_FLOOR);

    // Garantir l'intégrité du promontoire rocheux + dégagement total du pourtour et du chemin Ouest (c=8..9)
    for (let rr = 27; rr <= 36; rr++) {
      for (let cc = 8; cc <= 20; cc++) {
        if (isAreaRockyWall("marais_lisiere", rr, cc)) {
          grid[rr][cc] = T_WALL;
        } else if (grid[rr][cc] === T_WALL) {
          grid[rr][cc] = (cc === 8 || cc === 9) ? T_PATH : T_FLOOR;
        }
      }
    }

    // Chenaux d'eau nets sur les flancs + berges d'ancrage sèches + 3 pontons rectangulaires 2-cases
    fillRect(grid, 15, 20, 19, 20, T_HAZARD); fillRect(grid, 15, 23, 19, 23, T_HAZARD);
    fillRect(grid, 25, 20, 29, 20, T_HAZARD); fillRect(grid, 25, 23, 29, 23, T_HAZARD);
    fillRect(grid, 20, 16, 20, 19, T_HAZARD); fillRect(grid, 23, 16, 23, 19, T_HAZARD);
    fillRect(grid, 14, 21, 14, 22, T_PATH); fillRect(grid, 20, 21, 20, 22, T_PATH);
    fillRect(grid, 24, 21, 24, 22, T_PATH); fillRect(grid, 30, 21, 30, 22, T_PATH);
    fillRect(grid, 21, 15, 22, 15, T_PATH); fillRect(grid, 21, 20, 22, 20, T_PATH);
    fillRect(grid, 15, 21, 19, 22, T_BRIDGE);
    fillRect(grid, 25, 21, 29, 22, T_BRIDGE);
    fillRect(grid, 21, 16, 22, 19, T_BRIDGE);

    // Zones de roseaux hauts (T_GRASS)
    scatterGrassPatches(grid, [
      { cx: 8,  cy: 17, rx: 3.0, ry: 2.5 },
      { cx: 10, cy: 9,  rx: 3.2, ry: 2.4 },
      { cx: 26, cy: 8,  rx: 3.5, ry: 2.5 },
      { cx: 36, cy: 19, rx: 2.8, ry: 2.2 },
      { cx: 35, cy: 27, rx: 3.0, ry: 2.6 },
      { cx: 20, cy: 34, rx: 2.6, ry: 1.9 },
      { cx: 29, cy: 37, rx: 3.0, ry: 2.0 }
    ], rng);

    sealOuterBorder(grid);

    const startX = 4, startY = 22;
    grid[startY][startX] = T_CAMP;
    grid[Z0_NORTH_TO_Z1.y][Z0_NORTH_TO_Z1.x]     = T_PASSAGE;
    grid[Z0_NORTH_TO_Z1.y][Z0_NORTH_TO_Z1.x + 1] = T_PASSAGE;
    grid[Z0_SOUTH_TO_Z2.y][Z0_SOUTH_TO_Z2.x]     = T_PASSAGE;
    grid[Z0_EAST_TO_Z3.y - 1][Z0_EAST_TO_Z3.x]   = T_PASSAGE;
    grid[Z0_EAST_TO_Z3.y][Z0_EAST_TO_Z3.x]       = T_PASSAGE;
    // Parvis dégagé au Sud juste devant la gueule de la Crypte (14,35)
    grid[36][13] = T_FLOOR; grid[36][14] = T_PATH; grid[36][15] = T_FLOOR;
    grid[37][14] = T_PATH;

    // Obstacles décoratifs solides (collisions réelles T_WALL + tri Y, parvis grotte aéré)
    const swampLanterns = [{ x: 7, y: 20 }, { x: 13, y: 19 }, { x: 31, y: 19 }, { x: 19, y: 5 }];
    const flamePosts = [{ x: 12, y: 36, skull: "l" }, { x: 16, y: 36, skull: "r" }];
    const tombStones = [{ x: 10, y: 37 }, { x: 18, y: 37 }, { x: 32, y: 32 }, { x: 12, y: 7 }];
    placeSolidProps(grid, [swampLanterns, flamePosts, tombStones]);
    const gatePosts = makeGatePosts(grid, [
      { x: Z0_NORTH_TO_Z1.x, y: Z0_NORTH_TO_Z1.y,     dir: "north" },
      { x: Z0_EAST_TO_Z3.x,  y: Z0_EAST_TO_Z3.y - 1, dir: "east" }
    ]);

    const minibossSpot = { x: 34, y: 35 };
    const guardianChestSpot = { x: 36, y: 36 };
    const chestSpots = [
      { x: 9,  y: 8 },
      { x: 22, y: 22 },
      { x: 35, y: 10 },
      { x: 20, y: 37 }
    ];
    const poiSpots = [
      { x: 11, y: 20, type: "spring" },
      { x: 23, y: 21, type: "stele" },
      { x: 27, y: 11, type: "shrine" }
    ];
    clearSpots(grid, [minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      Z0_NORTH_TO_Z1, Z0_SOUTH_TO_Z2, Z0_EAST_TO_Z3,
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    if (typeof pruneIsolatedWalkablePockets === "function") {
      pruneIsolatedWalkablePockets(grid, startX, startY);
    }

    const passages = [
      {
        id: "passage_marais_z0_to_z2",
        x: Z0_SOUTH_TO_Z2.x, y: Z0_SOUTH_TO_Z2.y,
        targetSectorIndex: 2, direction: "next", kind: "galerie",
        label: "🕳️ Crypte des Vases",
        destX: Z2_SOUTH_TO_Z0.x, destY: Z2_SOUTH_TO_Z0.y - 2, destDir: "up"
      }
    ];
    pushDualPassage(passages, {
      id: "passage_marais_z0_to_z1",
      x: Z0_NORTH_TO_Z1.x, y: Z0_NORTH_TO_Z1.y,
      targetSectorIndex: 1, direction: "next", kind: "passerelle",
      label: "🌾 Tourbière aux Roseaux",
      destX: Z1_SOUTH_TO_Z0.x - 1, destY: Z1_SOUTH_TO_Z0.y - 2, destDir: "up"
    }, 1, 0, 1, 0);
    pushDualPassage(passages, {
      id: "passage_marais_z0_to_z3",
      x: Z0_EAST_TO_Z3.x, y: Z0_EAST_TO_Z3.y - 1,
      targetSectorIndex: 3, direction: "next", kind: "sentier",
      label: "🪵 Marécage des Cyprès",
      destX: Z3_WS_TO_Z0.x + 2, destY: Z3_WS_TO_Z0.y, destDir: "right"
    }, 0, 1, 0, 1);

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 0, sectorCount: MARAIS_AREAS.length,
        id: "marais_lisiere", name: "Lisière des Brumes",
        role: "overworld", kind: "sentier", icon: "🌫️",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "marais_lisiere", themeHint: "marais_lisiere",
      subzones: Z0_SUBZONES,
      patrolCount: 8, chestCount: 4, levelShift: 0, sectorProgress: 0.28,
      allowForgeShard: false,
      minibossName: "Gardien des Vases",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      landmarks: {
        camp: { x: startX, y: startY },
        cryptMouth: { x: Z0_SOUTH_TO_Z2.x, y: Z0_SOUTH_TO_Z2.y },
        northTrail: { x: Z0_NORTH_TO_Z1.x, y: Z0_NORTH_TO_Z1.y, dir: "north" },
        eastTrail:  { x: Z0_EAST_TO_Z3.x,  y: Z0_EAST_TO_Z3.y,  dir: "east" },
        swampLanterns,
        flamePosts,
        gatePosts,
        bubblingVents: [{ x: 17, y: 17 }, { x: 26, y: 25 }, { x: 29, y: 13 }, { x: 16, y: 26 }],
        tombStones
      }
    };
  }

  /* ==========================================================================
     Z1 : TOURBIÈRE AUX ROSEAUX (34×34)
     ========================================================================== */
  function buildMaraisTourbiere(zone, rng) {
    const N = Z1_SIZE;
    const grid = createGrid(N, T_WALL);

    // Grande cuvette marécageuse remplie d'eau puis sculptée en archipel d'îlots
    fillEllipse(grid, 17, 17, 15.0, 14.5, T_HAZARD);

    // 6 îlots organiques séparés par de vrais chenaux d'eau + îlot central carrefour
    fillEllipse(grid, 16, 27, 6.2, 4.2, T_FLOOR); // Îlot Sud (arrivée Z0)
    fillEllipse(grid, 7,  17, 4.2, 5.0, T_FLOOR); // Îlot Ouest
    fillEllipse(grid, 9,  8,  4.4, 3.8, T_FLOOR); // Îlot NO (Miniboss)
    fillEllipse(grid, 24, 10, 5.8, 5.0, T_FLOOR); // Îlot NE (Maison de la Sorcière)
    fillEllipse(grid, 26, 21, 5.2, 4.6, T_FLOOR); // Îlot SE (sortie Est → Z3)
    fillEllipse(grid, 16, 5,  4.0, 3.4, T_FLOOR); // Îlot Nord (sortie → Z4)
    fillRect(grid, 23, 14, 28, 19, T_FLOOR);      // Isthme naturel reliant la Maison à l'îlot SE
    fillEllipse(grid, 16, 17, 2.5, 2.4, T_FLOOR); // Îlot central carrefour sec des 4 pontons

    // Ouvertures de bordure 2-cases + flancs dégagés pour les croix
    fillRect(grid, 14, 29, 17, 32, T_FLOOR);
    fillRect(grid, 14, 1,  17, 5,  T_FLOOR);
    fillRect(grid, 29, 19, 32, 22, T_FLOOR);

    // Façade de la Maison de la Sorcière (NE : 8×6 en x=20..27, y=5..10)
    fillRect(grid, 20, 5, 27, 10, T_WALL);

    // Réseau de sentiers naturels en boue sur terre uniquement (parvis 100 % fluide jusqu'à la double porte)
    paintRoad(grid, [[15, 32], [15, 24]], 2, T_PATH, false);
    paintRoad(grid, [[15, 15], [15, 19]], 2, T_PATH, false);
    paintRoad(grid, [[15, 9],  [15, 1]],  2, T_PATH, false);
    paintRoad(grid, [[7, 16],  [10, 16]], 2, T_PATH, false);
    paintRoad(grid, [[14, 16], [18, 16]], 2, T_PATH, false);
    paintRoad(grid, [[15, 17], [18, 17]], 2, T_PATH, false);
    paintRoad(grid, [[7, 16],  [7, 9], [15, 6]], 2, T_PATH, false);
    paintRoad(grid, [[23, 11], [23, 18], [26, 20], [32, 20]], 2, T_PATH, false);

    // Chenaux d'eau nets de part et d'autre des 4 pontons + berges 2-cases + pontons rectangulaires
    fillRect(grid, 14, 20, 14, 23, T_HAZARD); fillRect(grid, 17, 20, 17, 23, T_HAZARD);
    fillRect(grid, 14, 10, 14, 14, T_HAZARD); fillRect(grid, 17, 10, 17, 14, T_HAZARD);
    fillRect(grid, 11, 15, 13, 15, T_HAZARD); fillRect(grid, 11, 18, 13, 18, T_HAZARD);
    fillRect(grid, 19, 15, 22, 16, T_HAZARD); fillRect(grid, 19, 19, 22, 19, T_HAZARD);

    fillRect(grid, 15, 19, 16, 19, T_PATH); fillRect(grid, 15, 24, 16, 24, T_PATH);
    fillRect(grid, 15, 9,  16, 9,  T_PATH); fillRect(grid, 15, 15, 16, 15, T_PATH);
    fillRect(grid, 10, 16, 10, 17, T_PATH); fillRect(grid, 14, 16, 14, 17, T_PATH);
    fillRect(grid, 18, 17, 18, 18, T_PATH); fillRect(grid, 23, 17, 23, 18, T_PATH);

    fillRect(grid, 15, 20, 16, 23, T_BRIDGE); // Sud -> Îlot central (2×4 V)
    fillRect(grid, 15, 10, 16, 14, T_BRIDGE); // Îlot central -> Nord (2×5 V)
    fillRect(grid, 11, 16, 13, 17, T_BRIDGE); // Îlot Ouest -> Îlot central (3×2 H)
    fillRect(grid, 19, 17, 22, 18, T_BRIDGE); // Îlot central -> Maison & Îlot SE (4×2 H)

    scatterGrassPatches(grid, [
      { cx: 6,  cy: 19, rx: 2.5, ry: 2.2 },
      { cx: 10, cy: 7,  rx: 2.6, ry: 2.0 },
      { cx: 13, cy: 27, rx: 2.5, ry: 2.0 },
      { cx: 26, cy: 23, rx: 2.4, ry: 1.9 },
      { cx: 28, cy: 14, rx: 1.5, ry: 1.4 }
    ], rng);

    sealOuterBorder(grid);

    const startX = 16, startY = 30;
    grid[Z1_SOUTH_TO_Z0.y][Z1_SOUTH_TO_Z0.x - 1] = T_PASSAGE;
    grid[Z1_SOUTH_TO_Z0.y][Z1_SOUTH_TO_Z0.x]     = T_PASSAGE;
    grid[Z1_EAST_TO_Z3.y][Z1_EAST_TO_Z3.x]       = T_PASSAGE;
    grid[Z1_EAST_TO_Z3.y + 1][Z1_EAST_TO_Z3.x]   = T_PASSAGE;
    grid[Z1_NORTH_TO_Z4.y][Z1_NORTH_TO_Z4.x - 1] = T_PASSAGE;
    grid[Z1_NORTH_TO_Z4.y][Z1_NORTH_TO_Z4.x]     = T_PASSAGE;
    grid[Z1_CABIN_DOOR.y][Z1_CABIN_DOOR.x]       = T_PASSAGE;
    grid[Z1_CABIN_DOOR.y][Z1_CABIN_DOOR.x + 1]   = T_PASSAGE;

    // Parvis dégagé devant la Maison (y=11 libre, zéro tombe, 2 props de sorcière espacés en y=12)
    const witchProps = [
      { x: 20, y: 12, kind: "cauldron" },
      { x: 27, y: 12, kind: "pump_lit" }
    ];
    const flamePosts = [{ x: 21, y: 14 }, { x: 26, y: 14 }];
    const swampLanterns = [{ x: 14, y: 25 }, { x: 18, y: 25 }, { x: 14, y: 8 }, { x: 29, y: 18 }];
    placeSolidProps(grid, [witchProps, flamePosts, swampLanterns]);
    const gatePosts = makeGatePosts(grid, [
      { x: Z1_SOUTH_TO_Z0.x - 1, y: Z1_SOUTH_TO_Z0.y, dir: "south" },
      { x: Z1_EAST_TO_Z3.x,      y: Z1_EAST_TO_Z3.y,  dir: "east" },
      { x: Z1_NORTH_TO_Z4.x - 1, y: Z1_NORTH_TO_Z4.y, dir: "north" }
    ]);

    const minibossSpot = { x: 9, y: 7 };
    const guardianChestSpot = { x: 7, y: 6 };
    const chestSpots = [
      { x: 5,  y: 19 },
      { x: 29, y: 12 },
      { x: 27, y: 24 }
    ];
    const poiSpots = [
      { x: 19, y: 26, type: "spring" },
      { x: 8,  y: 14, type: "shrine" }
    ];
    clearSpots(grid, [minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      Z1_SOUTH_TO_Z0, Z1_EAST_TO_Z3, Z1_NORTH_TO_Z4, Z1_CABIN_DOOR,
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    if (typeof pruneIsolatedWalkablePockets === "function") {
      pruneIsolatedWalkablePockets(grid, startX, startY);
    }

    const passages = [
      {
        id: "passage_marais_z1_to_z6_l",
        x: Z1_CABIN_DOOR.x, y: Z1_CABIN_DOOR.y,
        targetSectorIndex: 6, direction: "next", kind: "cabane_entry",
        label: "🏚️ Maison de la Sorcière",
        destX: Z6_EXIT.x, destY: Z6_EXIT.y - 2, destDir: "up"
      },
      {
        id: "passage_marais_z1_to_z6_r",
        x: Z1_CABIN_DOOR.x + 1, y: Z1_CABIN_DOOR.y,
        targetSectorIndex: 6, direction: "next", kind: "cabane_entry",
        label: "🏚️ Maison de la Sorcière",
        destX: Z6_EXIT.x + 1, destY: Z6_EXIT.y - 2, destDir: "up"
      }
    ];
    pushDualPassage(passages, {
      id: "passage_marais_z1_to_z0",
      x: Z1_SOUTH_TO_Z0.x - 1, y: Z1_SOUTH_TO_Z0.y,
      targetSectorIndex: 0, direction: "prev", kind: "sentier",
      label: "🌫️ Lisière des Brumes",
      destX: Z0_NORTH_TO_Z1.x, destY: Z0_NORTH_TO_Z1.y + 2, destDir: "down"
    }, 1, 0, 1, 0);
    pushDualPassage(passages, {
      id: "passage_marais_z1_to_z3",
      x: Z1_EAST_TO_Z3.x, y: Z1_EAST_TO_Z3.y,
      targetSectorIndex: 3, direction: "next", kind: "passerelle",
      label: "🪵 Marécage des Cyprès",
      destX: Z3_WN_TO_Z1.x + 2, destY: Z3_WN_TO_Z1.y, destDir: "right"
    }, 0, 1, 0, 1);
    pushDualPassage(passages, {
      id: "passage_marais_z1_to_z4",
      x: Z1_NORTH_TO_Z4.x - 1, y: Z1_NORTH_TO_Z4.y,
      targetSectorIndex: 4, direction: "next", kind: "ravine",
      label: "💧 Ravine des Sources",
      destX: Z4_WEST_TO_Z1.x + 2, destY: Z4_WEST_TO_Z1.y, destDir: "right"
    }, 1, 0, 0, 1);

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 1, sectorCount: MARAIS_AREAS.length,
        id: "marais_tourbiere", name: "Tourbière aux Roseaux",
        role: "overworld", kind: "passerelle", icon: "🌾",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "marais_tourbiere", themeHint: "marais_tourbiere",
      subzones: Z1_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 1, sectorProgress: 0.48,
      allowForgeShard: false,
      minibossName: "Seigneur des Roseaux",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      landmarks: {
        cabin: { x0: 20, y0: 5, x1: 27, y1: 10, doorX: 23, doorX2: 24, doorY: 10 },
        southTrail: { x: Z1_SOUTH_TO_Z0.x, y: Z1_SOUTH_TO_Z0.y, dir: "south" },
        eastTrail:  { x: Z1_EAST_TO_Z3.x,  y: Z1_EAST_TO_Z3.y,  dir: "east" },
        northTrail: { x: Z1_NORTH_TO_Z4.x, y: Z1_NORTH_TO_Z4.y, dir: "north" },
        witchProps,
        flamePosts,
        gatePosts,
        swampLanterns,
        bubblingVents: [{ x: 12, y: 21 }, { x: 21, y: 24 }, { x: 12, y: 12 }, { x: 20, y: 15 }]
      }
    };
  }

  /* ==========================================================================
     Z2 : CRYPTE DES VASES (28×28 — ANNEXE SOUTERRAINE INONDÉE)
     ========================================================================== */
  function buildMaraisCrypte(zone, rng) {
    const N = Z2_SIZE;
    const grid = createGrid(N, T_WALL);

    // Cavités souterraines organiques en gradins (décrochés Sud = 0 ou ≥ 3 cases, autotiling fdr_caves sans raccord cassé)
    fillRect(grid, 7,  4,  20, 10, T_FLOOR); // Galerie Nord voûtée (retraits rocheux NO & NE de 3 cases)
    fillRect(grid, 4,  7,  11, 17, T_FLOOR); // Salle Ouest inondée (retrait NO 3 cases, retrait SO)
    fillRect(grid, 6,  16, 12, 20, T_FLOOR); // Coude Sud-Ouest naturel
    fillRect(grid, 16, 7,  23, 17, T_FLOOR); // Caveau Est du Gardien
    fillRect(grid, 16, 17, 21, 20, T_FLOOR); // Retour Sud-Est en retrait
    fillRect(grid, 9,  18, 18, 23, T_FLOOR); // Vestibule Sud continu sous le pilier central (y=18 dégagé)
    fillRect(grid, 11, 24, 17, 24, T_FLOOR); // Seuil Sud encadrant la sortie (14,25)

    // Pilier rocheux central organique en gradins (base Sud alignée r=17 pour paroi 3-rangs continue sans cassure)
    fillRect(grid, 11, 9,  15, 17, T_WALL);  // Massif central (crête Nord r=9)
    fillRect(grid, 14, 11, 17, 17, T_WALL);  // Éperon rocheux Est (base alignée r=17)
    fillRect(grid, 10, 11, 12, 17, T_WALL);  // Épaulement Ouest baignant dans la lagune (base alignée r=17)

    // Bassins d'eau souterraine irréguliers + ponton bois 2×4 à berges nettes
    fillRect(grid, 4,  11, 9,  14, T_HAZARD);
    fillRect(grid, 4,  10, 6,  15, T_HAZARD); // Anse Ouest organique
    fillRect(grid, 7,  11, 8,  14, T_BRIDGE);
    fillRect(grid, 20, 15, 23, 17, T_HAZARD);
    fillRect(grid, 21, 14, 23, 16, T_HAZARD); // Vasque SE arrondie

    // Sentiers battus continus en boucle autour du massif central
    fillRect(grid, 13, 19, 15, 24, T_PATH);
    fillRect(grid, 7,  15, 8,  20, T_PATH);
    fillRect(grid, 8,  19, 13, 20, T_PATH);
    fillRect(grid, 7,  6,  8,  10, T_PATH);
    fillRect(grid, 8,  6,  19, 7,  T_PATH);
    fillRect(grid, 19, 7,  20, 13, T_PATH);
    fillRect(grid, 18, 13, 19, 20, T_PATH);
    fillRect(grid, 15, 19, 18, 20, T_PATH);

    // Obstacles solides recalés sur sol dégagé (jamais collés dans un mur Nord ni dans l'eau)
    const braziers = [
      { x: 12, y: 23, tall: false },
      { x: 16, y: 23, tall: false },
      { x: 6,  y: 17, tall: false },
      { x: 9,  y: 9,  tall: false },
      { x: 18, y: 9,  tall: true  },
      { x: 22, y: 12, tall: true  }
    ];
    const cryptStalagmites = [
      { x: 7,  y: 5  }, { x: 19, y: 5  },
      { x: 4,  y: 8  }, { x: 9,  y: 21 },
      { x: 18, y: 18 }, { x: 23, y: 13 },
      { x: 6,  y: 19 }, { x: 16, y: 5  }
    ];
    const cryptBoulders = [
      { x: 5,  y: 8,  kind: 1 },
      { x: 14, y: 5,  kind: 2 },
      { x: 10, y: 22, kind: 3 },
      { x: 20, y: 19, kind: 2 },
      { x: 9,  y: 5,  kind: 1 },
      { x: 17, y: 20, kind: 3 }
    ];
    const cryptRelics = [
      { x: 17, y: 8,  kind: "pillar" },
      { x: 22, y: 11, kind: "pillar" },
      { x: 9,  y: 17, kind: "obelisk" }
    ];
    for (const pt of [...braziers, ...cryptStalagmites, ...cryptBoulders, ...cryptRelics]) {
      grid[pt.y][pt.x] = T_WALL;
    }

    sealOuterBorder(grid);

    const startX = 14, startY = 23;
    // Seule la case (14,25) est ouverte dans la paroi Sud (zéro cul-de-sac latéral)
    grid[Z2_SOUTH_TO_Z0.y][Z2_SOUTH_TO_Z0.x] = T_PASSAGE;
    grid[24][14] = T_PATH;
    grid[23][14] = T_PATH;

    const minibossSpot = { x: 20, y: 10 };
    const guardianChestSpot = { x: 22, y: 8 };
    const chestSpots = [
      { x: 5,  y: 7  },
      { x: 17, y: 22 },
      { x: 12, y: 5  }
    ];
    const poiSpots = [
      { x: 11, y: 21, type: "spring" },
      { x: 19, y: 13, type: "stele" }
    ];
    clearSpots(grid, [minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [Z2_SOUTH_TO_Z0, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    if (typeof pruneIsolatedWalkablePockets === "function") {
      pruneIsolatedWalkablePockets(grid, startX, startY);
    }

    const passages = [
      {
        id: "passage_marais_z2_to_z0",
        x: Z2_SOUTH_TO_Z0.x, y: Z2_SOUTH_TO_Z0.y,
        targetSectorIndex: 0, direction: "prev", kind: "terrier",
        label: "🌫️ Sortir vers la Lisière",
        destX: Z0_SOUTH_TO_Z2.x, destY: Z0_SOUTH_TO_Z2.y + 2, destDir: "down"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 2, sectorCount: MARAIS_AREAS.length,
        id: "marais_crypte", name: "Crypte des Vases",
        role: "annex", kind: "galerie", icon: "🕳️",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "marais_crypte", themeHint: "marais_crypte",
      subzones: Z2_SUBZONES,
      patrolCount: 5, chestCount: 3, levelShift: 2, sectorProgress: 0.58,
      allowForgeShard: true,
      minibossName: "Gardien de la Crypte",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      landmarks: {
        southExit: { x: Z2_SOUTH_TO_Z0.x, y: Z2_SOUTH_TO_Z0.y },
        centralPillar: { x0: 11, y0: 9, x1: 16, y1: 17 },
        funeraryFloor: { x0: 18, y0: 8, x1: 22, y1: 12 },
        braziers,
        cryptStalagmites,
        cryptBoulders,
        cryptRelics,
        swampLanterns: [],
        bubblingVents: [{ x: 5, y: 12 }, { x: 9, y: 13 }, { x: 22, y: 16 }],
        tombStones: []
      }
    };
  }

  /* ==========================================================================
     Z3 : MARÉCAGE DES CYPRÈS (44×44)
     ========================================================================== */
  function buildMaraisCypres(zone, rng) {
    const N = Z3_SIZE;
    const grid = createGrid(N, T_WALL);

    // Large marécage ouvert avec bassin aquatique en anneau et île centrale de ruines
    fillEllipse(grid, 22, 22, 19.5, 18.5, T_FLOOR);
    fillEllipse(grid, 22, 22, 13.5, 11.5, T_HAZARD);
    // Grande île centrale (Ruines Englouties)
    fillEllipse(grid, 22, 22, 8.2, 6.8, T_FLOOR);

    // Péninsules de liaison aux 4 points cardinaux
    fillEllipse(grid, 6,  26, 6.0, 5.5, T_FLOOR); // Arrivée Ouest-Sud (Z0)
    fillEllipse(grid, 6,  9,  6.0, 5.0, T_FLOOR); // Arrivée Ouest-Nord (Z1)
    fillEllipse(grid, 22, 6,  7.0, 4.5, T_FLOOR); // Sortie Nord (Z4)
    fillEllipse(grid, 38, 22, 6.0, 6.5, T_FLOOR); // Sortie Est (Z5 Boss)
    fillEllipse(grid, 22, 37, 8.0, 4.5, T_FLOOR); // Fondrière Sud (trésor)

    // Zones pavées du Cimetière Englouti sur l'île centrale (zéro mur de stèles en bloc)
    const cemeteryZones = [
      { x0: 16, y0: 17, x1: 20, y1: 20 },
      { x0: 24, y0: 23, x1: 28, y1: 26 }
    ];

    // Ouvertures de bordure 2-cases propres + flancs croix
    fillRect(grid, 1, 25, 4, 28, T_FLOOR);
    fillRect(grid, 1, 7,  4, 10, T_FLOOR);
    fillRect(grid, 20, 1, 23, 5, T_FLOOR);
    fillRect(grid, 39, 20, 42, 23, T_FLOOR);

    // Grand axe en croix aligné sur les 4 pontons 2-cases (x=21..22 et y=21..22)
    paintRoad(grid, [[1, 26], [7, 26], [7, 21], [8, 21]], 2, T_PATH, false);
    paintRoad(grid, [[14, 21], [30, 21]], 2, T_PATH, false);
    paintRoad(grid, [[36, 21], [42, 21]], 2, T_PATH, false);
    paintRoad(grid, [[1, 8], [10, 8], [21, 8], [21, 1]], 2, T_PATH, false);
    paintRoad(grid, [[21, 8], [21, 10]], 2, T_PATH, false);
    paintRoad(grid, [[21, 16], [21, 28]], 2, T_PATH, false);
    paintRoad(grid, [[21, 34], [21, 37]], 2, T_PATH, false);

    // Chenaux d'eau nets sur les flancs + berges d'ancrage sèches + 4 pontons rectangulaires 2-cases
    fillRect(grid, 9,  20, 13, 20, T_HAZARD); fillRect(grid, 9,  23, 13, 23, T_HAZARD);
    fillRect(grid, 31, 20, 35, 20, T_HAZARD); fillRect(grid, 31, 23, 35, 23, T_HAZARD);
    fillRect(grid, 20, 11, 20, 15, T_HAZARD); fillRect(grid, 23, 11, 23, 15, T_HAZARD);
    fillRect(grid, 20, 29, 20, 33, T_HAZARD); fillRect(grid, 23, 29, 23, 33, T_HAZARD);
    fillRect(grid, 8,  21, 8,  22, T_PATH); fillRect(grid, 14, 21, 14, 22, T_PATH);
    fillRect(grid, 30, 21, 30, 22, T_PATH); fillRect(grid, 36, 21, 36, 22, T_PATH);
    fillRect(grid, 21, 10, 22, 10, T_PATH); fillRect(grid, 21, 16, 22, 16, T_PATH);
    fillRect(grid, 21, 28, 22, 28, T_PATH); fillRect(grid, 21, 34, 22, 34, T_PATH);
    fillRect(grid, 9,  21, 13, 22, T_BRIDGE);
    fillRect(grid, 31, 21, 35, 22, T_BRIDGE);
    fillRect(grid, 21, 11, 22, 15, T_BRIDGE);
    fillRect(grid, 21, 29, 22, 33, T_BRIDGE);

    scatterGrassPatches(grid, [
      { cx: 7,  cy: 17, rx: 3.0, ry: 2.5 },
      { cx: 13, cy: 7,  rx: 3.2, ry: 2.0 },
      { cx: 31, cy: 8,  rx: 3.5, ry: 2.5 },
      { cx: 36, cy: 15, rx: 2.8, ry: 2.2 },
      { cx: 36, cy: 29, rx: 3.0, ry: 2.5 },
      { cx: 15, cy: 36, rx: 3.2, ry: 2.2 },
      { cx: 28, cy: 37, rx: 3.0, ry: 2.2 }
    ], rng);

    sealOuterBorder(grid);

    const startX = 3, startY = 26;
    grid[Z3_WS_TO_Z0.y][Z3_WS_TO_Z0.x]           = T_PASSAGE;
    grid[Z3_WS_TO_Z0.y + 1][Z3_WS_TO_Z0.x]       = T_PASSAGE;
    grid[Z3_WN_TO_Z1.y][Z3_WN_TO_Z1.x]           = T_PASSAGE;
    grid[Z3_WN_TO_Z1.y + 1][Z3_WN_TO_Z1.x]       = T_PASSAGE;
    grid[Z3_NORTH_TO_Z4.y][Z3_NORTH_TO_Z4.x - 1] = T_PASSAGE;
    grid[Z3_NORTH_TO_Z4.y][Z3_NORTH_TO_Z4.x]     = T_PASSAGE;
    grid[Z3_EAST_TO_Z5.y - 1][Z3_EAST_TO_Z5.x]   = T_PASSAGE;
    grid[Z3_EAST_TO_Z5.y][Z3_EAST_TO_Z5.x]       = T_PASSAGE;

    const swampLanterns = [{ x: 15, y: 20 }, { x: 29, y: 20 }, { x: 20, y: 16 }, { x: 20, y: 28 }, { x: 38, y: 20 }];
    // Cimetière du Marais : mélange aéré de stèles, croix tombales, obélisques et tombes ornées
    const cemeteryProps = [
      { x: 16, y: 17, kind: "tomb_orn" },  { x: 18, y: 17, kind: "cross_a" },    { x: 20, y: 17, kind: "tomb_g" },
      { x: 16, y: 19, kind: "cross_ped" }, { x: 20, y: 19, kind: "obelisk" },    { x: 17, y: 20, kind: "tomb_cross" },
      { x: 25, y: 17, kind: "cross_b" },   { x: 27, y: 18, kind: "tomb_g" },     { x: 24, y: 19, kind: "cross_a" },
      { x: 17, y: 24, kind: "tomb_cross" },{ x: 19, y: 25, kind: "cross_ped" },  { x: 16, y: 26, kind: "tomb_g" },
      { x: 24, y: 23, kind: "obelisk" },   { x: 27, y: 23, kind: "cross_a" },    { x: 28, y: 25, kind: "tomb_orn" },
      { x: 24, y: 26, kind: "tomb_g" },    { x: 26, y: 26, kind: "cross_b" }
    ];
    placeSolidProps(grid, [swampLanterns, cemeteryProps]);
    const gatePosts = makeGatePosts(grid, [
      { x: Z3_WS_TO_Z0.x,        y: Z3_WS_TO_Z0.y,     dir: "west" },
      { x: Z3_WN_TO_Z1.x,        y: Z3_WN_TO_Z1.y,     dir: "west" },
      { x: Z3_NORTH_TO_Z4.x - 1, y: Z3_NORTH_TO_Z4.y,  dir: "north" },
      { x: Z3_EAST_TO_Z5.x,      y: Z3_EAST_TO_Z5.y - 1, dir: "east" }
    ]);

    const minibossSpot = { x: 25, y: 24 };
    const guardianChestSpot = { x: 26, y: 24 };
    const chestSpots = [
      { x: 18, y: 19 },
      { x: 33, y: 8 },
      { x: 22, y: 38 },
      { x: 37, y: 30 }
    ];
    const poiSpots = [
      { x: 8,  y: 25, type: "spring" },
      { x: 22, y: 20, type: "stele" },
      { x: 15, y: 36, type: "shrine" }
    ];
    clearSpots(grid, [minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [
      Z3_WS_TO_Z0, Z3_WN_TO_Z1, Z3_NORTH_TO_Z4, Z3_EAST_TO_Z5,
      minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots
    ];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    if (typeof pruneIsolatedWalkablePockets === "function") {
      pruneIsolatedWalkablePockets(grid, startX, startY);
    }

    const passages = [];
    pushDualPassage(passages, {
      id: "passage_marais_z3_to_z0",
      x: Z3_WS_TO_Z0.x, y: Z3_WS_TO_Z0.y,
      targetSectorIndex: 0, direction: "prev", kind: "sentier",
      label: "🌫️ Lisière des Brumes",
      destX: Z0_EAST_TO_Z3.x - 2, destY: Z0_EAST_TO_Z3.y - 1, destDir: "left"
    }, 0, 1, 0, 1);
    pushDualPassage(passages, {
      id: "passage_marais_z3_to_z1",
      x: Z3_WN_TO_Z1.x, y: Z3_WN_TO_Z1.y,
      targetSectorIndex: 1, direction: "prev", kind: "passerelle",
      label: "🌾 Tourbière aux Roseaux",
      destX: Z1_EAST_TO_Z3.x - 2, destY: Z1_EAST_TO_Z3.y, destDir: "left"
    }, 0, 1, 0, 1);
    pushDualPassage(passages, {
      id: "passage_marais_z3_to_z4",
      x: Z3_NORTH_TO_Z4.x - 1, y: Z3_NORTH_TO_Z4.y,
      targetSectorIndex: 4, direction: "next", kind: "ravine",
      label: "💧 Ravine des Sources",
      destX: Z4_SOUTH_TO_Z3.x - 1, destY: Z4_SOUTH_TO_Z3.y - 2, destDir: "up"
    }, 1, 0, 1, 0);
    pushDualPassage(passages, {
      id: "passage_marais_z3_to_z5",
      x: Z3_EAST_TO_Z5.x, y: Z3_EAST_TO_Z5.y - 1,
      targetSectorIndex: 5, direction: "next", kind: "sanctuaire",
      label: "🐍 Crypte du Sanctuaire",
      destX: Z5_WEST_TO_Z3.x + 2, destY: Z5_WEST_TO_Z3.y - 1, destDir: "right"
    }, 0, 1, 0, 1);

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 3, sectorCount: MARAIS_AREAS.length,
        id: "marais_cypres", name: "Marécage des Cyprès",
        role: "overworld", kind: "passerelle", icon: "🪵",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "marais_cypres", themeHint: "marais_cypres",
      subzones: Z3_SUBZONES,
      patrolCount: 8, chestCount: 4, levelShift: 2, sectorProgress: 0.72,
      allowForgeShard: true,
      minibossName: "Spectre des Cyprès",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      landmarks: {
        cemeteryZones,
        cemeteryProps,
        wsTrail:    { x: Z3_WS_TO_Z0.x,    y: Z3_WS_TO_Z0.y,    dir: "west" },
        wnTrail:    { x: Z3_WN_TO_Z1.x,    y: Z3_WN_TO_Z1.y,    dir: "west" },
        northTrail: { x: Z3_NORTH_TO_Z4.x, y: Z3_NORTH_TO_Z4.y, dir: "north" },
        eastTrail:  { x: Z3_EAST_TO_Z5.x,  y: Z3_EAST_TO_Z5.y,  dir: "east" },
        swampLanterns,
        gatePosts,
        bubblingVents: [{ x: 12, y: 15 }, { x: 31, y: 15 }, { x: 12, y: 28 }, { x: 31, y: 28 }]
      }
    };
  }

  /* ==========================================================================
     Z4 : RAVINE DES SOURCES NOIRES (32×32)
     ========================================================================== */
  function buildMaraisRavine(zone, rng) {
    const N = Z4_SIZE;
    const grid = createGrid(N, T_WALL);

    // Plateau Nord (cirque dégagé au pied de la Grande Falaise) + Versant Sud séparés par la rivière noire
    fillEllipse(grid, 16, 7.6, 10.6, 4.3, T_FLOOR);
    fillRect(grid, 9,  4, 22, 11, T_FLOOR);
    fillRect(grid, 7,  5, 24, 11, T_FLOOR);
    fillEllipse(grid, 16, 23,  12.5, 7.5, T_FLOOR);

    // Grande Falaise Nord continue + massifs rocheux des cascades NW & NE (y=0..11)
    for (let rr = 0; rr <= 11; rr++) {
      for (let cc = 0; cc < N; cc++) {
        if (isAreaRockyWall("marais_ravine", rr, cc)) grid[rr][cc] = T_WALL;
      }
    }

    // Rivière sombre large (y=12..15, baignant tout le pied des falaises cascades sans arbres parasites)
    fillRect(grid, 1, 12, 30, 15, T_HAZARD);
    fillEllipse(grid, 8,  16, 3.0, 1.8, T_HAZARD);
    fillEllipse(grid, 24, 16, 3.0, 1.8, T_HAZARD);

    // Ouvertures de bordure 2-cases + flancs croix
    fillRect(grid, 14, 27, 17, 30, T_FLOOR);
    fillRect(grid, 1,  21, 5,  24, T_FLOOR);

    // Chemins sur terre alignés sur le grand pont central (x=15..16, y=12..15)
    paintRoad(grid, [[15, 30], [15, 16]], 2, T_PATH, false);
    paintRoad(grid, [[15, 11], [15, 7], [9, 7], [22, 7]], 2, T_PATH, false);
    paintRoad(grid, [[1, 22], [15, 22]], 2, T_PATH, false);
    fillRect(grid, 15, 11, 16, 11, T_PATH);
    fillRect(grid, 15, 16, 16, 16, T_PATH);
    fillRect(grid, 15, 12, 16, 15, T_BRIDGE);

    scatterGrassPatches(grid, [
      { cx: 8,  cy: 25, rx: 3.0, ry: 2.2 },
      { cx: 24, cy: 25, rx: 3.2, ry: 2.2 },
      { cx: 10, cy: 8,  rx: 2.6, ry: 1.8 },
      { cx: 22, cy: 8,  rx: 2.6, ry: 1.8 }
    ], rng);

    sealOuterBorder(grid);

    const startX = 16, startY = 28;
    grid[Z4_SOUTH_TO_Z3.y][Z4_SOUTH_TO_Z3.x - 1] = T_PASSAGE;
    grid[Z4_SOUTH_TO_Z3.y][Z4_SOUTH_TO_Z3.x]     = T_PASSAGE;
    grid[Z4_WEST_TO_Z1.y][Z4_WEST_TO_Z1.x]       = T_PASSAGE;
    grid[Z4_WEST_TO_Z1.y + 1][Z4_WEST_TO_Z1.x]   = T_PASSAGE;

    const swampLanterns = [{ x: 14, y: 16 }, { x: 17, y: 16 }, { x: 14, y: 10 }, { x: 17, y: 10 }];
    const cemeteryProps = [{ x: 13, y: 5, kind: "cross_ped" }, { x: 19, y: 5, kind: "cross_ped" }];
    placeSolidProps(grid, [swampLanterns, cemeteryProps]);
    const gatePosts = makeGatePosts(grid, [
      { x: Z4_SOUTH_TO_Z3.x - 1, y: Z4_SOUTH_TO_Z3.y, dir: "south" },
      { x: Z4_WEST_TO_Z1.x,      y: Z4_WEST_TO_Z1.y,  dir: "west" }
    ]);

    const minibossSpot = { x: 16, y: 6 };
    const guardianChestSpot = { x: 23, y: 6 };
    const chestSpots = [
      { x: 8,  y: 7 },
      { x: 25, y: 21 },
      { x: 9,  y: 27 }
    ];
    const poiSpots = [
      { x: 20, y: 20, type: "spring" },
      { x: 12, y: 6,  type: "shrine" }
    ];
    clearSpots(grid, [minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [Z4_SOUTH_TO_Z3, Z4_WEST_TO_Z1, minibossSpot, guardianChestSpot, ...chestSpots, ...poiSpots];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    if (typeof pruneIsolatedWalkablePockets === "function") {
      pruneIsolatedWalkablePockets(grid, startX, startY);
    }

    const passages = [];
    pushDualPassage(passages, {
      id: "passage_marais_z4_to_z3",
      x: Z4_SOUTH_TO_Z3.x - 1, y: Z4_SOUTH_TO_Z3.y,
      targetSectorIndex: 3, direction: "prev", kind: "passerelle",
      label: "🪵 Marécage des Cyprès",
      destX: Z3_NORTH_TO_Z4.x - 1, destY: Z3_NORTH_TO_Z4.y + 2, destDir: "down"
    }, 1, 0, 1, 0);
    pushDualPassage(passages, {
      id: "passage_marais_z4_to_z1",
      x: Z4_WEST_TO_Z1.x, y: Z4_WEST_TO_Z1.y,
      targetSectorIndex: 1, direction: "prev", kind: "passerelle",
      label: "🌾 Tourbière aux Roseaux",
      destX: Z1_NORTH_TO_Z4.x - 1, destY: Z1_NORTH_TO_Z4.y + 2, destDir: "down"
    }, 0, 1, 1, 0);

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX: -1, bossY: -1, hasBoss: false,
      passages,
      sectorMeta: {
        sectorIndex: 4, sectorCount: MARAIS_AREAS.length,
        id: "marais_ravine", name: "Ravine des Sources Noires",
        role: "overworld", kind: "ravine", icon: "💧",
        hasBoss: false, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "marais_ravine", themeHint: "marais_ravine",
      subzones: Z4_SUBZONES,
      patrolCount: 6, chestCount: 3, levelShift: 2, sectorProgress: 0.84,
      allowForgeShard: true,
      minibossName: "Sentinelle des Sources",
      minibossSpot, guardianChestSpot, chestSpots, poiSpots,
      landmarks: {
        southTrail: { x: Z4_SOUTH_TO_Z3.x, y: Z4_SOUTH_TO_Z3.y, dir: "south" },
        westTrail:  { x: Z4_WEST_TO_Z1.x,  y: Z4_WEST_TO_Z1.y,  dir: "west" },
        waterfalls: [{ x: 4, y: 10 }, { x: 5, y: 10 }, { x: 26, y: 10 }, { x: 27, y: 10 }],
        waterfallSplash: [{ x: 4, y: 12 }, { x: 5, y: 12 }, { x: 26, y: 12 }, { x: 27, y: 12 }],
        swampLanterns,
        gatePosts,
        bubblingVents: [{ x: 8, y: 14 }, { x: 23, y: 14 }, { x: 11, y: 13 }, { x: 20, y: 13 }],
        cemeteryProps
      }
    };
  }

  /* ==========================================================================
     Z5 : SANCTUAIRE DES MARAIS (26×26 — BOSS SERPENT-VENIN)
     ========================================================================== */
  function buildMaraisSanctuaire(zone, rng) {
    const N = Z5_SIZE;
    const grid = createGrid(N, T_WALL);

    // Douve d'eau sombre entourant la Crypte du Boss
    fillEllipse(grid, 14, 13, 11.2, 10.2, T_HAZARD);
    // Parvis Ouest (arrivée 2-cases + croix)
    fillRect(grid, 1, 10, 5, 15, T_FLOOR);

    // Crypte / Mausolée fortifié du Boss (enceinte 3-cases continue + coins internes parfaits)
    fillRect(grid, 10, 6,  23, 20, T_WALL);  // Enceinte monolithique sans décroché cassé
    fillRect(grid, 10, 12, 11, 14, T_FLOOR); // Seuil d'entrée Ouest entre les deux bastions
    fillRect(grid, 12, 9,  21, 17, T_FLOOR); // Nef dallée & sanctuaire de l'Autel

    // Pont cérémoniel Ouest (x=5..9, y=12..14) + allée dallée vers l'estrade de l'Autel (x=18..21)
    paintRoad(grid, [[1, 12], [4, 12]], 2, T_PATH, false);
    fillRect(grid, 5, 11, 9, 11, T_HAZARD);
    fillRect(grid, 5, 15, 9, 15, T_HAZARD);
    fillRect(grid, 4, 12, 4, 14, T_PATH);
    fillRect(grid, 10, 12, 10, 14, T_PATH);
    fillRect(grid, 5, 12, 9, 14, T_BRIDGE);
    fillRect(grid, 11, 12, 17, 14, T_PATH);

    sealOuterBorder(grid);

    const startX = 3, startY = 13;
    const bossX = 20, bossY = 13;
    grid[Z5_WEST_TO_Z3.y - 1][Z5_WEST_TO_Z3.x] = T_PASSAGE;
    grid[Z5_WEST_TO_Z3.y][Z5_WEST_TO_Z3.x]     = T_PASSAGE;
    grid[bossY][bossX] = T_ALTAR;

    // Colonnes cannelées, braseros animés & obélisques/croix extérieurs (zéro bibliothèque)
    const cryptPillars = [
      { x: 14, y: 10 }, { x: 14, y: 16 },
      { x: 18, y: 10 }, { x: 18, y: 16 }
    ];
    const braziers = [
      { x: 12, y: 11, tall: true }, { x: 12, y: 15, tall: true },
      { x: 16, y: 10, tall: true }, { x: 16, y: 16, tall: true },
      { x: 20, y: 11, tall: true }, { x: 20, y: 15, tall: true }
    ];
    const cemeteryProps = [
      { x: 13, y: 9,  kind: "obelisk" },   { x: 13, y: 17, kind: "obelisk" },
      { x: 20, y: 9,  kind: "cross_ped" }, { x: 20, y: 17, kind: "cross_ped" }
    ];
    placeSolidProps(grid, [cryptPillars, braziers, cemeteryProps]);
    const gatePosts = makeGatePosts(grid, [
      { x: Z5_WEST_TO_Z3.x, y: Z5_WEST_TO_Z3.y - 1, dir: "west" }
    ]);

    const chestSpots = [
      { x: 16, y: 9 },
      { x: 16, y: 17 }
    ];
    const poiSpots = [
      { x: 12, y: 10, type: "spring" }
    ];
    clearSpots(grid, [...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [Z5_WEST_TO_Z3, { x: bossX, y: bossY }, ...chestSpots, ...poiSpots];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);
    if (typeof pruneIsolatedWalkablePockets === "function") {
      pruneIsolatedWalkablePockets(grid, startX, startY);
    }

    const passages = [];
    pushDualPassage(passages, {
      id: "passage_marais_z5_to_z3",
      x: Z5_WEST_TO_Z3.x, y: Z5_WEST_TO_Z3.y - 1,
      targetSectorIndex: 3, direction: "prev", kind: "passerelle",
      label: "🪵 Marécage des Cyprès",
      destX: Z3_EAST_TO_Z5.x - 2, destY: Z3_EAST_TO_Z5.y - 1, destDir: "left"
    }, 0, 1, 0, 1);

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX, bossY, hasBoss: true, hasMiniboss: false,
      passages,
      sectorMeta: {
        sectorIndex: 5, sectorCount: MARAIS_AREAS.length,
        id: "marais_sanctuaire", name: "Crypte du Sanctuaire",
        role: "boss", kind: "sanctuaire", icon: "🐍",
        hasBoss: true, isConnectedBiome: true, isAnnex: false
      },
      isConnectedBiome: true, isAnnex: false,
      areaId: "marais_sanctuaire", themeHint: "marais_sanctuaire",
      subzones: Z5_SUBZONES,
      patrolCount: 3, chestCount: 2, levelShift: 2, sectorProgress: 1.0,
      allowForgeShard: true,
      chestSpots, poiSpots,
      landmarks: {
        westTrail: { x: Z5_WEST_TO_Z3.x, y: Z5_WEST_TO_Z3.y - 1, dir: "west" },
        cryptFloor: { x0: 10, y0: 9, x1: 21, y1: 17 },
        cryptAisle: { x0: 10, y0: 12, x1: 17, y1: 14 },
        cryptDais:  { x0: 18, y0: 11, x1: 21, y1: 15 },
        cryptWalls: { x0: 10, y0: 6, x1: 23, y1: 20 },
        bossAltar: { x: bossX, y: bossY },
        cryptPillars,
        braziers,
        cemeteryProps,
        gatePosts,
        bubblingVents: [{ x: 7, y: 8 }, { x: 7, y: 18 }, { x: 13, y: 4 }, { x: 20, y: 22 }]
      }
    };
  }

  /* ==========================================================================
     Z6 : CABANE DU BATELIER (22×22 — ANNEXE INTÉRIEURE)
     ========================================================================== */
  function buildMaraisCabane(zone, rng) {
    const N = Z6_SIZE;
    const grid = createGrid(N, T_WALL);

    // Antre de la Sorcière (x=3..18, y=4..18)
    fillRect(grid, 3, 4, 18, 18, T_FLOOR);
    // Tapis violet menant de la double porte au chaudron central
    fillRect(grid, 9, 11, 12, 17, T_PATH);
    // Double sortie Sud
    grid[Z6_EXIT.y][Z6_EXIT.x]     = T_PASSAGE;
    grid[Z6_EXIT.y][Z6_EXIT.x + 1] = T_PASSAGE;
    grid[18][10] = T_PATH;
    grid[18][11] = T_PATH;

    // Mobilier bloquant de sorcière (chaudron, alchimie, grimoires, coin repos, apothicaire & reliques)
    grid[8][10]  = T_WALL; grid[8][11]  = T_WALL; // Chaudron bouillonnant central
    grid[10][4]  = T_WALL; grid[10][5]  = T_WALL; // Table d'alchimie & fioles
    grid[10][16] = T_WALL; grid[10][17] = T_WALL; // Pupitre à grimoires & crânes
    grid[13][3]  = T_WALL; grid[13][4]  = T_WALL; // Couchette sombre de la Sorcière
    grid[15][17] = T_WALL; grid[16][17] = T_WALL; // Réserve ingrédients & tonneaux
    const cabaneProps = [
      { x: 3,  y: 7,  kind: "bottles_a" },
      { x: 3,  y: 8,  kind: "barrel_herb" },
      { x: 5,  y: 13, kind: "nightstand" },
      { x: 6,  y: 4,  kind: "pot_plant" },
      { x: 15, y: 4,  kind: "pot_plant" },
      { x: 18, y: 7,  kind: "crystal" },
      { x: 18, y: 8,  kind: "bottles_b" },
      { x: 16, y: 17, kind: "books_stack" }
    ];
    const flamePosts = [{ x: 8, y: 12 }, { x: 13, y: 12 }, { x: 8, y: 15 }, { x: 13, y: 15 }];
    const witchProps = [
      { x: 3,  y: 4,  kind: "pump_lit" },
      { x: 18, y: 4,  kind: "pump_carv" },
      { x: 3,  y: 18, kind: "skull" },
      { x: 18, y: 18, kind: "pump_lit" }
    ];
    placeSolidProps(grid, [flamePosts, witchProps, cabaneProps]);

    sealOuterBorder(grid);

    const startX = 10, startY = 17;
    const chestSpots = [
      { x: 4,  y: 5 },
      { x: 17, y: 5 },
      { x: 4,  y: 16 }
    ];
    const poiSpots = [
      { x: 10, y: 6, type: "spring" },
      { x: 16, y: 13, type: "shrine" }
    ];
    clearSpots(grid, [...chestSpots, ...poiSpots], T_FLOOR);

    const targets = [Z6_EXIT, { x: Z6_EXIT.x + 1, y: Z6_EXIT.y }, ...chestSpots, ...poiSpots];
    for (const pt of targets) ensureReachable(grid, startX, startY, pt.x, pt.y);

    const passages = [
      {
        id: "passage_marais_z6_to_z1_l",
        x: Z6_EXIT.x, y: Z6_EXIT.y,
        targetSectorIndex: 1, direction: "prev", kind: "cabane_exit",
        label: "🌾 Sortir vers la Tourbière",
        destX: Z1_CABIN_DOOR.x, destY: Z1_CABIN_DOOR.y + 2, destDir: "down"
      },
      {
        id: "passage_marais_z6_to_z1_r",
        x: Z6_EXIT.x + 1, y: Z6_EXIT.y,
        targetSectorIndex: 1, direction: "prev", kind: "cabane_exit",
        label: "🌾 Sortir vers la Tourbière",
        destX: Z1_CABIN_DOOR.x + 1, destY: Z1_CABIN_DOOR.y + 2, destDir: "down"
      }
    ];

    return {
      mapSize: N,
      grid,
      startX, startY,
      bossX: -1, bossY: -1, hasBoss: false, hasMiniboss: false,
      passages,
      sectorMeta: {
        sectorIndex: 6, sectorCount: MARAIS_AREAS.length,
        id: "marais_cabane", name: "Maison de la Sorcière",
        role: "annex", kind: "cabane", icon: "🏚️",
        hasBoss: false, isConnectedBiome: true, isAnnex: true
      },
      isConnectedBiome: true, isAnnex: true,
      areaId: "marais_cabane", themeHint: "marais_cabane",
      subzones: Z6_SUBZONES,
      patrolCount: 2, chestCount: 3, levelShift: 2, sectorProgress: 0.74,
      allowForgeShard: false,
      chestSpots, poiSpots,
      landmarks: {
        exitDoor: { x0: Z6_EXIT.x, x1: Z6_EXIT.x + 1, y: Z6_EXIT.y },
        hearth: { x0: 10, x1: 11, y: 3 },
        cauldron: { x: 10, x1: 11, y: 8 },
        alchemyTable: { x0: 4, x1: 5, y: 10 },
        mapDesk: { x0: 16, x1: 17, y: 10 },
        bed: { x0: 3, x1: 4, y: 13 },
        cabaneProps,
        crates: [{ x: 17, y: 15 }, { x: 17, y: 16 }],
        flamePosts,
        witchProps,
        rugs: [
          { x0: 9,  y0: 11, x1: 12, y1: 17 },
          { x0: 4,  y0: 11, x1: 6,  y1: 12 },
          { x0: 15, y0: 11, x1: 17, y1: 12 }
        ]
      }
    };
  }

  function findSubzoneAt(areaIndex, x, y) {
    const map = [Z0_SUBZONES, Z1_SUBZONES, Z2_SUBZONES, Z3_SUBZONES, Z4_SUBZONES, Z5_SUBZONES, Z6_SUBZONES];
    const list = map[areaIndex | 0] || Z0_SUBZONES;
    for (const sz of list) {
      const b = sz.bounds;
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return sz;
    }
    return list[list.length - 1] || null;
  }

  function buildArea(areaIndex, zone, rng) {
    const idx = areaIndex | 0;
    if (idx === 1) return buildMaraisTourbiere(zone, rng);
    if (idx === 2) return buildMaraisCrypte(zone, rng);
    if (idx === 3) return buildMaraisCypres(zone, rng);
    if (idx === 4) return buildMaraisRavine(zone, rng);
    if (idx === 5) return buildMaraisSanctuaire(zone, rng);
    if (idx === 6) return buildMaraisCabane(zone, rng);
    return buildMaraisLisiere(zone, rng);
  }

  window._WE.CONNECTED_BIOMES.marais = {
    zoneId: "marais",
    areas: MARAIS_AREAS,
    buildArea,
    findSubzoneAt,
    isAreaRockyWall,
    isCryptEntranceTile,
    AREA_ROCKY_RECTS,
    Z0_NORTH_TO_Z1, Z0_SOUTH_TO_Z2, Z0_EAST_TO_Z3,
    Z1_SOUTH_TO_Z0, Z1_EAST_TO_Z3, Z1_NORTH_TO_Z4, Z1_CABIN_DOOR,
    Z2_SOUTH_TO_Z0,
    Z3_WS_TO_Z0, Z3_WN_TO_Z1, Z3_NORTH_TO_Z4, Z3_EAST_TO_Z5,
    Z4_SOUTH_TO_Z3, Z4_WEST_TO_Z1,
    Z5_WEST_TO_Z3,
    Z6_EXIT
  };
})();
