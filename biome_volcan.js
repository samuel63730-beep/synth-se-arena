/* BIOME 5 — L'ASCENSION DU VOLCAN CENDRÉ (9 ZONES Z0..Z8 — v75aq Refonte Phase 1)
   Progression verticale Sud -> Nord en 3 paliers + Galeries Minières interconnectées (Z2)
   + Crête sommitale en anneau (Z6) + Arène circulaire du Cratère (Z7, Boss magma_brute) + Grande Forge (Z8).
   Z0 Piémont Volcanique (40x40) | Z1 Village des Forgerons (40x40) | Z2 Galeries Minières (36x36)
   Z3 Faille du Magma (42x42)    | Z4 Flanc des Fumeurs (38x38)     | Z5 Citadelle d'Obsidienne (38x38)
   Z6 Crête des Cendres (38x38)  | Z7 Cœur du Cratère (32x32)       | Z8 Grande Forge (22x22)
   Z9 Salle du Château (24x24) */
window._WE = window._WE || {};
window._WE.CONNECTED_BIOMES = window._WE.CONNECTED_BIOMES || {};

(() => {
  "use strict";
  const {
    T_FLOOR, T_PATH, T_WALL, T_GRASS, T_HAZARD, T_BRIDGE, T_CAMP, T_ALTAR, T_PASSAGE,
    findPath, pruneIsolatedWalkablePockets
  } = window._WE;

  const SIZES = [40, 40, 36, 42, 38, 38, 38, 32, 22, 24];

  /* Points de passage partagés (toutes les liaisons sont bidirectionnelles) */
  const Z0_N_TO_Z1   = { x: 20, y: 2 };
  const Z1_S_TO_Z0   = { x: 20, y: 38 };
  const Z1_FORGE     = { x: 12, y: 12 };
  const Z1_E_TO_Z2   = { x: 38, y: 18 };
  const Z1_N_TO_Z3   = { x: 20, y: 2 };
  const Z2_W_TO_Z1   = { x: 1,  y: 18 };
  const Z2_NW_TO_Z3  = { x: 11, y: 1 };
  const Z2_NE_TO_Z5  = { x: 25, y: 1 };
  const Z3_S_TO_Z1   = { x: 20, y: 40 };
  const Z3_E_TO_Z2   = { x: 40, y: 26 };
  const Z3_NW_TO_Z4  = { x: 10, y: 1 };
  const Z3_NE_TO_Z5  = { x: 31, y: 1 };
  const Z4_S_TO_Z3   = { x: 18, y: 36 };
  const Z4_E_TO_Z5   = { x: 36, y: 18 };
  const Z4_N_TO_Z6   = { x: 18, y: 2 };
  const Z5_WS_TO_Z3  = { x: 1,  y: 26 };
  const Z5_WN_TO_Z4  = { x: 1,  y: 12 };
  const Z5_SE_TO_Z2  = { x: 31, y: 36 };
  const Z5_N_TO_Z6   = { x: 19, y: 1 };
  const Z5_CASTLE    = { x: 19, y: 19 };
  const Z6_SW_TO_Z4  = { x: 8,  y: 36 };
  const Z6_SE_TO_Z5  = { x: 29, y: 36 };
  const Z6_N_TO_Z7   = { x: 19, y: 1 };
  const Z7_S_TO_Z6   = { x: 15, y: 30 };
  const Z8_EXIT      = { x: 10, y: 20 };
  const Z9_EXIT      = { x: 11, y: 22 };

  const VOLCAN_AREAS = [
    {
      id: "volcan_piemont", name: "Piémont Volcanique", role: "overworld", kind: "piste", icon: "🌋",
      hasBoss: false, isAnnex: false,
      sub: "Bivouac d'arrivée, terres ocres, premières coulées de lave et escalier montant au Village",
      hint: "Suivez la chaussée vers le Nord pour atteindre le Village des Forgerons."
    },
    {
      id: "volcan_forgerons", name: "Village des Forgerons", role: "overworld", kind: "village", icon: "⚒️",
      hasBoss: false, isAnnex: false,
      sub: "Grande Forge extérieure, chenal de trempe, rails de mine vers l'Est et escalier vers la Faille",
      hint: "Visitez la Forge (NO), longez les rails vers la Mine (E) ou grimpez vers la Faille (N)."
    },
    {
      id: "volcan_galeries", name: "Galeries Minières", role: "annex", kind: "mine", icon: "⛏️",
      hasBoss: false, isAnnex: true,
      sub: "Carrefour souterrain sur rails reliant le Village (O), la Faille (NO) et la Citadelle (NE)",
      hint: "Suivez les rails de mine pour prendre un raccourci jusqu'à la Citadelle d'Obsidienne."
    },
    {
      id: "volcan_faille", name: "Faille du Magma", role: "overworld", kind: "faille", icon: "🔥",
      hasBoss: false, isAnnex: false,
      sub: "Deux failles de lave encadrant un passage volcanique vers l'îlot central et les deux versants",
      hint: "Traversez l'îlot central gardé pour choisir entre le Flanc des Fumeurs (NO) et la Citadelle (NE)."
    },
    {
      id: "volcan_fumeurs", name: "Flanc des Fumeurs", role: "overworld", kind: "terrasse", icon: "💨",
      hasBoss: false, isAnnex: false,
      sub: "Terrasses de cendres rosées, cratères fumants et pont suspendu Est vers la Citadelle",
      hint: "Remontez les paliers de cendres vers la Crête (N) ou traversez vers la Citadelle (E)."
    },
    {
      id: "volcan_citadelle", name: "Citadelle d'Obsidienne", role: "overworld", kind: "forteresse", icon: "🛡️",
      hasBoss: false, isAnnex: false,
      sub: "Château fort en pierre brune volcanique sur douves de lave, 4 tours rondes, donjon visitable et bivouac avancé",
      hint: "Franchissez les ponts pour visiter le donjon central ou passez par le portail Nord vers la Crête."
    },
    {
      id: "volcan_crete", name: "Crête des Cendres", role: "overworld", kind: "crete", icon: "🌋",
      hasBoss: false, isAnnex: false,
      sub: "Corniche circulaire dominant un immense gouffre de lave bouillonnante au sommet du volcan",
      hint: "Contournez le gouffre par l'Ouest ou l'Est pour rejoindre l'entrée du Cœur du Cratère (N)."
    },
    {
      id: "volcan_cratere", name: "Cœur du Cratère", role: "boss", kind: "sanctuaire", icon: "👑",
      hasBoss: true, isAnnex: false,
      sub: "Caldeira monumentale : Pont des Titans, Arène octogonale du Creuset, Monolithe Couronne et cascades de lave où veille Magma_Brute",
      hint: "Franchissez le Pont des Titans et défiez le Seigneur du Volcan sur le Creuset."
    },
    {
      id: "volcan_forge", name: "Grande Forge des Cendres", role: "annex", kind: "interieur", icon: "🔥",
      hasBoss: false, isAnnex: true,
      sub: "Intérieur chaleureux : double haut-fourneau, enclumes, vitrines d'armes et quartiers des forgerons",
      hint: "Inspectez le fourneau et les notes des prospecteurs avant de ressortir au Sud."
    },
    {
      id: "volcan_chateau", name: "Salle du Château d'Obsidienne", role: "annex", kind: "interieur", icon: "🏰",
      hasBoss: false, isAnnex: true,
      sub: "Grande salle en pierre brune volcanique : canaux de lave intérieurs, estrade du trône, colonnade et trésors",
      hint: "Montez l'escalier royal pour parler aux Veilleurs avant de ressortir au Sud."
    }
  ];

  const SUBZONES = [
    /* Z0 */ [
      { id: "bivouac_piemont", name: "Bivouac du Piémont", icon: "⛺", lvOffset: 0, bounds: { x0: 8, y0: 27, x1: 22, y1: 38 } },
      { id: "coulees_sud", name: "Coulées Froides", icon: "🔥", lvOffset: 0, bounds: { x0: 2, y0: 14, x1: 37, y1: 26 } },
      { id: "marches_village", name: "Marches des Forgerons", icon: "⚒️", lvOffset: 1, bounds: { x0: 10, y0: 1, x1: 30, y1: 13 } }
    ],
    /* Z1 */ [
      { id: "parvis_forge", name: "Parvis de la Forge", icon: "⚒️", lvOffset: 1, bounds: { x0: 4, y0: 4, x1: 19, y1: 18 } },
      { id: "gare_mine", name: "Voie Minière Est", icon: "⛏️", lvOffset: 1, bounds: { x0: 22, y0: 12, x1: 39, y1: 25 } },
      { id: "chenal_trempe", name: "Chenal de Trempe", icon: "🔥", lvOffset: 1, bounds: { x0: 4, y0: 19, x1: 35, y1: 38 } }
    ],
    /* Z2 */ [
      { id: "carrefour_rails", name: "Carrefour des Rails", icon: "⛏️", lvOffset: 2, bounds: { x0: 10, y0: 11, x1: 26, y1: 25 } },
      { id: "galerie_ouest", name: "Galerie du Village", icon: "🕳️", lvOffset: 1, bounds: { x0: 1, y0: 11, x1: 10, y1: 26 } },
      { id: "puits_nord", name: "Puits de la Citadelle", icon: "🛡️", lvOffset: 2, bounds: { x0: 20, y0: 1, x1: 34, y1: 14 } }
    ],
    /* Z3 */ [
      { id: "rive_sud", name: "Rive Basaltique", icon: "🪨", lvOffset: 2, bounds: { x0: 2, y0: 26, x1: 40, y1: 40 } },
      { id: "ilot_magma", name: "Îlot de la Faille", icon: "🔥", lvOffset: 2, bounds: { x0: 14, y0: 15, x1: 28, y1: 26 } },
      { id: "rive_nord", name: "Versant des Deux Chemins", icon: "🌋", lvOffset: 3, bounds: { x0: 2, y0: 1, x1: 40, y1: 14 } }
    ],
    /* Z4 */ [
      { id: "terrasse_basse", name: "Terrasse des Fumerolles", icon: "💨", lvOffset: 2, bounds: { x0: 2, y0: 22, x1: 36, y1: 36 } },
      { id: "pont_cendres", name: "Pont Suspendu", icon: "🌉", lvOffset: 3, bounds: { x0: 22, y0: 12, x1: 37, y1: 22 } },
      { id: "pente_crete", name: "Pente Rosée", icon: "🌋", lvOffset: 3, bounds: { x0: 2, y0: 1, x1: 36, y1: 12 } }
    ],
    /* Z5 */ [
      { id: "cour_citadelle", name: "Cour d'Obsidienne", icon: "🛡️", lvOffset: 3, bounds: { x0: 8, y0: 10, x1: 30, y1: 26 } },
      { id: "bivouac_veilleurs", name: "Bivouac des Veilleurs", icon: "⛺", lvOffset: 3, bounds: { x0: 2, y0: 20, x1: 14, y1: 35 } },
      { id: "parvis_portail", name: "Portail de la Crête", icon: "🔥", lvOffset: 4, bounds: { x0: 10, y0: 1, x1: 28, y1: 10 } }
    ],
    /* Z6 */ [
      { id: "corniche_ouest", name: "Corniche Ouest", icon: "🌋", lvOffset: 4, bounds: { x0: 1, y0: 10, x1: 12, y1: 36 } },
      { id: "corniche_est", name: "Corniche Est", icon: "🔥", lvOffset: 4, bounds: { x0: 26, y0: 10, x1: 37, y1: 36 } },
      { id: "seuil_sommet", name: "Seuil du Cratère", icon: "👑", lvOffset: 4, bounds: { x0: 10, y0: 1, x1: 28, y1: 10 } }
    ],
    /* Z7 */ [
      { id: "seuil_gouffre", name: "Seuil du Gouffre", icon: "🌋", lvOffset: 4, bounds: { x0: 10, y0: 27, x1: 20, y1: 31 } },
      { id: "pont_titans", name: "Pont des Titans", icon: "🔥", lvOffset: 4, bounds: { x0: 12, y0: 21, x1: 18, y1: 26 } },
      { id: "arene_magma", name: "Arène du Creuset", icon: "👑", lvOffset: 4, bounds: { x0: 4, y0: 5, x1: 27, y1: 20 } }
    ],
    /* Z8 */ [
      { id: "atelier_ouest", name: "Atelier des Hauts-Fourneaux", icon: "⚒️", lvOffset: 1, bounds: { x0: 2, y0: 2, x1: 12, y1: 19 } },
      { id: "quartiers_est", name: "Quartiers des Prospecteurs", icon: "🛏️", lvOffset: 1, bounds: { x0: 13, y0: 2, x1: 19, y1: 19 } }
    ],
    /* Z9 */ [
      { id: "nef_chateau", name: "Nef des Braseros", icon: "🔥", lvOffset: 3, bounds: { x0: 2, y0: 8, x1: 21, y1: 21 } },
      { id: "trone_veilleurs", name: "Estrade des Veilleurs", icon: "🏰", lvOffset: 3, bounds: { x0: 2, y0: 2, x1: 21, y1: 7 } }
    ]
  ];

  /* --- UTILITAIRES DE CONSTRUCTION --- */
  const createGrid = (n, fill) => Array.from({ length: n }, () => new Array(n).fill(fill));
  const inB = (g, x, y, m = 1) => x >= m && y >= m && x < g.length - m && y < g.length - m;
  const setT = (g, x, y, t) => { if (inB(g, x, y, 0)) g[y][x] = t; };
  function fillRect(g, x0, y0, x1, y1, t) {
    const n = g.length;
    for (let y = Math.max(0, Math.min(y0, y1)); y <= Math.min(n - 1, Math.max(y0, y1)); y++) {
      for (let x = Math.max(0, Math.min(x0, x1)); x <= Math.min(n - 1, Math.max(x0, x1)); x++) g[y][x] = t;
    }
  }
  function fillEllipse(g, cx, cy, rx, ry, t) {
    const n = g.length;
    for (let y = Math.max(1, Math.floor(cy - ry)); y <= Math.min(n - 2, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(1, Math.floor(cx - rx)); x <= Math.min(n - 2, Math.ceil(cx + rx)); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) g[y][x] = t;
      }
    }
  }
  function carveBand(g, x0, y0, x1, y1, w, t, overLava) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r0 = -Math.floor((w - 1) / 2), r1 = r0 + w - 1;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * f);
      const cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = r0; dy <= r1; dy++) {
        for (let dx = r0; dx <= r1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (!inB(g, nx, ny, 1)) continue;
          if (overLava && g[ny][nx] === T_HAZARD) g[ny][nx] = T_BRIDGE;
          else if (g[ny][nx] !== T_PASSAGE && g[ny][nx] !== T_BRIDGE) g[ny][nx] = t;
        }
      }
    }
  }
  function carvePath(g, pts, w = 2, t = T_PATH, overLava = true) {
    for (let i = 0; i < pts.length - 1; i++) {
      carveBand(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, t, overLava);
    }
  }
  function sealBorder(g) {
    const n = g.length;
    for (let i = 0; i < n; i++) { g[0][i] = T_WALL; g[n - 1][i] = T_WALL; g[i][0] = T_WALL; g[i][n - 1] = T_WALL; }
  }
  function cleanCliffContours(g, protectedPts) {
    const n = g.length;
    const isProt = (x, y) => {
      if (!protectedPts) return false;
      for (let i = 0; i < protectedPts.length; i++) {
        if (protectedPts[i].x === x && protectedPts[i].y === y) return true;
      }
      return false;
    };
    for (let pass = 0; pass < 3; pass++) {
      const toFloor = [], toWall = [];
      for (let y = 1; y < n - 1; y++) {
        for (let x = 1; x < n - 1; x++) {
          if (isProt(x, y)) continue;
          const nW = g[y - 1][x] === T_WALL, sW = g[y + 1][x] === T_WALL;
          const wW = g[y][x - 1] === T_WALL, eW = g[y][x + 1] === T_WALL;
          const cnt = (nW ? 1 : 0) + (sW ? 1 : 0) + (wW ? 1 : 0) + (eW ? 1 : 0);
          if (g[y][x] === T_WALL) {
            if (cnt <= 1 || (!wW && !eW) || (!nW && !sW)) toFloor.push([x, y]);
          } else if (g[y][x] === T_FLOOR && cnt >= 3) {
            toWall.push([x, y]);
          }
        }
      }
      if (!toFloor.length && !toWall.length) break;
      for (let i = 0; i < toFloor.length; i++) g[toFloor[i][1]][toFloor[i][0]] = T_FLOOR;
      for (let i = 0; i < toWall.length; i++) g[toWall[i][1]][toWall[i][0]] = T_WALL;
    }
  }
  function pushPassage(g, list, opts) {
    const w = opts.width || 3;
    const off0 = -Math.floor((w - 1) / 2);
    const axis = opts.axis || "x";
    const ax = opts.approachDx || 0, ay = opts.approachDy || 0;
    const appTile = opts.approachTile !== undefined ? opts.approachTile : T_PATH;
    for (let i = 0; i < w; i++) {
      const px = axis === "x" ? opts.x + off0 + i : opts.x;
      const py = axis === "y" ? opts.y + off0 + i : opts.y;
      if (!inB(g, px, py, 0)) continue;
      g[py][px] = T_PASSAGE;
      list.push({
        id: opts.id + "_" + i, x: px, y: py,
        targetSectorIndex: opts.target, direction: opts.dir || "next", kind: opts.kind || "path",
        label: opts.label, destX: opts.destX, destY: opts.destY, destDir: opts.destDir || "down"
      });
      for (let d = 1; d <= 2; d++) {
        const tx = px + ax * d, ty = py + ay * d;
        if (inB(g, tx, ty, 1) && g[ty][tx] !== T_PASSAGE) g[ty][tx] = appTile;
      }
    }
  }
  function addRails(arr, pts) {
    const push = (px, py, horiz, vert) => {
      if (!arr.some(e => e.x === px && e.y === py)) arr.push({ x: px, y: py, horiz, vert });
    };
    for (let i = 0; i < pts.length - 1; i++) {
      let x = pts[i][0], y = pts[i][1];
      const tx = pts[i + 1][0], ty = pts[i + 1][1];
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
      while (x !== tx || y !== ty) {
        push(x, y, dx !== 0 && dy === 0, dy !== 0 && dx === 0);
        if (x !== tx) x += dx;
        else if (y !== ty) y += dy;
      }
      push(tx, ty, dx !== 0, dy !== 0);
    }
  }
  function ensureReachable(g, sx, sy, tx, ty, fillTile) {
    if (!inB(g, tx, ty, 1)) return;
    if (g[ty][tx] === T_WALL || g[ty][tx] === T_HAZARD) g[ty][tx] = T_FLOOR;
    if (findPath(g, sx, sy, tx, ty)) return;
    if (fillTile !== undefined) carveBand(g, sx, sy, tx, ty, 2, fillTile, false);
    else carveBand(g, sx, sy, tx, ty, 2, T_PATH, true);
  }
  const SOLID_DECOR_KEYS = [
    "volcanoCones", "boulders", "braziers", "steles", "fences",
    "props", "signs", "minecarts", "lanterns", "crystals",
    "pillars", "torches", "banners", "tatteredBanners", "orbs", "npcSpots"
  ];
  function applySolidDecors(g, landmarks, protectedSet) {
    const floorMap = Object.create(null);
    landmarks.solidDecorFloor = floorMap;
    for (let k = 0; k < SOLID_DECOR_KEYS.length; k++) {
      const arr = landmarks[SOLID_DECOR_KEYS[k]];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) {
        const it = arr[i];
        if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
        if (!inB(g, it.x, it.y, 1)) continue;
        const key = it.x + "," + it.y;
        if (protectedSet.has(key)) continue;
        const cur = g[it.y][it.x];
        if (cur === T_WALL || cur === T_HAZARD) continue;
        floorMap[key] = cur;
        g[it.y][it.x] = T_WALL;
      }
    }
  }
  function makeResult(idx, g, startX, startY, opts) {
    const a = VOLCAN_AREAS[idx];
    const chestSpots = opts.chestSpots || [];
    const poiSpots = opts.poiSpots || [];
    const passages = opts.passages || [];
    const targets = [...passages.map(p => ({ x: p.x, y: p.y })), ...chestSpots, ...poiSpots];
    if (opts.hasBoss && opts.bossX >= 0) targets.push({ x: opts.bossX, y: opts.bossY });
    if (opts.minibossSpot) targets.push(opts.minibossSpot);
    if (opts.guardianChestSpot) targets.push(opts.guardianChestSpot);
    if (opts.campSpot) { g[opts.campSpot.y][opts.campSpot.x] = T_CAMP; targets.push(opts.campSpot); }
    for (const pt of targets) ensureReachable(g, startX, startY, pt.x, pt.y, opts.wildTerrain ? T_FLOOR : undefined);
    // Remettre les passages et campement intacts après carve éventuel
    for (const p of passages) g[p.y][p.x] = T_PASSAGE;
    if (opts.campSpot) g[opts.campSpot.y][opts.campSpot.x] = T_CAMP;
    if (opts.hasBoss && opts.bossX >= 0) g[opts.bossY][opts.bossX] = T_ALTAR;
    pruneIsolatedWalkablePockets(g, startX, startY);
    // Garantir qu'aucun passage ne se trouve sur un bord muré
    for (const p of passages) g[p.y][p.x] = T_PASSAGE;
    const protectedSet = new Set();
    protectedSet.add(startX + "," + startY);
    for (const p of passages) protectedSet.add(p.x + "," + p.y);
    for (const c of chestSpots) protectedSet.add(c.x + "," + c.y);
    for (const po of poiSpots) protectedSet.add(po.x + "," + po.y);
    if (opts.campSpot) protectedSet.add(opts.campSpot.x + "," + opts.campSpot.y);
    if (opts.minibossSpot) protectedSet.add(opts.minibossSpot.x + "," + opts.minibossSpot.y);
    if (opts.guardianChestSpot) protectedSet.add(opts.guardianChestSpot.x + "," + opts.guardianChestSpot.y);
    if (opts.hasBoss && opts.bossX >= 0) protectedSet.add(opts.bossX + "," + opts.bossY);
    const landmarks = opts.landmarks || {};
    applySolidDecors(g, landmarks, protectedSet);
    return {
      mapSize: g.length, grid: g, startX, startY,
      bossX: opts.hasBoss ? opts.bossX : -1, bossY: opts.hasBoss ? opts.bossY : -1,
      hasBoss: Boolean(opts.hasBoss),
      hasMiniboss: Boolean(opts.minibossSpot),
      minibossSpot: opts.minibossSpot || null,
      guardianChestSpot: opts.guardianChestSpot || null,
      chestSpots, poiSpots, passages,
      sectorMeta: {
        sectorIndex: idx, sectorCount: VOLCAN_AREAS.length,
        id: a.id, name: a.name, role: a.role, kind: a.kind, icon: a.icon,
        hasBoss: a.hasBoss, isConnectedBiome: true, isAnnex: a.isAnnex
      },
      isConnectedBiome: true, isAnnex: a.isAnnex,
      areaId: a.id, themeHint: a.id,
      subzones: SUBZONES[idx],
      patrolCount: opts.patrolCount !== undefined ? opts.patrolCount : 3,
      chestCount: chestSpots.length,
      levelShift: opts.levelShift || 0,
      sectorProgress: opts.sectorProgress || 0,
      allowForgeShard: Boolean(opts.allowForgeShard),
      landmarks
    };
  }

  /* ========================================================================
     Z0 — PIÉMONT VOLCANIQUE (40×40) — Palier 1 finement sculpté
     ======================================================================== */
  function buildZ0() {
    const N = SIZES[0], g = createGrid(N, T_WALL);
    // Vallée volcanique sculptée en grands paliers nets (pas de dents-de-scie 1×1, zéro trou en y=38)
    fillRect(g, 15, 3,  25, 3,  T_FLOOR); // Palier supérieur devant l'entrée de grotte
    fillRect(g, 8,  6,  32, 14, T_FLOOR); // Haute vallée
    fillRect(g, 4,  13, 36, 26, T_FLOOR); // Grande vallée centrale
    fillRect(g, 3,  16, 8,  23, T_FLOOR); // Crique Ouest
    fillRect(g, 32, 16, 37, 23, T_FLOOR); // Crique Est
    fillRect(g, 7,  26, 33, 33, T_FLOOR); // Vallée basse
    fillRect(g, 11, 32, 29, 36, T_FLOOR); // Parvis d'arrivée Sud
    // Deux premières coulées de lave propres (≥ 4x4, zéro bande fine)
    fillEllipse(g, 11, 20, 3.8, 3.3, T_HAZARD);
    fillEllipse(g, 29, 19, 3.8, 3.4, T_HAZARD);
    // Massifs asymétriques sculptés (L étagé Ouest & piton découpé Est) + épaulements Sud
    fillRect(g, 11, 8, 14, 11, T_WALL);
    fillRect(g, 10, 9, 11, 11, T_WALL);
    fillRect(g, 26, 8, 29, 10, T_WALL);
    fillRect(g, 27, 9, 30, 11, T_WALL);
    fillRect(g, 9, 35, 12, 36, T_WALL);
    fillRect(g, 27, 34, 31, 36, T_WALL);
    // Hautes braises organiques (zones de rencontre)
    fillEllipse(g, 10, 26, 2.8, 1.8, T_GRASS);
    fillEllipse(g, 29, 25, 3.5, 2.5, T_GRASS);
    fillEllipse(g, 16, 17, 2.2, 1.8, T_GRASS);
    fillEllipse(g, 23, 17, 2.2, 1.8, T_GRASS);
    // Chaussée principale Sud -> Nord + boucle Ouest + promontoire Est
    carvePath(g, [[20, 36], [20, 28], [20, 18], [20, 3]], 3, T_PATH, true);
    carvePath(g, [[20, 29], [15, 29], [10, 29], [6, 25], [6, 17], [10, 13], [20, 13]], 2, T_PATH, true);
    carvePath(g, [[20, 27], [30, 27], [35, 21], [34, 14], [29, 13], [20, 13]], 2, T_PATH, true);
    // Escalier monumental encastré dans la falaise vers la grotte Nord
    fillRect(g, 19, 3, 21, 6, T_PATH);
    const z0Prot = [];
    for (let y = 1; y <= 5; y++) for (let x = 15; x <= 25; x++) z0Prot.push({ x, y });
    cleanCliffContours(g, z0Prot);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z0_to_z1", axis: "x", x: Z0_N_TO_Z1.x, y: Z0_N_TO_Z1.y, approachDy: 1,
      target: 1, dir: "next", kind: "stair_up", label: "⚒️ Village des Forgerons",
      destX: Z1_S_TO_Z0.x, destY: Z1_S_TO_Z0.y - 2, destDir: "up"
    });
    return makeResult(0, g, 20, 35, {
      campSpot: { x: 13, y: 33 },
      chestSpots: [{ x: 6, y: 18 }, { x: 35, y: 16 }, { x: 25, y: 7 }],
      poiSpots: [{ x: 13, y: 26, type: "stele" }, { x: 30, y: 24, type: "shrine" }],
      passages, patrolCount: 3, levelShift: 0, sectorProgress: 0.05, allowForgeShard: false,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 14, y1: 8,  h: 4 },
          { x0: 26, y0: 0,  x1: 39, y1: 8,  h: 4 },
          { x0: 15, y0: 0,  x1: 25, y1: 5,  h: 1 },
          { x0: 10, y0: 7,  x1: 14, y1: 11, h: 2 },
          { x0: 10, y0: 9,  x1: 11, y1: 11, h: 1 },
          { x0: 26, y0: 7,  x1: 29, y1: 11, h: 3 },
          { x0: 29, y0: 10, x1: 31, y1: 12, h: 1 },
          { x0: 0,  y0: 9,  x1: 8,  y1: 27, h: 3 },
          { x0: 32, y0: 9,  x1: 39, y1: 27, h: 2 },
          { x0: 0,  y0: 28, x1: 14, y1: 39, h: 1 },
          { x0: 25, y0: 28, x1: 39, y1: 39, h: 1 }
        ],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 5, style: "ochre" }],
        caveEntries: [{ x: 20, y: 2, style: "ochre" }],
        volcanoCones: [
          { x: 16, y: 11, kind: "cone_dark" }, { x: 24, y: 11, kind: "vent_dark" },
          { x: 29, y: 29, kind: "cone_ash" },  { x: 16, y: 7,  kind: "lavapot_ash" },
          { x: 16, y: 21, kind: "lavapot_dark" }, { x: 24, y: 20, kind: "lavapot_dark" }
        ],
        boulders: [
          { x: 25, y: 33, kind: "boulder_a" }, { x: 16, y: 24, kind: "boulder_b" },
          { x: 31, y: 29, kind: "boulder_c" }
        ],
        braziers: [{ x: 17, y: 3 }, { x: 23, y: 3 }, { x: 18, y: 6 }, { x: 22, y: 6 }, { x: 18, y: 34 }, { x: 22, y: 34 }],
        steles: [{ x: 12, y: 24, kind: "stele_a" }, { x: 24, y: 24, kind: "stele_b" }],
        fences: [
          { x: 11, y: 31 }, { x: 12, y: 31 }, { x: 13, y: 31 }, { x: 14, y: 31 }, { x: 15, y: 31 },
          { x: 11, y: 32 }, { x: 11, y: 33 }
        ],
        props: [
          { x: 12, y: 32, kind: "crate", w: 22, h: 22 },
          { x: 15, y: 32, kind: "logs", w: 24, h: 22 }
        ],
        signs: [{ x: 22, y: 33, text: "Nord : Village des Forgerons" }]
      }
    });
  }

  /* ========================================================================
     Z1 — VILLAGE DES FORGERONS (40×40) — Palier 1 finement sculpté
     Forge extérieure 7×7 + marches parvis + Chenal de trempe + Rails Est + Escalier Nord
     ======================================================================== */
  function buildZ1() {
    const N = SIZES[1], g = createGrid(N, T_WALL);
    // Terrasses villageoises sculptées en paliers nets (zéro dent-de-scie 1×1)
    fillRect(g, 16, 3,  24, 3,  T_FLOOR); // Palier supérieur devant la grotte Nord
    fillRect(g, 16, 6,  24, 12, T_FLOOR); // Parvis Nord & pied d'escalier
    fillRect(g, 6,  5,  15, 12, T_FLOOR); // Cour autour de la Grande Forge
    fillRect(g, 25, 5,  33, 14, T_FLOOR); // Terrasse Nord-Est
    fillRect(g, 5,  11, 34, 29, T_FLOOR); // Grande terrasse du village
    fillRect(g, 28, 14, 38, 23, T_FLOOR); // Voie minière Est
    fillRect(g, 7,  29, 33, 34, T_FLOOR); // Terrasse Sud
    fillRect(g, 16, 34, 24, 38, T_FLOOR); // Gorge d'arrivée Sud
    // Emplacement EXACT de la Grande Forge (7x7 solides : x=9..15, y=5..11 — 0 anneau de falaise !)
    fillRect(g, 9, 5, 15, 11, T_WALL);
    // Parvis pavé devant les marches de la porte (x=9..15, y=12..15)
    fillRect(g, 9, 12, 15, 15, T_PATH);
    // Chenal de lave de trempe (≥ 4 cases de haut) séparant le bas et le haut du village
    fillRect(g, 5, 25, 34, 28, T_HAZARD);
    // Hautes braises discrètes sur les flancs
    fillEllipse(g, 7, 32, 2.5, 2.0, T_GRASS);
    fillEllipse(g, 31, 32, 3.0, 2.2, T_GRASS);
    fillEllipse(g, 29, 9, 2.6, 2.0, T_GRASS);
    // Allées & ponts au-dessus du chenal
    carvePath(g, [[20, 38], [20, 29], [20, 24], [20, 3]], 3, T_PATH, true);
    carvePath(g, [[12, 13], [12, 18], [20, 18], [38, 18]], 3, T_PATH, true);
    carvePath(g, [[12, 18], [12, 32], [20, 32]], 2, T_PATH, true);
    carvePath(g, [[20, 14], [28, 14], [32, 18]], 2, T_PATH, true);
    // Éperons rocheux encadrant la bouche de galerie minière Est (y=17..19)
    fillRect(g, 36, 14, 38, 16, T_WALL);
    fillRect(g, 36, 20, 38, 23, T_WALL);
    // Protéger la Forge 7x7 et le palier/escalier Nord lors du lissage
    const z1Prot = [];
    for (let y = 5; y <= 11; y++) for (let x = 9; x <= 15; x++) z1Prot.push({ x, y });
    for (let y = 1; y <= 5; y++) for (let x = 16; x <= 24; x++) z1Prot.push({ x, y });
    cleanCliffContours(g, z1Prot);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z1_to_z0", axis: "x", x: Z1_S_TO_Z0.x, y: Z1_S_TO_Z0.y, approachDy: -1,
      target: 0, dir: "prev", kind: "stair_down", label: "🌋 Piémont Volcanique",
      destX: Z0_N_TO_Z1.x, destY: Z0_N_TO_Z1.y + 1, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z1_to_z3", axis: "x", x: Z1_N_TO_Z3.x, y: Z1_N_TO_Z3.y, approachDy: 1,
      target: 3, dir: "next", kind: "stair_up", label: "🔥 Faille du Magma",
      destX: Z3_S_TO_Z1.x, destY: Z3_S_TO_Z1.y - 2, destDir: "up"
    });
    pushPassage(g, passages, {
      id: "v_z1_to_z2", axis: "y", x: Z1_E_TO_Z2.x, y: Z1_E_TO_Z2.y, approachDx: -1,
      target: 2, dir: "next", kind: "mine_entry", label: "⛏️ Galeries Minières",
      destX: Z2_W_TO_Z1.x + 2, destY: Z2_W_TO_Z1.y, destDir: "right"
    });
    // Triple passage centré sur les marches en bois de la Grande Forge (x=11..13, y=12)
    for (let i = 0; i < 3; i++) {
      const px = 11 + i, py = 12;
      g[py][px] = T_PASSAGE;
      passages.push({
        id: "v_z1_to_z8_" + i, x: px, y: py,
        targetSectorIndex: 8, direction: "next", kind: "door_in",
        label: "🔥 Grande Forge des Cendres",
        destX: Z8_EXIT.x, destY: Z8_EXIT.y - 2, destDir: "up"
      });
    }
    const mineRails = [];
    addRails(mineRails, [[15, 18], [38, 18]]);
    const fences = [];
    for (let fx = 6; fx <= 11; fx++) fences.push({ x: fx, y: 24 });
    for (let fx = 14; fx <= 17; fx++) fences.push({ x: fx, y: 24 });
    for (let fx = 23; fx <= 33; fx++) fences.push({ x: fx, y: 24 });

    return makeResult(1, g, 20, 35, {
      chestSpots: [{ x: 7, y: 15 }, { x: 31, y: 31 }, { x: 30, y: 9 }],
      poiSpots: [{ x: 16, y: 15, type: "shrine" }, { x: 24, y: 14, type: "stele" }],
      passages, patrolCount: 3, levelShift: 1, sectorProgress: 0.16, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 15, y1: 4,  h: 4 },
          { x0: 25, y0: 0,  x1: 39, y1: 4,  h: 4 },
          { x0: 16, y0: 0,  x1: 24, y1: 5,  h: 1 },
          { x0: 32, y0: 5,  x1: 39, y1: 10, h: 2 },
          { x0: 34, y0: 10, x1: 39, y1: 13, h: 1 },
          { x0: 36, y0: 14, x1: 39, y1: 16, h: 2 },
          { x0: 36, y0: 20, x1: 39, y1: 23, h: 1 },
          { x0: 0,  y0: 5,  x1: 7,  y1: 24, h: 3 },
          { x0: 0,  y0: 29, x1: 12, y1: 39, h: 2 },
          { x0: 12, y0: 34, x1: 18, y1: 39, h: 1 },
          { x0: 22, y0: 34, x1: 28, y1: 39, h: 2 },
          { x0: 28, y0: 29, x1: 39, y1: 39, h: 1 }
        ],
        forgeBuilding: { x0: 9, y0: 5, x1: 15, y1: 11, doorX0: 11, doorX1: 13, doorY: 12, parvisX0: 9, parvisY0: 12, parvisX1: 15, parvisY1: 15 },
        mineEntries: [{ x: 38, y: 18, dir: "E" }],
        mineRails,
        minecarts: [{ x: 16, y: 18, dir: "h" }],
        lanterns: [
          { x: 17, y: 16, kind: "lantern_l" },
          { x: 23, y: 16, kind: "lantern_l" },
          { x: 34, y: 16, kind: "lantern_r" }
        ],
        fences,
        props: [
          { x: 9,  y: 13, kind: "coal_bin", w: 20, h: 36, ox: 6, oy: -6 },
          { x: 15, y: 13, kind: "quench_bin", w: 20, h: 36, ox: 6, oy: -6 },
          { x: 9,  y: 15, kind: "crates_sm", w: 32, h: 18, ox: 0, oy: 10 },
          { x: 14, y: 15, kind: "forge_sign_w", w: 30, h: 16, ox: 1, oy: 10 },
          { x: 27, y: 20, kind: "logs", w: 24, h: 22 },
          { x: 30, y: 20, kind: "crate", w: 22, h: 22 }
        ],
        npcSpots: [
          { id: "apprenti_volcan", name: "Apprenti Forgeron Taro", role: "apprentice", x: 16, y: 14, dir: "left" }
        ],
        stairs: [{ x0: 19, y0: 4, x1: 21, y1: 5, style: "ochre" }],
        caveEntries: [{ x: 20, y: 2, style: "ochre" }],
        braziers: [{ x: 10, y: 14 }, { x: 14, y: 14 }, { x: 18, y: 24 }, { x: 22, y: 24 }, { x: 18, y: 6 }, { x: 22, y: 6 }],
        volcanoCones: [{ x: 6, y: 22, kind: "lavapot_dark" }, { x: 33, y: 22, kind: "lavapot_dark" }],
        signs: [{ x: 23, y: 33, text: "O : Forge · E : Mine · N : Faille" }]
      }
    });
  }

  /* ========================================================================
     Z2 — GALERIES MINIÈRES (36×36) — Carrefour souterrain 3 voies (Z1 / Z3 / Z5)
     ======================================================================== */
  function buildZ2() {
    const N = SIZES[2], g = createGrid(N, T_WALL);
    // Salles souterraines nettes en paliers larges (zéro rocher orphelin Nord ni fente Est)
    fillRect(g, 5,  13, 30, 22, T_FLOOR); // Grande salle centrale
    fillRect(g, 8,  7,  28, 14, T_FLOOR); // Haut de caverne
    fillRect(g, 9,  2,  13, 14, T_FLOOR); // Tunnel Nord-Ouest
    fillRect(g, 23, 2,  27, 14, T_FLOOR); // Tunnel Nord-Est
    fillRect(g, 2,  15, 14, 21, T_FLOOR); // Galerie Ouest
    fillRect(g, 4,  22, 19, 29, T_FLOOR); // Alcôve cristalline SO & bassin
    fillRect(g, 19, 22, 30, 30, T_FLOOR); // Chambre au trésor SE
    // Pilier rocheux massif entre les deux tunnels Nord
    fillRect(g, 15, 2, 21, 6, T_WALL);
    // Deux bassins de lave encadrés (≥ 4x4)
    fillRect(g, 15, 8, 20, 12, T_HAZARD);
    fillRect(g, 8, 23, 14, 28, T_HAZARD);
    // Rencontres souterraines
    fillEllipse(g, 26, 26, 2.8, 2.2, T_GRASS);
    fillEllipse(g, 16, 17, 2.2, 2.0, T_GRASS);
    cleanCliffContours(g);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z2_to_z1", axis: "y", x: Z2_W_TO_Z1.x, y: Z2_W_TO_Z1.y, approachDx: 1, approachTile: T_FLOOR,
      target: 1, dir: "prev", kind: "mine_exit", label: "⚒️ Village des Forgerons",
      destX: Z1_E_TO_Z2.x - 2, destY: Z1_E_TO_Z2.y, destDir: "left"
    });
    pushPassage(g, passages, {
      id: "v_z2_to_z3", axis: "x", x: Z2_NW_TO_Z3.x, y: Z2_NW_TO_Z3.y, approachDy: 1, approachTile: T_FLOOR,
      target: 3, dir: "next", kind: "mine_exit", label: "🔥 Faille du Magma",
      destX: Z3_E_TO_Z2.x - 2, destY: Z3_E_TO_Z2.y, destDir: "left"
    });
    pushPassage(g, passages, {
      id: "v_z2_to_z5", axis: "x", x: Z2_NE_TO_Z5.x, y: Z2_NE_TO_Z5.y, approachDy: 1, approachTile: T_FLOOR,
      target: 5, dir: "next", kind: "mine_exit", label: "🛡️ Citadelle d'Obsidienne",
      destX: Z5_SE_TO_Z2.x, destY: Z5_SE_TO_Z2.y - 2, destDir: "up"
    });
    const mineRails = [];
    addRails(mineRails, [[1, 18], [25, 18], [25, 1]]);
    addRails(mineRails, [[11, 18], [11, 1]]);
    addRails(mineRails, [[20, 18], [20, 26], [27, 26]]);

    return makeResult(2, g, 4, 18, {
      wildTerrain: true,
      chestSpots: [{ x: 29, y: 28 }, { x: 29, y: 23 }, { x: 5, y: 28 }],
      poiSpots: [{ x: 18, y: 20, type: "stele" }, { x: 22, y: 24, type: "shrine" }],
      passages, patrolCount: 3, levelShift: 2, sectorProgress: 0.30, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 35, y1: 7,  h: 3 },
          { x0: 14, y0: 4,  x1: 22, y1: 7,  h: 3 },
          { x0: 27, y0: 12, x1: 35, y1: 16, h: 2 },
          { x0: 0,  y0: 29, x1: 35, y1: 35, h: 2 }
        ],
        mineEntries: [{ x: 1, y: 18, dir: "W" }, { x: 11, y: 1, dir: "N" }, { x: 25, y: 1, dir: "N" }],
        mineRails,
        minecarts: [{ x: 15, y: 18, dir: "h" }, { x: 25, y: 10, dir: "v" }, { x: 11, y: 7, dir: "v" }, { x: 26, y: 26, dir: "h" }],
        braziers: [{ x: 9, y: 16 }, { x: 13, y: 16 }, { x: 23, y: 16 }, { x: 27, y: 16 }, { x: 19, y: 24 }, { x: 7, y: 22 }],
        lanterns: [
          { x: 6, y: 16, kind: "lantern_l" }, { x: 10, y: 12, kind: "lantern_l" },
          { x: 24, y: 13, kind: "lantern_r" }, { x: 27, y: 22, kind: "lantern_r" }
        ],
        crystals: [
          { x: 5, y: 24 }, { x: 7, y: 28 }, { x: 22, y: 10 },
          { x: 29, y: 25 }, { x: 13, y: 8 }, { x: 28, y: 16 }
        ],
        props: [
          { x: 14, y: 16, kind: "pickaxe", w: 22, h: 22 },
          { x: 21, y: 20, kind: "crate", w: 22, h: 22 },
          { x: 16, y: 21, kind: "logs", w: 24, h: 22 },
          { x: 27, y: 28, kind: "crate", w: 22, h: 22 },
          { x: 9,  y: 5,  kind: "logs", w: 24, h: 22 }
        ]
      }
    });
  }

  /* ========================================================================
     Z3 — FAILLE DU MAGMA (42×42) — Rivière de lave en S lissée + 3 ponts + Îlot Miniboss
     ======================================================================== */
  function buildZ3() {
    const N = SIZES[3], g = createGrid(N, T_WALL);
    // Grande faille sculptée en paliers larges (zéro dent-de-scie 1×1)
    fillRect(g, 6, 3,  36, 38, T_FLOOR);
    fillRect(g, 4, 9,  38, 33, T_FLOOR);
    fillRect(g, 3, 14, 39, 29, T_FLOOR);
    // Deux failles de lave épaisses (≥ 5 cases) encadrant le passage central du Miniboss
    let prevCy = null;
    for (let x = 2; x <= 16; x++) {
      const cy = Math.round(21 + Math.sin((x - 5) * 0.14) * 5);
      const y0 = prevCy === null ? cy - 2 : Math.min(cy, prevCy) - 2;
      const y1 = prevCy === null ? cy + 2 : Math.max(cy, prevCy) + 2;
      for (let y = y0; y <= y1; y++) if (inB(g, x, y, 2)) g[y][x] = T_HAZARD;
      prevCy = cy;
    }
    prevCy = null;
    for (let x = 27; x < N - 2; x++) {
      const cy = Math.round(21 + Math.sin((x - 5) * 0.14) * 5);
      const y0 = prevCy === null ? cy - 2 : Math.min(cy, prevCy) - 2;
      const y1 = prevCy === null ? cy + 2 : Math.max(cy, prevCy) + 2;
      for (let y = y0; y <= y1; y++) if (inB(g, x, y, 2)) g[y][x] = T_HAZARD;
      prevCy = cy;
    }
    // Îlot central de l'arène du Miniboss
    fillEllipse(g, 21, 21, 5.2, 4.4, T_FLOOR);
    fillRect(g, 18, 18, 24, 24, T_FLOOR);
    // Hautes braises
    fillEllipse(g, 10, 32, 3.2, 2.5, T_GRASS);
    fillEllipse(g, 33, 32, 3.0, 2.5, T_GRASS);
    fillEllipse(g, 21, 9,  3.6, 2.4, T_GRASS);
    // Accès bruts en bordure de falaise (NO, NE, Sud, Est mine)
    fillRect(g, 9,  1,  11, 3,  T_FLOOR);
    fillRect(g, 30, 1,  32, 3,  T_FLOOR);
    fillRect(g, 19, 38, 21, 40, T_FLOOR);
    fillRect(g, 38, 25, 40, 27, T_FLOOR);
    // Promontoire Nord central, éperons basaltiques latéraux & petits ressauts bas Sud
    fillRect(g, 16, 1, 25, 5, T_WALL);
    fillRect(g, 1, 12, 5, 15, T_WALL);
    fillRect(g, 37, 3, 40, 8, T_WALL);
    fillRect(g, 11, 36, 15, 39, T_WALL);
    fillRect(g, 26, 36, 30, 39, T_WALL);
    cleanCliffContours(g);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z3_to_z1", axis: "x", x: Z3_S_TO_Z1.x, y: Z3_S_TO_Z1.y, approachDy: -1, approachTile: T_FLOOR,
      target: 1, dir: "prev", kind: "stair_down", label: "⚒️ Village des Forgerons",
      destX: Z1_N_TO_Z3.x, destY: Z1_N_TO_Z3.y + 1, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z3_to_z2", axis: "y", x: Z3_E_TO_Z2.x, y: Z3_E_TO_Z2.y, approachDx: -1, approachTile: T_FLOOR,
      target: 2, dir: "next", kind: "mine_entry", label: "⛏️ Galeries Minières",
      destX: Z2_NW_TO_Z3.x, destY: Z2_NW_TO_Z3.y + 2, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z3_to_z4", axis: "x", x: Z3_NW_TO_Z4.x, y: Z3_NW_TO_Z4.y, approachDy: 1, approachTile: T_FLOOR,
      target: 4, dir: "next", kind: "path", label: "💨 Flanc des Fumeurs",
      destX: Z4_S_TO_Z3.x, destY: Z4_S_TO_Z3.y - 2, destDir: "up"
    });
    pushPassage(g, passages, {
      id: "v_z3_to_z5", axis: "x", x: Z3_NE_TO_Z5.x, y: Z3_NE_TO_Z5.y, approachDy: 1, approachTile: T_FLOOR,
      target: 5, dir: "next", kind: "path", label: "🛡️ Citadelle d'Obsidienne",
      destX: Z5_WS_TO_Z3.x + 2, destY: Z5_WS_TO_Z3.y, destDir: "right"
    });
    const mineRails = [];
    addRails(mineRails, [[34, 26], [40, 26]]);

    return makeResult(3, g, 20, 37, {
      wildTerrain: true,
      minibossSpot: { x: 21, y: 21 },
      guardianChestSpot: { x: 23, y: 19 },
      chestSpots: [{ x: 6, y: 34 }, { x: 36, y: 9 }, { x: 7, y: 9 }],
      poiSpots: [{ x: 16, y: 33, type: "stele" }, { x: 25, y: 12, type: "shrine" }],
      passages, patrolCount: 4, levelShift: 2, sectorProgress: 0.44, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 9,  y1: 6,  h: 4 },
          { x0: 12, y0: 0,  x1: 29, y1: 6,  h: 4 },
          { x0: 33, y0: 0,  x1: 41, y1: 6,  h: 4 },
          { x0: 16, y0: 3,  x1: 25, y1: 6,  h: 3 },
          { x0: 0,  y0: 11, x1: 6,  y1: 17, h: 3 },
          { x0: 35, y0: 3,  x1: 41, y1: 8,  h: 3 },
          { x0: 10, y0: 36, x1: 16, y1: 41, h: 1 },
          { x0: 25, y0: 36, x1: 31, y1: 41, h: 1 }
        ],
        mineEntries: [{ x: 40, y: 26, dir: "E" }],
        mineRails,
        minecarts: [{ x: 35, y: 26, dir: "h" }],
        volcanoCones: [
          { x: 7,  y: 13, kind: "vent_dark" },   { x: 35, y: 12, kind: "dcone_dark" },
          { x: 16, y: 35, kind: "cone_dark" },   { x: 26, y: 7,  kind: "lavapot_dark" }
        ],
        boulders: [{ x: 14, y: 35, kind: "boulder_b" }, { x: 27, y: 35, kind: "boulder_c" }],
        steles: [{ x: 19, y: 18, kind: "stele_b" }, { x: 23, y: 18, kind: "stele_c" }],
        lanterns: [{ x: 36, y: 24, kind: "lantern_l" }, { x: 36, y: 28, kind: "lantern_r" }],
        runeTiles: [{ x: 20, y: 20 }, { x: 22, y: 20 }, { x: 20, y: 22 }, { x: 22, y: 22 }],
        braziers: [{ x: 18, y: 18 }, { x: 24, y: 18 }, { x: 18, y: 24 }, { x: 24, y: 24 }]
      }
    });
  }

  /* ========================================================================
     Z4 — FLANC DES FUMEURS (38×38) — Terrasses de cendres rosées & Pont suspendu
     ======================================================================== */
  function buildZ4() {
    const N = SIZES[4], g = createGrid(N, T_WALL);
    // Terrasses étagées de cendres rosées en paliers larges (zéro dent-de-scie 1×1)
    fillRect(g, 14, 3,  22, 3,  T_FLOOR); // Palier supérieur devant la grotte Nord
    fillRect(g, 8,  6,  31, 11, T_FLOOR); // Palier supérieur
    fillRect(g, 4,  11, 34, 27, T_FLOOR); // Grande terrasse médiane (inclut coffre 32,26)
    fillRect(g, 24, 15, 36, 21, T_FLOOR); // Accès pont suspendu Est
    fillRect(g, 7,  25, 31, 31, T_FLOOR); // Terrasse basse
    fillRect(g, 14, 31, 23, 36, T_FLOOR); // Gorge Sud
    // Grande coulée volcanique Est de falaise à falaise, franchie uniquement par le pont suspendu vers Z5
    fillRect(g, 24, 6, 29, 28, T_HAZARD);
    // Bassin fumant central-Ouest (sans pont inutile)
    fillEllipse(g, 11, 20, 3.8, 3.2, T_HAZARD);
    // Rencontres
    fillEllipse(g, 12, 10, 3.4, 2.5, T_GRASS);
    fillEllipse(g, 13, 30, 3.2, 2.2, T_GRASS);
    fillEllipse(g, 32, 12, 2.5, 2.5, T_GRASS);
    // Pont suspendu Est (seul passage vers la rive Est et la Citadelle)
    fillRect(g, 24, 17, 29, 19, T_BRIDGE);
    // Butte-terrasse intérieure & rebord bas SE (ferme le contournement Sud du pont Est)
    fillRect(g, 10, 13, 14, 15, T_WALL);
    fillRect(g, 24, 29, 29, 32, T_WALL);
    const z4Prot = [];
    for (let y = 1; y <= 5; y++) for (let x = 14; x <= 22; x++) z4Prot.push({ x, y });
    cleanCliffContours(g, z4Prot);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z4_to_z3", axis: "x", x: Z4_S_TO_Z3.x, y: Z4_S_TO_Z3.y, approachDy: -1, approachTile: T_FLOOR,
      target: 3, dir: "prev", kind: "path", label: "🔥 Faille du Magma",
      destX: Z3_NW_TO_Z4.x, destY: Z3_NW_TO_Z4.y + 2, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z4_to_z5", axis: "y", x: Z4_E_TO_Z5.x, y: Z4_E_TO_Z5.y, approachDx: -1, approachTile: T_FLOOR,
      target: 5, dir: "next", kind: "bridge", label: "🛡️ Citadelle d'Obsidienne",
      destX: Z5_WN_TO_Z4.x + 2, destY: Z5_WN_TO_Z4.y, destDir: "right"
    });
    pushPassage(g, passages, {
      id: "v_z4_to_z6", axis: "x", x: Z4_N_TO_Z6.x, y: Z4_N_TO_Z6.y, approachDy: 1, approachTile: T_FLOOR,
      target: 6, dir: "next", kind: "stair_up", label: "🌋 Crête des Cendres",
      destX: Z6_SW_TO_Z4.x, destY: Z6_SW_TO_Z4.y - 2, destDir: "up"
    });
    // Escalier Nord uniquement (marches sombres rendues via findStair, posé après pushPassage)
    fillRect(g, 17, 4, 19, 5, T_PATH);
    const fences = [];
    for (let fy = 11; fy <= 15; fy++) fences.push({ x: 23, y: fy });
    for (let fy = 21; fy <= 26; fy++) fences.push({ x: 23, y: fy });

    return makeResult(4, g, 18, 33, {
      wildTerrain: true,
      chestSpots: [{ x: 6, y: 15 }, { x: 32, y: 10 }, { x: 32, y: 26 }],
      poiSpots: [{ x: 10, y: 26, type: "stele" }, { x: 21, y: 10, type: "shrine" }],
      passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.56, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 13, y1: 6,  h: 4 },
          { x0: 23, y0: 0,  x1: 37, y1: 6,  h: 4 },
          { x0: 14, y0: 0,  x1: 22, y1: 5,  h: 1 },
          { x0: 0,  y0: 6,  x1: 6,  y1: 14, h: 3 },
          { x0: 0,  y0: 15, x1: 5,  y1: 27, h: 2 },
          { x0: 10, y0: 12, x1: 14, y1: 15, h: 1 },
          { x0: 22, y0: 29, x1: 28, y1: 34, h: 1 },
          { x0: 28, y0: 29, x1: 37, y1: 37, h: 2 },
          { x0: 0,  y0: 29, x1: 14, y1: 37, h: 1 }
        ],
        stairs: [{ x0: 17, y0: 4, x1: 19, y1: 5, style: "dark" }],
        caveEntries: [{ x: 18, y: 2, style: "ash" }],
        volcanoCones: [
          { x: 11, y: 14, kind: "vent_ash" },   { x: 15, y: 25, kind: "cone_ash" },
          { x: 22, y: 24, kind: "lavapot_ash" },{ x: 31, y: 22, kind: "vent_ash" },
          { x: 13, y: 24, kind: "dcone_ash" },  { x: 21, y: 13, kind: "cone_ash" }
        ],
        steles: [{ x: 16, y: 15, kind: "stele_a" }, { x: 16, y: 31, kind: "stele_b" }],
        fences,
        lanterns: [{ x: 22, y: 16, kind: "lantern_l" }, { x: 31, y: 16, kind: "lantern_r" }],
        braziers: [{ x: 23, y: 16 }, { x: 23, y: 20 }, { x: 30, y: 16 }, { x: 30, y: 20 }]
      }
    });
  }

  /* ========================================================================
     Z5 — CITADELLE D'OBSIDIENNE (38×38) — Château fort pierre brune + Douves + Donjon visitable
     ======================================================================== */
  function buildZ5() {
    const N = SIZES[5], g = createGrid(N, T_WALL);
    fillRect(g, 2, 2, N - 3, N - 3, T_FLOOR);
    // Douves de lave continues de 3 cases tout autour de l'île du château
    fillRect(g, 7, 7, 31, 31, T_HAZARD);
    // Îlot central du château fort (19×19 centré sur 19,19)
    fillRect(g, 10, 10, 28, 28, T_FLOOR);
    // Bastions d'angle extérieurs (NO / NE)
    fillRect(g, 3, 3, 6, 6, T_WALL);
    fillRect(g, 31, 3, 34, 6, T_WALL);
    // 4 Tours rondes d'angle (3×3 chacune)
    const towers = [
      { id: "nw", x0: 10, y0: 10, x1: 12, y1: 12 },
      { id: "ne", x0: 26, y0: 10, x1: 28, y1: 12 },
      { id: "sw", x0: 10, y0: 26, x1: 12, y1: 28 },
      { id: "se", x0: 26, y0: 26, x1: 28, y1: 28 }
    ];
    for (const tw of towers) fillRect(g, tw.x0, tw.y0, tw.x1, tw.y1, T_WALL);
    // 4 Courtines crénelées (8 segments, ouvertes devant les 4 portes cardinales)
    const ramparts = [
      { x0: 13, y0: 10, x1: 17, y1: 11, dir: "h" },
      { x0: 21, y0: 10, x1: 25, y1: 11, dir: "h" },
      { x0: 13, y0: 27, x1: 17, y1: 28, dir: "h" },
      { x0: 21, y0: 27, x1: 25, y1: 28, dir: "h" },
      { x0: 10, y0: 13, x1: 10, y1: 17, dir: "v" },
      { x0: 10, y0: 21, x1: 10, y1: 25, dir: "v" },
      { x0: 28, y0: 13, x1: 28, y1: 17, dir: "v" },
      { x0: 28, y0: 21, x1: 28, y1: 25, dir: "v" }
    ];
    for (const rm of ramparts) fillRect(g, rm.x0, rm.y0, rm.x1, rm.y1, T_WALL);
    // Grand Donjon central (9×5 solides, porte visitable centrée en x=18..20, y=19)
    const keep = {
      x0: 15, y0: 14, x1: 23, y1: 18,
      doorX0: 18, doorX1: 20, doorY: 19,
      parvisX0: 17, parvisY0: 19, parvisX1: 21, parvisY1: 20
    };
    fillRect(g, keep.x0, keep.y0, keep.x1, keep.y1, T_WALL);
    // Hautes braises discrètes dans les angles de la cour Sud (peintes avant les allées)
    fillEllipse(g, 13, 23, 1.8, 1.6, T_GRASS);
    fillEllipse(g, 25, 23, 1.8, 1.6, T_GRASS);
    // Voies extérieures (strictement hors des douves de lave)
    fillRect(g, 2,  11, 5,  13, T_PATH); // Entrée Ouest-Nord (Z4)
    fillRect(g, 2,  25, 5,  27, T_PATH); // Entrée Ouest-Sud (Z3)
    fillRect(g, 4,  12, 5,  27, T_PATH); // Rocade Ouest extérieure
    fillRect(g, 4,  18, 6,  20, T_PATH); // Approche Pont Ouest
    fillRect(g, 18, 2,  20, 6,  T_PATH); // Parvis Nord devant le portail
    fillRect(g, 5,  32, 32, 34, T_PATH); // Rocade Sud extérieure
    fillRect(g, 32, 18, 34, 34, T_PATH); // Rocade Est extérieure
    fillRect(g, 30, 34, 32, 36, T_PATH); // Approche sortie Sud-Est (Z2)
    // Allées de la cour & grand parvis du Donjon
    fillRect(g, 18, 10, 20, 13, T_PATH); // Porte Nord
    fillRect(g, 13, 12, 25, 13, T_PATH); // Chemin derrière le Donjon
    fillRect(g, 13, 13, 14, 20, T_PATH); // Galerie Ouest
    fillRect(g, 24, 13, 25, 20, T_PATH); // Galerie Est
    fillRect(g, 10, 18, 14, 20, T_PATH); // Porte Ouest -> cour
    fillRect(g, 24, 18, 28, 20, T_PATH); // Porte Est -> cour
    fillRect(g, 15, 19, 23, 21, T_PATH); // Grand parvis devant le Donjon
    fillRect(g, 18, 21, 20, 28, T_PATH); // Axe royal Sud -> Porte Sud
    // 4 Ponts cardinaux symétriques (3×3 chacun = 36 cases)
    fillRect(g, 18, 7,  20, 9,  T_BRIDGE); // Pont Nord
    fillRect(g, 18, 29, 20, 31, T_BRIDGE); // Pont Sud
    fillRect(g, 7,  18, 9,  20, T_BRIDGE); // Pont Ouest
    fillRect(g, 29, 18, 31, 20, T_BRIDGE); // Pont Est
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z5_to_z3", axis: "y", x: Z5_WS_TO_Z3.x, y: Z5_WS_TO_Z3.y, approachDx: 1,
      target: 3, dir: "prev", kind: "path", label: "🔥 Faille du Magma",
      destX: Z3_NE_TO_Z5.x, destY: Z3_NE_TO_Z5.y + 2, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z5_to_z4", axis: "y", x: Z5_WN_TO_Z4.x, y: Z5_WN_TO_Z4.y, approachDx: 1,
      target: 4, dir: "prev", kind: "bridge", label: "💨 Flanc des Fumeurs",
      destX: Z4_E_TO_Z5.x - 2, destY: Z4_E_TO_Z5.y, destDir: "left"
    });
    pushPassage(g, passages, {
      id: "v_z5_to_z2", axis: "x", x: Z5_SE_TO_Z2.x, y: Z5_SE_TO_Z2.y, approachDy: -1,
      target: 2, dir: "prev", kind: "mine_entry", label: "⛏️ Galeries Minières",
      destX: Z2_NE_TO_Z5.x, destY: Z2_NE_TO_Z5.y + 2, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z5_to_z6", axis: "x", x: Z5_N_TO_Z6.x, y: Z5_N_TO_Z6.y, approachDy: 1,
      target: 6, dir: "next", kind: "gate_boss", label: "🌋 Crête des Cendres",
      destX: Z6_SE_TO_Z5.x, destY: Z6_SE_TO_Z5.y - 2, destDir: "up"
    });
    // Triple passage d'entrée dans le Donjon central (x=18..20, y=19)
    for (let i = 0; i < 3; i++) {
      const px = keep.doorX0 + i, py = keep.doorY;
      g[py][px] = T_PASSAGE;
      passages.push({
        id: "v_z5_to_z9_" + i, x: px, y: py,
        targetSectorIndex: 9, direction: "next", kind: "door_in",
        label: "🏰 Salle du Château d'Obsidienne",
        destX: Z9_EXIT.x, destY: Z9_EXIT.y - 2, destDir: "up"
      });
    }

    const castleFortress = {
      bounds: { x0: 10, y0: 10, x1: 28, y1: 28 },
      towers,
      ramparts,
      gates: [
        { x: 19, y: 27, dir: "S" },
        { x: 10, y: 19, dir: "W" },
        { x: 28, y: 19, dir: "E" }
      ],
      keep
    };

    const mineRails = [];
    addRails(mineRails, [[31, 36], [31, 33]]);

    return makeResult(5, g, 4, 26, {
      campSpot: { x: 4, y: 31 },
      chestSpots: [{ x: 12, y: 15 }, { x: 26, y: 15 }, { x: 34, y: 10 }],
      poiSpots: [{ x: 19, y: 23, type: "shrine" }, { x: 24, y: 24, type: "stele" }],
      passages, patrolCount: 3, levelShift: 3, sectorProgress: 0.70, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 37, y1: 6,  h: 4 },
          { x0: 2,  y0: 2,  x1: 7,  y1: 7,  h: 3 },
          { x0: 30, y0: 2,  x1: 35, y1: 7,  h: 3 }
        ],
        castleFortress,
        citadelGate: { x: 19, y: 1 },
        mineEntries: [{ x: 31, y: 35, dir: "S" }],
        mineRails,
        lanterns: [{ x: 29, y: 35, kind: "lantern_l" }],
        runeTiles: [
          { x: 17, y: 23 }, { x: 21, y: 23 }, { x: 19, y: 22 }, { x: 19, y: 25 }
        ],
        torches: [
          { x: 17, y: 6 },  { x: 21, y: 6 },  { x: 17, y: 3 },  { x: 21, y: 3 },
          { x: 16, y: 21 }, { x: 22, y: 21 }, { x: 17, y: 26 }, { x: 21, y: 26 },
          { x: 11, y: 17 }, { x: 11, y: 21 }, { x: 27, y: 17 }, { x: 27, y: 21 },
          { x: 6,  y: 17 }, { x: 6,  y: 21 }, { x: 5,  y: 23 }, { x: 5,  y: 10 }
        ],
        banners: [
          { x: 16, y: 2,  idx: 2 }, { x: 22, y: 2,  idx: 3 },
          { x: 3,  y: 30, idx: 0 }
        ],
        props: [
          { x: 5, y: 30, kind: "crate", w: 22, h: 22 },
          { x: 3, y: 32, kind: "logs", w: 24, h: 22 },
          { x: 33, y: 35, kind: "crate", w: 22, h: 22 }
        ]
      }
    });
  }

  /* ========================================================================
     Z6 — CRÊTE DES CENDRES (38×38) — Gouffre circulaire de lave + Corniche en anneau
     ======================================================================== */
  function buildZ6() {
    const N = SIZES[6], g = createGrid(N, T_WALL);
    // Grande couronne octogonale en paliers larges dominant le gouffre de lave (zéro dent-de-scie 1×1)
    fillRect(g, 15, 2,  23, 8,  T_FLOOR); // Seuil Nord
    fillRect(g, 9,  6,  29, 11, T_FLOOR); // Épaules NO / NE
    fillRect(g, 4,  11, 34, 27, T_FLOOR); // Grande couronne Ouest / Est
    fillRect(g, 3,  17, 6,  22, T_FLOOR); // Crique coffre Ouest
    fillRect(g, 32, 17, 35, 22, T_FLOOR); // Crique coffre Est
    fillRect(g, 6,  27, 32, 33, T_FLOOR); // Terrasses Sud
    fillRect(g, 5,  32, 12, 36, T_FLOOR); // Accès Sud-Ouest (Z4)
    fillRect(g, 26, 32, 33, 36, T_FLOOR); // Accès Sud-Est (Z5)
    fillEllipse(g, 19, 19, 9.5, 9.5, T_HAZARD);
    // Rencontres sur la corniche
    fillEllipse(g, 7, 19, 2.5, 3.0, T_GRASS);
    fillEllipse(g, 31, 19, 2.5, 3.0, T_GRASS);
    // Corniche en arc complet reliant SO <-> NO <-> N <-> NE <-> SE
    carvePath(g, [[8, 36], [7, 25], [6, 17], [11, 8], [19, 6], [19, 1]], 3, T_PATH, true);
    carvePath(g, [[29, 36], [31, 25], [32, 17], [27, 8], [19, 6]], 3, T_PATH, true);
    // Passerelle sud au-dessus du rebord du gouffre
    carvePath(g, [[8, 31], [19, 32], [29, 31]], 2, T_PATH, true);
    // Arête Sud propre séparant les deux accès
    fillRect(g, 13, 34, 25, 36, T_WALL);
    cleanCliffContours(g);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z6_to_z4", axis: "x", x: Z6_SW_TO_Z4.x, y: Z6_SW_TO_Z4.y, approachDy: -1,
      target: 4, dir: "prev", kind: "stair_down", label: "💨 Flanc des Fumeurs",
      destX: Z4_N_TO_Z6.x, destY: Z4_N_TO_Z6.y + 1, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z6_to_z5", axis: "x", x: Z6_SE_TO_Z5.x, y: Z6_SE_TO_Z5.y, approachDy: -1,
      target: 5, dir: "prev", kind: "gate_boss", label: "🛡️ Citadelle d'Obsidienne",
      destX: Z5_N_TO_Z6.x, destY: Z5_N_TO_Z6.y + 2, destDir: "down"
    });
    pushPassage(g, passages, {
      id: "v_z6_to_z7", axis: "x", x: Z6_N_TO_Z7.x, y: Z6_N_TO_Z7.y, approachDy: 1,
      target: 7, dir: "next", kind: "boss_gate", label: "👑 Cœur du Cratère",
      destX: Z7_S_TO_Z6.x, destY: Z7_S_TO_Z6.y - 2, destDir: "up"
    });

    return makeResult(6, g, 8, 33, {
      chestSpots: [{ x: 4, y: 19 }, { x: 33, y: 19 }, { x: 19, y: 33 }],
      poiSpots: [{ x: 14, y: 6, type: "stele" }, { x: 24, y: 6, type: "shrine" }],
      passages, patrolCount: 3, levelShift: 4, sectorProgress: 0.84, allowForgeShard: true,
      landmarks: {
        cliffHeights: [
          { x0: 0,  y0: 0,  x1: 15, y1: 6,  h: 4 },
          { x0: 23, y0: 0,  x1: 37, y1: 6,  h: 4 },
          { x0: 0,  y0: 9,  x1: 5,  y1: 24, h: 3 },
          { x0: 33, y0: 9,  x1: 37, y1: 24, h: 3 },
          { x0: 13, y0: 33, x1: 24, y1: 37, h: 2 },
          { x0: 0,  y0: 28, x1: 6,  y1: 37, h: 1 },
          { x0: 31, y0: 28, x1: 37, y1: 37, h: 1 }
        ],
        citadelGate: { x: 19, y: 1, style: "boss_skull" },
        volcanoCones: [
          { x: 10, y: 27, kind: "vent_dark" },    { x: 28, y: 27, kind: "vent_dark" },
          { x: 9,  y: 12, kind: "lavapot_dark" }, { x: 29, y: 12, kind: "lavapot_dark" },
          { x: 5,  y: 15, kind: "pedestal_fire" },{ x: 5,  y: 23, kind: "pedestal_fire" },
          { x: 33, y: 15, kind: "pedestal_fire" },{ x: 33, y: 23, kind: "pedestal_fire" }
        ],
        pillars: [
          { x: 16, y: 3, kind: "dpillar" }, { x: 22, y: 3, kind: "dpillar" },
          { x: 16, y: 8, kind: "dpillar" }, { x: 22, y: 8, kind: "dpillar" }
        ],
        orbs: [{ x: 17, y: 6 }, { x: 21, y: 6 }],
        torches: [{ x: 17, y: 4 }, { x: 21, y: 4 }, { x: 12, y: 9 }, { x: 26, y: 9 }, { x: 16, y: 31 }, { x: 22, y: 31 }],
        boulders: [{ x: 19, y: 30, kind: "boulder_b" }]
      }
    });
  }

  /* ========================================================================
     Z7 — CŒUR DU CRATÈRE (32×32) — Caldeira monumentale du Boss magma_brute
     ======================================================================== */
  function buildZ7() {
    const N = SIZES[7], g = createGrid(N, T_WALL);
    // Mer de magma de caldeira + 4 promontoires rocheux d'angle brisant le rectangle
    fillRect(g, 2, 4, 29, 29, T_HAZARD);
    const promontories = [
      [2, 4, 4, 6],   [2, 7, 2, 9],     // NO
      [26, 4, 29, 6], [28, 7, 29, 9],   // NE
      [2, 26, 5, 29], [2, 23, 3, 25],   // SO
      [25, 26, 29, 29], [27, 23, 29, 25] // SE
    ];
    for (const [x0, y0, x1, y1] of promontories) fillRect(g, x0, y0, x1, y1, T_WALL);

    // Arène octogonale du Creuset (symétrique autour de x = 15) + Terrasse Couronne & Bastions Trésors
    fillRect(g, 7, 10, 23, 17, T_FLOOR);
    fillRect(g, 9, 8, 21, 19, T_FLOOR);
    fillRect(g, 11, 7, 19, 20, T_FLOOR);
    fillRect(g, 13, 6, 17, 7, T_FLOOR);   // Terrasse Couronne Nord
    fillRect(g, 4, 11, 7, 15, T_FLOOR);   // Bastion Trésor Ouest
    fillRect(g, 23, 11, 26, 15, T_FLOOR); // Bastion Trésor Est

    // Pont des Titans (5 cases de large, voie centrale libre 14..16)
    fillRect(g, 13, 21, 17, 26, T_BRIDGE);

    // Parvis Sud du Seuil du Gouffre
    fillRect(g, 11, 27, 19, 30, T_FLOOR);
    fillRect(g, 14, 27, 16, 30, T_PATH);

    // Axes cérémoniels & Dais central du Creuset
    fillRect(g, 14, 16, 16, 20, T_PATH);
    fillRect(g, 14, 7, 16, 10, T_PATH);
    fillRect(g, 5, 13, 25, 13, T_PATH);
    fillEllipse(g, 15, 13, 3.2, 3.2, T_PATH);

    // Décors solides alignés avec biome_volcan_boss.js (zéro chevauchement chemin/coffre/POI/boss)
    const bossPillars = [
      { x: 12, y: 20 }, { x: 18, y: 20 },
      { x: 8,  y: 16 }, { x: 22, y: 16 },
      { x: 9,  y: 9  }, { x: 21, y: 9  },
      { x: 12, y: 7  }, { x: 18, y: 7  }
    ];
    const bossBraziers = [
      { x: 12, y: 28 }, { x: 18, y: 28 },
      { x: 13, y: 25 }, { x: 17, y: 25 },
      { x: 13, y: 22 }, { x: 17, y: 22 },
      { x: 6,  y: 11 }, { x: 6,  y: 15 },
      { x: 24, y: 11 }, { x: 24, y: 15 },
      { x: 13, y: 6  }, { x: 17, y: 6  }
    ];
    const bossOrbs = [
      { x: 12, y: 10 }, { x: 18, y: 10 },
      { x: 12, y: 16 }, { x: 18, y: 16 }
    ];
    const bossBanners = [
      { x: 11, y: 27 }, { x: 19, y: 27 },
      { x: 10, y: 19 }, { x: 20, y: 19 }
    ];
    for (const p of bossPillars) g[p.y][p.x] = T_WALL;
    for (const b of bossBraziers) g[b.y][b.x] = T_WALL;
    for (const o of bossOrbs) g[o.y][o.x] = T_WALL;
    for (const bn of bossBanners) g[bn.y][bn.x] = T_WALL;
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z7_to_z6", axis: "x", x: Z7_S_TO_Z6.x, y: Z7_S_TO_Z6.y, approachDy: -1,
      target: 6, dir: "prev", kind: "boss_gate", label: "🌋 Crête des Cendres",
      destX: Z6_N_TO_Z7.x, destY: Z6_N_TO_Z7.y + 2, destDir: "down"
    });

    return makeResult(7, g, 15, 28, {
      hasBoss: true, bossX: 15, bossY: 13,
      chestSpots: [{ x: 5, y: 13 }, { x: 25, y: 13 }, { x: 15, y: 7 }],
      poiSpots: [{ x: 11, y: 18, type: "stele" }, { x: 19, y: 18, type: "shrine" }],
      passages, patrolCount: 0, levelShift: 4, sectorProgress: 1.0, allowForgeShard: true,
      landmarks: {
        altarSpot: { x: 15, y: 13 },
        monolith: { x0: 13, y0: 0, x1: 17, y1: 3 },
        lavaFalls: [
          { x0: 9,  x1: 10, yTop: 0, yBot: 3 },
          { x0: 20, x1: 21, yTop: 0, yBot: 3 }
        ],
        sideCascades: [
          { x: 1, y: 13, side: "W" }, { x: 1, y: 21, side: "W" },
          { x: 30, y: 13, side: "E" }, { x: 30, y: 21, side: "E" }
        ],
        lavaSpires: [
          { x: 10, y: 24, h: 2 }, { x: 20, y: 24, h: 2 },
          { x: 8,  y: 27, h: 1 }, { x: 22, y: 27, h: 1 },
          { x: 3,  y: 18, h: 2 }, { x: 27, y: 18, h: 2 },
          { x: 5,  y: 7,  h: 1 }, { x: 25, y: 7,  h: 1 }
        ],
        bossPillars,
        bossBraziers,
        bossOrbs,
        bossBanners
      }
    });
  }

  /* ========================================================================
     Z8 — GRANDE FORGE DES CENDRES (22×22) — Intérieur chaleureux pixel-art
     ======================================================================== */
  function buildZ8() {
    const N = SIZES[8], g = createGrid(N, T_WALL);
    fillRect(g, 2, 3, 19, 19, T_FLOOR);
    // Allée d'entrée symétrique centrée sur la porte (c=10..11) + parvis d'atelier vers les quartiers Est
    fillRect(g, 9, 13, 12, 19, T_PATH);
    fillRect(g, 6, 11, 12, 13, T_PATH);
    // Cloison basse séparant l'aile forge (Ouest) des quartiers chêne (Est), terminée par un pilier à r=8
    fillRect(g, 13, 3, 13, 8, T_WALL);
    // Empreintes solides des équipements (alignées 1-à-1 avec interiorProps, zéro chevauchement)
    const solids = [
      [3, 3, 4, 4],   // case_armor (2×2)
      [5, 3, 5, 4],   // coal_bin (1×2)
      [6, 3, 9, 5],   // double_furnace (4×3)
      [10, 3, 10, 4], // quench_bin (1×2)
      [11, 3, 12, 4], // case_shield (2×2)
      [4, 8, 5, 8],   // anvil_a (2×1)
      [7, 8, 8, 8],   // anvil_b (2×1)
      [11, 8, 11, 8], // forge_brazier (1×1)
      [3, 15, 4, 15], // sword_rack (2×1)
      [5, 15, 6, 15], // ore_crates (2×1)
      [3, 18, 4, 18], // barrel_pair (2×1)
      [14, 3, 15, 3], // forge_bookshelf (2×1)
      [18, 4, 19, 5], // bed_north (2×2)
      [19, 6, 19, 6], // nightstand (1×1)
      [18, 7, 19, 8], // bed_south (2×2)
      [15, 10, 16, 10], // dining_table (2×1)
      [15, 15, 17, 16], // prospector_table (3×2)
      [14, 18, 14, 18]  // supply_barrel (1×1)
    ];
    for (const [x0, y0, x1, y1] of solids) fillRect(g, x0, y0, x1, y1, T_WALL);
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z8_to_z1", axis: "x", x: Z8_EXIT.x, y: Z8_EXIT.y, approachDy: -1, width: 2,
      target: 1, dir: "prev", kind: "door_exit", label: "⚒️ Village des Forgerons",
      destX: Z1_FORGE.x, destY: Z1_FORGE.y + 2, destDir: "down"
    });

    return makeResult(8, g, 10, 17, {
      chestSpots: [{ x: 3, y: 6 }, { x: 16, y: 4 }, { x: 18, y: 18 }],
      poiSpots: [{ x: 8, y: 6, type: "shrine" }, { x: 14, y: 13, type: "stele" }],
      passages, patrolCount: 0, levelShift: 1, sectorProgress: 0.22, allowForgeShard: true,
      landmarks: {
        room: { x0: 2, y0: 3, x1: 19, y1: 19 },
        woodSplitX: 13,
        rugs: [
          { x0: 9, y0: 15, x1: 12, y1: 18, style: "entry" },
          { x0: 14, y0: 5, x1: 16, y1: 8, style: "lodge" }
        ],
        interiorProps: [
          { x: 3,  y: 3,  kind: "case_armor",       w: 2, h: 2 },
          { x: 5,  y: 3,  kind: "coal_bin",         w: 1, h: 2 },
          { x: 6,  y: 3,  kind: "double_furnace",   w: 4, h: 3 },
          { x: 10, y: 3,  kind: "quench_bin",       w: 1, h: 2 },
          { x: 11, y: 3,  kind: "case_shield",      w: 2, h: 2 },
          { x: 4,  y: 8,  kind: "anvil_a",          w: 2, h: 1 },
          { x: 7,  y: 8,  kind: "anvil_b",          w: 2, h: 1 },
          { x: 11, y: 8,  kind: "forge_brazier",    w: 1, h: 1 },
          { x: 3,  y: 15, kind: "sword_rack",       w: 2, h: 1 },
          { x: 5,  y: 15, kind: "ore_crates",       w: 2, h: 1 },
          { x: 3,  y: 18, kind: "barrel_pair",      w: 2, h: 1 },
          { x: 14, y: 3,  kind: "forge_bookshelf",  w: 2, h: 1 },
          { x: 18, y: 4,  kind: "bed_north",        w: 2, h: 2 },
          { x: 19, y: 6,  kind: "nightstand",       w: 1, h: 1 },
          { x: 18, y: 7,  kind: "bed_south",        w: 2, h: 2 },
          { x: 15, y: 10, kind: "dining_table",     w: 2, h: 1 },
          { x: 15, y: 15, kind: "prospector_table", w: 3, h: 2 },
          { x: 14, y: 18, kind: "supply_barrel",    w: 1, h: 1 }
        ],
        npcSpots: [
          { id: "forgeron_volcan", name: "Maître-Forgeron Brann", role: "smith", x: 6, y: 10, dir: "down" },
          { id: "prospectrice_volcan", name: "Cheffe Prospectrice Ysolde", role: "prospector", x: 16, y: 13, dir: "left" }
        ]
      }
    });
  }

  /* ========================================================================
     Z9 — SALLE DU CHÂTEAU D'OBSIDIENNE (24×24) — Grande salle visitable pierre brune
     Canaux de lave intérieurs, estrade du trône, tapis royal, colonnade & 2 PNJ
     ======================================================================== */
  function buildZ9() {
    const N = SIZES[9], g = createGrid(N, T_WALL);
    fillRect(g, 2, 3, 21, 21, T_FLOOR);
    // Deux canaux de lave intérieurs symétriques (3 cases de large, thinLava=0)
    fillRect(g, 2, 7, 4, 17, T_HAZARD);
    fillRect(g, 19, 7, 21, 17, T_HAZARD);
    // Nef royale, estrade surélevée du Trône & galerie Sud
    fillRect(g, 10, 7, 13, 21, T_PATH);
    fillRect(g, 8, 4, 15, 6, T_PATH);
    fillRect(g, 5, 18, 18, 20, T_PATH);
    // Mobilier massif & colonnade (tous alignés sur castleProps / castlePillars / castleBraziers)
    const castlePillars = [
      { x: 7, y: 9 }, { x: 16, y: 9 },
      { x: 7, y: 13 }, { x: 16, y: 13 },
      { x: 7, y: 17 }, { x: 16, y: 17 }
    ];
    const castleBraziers = [
      { x: 9, y: 8 }, { x: 14, y: 8 },
      { x: 9, y: 13 }, { x: 14, y: 13 },
      { x: 9, y: 18 }, { x: 14, y: 18 }
    ];
    const solids = [
      [11, 3, 12, 4], // Trône volcanique d'obsidienne & or
      [2, 3, 4, 3],   // Étagères d'archives NO
      [6, 3, 7, 3],   // Table de guerre NO
      [16, 3, 17, 3], // Vitrines d'armure & bouclier NE
      [19, 3, 21, 3], // Râteliers d'armes NE
      [3, 20, 5, 20], // Table de banquet SO
      [18, 20, 20, 20] // Table de banquet SE
    ];
    for (const [x0, y0, x1, y1] of solids) fillRect(g, x0, y0, x1, y1, T_WALL);
    for (const p of castlePillars) g[p.y][p.x] = T_WALL;
    for (const b of castleBraziers) g[b.y][b.x] = T_WALL;
    sealBorder(g);

    const passages = [];
    pushPassage(g, passages, {
      id: "v_z9_to_z5", axis: "x", x: Z9_EXIT.x, y: Z9_EXIT.y, approachDy: -1, width: 2,
      target: 5, dir: "prev", kind: "door_exit", label: "🛡️ Citadelle d'Obsidienne",
      destX: 19, destY: 20, destDir: "down"
    });

    return makeResult(9, g, 11, 19, {
      chestSpots: [{ x: 3, y: 5 }, { x: 20, y: 5 }, { x: 20, y: 19 }],
      poiSpots: [{ x: 8, y: 11, type: "shrine" }, { x: 15, y: 11, type: "stele" }],
      passages, patrolCount: 0, levelShift: 3, sectorProgress: 0.74, allowForgeShard: true,
      landmarks: {
        room: { x0: 2, y0: 3, x1: 21, y1: 21 },
        dais: { x0: 8, y0: 3, x1: 15, y1: 6 },
        stairs: { x0: 10, y0: 7, x1: 13, y1: 7 },
        throne: { x0: 11, y0: 3, x1: 12, y1: 4 },
        rugs: [{ x0: 10, y0: 8, x1: 13, y1: 21 }],
        castlePillars,
        castleBraziers,
        castleBanners: [
          { x: 5, y: 1, kind: "r", idx: 2 }, { x: 9, y: 1, kind: "k", idx: 1 },
          { x: 14, y: 1, kind: "k", idx: 2 }, { x: 18, y: 1, kind: "r", idx: 2 }
        ],
        castleProps: [
          { x: 2, y: 3, kind: "shelves_nw" },
          { x: 6, y: 3, kind: "war_table" },
          { x: 16, y: 3, kind: "armory_cases" },
          { x: 19, y: 3, kind: "armory_racks" },
          { x: 3, y: 20, kind: "banquet_sw" },
          { x: 18, y: 20, kind: "banquet_se" }
        ],
        npcSpots: [
          { id: "chatelain_volcan", name: "Commandant Kaelen", role: "castellan", x: 9, y: 6, dir: "down" },
          { id: "erudite_volcan", name: "Érudite Brasa", role: "archivist", x: 15, y: 15, dir: "left" }
        ]
      }
    });
  }

  const BUILDERS = [buildZ0, buildZ1, buildZ2, buildZ3, buildZ4, buildZ5, buildZ6, buildZ7, buildZ8, buildZ9];

  function findSubzoneAt(areaIndex, x, y) {
    const list = SUBZONES[areaIndex | 0] || SUBZONES[0];
    for (const sz of list) {
      const b = sz.bounds;
      if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return sz;
    }
    return list[list.length - 1] || null;
  }

  function buildArea(areaIndex) {
    const fn = BUILDERS[areaIndex | 0] || buildZ0;
    return fn();
  }

  window._WE.CONNECTED_BIOMES.volcan = {
    zoneId: "volcan",
    areas: VOLCAN_AREAS,
    buildArea,
    findSubzoneAt,
    Z0_N_TO_Z1, Z1_S_TO_Z0, Z1_FORGE, Z1_E_TO_Z2, Z1_N_TO_Z3,
    Z2_W_TO_Z1, Z2_NW_TO_Z3, Z2_NE_TO_Z5,
    Z3_S_TO_Z1, Z3_E_TO_Z2, Z3_NW_TO_Z4, Z3_NE_TO_Z5,
    Z4_S_TO_Z3, Z4_E_TO_Z5, Z4_N_TO_Z6,
    Z5_WS_TO_Z3, Z5_WN_TO_Z4, Z5_SE_TO_Z2, Z5_N_TO_Z6, Z5_CASTLE,
    Z6_SW_TO_Z4, Z6_SE_TO_Z5, Z6_N_TO_Z7,
    Z7_S_TO_Z6, Z8_EXIT, Z9_EXIT
  };
})();
